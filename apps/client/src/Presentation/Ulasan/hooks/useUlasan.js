import { useMemo, useState } from 'react'
import { createUlasanRequest, deleteUlasanRequest } from '@/apis/ulasanApi'
import { runMutation } from '@/hooks/useRemoteData'
import { useUlasanData } from '@/hooks/useUlasanData'
import { getTodayLocalDate } from '@/utils/date'
import { resolvePeriodBounds } from '@/utils/periodFilter'

export function useUlasan({ hiddenIds = [] } = {}) {
  const [period, setPeriod] = useState('bulan')
  const [startDate, setStartDate] = useState(() => resolvePeriodBounds('bulan').start)
  const [endDate, setEndDate] = useState(() => resolvePeriodBounds('bulan').end)
  const [sentimentFilter, setSentimentFilter] = useState('semua')
  const [sourceFilter, setSourceFilter] = useState('semua')
  const [searchQuery, setSearchQuery] = useState('')

  const {
    reviews: periodReviews,
    loading,
    error,
    reload,
  } = useUlasanData({ period, startDate, endDate })

  const invalidDateRange = Boolean(
    period === 'custom' && startDate && endDate && startDate > endDate,
  )

  const aliveReviews = useMemo(() => {
    if (!hiddenIds.length) return periodReviews
    const hidden = new Set(hiddenIds)
    return periodReviews.filter((review) => !hidden.has(review.id))
  }, [periodReviews, hiddenIds])

  // Ringkasan mengikuti filter platform dan pencarian, tidak disaring oleh sentimen.
  const baseReviews = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return aliveReviews.filter((review) => {
      if (sourceFilter !== 'semua' && review.sumber !== sourceFilter) {
        return false
      }
      if (query) {
        const isi = (review.isiUlasan || '').toLowerCase()
        if (!isi.includes(query)) {
          return false
        }
      }
      return true
    })
  }, [aliveReviews, sourceFilter, searchQuery])

  const summary = useMemo(() => {
    const total = baseReviews.length
    const positif = baseReviews.filter((r) => r.sentimen === 'positif').length
    const negatif = baseReviews.filter((r) => r.sentimen === 'negatif').length
    const belumDianalisis = total - positif - negatif
    const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0)
    const width = (count) => (total > 0 ? (count / total) * 100 : 0)

    return {
      total,
      positif,
      negatif,
      belumDianalisis,
      positifPct: pct(positif),
      negatifPct: pct(negatif),
      positifWidth: width(positif),
      negatifWidth: width(negatif),
      noneWidth: width(belumDianalisis),
    }
  }, [baseReviews])

  const filteredReviews = useMemo(() => {
    return [...baseReviews]
      .filter((review) => {
        if (sentimentFilter === 'semua') return true
        return review.sentimen === sentimentFilter
      })
      .sort(
        (a, b) =>
          b.tanggal.localeCompare(a.tanggal) ||
          (b.createdAt || '').localeCompare(a.createdAt || '') ||
          b.id.localeCompare(a.id),
      )
  }, [baseReviews, sentimentFilter])

  const hasActiveFilters =
    sentimentFilter !== 'semua' ||
    sourceFilter !== 'semua' ||
    searchQuery.trim().length > 0

  const resetFilters = () => {
    setSentimentFilter('semua')
    setSourceFilter('semua')
    setSearchQuery('')
  }

  const addReview = async ({ sumber, isiUlasan, tanggal }) => {
    const result = await runMutation(
      () =>
        createUlasanRequest({
          sumber,
          namaPelanggan: null,
          rating: null,
          isiUlasan: isiUlasan.trim(),
          tanggal: tanggal || getTodayLocalDate(),
        }),
      'Gagal menyimpan ulasan',
    )
    if (result.ok) reload()
    return result
  }

  const deleteReview = async (id) => {
    const result = await runMutation(
      () => deleteUlasanRequest(id),
      'Gagal menghapus ulasan',
    )
    if (result.ok) reload()
    return result
  }

  return {
    loading,
    error,
    reload,
    invalidDateRange,
    period,
    setPeriod,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    sentimentFilter,
    setSentimentFilter,
    sourceFilter,
    setSourceFilter,
    searchQuery,
    setSearchQuery,
    hasActiveFilters,
    resetFilters,
    periodTotal: aliveReviews.length,
    summary,
    reviews: filteredReviews,
    addReview,
    deleteReview,
  }
}
