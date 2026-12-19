import {
  LayoutDashboard,
  MessageCircle,
  NotebookPen,
} from 'lucide-react'

export const ONBOARDING_STEPS = [
  {
    icon: MessageCircle,
    title: 'Catat cukup lewat chat',
    text: 'Ketuk **Catat lewat chat**, lalu tulis seperti biasa, misalnya "terjual 3 soto ayam". Cek catatannya, lalu tekan **Simpan**.',
  },
  {
    icon: NotebookPen,
    title: 'Atau pilih menu sendiri',
    text: 'Di menu **Catat**, ketuk menu yang terjual, lalu tekan **Konfirmasi Pesanan**. Belanja dicatat di tab **Pengeluaran**.',
  },
  {
    icon: LayoutDashboard,
    title: 'Lihat hasilnya',
    text: '**Dasbor** menunjukkan uang masuk, uang keluar, dan sisanya. Salah catat? Ubah di **Riwayat**. Langkah lengkapnya ada di **Panduan**: ketuk lingkaran inisialmu, lalu pilih tab **Panduan**.',
  },
]
