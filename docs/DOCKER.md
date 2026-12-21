# Orkestrasi Docker Full-Stack — Agentris

`docker-compose.yml` menjalankan seluruh layanan Agentris dalam satu jaringan bridge internal (`agentris-net`). Hanya Nginx API Gateway (`http://localhost:8080`) yang diekspos sebagai pintu masuk aplikasi, ditambah port UI manajemen RabbitMQ (`http://localhost:15672`) untuk inspeksi queue dan Dead-Letter Queue (DLQ).

## Topologi Jaringan `agentris-net`

```text
Browser / Client (host)
        │  http://localhost:8080
        ▼
gateway (Nginx 1.27, 8080:80)
├─ /                ──▶ client:80 (React SPA)
├─ /api/*           ──▶ server:3000 (Express API)
├─ /api/chat/tools  ──▶ 403 Blocked
└─ /health/ai       ──▶ ai-service:8000/health
         │                       │
         ▼                       ▼
  server:3000              ai-service:8000
  (CONSUMER_ENABLED=false) (FastAPI + ML/LLM)
    │        │                   ▲
    │        ▼                   │
    │   rabbitmq:5672 ──▶ sentiment-worker (npm run worker:sentiment)
    │   (UI :15672)              │
    ▼                            ▼
  postgres:5432  ◀── migrate (one-shot: prisma migrate deploy + seed)
```

## Daftar Service

| Service | Image / Build | Port (Internal / Host) | Healthcheck | Peran |
| :--- | :--- | :--- | :--- | :--- |
| `postgres` | `postgres:16-alpine` | `5432` / — | `pg_isready` | Database PostgreSQL (volume `postgres_data`) |
| `rabbitmq` | `rabbitmq:3.13-management-alpine` | `5672` / `15672:15672` | `rabbitmq-diagnostics -q ping` | Message broker & Management UI (volume `rabbitmq_data`) |
| `migrate` | `./apps/server` (`target: builder`) | — | One-shot (`restart: "no"`) | Menjalankan `prisma migrate deploy && npm run prisma:seed` |
| `ai-service` | `./apps/ai-service` | `8000` / — | `GET /health` | Layanan FastAPI untuk intent, sentimen, chat, dan forecast |
| `server` | `./apps/server` | `3000` / — | `GET /` | API utama + producer RabbitMQ (`RABBITMQ_CONSUMER_ENABLED=false`) |
| `sentiment-worker` | `./apps/server` | — | Dinonaktifkan (`disable: true`) | Consumer RabbitMQ terpisah (`npm run worker:sentiment`) |
| `client` | `./apps/client` | `80` / — | `wget http://127.0.0.1/` | Build statis Vite + React SPA di Nginx |
| `gateway` | `./gateway/nginx` | `80` / `8080:80` | `wget http://127.0.0.1/health` | Pintu masuk tunggal, rate limit, header keamanan, `X-Request-Id` |

## Menjalankan Stack Penuh (Lokal)

Pakai template [`.env.docker.example`](../.env.docker.example) langsung, atau salin ke `.env` bila ingin mengisi `GEMINI_API_KEY` / mengubah konfigurasi:

```powershell
# Opsi A: langsung memakai template dev
docker compose --env-file .env.docker.example up -d --build

# Opsi B: salin ke .env terlebih dahulu
Copy-Item .env.docker.example .env
docker compose up -d --build
```

Periksa status container (`migrate` harus `Exited (0)`, service lain `healthy` / `running`):

```powershell
docker compose ps
```

Menghentikan stack (tambahkan `-v` bila ingin menghapus data database & queue lokal):

```powershell
docker compose down
```

## Verifikasi E2E & Inspeksi Queue

Setelah seluruh service siap, jalankan skrip verifikasi zero-dependency:

```powershell
node scripts/verify-stack.mjs
```

Skrip menguji 7 cek melalui `http://localhost:8080`: `/health` (beserta `x-request-id`, `nosniff`, `DENY`), `/health/server`, `/health/ai`, HTML SPA `/`, blokir `403` pada `/api/chat/tools`, login cookie + `GET /api/menus` (`>= 23` menu seed), dan `POST /api/ulasan` (`201`, `sentimen: null`).

Untuk memantau queue `ulasan.sentiment.queue`, `ulasan.sentiment.retry`, dan `ulasan.sentiment.dlq`, buka RabbitMQ Management UI di `http://localhost:15672` (`guest` / `guest` sesuai `.env.docker.example`).

## Catatan

- **Model ML di AI Service (`DOWNLOAD_MODELS`)**: default `false` agar build lokal cepat. Setel `DOWNLOAD_MODELS=true` di `.env` lalu build ulang (`docker compose up -d --build ai-service`) bila ingin mengunduh artefak model intent, sentimen, dan forecast dari GitHub Releases.
- **Cookie HTTP lokal**: `docker-compose.yml` meng-override `NODE_ENV=development` pada `server` agar cookie login tetap bekerja di `http://localhost:8080` (tanpa HTTPS).
- **Mode dev parsial**: [`docker-compose.rabbitmq.yml`](../docker-compose.rabbitmq.yml) dan [`docker-compose.gateway.yml`](../docker-compose.gateway.yml) tetap dipertahankan untuk workflow hybrid tanpa full-Docker.
