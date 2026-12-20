# RabbitMQ Sentiment Broker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Memindahkan analisis sentimen ulasan (`POST /api/ulasan` → AI Service `POST /sentiment`) ke antrean asinkron RabbitMQ dengan *retry*, *Dead-Letter Queue* (DLQ), dan *graceful fallback* sinkron bila `RABBITMQ_URL` tidak diisi.

**Architecture:** Producer (`ulasanController.js`) menyimpan ulasan dengan `sentimen: null`, lalu mem-publish event `ulasan.sentiment.requested` (persisten) ke RabbitMQ exchange `agentris.events` dan langsung mengembalikan `201`. Consumer (`sentimentConsumer.js`) berjalan di proses terpisah maupun embedded di server saat `RABBITMQ_URL` aktif, membaca pesan dengan `prefetch(5)`, memanggil `analyzeSentiment()` (yang sudah dilengkapi Circuit Breaker + Bulkhead), meng-update kolom `sentimen`/`confidence` di PostgreSQL, dan mengirim pesan gagal ke retry queue (TTL 15s, maks. 3 percobaan) sebelum masuk ke DLQ.

**Tech Stack:** Node.js 22 (ESM), Express 5, Prisma 7 (PostgreSQL), `amqplib`, RabbitMQ 3.13 Management (Docker Compose), `node:test`.

## Global Constraints

- **Jangan merusak kontrak API `POST /api/ulasan`**: status tetap `201`, payload tetap `{ status, message, data: { saved } }`. `sentimen` dan `confidence` sudah bernilai nullable (`null`) di [schema.prisma](../../../apps/server/prisma/schema.prisma) dan OpenAPI.
- **Fallback wajib aman**: jika `RABBITMQ_URL` kosong (mis. di Render *free tier* tanpa broker atau CI tanpa RabbitMQ), `POST /api/ulasan` tetap berjalan sinkron seperti sebelumnya menggunakan `analyzeSentiment()`.
- **Kompatibel dengan Circuit Breaker**: consumer tetap memakai `analyzeSentiment()` di `apps/server/src/services/Ulasan/utils/sentimentClient.js` sehingga tidak menghantam AI Service yang sedang down.
- **Idempotensi & penghapusan aman**: jika ulasan sudah dihapus user (`P2025` / record tidak ditemukan) saat consumer memproses pesan, pesan tetap di-`ack` tanpa masuk DLQ.
- **Satu dependency baru saja**: `amqplib` di `apps/server/package.json`.

## Review Focus

- `POST /api/ulasan` gagal jika RabbitMQ mati saat `RABBITMQ_URL` terisi → harus fallback aman (`sentimen: null` tetap tersimpan, error tercatat di log, tidak mengembalikan `500`).
- Retry tanpa batas (*poison message* loop) → batasi `x-retry-count` / `x-death` maksimal 3 percobaan, lalu route ke DLQ `ulasan.sentiment.dlq`.
- Pesan hilang saat server restart → queue & exchange `durable: true`, pesan `persistent: true`, gunakan manual `ack`/`nack`.
- Ulasan dihapus sebelum consumer selesai memproses → update hanya `where: { idUlasan }`, abaikan `not found` dan tetap `ack`.
- Kontrak OpenAPI `apps/server/src/services/Ulasan/docs/openapi.yaml` → perbarui deskripsi `POST /ulasan` agar mencerminkan pemrosesan asinkron via RabbitMQ.

## Arsitektur Antrean RabbitMQ

```text
POST /api/ulasan
   │  1) createManyUlasan (sentimen: null, confidence: null)
   │  2) publish persistent message -> return 201 instan
   ▼
[Exchange: agentris.events (direct, durable)]
   │  routing key: ulasan.sentiment.requested
   ▼
[Queue: ulasan.sentiment.queue (durable)]
   │  DLX -> agentris.dlx (key: ulasan.sentiment.dlq)
   ▼
[sentimentConsumer (prefetch: 5)]
   │  panggil analyzeSentiment() (Circuit Breaker + Bulkhead)
   ├─ Sukses -> updateMany/update ulasan (sentimen, confidence) -> ACK
   ├─ AI gagal & retryCount < 3 -> publish ke ulasan.sentiment.retry (TTL 15s -> dead-letter kembali ke ulasan.sentiment.queue) -> ACK
   └─ AI gagal & retryCount >= 3 -> NACK(requeue=false) -> [Queue: ulasan.sentiment.dlq (durable)]
```

