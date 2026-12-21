import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { sortMenusByCategory } from "../../../../src/services/Menus/utils/menuFormatter.js";

const menu = (idMenu, kategori) => ({ idMenu, kategori });

describe("Urutan menu", () => {
  test("dikelompokkan per kategori sesuai menu pertama yang didaftarkan", () => {
    const sorted = sortMenusByCategory([
      menu("M012", "Minuman"),
      menu("M009", "Penyetan"),
      menu("M002", "Soto"),
      menu("M013", "Minuman"),
      menu("M001", "Soto"),
      menu("M010", "Nasi Goreng"),
    ]);

    assert.deepEqual(
      sorted.map((item) => item.idMenu),
      ["M001", "M002", "M009", "M010", "M012", "M013"],
    );
  });

  test("ID empat digit tetap urut setelah tiga digit", () => {
    const sorted = sortMenusByCategory([menu("M1000", "Soto"), menu("M999", "Soto")]);
    assert.deepEqual(sorted.map((item) => item.idMenu), ["M999", "M1000"]);
  });
});
