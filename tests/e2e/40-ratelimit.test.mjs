import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'

import { compose, http, login, waitFor } from './helpers.mjs'

describe('rate limit', () => {
  let cookie

  before(async () => {
    const res = await login()
    assert.equal(res.status, 200, JSON.stringify(res.json))
    cookie = res.cookies
  })

  // Limiter login disimpan di memori: tanpa restart, IP penguji terkunci 15 menit.
  after(async () => {
    compose('restart', 'server')
    await waitFor(async () => (await http('/health/server')).status === 200, 60_000)
  })

  test('SEC-15 gateway membatasi lonjakan request', async () => {
    const responses = await Promise.all(Array.from({ length: 150 }, () => http('/api/menus', { cookie })))
    assert.ok(responses.some((res) => res.status === 429))
  })

  test('SEC-16 percobaan login gagal dibatasi aplikasi', { timeout: 120_000 }, async () => {
    const responses = []
    for (let i = 0; i < 7; i += 1) responses.push(await login(undefined, 'salah-password'))

    const blocked = responses.find((res) => res.status === 429)
    assert.ok(blocked, responses.map((res) => res.status).join(','))
    assert.match(blocked.json.message, /^Terlalu banyak percobaan login yang gagal/)
  })
})
