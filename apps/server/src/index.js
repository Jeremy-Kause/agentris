import 'dotenv/config'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import routes from './routes/index.js'
import { NotFoundError } from './exceptions/index.js'
import errorHandler from './middlewares/error.js'
import requestLogger from './middlewares/requestLogger.js'
import { metricsHandler, metricsMiddleware } from './utils/metrics.js'
import { closeRabbitMQ, isRabbitMQEnabled } from './utils/rabbitmq.js'
import { startSentimentConsumer } from './services/Ulasan/workers/sentimentConsumer.js'

const app = express()
app.disable('x-powered-by')
const HOST = process.env.HOST || 'localhost'
const PORT = process.env.PORT || 3000
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'
const TRUST_PROXY_HOPS = Number.parseInt(process.env.TRUST_PROXY_HOPS, 10) || 0

// Di balik proxy hosting, IP asli pengguna ada di header X-Forwarded-For.
if (TRUST_PROXY_HOPS > 0) {
  app.set('trust proxy', TRUST_PROXY_HOPS)
}

app.use(requestLogger)
app.use(metricsMiddleware)
app.use(cors({ origin: CLIENT_URL, credentials: true }))
app.use(express.json())
app.use(cookieParser())

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Agentris API is running' })
})

app.get('/metrics', metricsHandler)

app.use('/api', routes)

app.use((req, res, next) => {
  next(new NotFoundError('Resource tidak ditemukan'))
})

app.use(errorHandler)

const server = app.listen(PORT, () => {
  console.log(`Server running on http://${HOST}:${PORT}`)
  const consumerEnabled =
    (process.env.RABBITMQ_CONSUMER_ENABLED ?? 'true').trim().toLowerCase() !== 'false'
  if (isRabbitMQEnabled() && consumerEnabled) {
    startSentimentConsumer().catch((error) => {
      console.warn('[rabbitmq] consumer gagal dijalankan, server tetap aktif:', error.message)
    })
  }
})

let shuttingDown = false
async function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`[server] received ${signal}, shutting down...`)
  server.close(async () => {
    await closeRabbitMQ()
    process.exit(0)
  })
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
