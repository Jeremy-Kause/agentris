import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import {
  createCircuitBreaker,
  getCircuitBreakerStates,
} from '../../../src/utils/circuitBreaker.js'
import { metricsHandler } from '../../../src/utils/metrics.js'

describe('metrics & circuitBreaker registry', () => {
  test('getCircuitBreakerStates mencerminkan perubahan state breaker', async () => {
    const breaker = createCircuitBreaker({
      name: 'metrics-test-breaker',
      failureThreshold: 1,
      cooldownMs: 30_000,
    })

    const before = getCircuitBreakerStates().find((b) => b.name === 'metrics-test-breaker')
    assert.equal(before?.state, 'closed')

    await assert.rejects(
      breaker.execute(async () => {
        throw new Error('boom')
      }),
      /boom/,
    )

    const after = getCircuitBreakerStates().find((b) => b.name === 'metrics-test-breaker')
    assert.equal(after?.state, 'open')
  })

  test('metricsHandler mengembalikan output teks Prometheus dengan gauge circuit breaker', async () => {
    const headers = {}
    let body = ''
    const res = {
      setHeader(key, value) {
        headers[key] = value
      },
      end(chunk) {
        body = String(chunk)
      },
    }

    await metricsHandler({}, res)

    assert.match(headers['Content-Type'], /text\/plain/i)
    assert.match(body, /circuit_breaker_state/)
    assert.match(body, /http_request_duration_seconds/)
    assert.match(body, /metrics-test-breaker/)
  })
})
