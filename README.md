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

## Setup environment

Siapkan perangkat berikut:

| Perangkat | Versi |
| --- | --- |
| Git | Terbaru |
| Node.js dan npm | Node.js 22 (minimal 22.13) atau 24 |
| Python dan pip | 3.12 atau lebih baru, disarankan 3.13 |
| PostgreSQL | 15 atau lebih baru, lokal atau cloud |

Perintah di bawah bisa dipakai di PowerShell, macOS, dan Linux. Jalankan setiap langkah dari folder utama repo.

**1. Unduh kode**

```bash
git clone https://github.com/alventendrawan123/agentris.git
cd agentris
```

**2. Siapkan backend**

Buat database PostgreSQL kosong bernama `agentris`, lalu pasang dependensi dan salin template `.env`.

```bash
cd apps/server
npm install
cp .env.example .env
```

Isi `apps/server/.env`:

| Variabel | Isi |
| --- | --- |
| `DATABASE_URL` | Alamat database, misalnya `postgresql://USER:PASSWORD@localhost:5432/agentris` |
| `ACCESS_TOKEN_KEY`, `REFRESH_TOKEN_KEY` | Dua teks acak panjang yang berbeda |
| `SEED_OWNER_NAMA`, `SEED_OWNER_EMAIL`, `SEED_OWNER_PASSWORD` | Akun pemilik untuk login. Password minimal 8 karakter |
| `AI_INTERNAL_API_KEY` | Teks acak yang sama dengan di layanan AI |

Teks acak bisa dibuat dengan perintah ini:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Setelah `.env` terisi, buat tabel, akun pemilik, dan 23 menu awal.

```bash
npm run prisma:deploy
npm run prisma:generate
npm run prisma:seed
```

**3. Siapkan layanan AI**

```bash
cd apps/ai-service
python -m venv venv
```

Aktifkan virtual environment dengan `.\venv\Scripts\Activate.ps1` di PowerShell, atau `source venv/bin/activate` di macOS dan Linux. Lalu pasang dependensi, unduh model, dan salin template `.env`.

```bash
python -m pip install -r requirements.txt
python scripts/download_models.py
cp .env.example .env
```

Isi `apps/ai-service/.env`:

