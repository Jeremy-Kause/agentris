import { MapPin, PencilLine, ShoppingBag } from 'lucide-react'

// Model sentimen AI hanya mengembalikan dua kelas (positif & negatif); jalur netral dihapus.
export const SENTIMENT_LABELS = {
  positif: 'Positif',
  negatif: 'Negatif',
}

export const PLATFORM_FILTER_OPTIONS = [
  { value: 'semua', label: 'Semua platform' },
  { value: 'google_maps', label: 'Google Maps' },
  { value: 'gofood', label: 'GoFood' },
  { value: 'shopeefood', label: 'ShopeeFood' },
  { value: 'manual', label: 'Manual' },
]

export const PLATFORM_ICONS = {
  google_maps: MapPin,
  gofood: ShoppingBag,
  shopeefood: ShoppingBag,
  manual: PencilLine,
}

export const DESKTOP_PERIOD_OPTIONS = [
  { value: 'hari', label: 'Hari ini' },
  { value: 'minggu', label: '7 hari' },
  { value: 'bulan', label: 'Bulan ini' },
  { value: 'tahun', label: 'Tahun ini' },
]

export const MOBILE_PERIOD_OPTIONS = [
  ...DESKTOP_PERIOD_OPTIONS,
  { value: 'custom', label: 'Pilih tanggal' },
]

export const PAGE_SIZE = 20
export const LONG_REVIEW_CHAR_THRESHOLD = 260
