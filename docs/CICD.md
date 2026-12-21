# Dokumentasi Pipeline CI/CD — Agentris

Pipeline CI/CD berada di [`.github/workflows/ci-cd.yml`](../.github/workflows/ci-cd.yml) dan berjalan otomatis pada `pull_request` ke `main`, `push` ke `main`, serta pemicu manual `workflow_dispatch`. Concurrency group membatalkan run lama pada branch PR agar feedback tetap cepat, sedangkan run di `main` tidak dibatalkan.

## 1. Ringkasan & Alur Pipeline (4 Tahap, 11 Job)

```mermaid
flowchart LR
  subgraph T1["Tahap 1: Lint & Audit"]
    OL["openapi-lint"]
    CL["client-lint"]
    SL["server-lint"]
    AL["ai-lint"]
    SA["security-audit"]
  end

  subgraph T2["Tahap 2: Test & Build Client"]
    ST["server-test"]
    AT["ai-test"]
    CT["contract-test (PostgreSQL 16)"]
    CB["client-build"]
  end

  subgraph T3["Tahap 3: Build & GHCR"]
    DB["docker-build (matrix: 4 image)"]
  end

  subgraph T4["Tahap 4: Deploy & Smoke Test"]
    DP["deploy (production)"]
  end

  SL --> ST
  AL --> AT
  OL --> CT
  SL --> CT
  CL --> CB

  ST --> DB
  AT --> DB
  CT --> DB
  CB --> DB

  CB --> DP
  DB --> DP
```

| Tahap | Job (`id`) | Ketergantungan (`needs`) | Ringkasan Tugas |
| :--- | :--- | :--- | :--- |
| 1. Lint & Audit | `openapi-lint` | — | Lint OpenAPI [`docs/openapi/openapi.yaml`](openapi/openapi.yaml) dan [`apps/ai-service/docs/openapi.yaml`](../apps/ai-service/docs/openapi.yaml) memakai `@redocly/cli` |
| 1. Lint & Audit | `client-lint` | — | `npm run lint` (ESLint) di `apps/client` |
| 1. Lint & Audit | `server-lint` | — | `npm run lint` (`node --check` + `prisma validate`) di `apps/server` |
| 1. Lint & Audit | `ai-lint` | — | Ruff (`--select E9,F63,F7,F82`) pada `apps/ai-service/{app,tests,scripts}` |
| 1. Lint & Audit | `security-audit` | — | `npm audit --omit=dev --audit-level=high` pada `apps/server` & `apps/client` (`continue-on-error: true`) |
| 2. Test & Build | `server-test` | `server-lint` | `npm run test:unit` & `npm run test:integration` di `apps/server` |
| 2. Test & Build | `ai-test` | `ai-lint` | `unittest discover` untuk `tests/unit` & `tests/integration` di `apps/ai-service` (Python 3.13) |
| 2. Test & Build | `contract-test` | `openapi-lint`, `server-lint` | Migrasi + seed PostgreSQL 16 ephemeral, jalankan server, validasi respons via `scripts/verify-contract.mjs` |
| 2. Test & Build | `client-build` | `client-lint` | `npm run build`, verifikasi `dist/index.html`, dan upload artifact `client-dist` (retensi 7 hari) |
| 3. Build & GHCR | `docker-build` | `server-test`, `ai-test`, `contract-test`, `client-build` | Build 4 image (`server`, `ai-service`, `client`, `gateway`) via Buildx + cache GHA; push ke GHCR hanya saat `push` ke `main` |
| 4. Deploy | `deploy` | `client-build`, `docker-build` | Hanya di `refs/heads/main` (`push` atau `workflow_dispatch`) pada environment `production`: trigger deploy hook & smoke test (`workflow_dispatch` tidak mem-push image GHCR baru dan memakai `DOWNLOAD_MODELS=false`) |

## 2. GitHub Secrets & Variables (`production`)

Konfigurasikan pada **Settings → Environments → `production`** di repositori GitHub:

