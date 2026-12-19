import { formatDateOnly, formatTimeWib } from '../../../utils/date.js'

// Nama dan urutan kolom mengikuti penjualan_sintetis_clean.csv milik tim DS
// (docs/DATA_DICTIONARY.md), ditambah jam dan sumber_data, supaya hasil ekspor
// bisa langsung dibaca dasbor Streamlit. nama_pembeli berisi sumberPesanan.
export const PENJUALAN_EXPORT_COLUMNS = [
  'id_transaksi',
  'tanggal',
  'nama_pembeli',
  'jenis_makanan',
  'jumlah',
  'harga_satuan',
  'subtotal',
  'id_detail',
  'total_transaksi',
  'jam',
  'sumber_data',
]

// Satu baris per rincian menu. total_transaksi diulang di setiap rincian nota.
export const toPenjualanExportRows = (penjualanList) =>
  penjualanList.flatMap((p) =>
    (p.details || []).map((d) => ({
      id_transaksi: p.idTransaksi,
      tanggal: formatDateOnly(p.tanggal),
      nama_pembeli: p.sumberPesanan,
      jenis_makanan: d.namaMenu,
      jumlah: d.jumlah,
      harga_satuan: d.hargaSatuan,
      subtotal: d.subtotal,
      id_detail: d.idDetail,
      total_transaksi: p.totalTransaksi,
      jam: formatTimeWib(p.createdAt),
      sumber_data: p.sumberData,
    })),
  )

// Nilai berisi koma, tanda kutip, atau baris baru dibungkus tanda kutip (RFC 4180).
const escapeCsvValue = (value) => {
  const text = String(value ?? '')
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export const toCsv = (rows, columns) =>
  [columns, ...rows.map((row) => columns.map((column) => row[column]))]
    .map((values) => values.map(escapeCsvValue).join(','))
    .join('\r\n') + '\r\n'

export const buildExportFilename = ({ startDate, endDate } = {}) =>
  `penjualan_${startDate ?? 'awal'}_${endDate ?? 'akhir'}.csv`
