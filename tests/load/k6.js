// Load test Agentris, dijalankan di jaringan compose (tanpa gateway, agar rate limit Nginx tidak ikut terukur).
// PROFILE = smoke | load | stress | sentiment
import http from 'k6/http'
import { check, fail, sleep } from 'k6'
import { Counter } from 'k6/metrics'

const PROFILE = __ENV.PROFILE || 'smoke'
const API = __ENV.API_URL || 'http://server:3000/api'
const AI = __ENV.AI_URL || 'http://ai-service:8000'
const API_KEY = __ENV.AI_INTERNAL_API_KEY || 'dev-internal-api-key-change-in-production'
const READS = ['/menus', '/dashboard', '/ulasan', '/catatan']
const rateLimited = new Counter('rate_limited')

const SCENARIOS = {
  smoke: { executor: 'constant-vus', vus: 1, duration: '30s' },
  load: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '30s', target: 20 },
      { duration: '2m', target: 20 },
      { duration: '30s', target: 0 },
    ],
  },
  // Mencari titik patah, jadi threshold boleh merah dan run tidak dihentikan.
  stress: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '45s', target: 20 },
      { duration: '45s', target: 50 },
      { duration: '45s', target: 100 },
      { duration: '45s', target: 200 },
      { duration: '30s', target: 0 },
    ],
  },
  sentiment: { executor: 'constant-vus', vus: 10, duration: '1m' },
}

export const options = {
  scenarios: { [PROFILE]: SCENARIOS[PROFILE] },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: [PROFILE === 'sentiment' ? 'p(95)<1000' : 'p(95)<500'],
    rate_limited: ['count==0'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
}

const JSON_HEADERS = { 'Content-Type': 'application/json' }

function track(res, expected) {
  if (res.status === 429) rateLimited.add(1)
  check(res, { 'status sesuai': (r) => r.status === expected })
}

// Login sekali untuk semua VU, supaya limiter login tidak tersentuh.
export function setup() {
  if (PROFILE === 'sentiment') return {}
  const res = http.post(
    `${API}/auth/login`,
    JSON.stringify({
      email: __ENV.SEED_OWNER_EMAIL || 'owner@example.com',
      password: __ENV.SEED_OWNER_PASSWORD || 'owner1234',
    }),
    { headers: JSON_HEADERS },
  )
  if (res.status !== 200) fail(`login gagal: ${res.status} ${res.body}`)
  return { cookie: `accessToken=${res.cookies.accessToken[0].value}` }
}

function sentimentIteration() {
  const body = { reviews: [{ id: `load-${__VU}-${__ITER}`, text: 'Sotonya enak tapi antreannya lama sekali' }] }
  const headers = { ...JSON_HEADERS, 'X-API-Key': API_KEY }
  track(http.post(`${AI}/sentiment`, JSON.stringify(body), { headers }), 200)
}

function apiIteration({ cookie }) {
  const headers = { ...JSON_HEADERS, Cookie: cookie }
  // 10% tulis: jalur asinkron (DB + RabbitMQ + worker), sisanya baca.
  if (Math.random() < 0.1) {
    const body = {
      reviews: [{ sumber: 'manual', rating: 5, isiUlasan: 'Ulasan load test: enak dan cepat', tanggal: '2026-12-21' }],
    }
    track(http.post(`${API}/ulasan`, JSON.stringify(body), { headers, tags: { name: 'POST /ulasan' } }), 201)
  } else {
    const path = READS[Math.floor(Math.random() * READS.length)]
    track(http.get(`${API}${path}`, { headers, tags: { name: `GET ${path}` } }), 200)
  }
  sleep(1)
}

export default function (data) {
  if (PROFILE === 'sentiment') sentimentIteration()
  else apiIteration(data)
}

export function handleSummary(data) {
  const { http_reqs: reqs, http_req_duration: duration, http_req_failed: failed } = data.metrics
  const line =
    `${PROFILE}: ${reqs.values.count} request, ${reqs.values.rate.toFixed(1)} rps, ` +
    `p95 ${duration.values['p(95)'].toFixed(1)} ms, p99 ${duration.values['p(99)'].toFixed(1)} ms, ` +
    `gagal ${(failed.values.rate * 100).toFixed(2)}%\n`
  return { [`/reports/${PROFILE}-summary.json`]: JSON.stringify(data, null, 2), stdout: line }
}