| Jenis | Nama | Fungsi |
| :--- | :--- | :--- |
| Secret | `SERVER_DEPLOY_HOOK_URL` | URL webhook untuk memicu deploy ulang `apps/server` |
| Secret | `AI_SERVICE_DEPLOY_HOOK_URL` | URL webhook untuk memicu deploy ulang `apps/ai-service` |
| Secret | `CLIENT_DEPLOY_HOOK_URL` | URL webhook untuk memicu deploy ulang `apps/client` |
| Variable | `PROD_SERVER_URL` | URL produksi backend; smoke test memeriksa `GET /` |
| Variable | `PROD_AI_URL` | URL produksi AI service; smoke test memeriksa `GET /health` |
| Variable | `PROD_CLIENT_URL` | URL produksi frontend; smoke test memeriksa `GET /` |

Catatan perilaku registry & deployment:
- **GHCR & `GITHUB_TOKEN`**: Push image ke `ghcr.io` otomatis memakai `GITHUB_TOKEN` bawaan. Permission default workflow adalah `contents: read`, sedangkan `packages: write` hanya diberikan di job `docker-build`. Image ditandai dengan `ghcr.io/<owner-lowercase>/agentris-<service>:sha-<commit>` dan `:latest` (untuk `server`, `ai-service`, `client`, dan `gateway`).
- **Safe degradation**: Jika ada secret hook atau variable URL yang belum diisi, job `deploy` mencetak `::notice::` dan melewati target tersebut tanpa menggagalkan workflow.
- **Smoke test**: Setiap endpoint yang terkonfigurasi dicoba hingga 12 kali (jeda 10 detik, timeout 10 detik per permintaan).

## 3. Catatan Operasional

- **Worker sentimen terpisah**: [`apps/server/Dockerfile`](../apps/server/Dockerfile) dapat dipakai ulang untuk container worker dengan mengganti command menjadi `CMD ["npm", "run", "worker:sentiment"]`. Karena worker tidak membuka server HTTP di port `3000`, nonaktifkan atau override `HEALTHCHECK` HTTP port `3000` saat menjalankan container worker tersebut.
- **Build model AI service**: [`apps/ai-service/Dockerfile`](../apps/ai-service/Dockerfile) memakai `ARG DOWNLOAD_MODELS=false` secara default agar build pada `pull_request` cepat. Saat `push` ke `main`, CI mengirim `DOWNLOAD_MODELS=true` agar model dibundel ke dalam image.
- **Menjalankan lint & test lokal**:
  - `apps/server`: `npm run lint`, `npm test` (atau terpisah `npm run test:unit` dan `npm run test:integration`)
  - `apps/ai-service`: `python -m unittest discover -s tests -t . -v`
  - `apps/client`: `npm run lint`, `npm run build`
  - OpenAPI: `npx --yes @redocly/cli lint docs/openapi/openapi.yaml apps/ai-service/docs/openapi.yaml --skip-rule no-server-example.com --skip-rule operation-4xx-response --skip-rule info-license`

## 4. Verifikasi Run Nyata & Rollback Cepat

### Memverifikasi CI Run di GitHub Actions
1. Push branch ke GitHub lalu buat Pull Request ke `main` (atau jalankan workflow secara manual lewat tab **Actions → CI/CD Pipeline → Run workflow**).
2. Pastikan seluruh job pada Tahap 1–3 (`openapi-lint` hingga `docker-build`) lulus tanpa error.
3. Setelah merge ke `main`, periksa tab **Packages** di GitHub untuk memastikan 4 image (`agentris-server`, `agentris-ai-service`, `agentris-client`, `agentris-gateway`) terbit di `ghcr.io`, lalu cek log job `deploy` untuk hasil deploy hook dan smoke test.

### Rollback Cepat
- **Berbasis image GHCR**: Arahkan layanan ke tag immutable sebelumnya `ghcr.io/<owner-lowercase>/agentris-<service>:sha-<commit-sebelumnya>`.
- **Berbasis Git / deploy hook (Render/Vercel)**: Jalankan `git revert <commit-sha>` lalu push ke `main` agar CI mem-build ulang, mem-push image baru, memicu deploy hook, dan memverifikasi layanan lewat smoke test (atau rollback langsung dari dashboard Render/Vercel).
