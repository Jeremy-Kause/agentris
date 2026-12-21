import { trace } from '@opentelemetry/api'

const endpoint = (process.env.OTEL_EXPORTER_OTLP_ENDPOINT || '').trim()

if (endpoint) {
  const { NodeSDK } = await import('@opentelemetry/sdk-node')
  const { OTLPTraceExporter } = await import('@opentelemetry/exporter-trace-otlp-http')
  const { HttpInstrumentation } = await import('@opentelemetry/instrumentation-http')
  const { ExpressInstrumentation } = await import('@opentelemetry/instrumentation-express')
  const { AmqplibInstrumentation } = await import('@opentelemetry/instrumentation-amqplib')

  const sdk = new NodeSDK({
    serviceName: process.env.OTEL_SERVICE_NAME || 'agentris-server',
    traceExporter: new OTLPTraceExporter({
      url: `${endpoint.replace(/\/+$/, '')}/v1/traces`,
    }),
    instrumentations: [
      new HttpInstrumentation({
        ignoreIncomingRequestHook: (req) => req.url === '/metrics',
      }),
      new ExpressInstrumentation(),
      new AmqplibInstrumentation(),
    ],
  })

  sdk.start()

  const shutdown = () => {
    sdk.shutdown().catch(() => {})
  }
  process.once('SIGTERM', shutdown)
  process.once('SIGINT', shutdown)
}

export function getActiveTraceId() {
  return trace.getActiveSpan()?.spanContext().traceId || ''
}
