import assert from 'node:assert/strict'
import { test } from 'node:test'

import { EXCHANGES, ROUTING_KEYS } from '../../../../src/utils/rabbitmq.js'
import {
  MAX_SENTIMENT_RETRIES,
  processSentimentMessage,
} from '../../../../src/services/Ulasan/workers/sentimentConsumer.js'

function createMockChannel() {
  const acks = []
  const nacks = []
  return {
    acks,
    nacks,
    ack(msg) {
      acks.push(msg)
    },
    nack(msg, allUpTo, requeue) {
      nacks.push({ msg, allUpTo, requeue })
    },
  }
}

function createMsg(content, headers = {}) {
  return {
    content: Buffer.from(typeof content === 'string' ? content : JSON.stringify(content), 'utf8'),
    properties: { headers },
  }
}

test('processSentimentMessage updates DB and acks valid message when AI returns sentiment', async () => {
  const updates = []
  const channel = createMockChannel()
  const payload = {
    event: ROUTING_KEYS.SENTIMENT_REQUESTED,
    version: 1,
    reviews: [
      { idUlasan: 'rev-1', isiUlasan: 'Sangat bagus' },
      { idUlasan: 'rev-2', isiUlasan: 'Biasa saja' },
    ],
  }
  const msg = createMsg(payload)

  const outcome = await processSentimentMessage(msg, channel, {
    analyzeSentiment: async (reviews) => {
      assert.deepEqual(reviews, payload.reviews)
      return new Map([['rev-1', { sentimen: 'positif', confidence: 0.92 }]])
    },
    updateUlasanSentiment: async (idUlasan, sentiment) => {
      updates.push({ idUlasan, sentiment })
      return { idUlasan, ...sentiment }
    },
    publishEvent: async () => {
      throw new Error('should not republish on success')
    },
  })

  assert.equal(outcome, 'processed')
  assert.deepEqual(updates, [
    { idUlasan: 'rev-1', sentiment: { sentimen: 'positif', confidence: 0.92 } },
  ])
  assert.equal(channel.acks.length, 1)
  assert.equal(channel.acks[0], msg)
  assert.equal(channel.nacks.length, 0)
})

test('processSentimentMessage nacks to DLQ on invalid JSON or empty reviews', async () => {
  const warnings = []
  const origWarn = console.warn
  console.warn = (...args) => warnings.push(args.join(' '))

  try {
    const channelInvalid = createMockChannel()
    const badMsg = createMsg('{not-json')
    const outInvalid = await processSentimentMessage(badMsg, channelInvalid, {
      analyzeSentiment: async () => {
        throw new Error('should not call analyzeSentiment')
      },
    })
    assert.equal(outInvalid, 'dlq')
    assert.deepEqual(channelInvalid.nacks, [{ msg: badMsg, allUpTo: false, requeue: false }])
    assert.equal(channelInvalid.acks.length, 0)

    const channelEmpty = createMockChannel()
    const emptyMsg = createMsg({ event: ROUTING_KEYS.SENTIMENT_REQUESTED, reviews: [] })
    const outEmpty = await processSentimentMessage(emptyMsg, channelEmpty, {
      analyzeSentiment: async () => {
        throw new Error('should not call analyzeSentiment')
      },
    })
    assert.equal(outEmpty, 'dlq')
    assert.deepEqual(channelEmpty.nacks, [{ msg: emptyMsg, allUpTo: false, requeue: false }])
    assert.equal(channelEmpty.acks.length, 0)
    assert.ok(warnings.length >= 2)
  } finally {
    console.warn = origWarn
  }
})

test('processSentimentMessage retries via DLX when AI returns empty Map and retryCount < MAX_SENTIMENT_RETRIES', async () => {
  const published = []
  const channel = createMockChannel()
  const payload = {
    event: ROUTING_KEYS.SENTIMENT_REQUESTED,
    version: 1,
    reviews: [{ idUlasan: 'rev-1', isiUlasan: 'Mantap' }],
  }
  const msg = createMsg(payload, { 'x-retry-count': 0 })

  const outcome = await processSentimentMessage(msg, channel, {
    analyzeSentiment: async () => new Map(),
    updateUlasanSentiment: async () => {
      throw new Error('should not update DB when AI returns empty Map')
    },
    publishEvent: async (exchange, routingKey, body, options, ch) => {
      published.push({ exchange, routingKey, body, options, ch })
      return true
    },
  })

  assert.equal(MAX_SENTIMENT_RETRIES, 3)
  assert.equal(outcome, 'retried')
  assert.equal(published.length, 1)
  assert.equal(published[0].exchange, EXCHANGES.DLX)
  assert.equal(published[0].routingKey, ROUTING_KEYS.SENTIMENT_RETRY)
  assert.deepEqual(published[0].body, payload)
  assert.deepEqual(published[0].options, { headers: { 'x-retry-count': 1 } })
  assert.equal(published[0].ch, channel)
  assert.equal(channel.acks.length, 1)
  assert.equal(channel.acks[0], msg)
  assert.equal(channel.nacks.length, 0)
})

test('processSentimentMessage nacks to DLQ when AI returns empty Map and retryCount reached MAX_SENTIMENT_RETRIES', async () => {
  let publishCalled = false
  const channel = createMockChannel()
  const payload = {
    event: ROUTING_KEYS.SENTIMENT_REQUESTED,
    version: 1,
    reviews: [{ idUlasan: 'rev-1', isiUlasan: 'Mantap' }],
  }
  const msg = createMsg(payload, { 'x-retry-count': 3 })

  const outcome = await processSentimentMessage(msg, channel, {
    analyzeSentiment: async () => new Map(),
    publishEvent: async () => {
      publishCalled = true
      return true
    },
  })

  assert.equal(outcome, 'dlq')
  assert.equal(publishCalled, false)
  assert.deepEqual(channel.nacks, [{ msg, allUpTo: false, requeue: false }])
  assert.equal(channel.acks.length, 0)
})

test('processSentimentMessage still acks when review was already deleted (updateUlasanSentiment returns null)', async () => {
  const channel = createMockChannel()
  const payload = {
    event: ROUTING_KEYS.SENTIMENT_REQUESTED,
    version: 1,
    reviews: [{ idUlasan: 'deleted-rev', isiUlasan: 'Sudah dihapus' }],
  }
  const msg = createMsg(payload)

  const outcome = await processSentimentMessage(msg, channel, {
    analyzeSentiment: async () => new Map([['deleted-rev', { sentimen: 'netral', confidence: 0.5 }]]),
    updateUlasanSentiment: async () => null,
  })

  assert.equal(outcome, 'processed')
  assert.equal(channel.acks.length, 1)
  assert.equal(channel.acks[0], msg)
  assert.equal(channel.nacks.length, 0)
})
