// Kode sumber mengikuti API (/api/ulasan); label dipakai untuk tampilan.
export const REVIEW_SOURCES = [
  { value: 'google_maps', label: 'Google Maps' },
  { value: 'gofood', label: 'GoFood' },
  { value: 'shopeefood', label: 'ShopeeFood' },
  { value: 'manual', label: 'Manual' },
]

export const SOURCE_OPTIONS = REVIEW_SOURCES

export const SOURCE_FILTER_OPTIONS = [
  { label: 'Semua Sumber', value: 'semua' },
  ...REVIEW_SOURCES,
]

export function getSourceLabel(value) {
  return REVIEW_SOURCES.find((source) => source.value === value)?.label ?? value
}

// Model AI hanya memberi positif/negatif; sisanya dihitung "belum dianalisis".
// Width (tanpa pembulatan) dipakai lebar bar agar totalnya tetap 100%.
export function buildSentimentSummary(counts = {}) {
  const total = counts.total ?? 0
  const positif = counts.positif ?? 0
  const negatif = counts.negatif ?? 0
  const belumDianalisis = Math.max(0, total - positif - negatif)
  const share = (count) => (total > 0 ? (count / total) * 100 : 0)

  return {
    total,
    positif,
    negatif,
    belumDianalisis,
    positifPct: Math.round(share(positif)),
    negatifPct: Math.round(share(negatif)),
    positifWidth: share(positif),
    negatifWidth: share(negatif),
    noneWidth: share(belumDianalisis),
  }
}

export function computeSentimentSummary(reviews = []) {
  return buildSentimentSummary({
    total: reviews.length,
    positif: reviews.filter((r) => r.sentimen === 'positif').length,
    negatif: reviews.filter((r) => r.sentimen === 'negatif').length,
  })
}
