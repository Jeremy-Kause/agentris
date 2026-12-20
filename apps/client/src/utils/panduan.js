import {
  LayoutDashboard,
  MessageCircle,
  NotebookPen,
} from 'lucide-react'

export const ONBOARDING_STEPS = [
  {
    icon: MessageCircle,
    title: 'Catat cukup lewat chat',
    text: 'Ketuk **Catat lewat chat** (di HP: ikon balon chat di kanan atas), lalu tulis seperti biasa, misalnya "terjual 3 soto ayam". Cek catatannya, lalu tekan **Simpan pemasukan**.',
  },
  {
    icon: NotebookPen,
    title: 'Atau pilih menu sendiri',
    text: 'Di menu **Catat**, tekan **Tambah** di menu yang terjual, lalu buka **Pesanan** dan tekan **Simpan pesanan**. Belanja dicatat di tab **Pengeluaran**.',
  },
  {
    icon: LayoutDashboard,
    title: 'Lihat hasilnya',
    text: '**Dasbor** menunjukkan uang masuk, uang keluar, dan keuntungannya. Salah catat? Ubah di **Riwayat**. Langkah lengkapnya ada di **Panduan**: ketuk lingkaran inisialmu, lalu pilih tab **Panduan**.',
  },
]
