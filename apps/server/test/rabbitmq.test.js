import { afterEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'

import {
  EXCHANGES,
  QUEUES,
  ROUTING_KEYS,
  SENTIMENT_RETRY_TTL_MS,
  assertTopology,
  closeRabbitMQ,
  getRabbitChannel,
  isRabbitMQEnabled,
  publishEvent,
} from '../src/utils/rabbitmq.js'

const originalRabbitUrl = process.env.RABBITMQ_URL

afterEach(async () => {
  await closeRabbitMQ()
  if (originalRabbitUrl === undefined) {
    delete process.env.RABBITMQ_URL
  } else {
    process.env.RABBITMQ_URL = originalRabbitUrl
  }
})

describe('isRabbitMQEnabled', () => {
  test('returns false when RABBITMQ_URL is unset or whitespace', () => {
    delete process.env.RABBITMQ_URL
    assert.equal(isRabbitMQEnabled(), false)

    process.env.RABBITMQ_URL = ''
    assert.equal(isRabbitMQEnabled(), false)

    process.env.RABBITMQ_URL = '   \t\n  '
    assert.equal(isRabbitMQEnabled(), false)
  })

  test('returns true when RABBITMQ_URL is set', () => {
    process.env.RABBITMQ_URL = 'amqp://guest:guest@localhost:5672'
    assert.equal(isRabbitMQEnabled(), true)
  })
})

describe('assertTopology', () => {
  test('declares 2 durable direct exchanges, 3 durable queues with DLX/TTL args, and 3 bindings', async () => {
    const exchanges = []
    const queues = []
    const bindings = []

    const mockChannel = {
      async assertExchange(name, type, options) {
        exchanges.push({ name, type, options })
      },
      async assertQueue(name, options) {
        queues.push({ name, options })
      },
      async bindQueue(queue, exchange, routingKey) {
        bindings.push({ queue, exchange, routingKey })
      },
    }

    await assertTopology(mockChannel)

    assert.equal(SENTIMENT_RETRY_TTL_MS, 15_000)

    assert.deepEqual(exchanges, [
      { name: EXCHANGES.EVENTS, type: 'direct', options: { durable: true } },
      { name: EXCHANGES.DLX, type: 'direct', options: { durable: true } },
    ])

    assert.deepEqual(queues, [
      { name: QUEUES.SENTIMENT_DLQ, options: { durable: true } },
      {
        name: QUEUES.SENTIMENT,
        options: {
          durable: true,
          arguments: {
            'x-dead-letter-exchange': EXCHANGES.DLX,
            'x-dead-letter-routing-key': ROUTING_KEYS.SENTIMENT_DLQ,
          },
        },
      },
      {
        name: QUEUES.SENTIMENT_RETRY,
        options: {
          durable: true,
          arguments: {
            'x-message-ttl': SENTIMENT_RETRY_TTL_MS,
            'x-dead-letter-exchange': EXCHANGES.EVENTS,
            'x-dead-letter-routing-key': ROUTING_KEYS.SENTIMENT_REQUESTED,
          },
        },
      },
    ])

    assert.deepEqual(bindings, [
      {
        queue: QUEUES.SENTIMENT_DLQ,
        exchange: EXCHANGES.DLX,
        routingKey: ROUTING_KEYS.SENTIMENT_DLQ,
      },
      {
        queue: QUEUES.SENTIMENT,
        exchange: EXCHANGES.EVENTS,
        routingKey: ROUTING_KEYS.SENTIMENT_REQUESTED,
      },
      {
        queue: QUEUES.SENTIMENT_RETRY,
        exchange: EXCHANGES.DLX,
        routingKey: ROUTING_KEYS.SENTIMENT_RETRY,
      },
    ])
  })
})

describe('getRabbitChannel', () => {
  test('returns null when RABBITMQ_URL is empty or unset', async () => {
    delete process.env.RABBITMQ_URL
    let connectCalls = 0
    const ch1 = await getRabbitChannel({
      connectFn: async () => {
        connectCalls += 1
        throw new Error('should not be called')
      },
    })
    assert.equal(ch1, null)

    process.env.RABBITMQ_URL = '   '
    const ch2 = await getRabbitChannel({
      connectFn: async () => {
        connectCalls += 1
        throw new Error('should not be called')
      },
    })
    assert.equal(ch2, null)
    assert.equal(connectCalls, 0)
  })
})

describe('publishEvent', () => {
  test('serializes payload as JSON Buffer with persistent and contentType defaults and merges options', async () => {
    const published = []
    const mockChannel = {
      publish(exchange, routingKey, content, options) {
        published.push({ exchange, routingKey, content, options })
        return true
      },
    }

    const payload = { ulasanId: 'abc-123', text: 'mantap' }
    const result = await publishEvent(
      EXCHANGES.EVENTS,
      ROUTING_KEYS.SENTIMENT_REQUESTED,
      payload,
      { headers: { 'x-attempt': 1 }, expiration: '5000' },
      mockChannel,
    )

    assert.equal(result, true)
    assert.equal(published.length, 1)
    assert.equal(published[0].exchange, EXCHANGES.EVENTS)
    assert.equal(published[0].routingKey, ROUTING_KEYS.SENTIMENT_REQUESTED)
    assert.ok(Buffer.isBuffer(published[0].content))
    assert.deepEqual(JSON.parse(published[0].content.toString('utf8')), payload)
    assert.deepEqual(published[0].options, {
      persistent: true,
      contentType: 'application/json',
      headers: { 'x-attempt': 1 },
      expiration: '5000',
    })
  })

  test('returns false when disabled and no channel override is passed', async () => {
    delete process.env.RABBITMQ_URL
    const result = await publishEvent(
      EXCHANGES.EVENTS,
      ROUTING_KEYS.SENTIMENT_REQUESTED,
      { ulasanId: 'abc-123' },
    )
    assert.equal(result, false)
  })
})
