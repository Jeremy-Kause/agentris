import { describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  addMenuSchema,
  menuQuerySchema,
  updateMenuSchema,
} from "../../../../src/services/Menus/validation/schema.js";

describe("Validasi query menu", () => {
  test("menerima search, kategori, dan aktif valid serta menolak aktif tidak valid", () => {
    const validate = (query) =>
      menuQuerySchema.validate(query, {
        abortEarly: false,
        allowUnknown: false,
        stripUnknown: true,
      });

    const valid = validate({ search: "  Soto  ", kategori: "Makanan", aktif: "true" });
    assert.equal(valid.error, undefined);
    assert.deepEqual(valid.value, { search: "Soto", kategori: "Makanan", aktif: true });

    const validFalse = validate({ aktif: "false" });
    assert.equal(validFalse.error, undefined);
    assert.deepEqual(validFalse.value, { aktif: false });

    const invalid = validate({ aktif: "bukan-boolean" });
    assert.ok(invalid.error);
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
