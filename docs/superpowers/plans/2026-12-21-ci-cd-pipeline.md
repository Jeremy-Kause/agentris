# CI/CD Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menerapkan pipeline CI/CD terpadu di GitHub Actions (`.github/workflows/ci-cd.yml`) untuk seluruh monorepo Agentris (`apps/server`, `apps/ai-service`, `apps/client`, `gateway/nginx`) yang mencakup tahap **Lint**, **Test (Unit, Integration, Contract)**, **Security Audit**, **Build (Client + Multi-stage Docker + GHCR)**, dan **Automated Deploy + Post-Deploy Smoke Test**.

**Architecture:** Satu workflow terpadu `.github/workflows/ci-cd.yml` menggantikan `.github/workflows/api-contract.yml` agar seluruh graf dependensi (`Lint → Test → Build → Deploy → Smoke Test`) terlihat utuh dalam satu pipeline. Pada `pull_request`, pipeline memverifikasi lint, unit/integration test, OpenAPI contract conformance terhadap PostgreSQL 16 ephemeral, audit keamanan, build Vite, dan build 4 image Docker multi-stage (`push: false`). Pada `push` ke `main` (atau `workflow_dispatch`), pipeline juga mem-publish image ke GitHub Container Registry (`ghcr.io`), memicu deploy hook produksi (Railway/Render/Vercel via GitHub Secrets), lalu menjalankan smoke test HTTP terhadap URL produksi.

**Tech Stack:** GitHub Actions, Node.js 22 (Express 5, Prisma 7, Vite 8, ESLint 10), Python 3.13 (FastAPI, `unittest`, Ruff), Docker Buildx (multi-stage + GHA cache + GHCR), PostgreSQL 16 service container, `@redocly/cli`.

## Global Constraints

- **Zero dependency bloat (`ponytail lite`)**: tidak menambah dependency runtime produksi di `apps/server`, `apps/ai-service`, maupun `apps/client`. Lint backend memakai `node --check` + `npx prisma validate`, dan lint AI service memakai `astral-sh/ruff-action@v3` di CI.
- **Zero regresi tes & kontrak**: tetap menjalankan seluruh 85 tes `apps/server` (50 unit + 35 integration), 39 tes `apps/ai-service` (34 unit + 5 integration), dan kontrak OpenAPI (`@redocly/cli lint` + `apps/server/scripts/verify-contract.mjs`).
- **Prisma 7 `prisma.config.js` constraint**: `prisma.config.js` membaca `env('DATABASE_URL')`, sehingga perintah `npx prisma validate` dan `npx prisma generate` (di job `server-lint` dan tahap `builder` Dockerfile) wajib diberi dummy `DATABASE_URL` build-time dan tidak boleh meninggalkan `DATABASE_URL` dummy di image runtime akhir.
- **Least-privilege permissions**: `permissions: contents: read` di level root workflow; `packages: write` hanya diberikan di job `docker-build`.
- **Safe degradation bila secret belum diisi**: job `deploy` tidak boleh gagal hanya karena secret deploy hook (`SERVER_DEPLOY_HOOK_URL`, `AI_SERVICE_DEPLOY_HOOK_URL`, `CLIENT_DEPLOY_HOOK_URL`) atau variabel URL smoke test belum dikonfigurasi; tampilkan `::notice::` yang jelas dan lewati target yang belum disetel.
- **Jangan menyentuh file unrelated di working tree** (`gateway/`, `docker-compose.gateway.yml`, `apps/server/src/*`, `.env.example`, `.gitignore`).

## Review Focus

- **PR dari fork / Dependabot tidak punya izin `packages: write` maupun akses secrets** → job `docker-build` wajib melewati step login GHCR dan memaksa `push: false` kecuali `github.event_name == 'push' && github.ref == 'refs/heads/main'`.
- **`concurrency` membatalkan deploy yang sedang berjalan di `main`** → gunakan `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}` agar PR lama dibatalkan tetapi deploy `main` tidak terpotong di tengah jalan.
- **Build Docker `apps/ai-service` gagal/lambat jika selalu mengunduh model besar dari GitHub Releases** → sediakan `ARG DOWNLOAD_MODELS=false` (default aman/cepat untuk verifikasi PR CI) dan aktifkan `--build-arg DOWNLOAD_MODELS=true` saat push image rilis di `main`.
- **Multi-stage Docker `apps/server` kehilangan generated Prisma Client setelah membuang `devDependencies`** → pisahkan stage `prod-deps` (`npm ci --omit=dev`) dan `builder` (`npm ci --include=dev && npx prisma generate`), lalu salin `node_modules/.prisma` dari `builder` ke image `runner` (non-root user `node`).
- **Cold start Railway/Render (hingga ~60 detik) membuat post-deploy smoke test langsung 502/timeout** → smoke test memakai loop retry (maks. 12 percobaan, jeda 10 detik) sebelum menandai deploy gagal.

