# BAB III — Hasil Pengujian Integrasi, Performa, & Keamanan

Semua angka berasal dari run lokal 21 Desember 2026 pada stack `docker-compose.yml` (Docker 29.9.3). Perintah untuk mengulang ada di [TESTING.md](TESTING.md).

## 3.1 Skenario Test Case

### Ringkasan

| Lapisan | Cakupan | Hasil |
| :--- | :--- | :--- |
| Unit & integration `apps/server` | Fungsi, controller, middleware, RabbitMQ (mock) | 87/87 lulus (52 unit + 35 integration) |
| Unit & integration `apps/ai-service` | Preprocessing, orkestrasi chat, endpoint FastAPI | 39/39 lulus |
| Contract | Response server terhadap OpenAPI | 23/23 lulus |
| End-to-end (`tests/e2e/`) | Antar-layanan, keamanan, resiliensi, rate limit | 26/26 lulus |

Seluruh tes e2e berjalan lewat API Gateway `http://localhost:8080` terhadap container yang hidup, tanpa mock.

### Integrasi antar-layanan

| ID | Skenario | Langkah | Harapan | Status |
| :--- | :--- | :--- | :--- | :--- |
| INT-01 | Sentimen positif lewat alur asinkron | `POST /api/ulasan`, tunggu `GET /api/ulasan` | `server → RabbitMQ → worker → ai-service → DB` mengisi `positif` | Lulus |
| INT-02 | Sentimen negatif lewat alur asinkron | sama | `negatif` | Lulus |
| INT-03 | Chat sinkron `server → ai-service` | `POST /api/chat` "kamu siapa?" | `200` dengan balasan | Lulus |
| INT-04 | Chat tanpa `GEMINI_API_KEY` | pertanyaan harga menu | `503` dengan pesan yang bisa dibaca pengguna | Lulus |
| INT-05 | Panggilan balik `ai-service → server` | baca log `server` | `GET /api/chat/tools` `200` (dengan `X-API-Key`) | Lulus |

### Keamanan

| ID | Skenario | Harapan | Status |
| :--- | :--- | :--- | :--- |
| SEC-01..04 | `menus`, `catatan`, `ulasan`, `dashboard` tanpa token | `401` | Lulus |
| SEC-05 | JWT dengan signature diubah | `401` | Lulus |
| SEC-06..08 | Staff menambah menu, melihat user, menghapus ulasan | `403` | Lulus |
| SEC-09 | Input tidak valid | `400` | Lulus |
| SEC-10 | JSON rusak | `400` | Lulus |
| SEC-11 | Body 200 KB | `413` | Lulus |
| SEC-12 | Header `X-Powered-By` | tidak ada | Lulus (gagal sebelum diperbaiki: `Express`) |
| SEC-13 | Preflight CORS dari origin asing | origin tidak dipantulkan | Lulus |
| SEC-14 | Refresh token setelah logout | `400`/`401` | Lulus |
| SEC-15 | 150 request serentak | sebagian `429` dari gateway | Lulus |
| SEC-16 | Login salah berulang | `429` dari limiter aplikasi | Lulus |

### Resiliensi (fault handling)

| ID | Skenario | Harapan | Status |
| :--- | :--- | :--- | :--- |
| RES-01 | `ai-service` dimatikan, kirim ulasan | tetap tersimpan `201` | Lulus |
| RES-02 | Chat saat `ai-service` mati | `502`/`503`/`504` berpesan | Lulus |
| RES-03 | Endpoint lain saat `ai-service` mati | `200` | Lulus |
| RES-04 | Job sentimen gagal terus | 3 retry lalu masuk `ulasan.sentiment.dlq` | Lulus |
| RES-05 | `ai-service` dihidupkan lagi | ulasan baru kembali berlabel | Lulus |

## 3.3 Implementasi Autentikasi JWT

