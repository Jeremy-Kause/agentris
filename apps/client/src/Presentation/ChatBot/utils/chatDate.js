import {
  formatMediumDate,
  formatShortDate,
  getShiftedLocalDate,
  getTodayLocalDate,
  parseLocalDate,
} from '@/utils/date'

const wibTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function toWibDateKey(value) {
  const date = value ? new Date(value) : new Date()
  if (Number.isNaN(date.getTime())) return getTodayLocalDate()
  return getTodayLocalDate(date)
}

export function dateObjectToKey(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function keyToDateObject(dateKey) {
  return parseLocalDate(dateKey) ?? undefined
}

export function formatChatDateHeading(dateKey) {
  if (!dateKey) return ''
  const today = getTodayLocalDate()
  if (dateKey === today) return 'Hari ini'
  if (dateKey === getShiftedLocalDate(1)) return 'Kemarin'
  return formatMediumDate(dateKey)
}

export function formatChatChipDate(dateKey) {
  if (!dateKey) return ''
  const today = getTodayLocalDate()
  if (dateKey === today) return 'Hari ini'
  if (dateKey === getShiftedLocalDate(1)) return 'Kemarin'
  return formatShortDate(dateKey)
}

export function isRangeDateFilter(filter) {
  return Boolean(filter && typeof filter === 'object' && (filter.from || filter.to))
}

export function matchesDateFilter(dateKey, filter) {
  if (!filter || filter === 'semua') return true
  if (typeof filter === 'string') return dateKey === filter
  if (isRangeDateFilter(filter)) {
    const start = filter.from || ''
    const end = filter.to || filter.from || ''
    if (!dateKey) return false
    const afterStart = !start || dateKey >= start
    const beforeEnd = !end || dateKey <= end
    return afterStart && beforeEnd
  }
  return true
}

export function formatChatDateFilterLabel(filter) {
  if (!filter || filter === 'semua') return 'Semua'
  if (typeof filter === 'string') return formatChatChipDate(filter)
  if (isRangeDateFilter(filter)) {
    const from = filter.from
    const to = filter.to || filter.from
    if (!from) return 'Rentang'
    if (from === to) return formatChatChipDate(from)
    return `${formatShortDate(from)}–${formatShortDate(to)}`
  }
  return 'Semua'
}

export function formatExpiryTime(expiresAt) {
  if (!expiresAt) return ''
  const date = new Date(expiresAt)
  if (Number.isNaN(date.getTime())) return ''
  return wibTimeFormatter.format(date).replace(':', '.')
}

export function extractChatDates(messages = []) {
  const unique = new Set()
  messages.forEach((msg) => {
    if (msg.dateKey) unique.add(msg.dateKey)
  })
  return Array.from(unique).sort((a, b) => b.localeCompare(a))
}
