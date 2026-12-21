import assert from 'node:assert/strict'
import { before, describe, test } from 'node:test'

import { compose, createReview, http, login, waitSentiment } from './helpers.mjs'

describe('integrasi lintas-layanan', () => {
  let cookie

  before(async () => {
    const res = await login()
    assert.equal(res.status, 200, JSON.stringify(res.json))
    cookie = res.cookies
  })

  // server -> RabbitMQ -> sentiment-worker -> ai-service /sentiment -> PostgreSQL
  for (const [id, label, text] of [
    ['INT-01', 'positif', 'Sotonya enak sekali dan pelayanan ramah'],
    ['INT-02', 'negatif', 'Kecewa, makanan dingin dan sangat lama'],
  ]) {
    test(`${id} ulasan ${label} diberi label oleh worker`, async () => {
      const marker = `${id}-${Date.now()}`
      const res = await createReview(cookie, marker, text)
      assert.equal(res.status, 201, JSON.stringify(res.json))

      const review = await waitSentiment(cookie, marker, 30_000)
      assert.equal(review?.sentimen, label)
    })
  }

  test('INT-03 chat identitas dijawab ai-service', async () => {
    const res = await http('/api/chat', { method: 'POST', cookie, body: { text: 'kamu siapa?' } })
    assert.equal(res.status, 200, JSON.stringify(res.json))
    assert.ok(res.json.data.reply)
  })

  test(
    'INT-04 chat domain tanpa GEMINI_API_KEY gagal terkendali',
    { skip: Boolean(process.env.GEMINI_API_KEY) },
    async () => {
      const res = await http('/api/chat', { method: 'POST', cookie, body: { text: 'berapa harga menu soto ayam?' } })
      assert.equal(res.status, 503, JSON.stringify(res.json))
      assert.ok(res.json.message)
    },
  )

  // Gateway memblokir path ini, jadi baris 200 di log server pasti berasal dari ai-service.
  // Manifest di-cache 60 detik, maka yang dibaca seluruh log stack, bukan hanya sejak test ini.
  test('INT-05 ai-service memanggil balik server dengan X-API-Key', async () => {
    await http('/api/chat', { method: 'POST', cookie, body: { text: 'berapa harga menu soto ayam?' } })
    const called = /GET \/api\/chat\/tools 200/.test(compose('logs', 'server'))
    assert.ok(called, 'log server tidak memuat GET /api/chat/tools 200')
  })
})
