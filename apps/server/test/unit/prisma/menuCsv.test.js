import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { MENU_CSV_PATH, parseMenuCsv } from "../../../prisma/menuCsv.js";

const HEADER = "id_menu,kategori,nama_menu,harga";
const csv = (...lines) => [HEADER, ...lines].join("\r\n");

describe("seed menu awal dari referensi_menu.csv", () => {
  test("membaca 23 menu referensi DS", async () => {
    const menus = parseMenuCsv(await readFile(MENU_CSV_PATH, "utf8"));

    assert.equal(menus.length, 23);
    assert.deepEqual(menus[0], { idMenu: "M001", kategori: "Soto", namaMenu: "Soto ayam", harga: 10000 });
    assert.deepEqual(menus.at(-1), {
      idMenu: "M023",
      kategori: "Donat",
      namaMenu: "Donat polos / gula halus",
      harga: 5500,
    });
  });

  test("menerima BOM, CRLF, baris kosong, dan kolom berkutip", () => {
    const text = `\uFEFF${csv('M001,Soto,"Soto ayam, kuah ""bening""",10000', "")}\r\n`;

    assert.deepEqual(parseMenuCsv(text), [
      { idMenu: "M001", kategori: "Soto", namaMenu: 'Soto ayam, kuah "bening"', harga: 10000 },
    ]);
  });

  test("menolak header yang berbeda", () => {
    assert.throws(() => parseMenuCsv("id,kategori,nama,harga\nM001,Soto,Soto ayam,10000"), /Header CSV menu/);
  });

  test("melaporkan semua baris yang salah beserta nomornya", () => {
    const text = csv(
      "M001,Soto,Soto ayam,10000",
      "M001,Soto,Soto sapi,14000",
      "M003,Soto,soto AYAM,12000",
      "M004,Soto,Soto babat,0",
      "M005,Soto,Soto koya,9500.5",
      "5,Soto,Soto kudus,9000",
      "M007,Soto,Soto betawi",
    );

    assert.throws(
      () => parseMenuCsv(text),
      (error) => {
        assert.match(error.message, /baris 3: id_menu M001 dipakai lebih dari sekali/);
        assert.match(error.message, /baris 4: nama_menu "soto AYAM" dipakai lebih dari sekali/);
        assert.match(error.message, /baris 5 \(harga\)/);
        assert.match(error.message, /baris 6 \(harga\)/);
        assert.match(error.message, /baris 7: id_menu "5" harus berformat M001/);
        assert.match(error.message, /baris 8: harus 4 kolom, ada 3/);
        assert.doesNotMatch(error.message, /baris 2\b/);
        return true;
      },
    );
  });

  test("menolak CSV tanpa menu", () => {
    assert.throws(() => parseMenuCsv(`${HEADER}\r\n`), /tidak berisi menu/);
  });
});
