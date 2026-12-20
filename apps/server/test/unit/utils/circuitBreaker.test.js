import { describe, test } from 'node:test'
import assert from 'node:assert/strict'

import {
  CircuitBreakerError,
  createCircuitBreaker,
} from '../../../src/utils/circuitBreaker.js'

const expectBreakerCode = (code, lastFailureCode) => (error) => {
  assert.ok(error instanceof CircuitBreakerError)
  assert.equal(error.code, code)
  if (lastFailureCode !== undefined) {
    assert.equal(error.lastFailureCode, lastFailureCode)
  }
  return true
}

describe('createCircuitBreaker', () => {
  test('closed -> open setelah melewati failureThreshold lalu fail-fast tanpa memanggil fn', async () => {
    let clock = 1000
    let calls = 0
    const breaker = createCircuitBreaker({
      name: 'test',
      failureThreshold: 3,
      cooldownMs: 30_000,
      now: () => clock,
    })

    const fail = async () => {
      calls += 1
      const err = new Error('boom')
      err.code = 'AI_UNAVAILABLE'
      throw err
    }

    for (let i = 0; i < 3; i += 1) {
      await assert.rejects(breaker.execute(fail), /boom/)
    }

    assert.equal(calls, 3)
    assert.equal(breaker.getState().state, 'open')

    await assert.rejects(
      breaker.execute(fail),
      expectBreakerCode('CIRCUIT_OPEN', 'AI_UNAVAILABLE'),
    )
    assert.equal(calls, 3)
  })

  test('open -> half_open setelah cooldown, hanya 1 probe, sukses menutup kembali', async () => {
    let clock = 0
    const breaker = createCircuitBreaker({
      name: 'probe',
      failureThreshold: 1,
      cooldownMs: 10_000,
      now: () => clock,
    })

    await assert.rejects(
      breaker.execute(async () => {
        throw new Error('down')
      }),
      /down/,
    )
    assert.equal(breaker.getState().state, 'open')

    clock = 10_000
    let resolveProbe
    const probe = breaker.execute(
      () =>
        new Promise((resolve) => {
          resolveProbe = resolve
        }),
    )

    await assert.rejects(
      breaker.execute(async () => 'blocked'),
      expectBreakerCode('CIRCUIT_OPEN'),
    )

    resolveProbe('recovered')
    assert.equal(await probe, 'recovered')
    assert.equal(breaker.getState().state, 'closed')
    assert.equal(breaker.getState().failures, 0)
  })

  test('probe gagal di half_open langsung membuka circuit kembali', async () => {
    let clock = 0
    const breaker = createCircuitBreaker({
      name: 'probe-fail',
      failureThreshold: 1,
      cooldownMs: 5_000,
      now: () => clock,
    })

    await assert.rejects(
      breaker.execute(async () => {
        throw new Error('first')
      }),
    )
    clock = 5_000
    await assert.rejects(
      breaker.execute(async () => {
        throw new Error('still down')
      }),
    )
    assert.equal(breaker.getState().state, 'open')

    clock = 9_999
    await assert.rejects(
      breaker.execute(async () => 'skip'),
      expectBreakerCode('CIRCUIT_OPEN'),
    )
  })

  test('getCooldownMs memakai cooldown lebih panjang dan menyimpan lastFailureCode', async () => {
    let clock = 0
    const breaker = createCircuitBreaker({
      name: 'quota',
      failureThreshold: 1,
      cooldownMs: 10_000,
      getCooldownMs: (err) => (err?.code === 'AI_QUOTA_EXCEEDED' ? 60_000 : 10_000),
      now: () => clock,
    })

    await assert.rejects(
      breaker.execute(async () => {
        const err = new Error('quota')
        err.code = 'AI_QUOTA_EXCEEDED'
        throw err
      }),
    )

    clock = 30_000
    await assert.rejects(
      breaker.execute(async () => 'nope'),
      expectBreakerCode('CIRCUIT_OPEN', 'AI_QUOTA_EXCEEDED'),
    )

    clock = 60_000
    assert.equal(await breaker.execute(async () => 'ok'), 'ok')
  })

  test('bulkhead menolak saat maxConcurrent penuh dan melepas slot di finally', async () => {
    const breaker = createCircuitBreaker({
      name: 'bh',
      maxConcurrent: 2,
    })

    let releaseA
    let releaseB
    const p1 = breaker.execute(() => new Promise((r) => { releaseA = r }))
    const p2 = breaker.execute(() => new Promise((r) => { releaseB = r }))

    assert.equal(breaker.getState().inFlight, 2)
    await assert.rejects(
      breaker.execute(async () => 'overflow'),
      expectBreakerCode('BULKHEAD_FULL', null),
    )

    releaseA('a')
    releaseB('b')
    assert.deepEqual(await Promise.all([p1, p2]), ['a', 'b'])
    assert.equal(breaker.getState().inFlight, 0)
  })
})