| Variabel | Isi |
| --- | --- |
| `GEMINI_API_KEY` | API key dari [Google AI Studio](https://aistudio.google.com/apikey) |
| `AI_INTERNAL_API_KEY` | Teks acak yang sama dengan di backend |

**4. Siapkan aplikasi web**

```bash
cd apps/client
npm install
cp .env.example .env
```

Isi bawaan `apps/client/.env` sudah mengarah ke backend lokal, jadi tidak perlu diubah.

## Model Machine Learning

Ketiga model tersedia di [Google Drive](https://drive.google.com/drive/folders/1ebmkX3neb41PP--_lz3JyuVagyk2Z0hK?usp=sharing) dan [GitHub Release ai-models-v1](https://github.com/alventendrawan123/agentris/releases/tag/ai-models-v1).

| Model | Fungsi | Unduh |
| --- | --- | --- |
| Intent | Mengenali pesan pemasukan, pengeluaran, rekap, atau di luar konteks | [intent_model.joblib](https://github.com/alventendrawan123/agentris/releases/download/ai-models-v1/intent_model.joblib) |
| Sentimen | Memberi label positif atau negatif pada ulasan | [sentiment_model.joblib](https://github.com/alventendrawan123/agentris/releases/download/ai-models-v1/sentiment_model.joblib) |
| Forecast | Memperkirakan jumlah porsi harian tiap menu | [forecast_model.joblib](https://github.com/alventendrawan123/agentris/releases/download/ai-models-v1/forecast_model.joblib) |

**Mengunduh model.** Perintah `python scripts/download_models.py` pada langkah 3 mengunduh ketiganya ke `apps/ai-service/models/` dan memeriksa keutuhan filenya. Jika mengunduh manual, simpan file di folder yang sama tanpa mengganti namanya.

**Memuat model.** Layanan AI memuat ketiga model secara otomatis saat dinyalakan. Untuk mencoba model intent tanpa menjalankan layanan, buka Python dari folder `apps/ai-service` dengan virtual environment aktif:

```python
import joblib

model = joblib.load("models/intent_model.joblib")
print(model.predict(["terjual 3 soto ayam dan 2 teh es"]))  # ['pemasukan']
```

Sebelum memuat file `.joblib` yang diunduh manual, cocokkan nilai SHA-256 setiap file dengan daftar di [download_models.py](apps/ai-service/scripts/download_models.py). Jangan muat file jika nilainya berbeda karena file `.joblib` dapat menjalankan kode berbahaya. Cara model dilatih dan hasil evaluasinya ada di [README layanan AI](apps/ai-service/README.md).

## Menjalankan aplikasi

Buka tiga terminal dari folder utama repo, lalu jalankan satu layanan di tiap terminal.

**Terminal 1, backend**

```bash
cd apps/server
npm run dev
```

**Terminal 2, layanan AI** (aktifkan virtual environment lebih dulu)

```bash
cd apps/ai-service
python -m uvicorn app.main:app --port 8000
```

**Terminal 3, aplikasi web**

```bash
cd apps/client
npm run dev
```

| Layanan | Alamat lokal | Tanda berhasil |
| --- | --- | --- |
| Aplikasi web | `http://localhost:5173` | Halaman login tampil |
| Backend | `http://localhost:3000` | Muncul pesan `Agentris API is running` |
| Layanan AI | `http://localhost:8000/health` | Muncul `{"status":"ok"}` |

Buka `http://localhost:5173`, lalu login dengan `SEED_OWNER_EMAIL` dan `SEED_OWNER_PASSWORD`. Tanpa layanan AI, pencatatan lewat formulir tetap bisa dipakai, tetapi chat tidak menjawab.

Penjelasan lebih lengkap ada di [panduan memulai](docs/START.md). Untuk menaruh aplikasi di internet, ikuti [panduan deploy](docs/DEPLOY.md).

## Hasil Data Science

[Dashboard Analisis Penjualan (Streamlit)](data-science/dashboard/README.md) tersedia secara terpisah sebagai aplikasi analitik tim Data Science untuk mengeksplorasi data simulasi maupun berkas unggahan CSV/Excel. Versi online: [agentris-dashboard.streamlit.app](https://agentris-dashboard.streamlit.app).

- **Rumusan masalah dan pertanyaan bisnis.** Catatan uang masuk dan belanja perlu direkap pada periode yang sama. Tim merumuskan lima pertanyaan tentang pemasukan bulanan, pengeluaran bulanan, selisihnya, tanggal dengan transaksi terbanyak, dan menu terlaris berdasarkan unit terjual. [Buka dokumen pertanyaan bisnis](https://docs.google.com/spreadsheets/d/1r84YzGIF4A3hbOdy_7r8MqazMyDEKU-fbrjmSFbH-Ps/edit).
- **Pembersihan data.** Dari 2.694 baris penjualan dan 471 baris pengeluaran sintetis, proses pembersihan menghasilkan 2.573 detail penjualan dari 1.148 nota dan 457 catatan pengeluaran. Hasilnya melewati 28 pemeriksaan dalam [laporan validasi](data-science/reports/validation_report.csv).
- **Analisis dan rekomendasi untuk warung.** Pada simulasi Oktober 2026, pemasukan tercatat Rp8.501.500 dan pengeluaran Rp3.691.500, sehingga selisihnya Rp4.810.000. Soto ayam menempati posisi pertama dengan 115 unit. Agar rekap dapat dipakai untuk keputusan warung, Pak Tommy perlu mencatat pemasukan dan biaya secara rutin serta menyimpan nama menu dan jumlahnya pada setiap nota. [Buka notebook analisis](data-science/notebooks/05_analisis_dan_rekomendasi.ipynb).

Angka di atas menunjukkan cara kerja analisis pada data uji. Lihat profil data, hasil tiap bulan, dan daftar notebook di [panduan Data Science](data-science/README.md).
