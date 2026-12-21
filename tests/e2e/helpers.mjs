// Helper uji end-to-end terhadap stack docker-compose.yml yang sedang hidup.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const BASE_URL = (process.env.GATEWAY_URL || 'http://localhost:8080').replace(/\/+$/, '')
const EMAIL = process.env.SEED_OWNER_EMAIL || 'owner@example.com'
const PASSWORD = process.env.SEED_OWNER_PASSWORD || 'owner1234'
const GATEWAY_LIMITED = /^Terlalu banyak permintaan/

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const compose = (...args) =>
  execFileSync('docker', ['compose', '--env-file', '.env.docker.example', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })

async function send(path, { method = 'GET', body, raw, cookie, headers = {} } = {}) {
  const payload = raw ?? (body === undefined ? undefined : JSON.stringify(body))
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(payload === undefined ? {} : { 'content-type': 'application/json' }),
      ...(cookie ? { cookie } : {}),
      ...headers,
    },
    body: payload,
  })
  const text = await res.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {
    // Respons HTML atau kosong.
  }
  const cookies = res.headers.getSetCookie().map((entry) => entry.split(';')[0]).join('; ')
  return { status: res.status, json, cookies, headers: res.headers }
}

export async function http(path, options) {
  for (let attempt = 0; ; attempt += 1) {
    const res = await send(path, options)
    // Gateway membatasi /api/auth 10 req/menit; suite yang diulang menunggu jatahnya terisi lagi.
    const gatewayAuthLimit =
      path.startsWith('/api/auth/') && res.status === 429 && GATEWAY_LIMITED.test(res.json?.message)
    if (!gatewayAuthLimit || attempt >= 10) return res
    await sleep(7000)
  }
}

export const login = (email = EMAIL, password = PASSWORD) =>
  http('/api/auth/login', { method: 'POST', body: { email, password } })

export async function waitFor(fn, ms, interval = 1000) {
  const until = Date.now() + ms
  do {
    const value = await fn()
    if (value) return value
    await sleep(interval)
  } while (Date.now() < until)
  return undefined
}

export const queueDepth = (name) =>
  JSON.parse(
    compose('exec', '-T', 'rabbitmq', 'rabbitmqctl', '-q', 'list_queues', 'name', 'messages', '--formatter', 'json'),
  ).find((queue) => queue.name === name)?.messages ?? 0

export const createReview = (cookie, marker, text) =>
  http('/api/ulasan', {
    method: 'POST',
    cookie,
    body: {
      reviews: [{ sumber: 'manual', rating: 4, isiUlasan: `${text} [${marker}]`, tanggal: '2026-12-21' }],
    },
  })

// Menunggu worker mengisi sentimen ulasan bertanda `marker`.
export const waitSentiment = (cookie, marker, ms) =>
  waitFor(async () => {
    const res = await http('/api/ulasan', { cookie })
    const review = res.json?.data?.reviews?.find((item) => JSON.stringify(item).includes(marker))
    return review?.sentimen ? review : undefined
  }, ms)
