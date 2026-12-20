import {
  History,
  LayoutDashboard,
  MessageCircle,
  NotebookPen,
  UserPlus,
} from 'lucide-react'
import catatImage from '@/assets/panduan/catat.webp'
import chatImage from '@/assets/panduan/chat.webp'
import dasborImage from '@/assets/panduan/dasbor.webp'
import riwayatImage from '@/assets/panduan/riwayat.webp'
// Teks panduan untuk pemilik warung: bahasa sehari-hari, tanpa istilah teknis.
// Tanda **...** ditampilkan tebal, dipakai untuk nama tombol dan menu.
export const GUIDE_SECTIONS = [
  {
    id: 'catat-chat',
    icon: MessageCircle,
    title: 'Catat lewat chat',
    summary: 'Cara paling cepat: tulis seperti mengirim pesan.',
    image: {
      src: chatImage,
      alt: 'Jendela chat berisi pesan "Terjual 3 soto ayam dan 2 teh es" dan catatan yang bisa diubah: menu dan jumlahnya, tanggal, sumber pesanan, total, serta tombol Batal dan Simpan pemasukan.',
    },
    steps: [
      'Ketuk tombol **Catat lewat chat**. Di HP, tombolnya bergambar balon chat di kanan atas.',
      'Tulis seperti chat biasa, misalnya "terjual 3 soto ayam dan 2 teh es" atau "belanja ayam 2 kg 74rb".',
      'Cek catatan yang disiapkan: menu, jumlah, tanggal, sumber pesanan, dan totalnya.',
      'Kalau ada yang salah, ubah langsung di catatan itu. Kalau sudah benar, tekan **Simpan pemasukan** atau **Simpan pengeluaran**. Tidak jadi? Tekan **Batal**.',
    ],
    tips: [
      'Catatan baru tersimpan setelah kamu menekan tombol simpan.',
      'Kalau bukan hari ini, sebut harinya, misalnya "kemarin terjual 5 soto ayam".',
      'Tulis nama menu seperti di daftar menu, misalnya "teh es".',
    ],
    withExamples: true,
  },
  {
    id: 'catat-manual',
    icon: NotebookPen,
    title: 'Catat manual',
    summary: 'Pilih menu satu per satu tanpa mengetik.',
    image: {
      src: catatImage,
      alt: 'Halaman Catat dengan Soto ayam berjumlah 2, tombol Tambah di menu lain, dan ringkasan Pesanan 3 item di bagian bawah.',
    },
    steps: [
      'Buka menu **Catat**. Pastikan tab **Pemasukan** yang aktif.',
      'Tekan **Tambah** di menu yang terjual. Atur jumlahnya dengan tombol **+** dan **−**.',
      'Buka **Pesanan**: di HP ketuk ringkasannya di bagian bawah, di laptop ada di sebelah kanan. Cek tanggal dan sumber pesanannya, lalu tekan **Simpan pesanan**.',
      'Untuk belanja atau biaya, pilih tab **Pengeluaran**, isi nama barang dan harganya, lalu tekan **Simpan pengeluaran**.',
    ],
  },
  {
    id: 'riwayat',
    icon: History,
    title: 'Lihat dan ubah transaksi',
    summary: 'Cek lagi catatan dan perbaiki kalau ada yang salah.',
    image: {
      src: riwayatImage,
      alt: 'Rincian satu nota di halaman Riwayat dengan daftar menu, total, serta tombol Ubah nota dan Hapus nota.',
    },
    steps: [
      'Buka menu **Riwayat**. Pilih periodenya, misalnya **Hari ini** atau **Bulan ini**: di HP lewat ikon filter di samping kolom pencarian, di laptop di kanan atas.',
      'Ketuk transaksi yang mau diubah, lalu tekan **Ubah nota** atau **Ubah pengeluaran**.',
      'Perbaiki isinya, lalu tekan **Simpan perubahan**.',
      'Untuk menghapus, ketuk transaksinya, lalu tekan **Hapus nota** atau **Hapus pengeluaran**.',
    ],
  },
  {
    id: 'dasbor',
    icon: LayoutDashboard,
    title: 'Membaca dasbor',
    summary: 'Ringkasan uang masuk, uang keluar, dan keuntungannya.',
    image: {
      src: dasborImage,
      alt: 'Halaman Dasbor berisi pilihan periode, Keuntungan, Pemasukan, Pengeluaran, dan grafik.',
    },
    steps: [
      'Pilih periode di kanan atas, misalnya **Hari ini**, **7 hari**, atau **Bulan ini**.',
      '**Pemasukan** adalah uang dari penjualan. **Pengeluaran** adalah uang untuk belanja dan biaya.',
      '**Keuntungan** adalah pemasukan dikurangi pengeluaran.',
      'Grafik menunjukkan naik-turunnya pemasukan dan pengeluaran. **5 menu terlaris** menunjukkan menu yang paling laku.',
    ],
  },
  {
    id: 'akun-karyawan',
    icon: UserPlus,
    title: 'Tambah akun karyawan',
    summary: 'Supaya karyawan bisa ikut mencatat.',
    ownerOnly: true,
    steps: [
      'Ketuk lingkaran berisi inisial namamu di pojok kanan atas, lalu pilih tab **Akun staf**.',
      'Tekan **Tambah akun staf**, lalu isi nama, email, dan password karyawan.',
      'Berikan email dan password itu langsung ke karyawan. Karyawan bisa mencatat, tetapi tidak bisa mengubah menu atau akun.',
    ],
  },
]

export const TROUBLESHOOTING = [
  {
    problem: 'Chat tidak menjawab atau lama sekali',
    solution:
      'Tunggu sebentar, lalu kirim ulang pesannya. Kalau masih belum bisa, catat lewat menu **Catat**. Hasilnya sama saja.',
  },
  {
    problem: 'Chat tidak mengenali menu',
    solution:
      'Menu yang tidak dikenali ditandai kuning di catatan. Pilih menu yang benar dari daftar, atau hapus barisnya. Lain kali, tulis nama menu seperti di daftar menu, misalnya "teh es".',
  },
  {
    problem: 'Aplikasi lambat atau angka tidak muncul',
    solution: 'Periksa sinyal internet, lalu muat ulang halaman.',
  },
  {
    problem: 'Tiba-tiba diminta masuk lagi',
    solution:
      'Ini terjadi kalau aplikasi lama tidak dibuka. Masuk lagi dengan email dan password yang sama. Catatanmu tidak hilang.',
  },
  {
    problem: 'Muncul pesan "Terlalu banyak percobaan login"',
    solution: 'Tunggu 15 menit, lalu masuk lagi dengan password yang benar.',
  },
  {
    problem: 'Salah mencatat',
    solution: 'Buka **Riwayat**, lalu ubah atau hapus transaksinya.',
  },
  {
    problem: 'Lupa password',
    solution: 'Hubungi tim Agentris untuk dibantu.',
  },
]