| Aspek | Implementasi | Berkas |
| :--- | :--- | :--- |
| Token | Access token `1h`, refresh token `7d` dengan `jwtid` unik, dua kunci berbeda | [tokenManager.js](../apps/server/src/security/tokenManager.js) |
| Penyimpanan di klien | Cookie `HttpOnly`; `Secure` + `SameSite=None` di production; cookie refresh dibatasi `Path=/api/auth` | [cookieOptions.js](../apps/server/src/security/cookieOptions.js) |
| Penyimpanan di server | Refresh token disimpan sebagai hash SHA-256 | [authController.js](../apps/server/src/services/Authentication/controller/authController.js) |
| Pencabutan | Logout mencabut token; ganti password mencabut sesi lain. **Refresh token tidak dirotasi** saat dipakai | [userController.js](../apps/server/src/services/Users/controller/userController.js) |
| Verifikasi | Cookie, atau `Authorization: Bearer` sebagai cadangan | [auth.js](../apps/server/src/middlewares/auth.js) |
| Otorisasi | RBAC `owner` / `staff` (`authorizeRole`) | [auth.js](../apps/server/src/middlewares/auth.js) |
| Anti brute force | 5 login gagal per 15 menit per IP; 5 percobaan ganti password gagal per akun | [rateLimit.js](../apps/server/src/middlewares/rateLimit.js) |

## 3.4 Vulnerability Checklist — OWASP API Security Top 10 (2023)

| Risiko | Status | Bukti | Mitigasi / sisa |
| :--- | :--- | :--- | :--- |
| API1 Broken Object Level Authorization | Terpenuhi | Draft chat milik user lain ditolak `403` (`chatConfirmation.test.js`); riwayat chat difilter `userId` | Data usaha memang dibagi owner & staff (satu usaha per instalasi) |
| API2 Broken Authentication | Sebagian | SEC-05, SEC-14, SEC-16; bagian 3.3 | Tambahkan rotasi refresh token |
| API3 Broken Object Property Level Authorization | Terpenuhi | Joi `stripUnknown`; `formatUser` tidak mengirim `passwordHash`; role staff ditetapkan server | — |
| API4 Unrestricted Resource Consumption | Sebagian | SEC-11, SEC-15; maksimal 50 ulasan per request | `GET /ulasan` dan `GET /catatan` tanpa paginasi; rate limit umum hanya ada di gateway |
| API5 Broken Function Level Authorization | Terpenuhi | SEC-06..08 | Staff boleh mengubah/menghapus catatan transaksi (aturan bisnis saat ini) |
| API6 Unrestricted Access to Sensitive Business Flows | Sebagian | Penulisan lewat chat wajib dikonfirmasi pengguna | Tidak ada anti-otomasi selain rate limit |
| API7 Server Side Request Forgery | Terpenuhi | URL tujuan hanya dari env; panggilan sentimen memakai `redirect: 'error'` | — |
| API8 Security Misconfiguration | Sebagian | SEC-12, SEC-13, `error.test.js`; header keamanan di gateway | Deploy tanpa gateway tidak mendapat header keamanan; container `client` & `gateway` jalan sebagai root; secret default di compose hanya untuk dev |
| API9 Improper Inventory Management | Terpenuhi | OpenAPI kedua layanan, lint & contract test di CI; `/api/chat/tools` diblokir gateway | — |
| API10 Unsafe Consumption of APIs | Sebagian | Timeout, circuit breaker, validasi bentuk balasan chat | Label sentimen dari AI disimpan tanpa dicek terhadap daftar nilai sah |

### Audit dependency

| Komponen | Alat | Hasil |
| :--- | :--- | :--- |
| `apps/server` | `npm audit --omit=dev` | Semula 3 *high* (`effect@3.20.0`, GHSA-7589-6fvf-x4pw); setelah `overrides` `effect@3.22.6`: 0 |
| `apps/client` | `npm audit --omit=dev` | 0 |
| `apps/ai-service` | `pip-audit` pada paket di dalam image | 0 |

Ketiganya menjadi gerbang di job `security-audit` CI sebelum `docker-build`.

### Temuan yang diperbaiki

| Temuan | Perbaikan |
| :--- | :--- |
| `X-Powered-By: Express` | `app.disable('x-powered-by')` |
| Error `500` mengirim pesan internal (detail Prisma/konfigurasi) ke klien | `error.js` memakai pesan umum untuk error tanpa status |
| 3 kerentanan *high* dari `effect` | `overrides` di `apps/server/package.json` |
