# Panduan Menjalankan Agentris (Lokal)

Dokumen ini berisi perintah cepat untuk menjalankan seluruh service Agentris (**backend, frontend, AI service, worker, database, message broker, API gateway, dan observability**), tempat mengeceknya, serta dampaknya di mesin lokal.

> Untuk panduan arsitektur & aturan pengembangan modul, lihat [docs/START.md](docs/START.md).

---

## 1. Prasyarat

- **Docker Desktop** dalam keadaan aktif.
- **Node.js 22+** (hanya jika ingin menjalankan skrip verifikasi `scripts/verify-stack.mjs`).

---

## 2. Perintah Sekali Run

### A. Stack penuh dengan Supabase eksternal (default root `.env` — 11 container)

Root `.env` (gitignored) mengisi `COMPOSE_PROFILES=` (kosong) sehingga `postgres` dan `migrate` lokal tidak dijalankan, serta memuat `DATABASE_URL` Supabase dan `GEMINI_API_KEY` dari `apps/server/.env` & `apps/ai-service/.env`.

```powershell
# Pertama kali atau setelah ada perubahan kode/Dockerfile (sertakan docker-compose.test.yml agar model intent/sentimen lokal ikut dimount)
docker compose -f docker-compose.yml -f docker-compose.observability.yml -f docker-compose.test.yml up -d --build

# Menyalakan ulang tanpa build ulang
docker compose -f docker-compose.yml -f docker-compose.observability.yml -f docker-compose.test.yml up -d
```

### B. Stack penuh dengan PostgreSQL lokal / mode CI (13 container)

`.env.docker.example` menyetel `COMPOSE_PROFILES=local-db` sehingga `postgres` dan `migrate` lokal ikut berjalan (terisolasi dari Supabase, sama seperti job CI `e2e-test`).

```powershell
docker compose -f docker-compose.yml -f docker-compose.observability.yml --env-file .env.docker.example up -d --build
```

### C. Stack aplikasi saja (lebih ringan, tanpa Grafana/Prometheus/Jaeger/Loki)

```powershell
# Mode Supabase (6 container)
docker compose up -d

# Mode PostgreSQL lokal (8 container)
docker compose --env-file .env.docker.example up -d
```

### D. Menjalankan / membangun ulang satu service saja

```powershell
docker compose -f docker-compose.yml -f docker-compose.observability.yml up -d --build server
# Ganti "server" dengan: ai-service | sentiment-worker | client | gateway | rabbitmq
# Tambahkan --env-file .env.docker.example jika ingin ikut menyalakan postgres/migrate lokal
```

### E. Cek status, verifikasi E2E, log, dan menghentikan stack

```powershell
# Cek status semua container
docker compose -f docker-compose.yml -f docker-compose.observability.yml ps

# Cek pemakaian CPU & RAM
docker stats --no-stream

# Verifikasi aman untuk Supabase (read-only + uji chat Gemini, tanpa insert ulasan dummy)
$env:VERIFY_READ_ONLY='true'; $env:VERIFY_CHAT='true'; node scripts/verify-stack.mjs

# Verifikasi penuh untuk mode PostgreSQL lokal (termasuk POST /api/ulasan)
node scripts/verify-stack.mjs

# Lihat log live (contoh: server & worker)
docker compose -f docker-compose.yml -f docker-compose.observability.yml logs -f server sentiment-worker

# Hentikan semua container (data volume DB/queue/Grafana tetap tersimpan)
docker compose -f docker-compose.yml -f docker-compose.observability.yml down

# Hentikan + HAPUS seluruh data volume (reset bersih)
docker compose -f docker-compose.yml -f docker-compose.observability.yml down -v
```

---

## 3. Apa Saja yang Berjalan

| Container | Peran | Port Host | Jaringan / Status Normal |
| :--- | :--- | :--- | :--- |
| `agentris-gateway` | Nginx API Gateway (pintu masuk tunggal) | `8080` | `healthy` |
| `agentris-client` | Frontend React (build statis di Nginx) | internal | `healthy` |
| `agentris-server` | Backend Express API + producer RabbitMQ (`RABBITMQ_CONSUMER_ENABLED=false`) | internal | `healthy` |
| `agentris-sentiment-worker` | Consumer RabbitMQ terpisah (`npm run worker:sentiment`) | internal | `running` |
| `agentris-ai-service` | FastAPI (intent, sentimen, chat, forecast) | internal | `healthy` |
| `agentris-postgres` | Database PostgreSQL 16 (hanya mode `local-db` / CI, volume `postgres_data`) | internal | `healthy` (aktif hanya dengan `--env-file .env.docker.example`) |
| `agentris-migrate` | One-shot `prisma migrate deploy` + seed 23 menu & akun owner (hanya mode `local-db` / CI) | — | `Exited (0)` (aktif hanya dengan `--env-file .env.docker.example`) |
| `agentris-rabbitmq` | Message broker AMQP + UI manajemen (volume `rabbitmq_data`) | `15672` | `healthy` |
| `agentris-grafana` | Dashboard **Agentris Overview** auto-provisioned | `3001` | `running` |
| `agentris-prometheus` | Pengumpul metrik `/metrics` tiap 15 detik | `9090` | 3/3 target `up` |
| `agentris-jaeger` | UI distributed tracing (OTLP HTTP `:4318`) | `16686` | `running` |
| `agentris-loki` | Penyimpanan log terpusat | `3100` | `running` |
| `agentris-promtail` | Pengirim log semua container `agentris-*` ke Loki | internal | `running` |

