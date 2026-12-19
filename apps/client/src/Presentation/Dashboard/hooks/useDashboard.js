import { useCallback, useEffect, useMemo, useState } from 'react'
import { getErrorMessage } from '@/apis/axiosClient'
import { getDashboardRequest } from '@/apis/dashboardApi'
import { getUlasanRequest } from '@/apis/ulasanApi'
import { getShiftedLocalDate, getTodayLocalDate } from '@/utils/date'
import { resolvePeriodBounds } from '@/utils/periodFilter'
import { getSourceLabel } from '@/utils/reviews'
import { subscribeToTransactions } from '@/utils/transactionEvents'
import { normalizeDashboardChart } from '../utils/dashboardChart'
import { groupRecentTransactionsByNota } from '../utils/dashboardFormat'

const EMPTY_DASHBOARD = {
  filter: null,
  balance: { pemasukan: 0, pengeluaran: 0, selisih: 0 },
  highlights: {
    totalNota: 0,
    averageOrderValue: 0,
    maxDailyNota: 0,
    busiestDates: [],
  },
  chart: { type: 'bar', granularity: 'day', series: [] },
  topMenus: [],
  recentTransactions: [],
  sentiment: {
    total: 0,
    positif: 0,
    negatif: 0,
    belumDianalisis: 0,
    positifPct: 0,
    negatifPct: 0,
  },
}

function buildBinarySentiment(reviews = []) {
  const total = reviews.length
  const positif = reviews.filter((r) => r.sentimen === 'positif').length
  const negatif = reviews.filter((r) => r.sentimen === 'negatif').length
  const belumDianalisis = Math.max(0, total - positif - negatif)
  const toPct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0)

  return {
    total,
    positif,
    negatif,
    belumDianalisis,
    positifPct: toPct(positif),
    negatifPct: toPct(negatif),
  }
}

