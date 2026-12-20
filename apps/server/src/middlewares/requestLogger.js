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

  res.on('finish', () => {
    const duration = Math.round(performance.now() - startedAt)
    console.log(`[${getLevel(res.statusCode)}] ${req.method} ${path} ${res.statusCode} - ${duration} ms`)
  })

  next()
}

export default requestLogger
