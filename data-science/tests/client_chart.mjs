// Resolve the Vite date alias only while importing the actual dashboard module.
import { registerHooks } from 'node:module'

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@/utils/date') {
      return { url: new URL('../../apps/client/src/utils/date.js', import.meta.url).href, shortCircuit: true }
    }
    return nextResolve(specifier, context)
  },
})
const { normalizeDashboardChart } = await import('../../apps/client/src/Presentation/Dashboard/utils/dashboardChart.js')
hooks.deregister()
export { normalizeDashboardChart }