Format payload pesan:
```json
{
  "event": "ulasan.sentiment.requested",
  "version": 1,
  "reviews": [
    { "idUlasan": "REV-7K3P9X2A", "isiUlasan": "Kuah sotonya segar." }
  ],
  "requestedAt": "2026-12-20T16:40:00.000Z"
}
```

---

### Task 1: Docker Compose & Konfigurasi Environment RabbitMQ

**Files:**
- Create: `docker-compose.rabbitmq.yml`
- Modify: `apps/server/.env.example`
- Modify: `apps/server/package.json`

- [ ] **Step 1: Pasang `amqplib` di `apps/server`**
  Run: `cd apps/server; npm install amqplib`
  Expected: `amqplib` masuk ke `dependencies` di `package.json` dan `package-lock.json`.

- [ ] **Step 2: Buat `docker-compose.rabbitmq.yml` di root repo**
  Isi service `rabbitmq` memakai image `rabbitmq:3.13-management-alpine`, expose port `5672` (AMQP) dan `15672` (Management UI), volume persisten `rabbitmq_data`, dan default credentials lewat env (`guest`/`guest` untuk lokal dev saja).

- [ ] **Step 3: Tambahkan `RABBITMQ_URL` dan `RABBITMQ_PREFETCH` di `apps/server/.env.example`**
  Dokumentasikan bahwa jika `RABBITMQ_URL` dikosongkan, backend otomatis fallback ke mode sinkron.
  Contoh lokal: `# RABBITMQ_URL=amqp://guest:guest@localhost:5672`

- [ ] **Step 4: Commit**
  `git commit -m "chore(server): add amqplib dependency and local rabbitmq compose"`

---

### Task 2: Modul Koneksi & Topologi RabbitMQ (`apps/server/src/utils/rabbitmq.js`)

**Files:**
- Create: `apps/server/src/utils/rabbitmq.js`
- Test: `apps/server/test/rabbitmq.test.js`

**Interfaces:**
- Produces:
  - `EXCHANGES = { EVENTS: 'agentris.events', DLX: 'agentris.dlx' }`
  - `QUEUES = { SENTIMENT: 'ulasan.sentiment.queue', SENTIMENT_RETRY: 'ulasan.sentiment.retry', SENTIMENT_DLQ: 'ulasan.sentiment.dlq' }`
  - `ROUTING_KEYS = { SENTIMENT_REQUESTED: 'ulasan.sentiment.requested', SENTIMENT_RETRY: 'ulasan.sentiment.retry', SENTIMENT_DLQ: 'ulasan.sentiment.dlq' }`
  - `isRabbitMQEnabled() -> boolean`
  - `getRabbitChannel() -> Promise<Channel | null>` (lazy connect, auto-assert topologi exchange/queue/retry/DLQ, reset referensi saat event `close`/`error`)
  - `publishEvent(exchange, routingKey, payload, options?) -> Promise<boolean>` (`persistent: true`, `contentType: 'application/json'`)
  - `closeRabbitMQ() -> Promise<void>`

- [ ] **Step 1: Write unit test (`apps/server/test/rabbitmq.test.js`)**
  Uji dengan mock `amqplib` / dependency injection:
  - `isRabbitMQEnabled()` mengembalikan `false` saat `RABBITMQ_URL` kosong.
  - `assertTopology(channel)` mendeklarasikan 2 exchange (`direct`, durable) dan 3 queue (`queue`, `retry` dengan `x-message-ttl: 15000` + DLX kembali ke `queue`, `dlq`) serta binding yang tepat.
  - `publishEvent` mengirim buffer JSON dengan `{ persistent: true }`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `cd apps/server; node --test test/rabbitmq.test.js`
  Expected: FAIL (modul belum ada).

- [ ] **Step 3: Implement `apps/server/src/utils/rabbitmq.js`**

