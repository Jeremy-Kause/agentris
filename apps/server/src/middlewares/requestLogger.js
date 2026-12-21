import { getActiveTraceId } from '../utils/tracing.js'

const getLevel = (statusCode) => {
  if (statusCode >= 500) return 'ERROR'
  if (statusCode >= 400) return 'WARN'
  return 'INFO'
}

// Mencatat satu baris per request, contoh: [INFO] POST /api/chat 200 - 1205 ms
// Query string tidak dicatat karena bisa berisi kata pencarian pengguna.
const requestLogger = (req, res, next) => {
  const startedAt = performance.now()
  const path = req.originalUrl.split('?')[0]
  const rawId = req.headers['x-request-id']
  const requestId =
    typeof rawId === 'string' && rawId.trim()
      ? rawId.replace(/[\r\n\s]/g, '').slice(0, 64)
      : ''
  const reqSuffix = requestId ? ` [req=${requestId}]` : ''

  res.on('finish', () => {
    const duration = Math.round(performance.now() - startedAt)
    const level = getLevel(res.statusCode)
    if (process.env.LOG_FORMAT === 'json') {
      const traceId = getActiveTraceId()
      console.log(
        JSON.stringify({
          time: new Date().toISOString(),
          level,
          method: req.method,
          path,
          status: res.statusCode,
          durationMs: duration,
          ...(requestId && { requestId }),
          ...(traceId && { traceId }),
        }),
      )
      return
    }
    console.log(`[${level}] ${req.method} ${path} ${res.statusCode} - ${duration} ms${reqSuffix}`)
  })

  next()
}

export default requestLogger
