import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'

import { compose, createReview, http, login, queueDepth, sleep, waitFor, waitSentiment } from './helpers.mjs'

const DLQ = 'ulasan.sentiment.dlq'

describe('resiliensi: ai-service mati lalu pulih', () => {
  let cookie
  let dlqBefore

  before(async () => {
    const res = await login()
    assert.equal(res.status, 200, JSON.stringify(res.json))
    cookie = res.cookies
  })

  // Stack tidak boleh tertinggal mati kalau ada assert yang gagal di tengah.
  after(() => compose('start', 'ai-service'))

  test('RES-01 ulasan tetap tersimpan saat ai-service mati', async () => {
    dlqBefore = queueDepth(DLQ)
    compose('stop', 'ai-service')

    const res = await createReview(cookie, `RES-01-${Date.now()}`, 'Rasanya lumayan dan harga wajar')
    assert.equal(res.status, 201, JSON.stringify(res.json))
  })

  test('RES-02 chat gagal terkendali', async () => {
    const res = await http('/api/chat', { method: 'POST', cookie, body: { text: 'kamu siapa?' } })
    assert.ok([502, 503, 504].includes(res.status), `status ${res.status}`)
    assert.ok(res.json?.message)
  })

  test('RES-03 layanan lain tetap jalan', async () => {
    assert.equal((await http('/api/menus', { cookie })).status, 200)
  })

  test('RES-04 pesan gagal di-retry lalu masuk DLQ', { timeout: 120_000 }, async () => {
    await waitFor(() => queueDepth(DLQ) === dlqBefore + 1, 90_000, 3000)
    assert.equal(queueDepth(DLQ), dlqBefore + 1)
  })

  test('RES-05 pulih setelah ai-service hidup lagi', { timeout: 150_000 }, async () => {
    compose('start', 'ai-service')
    assert.ok(await waitFor(async () => (await http('/health/ai')).status === 200, 60_000))
    await sleep(20_000) // cooldown circuit breaker sentimen

    const marker = `RES-05-${Date.now()}`
    await createReview(cookie, marker, 'Enak dan bersih, pasti kembali lagi')
    const review = await waitSentiment(cookie, marker, 45_000)
    assert.ok(review?.sentimen, 'sentimen belum terisi')
  })
})
