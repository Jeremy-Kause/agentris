import amqplib from 'amqplib'

export const EXCHANGES = Object.freeze({
  EVENTS: 'agentris.events',
  DLX: 'agentris.dlx',
})

export const QUEUES = Object.freeze({
  SENTIMENT: 'ulasan.sentiment.queue',
  SENTIMENT_RETRY: 'ulasan.sentiment.retry',
  SENTIMENT_DLQ: 'ulasan.sentiment.dlq',
})

export const ROUTING_KEYS = Object.freeze({
  SENTIMENT_REQUESTED: 'ulasan.sentiment.requested',
  SENTIMENT_RETRY: 'ulasan.sentiment.retry',
  SENTIMENT_DLQ: 'ulasan.sentiment.dlq',
})

export const SENTIMENT_RETRY_TTL_MS = 15_000

export const isRabbitMQEnabled = () => Boolean(process.env.RABBITMQ_URL?.trim())

let cachedConnection = null
let cachedChannel = null

function clearRefs() {
  cachedChannel = null
  cachedConnection = null
}

export async function assertTopology(channel) {
  await channel.assertExchange(EXCHANGES.EVENTS, 'direct', { durable: true })
  await channel.assertExchange(EXCHANGES.DLX, 'direct', { durable: true })

  await channel.assertQueue(QUEUES.SENTIMENT_DLQ, { durable: true })
  await channel.bindQueue(QUEUES.SENTIMENT_DLQ, EXCHANGES.DLX, ROUTING_KEYS.SENTIMENT_DLQ)

  await channel.assertQueue(QUEUES.SENTIMENT, {
    durable: true,
    arguments: {
      'x-dead-letter-exchange': EXCHANGES.DLX,
      'x-dead-letter-routing-key': ROUTING_KEYS.SENTIMENT_DLQ,
    },
  })
  await channel.bindQueue(QUEUES.SENTIMENT, EXCHANGES.EVENTS, ROUTING_KEYS.SENTIMENT_REQUESTED)

  await channel.assertQueue(QUEUES.SENTIMENT_RETRY, {
    durable: true,
    arguments: {
      'x-message-ttl': SENTIMENT_RETRY_TTL_MS,
      'x-dead-letter-exchange': EXCHANGES.EVENTS,
      'x-dead-letter-routing-key': ROUTING_KEYS.SENTIMENT_REQUESTED,
    },
  })
  await channel.bindQueue(QUEUES.SENTIMENT_RETRY, EXCHANGES.DLX, ROUTING_KEYS.SENTIMENT_RETRY)
}

export async function getRabbitChannel({ connectFn = amqplib.connect } = {}) {
  if (!isRabbitMQEnabled()) {
    return null
  }

  if (cachedConnection && cachedChannel) {
    return cachedChannel
  }

  const connection = await connectFn(process.env.RABBITMQ_URL.trim())
  connection.on('close', clearRefs)
  connection.on('error', (error) => {
    console.warn('[rabbitmq] connection error:', error?.message || error)
    clearRefs()
  })

  const channel = await connection.createChannel()
  channel.on('close', () => {
    cachedChannel = null
  })
  channel.on('error', (error) => {
    console.warn('[rabbitmq] channel error:', error?.message || error)
    cachedChannel = null
  })

  await assertTopology(channel)

  cachedConnection = connection
  cachedChannel = channel
  return channel
}

export async function publishEvent(
  exchange,
  routingKey,
  payload,
  options = {},
  channelOverride = null,
) {
  const channel = channelOverride ?? (await getRabbitChannel())
  if (!channel) {
    return false
  }

  return Boolean(
    channel.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(payload)),
      {
        persistent: true,
        contentType: 'application/json',
        ...options,
      },
    ),
  )
}

export async function closeRabbitMQ() {
  const channel = cachedChannel
  const connection = cachedConnection
  clearRefs()

  if (channel) {
    try {
      await channel.close()
    } catch {
      // swallow close errors
    }
  }

  if (connection) {
    try {
      await connection.close()
    } catch {
      // swallow close errors
    }
  }
}