## Alur Pipeline CI/CD

```text
pull_request (main) / push (main) / workflow_dispatch
│
├── [Stage 1: Lint & Static] (paralel)
│     ├── openapi-lint      (@redocly/cli lint backend + ai-service)
│     ├── client-lint       (apps/client: npm run lint)
│     ├── server-lint       (apps/server: npm run lint -> node --check + prisma validate)
│     └── ai-lint           (apps/ai-service: ruff check --select E9,F63,F7,F82)
│
├── [Stage 2: Test & Security] (paralel; contract-test menunggu openapi-lint & server-lint)
│     ├── server-test       (npm run test:unit [50] + npm run test:integration [35])
│     ├── ai-test           (unittest discover tests/unit [34] + tests/integration [5])
│     ├── contract-test     (PostgreSQL 16 -> prisma deploy/seed -> verify-contract.mjs)
│     └── security-audit    (npm audit --audit-level=high untuk server & client, non-blocking report)
│
├── [Stage 3: Build & Package] (needs: semua Lint + Test lulus)
│     ├── client-build      (apps/client: npm run build -> cek dist/index.html -> upload artifact)
│     └── docker-build      (matrix 4 image: server, ai-service, client, gateway)
│                            ├─ PR   : build verify only (push: false)
│                            └─ main : build & push ke ghcr.io/<owner>/agentris-<service>
│
└── [Stage 4: Deploy & Smoke Test] (needs: client-build, docker-build; hanya push main / workflow_dispatch)
      └── deploy            (environment: production)
                             ├─ Trigger deploy hook (Server / AI Service / Client via secrets)
                             └─ Post-deploy smoke test (/health & / dengan retry loop)
```

---

### Task 1: Tambah Script Lint Ringan di `apps/server`

**Files:**
- Create: `apps/server/scripts/lint.mjs`
- Modify: `apps/server/package.json`

**Interfaces:**
- Produces: `npm run lint` di `apps/server` yang memverifikasi sintaks ESM semua file `.js`/`.mjs` di `src/`, `prisma/`, `scripts/`, dan `test/` memakai `node --check`, lalu menjalankan `npx prisma validate` (memakai fallback `DATABASE_URL` dummy jika env belum disetel).

- [ ] **Step 1: Buat `apps/server/scripts/lint.mjs`**
  - Rekursif kumpulkan seluruh file `.js` dan `.mjs` dari direktori `src`, `prisma`, `scripts`, dan `test`.
  - Jalankan `execFileSync(process.execPath, ['--check', file])` untuk tiap file; bila ada error sintaks, cetak nama file dan exit kode `1`.
  - Jalankan validasi schema Prisma dengan `npx prisma validate` (menggunakan `process.env.DATABASE_URL || 'postgresql://lint:lint@localhost:5432/lint'`).
  - Cetak ringkasan jumlah file yang lulus cek sintaks + status `prisma validate`.

- [ ] **Step 2: Daftarkan script `"lint"` di `apps/server/package.json`**
  - Tambahkan `"lint": "node scripts/lint.mjs"` di bagian `"scripts"`.

- [ ] **Step 3: Verifikasi lokal**
  - Run: `cd apps/server; npm run lint`
  - Expected: exit code `0`, melaporkan seluruh file JS/MJS valid dan `prisma/schema.prisma` valid.
  - Run juga: `cd apps/client; npm run lint`
  - Expected: exit code `0` (0 warning/error).

- [ ] **Step 4: Commit (opsional saat eksekusi)**
  - `git add apps/server/scripts/lint.mjs apps/server/package.json`
  - `git commit -m "chore(server): add syntax and prisma schema lint script"`

---

### Task 2: Buat Multi-Stage `Dockerfile` dan `.dockerignore` untuk Microservices

**Files:**
- Create: `apps/server/Dockerfile`
- Create: `apps/server/.dockerignore`
- Create: `apps/ai-service/Dockerfile`
- Create: `apps/ai-service/.dockerignore`
- Create: `apps/client/Dockerfile`
- Create: `apps/client/.dockerignore`
- Create: `apps/client/nginx.conf`

