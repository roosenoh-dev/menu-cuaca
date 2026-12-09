const test = require("node:test");
const assert = require("node:assert/strict");
const { MENU } = require("../js/menu.js");
const { CUACA, klasifikasiCuaca, rekomendasikan } = require("../js/rekomendasi.js");

test("setiap cuaca menghasilkan tepat 3 rekomendasi", () => {
  for (const cuaca of Object.keys(CUACA)) {
    assert.equal(rekomendasikan(MENU, cuaca).length, 3, cuaca);
  }
});

test("maksimal 2 menu dari kategori yang sama", () => {
  for (const cuaca of Object.keys(CUACA)) {
    const hitung = {};
    for (const item of rekomendasikan(MENU, cuaca)) {
      hitung[item.kategori] = (hitung[item.kategori] || 0) + 1;
    }
    for (const n of Object.values(hitung)) assert.ok(n <= 2, cuaca);
  }
});

test("cuaca panas → menu dingin; hujan → menu hangat", () => {
  for (const item of rekomendasikan(MENU, "panas")) assert.notEqual(item.suhu, "panas", item.nama);
  for (const item of rekomendasikan(MENU, "hujan")) assert.equal(item.suhu, "panas", item.nama);
});

test("hasil konsisten untuk input yang sama", () => {
  assert.deepEqual(rekomendasikan(MENU, "berawan"), rekomendasikan(MENU, "berawan"));
});

test("cuaca tak dikenal melempar error", () => {
  assert.throws(() => rekomendasikan(MENU, "salju"));
});

test("klasifikasi kode WMO + suhu", () => {
  assert.equal(klasifikasiCuaca(0, 33), "panas");
  assert.equal(klasifikasiCuaca(0, 27), "cerah");
  assert.equal(klasifikasiCuaca(3, 27), "berawan");
  assert.equal(klasifikasiCuaca(53, 25), "gerimis");
  assert.equal(klasifikasiCuaca(63, 25), "hujan");
  assert.equal(klasifikasiCuaca(95, 25), "badai");
  assert.equal(klasifikasiCuaca(1, 17), "dingin");
  assert.equal(klasifikasiCuaca(45, 22), "dingin");
});

test("data menu valid", () => {
  const ids = new Set();
  for (const item of MENU) {
    assert.ok(!ids.has(item.id), `id ganda: ${item.id}`);
    ids.add(item.id);
    for (const cuaca of Object.keys(CUACA)) {
      assert.ok(Number.isInteger(item.cocok[cuaca]), `${item.id} tanpa skor ${cuaca}`);
    }
  }
});
