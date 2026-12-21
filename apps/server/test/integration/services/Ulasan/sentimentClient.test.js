import { after, afterEach, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'

import {
  analyzeSentiment,
  resetSentimentCircuitBreaker,
} from '../../../../src/services/Ulasan/utils/sentimentClient.js'
import { createMockAIServer } from '../../../helpers/chatFixture.js'

const mockKey = randomBytes(32).toString('hex')
const mockAI = createMockAIServer(mockKey)
const previousUrl = process.env.AI_SERVICE_URL
const previousKey = process.env.AI_INTERNAL_API_KEY

before(async () => {
  process.env.AI_SERVICE_URL = await mockAI.start()
  process.env.AI_INTERNAL_API_KEY = mockKey
})

after(() => {
  mockAI.close()
  if (previousUrl === undefined) delete process.env.AI_SERVICE_URL
  else process.env.AI_SERVICE_URL = previousUrl
  if (previousKey === undefined) delete process.env.AI_INTERNAL_API_KEY
  else process.env.AI_INTERNAL_API_KEY = previousKey
})

beforeEach(() => resetSentimentCircuitBreaker())
afterEach(() => resetSentimentCircuitBreaker())

test('klien sentimen mengirim X-API-Key ke AI Service', async () => {
  const result = await analyzeSentiment([{ idUlasan: 'U1', isiUlasan: 'Enak' }])
  assert.deepEqual(result.get('U1'), { sentimen: 'positif', confidence: 0.9 })
})