**Interfaces:**
- Produces: 3 multi-stage `Dockerfile` siap bangun bersama `gateway/nginx/Dockerfile` yang sudah ada:
  - `apps/server/Dockerfile`: stage `prod-deps` (`npm ci --omit=dev`), stage `builder` (`npm ci --include=dev`, `DATABASE_URL=postgresql://build:build@localhost:5432/build npx prisma generate`), stage `runner` (`node:22-alpine`, `USER node`, `EXPOSE 3000`, `HEALTHCHECK` ke `http://127.0.0.1:3000/`, default `CMD ["npm", "start"]` yang dapat di-override ke `["npm", "run", "worker:sentiment"]`).
  - `apps/ai-service/Dockerfile`: stage `builder` (`python:3.13-slim`, install `requirements.txt` ke `/opt/venv`), stage `runner` (`python:3.13-slim`, non-root user `appuser`, `ARG DOWNLOAD_MODELS=false`, bila `true` jalankan `python scripts/download_models.py`, `EXPOSE 8000`, `HEALTHCHECK` ke `http://127.0.0.1:8000/health`, `CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`).
  - `apps/client/Dockerfile`: stage `builder` (`node:22-alpine`, `ARG VITE_API_BASE_URL=/api`, `npm ci && npm run build`), stage `runner` (`nginx:1.27-alpine`, salin `dist/` ke `/usr/share/nginx/html` dan `nginx.conf` dengan `try_files $uri $uri/ /index.html`, `EXPOSE 80`, `HEALTHCHECK` ke `http://127.0.0.1/`).

- [ ] **Step 1: Buat `apps/server/.dockerignore` dan `apps/server/Dockerfile`**
  - `.dockerignore`: abaikan `node_modules`, `.env`, `.env.*`, `test`, `.git`, `*.log`.
  - Pastikan `apps/server/Dockerfile` menyalin `node_modules` dari `prod-deps` dan `node_modules/.prisma` dari `builder`, serta `prisma/`, `prisma.config.js`, `src/`, dan `package*.json`.
  - Pastikan tidak ada `ENV DATABASE_URL` dummy yang terbawa ke stage `runner`.

- [ ] **Step 2: Buat `apps/ai-service/.dockerignore` dan `apps/ai-service/Dockerfile`**
  - `.dockerignore`: abaikan `.venv`, `venv`, `__pycache__`, `*.pyc`, `.pytest_cache`, `.env`, `training`, `tests`, `models/*.joblib`, `models/*.pkl`.
  - Gunakan `/opt/venv` di stage `builder`, salin ke `runner`, tambahkan `/opt/venv/bin` ke `PATH`.
  - Tambahkan `ARG DOWNLOAD_MODELS=false` dengan langkah kondisional `if [ "$DOWNLOAD_MODELS" = "true" ]; then python scripts/download_models.py; fi`.

- [ ] **Step 3: Buat `apps/client/.dockerignore`, `apps/client/nginx.conf`, dan `apps/client/Dockerfile`**
  - `.dockerignore`: abaikan `node_modules`, `dist`, `.env`, `.env.*`, `.git`.
  - `apps/client/nginx.conf`: listen 80, root `/usr/share/nginx/html`, gzip aktif, `location / { try_files $uri $uri/ /index.html; }`.
  - `apps/client/Dockerfile`: multi-stage Node 22 Alpine → Nginx 1.27 Alpine.

- [ ] **Step 4: Verifikasi lokal**
  - Jika Docker daemon aktif di mesin lokal:
    - Run: `docker build -t agentris-server:local apps/server`
    - Run: `docker build -t agentris-ai-service:local apps/ai-service`
    - Run: `docker build -t agentris-client:local apps/client`
    - Run: `docker build -t agentris-gateway:local gateway/nginx`
    - Expected: keempat build selesai dengan exit code `0`.
  - Jika Docker daemon tidak berjalan di lokal, verifikasi file eksis & validasi sintaks Dockerfile, lalu catat bahwa build Docker diverifikasi di GitHub Actions pada Task 3.

- [ ] **Step 5: Commit (opsional saat eksekusi)**
  - `git add apps/server/Dockerfile apps/server/.dockerignore apps/ai-service/Dockerfile apps/ai-service/.dockerignore apps/client/Dockerfile apps/client/.dockerignore apps/client/nginx.conf`
  - `git commit -m "build: add multi-stage Dockerfiles for server, ai-service, and client"`

---

### Task 3: Terapkan Unified CI/CD Pipeline di `.github/workflows/ci-cd.yml`

