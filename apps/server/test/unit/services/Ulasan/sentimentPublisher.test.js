import assert from 'node:assert/strict'
import { test } from 'node:test'

import { publishSentimentJob } from '../../../../src/services/Ulasan/utils/sentimentPublisher.js'
import { EXCHANGES, ROUTING_KEYS } from '../../../../src/utils/rabbitmq.js'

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
