import client from 'prom-client'
import { getCircuitBreakerStates } from './circuitBreaker.js'

const STATE_VALUE = {
  closed: 0,
  half_open: 1,
  open: 2,
}

export const metricsRegistry = new client.Registry()
client.collectDefaultMetrics({ register: metricsRegistry })

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests processed by the server',
  labelNames: ['method', 'route', 'status_code'],
  registers: [metricsRegistry],
})

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [metricsRegistry],
})

new client.Gauge({
  name: 'circuit_breaker_state',
  help: 'Circuit breaker state (0=closed, 1=half_open, 2=open)',
  labelNames: ['name'],
  registers: [metricsRegistry],
  collect() {
    for (const breaker of getCircuitBreakerStates()) {
      this.set({ name: breaker.name }, STATE_VALUE[breaker.state] ?? -1)
    }
  },
})

function resolveRouteLabel(req) {
  if (req.route?.path) {
    return `${req.baseUrl || ''}${req.route.path}`
  }
  return 'unmatched'
}

export function metricsMiddleware(req, res, next) {
  if (req.path === '/metrics') return next()

  const endTimer = httpRequestDuration.startTimer()
  res.on('finish', () => {
    const labels = {
      method: req.method,
      route: resolveRouteLabel(req),
      status_code: String(res.statusCode),
    }
    httpRequestsTotal.inc(labels)
    endTimer(labels)
  })

  next()
}

export async function metricsHandler(req, res) {
  res.setHeader('Content-Type', metricsRegistry.contentType)
  res.end(await metricsRegistry.metrics())
}