**Files:**
- Create: `.github/workflows/ci-cd.yml`
- Delete: `.github/workflows/api-contract.yml` (seluruh job-nya digabung ke `ci-cd.yml` agar tidak terjadi run ganda)

**Interfaces:**
- Consumes:
  - `apps/server`: `npm run lint`, `npm run test:unit`, `npm run test:integration`, `scripts/verify-contract.mjs`, `Dockerfile`
  - `apps/ai-service`: `unittest discover -s tests/unit -t . -v`, `unittest discover -s tests/integration -t . -v`, `Dockerfile`
  - `apps/client`: `npm run lint`, `npm run build`, `Dockerfile`
  - `gateway/nginx`: `Dockerfile`
  - OpenAPI specs: `docs/openapi/openapi.yaml`, `apps/ai-service/docs/openapi.yaml`
- Produces: GitHub Actions workflow bernama `CI/CD Pipeline` dengan trigger `pull_request` (ke `main`), `push` (ke `main`), dan `workflow_dispatch`.

- [ ] **Step 1: Tulis `.github/workflows/ci-cd.yml`**
  Pastikan bagian berikut ada dan tepat:
  - `concurrency`:
    ```yaml
    concurrency:
      group: ci-cd-${{ github.workflow }}-${{ github.ref }}
      cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}
    ```
  - Root `permissions: { contents: read }`.
  - **Job `openapi-lint`**: Node 22, jalankan `@redocly/cli lint docs/openapi/openapi.yaml apps/ai-service/docs/openapi.yaml --skip-rule no-server-example.com --skip-rule operation-4xx-response --skip-rule info-license`.
  - **Job `client-lint`**: Node 22 + cache npm (`apps/client/package-lock.json`), `npm ci`, `npm run lint`.
  - **Job `server-lint`**: Node 22 + cache npm (`apps/server/package-lock.json`), `npm ci`, `npm run lint`.
  - **Job `ai-lint`**: `astral-sh/ruff-action@v3` dengan `args: check --select E9,F63,F7,F82 apps/ai-service/app apps/ai-service/tests apps/ai-service/scripts`.
  - **Job `server-test`** (`needs: [server-lint]`): Node 22 + cache npm, `npm ci`, jalankan `npm run test:unit` lalu `npm run test:integration`.
  - **Job `ai-test`** (`needs: [ai-lint]`): `actions/setup-python@v5` (`python-version: '3.13'`, cache `pip` untuk `apps/ai-service/requirements.txt`), install `requirements.txt`, jalankan `python -m unittest discover -s tests/unit -t . -v` lalu `python -m unittest discover -s tests/integration -t . -v`.
  - **Job `contract-test`** (`needs: [openapi-lint, server-lint]`): salin persis konfigurasi PostgreSQL 16 ephemeral, env CI, `prisma generate`, `prisma migrate deploy`, `npm run prisma:seed`, bundle OpenAPI via `@redocly/cli`, jalankan server di background + health wait loop + `node scripts/verify-contract.mjs` dari `api-contract.yml`.
  - **Job `security-audit`**: jalankan `npm audit --omit=dev --audit-level=high` di `apps/server` dan `apps/client` dengan `continue-on-error: true` agar kerentanan tercatat di summary tanpa memblokir emergency patch (dapat diubah ke blocking setelah audit awal bersih).
  - **Job `client-build`** (`needs: [client-lint]`): `npm ci`, `npm run build`, cek `test -f apps/client/dist/index.html`, lalu `actions/upload-artifact@v4` (`name: client-dist`, `retention-days: 7`).
  - **Job `docker-build`** (`needs: [server-test, ai-test, contract-test, client-build]`):
    - `permissions: { contents: read, packages: write }`
    - `strategy.matrix.include`:
      - `{ name: server, context: apps/server, dockerfile: apps/server/Dockerfile, build_args: '' }`
      - `{ name: ai-service, context: apps/ai-service, dockerfile: apps/ai-service/Dockerfile, build_args: 'DOWNLOAD_MODELS=false' }` (saat `push` ke `main` gunakan `DOWNLOAD_MODELS=true`)
      - `{ name: client, context: apps/client, dockerfile: apps/client/Dockerfile, build_args: 'VITE_API_BASE_URL=/api' }`
      - `{ name: gateway, context: gateway/nginx, dockerfile: gateway/nginx/Dockerfile, build_args: '' }`
    - Login ke `ghcr.io` memakai `docker/login-action@v3` **hanya** saat `github.event_name == 'push' && github.ref == 'refs/heads/main'`.
    - `docker/setup-buildx-action@v3` + `docker/build-push-action@v6` dengan `push: ${{ github.event_name == 'push' && github.ref == 'refs/heads/main' }}`, tags `ghcr.io/${{ github.repository_owner }}/agentris-${{ matrix.name }}:sha-${{ github.sha }}` dan `:latest`, serta GHA cache (`type=gha,scope=${{ matrix.name }}`).
  - **Job `deploy`** (`needs: [client-build, docker-build]`, `if: (github.event_name == 'push' && github.ref == 'refs/heads/main') || github.event_name == 'workflow_dispatch'`):
    - `environment: production`
    - Trigger webhook deploy untuk `SERVER_DEPLOY_HOOK_URL`, `AI_SERVICE_DEPLOY_HOOK_URL`, dan `CLIENT_DEPLOY_HOOK_URL` jika secret terisi; cetak `::notice::` jika kosong.
    - Step **Post-Deploy Smoke Test**: jika `vars.PROD_SERVER_URL`, `vars.PROD_AI_URL`, atau `vars.PROD_CLIENT_URL` terisi, lakukan cek `curl -fsS` ke `/` (server & client) dan `/health` (AI service) dengan retry maks. 12× jeda 10 detik.