export function useDashboard() {
  const [period, setPeriod] = useState('minggu')
  const [startDate, setStartDate] = useState(() => getShiftedLocalDate(6))
  const [endDate, setEndDate] = useState(getTodayLocalDate)
  const [dashboardVersion, setDashboardVersion] = useState(0)
  const [reviewsVersion, setReviewsVersion] = useState(0)

  const resolvedRange = useMemo(
    () => resolvePeriodBounds(period, startDate, endDate),
    [period, startDate, endDate],
  )
  const isRangeValid =
    period !== 'custom' ||
    (Boolean(startDate && endDate) && startDate <= endDate)
  const invalidDateRange =
    period === 'custom' && Boolean(startDate && endDate) && startDate > endDate

  const dashboardKey = `${period}|${resolvedRange.start}|${resolvedRange.end}`
  const reviewsKey = `${resolvedRange.start}|${resolvedRange.end}`
  const dashboardRequestId = `${dashboardKey}#${dashboardVersion}`
  const reviewsRequestId = `${reviewsKey}#${reviewsVersion}`

  const [dashboardState, setDashboardState] = useState({
    data: EMPTY_DASHBOARD,
    error: null,
    resolvedKey: null,
    hasLoaded: false,
  })

  const [reviewsState, setReviewsState] = useState({
    reviews: [],
    error: null,
    resolvedKey: null,
    hasLoaded: false,
  })

  const reloadDashboard = useCallback(
    () => setDashboardVersion((v) => v + 1),
    [],
  )
  const reloadReviews = useCallback(() => setReviewsVersion((v) => v + 1), [])

  useEffect(() => subscribeToTransactions(reloadDashboard), [reloadDashboard])

  useEffect(() => {
    if (!isRangeValid) return undefined
    let cancelled = false

    getDashboardRequest({
      period,
      startDate: resolvedRange.start,
      endDate: resolvedRange.end,
    })
      .then((data) => {
        if (!cancelled) {
          setDashboardState({
            data: data ?? EMPTY_DASHBOARD,
            error: null,
            resolvedKey: dashboardRequestId,
            hasLoaded: true,
          })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setDashboardState((prev) => ({
            ...prev,
            error: getErrorMessage(error, 'Angka dan grafik belum bisa dimuat'),
            resolvedKey: dashboardRequestId,
          }))
        }
      })

    return () => {
      cancelled = true
    }
  }, [
    dashboardRequestId,
    isRangeValid,
    period,
    resolvedRange.end,
    resolvedRange.start,
  ])

  useEffect(() => {
    if (!isRangeValid) return undefined
    let cancelled = false

    getUlasanRequest({
      startDate: resolvedRange.start,
      endDate: resolvedRange.end,
    })
      .then((data) => {
        if (!cancelled) {
          const list = (data?.reviews ?? []).map((review) => ({
            ...review,
            sumberLabel: getSourceLabel(review.sumber),
          }))
          setReviewsState({
            reviews: list,
            error: null,
            resolvedKey: reviewsRequestId,
            hasLoaded: true,
          })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setReviewsState((prev) => ({
            ...prev,
            error: getErrorMessage(error, 'Ulasan belum bisa dimuat'),
            resolvedKey: reviewsRequestId,
          }))
        }
      })

    return () => {
      cancelled = true
    }
  }, [
    isRangeValid,
    resolvedRange.end,
    resolvedRange.start,
    reviewsRequestId,
  ])

  const dashboardPending = isRangeValid && dashboardState.resolvedKey !== dashboardRequestId
  const reviewsPending = isRangeValid && reviewsState.resolvedKey !== reviewsRequestId

  const isInitialLoading = dashboardPending && !dashboardState.hasLoaded
  const isRefreshing = dashboardPending && dashboardState.hasLoaded
  const dashboardError = !dashboardPending ? dashboardState.error : null

  const reviewsInitialLoading = reviewsPending && !reviewsState.hasLoaded
  const reviewsRefreshing = reviewsPending && reviewsState.hasLoaded
  const reviewsError = !reviewsPending ? reviewsState.error : null

  const data = dashboardState.data

  const chart = useMemo(
    () =>
      normalizeDashboardChart(
        data.chart,
        data.highlights,
        data.filter ?? {
          period,
          startDate: resolvedRange.start,
          endDate: resolvedRange.end,
        },
      ),
    [data.chart, data.highlights, data.filter, period, resolvedRange.start, resolvedRange.end],
  )

  const recentTransactions = useMemo(
    () => groupRecentTransactionsByNota(data.recentTransactions ?? [], 5),
    [data.recentTransactions],
  )

  const sentiment = useMemo(() => {
    if (reviewsState.hasLoaded && !reviewsError) {
      return buildBinarySentiment(reviewsState.reviews)
    }
    const s = data.sentiment ?? EMPTY_DASHBOARD.sentiment
    const total = s.total ?? 0
    const positif = s.positif ?? 0
    const negatif = s.negatif ?? 0
    const belumDianalisis = Math.max(0, total - positif - negatif)
    const toPct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0)
    return {
      total,
      positif,
      negatif,
      belumDianalisis,
      positifPct: toPct(positif),
      negatifPct: toPct(negatif),
    }
  }, [data.sentiment, reviewsError, reviewsState.hasLoaded, reviewsState.reviews])

  const latestReview = useMemo(() => {
    if (!reviewsState.hasLoaded || reviewsError || reviewsState.reviews.length === 0) {
      return null
    }
    return [...reviewsState.reviews].sort((a, b) =>
      String(b.tanggal ?? '').localeCompare(String(a.tanggal ?? '')) ||
      String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')),
    )[0]
  }, [reviewsError, reviewsState.hasLoaded, reviewsState.reviews])

  const activeFilterRange = {
    startDate: data.filter?.startDate && !dashboardPending ? data.filter.startDate : resolvedRange.start,
    endDate: data.filter?.endDate && !dashboardPending ? data.filter.endDate : resolvedRange.end,
  }

  return {
    period,
    setPeriod,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    invalidDateRange,
    activeFilterRange,
    isInitialLoading,
    isRefreshing,
    dashboardError,
    reloadDashboard,
    reviewsInitialLoading,
    reviewsRefreshing,
    reviewsError,
    reloadReviews,
    balance: data.balance ?? EMPTY_DASHBOARD.balance,
    highlights: data.highlights ?? EMPTY_DASHBOARD.highlights,
    chartData: chart.series,
    chartType: chart.chartType,
    topMenus: data.topMenus ?? [],
    recentTransactions,
    sentiment,
    latestReview,
  }
}
