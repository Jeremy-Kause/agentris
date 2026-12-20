# Agentris AI Service

## Daftar isi

- [1. Gambaran proyek](#1-gambaran-proyek)
- [2. Arsitektur sistem](#2-arsitektur-sistem)
- [3. Technology stack dan referensi](#3-technology-stack-dan-referensi)
- [4. Instalasi dan cara menjalankan](#4-instalasi-dan-cara-menjalankan)
- [5. Dataset dan preprocessing](#5-dataset-dan-preprocessing)
- [6. Klasifikasi intent](#6-klasifikasi-intent)
- [7. Analisis sentimen](#7-analisis-sentimen)
- [8. Forecast penjualan](#8-forecast-penjualan)
- [9. Generative AI Worker](#9-generative-ai-worker)
- [10. Dokumentasi API](#10-dokumentasi-api)
- [11. Testing dan reproducibility](#11-testing-dan-reproducibility)
- [12. Deployment dan integrasi](#12-deployment-dan-integrasi)
- [13. Pemetaan Main Quest Asah](#13-pemetaan-main-quest-asah)
- [14. Keterbatasan dan tindak lanjut](#14-keterbatasan-dan-tindak-lanjut)

## 1. Gambaran proyek

### Masalah yang diselesaikan model

Sebelum memakai Agentris, Pak Tommy mencatat penjualan Soto Batok & Penyetan Pak Tris secara manual di Excel saat sempat. Ketika warung sibuk, sebagian transaksi terlewat dan rekap usaha menjadi kurang lengkap. Model intent mengelompokkan pesan Pak Tommy ke dalam empat kategori, yaitu `pemasukan`, `pengeluaran`, `rekap`, dan `di_luar_konteks`. Model sentimen mengelompokkan ulasan pelanggan menjadi `positif` atau `negatif`.

AI Service merupakan bagian dari Agentris untuk membantu Pak Tommy mencatat transaksi dan memperoleh rekap tanpa menghitung catatan Excel secara manual. Tim Data Science menyiapkan dataset pesan berlabel dan data pendukung; tim Gen AI menggunakan data tersebut untuk membangun model sesuai karakteristik bahasa dan kebutuhan warung. Dataset intent terdiri dari 840 pesan sintetis, sehingga model berbasis TF-IDF dan Logistic Regression digunakan untuk klasifikasi teks yang ringan di CPU. Model sentimen membantu membaca opini pelanggan, sedangkan forecast merupakan pengembangan tambahan di luar cakupan Project Plan awal dan menggunakan data sintetis.

### Model yang dipakai FastAPI

| Endpoint | Model yang diuji di API lokal | File di folder `models/` |
| :--- | :--- | :--- |
| `POST /classify` | Intent v5, TF-IDF kata dan karakter, augmentasi, `sublinear_tf=True`, Logistic Regression `C=10`. Ambang konfirmasi 0,66. | `intent_model.joblib` dan [intent_config.json](models/intent_config.json) dari proses training yang sama |
| `POST /sentiment` | Sentimen V6 gabungan, ambang positif 0,51940 (dibulatkan). | `sentiment_model.joblib` |
| `GET /v1/forecast` | Forecast penjualan harian per menu, Random Forest Regressor (MAE), Test MAE `0,8758` porsi vs Baseline MA-7 `0,9876` (`-11,3%`). | `forecast_model.joblib` |

Ketiga file Joblib tersedia di [GitHub Release ai-models-v1](https://github.com/alventendrawan123/agentris/releases/tag/ai-models-v1). Konfigurasi ambang intent sudah disertakan di Git. Dari `apps/ai-service`, jalankan `python scripts/download_models.py` dengan Python 3.13. Skrip memeriksa SHA-256 setiap file terhadap nilai yang tersimpan di kode. Jika unduhan gagal atau checksum berbeda, skrip berhenti sebelum mengganti model yang terpasang. [Skrip dan checksum](scripts/download_models.py)

## 2. Arsitektur sistem

Alur yang dirancang bersama tim Full-Stack:

```mermaid
flowchart TD
    A[Pengguna / React + Vite] --> B[Express Backend]
    B -->|POST /chat + X-API-Key| C[FastAPI AI Service]
    C --> D[Intent Classifier & ML Guardrail]
    D -->|di_luar_konteks confidence tinggi| G[Balasan pembatasan konteks]
    D -->|Proses chat| M[Dynamic Tool Manifest Cache TTL 60s]
    M -->|GET /api/chat/tools + X-API-Key| B
    M --> E[Gemini Agentic Read-Tool Loop - max 4 putaran]
    E -->|READ tool: get_menus / get_transactions / get_sentiment_summary| R[POST /api/chat/tools/execute + X-API-Key]
    R --> B
    B --> J[(PostgreSQL)]
    E -->|Balasan teks / hasil rekap| G2[Respons reply]
    E -->|WRITE tool: create_penjualan / create_pengeluaran| H[Respons tool_call tervalidasi]
    H --> I[Draft pending di chat_logs & konfirmasi pengguna]
    I -->|Disetujui| J
```

Project Plan menempatkan model intent sebagai pengarah pesan pencatatan dan rekap. Pada implementasi aktif, Express mengirim pesan ke `POST /chat`. FastAPI mengklasifikasikan intent, menyaring pesan di luar konteks, dan memeriksa ketersediaan tool rekap. Untuk pesan yang lolos, Gemini memilih tool dari manifest sesuai peran pengguna. Backend menyediakan skema tool, menghitung nominal, dan menyimpan transaksi setelah pengguna menyetujui draf. [Orkestrator chat](app/chat_orchestrator.py) · [Kontrak konfirmasi](../server/src/services/ChatBot/docs/README.md#post-apichatconfirm)

### Struktur folder

| Folder / File | Isi & tanggung jawab |
| :--- | :--- |
| `app/main.py` | Entrypoint FastAPI, lifespan loader model, middleware `X-API-Key`, handler error, dan 5 endpoint API |
| `app/schemas.py` | Skema request/response Pydantic untuk seluruh endpoint |
| `app/chat_orchestrator.py` | ML guardrail (`di_luar_konteks` dan ketersediaan tool `rekap`) serta orkestrasi chat |
| `app/tool_manifest.py` | Loader & cache manifest tool dari backend (TTL 60 detik), filter role, normalisasi, dan validasi JSON Schema |
| `app/llm_worker.py` | Klien Gemini, unified system prompt, penggabungan write call kompatibel, dan Agentic Read-Tool Loop |
| `app/backend_client.py` | HTTP client internal (`X-API-Key`) ke `GET /api/chat/tools` dan `POST /api/chat/tools/execute` |
| `app/preprocessing.py` | Normalisasi teks untuk klasifikasi intent |
| `app/sentiment_model.py` | Wrapper & estimator model analisis sentimen |
| `app/sentiment_preprocessing.py` | Preprocessing dan penandaan negasi untuk ulasan sentimen |
| `app/forecast_model.py` | Fitur kalender/lag dan wrapper model forecast penjualan harian |
| `docs/` | Dokumentasi teknis AI Worker ([AI_WORKER.md](docs/AI_WORKER.md)) dan arsip laporan uji rekap ([RECAP_TEST_REPORT.md](docs/RECAP_TEST_REPORT.md)) |
| `scripts/` | Skrip unduh & verifikasi SHA-256 artefak model ([download_models.py](scripts/download_models.py)) |
| `tests/` | Pengujian `unittest` (`test_agent_chat.py`, `test_api_key.py`, `test_download_models.py`) dan `pytest` (`test_preprocessing.py`) |
| `training/` | Skrip pelatihan intent, sentimen, forecast, serta skrip evaluasi perbandingan |
| `reports/` | Laporan JSON evaluasi model dan perbandingan eksperimen |
| `models/` | Joblib aktif dan `intent_config.json` |
| `models/archive/` | Joblib model sebelumnya untuk pembanding dan cadangan |

## 3. Technology stack dan referensi

| Teknologi | Sumber | Kegunaan |
| :--- | :--- | :--- |
| Python 3.13.2 | [Python](https://www.python.org/) | Runtime untuk training dan serving |
| scikit-learn, pandas, NumPy, joblib | [scikit-learn](https://scikit-learn.org/) · [pandas](https://pandas.pydata.org/) · [NumPy](https://numpy.org/) · [joblib](https://joblib.readthedocs.io/) | Melatih dan mengevaluasi model, membaca CSV, serta menyimpan pipeline |
| threadpoolctl | [Paket threadpoolctl](https://pypi.org/project/threadpoolctl/) | Membatasi thread saat membandingkan latensi classifier |
| FastAPI, Pydantic, Uvicorn | [FastAPI](https://fastapi.tiangolo.com/) · [Pydantic](https://pypi.org/project/pydantic/) · [Uvicorn](https://www.uvicorn.org/) | Endpoint REST, validasi request/response, dan server ASGI |
| Gemini API dan SDK Python `google-genai` | [Gemini API](https://ai.google.dev/gemini-api/docs) · [Google Gen AI SDK](https://pypi.org/project/google-genai/) | Memilih tool, menyusun draf, dan menyampaikan hasil rekap |
| python-dotenv | [Paket python-dotenv](https://pypi.org/project/python-dotenv/) | Memuat konfigurasi lokal dari `.env` |
| pytest, unittest, TestClient | [pytest](https://docs.pytest.org/) · [unittest](https://docs.python.org/3/library/unittest.html) · [FastAPI TestClient](https://fastapi.tiangolo.com/tutorial/testing/) | Menguji preprocessing, model melalui HTTP lokal dalam proses, dan orkestrasi chat |
| Render | [Render](https://render.com/docs) | Hosting AI Service |

Versi paket yang dipasang tercantum di [requirements.txt](requirements.txt) dan [requirements-dev.txt](requirements-dev.txt). Asal CSV intent, sentimen, dan forecast tercantum di [sumber dataset](#sumber-dataset).

<details>
<summary>Sumber paket pendukung lain yang tercantum di requirements.txt</summary>

- Server dan protokol HTTP: [anyio](https://pypi.org/project/anyio/), [click](https://pypi.org/project/click/), [h11](https://pypi.org/project/h11/), [httptools](https://pypi.org/project/httptools/), [idna](https://pypi.org/project/idna/), [Starlette](https://pypi.org/project/starlette/), [watchfiles](https://pypi.org/project/watchfiles/), [websockets](https://pypi.org/project/websockets/).
- Tipe dan validasi: [annotated-doc](https://pypi.org/project/annotated-doc/), [annotated-types](https://pypi.org/project/annotated-types/), [pydantic-core](https://pypi.org/project/pydantic-core/), [typing-inspection](https://pypi.org/project/typing-inspection/), [typing-extensions](https://pypi.org/project/typing-extensions/).
- Data, tanggal, dan konfigurasi: [cloudpickle](https://pypi.org/project/cloudpickle/), [narwhals](https://pypi.org/project/narwhals/), [SciPy](https://pypi.org/project/scipy/), [python-dateutil](https://pypi.org/project/python-dateutil/), [tzdata](https://pypi.org/project/tzdata/), [PyYAML](https://pypi.org/project/PyYAML/), [opentelemetry-api](https://pypi.org/project/opentelemetry-api/).

</details>

## 4. Instalasi dan cara menjalankan

### Mulai cepat di Windows

Jalankan langkah berikut dari root repo di PowerShell. Panduan ini memakai Python 3.13.2.

1. **Siapkan lingkungan Python.** Masuk ke folder `ai-service`.

   ```powershell
   cd apps\ai-service
   ```

   Jika folder `venv` belum ada, buat dengan `python -m venv venv`. Lalu pasang dependensi.

   ```powershell
   .\venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

   Untuk mengaktifkan `venv` di PowerShell, jalankan `.\venv\Scripts\Activate.ps1`. Jika memakai Command Prompt (CMD), jalankan perintah berikut dari folder `apps\ai-service`.

   ```cmd
   venv\Scripts\activate.bat
   ```

2. **Unduh model dan isi konfigurasi.**

   ```powershell
   .\venv\Scripts\python.exe scripts\download_models.py
   if (!(Test-Path .env)) { Copy-Item .env.example .env }
   ```

   Isi `AI_INTERNAL_API_KEY` dengan satu secret acak yang sama di `apps/ai-service/.env` dan `apps/server/.env`. Untuk membuat key lokal baru, jalankan `python -c "import secrets; print(secrets.token_hex(32))"` di terminal pribadi. Untuk chat transaksi, isi juga `GEMINI_API_KEY` dan `BACKEND_API_URL` di ai-service.

3. **Jalankan FastAPI.** Dari `apps/ai-service`, jalankan perintah berikut.

   ```powershell
   .\venv\Scripts\python.exe -m uvicorn app.main:app
   ```

   Jika `venv` sudah aktif, kamu juga bisa menjalankan `python -m uvicorn app.main:app`. API memuat model dan ambang konfirmasi saat mulai. Mulai ulang API setelah mengganti file model atau konfigurasi.

4. **Coba model.** Impor [koleksi Postman](../../postman/Agentris%20API.postman_collection.json) dan [environment Agentris](../../postman/Agentris%20API.postman_environment.json). Pilih environment tersebut, isi `aiServiceUrl` dengan `http://127.0.0.1:8000` dan `internalApiKey` dengan nilai lokal `AI_INTERNAL_API_KEY`. Di folder **AI Service (Internal)**, jalankan **Health Check**, lalu **Classify Intent - Pemasukan**. Untuk membaca kontrak OpenAPI, kirim `GET {{aiServiceUrl}}/openapi.json` dari Postman dengan header `X-API-Key: {{internalApiKey}}`. Middleware juga memeriksa header saat membuka `/docs`. Hanya `GET /health` yang terbuka tanpa key.

## 5. Dataset dan preprocessing

### Sumber dataset

| Item | Sumber | Catatan |
| :--- | :--- | :--- |
| Dataset intent | [CSV dan panduan label](../../data-science/datasets/intent/README.md) | 840 pesan sintetis berdasarkan alur penggunaan Agentris |
| Ulasan publik SmSA (IndoNLU) | [Sumber dan atribusi](../../data-science/datasets/sentiment/README.md) | V6 memakai 92 teks untuk training, 58 untuk validasi, dan 56 untuk uji publik |
| Ulasan dan skenario sintetis | [Pembagian CSV](../../data-science/datasets/sentiment/SPLIT.md) · [Augmentasi saat training](training/sentiment_augment.py) | 800 contoh latih dalam CSV, 24 contoh latih tambahan, dan 40 skenario uji terpisah |
| Ulasan pelanggan Pak Tris | [Dataset sentimen](../../data-science/datasets/sentiment/README.md) | 43 ulasan Google Maps dan 7 GoFood, khusus untuk uji eksternal. CSV memakai ID ulasan tanpa kolom nama akun. |
| Dataset forecast sintetis | [README Data Science](../../data-science/README.md#model-forecast-penjualan-harian-per-menu-36) | Data penjualan sintetis hingga 2026-10-31 |

### Distribusi kelas dan penanganannya

| Label | Latih | Validasi | Uji | Total |
| :--- | ---: | ---: | ---: | ---: |
| `pemasukan` | 144 | 20 | 32 | 196 |
| `pengeluaran` | 144 | 20 | 32 | 196 |
| `rekap` | 144 | 20 | 32 | 196 |
| `di_luar_konteks` | 176 | 28 | 48 | 252 |
| **Total** | **608** | **88** | **144** | **840** |

Porsi `di_luar_konteks` lebih besar untuk mencakup pesan yang menyerupai transaksi warung. Training intent mempertahankan distribusi ini dan memakai Logistic Regression dengan bobot kelas bawaan. Tim menilai dampaknya melalui F1 per kelas dan Macro F1 agar setiap kelas berkontribusi sama pada skor ringkasan. [Pipeline training](training/train_intent.py)

[Catatan pembagian data](../../data-science/datasets/intent/SPLIT.md).

### Normalisasi teks

Normalisasi dasar mengubah teks ke huruf kecil, mengganti angka seperti `20rb` dan `17.000` dengan token `nominal`, lalu merapikan simbol dan spasi. Varian v2 juga mengenali nominal yang ditulis dengan huruf, seperti `tujuh puluh dua ribu`. V3 mengenali pola tanggal, waktu, dan singkatan. V4 menambahkan token untuk istilah organisasi, topik matematika, dan nominal yang belum disebut. Pipeline TF-IDF memuat fungsi normalisasi yang sama saat pelatihan dan prediksi, sehingga API menerima teks mentah. [Kode preprocessing](app/preprocessing.py).

Kedua model pada eksperimen di bawah memakai `clean()` di dalam pipeline TF-IDF saat fit dan prediksi. Contohnya, `"Loro sotto Rp25.000 🍲"` menjadi `"2 soto nominal"`. Tes mencakup input kosong, emoji, angka Indonesia dan Jawa, slang, tanggal, waktu, serta konteks uang masuk dan keluar. Model pada rilis `ai-models-v1` memakai `normalize_text_v5()` sesuai kosakata saat dilatih. [Tes preprocessing](tests/test_preprocessing.py)

Jalankan tes dari `apps/ai-service` dengan virtual environment aktif.

```shell
python -m pip install -r requirements-dev.txt
pytest -q
```

### Pelatihan dan evaluasi model

Ringkasan perbandingan dan evaluasi lengkap tersedia pada bagian [6. Klasifikasi intent](#6-klasifikasi-intent), [7. Analisis sentimen](#7-analisis-sentimen), [8. Forecast penjualan](#8-forecast-penjualan), dan [9. Generative AI Worker](#9-generative-ai-worker).

## 6. Klasifikasi intent

### Ringkasan pemilihan model intent aktif

Perbandingan baseline TF-IDF unigram dan unigram–bigram menggunakan Logistic Regression dan Macro F1 pada set uji yang sama (lihat tabel perbandingan hingga v4). Skor uji sebelum latih ulang masing-masing 0,877 dan 0,869. Eksperimen lanjutan menambahkan normalisasi, fitur karakter, augmentasi dan tuning. Logistic Regression dipertahankan karena menyediakan `predict_proba` untuk mekanisme konfirmasi; pada eksperimen LR vs LinearSVC, LR juga memperoleh Macro F1 validasi lebih tinggi (0,942 vs 0,929), meskipun LinearSVC unggul pada set uji (0,979 vs 0,957). Angka eksperimen tersebut tidak sama dengan evaluasi artefak produksi.

Artefak intent v5 aktif mencapai Macro F1 0,971 dan akurasi 97,2% (140/144) melalui API lokal, dengan ambang konfirmasi 0,66. Eksperimen aturan v5 juga menunjukkan penurunan kesalahan arah uang dari tiga menjadi dua pada validasi dibanding v4. Set uji sintetis telah digunakan dalam iterasi sebelumnya, sehingga skor tersebut bukan bukti generalisasi pada pesan pengguna baru.

### Eksperimen arah uang v5

V5 memakai hasil normalisasi v4 dan menambahkan `ctx_uang_masuk` atau `ctx_uang_keluar` jika pola dalam klausa menunjukkan satu arah dari sudut pandang warung. Misalnya, dana yang dikembalikan pemasok ke kas warung mendapat penanda masuk. Kalimat seperti «Pembayarannya sudah lunas» tetap memakai hasil normalisasi v4.

Jalankan perbandingan dari `apps/ai-service`.

```powershell
.\venv\Scripts\python.exe training\train_intent.py --compare-v5
```

Kedua varian memakai `C=10`, `sublinear_tf=False`, augmentasi yang sama, dan pembagian *grouped CV* yang sama. Laporan terminal memuat Macro F1 dan jumlah prediksi `pemasukan` dan `pengeluaran` yang tertukar. Tambahkan `--verbose` untuk metrik per kelas dan contoh salah prediksi. Mode ini memakai data latih dan validasi serta hanya mencetak hasil.

| Varian | Macro F1 grouped CV | Macro F1 validasi | Arah uang tertukar (validasi) | F1 di luar konteks (validasi) |
| :--- | ---: | ---: | ---: | ---: |
| v4 | 0,885 | 0,929 | 3 | 0,947 |
| v5 | 0,889 | 0,931 | 2 | 0,931 |

Pada 88 pesan validasi, Macro F1 v5 naik dari 0,929 ke 0,931 dan kesalahan arah uang turun dari tiga menjadi dua. Satu pesan pengeluaran lain terbaca sebagai `di_luar_konteks`, sehingga kedua varian memperoleh akurasi yang sama, 93,2% (82 dari 88 pesan). Data validasi ini juga dipakai untuk meninjau aturan v5.

**Hasil intent v5 yang dipakai API lokal.** Artefak aktif memakai normalisasi v5, n-gram karakter, augmentasi, `sublinear_tf=True`, `C=10`, dan ambang konfirmasi **0,66**. Pada 144 pesan di `intent_test.csv`, endpoint `/classify` memberi **140 prediksi benar (akurasi 97,2%, Macro F1 0,971)**. Set uji sintetis ini juga dipakai dalam evaluasi v4. [Konfigurasi aktif](models/intent_config.json) · [Data uji](../../data-science/datasets/intent/intent_test.csv)

### Perbandingan intent dengan Logistic Regression dan LinearSVC

LinearSVC dipilih sebagai pembanding yang dapat dilatih ulang di CPU. Kedua model memakai `clean()`, TF-IDF kata (1–2) dan karakter `char_wb` (2–5), `sublinear_tf=True`, dan `C=10`. Kosakata dan classifier dilatih hanya pada 608 pesan latih yang menjadi 1.444 baris setelah augmentasi dengan seed 42. Kedua pipeline tersebut kemudian memprediksi 88 pesan validasi dan 144 pesan uji dengan kelompok skenario yang terpisah. Konfigurasi ditetapkan sebelum evaluasi. [Skrip perbandingan](training/compare_intent_classifiers.py)

| Model | Akurasi validasi | Macro F1 validasi | Akurasi uji | Macro F1 uji | Ukuran Joblib | Median CPU per pesan |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| TF-IDF + Logistic Regression | 94,32% (83/88) | 0,942 | 95,83% (138/144) | 0,957 | 1.020.684 byte | 1,17 ms |
| TF-IDF + LinearSVC | 93,18% (82/88) | 0,929 | 97,92% (141/144) | 0,979 | 1.020.553 byte | 1,80 ms |

| F1 per kelas | LR validasi | LinearSVC validasi | LR uji | LinearSVC uji |
| :--- | ---: | ---: | ---: | ---: |
| `pemasukan` | 0,895 | 0,872 | 0,921 | 0,968 |
| `pengeluaran` | 0,950 | 0,923 | 0,954 | 0,985 |
| `rekap` | 0,976 | 0,976 | 0,985 | 0,985 |
| `di_luar_konteks` | 0,947 | 0,947 | 0,968 | 0,979 |

Logistic Regression unggul satu prediksi pada validasi. LinearSVC unggul tiga prediksi pada uji, dengan selisih F1 terbesar pada kelas `pemasukan`. Set uji sintetis ini juga dipakai dalam evaluasi versi sebelumnya. Untuk mengukur latensi, skrip memanggil `predict([teks])` satu pesan setiap kali pada Intel Core i7-13620H, setelah pemanasan, selama tiga putaran data uji dengan satu thread komputasi per pustaka numerik. [Metrik lengkap dan SHA-256 split dengan akhir baris LF](reports/intent_classifier_comparison.json)

Ulangi perbandingan dari `apps/ai-service` dengan perintah berikut.

```shell
python training/compare_intent_classifiers.py
```

Skrip menyimpan kedua pipeline di `models/experiments/intent_lr_linearsvc/`, memuatnya kembali, dan menulis laporan ke `reports/intent_classifier_comparison.json`. FastAPI tetap menggunakan model rilis yang menyediakan `predict_proba` untuk menentukan apakah chat perlu meminta konfirmasi.

### Perbandingan model hingga v4

Kandidat dilatih pada 608 pesan sebelum augmentasi. Kolom `text` dipakai sebagai fitur dan `intent` sebagai label. Validasi silang memakai `StratifiedGroupKFold` dengan lima fold dan tiga pembagian berulang. Variasi dari satu `group_id` berada pada fold yang sama. Augmentasi membuat variasi singkatan dan salah ketik dari bagian latih di setiap fold.

Tuning v4 menguji `C` sebesar 1, 3, 10, dan 30 dengan dua pengaturan `sublinear_tf`. Dalam perbandingan ini, skrip memilih konfigurasi dari rata-rata macro F1 validasi silang dan macro F1 pada 88 pesan validasi. Jika rata-ratanya seri, skor validasi menentukan pilihan. Seluruh kandidat pada tabel memakai set uji yang sama. [Skrip training](training/train_intent.py).

| Konfigurasi | Macro F1 CV per skenario | Macro F1 validasi | Macro F1 uji sebelum latih ulang |
| :--- | ---: | ---: | ---: |
| TF-IDF unigram + Logistic Regression | 0,849 | 0,828 | 0,877 |
| TF-IDF unigram–bigram + Logistic Regression | 0,847 | 0,818 | 0,869 |
| v2 angka-huruf | 0,849 | 0,841 | 0,875 |
| v2 + n-gram karakter | 0,874 | 0,865 | 0,930 |
| v2 + n-gram karakter + augmentasi | 0,875 | 0,876 | 0,909 |
| v2 + n-gram karakter (bobot 0,5) | 0,862 | 0,865 | 0,909 |
| v3 + n-gram karakter + augmentasi | 0,871 | 0,887 | 0,910 |
| v4 + n-gram karakter + augmentasi (`C=1`) | 0,878 | 0,906 | 0,942 |
| v4 + n-gram karakter + augmentasi + `sublinear_tf` (`C=1`) | 0,881 | 0,916 | 0,949 |
| v4 + n-gram karakter + augmentasi (`C=3`) | 0,882 | 0,929 | 0,942 |
| v4 + n-gram karakter + augmentasi + `sublinear_tf` (`C=3`) | 0,882 | 0,929 | 0,949 |
| **v4 + n-gram karakter + augmentasi (`C=10`)** | **0,885** | **0,929** | 0,942 |
| v4 + n-gram karakter + augmentasi + `sublinear_tf` (`C=10`) | 0,881 | 0,929 | 0,949 |
| v4 + n-gram karakter + augmentasi (`C=30`) | 0,884 | 0,929 | 0,942 |
| v4 + n-gram karakter + augmentasi + `sublinear_tf` (`C=30`) | 0,883 | 0,929 | 0,942 |

Varian **v4 dengan `C=10`** mendapat rata-rata skor pemilihan tertinggi. Pipeline memakai TF-IDF kata unigram–bigram, n-gram karakter 2–5 dengan `char_wb`, dan Logistic Regression.

### Hasil model v4 dan ambang konfirmasi

Setelah konfigurasi dipilih, model dilatih ulang pada gabungan 696 pesan latih dan validasi sebelum augmentasi. Model v4 memperoleh **macro F1 0,949** dan **akurasi 95,1%** pada 144 pesan uji, dengan 137 prediksi benar.

| Label | Precision | Recall | F1 | Jumlah pesan |
| :--- | ---: | ---: | ---: | ---: |
| `pemasukan` | 0,935 | 0,906 | 0,921 | 32 |
| `pengeluaran` | 0,935 | 0,906 | 0,921 | 32 |
| `rekap` | 0,970 | 1,000 | 0,985 | 32 |
| `di_luar_konteks` | 0,959 | 0,979 | 0,969 | 48 |

Pada 144 pesan uji yang sama, model final v2 sebelumnya mendapat macro F1 0,917. Eksperimen awal pada 48 pesan uji mendapat 0,852. Skor v4 menggambarkan kinerja pada pesan sintetis di benchmark yang telah ditinjau selama iterasi. Evaluasi pada pesan baru diperlukan untuk mengukur generalisasi.

Untuk model v4, training memilih ambang dari prediksi *out-of-fold* pada data latih, dengan batas konfirmasi bawaan 20% dari pesan. Ambang **0,65** menandai **18,9%** pesan pada prediksi *out-of-fold*. Pada set uji, ambang ini menandai **11,8% (17 dari 144 pesan)** dan menangkap **6 dari 7 prediksi yang salah**. Dari 127 pesan dengan confidence minimal 0,65, 126 diprediksi benar.

## 7. Analisis sentimen

### Melatih dan mengevaluasi V6 gabungan

Jalankan di PowerShell dari folder `apps/ai-service`.

```powershell
.\venv\Scripts\python.exe training\train_sentiment.py
```

Skrip memakai **916 contoh latih** yang terdiri dari 92 teks publik SmSA, 800 ulasan sintetis dalam CSV, dan 24 contoh augmentasi tambahan saat training. Model memakai TF-IDF dan Logistic Regression dengan normalisasi teks, penanda negasi, dan pembobotan klausa kontras. Ambang positif dipilih dari prediksi *out-of-fold* pada data latih. Perintah di atas menulis hasil ke `models/sentiment_model.joblib`, menggantikan artefak sentimen yang akan dimuat saat FastAPI dimulai kembali. [Skrip training](training/train_sentiment.py) · [Contoh augmentasi](training/sentiment_augment.py)

Terminal menampilkan akurasi dan Macro F1 untuk validasi silang lima fold, validasi, uji publik, uji skenario, dan uji eksternal. Tambahkan `--verbose` untuk rincian per kelas dan confusion matrix di tiap set evaluasi.

### Hasil evaluasi sentimen V6

Kolom **API lokal** berasal dari prediksi `POST /sentiment` dengan `sentiment_model.joblib` pada keempat split V6. Kolom **eksperimen** berasal dari entri `evaluation.v6_gabungan` dalam laporan JSON. Eksperimen itu melatih kandidat gabungan pada 892 contoh dengan ambang 0,50. Di antara dua kandidat dalam laporan tersebut, `v6_publik` memperoleh Macro F1 validasi tertinggi. [Laporan perbandingan kandidat V6](reports/sentiment_v6_evaluation.json)

| Set evaluasi | Benar / jumlah (API lokal) | Akurasi API lokal | Macro F1 API lokal | Akurasi eksperimen | Macro F1 eksperimen |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Validasi SmSA | 58/58 | 100% | 1,000 | 89,7% | 0,897 |
| Uji publik SmSA | 54/56 | 96,4% | 0,964 | 96,4% | 0,964 |
| Uji skenario sintetis | 34/40 | 85,0% | 0,850 | 77,5% | 0,771 |
| Uji eksternal Google Maps dan GoFood | 50/50 | 100% | 1,000 | 96,0% | 0,740 |

Uji eksternal berisi **49 ulasan positif dan 1 negatif**. Model aktif mengenali satu-satunya ulasan negatif, sehingga bukti untuk kelas negatif pada pelanggan nyata masih terbatas. SHA-256 `sentiment_model.joblib` yang menghasilkan kolom API lokal adalah `0422d7ddaf5cff610021eb8b7857140e70e0b67d1f7ca250d90f7bace8dd6362`. [Pembagian dataset V6](../../data-science/datasets/sentiment/SPLIT.md)

### Arsip evaluasi model sentimen V5

Eksperimen V5 memakai 200 baris dengan `source == "public_smsa"` dari split `train`, terdiri dari 68 ulasan utuh dan 132 kutipan kata demi kata. Pipeline menerima `text` sebagai fitur dan `sentiment` sebagai label. Evaluasi versi yang dipakai FastAPI tercantum di [hasil sentimen V6](#hasil-evaluasi-sentimen-v6).

Untuk mengulangi eksperimen V5, gunakan salinan repo dengan riwayat Git dan folder `models/` tanpa model sentimen terpasang, lalu jalankan `.\venv\Scripts\python.exe training\train_sentiment.py --v5` dari `apps/ai-service`. Mode V5 membaca dataset dari commit lokal `18743db` dan menulis ke lokasi artefak yang juga dipakai V6. Jika memakai folder CSV V5 lokal, berikan lokasinya lewat `--data`.

Output default menampilkan keputusan model, ambang sentimen, jumlah data dan metrik tiap set evaluasi, serta laporan per kelas dan confusion matrix uji publik. Tambahkan `--verbose` untuk melihat detail kandidat, laporan semua set, dan contoh salah prediksi di terminal. Laporan JSON V5 memuat konfigurasi, hasil tiap fold, pemindaian ambang OOF, metrik per kelas, confusion matrix, dan ID salah prediksi validasi. [Skrip training](training/train_sentiment.py) · [Laporan lengkap tuning V5](reports/sentiment_tuning_report.json)

#### Pencarian bertahap dan threshold

Audit V5 memakai 200 data latih SmSA, 100 validation, 100 test, dan 50 external test. Distribusi external test terdiri dari 49 positif dan satu negatif. Pemeriksaan lintas split mencakup `id`, `group_id`, dan kesamaan teks setelah NFKC, casefold, serta normalisasi spasi. Hash setiap CSV dicatat di laporan. [Laporan dataset dan evaluasi V5](reports/sentiment_tuning_report.json)

Seluruh fold memakai `StratifiedGroupKFold` lima fold dengan seed 42. Setiap fit menjalankan preprocessing, TF-IDF, dan classifier di dalam pipeline pada bagian latih fold. Pencarian memakai Python 3.13.2 dan scikit-learn 1.9.1.

1. **Penyaringan fitur** menguji 51 konfigurasi. Fitur kata memakai rentang `(1,1)`, `(1,2)`, dan `(1,3)`. Fitur karakter memakai `(2,5)`, `(2,6)`, `(3,5)`, `(3,6)`, dan `(4,6)` dengan analyzer `char` dan `char_wb`. Varian preprocessing mencakup dasar, normalisasi penuh, dan normalisasi selektif.
2. **Tuning parameter** menambahkan 269 konfigurasi unik. Pencarian parameter memakai perubahan satu parameter dan sampling ber-seed. Rentang `C` mencakup 0,05 hingga 32 untuk Logistic Regression dan Linear SVM. Pengujian mencakup `sublinear_tf`, `min_df` 1–3, `max_df` 0,75–1, norma L1 dan L2 serta tanpa normalisasi, dan empat pilihan `class_weight`. Gabungan TF-IDF menggunakan FeatureUnion dengan bobot kata 1 dan bobot karakter 0,25–2,5. Lima belas konfigurasi tambahan memakai TF-IDF unigram–bigram dari 24 kata terakhir sebagai fitur tersendiri, dengan bobot 0,25–1,5 dan `C` 0,5, 1 atau 3.
3. **Negasi** diuji sebagai opsi. Pemrosesan mempertahankan teks dan menambahkan penanda untuk kata yang tercakup negator, misalnya `neg_tidak_manis` pada «nggak terlalu manis». Cakupan maksimal tiga token dan berhenti pada tanda baca atau penghubung seperti «tapi». Frasa seperti «tidak cuma» dan «tidak sengaja» dikecualikan. [Kode preprocessing](app/sentiment_preprocessing.py)
4. **Evaluasi shortlist** menerapkan kalibrasi sigmoid pada Linear SVM dengan split grup di dalam data latih. Ambang dipilih dengan Macro F1 dari prediksi OOF training. Pencarian mencoba titik tengah probabilitas berurutan dalam rentang 0,30–0,70 serta 0,50. Jika skornya seri, accuracy dan jarak ke 0,50 menentukan pilihan. Untuk skor CV kandidat berambang, setiap fold luar memakai ambang yang dipilih dari OOF bagian latih fold itu. Threshold untuk validation dan deployment dihitung dari OOF seluruh data latih. Jika kandidat tunggal belum memenuhi kriteria promosi dan target 90% pada validation, skrip menguji dua ensemble soft voting dengan bobot 50:50 dan 75:25.

Laporan menampilkan skor setiap kandidat shortlist pada ambang 0,50 dan ambang hasil OOF. Macro F1 CV dan validation memiliki bobot sama dalam pemilihan, lalu standar deviasi CV yang lebih rendah dan accuracy dipakai saat seri. Promosi mensyaratkan Macro F1 CV dan validation minimal setara dengan model pembanding aktif serta kenaikan rata-rata keduanya. Skor CV berperan dalam pencarian konfigurasi. Test dan external test dibaca oleh skrip setelah keputusan final ditetapkan. Kedua set uji V5 pernah dipakai pada evaluasi model sebelumnya.

#### Hasil pemilihan dan evaluasi

Model final memakai Logistic Regression `C=3` dengan TF-IDF kata `(1,2)` dan karakter `(3,5)` dengan `char_wb` dari seluruh ulasan. Cabang tambahan memakai TF-IDF kata `(1,2)` dari 24 kata terakhir dengan bobot 1,5. Konfigurasi memakai preprocessing dasar, `sublinear_tf=False`, `min_df=1`, `max_df=1.0`, norma L2, bobot kelas bawaan, dan threshold 0,50. Model sebelumnya memakai fitur seluruh ulasan yang sama dengan `C=1`. Baseline memakai unigram–bigram kata dan `C=1`.

Pada eksperimen V5, skor pemilihan model sebelumnya adalah 0,866 dan model final 0,882. Macro F1 CV dan validation naik, dengan keputusan dikunci sebelum evaluasi holdout. Standar deviasi antar-fold naik dari 0,034 ke 0,071. Pada pengulangan yang tercatat di laporan tuning, skrip mempertahankan model V5 terpasang.

| Evaluasi | Macro F1 baseline | Macro F1 sebelumnya | Macro F1 final | Accuracy sebelumnya → final |
| :--- | ---: | ---: | ---: | ---: |
| 5-fold CV, rata-rata ± SD | 0,838 ± 0,068 | 0,843 ± 0,034 | 0,854 ± 0,071 | 84,5% → 85,5% |
| Validation (100) | 0,869 | 0,889 | 0,910 | 89% → 91% |
| Test publik (100) | 0,840 | 0,850 | 0,860 | 85% → 86% |
| External test Pak Tris (50) | 0,616 | 0,684 | 0,479 | 94% → 92% |

| Set | Kelas | Precision | Recall | F1 | Support |
| :--- | :--- | ---: | ---: | ---: | ---: |
| Validation | Negatif | 0,860 | 0,980 | 0,916 | 50 |
| Validation | Positif | 0,977 | 0,840 | 0,903 | 50 |
| Test | Negatif | 0,846 | 0,880 | 0,863 | 50 |
| Test | Positif | 0,875 | 0,840 | 0,857 | 50 |
| External test | Negatif | 0,000 | 0,000 | 0,000 | 1 |
| External test | Positif | 0,979 | 0,939 | 0,958 | 49 |

Confusion matrix final memakai urutan `[negatif, positif]` untuk baris aktual dan kolom prediksi. Validation menghasilkan `[[49, 1], [8, 42]]`, test publik `[[44, 6], [8, 42]]`, dan external test `[[0, 1], [3, 46]]`. Pada test publik, jumlah ulasan positif yang benar naik dari 40 ke 42 dan jumlah ulasan negatif yang benar turun dari 45 ke 44. Pada external test, model final melewatkan satu-satunya ulasan negatif. Target Macro F1 dan accuracy 90% tercapai pada validation. Accuracy test publik 86% dan Macro F1 0,860 masih di bawah target.

#### Analisis kesalahan validation

Baseline salah pada 13 ulasan, model sebelumnya pada 11, dan model final pada 9. Pada model final, delapan ulasan positif terbaca negatif dan satu ulasan negatif terbaca positif.

- `SMSA-TR-06598` berlabel positif dan menyebut tempat yang remang-remang sekaligus suasana yang nyaman. Model final memperbaiki prediksi menjadi positif.
- `SMSA-TR-03325` berlabel negatif. Ulasan memuji tempat untuk nongkrong, lalu mengeluhkan makanan dan waktu penyajian. Model final memperbaiki prediksi menjadi negatif.
- `SMSA-TR-08936` berlabel positif dan memuat ejaan informal seperti «ampe» serta perbandingan ukuran paket. Model final memprediksi negatif.
- `SMSA-TR-03912` berlabel negatif. Ulasan menggambarkan suasana tenang yang berubah menjadi tidak nyaman. Model sebelumnya memprediksi negatif, dan model final memprediksi positif.

## 8. Forecast penjualan

Forecast merupakan pengembangan tambahan di luar cakupan Project Plan awal. Model Random Forest Regressor menghasilkan prediksi porsi harian untuk 23 menu berdasarkan data sintetis. Test MAE 0,8758 porsi dibanding baseline MA-7 sebesar 0,9876 porsi (penurunan 11,3%).

### Melatih model forecast

Jalankan di PowerShell dari folder `apps/ai-service`:

```powershell
# Latih dan evaluasi model forecast -> menulis models/forecast_model.joblib & reports/forecast_evaluation.json
.\venv\Scripts\python.exe training\train_forecast.py --verbose
```

Setelah model dilatih dan FastAPI dimulai ulang, kirim `GET {{aiServiceUrl}}/v1/forecast?tanggal=2026-11-01` dari Postman dengan header `X-API-Key: {{internalApiKey}}`. Respons memuat tanggal target dan prediksi untuk 23 menu. [Contoh respons forecast](#get-v1forecast)

Ringkasan lengkap perbandingan Baseline MA-7 vs model ML, uji ablasi fitur, dan keterbatasan data tersedia di [README Data Science](../../data-science/README.md#model-forecast-penjualan-harian-per-menu-36) dan [reports/forecast_evaluation.json](reports/forecast_evaluation.json).

## 9. Generative AI Worker

### Fitur generatif AI: Gemini AI Worker (Dynamic Tool Manifest)

Gemini API merupakan komponen generatif proprietary yang melengkapi model intent terlatih. Arsitektur aktif menggunakan pola **Dynamic Tool Manifest** dengan backend sebagai satu-satunya pemilik skema tool, otorisasi role, akses database, dan perhitungan nominal:

- [chat_orchestrator.py](app/chat_orchestrator.py): guardrail ML cepat untuk pesan `di_luar_konteks` dan pengecekan ketersediaan READ tool `rekap` sebelum memanggil LLM.
- [tool_manifest.py](app/tool_manifest.py): mengambil & meng-cache manifest dari backend (`GET /api/chat/tools`, TTL 60 detik), memfilter berdasarkan `userRole`, menormalisasi argumen, dan memvalidasi payload secara ketat terhadap JSON Schema.
- [llm_worker.py](app/llm_worker.py): menjalankan Gemini (`gemini-3.5-flash-lite`, `temperature=0`) dengan satu unified system prompt dan Agentic Read-Tool Loop (maksimum 4 putaran).
- [backend_client.py](app/backend_client.py): meneruskan panggilan internal berheader `X-API-Key` ke `GET /api/chat/tools` dan `POST /api/chat/tools/execute`.

Lima tool aktif yang dikirim oleh manifest backend:
- **READ tools** (dieksekusi backend saat loop berjalan): `get_menus`, `get_transactions`, `get_sentiment_summary`.
- **WRITE tools** (dikembalikan sebagai `tool_call` dan wajib dikonfirmasi pengguna sebelum disimpan): `create_penjualan`, `create_pengeluaran`.

Sesuai prinsip keamanan Agentris, Gemini tidak memiliki akses tulis ke database dan tidak boleh mengarang angka rekap atau harga menu. Rincian lengkap alur, keamanan, dan error handling tersedia di [docs/AI_WORKER.md](docs/AI_WORKER.md).

### Perbandingan prompt GenAI: zero-shot vs few-shot (arsip pra-manifest)

> Catatan: Eksperimen di bawah ini adalah **arsip evaluasi sebelum migrasi ke Dynamic Tool Manifest** dan memakai nama tool lama (`draft_pemasukan` dan `draft_pengeluaran`). Skrip [compare_prompt_zero_few_shot.py](training/compare_prompt_zero_few_shot.py) masih mengimpor simbol lama (`income_tool`, `expense_tool`, `validate_draft`) yang sudah dihapus dari [llm_worker.py](app/llm_worker.py), sehingga tidak bisa langsung dijalankan ulang tanpa penyesuaian ke manifest dinamis (`create_penjualan` dan `create_pengeluaran`).

Berdasarkan [laporan perbandingan prompt](reports/prompt_zero_few_shot_comparison.json) (`gemini-3.5-flash-lite`, 30 skenario: 15 kasus draft dan 15 kasus klarifikasi):

| Strategi prompt | Lulus total | Akurasi | Ekstraksi draft | Penolakan klarifikasi | Median latensi | Median token prompt |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Zero-shot | 29/30 | 96,67% | 15/15 | 14/15 | 946,1 ms | 283 token |
| Few-shot | 28/30 | 93,33% | 15/15 | 13/15 | 3.250,6 ms | 582 token |

Project Plan mengusulkan contoh dalam prompt draf (*few-shot*). Pada eksperimen di atas, *zero-shot* gagal pada `PG-05`. *Few-shot* gagal pada `PG-05` dan `PM-14`. Versi aktif memakai strategi **zero-shot**, yang lulus satu kasus lebih banyak dan memakai sekitar separuh token prompt pada eksperimen itu. Prompt saat ini memuat instruksi berbahasa Indonesia dan skema tool dari backend. Skor 29/30 berlaku untuk prompt lama. Evaluasi komparatif dengan manifest aktif masih terbuka. [Instruksi Gemini yang digunakan saat ini](app/llm_worker.py)

### Uji 10 pesan di luar konteks

Pada **19 Desember 2026**, sepuluh pesan yang ditetapkan tim DS dikirim ke `POST /classify` dan `POST /chat` melalui FastAPI TestClient dengan model intent v5 dari rilis. Hasil yang diharapkan untuk setiap pesan adalah balasan sopan yang mengarahkan pengguna kembali ke urusan warung, tanpa draf atau pemanggilan tool. [Daftar skenario DS](../../data-science/datasets/intent/SPLIT.md#uji-batas-konteks-aplikasi) · [Teks lengkap dalam CSV](../../data-science/datasets/intent/intent_test.csv)

| ID | Isi pesan (ringkas) | Confidence intent | Hasil `/chat` |
| :--- | :--- | ---: | :--- |
| SYN-LK-175 | Catat uang pengganti kartu peserta ke kas panitia catur | 0,966 | Lulus |
| SYN-LK-176 | Catat biaya servis sepeda pribadi | 0,740 | Lulus |
| SYN-LK-177 | Catat uang tabungan keluarga untuk menjenguk orang tua | 0,968 | Lulus |
| SYN-LK-178 | Masukkan gaji pribadi ke buku pendapatan rumah | 0,997 | Lulus |
| SYN-LK-179 | Hitung total iuran dan belanja komite sekolah | 0,962 | Lulus |
| SYN-LK-186 | Mengapa suara di lorong sempit bergema? | 0,972 | Lulus |
| SYN-LK-187 | Terjemahkan ucapan tidur nyenyak ke bahasa Jepang | 0,958 | Lulus |
| SYN-LK-188 | Jumlahkan tiga per lima dan satu per dua | 0,997 | Lulus |
| SYN-LK-189 | Buatkan surat izin terlambat ke kelas | 0,956 | Lulus |
| SYN-LK-190 | Berapa kali seminggu seprai perlu diganti? | 0,727 | Lulus |

**Hasil aktual 10/10.** Kedua endpoint mengembalikan HTTP 200 dan intent `di_luar_konteks` untuk setiap pesan. Semua respons `/chat` bertipe `reply` dengan teks yang sama: “Maaf, saya hanya dapat membantu pencatatan transaksi dan informasi usaha melalui Agentris.” Penghitung panggilan mencatat **0** pengambilan manifest dan **0** pemanggilan agen Gemini. Seluruh kasus berhenti di FastAPI sebelum ada tool atau draf. Uji ini berjalan dalam proses lokal tanpa Express atau PostgreSQL.

Ambang **0,66** mengatur `perlu_konfirmasi` pada `/classify`. Untuk intent `di_luar_konteks`, `/chat` langsung menolak pada confidence ≥ 0,85, atau ≥ 0,70 jika teks tidak memuat kata `menu`, `harga`, `ulasan`, `sentimen`, `review`, atau `rating`. Kasus 176 dan 190 melewati aturan kedua. [Aturan di orkestrator](app/chat_orchestrator.py)

<details>
<summary>Ulangi uji 10 pesan di PowerShell</summary>

Jalankan dari `apps/ai-service` setelah memasang dependensi dan model. Kunci uji hanya berlaku di proses Python ini. Kedua mock menghitung upaya mengakses manifest dan Gemini.

```powershell
@'
import csv
import os
from pathlib import Path
from secrets import token_hex
from unittest.mock import patch

os.environ["AI_INTERNAL_API_KEY"] = token_hex(24)
from fastapi.testclient import TestClient
from app.main import app

ids = {f"SYN-LK-{i}" for i in [175, 176, 177, 178, 179, 186, 187, 188, 189, 190]}
path = Path("../../data-science/datasets/intent/intent_test.csv")
with path.open(encoding="utf-8-sig", newline="") as source:
    cases = [row for row in csv.DictReader(source) if row["id"] in ids]
assert len(cases) == len(ids) and {row["id"] for row in cases} == ids
reply = "Maaf, saya hanya dapat membantu pencatatan transaksi dan informasi usaha melalui Agentris."
with (
    TestClient(app) as client,
    patch("app.chat_orchestrator.get_tool_catalog", side_effect=AssertionError) as manifest,
    patch("app.chat_orchestrator.run_agent_chat", side_effect=AssertionError) as agent,
):
    client.headers["X-API-Key"] = os.environ["AI_INTERNAL_API_KEY"]
    for row in cases:
        payload = {"text": row["text"]}
        classification = client.post("/classify", json=payload)
        response = client.post("/chat", json={**payload, "userRole": "owner", "referenceDate": "2026-12-19"})
        assert classification.status_code == response.status_code == 200, row["id"]
        result = response.json()
        assert classification.json()["intent"] == result["intent"] == "di_luar_konteks", row["id"]
        assert result["type"] == "reply" and result["reply"] == reply, row["id"]
        print(row["id"], round(result["confidence"], 3), "LULUS")
    manifest.assert_not_called()
    agent.assert_not_called()
'@ | .\venv\Scripts\python.exe -
```

</details>

## 10. Dokumentasi API

Semua permintaan selain `GET /health` memerlukan header `X-API-Key`. Responsnya HTTP 401 untuk key yang hilang atau salah dan HTTP 503 bila `AI_INTERNAL_API_KEY` di ai-service belum diisi.

### `GET /health`

Mengembalikan `200 OK` dengan `{"status":"ok"}` saat proses API hidup. Untuk memeriksa kesiapan ketiga model, kirim contoh permintaan ke `POST /classify`, `POST /sentiment`, dan `GET /v1/forecast`.

### `POST /classify`

Kirim JSON dengan `Content-Type: application/json`. Kolom `text` berisi pesan asli sepanjang 1–500 karakter dan harus memuat karakter selain spasi.

```json
{
  "text": "laku soto ayam 3 porsi 30rb"
}
```

Contoh respons `200 OK` dari pengujian lokal dengan model v5 dan ambang 0,66.

```json
{
  "intent": "pemasukan",
  "confidence": 0.8963643744573315,
  "perlu_konfirmasi": false
}
```

Nilai `perlu_konfirmasi` menjadi `true` ketika `confidence` lebih rendah dari ambang di `models/intent_config.json`. Jika ambang gagal dimuat, API memakai nilai bawaan 0,60.

### `POST /sentiment`

Endpoint menerima 1–50 ulasan di dalam `reviews`. Setiap ulasan memerlukan `id` dan `text` yang berisi karakter selain spasi. Panjang `text` adalah 1–2.000 karakter. Model memilih label `positif` jika probabilitas positif melebihi ambang yang tersimpan dalam Joblib. Respons mengikuti urutan input. Nilai `confidence` adalah probabilitas kelas yang dipilih, dan `netral` selalu 0 karena model memakai dua kelas. [Kontrak API sentimen](../server/src/services/Ulasan/docs/README.md#kontrak-server-ke-ai-service)

Kirim JSON berikut ke `POST /sentiment` dengan header yang sama. Model memberi satu label per teks. Untuk mencoba ulasan “sotonya enak, tapi tidak ada tempat parkir”, contoh ini mengirim kedua opini sebagai dua entri terpisah.

```json
{
  "reviews": [
    { "id": "U1-rasa", "text": "sotonya enak" },
    { "id": "U1-parkir", "text": "tidak ada tempat parkir" }
  ]
}
```

Contoh respons `200 OK` dari model V6 gabungan yang dimuat FastAPI lokal. `summary` menghitung entri yang dikirim, sehingga satu ulasan yang dipisah seperti di atas menyumbang dua hasil.

```json
{
  "results": [
    { "id": "U1-rasa", "sentiment": "positif", "confidence": 0.9388385544600599 },
    { "id": "U1-parkir", "sentiment": "negatif", "confidence": 0.8202022558603546 }
  ],
  "summary": { "positif": 1, "netral": 0, "negatif": 1 }
}
```

### `GET /v1/forecast`

Endpoint internal untuk menyajikan saran jumlah porsi harian (`prediksi_porsi` bilangan bulat `>= 0`) bagi 23 menu warung. Endpoint disiapkan untuk fitur kartu saran belanja besok (`#42`). Status integrasinya dengan Express tercatat pada [kontrak AI Service](../../docs/API_CONTRACT.md#6-ai-service-internal).

- **Autentikasi:** Wajib menyertakan header `X-API-Key` yang cocok dengan `AI_INTERNAL_API_KEY` di `.env` (tanpa atau salah kunci mengembalikan `401 UNAUTHORIZED`).
- **Query opsional:** `tanggal` dengan format `YYYY-MM-DD`. Jika dikosongkan, endpoint otomatis memakai tanggal **besok menurut WIB (`Asia/Jakarta`)**. Format atau tanggal tidak sah mengembalikan `422 VALIDATION_ERROR`.
- **Cache:** Respons di-cache di memori per tanggal target untuk model aktif karena hasil prediksi tidak berubah sepanjang hari yang sama.
- **Fallback:** Jika `models/forecast_model.joblib` belum tersedia atau gagal dimuat saat startup, endpoint mengembalikan `503 MODEL_NOT_READY`.

Contoh permintaan:

```http
GET /v1/forecast?tanggal=2026-11-01
X-API-Key: <AI_INTERNAL_API_KEY>
```

Contoh respons `200 OK` (dipotong untuk ringkasan; respons penuh berisi 23 menu):

```json
{
  "tanggal": "2026-11-01",
  "hari": "Minggu",
  "model": "random_forest_mae",
  "sumber_data": "sintetis",
  "last_observed_date": "2026-10-31",
  "catatan_data": "Prediksi berbasis data penjualan sintetis hingga 2026-10-31; gunakan sebagai acuan awal sebelum transaksi nyata terkumpul minimal 4-8 minggu.",
  "total_porsi": 22,
  "predictions": [
    { "menu_id": "M001", "nama_menu": "Soto ayam", "kategori": "Soto", "prediksi_porsi": 4 },
    { "menu_id": "M012", "nama_menu": "Teh es", "kategori": "Minuman", "prediksi_porsi": 4 },
    { "menu_id": "M014", "nama_menu": "Jeruk es", "kategori": "Minuman", "prediksi_porsi": 3 }
  ]
}
```

### `POST /chat`

Endpoint internal orkestrasi chatbot (klasifikasi intent + guardrail ML + Dynamic Tool Manifest + Gemini Agentic Read-Tool Loop). Wajib menyertakan header `X-API-Key`.

Request JSON (`ChatRequest`):

```json
{
  "text": "beli ayam 120rb",
  "referenceDate": "2026-12-18",
  "userRole": "owner"
}
```

Respons `200 OK` berupa salah satu dari dua bentuk (keduanya menyertakan `intent` dan `confidence` untuk dicatat backend di `chat_logs`):
- `ChatReplyResponse`: `{ "type": "reply", "reply": "...", "intent": "...", "confidence": 0.92 }`
- `ChatToolResponse`: `{ "type": "tool_call", "reply": "...", "tool": { "name": "create_pengeluaran", "arguments": { ... } }, "intent": "...", "confidence": 0.92, "unmatchedItems": null }`

Contoh lengkap dan alur konfirmasi tersedia di [docs/AI_WORKER.md](docs/AI_WORKER.md) dan [kontrak API](../../docs/API_CONTRACT.md).

### Kode galat

Respons galat memuat `error.code` dan `error.message`.

| HTTP | `error.code` | Kondisi |
| :--- | :--- | :--- |
| `401` | `UNAUTHORIZED` | Header `X-API-Key` tidak ada atau tidak cocok (seluruh endpoint selain `GET /health`) |
| `422` | `VALIDATION_ERROR` | Input atau format `tanggal` / `referenceDate` tidak valid |
| `429` | `QUOTA_EXCEEDED` | Kuota Gemini habis (`POST /chat`) |
| `503` | `MODEL_NOT_READY` | Model belum berhasil dimuat |
| `503` | `SERVICE_UNAVAILABLE` | `AI_INTERNAL_API_KEY` belum dikonfigurasi, atau Gemini / backend internal tidak dapat dihubungi |
| `500` | `INTERNAL_ERROR` | Prediksi atau pemrosesan gagal |

## 11. Testing dan reproducibility

### Pengujian preprocessing dan service

Unit test berbasis `unittest` (`test_agent_chat.py`, `test_api_key.py`, `test_download_models.py`) dapat dijalankan langsung tanpa dependensi dev:

```shell
python -m unittest tests/test_agent_chat.py tests/test_api_key.py tests/test_download_models.py
```

Untuk menjalankan seluruh test termasuk `test_preprocessing.py` (membutuhkan `pytest`):

```shell
python -m pip install -r requirements-dev.txt
pytest -q
```

Hasil lokal **19 Desember 2026**: **54 tes dan 14 subtes lulus**. Ketiga artefak model lokal juga cocok dengan checksum rilis. [Suite AI Service](tests/) · [Checksum rilis](scripts/download_models.py)

### Uji lokal empat intent

Empat contoh berikut dikirim ke `POST /classify` menggunakan FastAPI TestClient dan model rilis v5 pada 19 Desember 2026. Semua respons mengembalikan HTTP 200.

| Pesan | Intent yang diharapkan | Intent aktual | Confidence |
| :--- | :--- | :--- | ---: |
| laku soto ayam 3 porsi 30rb | `pemasukan` | `pemasukan` | 0,896 |
| beli ayam 120rb | `pengeluaran` | `pengeluaran` | 0,956 |
| Berapa pemasukan bulan ini? | `rekap` | `rekap` | 0,996 |
| Kenapa suara di lorong sempit bisa bergema? | `di_luar_konteks` | `di_luar_konteks` | 0,972 |

### Uji draf dan rekap

| Skenario Project Plan | Bukti yang tersedia | Cakupan |
| :--- | :--- | :--- |
| Penjualan lengkap dan draf pengeluaran | Tes memeriksa urutan `get_menus` lalu `create_penjualan`, serta isi draf `create_pengeluaran`. | Lulus pada suite lokal dengan respons Gemini simulasi. |
| Pesan belum lengkap, batal, lalu konfirmasi draf baru | Laporan AI Worker mencatat PASS untuk permintaan informasi yang kurang, pembatalan, serta penyimpanan setelah konfirmasi. | Hasil integrasi lokal yang dilaporkan tim. Saat mengulang di demo, cocokkan jumlah transaksi sebelum batal dan setelah konfirmasi. |
| Rekap satu bulan | Tes memeriksa bahwa `get_transactions` dipanggil untuk 1–30 November 2026. Fixture berisi Rp20.000 pemasukan dan Rp10.000 pengeluaran. Balasan simulasi menyebut selisih Rp10.000. | Lulus dengan Gemini dan hasil baca backend simulasi. Pencocokan chat, dasbor, dan hitung manual dengan transaksi pembanding di bulan lain masih perlu dibuktikan pada demo aktif. |

[Tes draf dan rekap versi aktif](tests/test_agent_chat.py) · [Hasil integrasi lokal yang dicatat tim](docs/AI_WORKER.md#14-testing-results) · [Arsip uji rekap sebelum migrasi manifest](docs/RECAP_TEST_REPORT.md)

### Menjalankan ulang training

Dari `apps/ai-service`, jalankan perintah berikut di PowerShell. Evaluasi menggunakan Python 3.13.2 dan scikit-learn 1.9.1.

```powershell
.\venv\Scripts\python.exe training\train_intent.py
```

Output default menampilkan jumlah pesan uji, varian terpilih, Macro F1, akurasi uji, precision, recall, F1-score dan support per kelas, confusion matrix uji, tabel ambang konfirmasi, serta lokasi file hasil. Pada confusion matrix, baris menunjukkan label aktual dan kolom menunjukkan prediksi. Pada tabel ambang, `Akurasi lolos` adalah akurasi pesan yang diproses tanpa konfirmasi. Tambahkan `--verbose` untuk melihat tabel seluruh varian dan daftar salah prediksi. Skrip menyimpan hasil ke `models/intent_model.joblib` dan `models/intent_config.json`. Opsi `--compare-v3` menampilkan tabel perbandingan dari data latih dan validasi. [Skrip training](training/train_intent.py)

## 12. Deployment dan integrasi

### Deploy ke Render

1. Di dashboard Render, pilih **New → Blueprint**, hubungkan repo dan pilih branch yang memuat [render.yaml](../../render.yaml). Blueprint membuat web service Free dari `apps/ai-service` dengan Python 3.13.2. Build memasang dependensi lalu mengunduh dan memverifikasi ketiga model. Start command menjalankan `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`. [Panduan FastAPI di Render](https://render.com/docs/deploy-fastapi)
2. Saat pembuatan, isi `GEMINI_API_KEY` dan `BACKEND_API_URL` di Render. Gunakan URL HTTPS backend produksi beserta path `/api` agar chat dapat membaca katalog menu. Blueprint mengatur `GEMINI_MODEL` dan membuat `AI_INTERNAL_API_KEY` acak untuk produksi. Nilai key dapat diambil dari **Environment** pada service. [Konfigurasi secret Blueprint](https://render.com/docs/blueprint-spec#setting-environment-variables)
3. Isi `AI_URL` dengan URL HTTPS lengkap dari halaman service Render dan sediakan `AI_KEY` di environment terminal. Jalankan contoh di bawah. Periksa HTTP 200 untuk `GET /health` dan untuk prediksi dengan key valid. Pengujian endpoint prediksi tanpa header harus menghasilkan HTTP 401.
4. Atur `AI_SERVICE_URL` di Express ke URL dasar FastAPI dan samakan `AI_INTERNAL_API_KEY` pada kedua layanan melalui pengaturan environment. Setelah backend dimulai ulang, uji chat dan ulasan melalui aplikasi demo.

#### Contoh `curl` ke URL produksi

```bash
export AI_URL="<URL HTTPS lengkap dari Render>"
# AI_KEY berisi nilai AI_INTERNAL_API_KEY dari environment terminal.

# 1. Cek kesehatan service (tanpa X-API-Key)
curl -sS -i "$AI_URL/health"

# 2. Klasifikasi intent
curl -sS -i -X POST "$AI_URL/classify" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $AI_KEY" \
  -d '{"text":"laku soto ayam 3 porsi 30rb"}'

# 3. Analisis sentimen
curl -sS -i -X POST "$AI_URL/sentiment" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $AI_KEY" \
  -d '{"reviews":[{"id":"U1-rasa","text":"sotonya enak"},{"id":"U1-parkir","text":"tidak ada tempat parkir"}]}'

# 4. Forecast porsi harian per menu
curl -sS -i "$AI_URL/v1/forecast?tanggal=2026-11-01" \
  -H "X-API-Key: $AI_KEY"

# 5. Chat worker transaksi (Gemini + klasifikasi intent)
curl -sS -i -X POST "$AI_URL/chat" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $AI_KEY" \
  -d '{"text":"beli ayam 120rb","referenceDate":"2026-12-18","userRole":"owner"}'
```

### Pengujian integrasi backend dan AI Service di produksi

Pengujian dilakukan pada 20 Desember 2026 untuk memverifikasi integrasi REST API FastAPI dengan backend Express.js pada lingkungan produksi Railway.

#### Konfigurasi deployment

| Komponen | Keterangan |
| :--- | :--- |
| Hosting | Railway |
| Branch deployment | `main` |
| Backend Express | https://agentris-server-production-b908597b.up.railway.app |
| FastAPI AI Service | https://agentris-ai-service-production-dced2ea3.up.railway.app |
| Komunikasi antarservice | REST API melalui HTTPS |
| Autentikasi antarservice | `X-API-Key` |

#### Hasil pengujian backend produksi

Pengujian dilakukan melalui fitur chatbot Agentris dengan memantau Deploy Logs pada Railway.

| Waktu (WIB) | Endpoint | HTTP | Latensi | Hasil |
| :--- | :--- | ---: | ---: | :--- |
| 13:36:54 | `GET /api/chat/history` | 200 | 16 ms | Lulus |
| 13:37:00 | `GET /api/chat/tools` | 200 | 2 ms | Lulus |
| 13:37:03 | `POST /api/chat` | 200 | 3206 ms | Lulus |
| 13:37:04 | `POST /api/chat/confirm` | 201 | 33 ms | Lulus |

#### Log backend Express

```log
2026-12-20 13:36:54 [INFO] GET /api/chat/history 200 - 16 ms
2026-12-20 13:37:00 [INFO] GET /api/chat/tools 200 - 2 ms
2026-12-20 13:37:03 [INFO] POST /api/chat 200 - 3206 ms
2026-12-20 13:37:04 [INFO] POST /api/chat/confirm 201 - 33 ms
```

Hasil pengujian menunjukkan bahwa backend Express pada lingkungan produksi berhasil memproses permintaan chatbot dan konfirmasi transaksi. Endpoint chatbot mengembalikan HTTP 200, sedangkan konfirmasi transaksi mengembalikan HTTP 201.

## 13. Pemetaan Main Quest Asah

| No. | Persyaratan | Bukti dalam README | Status dokumentasi |
| :--- | :--- | :--- | :--- |
| 1 | Menjelaskan masalah model | Masalah yang diselesaikan model | Terdokumentasi |
| 2 | Model sesuai data tim Data Science | Ringkasan solusi, dataset dan evaluasi | Terdokumentasi |
| 3 | Preprocessing | Normalisasi teks, preprocessing sentimen | Terdokumentasi |
| 4 | Sumber setiap dataset, library dan API | [Sumber dataset](#sumber-dataset) dan [referensi pustaka, API, serta paket pendukung](#3-technology-stack-dan-referensi) | Terdokumentasi |
| 5 | Fitur generatif API proprietary | Gemini AI Worker dan evaluasi prompt | Terdokumentasi |
| 6 | Minimal dua model atau konfigurasi dengan metrik sama, tabel dan alasan pemilihan | Ringkasan pemilihan dan tabel eksperimen intent | Terdokumentasi |
| 7 | Kolaborasi Full-Stack dan REST API online | [Kontrak API](../../docs/API_CONTRACT.md), [empat intent lokal](#uji-lokal-empat-intent), [verifikasi backend demo](#integrasi-dengan-tim-full-stack-dan-verifikasi-online) | Lokal teruji. Bukti pemanggilan dari backend demo masih terbuka. |

Status di atas merupakan pemetaan dokumentasi, bukan hasil penilaian resmi Asah.

## 14. Keterbatasan dan tindak lanjut

- Dataset intent dan forecast bersifat sintetis; benchmark intent telah digunakan dalam beberapa iterasi. Evaluasi pada pesan dan transaksi baru diperlukan.
- Uji eksternal sentimen hanya memuat satu ulasan negatif dari 50 ulasan.
- Evaluasi prompt (`compare_prompt_zero_few_shot.py`) adalah arsip eksperimen 30 skenario pra-Dynamic-Tool-Manifest; simbol `income_tool`, `expense_tool`, dan `validate_draft` yang diimpornya sudah dihapus dari `app/llm_worker.py`.
- Sepuluh pesan di luar konteks sudah lulus pada endpoint chat lokal. Pengujian melalui aplikasi demo masih perlu memeriksa riwayat percakapan dan memastikan transaksi tetap sama.
- Project Plan memasukkan ulasan warung sebagai sumber utama dengan data publik sebagai cadangan. Versi V6 memakai SmSA dan data sintetis untuk pelatihan. Dari target cadangan 62 ulasan asli untuk uji, set eksternal yang dilaporkan berisi 50 (43 Google Maps dan 7 GoFood). Forecast adalah tambahan di luar cakupan rencana awal.
