import { formatShortDate } from '@/utils/date'
import { PERIOD_OPTIONS, resolvePeriodBounds } from '@/utils/periodFilter'

export function formatPeriodRangeLabel(period, startDate, endDate) {
  const bounds = resolvePeriodBounds(period, startDate, endDate)
  const start = bounds.start || startDate
  const end = bounds.end || endDate
  if (!start || !end) {
    return PERIOD_OPTIONS.find((option) => option.value === period)?.label || 'Pilih periode'
  }
  if (start === end) return formatShortDate(start)
  const range = `${formatShortDate(start)}–${formatShortDate(end)}`
  return `${period === 'minggu' ? '7 hari · ' : ''}${range}`
}
