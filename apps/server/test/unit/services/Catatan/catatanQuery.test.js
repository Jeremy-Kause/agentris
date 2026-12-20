import { describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  buildCatatanWhere,
  buildPaginationMeta,
  resolvePagination,
} from "../../../../src/services/Catatan/utils/catatanQuery.js";
import { catatanListQuerySchema } from "../../../../src/services/Catatan/validation/schema.js";

describe("Filter dan pagination catatan", () => {
  test("kanal memakai kolom sesuai tabel", () => {
    assert.deepEqual(buildCatatanWhere({ kanal: "GoFood" }, "sumberPesanan"), {
      sumberPesanan: "GoFood",
    });
    assert.deepEqual(buildCatatanWhere({ kanal: "GoFood" }, "kategori"), {
      kategori: "GoFood",
    });
    assert.deepEqual(buildCatatanWhere({}, "kategori"), {});
  });

  test("tanpa page dan limit semua data dikirim; dengan salah satunya dibagi per halaman", () => {
    assert.equal(resolvePagination({}), null);
    assert.deepEqual(resolvePagination({ page: 3 }), { page: 3, limit: 20, skip: 40, take: 20 });
    assert.deepEqual(resolvePagination({ limit: 5 }), { page: 1, limit: 5, skip: 0, take: 5 });
    assert.deepEqual(buildPaginationMeta({ page: 2, limit: 5 }, 11), {
      page: 2,
      limit: 5,
      total: 11,
      totalPages: 3,
    });
  });

  test("validasi query: kanal resmi, page >= 1, limit 1-100", () => {
    const check = (query) =>
      catatanListQuerySchema.validate(query, { abortEarly: false, allowUnknown: false }).error;

    assert.equal(check({ kanal: "ShopeeFood", page: 2, limit: 100 }), undefined);
    assert.ok(check({ kanal: "Tokopedia" }));
    assert.ok(check({ page: 0 }));
    assert.ok(check({ limit: 101 }));
    assert.ok(check({ limit: 0 }));
  });
});
