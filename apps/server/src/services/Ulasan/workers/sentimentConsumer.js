import { pathToFileURL } from 'node:url'

import {
  EXCHANGES,
  QUEUES,
  ROUTING_KEYS,
  closeRabbitMQ,
  getRabbitChannel,
  isRabbitMQEnabled,
  publishEvent,
} from '../../../utils/rabbitmq.js'
import { analyzeSentiment } from '../utils/sentimentClient.js'
import { updateUlasanSentiment } from '../repositories/ulasanRepository.js'

export const MAX_SENTIMENT_RETRIES = 3

export async function processSentimentMessage(msg, channel, deps = {}) {
  const analyze = deps.analyzeSentiment ?? analyzeSentiment
  const update = deps.updateUlasanSentiment ?? updateUlasanSentiment
  const publish = deps.publishEvent ?? publishEvent

  let payload
  try {
    payload = JSON.parse(msg.content.toString('utf8'))
  } catch (error) {
    console.warn('[sentiment-worker] invalid JSON payload, sending to DLQ:', error.message)
    channel.nack(msg, false, false)
    return 'dlq'
  }

  if (!payload || !Array.isArray(payload.reviews) || payload.reviews.length === 0) {
    console.warn('[sentiment-worker] missing or empty reviews array, sending to DLQ')
    channel.nack(msg, false, false)
    return 'dlq'
  }

  const sentiments = await analyze(payload.reviews)

  if (sentiments.size > 0) {
    for (const review of payload.reviews) {
      if (sentiments.has(review.idUlasan)) {
        await update(review.idUlasan, sentiments.get(review.idUlasan))
      }
    }
    channel.ack(msg)
    return 'processed'
  }

  const retryCount = Number(msg.properties?.headers?.['x-retry-count'] ?? 0)
  if (retryCount < MAX_SENTIMENT_RETRIES) {
    await publish(
      EXCHANGES.DLX,
      ROUTING_KEYS.SENTIMENT_RETRY,
      payload,
      { headers: { 'x-retry-count': retryCount + 1 } },
      channel,
    )
    channel.ack(msg)
    return 'retried'
  }

  channel.nack(msg, false, false)
  return 'dlq'
}

export async function startSentimentConsumer({
  prefetch = Number(process.env.RABBITMQ_PREFETCH) || 5,
} = {}) {
  if (!isRabbitMQEnabled()) {
    return false
  }

  const channel = await getRabbitChannel()
  if (!channel) {
    return false
  }

  await channel.prefetch(prefetch)
  await channel.consume(
    QUEUES.SENTIMENT,
    (msg) => {
      if (!msg) return
      void processSentimentMessage(msg, channel).catch((err) => {
        console.error('[sentiment-worker] error:', err)
        channel.nack(msg, false, false)
      })
    },
    { noAck: false },
  )

  console.log(`[sentiment-worker] listening on ${QUEUES.SENTIMENT} (prefetch=${prefetch})`)
  return true
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMain) {
  await import('dotenv/config')

  const started = await startSentimentConsumer()
  if (!started) {
    console.warn('[sentiment-worker] RABBITMQ_URL not set or channel unavailable; exiting')
    process.exit(1)
  }

  const shutdown = async (signal) => {
    console.log(`[sentiment-worker] received ${signal}, shutting down...`)
    await closeRabbitMQ()
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}
