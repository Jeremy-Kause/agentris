import {
  formatMediumDate,
  formatShortDate,
  getShiftedLocalDate,
  getTodayLocalDate,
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
