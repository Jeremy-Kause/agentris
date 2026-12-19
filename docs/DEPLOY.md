# Deploy Agentris

Panduan deploy pertama: database di Supabase, backend dan AI service di Render, frontend di Vercel. Kerjakan berurutan dari atas.

| Bagian | Platform | Alamat (bila nama belum dipakai orang lain) |
| :--- | :--- | :--- |
| Frontend (`apps/client`) | Vercel | `https://<nama-project>.vercel.app` |
| Backend (`apps/server`) | Render, service `agentris-server` | `https://agentris-server.onrender.com` |
| AI service (`apps/ai-service`) | Render, service `agentris-ai-service` | `https://agentris-ai-service.onrender.com` |
| Database | Supabase, region Singapore | Session pooler |
| Dasbor DS | Streamlit Community Cloud | [agentris-dashboard.streamlit.app](https://agentris-dashboard.streamlit.app) |

Browser hanya berbicara dengan domain Vercel. Permintaan ke `/api/*` diteruskan Vercel ke backend ([`apps/client/vercel.json`](../apps/client/vercel.json)), jadi cookie login tercatat sebagai cookie domain Vercel sendiri. Dengan begitu Safari di iPhone tidak memblokirnya, dan membuka atau me-refresh halaman seperti `/riwayat` tidak menghasilkan 404.

Semua secret (password database, `GEMINI_API_KEY`, token) diisi langsung di dashboard platform atau di `.env` lokal. Jangan ditulis di repo, issue, atau chat.

## 1. Supabase

1. Buat project baru dengan region **Southeast Asia (Singapore)**. Simpan password database-nya.
2. Buka **Connect**, pilih **Session pooler**, lalu salin URI-nya. Tambahkan `?sslmode=require&uselibpqcompat=true` di akhir:

   ```text
   postgresql://postgres.<project-ref>:<password>@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require&uselibpqcompat=true
   ```

   - Session pooler dipakai karena mendukung IPv4. Koneksi langsung Supabase hanya IPv6 kecuali membeli add-on.
   - Tanpa `uselibpqcompat=true`, driver `pg` memverifikasi sertifikat secara penuh dan menolak sertifikat Supabase (`self-signed certificate in certificate chain`). Dengan parameter ini, koneksi tetap terenkripsi.
   - Kalau password mengandung karakter seperti `@`, `#`, `/`, atau `:`, tulis dalam bentuk URL-encoded (misalnya `@` menjadi `%40`).
3. Dari laptop, isi `apps/server/.env` dengan `DATABASE_URL` di atas serta `SEED_OWNER_NAMA`, `SEED_OWNER_EMAIL`, dan `SEED_OWNER_PASSWORD` untuk akun pemilik asli. Lalu jalankan:

   ```bash
   cd apps/server
   npm run prisma:deploy
   npm run prisma:seed
   ```

   Seed membuat akun pemilik dan mengisi 23 menu awal dari [`referensi_menu.csv`](../data-science/datasets/reference/referensi_menu.csv). Menu hanya diisi bila tabelnya masih kosong, jadi seed aman dijalankan ulang. Setelah login, pemilik bisa mengubah harga atau menambah menu lewat halaman **Menu**.

## 2. Render: backend dan AI service

1. Di Render pilih **New → Blueprint**, hubungkan repo `alventendrawan123/agentris`, branch `main`. Render membaca [`render.yaml`](../render.yaml) dan membuat dua service di region Singapore.
2. Isi nilai yang diminta:

   | Service | Variabel | Isi |
   | :--- | :--- | :--- |
   | `agentris-ai-service` | `GEMINI_API_KEY` | Key Gemini |
   | `agentris-ai-service` | `BACKEND_API_URL` | `https://agentris-server.onrender.com/api` |
   | `agentris-server` | `DATABASE_URL` | URI Supabase dari langkah 1 |
   | `agentris-server` | `CLIENT_URL` | Alamat Vercel. Isi `https://agentris.vercel.app` dulu, lalu ganti setelah langkah 3 |
   | `agentris-server` | `AI_SERVICE_URL` | `https://agentris-ai-service.onrender.com` |

   `AI_INTERNAL_API_KEY`, `ACCESS_TOKEN_KEY`, dan `REFRESH_TOKEN_KEY` dibuat otomatis, dan `AI_INTERNAL_API_KEY` di kedua service bernilai sama.
3. Setelah deploy selesai, cek alamat asli kedua service di dashboard Render. Kalau namanya sudah dipakai orang lain, Render menambahkan akhiran acak. Dalam hal itu, perbarui `BACKEND_API_URL`, `AI_SERVICE_URL`, dan `destination` di `apps/client/vercel.json`.
4. Pastikan `https://agentris-server.onrender.com/` membalas `{"status":"ok",...}` dan `https://agentris-ai-service.onrender.com/health` membalas `200`.

Build backend menjalankan `prisma migrate deploy`, jadi migrasi baru otomatis diterapkan di setiap deploy.

## 3. Vercel: frontend

1. **Add New → Project**, impor repo yang sama, lalu set **Root Directory** ke `apps/client`. Framework Vite terdeteksi otomatis.
2. Tambahkan environment variable `VITE_API_BASE_URL=/api`. Tanpa variabel ini pun build produksi sudah memakai `/api`.
3. Deploy, lalu salin alamat Vercel-nya ke `CLIENT_URL` di service `agentris-server` (Render akan deploy ulang).

Setelah ini, setiap merge ke `main` otomatis men-deploy ulang Vercel dan kedua service Render.

## 4. Pemeriksaan setelah deploy

- Buka `https://<nama-project>.vercel.app/riwayat` langsung di tab baru. Halaman tampil, tidak 404.
- Login di Safari iPhone lalu refresh. Masih dalam keadaan login. Ulangi di Chrome Android dan laptop.
- Di DevTools → Network, semua request API menuju domain Vercel (`/api/...`).
- Catat satu penjualan manual. Transaksinya muncul di Riwayat dan Dasbor.
- Kirim chat seperti "soto ayam 2". Draft muncul (memastikan AI service tersambung).
- Batas percobaan login: dari HP dengan data seluler, login dengan password salah 5 kali sampai terkunci. Lalu login dengan benar dari laptop di jaringan lain. Laptop harus tetap bisa masuk. Kalau ikut terkunci, berarti `TRUST_PROXY_HOPS` di `agentris-server` kurang. Naikkan ke `3`, lalu ulangi pemeriksaan ini.

Render paket gratis tidur setelah 15 menit tanpa request. Request pertama setelahnya bisa butuh sekitar satu menit.

## 5. Dasbor Streamlit

Untuk mengambil data asli, dasbor memakai alamat `https://<nama-project>.vercel.app/api`, sama seperti browser. Simpan alamat ini di **Manage app → Settings → Secrets**, lalu ikuti [docs/info.MD](info.MD).
