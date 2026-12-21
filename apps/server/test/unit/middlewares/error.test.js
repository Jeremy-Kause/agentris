import { test } from 'node:test'
import assert from 'node:assert/strict'

import errorHandler from '../../../src/middlewares/error.js'
import { createRes } from '../../helpers/httpMock.js'

const handle = (t, error) => {
  t.mock.method(console, 'error', () => {})
  const res = createRes()
  errorHandler(error, {}, res, () => {})
  return res
}

test('error tak tertangani tidak membocorkan detail internal ke klien', (t) => {
  const res = handle(t, new Error('Invalid `prisma.user.findMany()` invocation: column "password_hash"'))

  assert.equal(res.statusCode, 500)
  assert.equal(res.body.message, 'Terjadi kesalahan pada server')
})

test('error berstatus eksplisit mempertahankan pesannya', (t) => {
  const res = handle(t, Object.assign(new Error('request entity too large'), { status: 413 }))

  assert.equal(res.statusCode, 413)
  assert.equal(res.body.message, 'request entity too large')
})
