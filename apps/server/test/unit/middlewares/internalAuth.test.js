import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'

import { authenticateInternalApiKey } from '../../../src/middlewares/internalAuth.js'
import errorHandler from '../../../src/middlewares/error.js'
import { createRes } from '../../helpers/httpMock.js'

const mockKey = randomBytes(32).toString('hex')
const previousKey = process.env.AI_INTERNAL_API_KEY

before(() => {
  process.env.AI_INTERNAL_API_KEY = mockKey
})

after(() => {
  if (previousKey === undefined) delete process.env.AI_INTERNAL_API_KEY
  else process.env.AI_INTERNAL_API_KEY = previousKey
})

describe('authenticateInternalApiKey', () => {
  const createInternalReq = (apiKey) => ({
    get(header) {
      return header.toLowerCase() === 'x-api-key' ? apiKey : undefined
    },
  })

  const runAuth = (apiKey) => {
    const req = createInternalReq(apiKey)
    const res = createRes()
    let nextCalled = false

    try {
      authenticateInternalApiKey(req, res, () => {
        nextCalled = true
      })
    } catch (error) {
      errorHandler(error, req, res, () => {})
    }

    return { res, nextCalled }
  }

  test('menolak 503 ketika AI_INTERNAL_API_KEY belum dikonfigurasi', () => {
    const previous = process.env.AI_INTERNAL_API_KEY
    delete process.env.AI_INTERNAL_API_KEY
    try {
      const { res, nextCalled } = runAuth(mockKey)
      assert.equal(nextCalled, false)
      assert.equal(res.statusCode, 503)
      assert.equal(res.body.status, 'error')
    } finally {
      process.env.AI_INTERNAL_API_KEY = previous
    }
  })

  test('menolak 401 ketika header X-API-Key kosong atau salah', () => {
    const missing = runAuth(undefined)
    assert.equal(missing.nextCalled, false)
    assert.equal(missing.res.statusCode, 401)
    assert.equal(missing.res.body.status, 'fail')

    const invalid = runAuth('salah-kunci')
    assert.equal(invalid.nextCalled, false)
    assert.equal(invalid.res.statusCode, 401)
    assert.equal(invalid.res.body.status, 'fail')
  })

  test('memanggil next() ketika X-API-Key valid', () => {
    const { res, nextCalled } = runAuth(mockKey)
    assert.equal(nextCalled, true)
    assert.equal(res.statusCode, null)
  })
})
