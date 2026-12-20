import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { buildPengeluaranRecords } from "../../../../src/services/Catatan/utils/pengeluaranBuilder.js";

describe("Builder pengeluaran", () => {
  test("satu item menghasilkan batchId null", () => {
    const { batchId, records } = buildPengeluaranRecords({
      tanggal: "2026-04-01",
      kategori: "Bahan Baku",
      items: [{ item: "Beras", harga: 50000, keterangan: "" }],
      userId: "USR-001",
    });

    assert.equal(batchId, null);
    assert.equal(records.length, 1);
    assert.equal(records[0].batchId, null);
    assert.equal(records[0].userId, "USR-001");
    assert.equal(records[0].namaItem, "Beras");
    assert.equal(records[0].keterangan, null);
    assert.equal(records[0].total, 50000);
    assert.equal(records[0].sumberData, "aplikasi");
    assert.match(records[0].idPengeluaran, /^PG-/);
  });

  test("banyak item berbagi batchId dan mendukung sumberData khusus", () => {
    const { batchId, records } = buildPengeluaranRecords({
      tanggal: "2026-04-02",
      kategori: "Operasional",
      items: [
        { item: "Gas", harga: 22000, keterangan: "LPG 3kg" },
        { item: "Listrik", harga: 100000 },
      ],
      sumberData: "chatbot",
    });

    assert.match(batchId, /^BATCH-/);
    assert.equal(records.length, 2);
    assert.equal(records[0].batchId, batchId);
    assert.equal(records[1].batchId, batchId);
    assert.notEqual(records[0].idPengeluaran, records[1].idPengeluaran);
    assert.equal(records[0].keterangan, "LPG 3kg");
    assert.equal(records[1].keterangan, null);
    assert.equal(records[0].sumberData, "chatbot");
    assert.equal(records[1].sumberData, "chatbot");
  });
});
