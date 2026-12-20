import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { changePasswordSchema } from "../../../../src/services/Users/validation/schema.js";

const check = (body) => changePasswordSchema.validate(body, { abortEarly: false });

describe("Skema ganti password", () => {
  test("menerima password baru 8 karakter yang berbeda", () => {
    assert.equal(check({ passwordLama: "Password123", passwordBaru: "warungtris88" }).error, undefined);
  });

  test("menolak password baru kurang dari 8 karakter", () => {
    assert.ok(check({ passwordLama: "Password123", passwordBaru: "abc" }).error);
  });

  test("menolak password baru yang sama dengan yang lama", () => {
    const { error } = check({ passwordLama: "Password123", passwordBaru: "Password123" });
    assert.match(error.message, /berbeda dari password sekarang/);
  });

  test("menolak isian yang kosong", () => {
    assert.ok(check({ passwordBaru: "warungtris88" }).error);
    assert.ok(check({ passwordLama: "Password123" }).error);
  });
});