- [ ] **Step 4: Run test to verify it passes**
  Run: `cd apps/server; node --test test/rabbitmq.test.js`
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git commit -m "feat(server): add rabbitmq connection and topology helper"`

---

### Task 3: Repository Update & Producer di Modul Ulasan

**Files:**
- Modify: `apps/server/src/services/Ulasan/repositories/ulasanRepository.js`
- Create: `apps/server/src/services/Ulasan/utils/sentimentPublisher.js`
- Modify: `apps/server/src/services/Ulasan/controller/ulasanController.js`
- Test: `apps/server/test/ulasanQueue.test.js`

**Interfaces:**
- Produces in `ulasanRepository.js`:
  - `updateUlasanSentiment(idUlasan, { sentimen, confidence })` — update aman jika record masih ada (tangani `P2025` / tidak ada dengan mengembalikan `null`).
- Produces in `sentimentPublisher.js`:
  - `publishSentimentJob(reviews, { publishEvent } = {}) -> Promise<boolean>` — mem-publish `{ event: 'ulasan.sentiment.requested', version: 1, reviews: [{ idUlasan, isiUlasan }], requestedAt }`.

- [ ] **Step 1: Write unit test untuk producer & controller**
  - Saat broker aktif (`isRabbitMQEnabled() === true` & publish sukses): `addUlasan` menyimpan ulasan dengan `sentimen: null`, memanggil `publishSentimentJob`, **tidak** memanggil `analyzeSentiment` sinkron, dan mengembalikan `201`.
  - Saat broker nonaktif (`isRabbitMQEnabled() === false`): `addUlasan` tetap memanggil `analyzeSentiment` sinkron lalu menyimpan hasil (backward compatible).
  - Saat broker gagal publish (RabbitMQ down): `addUlasan` tetap `201` dengan `sentimen: null` dan mencatat warning log.

- [ ] **Step 2: Run test to verify it fails**
  Run: `cd apps/server; node --test test/ulasanQueue.test.js`

- [ ] **Step 3: Implement `updateUlasanSentiment`, `sentimentPublisher.js`, dan ubah `addUlasan` di `ulasanController.js`**
  Gunakan dependency injection opsional (`createUlasanHandlers(deps)`) agar mudah dites tanpa koneksi DB/broker nyata (selaras dengan pola `ChatBot` controller).

- [ ] **Step 4: Run test to verify it passes**
  Run: `cd apps/server; node --test test/ulasanQueue.test.js`

- [ ] **Step 5: Commit**
  `git commit -m "feat(ulasan): publish sentiment analysis jobs to rabbitmq with sync fallback"`

---

### Task 4: Sentiment Consumer Worker (`retry` + `DLQ` + Graceful Shutdown)

**Files:**
- Create: `apps/server/src/services/Ulasan/workers/sentimentConsumer.js`
- Modify: `apps/server/src/index.js` (jalankan consumer saat `RABBITMQ_URL` aktif + tutup koneksi saat `SIGINT`/`SIGTERM`)
- Modify: `apps/server/package.json` (tambahkan script `"worker:sentiment": "node src/services/Ulasan/workers/sentimentConsumer.js"` untuk mode proses terpisah bila dibutuhkan)
- Test: `apps/server/test/ulasanQueue.test.js`

**Interfaces:**
- Produces in `sentimentConsumer.js`:
  - `processSentimentMessage(msg, channel, deps)` — logika murni pemrosesan 1 pesan (mudah dites unit):
    - Parse JSON tidak valid → `channel.nack(msg, false, false)` (langsung DLQ).
    - Panggil `analyzeSentiment(reviews)`.
    - Jika `sentiments.size > 0`: update tiap ulasan via `updateUlasanSentiment`, lalu `channel.ack(msg)`.
    - Jika hasil kosong (AI down / Circuit Open / timeout):
      - Baca `retryCount = Number(msg.properties.headers?.['x-retry-count'] ?? 0)`.
      - Jika `retryCount < MAX_RETRIES` (`3`): publish ulang ke `QUEUES.SENTIMENT_RETRY` dengan header `x-retry-count: retryCount + 1`, lalu `channel.ack(msg)`.
      - Jika `retryCount >= MAX_RETRIES`: `channel.nack(msg, false, false)` (masuk ke `ulasan.sentiment.dlq`).
  - `startSentimentConsumer()` — attach `channel.consume(QUEUES.SENTIMENT, ...)` dengan `prefetch(Number(process.env.RABBITMQ_PREFETCH) || 5)`.

- [ ] **Step 1: Add consumer unit tests ke `apps/server/test/ulasanQueue.test.js`**
  - Sukses → DB ter-update & `ack` dipanggil.
  - JSON rusak → `nack(false, false)` langsung ke DLQ.
  - AI gagal & `x-retry-count = 0` → publish ke retry queue dengan `x-retry-count: 1` & `ack` pesan lama.
  - AI gagal & `x-retry-count = 3` → `nack(false, false)` masuk DLQ.
  - Ulasan sudah dihapus saat di-update → tetap `ack` tanpa retry/DLQ.

- [ ] **Step 2: Run test to verify it fails**
  Run: `cd apps/server; node --test test/ulasanQueue.test.js`

- [ ] **Step 3: Implement `sentimentConsumer.js`, kaitkan di `apps/server/src/index.js`, dan tambah script `worker:sentiment`**
  Catatan: jika dijalankan langsung via `node src/services/Ulasan/workers/sentimentConsumer.js`, consumer langsung start dan menangani `SIGINT`/`SIGTERM`.

- [ ] **Step 4: Run full server test suite**
  Run: `cd apps/server; npm test`
  Expected: semua test PASS (0 fail).

- [ ] **Step 5: Commit**
  `git commit -m "feat(ulasan): add rabbitmq sentiment consumer with retry and dlq"`

---

### Task 5: Update Dokumentasi Kontrak & Verifikasi End-to-End Lokal

**Files:**
- Modify: `apps/server/src/services/Ulasan/docs/openapi.yaml`
- Modify: `apps/server/src/services/Ulasan/docs/README.md`

- [ ] **Step 1: Perbarui deskripsi `POST /ulasan`**
  Jelaskan alur asinkron via RabbitMQ (saat `RABBITMQ_URL` aktif: balas `201` dengan `sentimen: null`, lalu consumer memperbarui sentimen secara otomatis dengan retry 3x & DLQ) dan fallback sinkron bila `RABBITMQ_URL` kosong.

- [ ] **Step 2: Lint OpenAPI & jalankan `npm test`**
  Run:
  - `npx --yes @redocly/cli lint docs/openapi/openapi.yaml --skip-rule no-server-example.com --skip-rule operation-4xx-response --skip-rule info-license`
  - `cd apps/server; npm test`

- [ ] **Step 3: Uji end-to-end dengan Docker RabbitMQ (opsional jika Docker aktif)**
  1. `docker compose -f docker-compose.rabbitmq.yml up -d`
  2. Set `RABBITMQ_URL=amqp://guest:guest@localhost:5672` di `apps/server/.env`
  3. Jalankan `npm run dev` di `apps/server`
  4. Kirim `POST /api/ulasan` → cek respons `201` cepat (<100 ms) dan lihat queue `ulasan.sentiment.queue` di Management UI (`http://localhost:15672`).
  5. Matikan AI Service sementara → pastikan pesan masuk `ulasan.sentiment.retry` lalu setelah 3x ke `ulasan.sentiment.dlq`.
  6. Nyalakan AI Service → re-publish / kirim ulasan baru → pastikan kolom `sentimen` & `confidence` terisi di DB.

- [ ] **Step 4: Commit**
  `git commit -m "docs(ulasan): document async rabbitmq sentiment flow"`

---

## Keputusan yang Perlu Dikonfirmasi
- Mode deployment consumer: **embedded** di `apps/server/src/index.js` (hemat 1 service di lokal/demo) + tetap bisa dijalankan terpisah via `npm run worker:sentiment`.
- Broker untuk demo/produksi: Docker Compose lokal (`rabbitmq:3.13-management-alpine`) untuk demo tugas, atau cloud gratis **CloudAMQP (Little Lemur)** bila ingin online bersama Render.
