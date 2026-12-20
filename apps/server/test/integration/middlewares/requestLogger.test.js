import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import express from 'express'
import requestLogger from '../../../src/middlewares/requestLogger.js'

test('requestLogger mencatat metode, path, status, dan durasi tanpa query maupun isi request', async (t) => {
  const lines = []
  t.mock.method(console, 'log', (line) => lines.push(line))

  const app = express()
  app.use(requestLogger)
  app.use(express.json())
  const api = express.Router()
  api.post('/chat', (req, res) => setTimeout(() => res.json({ ok: true }), 60))
  api.get('/gagal', (req, res) => res.status(500).end())
  app.use('/api', api)

  const server = app.listen(0)
  await once(server, 'listening')
  t.after(() => server.close())
  const base = `http://127.0.0.1:${server.address().port}`

  await fetch(`${base}/api/chat?q=rahasia`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'isi pesan' }),
  })
  await fetch(`${base}/api/tidak-ada`)
  await fetch(`${base}/api/gagal`)

  assert.equal(lines.length, 3)
  assert.match(lines[0], /^\[INFO\] POST \/api\/chat 200 - \d+ ms$/)
  assert.ok(Number(lines[0].match(/(\d+) ms$/)[1]) >= 50)
  assert.match(lines[1], /^\[WARN\] GET \/api\/tidak-ada 404 - \d+ ms$/)
  assert.match(lines[2], /^\[ERROR\] GET \/api\/gagal 500 - \d+ ms$/)
})

test('requestLogger menyertakan X-Request-Id bila dikirim gateway', async (t) => {
  const lines = []
  t.mock.method(console, 'log', (line) => lines.push(line))

  const app = express()
  app.use(requestLogger)
  app.get('/api/ping', (req, res) => res.json({ ok: true }))

  const server = app.listen(0)
  await once(server, 'listening')
  t.after(() => server.close())
  const base = `http://127.0.0.1:${server.address().port}`

  await fetch(`${base}/api/ping`, {
    headers: { 'X-Request-Id': 'gw-abc123' },
  })

  assert.equal(lines.length, 1)
  assert.match(lines[0], /^\[INFO\] GET \/api\/ping 200 - \d+ ms \[req=gw-abc123\]$/)
})
