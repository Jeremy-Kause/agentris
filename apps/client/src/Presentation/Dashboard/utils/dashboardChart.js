import { formatShortDate, getTodayLocalDate } from '@/utils/date'

const SLOT_START_HOUR = {
  pagi: 0,
  siang: 11,
  sore: 15,
  malam: 18,
}

const wibHourFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  hourCycle: 'h23',
})

function getCurrentWibHour(now = new Date()) {
  return Number(wibHourFormatter.format(now))
}

export function normalizeDashboardChart(chart, highlights, filter, now = new Date()) {
  const rawSeries = chart?.series ?? []
  const granularity = chart?.granularity ?? 'day'
  const today = getTodayLocalDate(now)
  const currentMonth = today.slice(0, 7)
  const currentHour = getCurrentWibHour(now)
  const busiestSet = new Set(highlights?.busiestDates ?? [])
  const maxDailyNota = highlights?.maxDailyNota ?? 0

  if (rawSeries.length === 0) {
    return {
      chartType: 'bar',
      granularity,
      series: [],
    }
  }

  const chartType = rawSeries.length > 14 ? 'line' : 'bar'
  const isTodayFilter = filter?.startDate === today && filter?.endDate === today

  const series = rawSeries.map((point) => {
    let pemasukan = point.pemasukan ?? 0
    let pengeluaran = point.pengeluaran ?? 0
    let fullDate = point.fullDate || point.label
    let isFuture = false

    if (granularity === 'day' && point.key && point.key > today) {
      pemasukan = null
      pengeluaran = null
      isFuture = true
    } else if (
      granularity === 'time_slot' &&
      isTodayFilter &&
      point.key in SLOT_START_HOUR &&
      SLOT_START_HOUR[point.key] > currentHour &&
      pemasukan === 0 &&
      pengeluaran === 0
    ) {
      pemasukan = null
      pengeluaran = null
      isFuture = true
    } else if (granularity === 'month' && point.key === currentMonth) {
      fullDate = `${fullDate} (s/d ${formatShortDate(today)})`
    }

    const isBusiest =
      granularity === 'day' &&
      chartType === 'bar' &&
      maxDailyNota > 0 &&
      busiestSet.has(point.key)

    return {
      key: point.key || point.label,
      label: point.label,
      fullDate,
      pemasukan,
      pengeluaran,
      isFuture,
      isBusiest,
      busiestLabel: isBusiest ? `${maxDailyNota} nota` : '',
    }
  })

  return {
    chartType,
    granularity,
    series,
  }
}
