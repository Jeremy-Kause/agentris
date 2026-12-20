import assert from 'node:assert/strict'
import { test } from 'node:test'

import { publishSentimentJob } from '../src/services/Ulasan/utils/sentimentPublisher.js'
import { createUlasanHandlers } from '../src/services/Ulasan/controller/ulasanController.js'
import { EXCHANGES, ROUTING_KEYS } from '../src/utils/rabbitmq.js'
import {
  MAX_SENTIMENT_RETRIES,
  processSentimentMessage,
} from '../src/services/Ulasan/workers/sentimentConsumer.js'

function createMockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
  }
}

function createSampleReq() {
  return {
    body: {
      reviews: [
        {
          sumber: 'Google',
          namaPelanggan: 'Budi',
          rating: 5,
          isiUlasan: 'Pelayanan sangat ramah!',
          tanggal: '2026-12-20',
        },
        {
          sumber: 'Shopee',
          namaPelanggan: '  ',
          rating: 2,
          isiUlasan: 'Pengiriman agak lama',
          tanggal: '2026-12-20',
        },
      ],
    },
  }
}

test('publishSentimentJob returns false on empty or non-array list', async () => {
  let called = false
  const publishFn = async () => {
    called = true
    return true
  }

  assert.equal(await publishSentimentJob([], { publishFn }), false)
  assert.equal(await publishSentimentJob(null, { publishFn }), false)
  assert.equal(called, false)
})

test('publishSentimentJob publishes expected exchange, routing key, and payload shape', async () => {
  let captured = null
  const publishFn = async (exchange, routingKey, payload) => {
    captured = { exchange, routingKey, payload }
    return true
  }

  const ok = await publishSentimentJob(
    [
      { idUlasan: 'rev-1', isiUlasan: 'Mantap', extraField: 'ignored' },
      { idUlasan: 'rev-2', isiUlasan: 'Kurang', rating: 2 },
    ],
    { publishFn },
  )

  assert.equal(ok, true)
  assert.equal(captured.exchange, EXCHANGES.EVENTS)
  assert.equal(captured.routingKey, ROUTING_KEYS.SENTIMENT_REQUESTED)
  assert.equal(captured.payload.event, ROUTING_KEYS.SENTIMENT_REQUESTED)
  assert.equal(captured.payload.version, 1)
  assert.deepEqual(captured.payload.reviews, [
    { idUlasan: 'rev-1', isiUlasan: 'Mantap' },
    { idUlasan: 'rev-2', isiUlasan: 'Kurang' },
  ])
  assert.equal(typeof captured.payload.requestedAt, 'string')
  assert.ok(!Number.isNaN(Date.parse(captured.payload.requestedAt)))
})

test('addUlasan with broker enabled saves null sentiment, publishes job, skips sync analyzeSentiment, returns 201', async () => {
  let savedRecords = null
  let publishedRecords = null
  let analyzeCalled = false

  const { addUlasan } = createUlasanHandlers({
    repository: {
      createManyUlasan: async (records) => {
        savedRecords = records
        return records
      },
    },
    analyzeSentiment: async () => {
      analyzeCalled = true
      return new Map()
    },
    isRabbitMQEnabled: () => true,
    publishSentimentJob: async (created) => {
      publishedRecords = created
      return true
    },
  })

  const res = createMockRes()
  await addUlasan(createSampleReq(), res)

  assert.equal(res.statusCode, 201)
  assert.equal(res.body.status, 'success')
  assert.equal(res.body.data.saved.length, 2)
  assert.equal(analyzeCalled, false)
  assert.equal(savedRecords.length, 2)
  for (const rec of savedRecords) {
    assert.equal(rec.sentimen, null)
    assert.equal(rec.confidence, null)
  }
  assert.equal(publishedRecords.length, 2)
  assert.equal(res.body.data.saved[0].sentimen, null)
  assert.equal(res.body.data.saved[0].confidence, null)
})

test('addUlasan with broker disabled calls sync analyzeSentiment and skips publishSentimentJob', async () => {
  let savedRecords = null
  let publishCalled = false
  let analyzeCalled = false

  const { addUlasan } = createUlasanHandlers({
    repository: {
      createManyUlasan: async (records) => {
        savedRecords = records
        return records
      },
    },
    analyzeSentiment: async (drafts) => {
      analyzeCalled = true
      return new Map(
        drafts.map((d, idx) => [
          d.idUlasan,
          idx === 0
            ? { sentimen: 'positif', confidence: 0.95 }
            : { sentimen: 'negatif', confidence: 0.8 },
        ]),
      )
    },
    isRabbitMQEnabled: () => false,
    publishSentimentJob: async () => {
      publishCalled = true
      return true
    },
  })

  const res = createMockRes()
  await addUlasan(createSampleReq(), res)

  assert.equal(res.statusCode, 201)
  assert.equal(res.body.status, 'success')
  assert.equal(analyzeCalled, true)
  assert.equal(publishCalled, false)
  assert.equal(savedRecords[0].sentimen, 'positif')
  assert.equal(savedRecords[0].confidence, 0.95)
  assert.equal(savedRecords[1].sentimen, 'negatif')
  assert.equal(savedRecords[1].confidence, 0.8)
  assert.equal(res.body.data.saved[0].sentimen, 'positif')
  assert.equal(res.body.data.saved[1].sentimen, 'negatif')
})

test('addUlasan with broker enabled degrades gracefully when publish returns false', async () => {
  const warnings = []
  const origWarn = console.warn
  console.warn = (...args) => warnings.push(args.join(' '))

  try {
    const { addUlasan } = createUlasanHandlers({
      repository: {
        createManyUlasan: async (records) => records,
      },
      analyzeSentiment: async () => {
        throw new Error('should not be called')
      },
      isRabbitMQEnabled: () => true,
      publishSentimentJob: async () => false,
    })

    const res = createMockRes()
    await addUlasan(createSampleReq(), res)

    assert.equal(res.statusCode, 201)
    assert.equal(res.body.status, 'success')
    assert.equal(res.body.data.saved.length, 2)
    assert.equal(res.body.data.saved[0].sentimen, null)
    assert.equal(res.body.data.saved[0].confidence, null)
    assert.ok(warnings.some((w) => w.includes('broker tidak mengonfirmasi')))
  } finally {
    console.warn = origWarn
  }
})

test('addUlasan with broker enabled degrades gracefully when publish throws', async () => {
  const warnings = []
  const origWarn = console.warn
  console.warn = (...args) => warnings.push(args.join(' '))

  try {
    const { addUlasan } = createUlasanHandlers({
      repository: {
        createManyUlasan: async (records) => records,
      },
      analyzeSentiment: async () => {
        throw new Error('should not be called')
      },
      isRabbitMQEnabled: () => true,
      publishSentimentJob: async () => {
        throw new Error('ECONNREFUSED')
      },
    })

    const res = createMockRes()
    await addUlasan(createSampleReq(), res)

    assert.equal(res.statusCode, 201)
    assert.equal(res.body.status, 'success')
    assert.equal(res.body.data.saved.length, 2)
    assert.equal(res.body.data.saved[0].sentimen, null)
    assert.equal(res.body.data.saved[0].confidence, null)
    assert.ok(warnings.some((w) => w.includes('ECONNREFUSED')))
  } finally {
    console.warn = origWarn
  }
})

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