---

## 4. Di Mana Mengecek Semua Layanan

| Kebutuhan | Alamat | Akun / Catatan |
| :--- | :--- | :--- |
| **Aplikasi Web (Frontend + API)** | http://localhost:8080 | Akun seed default: `owner@example.com` / `owner1234` |
| **Healthcheck Gateway** | http://localhost:8080/health | JSON + header `X-Request-Id`, `X-Content-Type-Options`, `X-Frame-Options` |
| **Healthcheck Backend** | http://localhost:8080/health/server | `{"status":"ok",...}` |
| **Healthcheck AI Service** | http://localhost:8080/health/ai | `{"status":"ok"}` |
| **Grafana (Dashboard & Explore)** | http://localhost:3001 | Anonymous Viewer aktif; admin: `admin` / `admin` |
| **Prometheus (Targets & Query)** | http://localhost:9090/targets | Target `agentris-server`, `agentris-ai-service`, `agentris-rabbitmq` harus `up` |
| **Jaeger (Distributed Tracing)** | http://localhost:16686 | Layanan: `agentris-server`, `agentris-sentiment-worker`, `agentris-ai-service` |
| **RabbitMQ Management UI** | http://localhost:15672 | `guest` / `guest` — pantau `ulasan.sentiment.{queue,retry,dlq}` |
| **Loki API (Daftar container log)** | http://localhost:3100/loki/api/v1/label/service/values | Menampilkan seluruh container `agentris-*` |

> Endpoint `/metrics` pada `server:3000` dan `ai-service:8000` hanya dapat diakses di dalam jaringan Docker `agentris-net` (tidak diekspos publik oleh Nginx Gateway).

---

## 5. Dampak (Impact) di Mesin Lokal

- **RAM & CPU:** saat idle, seluruh 12 container aktif memakai sekitar **~626 MiB RAM** dan CPU **< 1%** per container (terukur di Docker Desktop dengan alokasi ~5,6 GiB RAM).
- **Port host yang terpakai:** `8080`, `15672`, `3001`, `9090`, `16686`, `3100`. Port internal (`5432`, `3000`, `8000`) tetap terisolasi di dalam `agentris-net`.
- **Isolasi database:**
  - Mode default (root `.env` dengan `COMPOSE_PROFILES=` kosong) **terhubung langsung ke Supabase** sehingga hindari pengujian destruktif atau insert dummy (gunakan `VERIFY_READ_ONLY=true`).
  - Mode `--env-file .env.docker.example` (`COMPOSE_PROFILES=local-db`) memakai volume Docker lokal (`postgres_data`, `rabbitmq_data`, dll.) dan **tidak menyentuh** Supabase maupun deploy Railway/Vercel.
- **Perilaku `DOWNLOAD_MODELS` & model lokal:**
  - Default `DOWNLOAD_MODELS=false` → build cepat tanpa mengunduh model `.joblib`. Sertakan `-f docker-compose.test.yml` agar `intent_model.joblib` dan `sentiment_model.joblib` di `apps/ai-service/models/` dimount ke container (jika tidak dimount, `POST /api/chat` dan `POST /sentiment` membalas `503`).
  - Pada root `.env`, `GEMINI_API_KEY` sudah terisi sehingga AI Chat dapat menggunakan Gemini penuh; pada `.env.docker.example`, `GEMINI_API_KEY=` kosong sehingga chat transaksi/domain membalas `503`.
- **Kredensial development:** `admin`/`admin` (Grafana), `guest`/`guest` (RabbitMQ), dan Loki tanpa autentikasi (`auth_enabled: false`) hanya untuk penggunaan lokal — jangan diekspos ke internet publik.

---

## 6. Dokumentasi Terkait

- [docs/DOCKER.md](docs/DOCKER.md) — detail topologi & orkestrasi Compose.
- [docs/OBSERVABILITY.md](docs/OBSERVABILITY.md) — arsitektur 3 pilar, korelasi `requestId`/`traceId`, dan evaluasi metrik.
- [docs/TESTING.md](docs/TESTING.md) — struktur & perintah unit, integration, contract, dan E2E test.
- [docs/CICD.md](docs/CICD.md) — alur pipeline GitHub Actions, secrets/variables, dan rollback.
- [docs/DEPLOY.md](docs/DEPLOY.md) — panduan deploy produksi.
