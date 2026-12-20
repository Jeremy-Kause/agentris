import {
  EXCHANGES,
  ROUTING_KEYS,
  publishEvent,
} from '../../../utils/rabbitmq.js'

export async function publishSentimentJob(
  reviews,
  { publishFn = publishEvent } = {},
) {
  if (!Array.isArray(reviews) || reviews.length === 0) return false

  return publishFn(EXCHANGES.EVENTS, ROUTING_KEYS.SENTIMENT_REQUESTED, {
    event: ROUTING_KEYS.SENTIMENT_REQUESTED,
    version: 1,
    reviews: reviews.map((r) => ({
      idUlasan: r.idUlasan,
      isiUlasan: r.isiUlasan,
    })),
    requestedAt: new Date().toISOString(),
  })
}
