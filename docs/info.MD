# Info: Data Penjualan untuk Dasbor Streamlit

Untuk partner FS dan tim DS. Endpoint yang diminta untuk dasbor Streamlit sudah masuk `main` lewat PR #108.

Kontrak lengkapnya ada di [README Catatan, bagian `GET /api/penjualan/export`](../apps/server/src/services/Catatan/docs/README.md#get-apipenjualanexport). Pesan ini ringkasannya.

## Untuk tim DS

### 1. Endpoint yang dipakai

| Kebutuhan | Endpoint | Keterangan |
| :--- | :--- | :--- |
| Rincian penjualan | `GET /api/penjualan/export` | Baru. Kolomnya sama dengan `penjualan_sintetis_clean.csv`, ditambah `jam` dan `sumber_data` |
| Daftar menu (forecast) | `GET /api/menus` | Sudah ada. Field: `id`, `name`, `kategori`, `price` |
| Ringkasan per periode | `GET /api/dashboard` | Sudah ada |

Query `/api/penjualan/export`, semuanya opsional:

- `startDate` dan `endDate` dengan format `YYYY-MM-DD`.
- `kanal`: `Umum`, `GoFood`, atau `ShopeeFood`.
- `sumberData`: boleh diulang. Untuk data asli saja, pakai `sumberData=aplikasi&sumberData=chat`.
- `format`: `csv` (bawaan) atau `json`.

Hasil CSV-nya bisa langsung dimasukkan ke `read_sales()`.

### 2. Wajib: ubah pemeriksaan `sumber_data` di `read_sales()`

Saat ini `read_sales()` di `data-science/dashboard/sales.py` hanya menerima `primer` dan `sintetis`, jadi semua data dari aplikasi (`aplikasi` dan `chat`) ditolak. Ganti dua pemeriksaan `sumber_data` di fungsi itu dengan:

```python
if "sumber_data" in df and not df.sumber_data.isin(["primer", "sintetis", "aplikasi", "chat"]).all():
    raise ValueError("sumber_data harus primer, sintetis, aplikasi, atau chat.")
if "sumber_data" in df and df.sumber_data.eq("sintetis").any() and df.sumber_data.ne("sintetis").any():
    raise ValueError("Pisahkan data sintetis dari data asli sebelum mengunggah.")
```

Kode ini sudah dites: data asli terbaca, data sintetis tetap terbaca, dan campuran data sintetis dengan data asli tetap ditolak.

### 3. Ambil data dengan login, bukan key bersama

Dasbor di Streamlit Community Cloud bisa dibuka siapa saja. Supaya omzet asli Pak Tommy tidak terbuka untuk umum, dasbor harus login dulu dengan akun aplikasi (owner atau staf):

- Buat form login (email dan password) di Streamlit, lalu simpan sesinya di `st.session_state`.
- Jangan simpan email atau password di repo.
- Alamat server cukup disimpan di `st.secrets`. Minta alamat server produksinya ke FS setelah deploy.

Contoh (sudah dicoba dengan server lokal):

```python
import requests
from sales import read_sales

BASE = "http://localhost:3000/api"  # ganti dengan alamat server produksi


def masuk(email, password):
    sesi = requests.Session()
    sesi.post(f"{BASE}/auth/login", json={"email": email, "password": password}, timeout=30).raise_for_status()
    return sesi


def ambil_penjualan(sesi, **filter):
    url = f"{BASE}/penjualan/export"
    r = sesi.get(url, params=filter, timeout=30)
    if r.status_code == 401:  # token berlaku 1 jam
        sesi.post(f"{BASE}/auth/refresh", timeout=30).raise_for_status()
        r = sesi.get(url, params=filter, timeout=30)
    r.raise_for_status()
    return read_sales(r.content, "penjualan.csv")


sesi = masuk(email, password)
df = ambil_penjualan(sesi, startDate="2026-12-01", endDate="2026-12-31", sumberData=["aplikasi", "chat"])
```

### 4. Perlu diperhatikan

- `read_sales()` membatasi 5 MB dan 50.000 baris. Untuk rentang panjang, ambil per periode.
- `nama_pembeli` di hasil ekspor berisi kanal (`Umum`, `GoFood`, `ShopeeFood`). Di database, kolom ini sekarang bernama `sumber_pesanan`.
- `jam` adalah waktu nota dicatat di aplikasi (WIB). Untuk data `sintetis` atau `primer` hasil impor, isinya jam impor, jadi jangan dipakai untuk heatmap jam.
- Harga menu sekarang minimal Rp1, jadi tidak akan ada lagi subtotal 0 yang membuat `read_sales()` menolak seluruh file.

## Untuk partner FS

- Perubahannya ada di server, ditambah 2 baris di `apps/client/src/components/menu/MenuFormModal.jsx`: validasi harga menu sekarang minimal Rp1. Kalau kamu sedang mengubah file itu, pull `main` dulu supaya tidak konflik.
- Setelah pull, jalankan `npx prisma generate` di `apps/server`. Sejak `nama_pembeli` diganti menjadi `sumber_pesanan`, Prisma Client lama membuat server error 500. Nama variabel database di `.env` sekarang `DATABASE_URL`.
- Dasbor memanggil server dari server Streamlit, bukan dari browser, jadi tidak perlu pengaturan CORS tambahan. Di produksi, server wajib HTTPS karena cookie login memakai `secure`.
- Setelah backend ter-deploy, kirim alamat server produksinya ke tim DS.
