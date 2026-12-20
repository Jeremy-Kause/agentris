import { afterEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'

import {
  analyzeSentiment,
  resetSentimentCircuitBreaker,
} from '../../../../src/services/Ulasan/utils/sentimentClient.js'

describe('sentimentClient circuit breaker', () => {
  const originalFetch = globalThis.fetch
  const originalUrl = process.env.AI_SERVICE_URL
  const originalKey = process.env.AI_INTERNAL_API_KEY

  afterEach(() => {
    globalThis.fetch = originalFetch
    process.env.AI_SERVICE_URL = originalUrl
    process.env.AI_INTERNAL_API_KEY = originalKey
    resetSentimentCircuitBreaker()
  })

  test('setelah 3 gagal berturut-turut, panggilan ke-4 mengembalikan Map kosong tanpa memanggil fetch', async () => {
    process.env.AI_SERVICE_URL = 'http://ai.local'
    process.env.AI_INTERNAL_API_KEY = 'secret'
    let fetchCalls = 0
    globalThis.fetch = async () => {
      fetchCalls += 1
      return new Response('down', { status: 503 })
    }

    const reviews = [{ idUlasan: 'U1', isiUlasan: 'Enak sekali' }]
    for (let i = 0; i < 4; i += 1) {
      const result = await analyzeSentiment(reviews)
      assert.equal(result.size, 0)
    }

    assert.equal(fetchCalls, 3)
  })
})