- [ ] **Step 2: Hapus `.github/workflows/api-contract.yml`**
  - Pastikan semua step penting dari `api-contract.yml` sudah tercakup identik di job `openapi-lint` dan `contract-test` pada `ci-cd.yml`.

- [ ] **Step 3: Validasi YAML workflow secara lokal**
  - Run: `apps/ai-service/.venv/Scripts/python -c "import yaml; d=yaml.safe_load(open('.github/workflows/ci-cd.yml', encoding='utf-8')); print(list(d['jobs'].keys()))"`
  - Expected: exit code `0` dan mencetak 11 job: `['openapi-lint', 'client-lint', 'server-lint', 'ai-lint', 'server-test', 'ai-test', 'contract-test', 'security-audit', 'client-build', 'docker-build', 'deploy']`.

- [ ] **Step 4: Commit (opsional saat eksekusi)**
  - `git add .github/workflows/ci-cd.yml`
  - `git rm .github/workflows/api-contract.yml`
  - `git commit -m "ci: add unified lint, test, security, docker build, and deploy pipeline"`

---

### Task 4: Dokumentasi CI/CD (`docs/CICD.md`) & Update Referensi

**Files:**
- Create: `docs/CICD.md`
- Modify: `docs/DEPLOY.md` (tambahkan tautan singkat ke `docs/CICD.md` untuk otomasi deploy via GitHub Actions)
- Modify: `TUGAS.md` (perbarui status checklist SUB11 & SUB12 yang sudah selesai diimplementasi)

- [ ] **Step 1: Tulis `docs/CICD.md`**
  Sertakan secara ringkas:
  - Diagram tahap pipeline (Lint → Test & Security → Build & GHCR → Deploy & Smoke Test).
  - Tabel **GitHub Secrets & Variables** yang dibutuhkan pada Environment `production`:
    - Secrets: `SERVER_DEPLOY_HOOK_URL`, `AI_SERVICE_DEPLOY_HOOK_URL`, `CLIENT_DEPLOY_HOOK_URL`.
    - Variables: `PROD_SERVER_URL`, `PROD_AI_URL`, `PROD_CLIENT_URL`.
    - Catatan bahwa push image ke GHCR otomatis memakai `GITHUB_TOKEN` bawaan.
  - Cara memverifikasi CI run nyata di GitHub Actions dan panduan rollback cepat (re-deploy tag `:sha-...` sebelumnya atau revert commit di `main`).

- [ ] **Step 2: Tambah tautan di `docs/DEPLOY.md` dan perbarui checklist `TUGAS.md`**
  - Tambahkan satu paragraf singkat di akhir `docs/DEPLOY.md` yang menautkan ke `docs/CICD.md`.
  - Perbarui item yang sudah terimplementasi pada bagian B.2 (SUB11) dan B.3 (Dockerfile di SUB12) di `TUGAS.md`.

- [ ] **Step 3: Verifikasi akhir seluruh suite lokal**
  - `cd apps/server; npm run lint; npm test` → 85 pass, 0 fail.
  - `cd apps/ai-service; .\.venv\Scripts\python -m unittest discover -s tests -t . -v` → 39 tests OK.
  - `cd apps/client; npm run lint; npm run build` → 0 error, `dist/index.html` terbentuk.
  - `git status --short` → pastikan hanya file dalam cakupan plan yang berubah.
