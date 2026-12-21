# Observability Stack (Overlay Ringan) — Agentris

Stack observability dijalankan sebagai overlay terpisah ([`docker-compose.observability.yml`](../docker-compose.observability.yml)) di atas [`docker-compose.yml`](../docker-compose.yml) sehingga **tidak membebani** stack dev utama maupun job CI `e2e-test`.

## Arsitektur 3 Pilar

```text
docker-compose.yml (agentris-net)            docker-compose.observability.yml
├─ gateway (JSON stdout) ──────────────────▶ promtail ──▶ loki (:3100) ──┐
├─ server:3000 (/metrics + OTLP + JSON log) ─┼─▶ prometheus (:9090) ─────┼─▶ grafana (:3001)
├─ sentiment-worker (OTLP) ──────────────────┤                           │   (auto-provisioned)
├─ ai-service:8000 (/metrics + OTLP) ────────┼─▶ jaeger (:4318 / :16686) ┘
└─ rabbitmq:15692 (rabbitmq_prometheus) ─────┘
```

- **Instrumentasi opt-in:** Tracing OpenTelemetry di `apps/server` (`node --import ./src/utils/tracing.js`), `sentiment-worker`, dan `apps/ai-service` (`app/tracing.py`) **hanya aktif** bila `OTEL_EXPORTER_OTLP_ENDPOINT` terisi. Tanpa env tersebut, unit test, CI, dan deploy produksi berjalan tanpa overhead exporter.
- **Keamanan `/metrics`:** Endpoint `/metrics` pada `server:3000` dan `ai-service:8000` hanya di-scrape Prometheus lewat jaringan internal `agentris-net` dan tidak diteruskan oleh Nginx Gateway ke publik.

## Cara Menjalankan

```powershell
# Nyalakan stack aplikasi + observability
docker compose -f docker-compose.yml -f docker-compose.observability.yml --env-file .env.docker.example up -d --build

# Hasilkan traffic uji lintas layanan
node scripts/verify-stack.mjs

# Hentikan dan bersihkan volume
docker compose -f docker-compose.yml -f docker-compose.observability.yml down -v
```

## Alamat UI & Datasource

| Layanan | URL Lokal | Keterangan |
| :--- | :--- | :--- |
| **Grafana** | `http://localhost:3001` | Anonymous Viewer aktif (`admin` / `admin`); dashboard **Agentris Overview** & 3 datasource auto-provisioned |
| **Prometheus** | `http://localhost:9090` | Scrape `server:3000/metrics`, `ai-service:8000/metrics`, dan `rabbitmq:15692/metrics/detailed?family=queue_coarse_metrics` tiap 15s |
| **Jaeger UI** | `http://localhost:16686` | Distributed tracing OTLP HTTP (`:4318`) untuk `agentris-server`, `agentris-sentiment-worker`, dan `agentris-ai-service` |
| **Loki API** | `http://localhost:3100` | Centralized logging seluruh container `agentris-*` via Promtail |

## Korelasi Request & Trace

Saat mode observability aktif (`LOG_FORMAT=json`), setiap baris log `server` memuat `requestId` (dari header `X-Request-Id` Nginx Gateway) sekaligus `traceId` (dari span OpenTelemetry aktif):

```json
{"time":"2026-12-21T01:42:16.678Z","level":"INFO","method":"POST","path":"/api/ulasan","status":201,"durationMs":68,"requestId":"c8c93edb3fb29b3c7eaea82258e77e6c","traceId":"2709b703387074e292b9972802ecf0cb"}
```

- Cari log per permintaan di **Grafana → Explore → Loki**: `{service="agentris-server"} |= "<requestId>"`.
- Salin `traceId` ke **Jaeger UI** untuk melihat rentang span lintas `agentris-server → agentris-sentiment-worker` (propagasi konteks AMQP RabbitMQ).

## Verifikasi Live (21 Desember 2026)

- `node scripts/verify-stack.mjs`: **7/7 PASS**.
- **Prometheus:** 3/3 target `up` (`agentris-server`, `agentris-ai-service`, `agentris-rabbitmq`); metrik `circuit_breaker_state` (`ai-sentiment=0`, `ai-chat=0`) dan 7 series `http_requests_total` terbaca.
- **Jaeger:** layanan `agentris-server`, `agentris-sentiment-worker`, dan `agentris-ai-service` terdaftar; trace `2709b703387074e292b9972802ecf0cb` menampilkan **6 span** melintasi `agentris-server → agentris-sentiment-worker`.
- **Loki:** seluruh **13 container** `agentris-*` terdeteksi di `/loki/api/v1/label/service/values`.
- **Grafana:** `database: ok`, dashboard `agentris-overview` (*Agentris Overview*) ter-provision otomatis.

## Evaluasi Metrik & Rekomendasi Optimasi

Menggabungkan hasil observasi di atas dengan data load/stress test pada [`LAPORAN_BAB3.md`](LAPORAN_BAB3.md):

1. **Kapasitas AI Service menjadi bottleneck utama pada beban tinggi:** pada profil `sentiment`, `ai-service` menjenuhkan ~1 core CPU (~188,9 RPS, p95 67,6 ms). Rekomendasi: naikkan jumlah worker/replika `ai-service` atau tambah replika `sentiment-worker` hanya bila throughput antrean `ulasan.sentiment.queue` mulai menumpuk di panel RabbitMQ Grafana.
2. **Event loop `server` mendekati 1 core pada puncak `stress` (200 VU):** p95 tetap rendah (20,3 ms), tetapi puncak CPU 91,8%. Rekomendasi: tambahkan paginasi pada `GET /ulasan` dan `GET /catatan` sebelum volume data tumbuh besar agar latency dan memori tetap terkendali.
3. **Resiliensi & DLQ:** pantau `circuit_breaker_state` (`1=half_open`, `2=open`) dan kedalaman `ulasan.sentiment.dlq` pada dashboard **Agentris Overview** untuk mendeteksi gangguan `ai-service` lebih awal tanpa mengganggu endpoint transaksi utama.
4. **Propagasi trace HTTP `sentiment-worker → ai-service`:** `fetch()` bawaan Node.js memakai `undici`; pada verifikasi live trace AMQP sudah menyambungkan `agentris-server → agentris-sentiment-worker` (6 span), sedangkan pemanggilan lanjutan dari worker ke `ai-service` via `fetch` tercatat terpisah di `agentris-ai-service`. Bila kelak dibutuhkan satu pohon span tunggal hingga FastAPI, tambahkan `@opentelemetry/instrumentation-undici`.
