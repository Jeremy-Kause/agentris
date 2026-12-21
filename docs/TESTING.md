# Struktur dan Peta Testing — Agentris

Repositori ini memakai konvensi **layer-first** (`unit/` dan `integration/` di dalam `test/` atau `tests/`), agar setiap lapisan mudah dipisahkan, dibaca, dan dijalankan di lokal maupun CI.

## 1. Konvensi Layer

| Layer | Cakupan | Ciri |
| :--- | :--- | :--- |
| `unit/` | Fungsi murni, schema validasi, builder, formatter, util, guardrail/routing, dan logika worker terisolasi | Tanpa HTTP server nyata maupun database; dependency eksternal diganti mock/stub |
| `integration/` | Alur antar-modul, controller dengan mock store/repository, HTTP client ke mock server, middleware Express HTTP, atau endpoint FastAPI `TestClient` | Menguji kontrak komunikasi, status code, header, error handling, dan perubahan state |
| `contract` | Kesesuaian response backend aktif terhadap spesifikasi OpenAPI (`docs/openapi/openapi.yaml`) | Dijalankan oleh `apps/server/scripts/verify-contract.mjs` di CI (`.github/workflows/api-contract.yml`) |
| `e2e` | Interaksi antar-layanan, keamanan, resiliensi, dan rate limit pada stack Docker penuh (`tests/e2e/` di root repo) | Lewat gateway `:8080`; butuh `docker compose` hidup |
| `load` | Throughput dan latency `server` & `ai-service` (`tests/load/k6.js`) | k6 di jaringan `agentris-net`, hasil ke `reports/` |

Aturan penempatan:
- Helper dan fixture lintas file ditaruh di `test/helpers/` (Node) atau `tests/fixtures.py` (Python), bukan di file tes individual.
- File tes `apps/server` wajib berakhiran `.test.js`; file tes `apps/ai-service` wajib berawalan `test_`.

---

## 2. Cara Menjalankan Tes

### Backend (`apps/server`)

```bash
cd apps/server
npm test                  # Semua tes (87 tes: unit + integration)
npm run test:unit         # Khusus unit test (52 tes)
npm run test:integration  # Khusus integration test (35 tes)
```

Tes kontrak OpenAPI (membutuhkan server dan database aktif; lihat `.github/workflows/api-contract.yml`):

```bash
cd apps/server
OPENAPI_BUNDLE=/path/to/agentris-openapi.json API_BASE_URL=http://localhost:3000/api node scripts/verify-contract.mjs
```

### AI Service (`apps/ai-service`)

Seluruh suite kompatibel dengan `unittest` (tanpa dependency dev) maupun `pytest`:

```bash
cd apps/ai-service
python -m unittest discover -s tests -t . -v              # Semua tes (39 tes)
python -m unittest discover -s tests/unit -t . -v         # Unit test (34 tes)
python -m unittest discover -s tests/integration -t . -v  # Integration test (5 tes)

# Alternatif bila requirements-dev.txt terpasang:
pytest -q
```

### End-to-end dan load (dari root repo)

```bash
# Stack selalu dimulai bersih; override memakai model di apps/ai-service/models
docker compose --env-file .env.docker.example -f docker-compose.yml -f docker-compose.test.yml down -v
docker compose --env-file .env.docker.example -f docker-compose.yml -f docker-compose.test.yml up -d --build
node --test --test-concurrency=1 tests/e2e/*.test.mjs   # 26 tes; wajib serial, ada tes yang mematikan ai-service

# Load test: PROFILE = smoke | load | stress | sentiment
docker run --rm --network agentris_agentris-net -v "${PWD}/tests/load:/scripts:ro" -v "${PWD}/reports:/reports" \
  -e PROFILE=smoke -e K6_WEB_DASHBOARD=true -e K6_WEB_DASHBOARD_EXPORT=/reports/smoke.html \
  grafana/k6:2.4.0 run /scripts/k6.js
```

Di Linux tambahkan `--user "$(id -u):$(id -g)"` pada `docker run` agar k6 bisa menulis ke `reports/`.

### Frontend (`apps/client`)

