import { formatShortDate, formatWeekdayShort, getTodayLocalDate, getShiftedLocalDate } from '@/utils/date'

export function formatHistoryDay(date) {
  const today = getTodayLocalDate()
  const yesterday = getShiftedLocalDate(1)
  const weekday = formatWeekdayShort(date)
  if (date === today) return `Hari ini · ${weekday}, ${formatShortDate(date)}`
  if (date === yesterday) return `Kemarin · ${weekday}, ${formatShortDate(date)}`
  return `${weekday}, ${formatShortDate(date)}`
}

export function getHistoryTime(row) {
  if (row.jam) return row.jam.slice(0, 5)
  if (row.createdAt) {
    const match = row.createdAt.match(/T(\d{2}:\d{2})/)
    if (match) return match[1]
  }
  return '—'
}

export function summarizeHistoryItems(row) {
  if (row.tipe !== 'pemasukan') return row.namaItem || 'Pengeluaran'
  const names = row.items?.map((item) => item.namaItem).filter(Boolean) ?? []
  if (names.length <= 2) return names.join(', ') || row.namaItem || 'Penjualan'
  return `${names.slice(0, 2).join(', ')} (+${names.length - 2})`
}

export function getHistoryQuantity(row) {
  return row.tipe === 'pemasukan'
    ? row.items?.reduce((sum, item) => sum + Number(item.jumlah || 0), 0) ?? row.jumlah ?? 0
    : 1
}

export function getHistoryChannel(row) {
  return row.tipe === 'pemasukan' ? row.sumberPesanan : row.kategori
}

export function groupHistoryByDate(items = []) {
  const groups = new Map()
  items.forEach((item) => {
    if (!groups.has(item.tanggal)) groups.set(item.tanggal, [])
    groups.get(item.tanggal).push(item)
  })
  return Array.from(groups, ([date, rows]) => ({ date, rows }))
}
