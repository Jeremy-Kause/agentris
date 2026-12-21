export class CircuitBreakerError extends Error {
  constructor(code, message, lastFailureCode = null) {
    super(message)
    this.name = 'CircuitBreakerError'
    this.code = code
    this.lastFailureCode = lastFailureCode
  }
}

const breakers = new Map()

export function getCircuitBreakerStates() {
  return Array.from(breakers.entries(), ([breakerName, readState]) => ({
    name: breakerName,
    ...readState(),
  }))
}

export function createCircuitBreaker({
  name = 'default',
  failureThreshold = 3,
  cooldownMs = 30_000,
  maxConcurrent = 5,
  getCooldownMs,
  shouldTrip = () => true,
  now = () => Date.now(),
} = {}) {
  let state = 'closed'
  let failures = 0
  let openedUntil = 0
  let lastFailureCode = null
  let probeInFlight = false
  let inFlight = 0

  async function execute(fn) {
    if (state === 'open') {
      if (now() < openedUntil) {
        throw new CircuitBreakerError(
          'CIRCUIT_OPEN',
          `Circuit ${name} sedang terbuka`,
          lastFailureCode,
        )
      }
      state = 'half_open'
    }

    if (state === 'half_open' && probeInFlight) {
      throw new CircuitBreakerError(
        'CIRCUIT_OPEN',
        `Circuit ${name} sedang menguji pemulihan`,
        lastFailureCode,
      )
    }

    if (inFlight >= maxConcurrent) {
      throw new CircuitBreakerError(
        'BULKHEAD_FULL',
        `Batas konkurensi ${name} penuh`,
        null,
      )
    }

    const isProbe = state === 'half_open'
    if (isProbe) probeInFlight = true
    inFlight += 1

    try {
      const result = await fn()
      state = 'closed'
      failures = 0
      openedUntil = 0
      lastFailureCode = null
      return result
    } catch (error) {
      if (shouldTrip(error)) {
        failures += 1
        lastFailureCode = error?.code ?? null
        if (isProbe || failures >= failureThreshold) {
          state = 'open'
          const waitMs = getCooldownMs ? getCooldownMs(error) : cooldownMs
          openedUntil = now() + waitMs
        }
      }
      throw error
    } finally {
      if (isProbe) probeInFlight = false
      inFlight = Math.max(0, inFlight - 1)
    }
  }

  function reset() {
    state = 'closed'
    failures = 0
    openedUntil = 0
    lastFailureCode = null
    probeInFlight = false
    inFlight = 0
  }

  function getState() {
    return { state, failures, inFlight }
  }

  breakers.set(name, getState)

  return { execute, reset, getState }
}
