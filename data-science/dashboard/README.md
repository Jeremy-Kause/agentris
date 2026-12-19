# Dashboard Analisis & Forecast Penjualan Agentris (Streamlit)

Dasbor analitik berbasis **Streamlit** milik tim Data Science untuk memantau performa penjualan sekaligus melihat prediksi kebutuhan porsi harian per menu Soto Batok & Penyetan Pak Tris. Aplikasi ini berjalan terpisah dari aplikasi web utama Agentris (`apps/client` dan `apps/server`) sehingga bisa dijalankan lokal secara langsung maupun di-deploy ke Streamlit Community Cloud tanpa mengubah kode Full-Stack.

Versi online: [agentris-dashboard.streamlit.app](https://agentris-dashboard.streamlit.app). Dasbor ini memakai data simulasi dan ikut diperbarui setiap ada perubahan di `main`.

## Menjalankan secara lokal

Dari akar repo, jalankan perintah berikut dengan Python 3.12 atau lebih baru:

```sh
python -m pip install -r data-science/dashboard/requirements.txt
python -m streamlit run data-science/dashboard/app.py
python -m unittest discover -s data-science/dashboard -v
```

Secara bawaan, dasbor Streamlit akan aktif di `http://localhost:8501`.

## Membaca data simulasi

Secara default, dasbor ini membaca [penjualan simulasi](../datasets/processed/penjualan_sintetis_clean.csv) untuk periode Agustus sampai Oktober 2026:

- 2.573 rincian penjualan dari 1.148 nota unik
- Total omzet Rp26.490.000 dengan rata-rata Rp23.075 per nota
- Menu terlaris keseluruhan: Teh es (350 unit)
- Khusus Oktober 2026: total omzet Rp8.501.500 dengan menu terlaris Soto ayam (115 unit)

Kedua tanggal batas ikut dihitung. Jika filter menu dipilih, hanya subtotal menu tersebut yang masuk ke omzet, dengan pembagi jumlah nota berbeda yang memuat menu terpilih. Pembulatan rata-rata memakai rupiah terdekat (setengah dibulatkan ke atas), dan urutan peringkat mengikuti [kontrak dasbor](../../docs/DASHBOARD_CONTRACT.md).

## Saran persiapan porsi harian per menu

Tab **Saran persiapan porsi** menampilkan perkiraan jumlah porsi bulat (`>= 0`) untuk membantu pemilik warung memperkirakan persiapan harian maupun rencana 7 hari ke depan dengan bahasa sederhana (tanpa istilah teknis evaluasi model). Tersedia filter kategori menu, opsi menyembunyikan/menampilkan menu dengan saran `0` porsi, grafik berlabel angka, serta tombol unduh CSV. Dokumentasi teknis evaluasi model (`Baseline MA-7` vs model ML dan uji ablasi) disimpan terpisah di [README Data Science](../README.md#model-forecast-penjualan-harian-per-menu-36) dan [laporan evaluasi](../reports/forecast_evaluation.json).

- Secara lokal, dasbor memuat artefak `apps/ai-service/models/forecast_model.joblib` jika sudah tersedia.
- Saat dijalankan di lingkungan tanpa file `.joblib` (seperti Streamlit Community Cloud karena `*.joblib` tidak di-commit ke Git), dasbor melatih model terpilih (`Random Forest Regressor (MAE)`) secara cepat dan ter-cache dari CSV penjualan bersih.

## Menghubungkan ke data live Agentris (login)

Selain mode bawaan **Simulasi / unggahan**, pengguna yang memiliki akun aplikasi Agentris (`owner` atau `staff`) dapat memilih **Agentris (login)** pada sidebar **Sumber data** untuk menarik rincian penjualan nyata langsung dari backend Agentris (`GET /api/penjualan/export?sumberData=aplikasi&sumberData=chat` dan `GET /api/menus?aktif=true`, sesuai kontrak di [info.MD](../../docs/info.MD)).

- **Konfigurasi URL backend:** Simpan `API_BASE_URL` di `.streamlit/secrets.toml` (lokal, sudah di-gitignore) atau pengaturan **Secrets** Streamlit Community Cloud. Jangan pernah menyimpan email atau kata sandi akun di repositori.

  ```toml
  API_BASE_URL = "http://localhost:3000/api"  # ganti ke URL HTTPS produksi saat deploy
  ```

- **Keamanan sesi:** Login memakai cookie `HttpOnly` per sesi pengguna (`st.session_state`), tidak di-cache secara global lintas pengguna, otomatis memperbarui token lewat `POST /api/auth/refresh` saat `401`, dan membersihkan sesi serta cache lokal ketika tombol **Keluar** ditekan.
- **Saran persiapan porsi dari data live:** Ketika periode yang dipilih memuat minimal **14 hari** transaksi penjualan dengan menu aktif yang cocok, tab **Saran persiapan porsi** otomatis melatih estimasi dari data asli tersebut (`aplikasi` dan `chat`). Gunakan tombol **Muat ulang data** di sidebar jika ada transaksi baru yang ingin langsung ditarik ulang.

## Memperbarui data lewat unggahan berkas

Buka panel **Unggah atau ganti data penjualan (CSV / Excel)** di bagian atas halaman, unduh CSV contoh bila diperlukan, lalu unggah berkas CSV UTF-8 berkoma atau XLSX (lembar pertama) maksimal 5 MB dan 50.000 baris. Hapus unggahan untuk kembali ke data simulasi.

Gunakan sembilan kolom wajib [penjualan bersih](../../docs/DATA_DICTIONARY.md) (kolom `sumber_data` bersifat opsional): tanggal `YYYY-MM-DD`, nominal rupiah bulat positif tanpa pemisah, `id_detail` unik, dan total nota konsisten. Kanal `nama_pembeli` menerima `Umum`, `GoFood`, atau `ShopeeFood` (penanda lain masuk ke `Umum`). Nilai `sumber_data` yang diterima adalah `primer`, `sintetis`, `aplikasi`, dan `chat`; pisahkan data sintetis dari data asli sebelum mengunggah. Kolom `jam` hanya ditampilkan pada heatmap untuk data `aplikasi` dan `chat` (otomatis diabaikan pada data `primer`/`sintetis`).

Kolom opsional tambahan untuk unggahan (nilai harus seragam dalam satu nota):

| Kolom | Isi | Contoh | Tampilan |
| --- | --- | --- | --- |
| `metode_bayar` | Cara bayar yang tercatat | `QRIS` | Filter dan porsi omzet per cara bayar |
| `jam` | Jam lokal `0` sampai `23` atau `HH:MM` | `09:15` | Heatmap jumlah nota menurut hari dan jam |

## Deployment ke Streamlit Community Cloud

1. Setelah PR masuk ke `main`, buka [Streamlit Community Cloud](https://share.streamlit.io/) dan buat aplikasi dari repositori `alventendrawan123/agentris`, branch `main`, dengan entrypoint `data-science/dashboard/app.py`. Deploy dilakukan dari akun pemilik repo (`alventendrawan123`), karena Community Cloud mensyaratkan akses admin, sedangkan collaborator di repo akun pribadi hanya mendapat akses write.
2. Dependensi dibaca otomatis dari `data-science/dashboard/requirements.txt`. Mode simulasi dan unggahan berjalan tanpa Secrets; untuk mengaktifkan mode **Agentris (login)** di Cloud, tambahkan `API_BASE_URL = "https://<domain-backend>/api"` di pengaturan **Secrets** aplikasi (tanpa menyimpan email/password).
3. Buka URL publiknya, cocokkan empat metrik utama, lalu uji filter Oktober 2026 dan tampilan ponsel sebelum mencantumkan tautannya di README.

Sudah di-deploy ke [agentris-dashboard.streamlit.app](https://agentris-dashboard.streamlit.app). Pemeriksaan 19 Desember 2026:

- Empat metrik utama sama dengan angka di atas (Rp26.490.000, 1.148 nota, Rp23.075, Teh es).
- Filter Oktober 2026 menghasilkan omzet Rp8.501.500 dengan menu terlaris Soto ayam.
- Tab **Saran persiapan porsi** menampilkan saran per menu.
- Pada lebar 390 px tidak ada scroll ke samping dan tidak ada error JavaScript.
