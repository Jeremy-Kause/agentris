import { CHAT_EXAMPLES } from '@/utils/constants'

// Saran tulis mengisi kolom ketik agar angka contoh bisa diedit dulu;
// saran tanya langsung dikirim ke asisten.
export const CHAT_SUGGESTION_ITEMS = [
  {
    label: CHAT_EXAMPLES.pemasukan,
    text: CHAT_EXAMPLES.pemasukan,
    kind: 'write',
  },
  {
    label: CHAT_EXAMPLES.pengeluaran,
    text: CHAT_EXAMPLES.pengeluaran,
    kind: 'write',
  },
  {
    label: 'Rekap pemasukan hari ini',
    text: 'Rekap pemasukan hari ini',
    kind: 'read',
  },
  {
    label: 'Pengeluaran bulan ini berapa?',
    text: 'Pengeluaran bulan ini berapa?',
    kind: 'read',
  },
]
