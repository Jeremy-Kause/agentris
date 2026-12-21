import assert from 'node:assert/strict'
import { before, describe, test } from 'node:test'

import { http, login } from './helpers.mjs'

describe('keamanan: autentikasi, otorisasi, validasi input', () => {
  let owner
  let staff

  before(async () => {
    const ownerLogin = await login()
    assert.equal(ownerLogin.status, 200, JSON.stringify(ownerLogin.json))
    owner = ownerLogin.cookies

    const email = `staf-${Date.now()}@example.com`
    const password = 'staffuji123'
    const created = await http('/api/users', { method: 'POST', cookie: owner, body: { nama: 'Staf Uji', email, password } })
    assert.equal(created.status, 201, JSON.stringify(created.json))
    staff = (await login(email, password)).cookies
  })

  for (const [id, path] of [
    ['SEC-01', '/api/menus'],
    ['SEC-02', '/api/catatan'],
    ['SEC-03', '/api/ulasan'],
    ['SEC-04', '/api/dashboard'],
  ]) {
    test(`${id} ${path} tanpa token ditolak`, async () => {
      assert.equal((await http(path)).status, 401)
    })
  }

  test('SEC-05 JWT dengan signature diubah ditolak', async () => {
    const tampered = owner.replace(/accessToken=([^;]+)/, (_, token) => {
      const suffix = token.endsWith('AAA') ? 'BBB' : 'AAA'
      return `accessToken=${token.slice(0, -3)}${suffix}`
    })
    assert.equal((await http('/api/auth/me', { cookie: tampered })).status, 401)
  })

  test('SEC-06 staff tidak boleh menambah menu', async () => {
    const body = { name: 'Menu Uji Staf', kategori: 'Lainnya', price: 1000, aktif: true }
    assert.equal((await http('/api/menus', { method: 'POST', cookie: staff, body })).status, 403)
  })

  test('SEC-07 staff tidak boleh melihat daftar user', async () => {
    assert.equal((await http('/api/users', { cookie: staff })).status, 403)
  })

  test('SEC-08 staff tidak boleh menghapus ulasan', async () => {
    assert.equal((await http('/api/ulasan/apa-saja', { method: 'DELETE', cookie: staff })).status, 403)
  })

  test('SEC-09 input tidak valid ditolak', async () => {
    const body = { reviews: [{ isiUlasan: 'x', tanggal: 'kemarin' }] }
    assert.equal((await http('/api/ulasan', { method: 'POST', cookie: owner, body })).status, 400)
  })

  test('SEC-10 JSON rusak ditolak', async () => {
    const res = await http('/api/ulasan', { method: 'POST', cookie: owner, raw: '{"reviews":[' })
    assert.equal(res.status, 400)
  })

  test('SEC-11 body 200 KB ditolak', async () => {
    const raw = JSON.stringify({ x: 'a'.repeat(200_000) })
    assert.equal((await http('/api/ulasan', { method: 'POST', cookie: owner, raw })).status, 413)
  })

  test('SEC-12 server tidak membocorkan X-Powered-By', async () => {
    const res = await http('/health/server')
    assert.equal(res.headers.get('x-powered-by'), null)
  })

  test('SEC-13 CORS tidak memantulkan origin asing', async () => {
    const res = await http('/api/menus', {
      method: 'OPTIONS',
      headers: { origin: 'http://evil.example', 'access-control-request-method': 'GET' },
    })
    const allowed = res.headers.get('access-control-allow-origin')
    assert.notEqual(allowed, 'http://evil.example')
    assert.notEqual(allowed, '*')
  })

  test('SEC-14 refresh token tidak bisa dipakai lagi setelah logout', async () => {
    const session = (await login()).cookies
    await http('/api/auth/logout', { method: 'POST', cookie: session, body: {} })
    const res = await http('/api/auth/refresh', { method: 'POST', cookie: session, body: {} })
    assert.ok([400, 401].includes(res.status), `status ${res.status}`)
  })
})
