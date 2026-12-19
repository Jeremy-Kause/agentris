import {
  formatMediumDate,
  formatShortDate,
  getShiftedLocalDate,
  getTodayLocalDate,
  parseLocalDate,
} from '@/utils/date'
import { formatRupiah } from '@/utils/formatRupiah'

const WEEKDAY_MEDIUM = new Intl.DateTimeFormat('id-ID', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const MONTH_YEAR = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  year: 'numeric',
})

export const DASHBOARD_PERIODS = [
  { value: 'hari', label: 'Hari ini' },
  { value: 'minggu', label: '7 hari' },
  { value: 'bulan', label: 'Bulan ini' },
  { value: 'tahun', label: 'Tahun ini' },
]

export function formatSignedRupiah(amount, { showPlus = true } = {}) {
  const value = Math.round(Number(amount ?? 0))
  const formatted = formatRupiah(Math.abs(value))
  if (value < 0) return `−${formatted}`
  if (value > 0 && showPlus) return `+${formatted}`
  return formatted
}

export function formatPeriodRangeText(period, startDate, endDate) {
  const start = parseLocalDate(startDate)
  const end = parseLocalDate(endDate)
  if (!start || !end) return 'Pilih rentang tanggal'

  if (startDate === endDate) {
    return WEEKDAY_MEDIUM.format(start)
  }

  const sameYear = start.getFullYear() === end.getFullYear()
  const sameMonth = sameYear && start.getMonth() === end.getMonth()

  if (sameMonth) {
    return `${start.getDate()}–${end.getDate()} ${MONTH_YEAR.format(end)}`
  }

  if (sameYear) {
    return `${formatShortDate(startDate)}–${formatMediumDate(endDate)}`
  }

  return `${formatMediumDate(startDate)}–${formatMediumDate(endDate)}`
}

export function formatEmptyPeriodPhrase(period) {
  if (period === 'hari') return 'hari ini'
  if (period === 'minggu') return '7 hari terakhir'
  if (period === 'bulan') return 'bulan ini'
  if (period === 'tahun') return 'tahun ini'
  return 'periode ini'
}

function formatRelativeDay(dateStr) {
  const today = getTodayLocalDate()
  if (dateStr === today) return 'Hari ini'
  if (dateStr === getShiftedLocalDate(1)) return 'Kemarin'
  return formatShortDate(dateStr)
}

function buildNotaTitle(items) {
  const firstTwo = items
    .slice(0, 2)
    .map((item) => (item.jumlah > 1 ? `${item.namaItem} ×${item.jumlah}` : item.namaItem))
  const extraCount = items.length - firstTwo.length
  return extraCount > 0 ? `${firstTwo.join(', ')} (+${extraCount})` : firstTwo.join(', ')
}

export function groupRecentTransactionsByNota(transactions = [], limit = 5) {
  const groups = new Map()

  transactions.forEach((item) => {
    const key = `${item.tipe}:${item.transaksiId || item.id}`
    const existing = groups.get(key)
    if (!existing) {
      groups.set(key, {
        id: key,
        tipe: item.tipe,
        tanggal: item.tanggal,
        jam: item.jam || '',
        totalHarga: item.totalHarga ?? 0,
        totalQty: item.jumlah ?? 1,
        items: [item],
      })
      return
    }

    existing.totalHarga += item.totalHarga ?? 0
    existing.totalQty += item.jumlah ?? 1
    existing.items.push(item)
  })

  return Array.from(groups.values())
    .slice(0, limit)
    .map((group) => {
      const dayLabel = formatRelativeDay(group.tanggal)
      const isIncome = group.tipe === 'pemasukan'
      const detailLabel = isIncome ? `${group.totalQty} porsi` : 'Belanja'

      return {
        id: group.id,
        tipe: group.tipe,
        isIncome,
        time: group.jam,
        title: buildNotaTitle(group.items),
        desktopSub: `${dayLabel} · ${detailLabel}`,
        mobileSub: [group.jam, dayLabel, detailLabel].filter(Boolean).join(' · '),
        amount: isIncome
          ? formatSignedRupiah(group.totalHarga, { showPlus: true })
          : `−${formatRupiah(Math.abs(group.totalHarga))}`,
      }
    })
}
