# Info: Deploy Backend & AI Service ke Render

Untuk tim DS. Tolong bantu deploy backend (`apps/server`) dan AI service (`apps/ai-service`) ke Render.

Yang sudah siap:

- **Database Supabase** (Singapore): migrasi, akun pemilik, dan 23 menu awal sudah masuk.
- **Dasbor Streamlit** sudah online.
- **Frontend Vercel** sudah online di [agentris-inky.vercel.app](https://agentris-inky.vercel.app). Login baru bisa dipakai setelah backend di Render jalan.

Tinggal backend dan AI service. Panduan lengkapnya ada di [docs/DEPLOY.md](DEPLOY.md) bagian 2. Pesan ini versi ringkasnya.

## 1. Siapkan dulu

| Kebutuhan | Dari mana |
| :--- | :--- |
| Akun Render | Daftar di [dashboard.render.com](https://dashboard.render.com) dengan login GitHub |
| `DATABASE_URL` Supabase | Minta ke Alven (FS) lewat **chat pribadi**. Jangan ditulis di grup, repo, atau issue, karena repo ini publik |
| `GEMINI_API_KEY` | Key Gemini yang dipakai tim GenAI, atau buat baru di [aistudio.google.com](https://aistudio.google.com) |

## 2. Langkah deploy

1. Di Render klik **New → Blueprint**, lalu pilih repo `alventendrawan123/agentris` dan branch `main`.
   - Kalau repo tidak muncul, penyebabnya repo ini milik akun pribadi Alven. Minta Alven memasang Render GitHub App ke repo `agentris` ([github.com/apps/render](https://github.com/apps/render) → Configure), lalu muat ulang halaman Render.
2. Render membaca [`render.yaml`](../render.yaml) dan membuat dua service di region Singapore. Isi variabel yang diminta:

   | Service | Variabel | Isi |
   | :--- | :--- | :--- |
   | `agentris-ai-service` | `GEMINI_API_KEY` | Key Gemini |
   | `agentris-ai-service` | `BACKEND_API_URL` | `https://agentris-server.onrender.com/api` |
   | `agentris-server` | `DATABASE_URL` | URI dari Alven, diakhiri `?sslmode=require&uselibpqcompat=true` |
   | `agentris-server` | `CLIENT_URL` | `https://agentris-inky.vercel.app`, persis seperti ini, tanpa `/` di akhir |
   | `agentris-server` | `AI_SERVICE_URL` | `https://agentris-ai-service.onrender.com` |

   Variabel lain, seperti `ACCESS_TOKEN_KEY`, `REFRESH_TOKEN_KEY`, dan `AI_INTERNAL_API_KEY`, terisi otomatis. Jangan diubah.
3. Klik **Deploy Blueprint**. Build butuh sekitar 5-10 menit:
   - `agentris-server` menjalankan `npm ci`, `prisma generate`, lalu `prisma migrate deploy`. Database sudah up to date, jadi tidak ada migrasi baru.
   - `agentris-ai-service` menjalankan `pip install`, lalu mengunduh 3 model (sekitar 1,7 MB) dari GitHub Release `ai-models-v1`.
4. Cek alamat kedua service di dashboard Render. Seharusnya `https://agentris-server.onrender.com` dan `https://agentris-ai-service.onrender.com`. Kalau Render menambahkan akhiran acak karena namanya sudah dipakai orang lain:
   - perbarui `BACKEND_API_URL` dan `AI_SERVICE_URL` dengan alamat asli;
   - kabari FS, karena `apps/client/vercel.json` perlu diubah.
5. Buka dua alamat ini di browser:
   - `https://agentris-server.onrender.com/` harus membalas `{"status":"ok",...}`.
   - `https://agentris-ai-service.onrender.com/health` harus membalas status 200.
6. Kirim dua alamat tersebut dan screenshot status **Live** ke grup.

## 3. Kalau gagal

| Gejala di log Render | Penyebab | Solusi |
| :--- | :--- | :--- |
| `P1000: Authentication failed` atau `28P01` | Password di `DATABASE_URL` salah atau terpotong | Salin ulang dari Alven, tempel tanpa mengetik manual |
| `self-signed certificate in certificate chain` | `uselibpqcompat=true` tidak ada di `DATABASE_URL` | Tambahkan `?sslmode=require&uselibpqcompat=true` di akhir |
| `Pemasangan model gagal` | Unduhan model dari GitHub terputus | **Manual Deploy → Deploy latest commit** |
| Chat di aplikasi tidak membuat draft, fitur lain normal | `GEMINI_API_KEY`, `AI_SERVICE_URL`, atau `BACKEND_API_URL` salah | Periksa env kedua service, lalu **Save** (service deploy ulang) |

Paket gratis Render tidur setelah 15 menit tanpa request. Request pertama setelahnya butuh sekitar 1 menit, dan itu normal.

## 4. Jangan

- Jangan aktifkan **Data API** di Supabase. Tabel sudah dikunci (RLS aktif, akses `anon`/`authenticated` dicabut). Backend konek langsung lewat Prisma.
- Jangan ubah `region`, `plan`, atau nama service di `render.yaml` tanpa kabar ke FS, karena alamat service dipakai di `vercel.json`.

## 5. Setelah Render jalan

- Kabari FS. FS akan mencoba login di [agentris-inky.vercel.app/login](https://agentris-inky.vercel.app/login) untuk memastikan Vercel, Render, dan Supabase sudah tersambung.
- Kalau `CLIENT_URL` sempat diisi alamat lain, ganti dengan `https://agentris-inky.vercel.app` di `agentris-server` → **Environment** → **Save**.
- Dasbor Streamlit: isi `API_BASE_URL = "https://agentris-inky.vercel.app/api"` di **Secrets**. App Streamlit ada di akun Alven, jadi pengisiannya lewat Alven.
