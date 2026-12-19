import { describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  PENJUALAN_EXPORT_COLUMNS,
  buildExportFilename,
  toCsv,
  toPenjualanExportRows,
} from "../src/services/Catatan/utils/penjualanExport.js";
import { buildCatatanWhere } from "../src/services/Catatan/utils/catatanQuery.js";
import { penjualanExportQuerySchema } from "../src/services/Catatan/validation/schema.js";
import { addMenuSchema, updateMenuSchema } from "../src/services/Menus/validation/schema.js";

const nota = {
  idTransaksi: "PJ-7K3P9X2A",
  tanggal: new Date("2026-12-18T00:00:00.000Z"),
  sumberPesanan: "GoFood",
  totalTransaksi: 23000,
  sumberData: "chat",
  createdAt: new Date("2026-12-18T05:20:00.000Z"),
  details: [
    { idDetail: "PJ-7K3P9X2A-01", namaMenu: "Soto ayam", jumlah: 2, hargaSatuan: 10000, subtotal: 20000 },
    { idDetail: "PJ-7K3P9X2A-02", namaMenu: "Teh es", jumlah: 1, hargaSatuan: 3000, subtotal: 3000 },
  ],
};

const parseQuery = (query) => penjualanExportQuerySchema.validate(query, { stripUnknown: true });

describe("Ekspor penjualan", () => {
  test("satu baris per rincian dengan kolom CSV milik DS", () => {
    const rows = toPenjualanExportRows([nota]);

    assert.equal(rows.length, 2);
    assert.deepEqual(Object.keys(rows[0]), PENJUALAN_EXPORT_COLUMNS);
    assert.deepEqual(rows[0], {
      id_transaksi: "PJ-7K3P9X2A",
      tanggal: "2026-12-18",
      nama_pembeli: "GoFood",
      jenis_makanan: "Soto ayam",
      jumlah: 2,
      harga_satuan: 10000,
      subtotal: 20000,
      id_detail: "PJ-7K3P9X2A-01",
      total_transaksi: 23000,
      jam: "12:20",
      sumber_data: "chat",
    });
    assert.equal(rows[1].total_transaksi, 23000);
  });

  test("nota tanpa rincian tidak menghasilkan baris", () => {
    assert.deepEqual(toPenjualanExportRows([{ ...nota, details: [] }]), []);
  });

  test("CSV memakai header, CRLF, dan tanda kutip untuk koma, kutip, dan baris baru", () => {
    const csv = toCsv(
      [
        { a: "Soto, ayam", b: 'Es "jeruk"' },
        { a: "baris\nbaru", b: 5 },
      ],
      ["a", "b"],
    );

    assert.equal(csv, 'a,b\r\n"Soto, ayam","Es ""jeruk"""\r\n"baris\nbaru",5\r\n');
  });

  test("CSV kosong tetap berisi header", () => {
    assert.equal(toCsv([], PENJUALAN_EXPORT_COLUMNS), `${PENJUALAN_EXPORT_COLUMNS.join(",")}\r\n`);
  });

  test("nama file mengikuti rentang tanggal", () => {
    assert.equal(buildExportFilename({ startDate: "2026-12-01", endDate: "2026-12-19" }), "penjualan_2026-12-01_2026-12-19.csv");
    assert.equal(buildExportFilename({}), "penjualan_awal_akhir.csv");
  });
});

describe("Query ekspor penjualan", () => {
  test("format bawaan CSV, sumberData tunggal menjadi daftar", () => {
    const { error, value } = parseQuery({ sumberData: "aplikasi" });

    assert.equal(error, undefined);
    assert.equal(value.format, "csv");
    assert.deepEqual(value.sumberData, ["aplikasi"]);
  });

  test("sumberData bisa diulang dan dipakai sebagai filter in", () => {
    const { error, value } = parseQuery({ sumberData: ["aplikasi", "chat"], format: "json", kanal: "GoFood" });

    assert.equal(error, undefined);
    assert.deepEqual(buildCatatanWhere(value, "sumberPesanan"), {
      sumberData: { in: ["aplikasi", "chat"] },
      sumberPesanan: "GoFood",
    });
  });

  test("format, sumberData, dan kanal yang tidak dikenal ditolak", () => {
    for (const query of [
      { format: "xlsx" },
      { sumberData: "manual" },
      { sumberData: ["chat", "chat"] },
      { kanal: "Tokopedia" },
      { startDate: "18-12-2026" },
    ]) {
      assert.ok(parseQuery(query).error, JSON.stringify(query));
    }
  });
});

describe("Harga menu", () => {
  test("minimal Rp1 saat menambah dan mengubah menu", () => {
    const base = { name: "Es jeruk", kategori: "Minuman" };

    assert.ok(addMenuSchema.validate({ ...base, price: 0 }).error);
    assert.equal(addMenuSchema.validate({ ...base, price: 1 }).error, undefined);
    assert.ok(updateMenuSchema.validate({ price: 0 }).error);
    assert.equal(updateMenuSchema.validate({ price: 5000 }).error, undefined);
  });
});
