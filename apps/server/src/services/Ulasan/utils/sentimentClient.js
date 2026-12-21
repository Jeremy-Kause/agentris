import { getAIServiceHeaders } from '../../../utils/aiServiceHeaders.js'
import { createCircuitBreaker } from '../../../utils/circuitBreaker.js'

const SENTIMENT_TIMEOUT_MS = 8000

const sentimentBreaker = createCircuitBreaker({
  name: 'ai-sentiment',
  failureThreshold: 3,
  cooldownMs: 20_000,
  maxConcurrent: 3,
})

export const resetSentimentCircuitBreaker = () => sentimentBreaker.reset()

// Sentimen dilabeli AI Service. Jika layanan belum siap, ulasan tetap disimpan
// dengan sentimen null agar input pengguna tidak hilang. Alasan gagal dicatat di log server.
export const analyzeSentiment = async (reviews) => {
  const baseUrl = process.env.AI_SERVICE_URL
  if (!baseUrl) {
    console.warn('[sentimen] dilewati: AI_SERVICE_URL belum diisi')
    return new Map()
  }

  try {
    return await sentimentBreaker.execute(async () => {
      const res = await fetch(`${baseUrl.replace(/\/+$/, '')}/sentiment`, {
        method: 'POST',
        headers: getAIServiceHeaders(),
        redirect: 'error',
        body: JSON.stringify({
          reviews: reviews.map((r) => ({ id: r.idUlasan, text: r.isiUlasan })),
        }),
        signal: AbortSignal.timeout(SENTIMENT_TIMEOUT_MS),
      })
      if (!res.ok) {
        throw new Error(`AI Service membalas HTTP ${res.status}`)
      }

      const body = await res.json()
      return new Map(
        (body.results ?? []).map((r) => [r.id, { sentimen: r.sentiment, confidence: r.confidence }]),
      )
    })
  } catch (error) {
    console.warn(`[sentimen] gagal memanggil AI Service: ${error.name}: ${error.message}`)
    return new Map()
  }
}
