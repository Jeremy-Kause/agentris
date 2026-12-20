import { after, before, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { randomBytes } from 'node:crypto'

import {
  AIChatClientError,
  resetChatCircuitBreaker,
  sendChatToAI,
} from '../../../../src/services/ChatBot/utils/aiChatClient.js'
import { createMockAIServer } from '../../../helpers/chatFixture.js'

const mockKey = randomBytes(32).toString('hex')
const mockAI = createMockAIServer(mockKey)
const previousUrl = process.env.AI_SERVICE_URL
const previousKey = process.env.AI_INTERNAL_API_KEY
let aiUrl

before(async () => {
  aiUrl = await mockAI.start()
  process.env.AI_SERVICE_URL = aiUrl
  process.env.AI_INTERNAL_API_KEY = mockKey
})

after(() => {
  mockAI.close()
  if (previousUrl === undefined) delete process.env.AI_SERVICE_URL
  else process.env.AI_SERVICE_URL = previousUrl
  if (previousKey === undefined) delete process.env.AI_INTERNAL_API_KEY
  else process.env.AI_INTERNAL_API_KEY = previousKey
})

beforeEach(() => resetChatCircuitBreaker())

const expectAIError = (code) => (error) =>
  error instanceof AIChatClientError && error.code === code

describe('aiChatClient', () => {
  const input = { text: 'halo', referenceDate: '2026-12-18', userRole: 'owner' }

  test('meneruskan respons AI beserta intent', async () => {
    const data = await sendChatToAI(input)
    assert.equal(data.type, 'reply')
    assert.equal(data.intent, 'di_luar_konteks')
  })

  test('AI lebih lambat dari batas waktu menjadi AI_TIMEOUT', async () => {
    await assert.rejects(
      sendChatToAI({ ...input, text: 'lambat' }, { timeoutMs: 100 }),
      expectAIError('AI_TIMEOUT'),
    )
  })

  test('HTTP 429 dari AI menjadi AI_QUOTA_EXCEEDED', async () => {
    await assert.rejects(
      sendChatToAI({ ...input, text: 'kuota' }),
      expectAIError('AI_QUOTA_EXCEEDED'),
    )
  })

  test('HTTP 5xx dan respons tidak dikenal menjadi AI_UNAVAILABLE', async () => {
    await assert.rejects(
      sendChatToAI({ ...input, text: 'rusak' }),
      expectAIError('AI_UNAVAILABLE'),
    )
    await assert.rejects(
      sendChatToAI({ ...input, text: 'aneh' }),
      expectAIError('AI_UNAVAILABLE'),
    )
  })

  test('AI mati menjadi AI_UNAVAILABLE', async () => {
    const closed = http.createServer()
    await new Promise((resolve) => closed.listen(0, '127.0.0.1', resolve))
    const { port } = closed.address()
    await new Promise((resolve) => closed.close(resolve))

    process.env.AI_SERVICE_URL = `http://127.0.0.1:${port}`
    try {
      await assert.rejects(sendChatToAI(input), expectAIError('AI_UNAVAILABLE'))
    } finally {
      process.env.AI_SERVICE_URL = aiUrl
    }
  })

  test('AI_INTERNAL_API_KEY kosong menjadi AI_UNAVAILABLE', async () => {
    const previous = process.env.AI_INTERNAL_API_KEY
    delete process.env.AI_INTERNAL_API_KEY
    try {
      await assert.rejects(sendChatToAI(input), expectAIError('AI_UNAVAILABLE'))
    } finally {
      process.env.AI_INTERNAL_API_KEY = previous
    }
  })
})
