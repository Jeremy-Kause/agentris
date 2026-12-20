# Agentris

Agentris adalah aplikasi web untuk mencatat transaksi keuangan warung Soto Batok & Penyetan Pak Tris, sebuah UMKM di Yogyakarta. Transaksi bisa dicatat lewat chat dengan bantuan AI atau diisi manual, lalu rekapnya tampil otomatis di dasbor.

Aplikasi: [agentris-inky.vercel.app](https://agentris-inky.vercel.app)

## Latar belakang

Sebelum memakai Agentris, Pak Tommy mencatat penjualan warung secara manual di Excel saat sempat. Ketika warung ramai, sebagian transaksi terlewat. Akibatnya, rekap usaha menjadi kurang lengkap.

## Tujuan

- Mempermudah pencatatan pemasukan dan pengeluaran warung.
- Mengurangi transaksi yang terlewat saat warung ramai.
- Menyajikan pemasukan, pengeluaran, dan keuntungan tanpa menghitung manual.
- Membantu pemilik warung mengenali menu terlaris dan tanggapan pelanggan.

## Penjelasan umum

Pengguna menulis transaksi seperti mengirim pesan biasa, misalnya "terjual 3 soto ayam dan 2 teh es". AI mengenali menu, jumlah, dan totalnya, lalu menyiapkan catatan. Catatan itu masih bisa diubah dan baru tersimpan setelah pengguna menyetujuinya.

Fitur utama:

- **Chat:** mencatat transaksi dan menanyakan rekap. Pengeluaran pribadi ditolak agar tidak tercampur dengan uang warung.
- **Catat:** mengisi pemasukan dan pengeluaran tanpa chat.
- **Riwayat:** mencari, mengubah, dan menghapus catatan.
- **Dasbor:** melihat keuntungan, grafik harian, dan menu terlaris.
- **Menu:** mengatur daftar menu dan harga.
- **Ulasan:** mengumpulkan ulasan pelanggan dan memberi label positif atau negatif secara otomatis.

## Alur kerja

Transaksi bisa masuk lewat chat atau formulir. Keduanya diperiksa backend sebelum disimpan, lalu langsung muncul di Riwayat dan Dasbor.

```mermaid
flowchart TD
    A(["Pemilik atau staf login"]) --> B{"Cara mencatat"}

    B -->|"Chat"| C["Tulis pesan"]
    C --> D{"Model intent<br/>menyaring pesan"}
    D -->|"Di luar urusan warung"| T["Ditolak dengan sopan"]
    D -->|"Urusan warung"| E{"Gemini memahami<br/>permintaan"}
    E -->|"Pengeluaran pribadi"| T
    E -->|"Tanya rekap"| R["Ambil data lewat backend,<br/>lalu balas di chat"]
    E -->|"Catat transaksi"| F["Siapkan draf"]
    F --> G{"Pengguna memeriksa<br/>dan mengubah draf"}
    G -->|"Batal"| X["Tidak disimpan"]
    G -->|"Simpan"| V

    B -->|"Formulir"| M["Pilih menu atau<br/>isi pengeluaran"]
    M --> V["Backend memeriksa data"]

    V --> DB[("Database")]
    DB --> H["Riwayat"]
    DB --> I["Dasbor"]
```

## Arsitektur

```mermaid
flowchart LR
    W["Aplikasi web<br/>React, Vercel"] <-->|"REST API"| B["Backend<br/>Express, Railway"]
    B <--> DB[("PostgreSQL<br/>Supabase")]
    B <-->|"REST API"| A["Layanan AI<br/>FastAPI, Railway"]
    A --> M["Model intent<br/>dan sentimen"]
    A <--> G["Gemini"]
    S["Dasbor analisis<br/>Streamlit"] -->|"REST API"| B
```

Aplikasi web tidak pernah memanggil layanan AI secara langsung. Semua permintaan melewati backend. Rincian tiap alur ada di [kontrak API](docs/API_CONTRACT.md#2-arsitektur--alur).

Agentris terdiri dari tiga bagian yang terhubung lewat REST API:

| Bagian | Teknologi | Panduan |
| --- | --- | --- |
| Aplikasi web | React, Vite, Tailwind CSS | [apps/client](apps/client/README.md) |
| Backend | Express, Prisma, PostgreSQL | [apps/server](apps/server/README.md) |
| Layanan AI | FastAPI, scikit-learn, Gemini | [apps/ai-service](apps/ai-service/README.md) |

Untuk menjalankan aplikasi di komputer sendiri, ikuti [panduan memulai](docs/START.md). Untuk menaruhnya di internet, ikuti [panduan deploy](docs/DEPLOY.md).

## Hasil Data Science

[Dashboard Analisis Penjualan (Streamlit)](data-science/dashboard/README.md) tersedia secara terpisah sebagai aplikasi analitik tim Data Science untuk mengeksplorasi data simulasi maupun berkas unggahan CSV/Excel. Versi online: [agentris-dashboard.streamlit.app](https://agentris-dashboard.streamlit.app).

- **Rumusan masalah dan pertanyaan bisnis.** Catatan uang masuk dan belanja perlu direkap pada periode yang sama. Tim merumuskan lima pertanyaan tentang pemasukan bulanan, pengeluaran bulanan, selisihnya, tanggal dengan transaksi terbanyak, dan menu terlaris berdasarkan unit terjual. [Buka dokumen pertanyaan bisnis](https://docs.google.com/spreadsheets/d/1r84YzGIF4A3hbOdy_7r8MqazMyDEKU-fbrjmSFbH-Ps/edit).
- **Pembersihan data.** Dari 2.694 baris penjualan dan 471 baris pengeluaran sintetis, proses pembersihan menghasilkan 2.573 detail penjualan dari 1.148 nota dan 457 catatan pengeluaran. Hasilnya melewati 28 pemeriksaan dalam [laporan validasi](data-science/reports/validation_report.csv).
- **Analisis dan rekomendasi untuk warung.** Pada simulasi Oktober 2026, pemasukan tercatat Rp8.501.500 dan pengeluaran Rp3.691.500, sehingga selisihnya Rp4.810.000. Soto ayam menempati posisi pertama dengan 115 unit. Agar rekap dapat dipakai untuk keputusan warung, Pak Tommy perlu mencatat pemasukan dan biaya secara rutin serta menyimpan nama menu dan jumlahnya pada setiap nota. [Buka notebook analisis](data-science/notebooks/05_analisis_dan_rekomendasi.ipynb).

Angka di atas menunjukkan cara kerja analisis pada data uji. Lihat profil data, hasil tiap bulan, dan daftar notebook di [panduan Data Science](data-science/README.md).
