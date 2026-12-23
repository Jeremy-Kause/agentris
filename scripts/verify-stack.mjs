import assert from 'node:assert/strict'

const GATEWAY_URL = (process.env.GATEWAY_URL || 'http://localhost:8080').replace(/\/+$/, '')
const EMAIL = process.env.SEED_OWNER_EMAIL || 'owner@example.com'
const PASSWORD = process.env.SEED_OWNER_PASSWORD || 'owner1234'
const READ_ONLY = process.env.VERIFY_READ_ONLY === 'true'
const CHECK_CHAT = process.env.VERIFY_CHAT === 'true'

let cookieHeader = ''
let failed = false

async function check(name, fn) {
  try {
    await fn()
    console.log(`PASS: ${name}`)
  } catch (error) {
    failed = true
    console.error(`FAIL: ${name} — ${error.message}`)
  }
}

function extractAccessCookie(res) {
  const cookies = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : (res.headers.get('set-cookie') ? [res.headers.get('set-cookie')] : [])

  const access = cookies.find((entry) => entry.startsWith('accessToken='))
  assert.ok(access, 'Cookie accessToken tidak ditemukan di header Set-Cookie')
  return access.split(';')[0]
}

await check('GET /health (gateway + security headers)', async () => {
  const res = await fetch(`${GATEWAY_URL}/health`)
  assert.equal(res.status, 200)
  const body = await res.json()
  assert.equal(body.gateway, 'nginx')
  assert.ok(res.headers.get('x-request-id'), 'Header x-request-id harus ada')
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(res.headers.get('x-frame-options'), 'DENY')
})

await check('GET /health/server', async () => {
  const res = await fetch(`${GATEWAY_URL}/health/server`)
  assert.equal(res.status, 200)
  const body = await res.json()
  assert.equal(body.status, 'ok')
})

await check('GET /health/ai', async () => {
  const res = await fetch(`${GATEWAY_URL}/health/ai`)
  assert.equal(res.status, 200)
  const body = await res.json()
  assert.equal(body.status, 'ok')
})

await check('GET / (client SPA HTML)', async () => {
  const res = await fetch(`${GATEWAY_URL}/`)
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.match(html, /<html/i)
})

await check('GET /api/chat/tools diblokir 403 oleh gateway', async () => {
  const res = await fetch(`${GATEWAY_URL}/api/chat/tools`)
  assert.equal(res.status, 403)
})

await check('POST /api/auth/login -> GET /api/menus (>= 23 menu seed)', async () => {
  const loginRes = await fetch(`${GATEWAY_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  assert.equal(loginRes.status, 200)
  cookieHeader = extractAccessCookie(loginRes)

  const menusRes = await fetch(`${GATEWAY_URL}/api/menus`, {
    headers: { Cookie: cookieHeader },
  })
  assert.equal(menusRes.status, 200)
  const menusBody = await menusRes.json()
  assert.ok(Array.isArray(menusBody.data), 'data menu harus berupa array')
  assert.ok(menusBody.data.length >= 23, `Diharapkan >= 23 menu seed, dapat ${menusBody.data.length}`)
})

if (!READ_ONLY) {
  await check('POST /api/ulasan (async producer mode: sentimen null)', async () => {
    assert.ok(cookieHeader, 'Login harus lulus terlebih dahulu')
    const res = await fetch(`${GATEWAY_URL}/api/ulasan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
      },
      body: JSON.stringify({
        reviews: [
          {
            sumber: 'manual',
            namaPelanggan: 'Smoke Test',
            rating: 5,
            isiUlasan: 'Kuah soto hangat dan pelayanan cepat.',
            tanggal: '2026-12-21',
          },
        ],
      }),
    })
    assert.equal(res.status, 201)
    const body = await res.json()
    assert.equal(body.data.saved.length, 1)
    assert.equal(body.data.saved[0].sentimen, null)
  })
} else {
  console.log('SKIP: POST /api/ulasan (VERIFY_READ_ONLY=true)')
}

if (CHECK_CHAT) {
  for (const [label, text] of [
    ['identity', 'Halo, siapa kamu dan kamu bisa membantu apa?'],
    ['domain/Gemini', 'Menu apa saja yang ada?'],
  ]) {
    await check(`POST /api/chat (${label})`, async () => {
      assert.ok(cookieHeader, 'Login harus lulus terlebih dahulu')
      const res = await fetch(`${GATEWAY_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeader,
        },
        body: JSON.stringify({ text }),
      })
      assert.equal(res.status, 200, `Expected 200, got ${res.status}`)
      const body = await res.json()
      const reply = body.data?.reply || ''
      assert.ok(typeof reply === 'string' && reply.trim().length > 0, 'reply chat tidak boleh kosong')
      console.log(`  reply preview: ${reply.trim().slice(0, 80).replace(/\s+/g, ' ')}`)
    })
  }
}

if (failed) {
  process.exit(1)
}