Test runner frontend (misalnya Vitest + React Testing Library) **belum dipasang**. Cetak biru penempatannya tersedia di [Bagian 5](#5-cetak-biru-pemetaan-appsclient).

---

## 3. Pemetaan `apps/server`

```text
apps/server/test/
├── helpers/
│   ├── httpMock.js
│   └── chatFixture.js
├── unit/
│   ├── services/{Users,Menus,Catatan,ChatBot,Ulasan}/
│   ├── middlewares/
│   ├── utils/
│   └── prisma/
└── integration/
    ├── services/{ChatBot,Ulasan}/
    └── middlewares/
```

| Domain / Service | `unit/` | `integration/` | Gap (belum ada tes) |
| :--- | :--- | :--- | :--- |
| `Authentication` | — | — | `authController`, `authHelpers`, `schema`, `authRepository` |
| `Catatan` | `catatanQuery.test.js`, `pengeluaranBuilder.test.js` | — | `penjualanBuilder`, `catatanFormatter`, controller, repository |
| `ChatBot` | `readTools.test.js`, `chatRoutes.test.js` | `aiChatClient.test.js`, `chatMessage.test.js`, `chatConfirmation.test.js` | `chatLogHelper`, `writeDraftBuilder`, `writeToolExecutor`, repository |
| `Dashboard` | — | — | `periodResolver`, `chartBuilder`, `summaryBuilder`, `schema`, controller |
| `Menus` | `menuFormatter.test.js`, `menuSchema.test.js` | — | `menuController`, `menuRepository` |
| `Ulasan` | `sentimentClient.test.js`, `sentimentPublisher.test.js`, `sentimentConsumer.test.js` | `ulasanController.test.js`, `sentimentClient.test.js` | `ulasanFormatter`, `schema`, repository |
| `Users` | `userSchema.test.js` | — | `userFormatter`, `userController`, `userRepository` |
| `middlewares/` | `internalAuth.test.js`, `error.test.js` | `requestLogger.test.js` | `auth`, `rateLimit`, `validate` |
| `utils/` | `circuitBreaker.test.js`, `rabbitmq.test.js` | — | `date`, `dateFormatter`, `currency`, `math`, `idGenerator`, `validation`, dll. |
| `prisma/` | `menuCsv.test.js` | — | `seed.js` |
| Contract (API) | — | — | Dicakup oleh `apps/server/scripts/verify-contract.mjs` |

Helper bersama:
- `test/helpers/httpMock.js`: `createRes`, `invokeHandler`
- `test/helpers/chatFixture.js`: `OWNER`, `STAFF`, `MENUS`, `EXPENSE_CALL`, `incomeCall`, `createMockAIServer`, `withTimeout`, `createStore`, `send`, `confirm`

---

## 4. Pemetaan `apps/ai-service`

```text
apps/ai-service/tests/
├── fixtures.py
├── unit/
│   ├── test_preprocessing.py
│   ├── test_tool_manifest.py
│   ├── test_llm_worker.py
│   ├── test_chat_orchestrator.py
│   ├── test_backend_client.py
│   └── test_download_models.py
└── integration/
    ├── test_api_key.py
    └── test_chat_endpoints.py
```

| Modul | File Tes | Layer | Gap (belum ada tes) |
| :--- | :--- | :--- | :--- |
| `app/preprocessing.py` | `tests/unit/test_preprocessing.py` | Unit | — |
| `app/tool_manifest.py` | `tests/unit/test_tool_manifest.py` | Unit | — |
| `app/llm_worker.py` | `tests/unit/test_llm_worker.py` | Unit | — |
| `app/chat_orchestrator.py` | `tests/unit/test_chat_orchestrator.py` | Unit | — |
| `app/backend_client.py` | `tests/unit/test_backend_client.py` | Unit | Retry/timeout HTTP client nyata |
| `scripts/download_models.py` | `tests/unit/test_download_models.py` | Unit | — |
| `app/main.py` (auth & API key) | `tests/integration/test_api_key.py` | Integration | — |
| `app/main.py` (`/chat` & `/extract`) | `tests/integration/test_chat_endpoints.py` | Integration | Endpoint `/classify`, `/sentiment`, `/v1/forecast` dengan payload valid |
| `app/sentiment_model.py`, `app/sentiment_preprocessing.py`, `app/forecast_model.py` | — | — | Belum memiliki suite unit test |

---

## 5. Cetak Biru Pemetaan `apps/client`

Saat test runner frontend ditambahkan nanti, gunakan struktur layer-first yang sama di `apps/client/test/`:

```text
apps/client/test/
├── helpers/                     # renderWithProviders, mock API handlers
├── unit/
│   ├── apis/                    # 8 modul: authApi, axiosClient, catatanApi, chatApi, dashboardApi, menuApi, ulasanApi, userApi
│   ├── components/              # Komponen bersama (auth/, common/, layout/, panduan/, ui/) & per fitur
│   ├── hooks/                   # 24 custom hooks (shared & per fitur)
│   └── utils/                   # 13 modul: authValidation, channels, constants, date, fieldA11y, formatRupiah, handleInputChange, panduan, periodFilter, reviews, transactionEvents, transactionStats, user
└── integration/
    ├── pages/                   # Halaman penuh dengan mock API (Login, Dashboard, Catatan, Riwayat, Ulasan, Menus, Akun)
    └── flows/                   # Alur lintas komponen (auth guard, chat draft & konfirmasi, undo delete)
```

Referensi inventaris lengkap untuk penentuan prioritas tes frontend:
- Komponen: [`apps/client/MAP_COMPONENT.md`](../apps/client/MAP_COMPONENT.md)
- Custom Hooks: [`apps/client/MAP_HOOKS.md`](../apps/client/MAP_HOOKS.md)
