import { describe, expect, it } from "vitest";
import {
  biayaTetapRentang, buatPesanan, cariMenu, hitungBalikModal, hitungBep, hppMenu, marginPesanan, ringkas,
} from "./calc";
import { kunciHari } from "./tanggal";

describe("Angka uji HANDOFF.md", () => {
  it("1. HPP Mie Ayam Biasa Rp6.720 dan Jumbo Rp9.570", () => {
    expect(hppMenu(cariMenu("mie-biasa")!)).toBe(6720);
    expect(hppMenu(cariMenu("mie-jumbo")!)).toBe(9570);
  });

  it("2. Satu pesanan online Mie Ayam Biasa", () => {
    const p = buatPesanan({ keranjang: [{ menuId: "mie-biasa", qty: 1 }], kanal: "online", platform: "GoFood" });
    expect(p.sales).toBe(18000);
    expect(p.komisi).toBe(3600);
    expect(p.hpp).toBe(7520);
    expect(marginPesanan(p)).toBe(6880);
  });

  it("3. BEP 1.125 porsi atau Rp16.875.000", () => {
    const bep = hitungBep(9_000_000, 15000, 7000);
    expect(bep).toBe(16_875_000);
    expect(bep! / 15000).toBe(1125);
  });

  it("4. Balik modal 25%", () => {
    expect(hitungBalikModal(0, 15_000_000, 60_000_000)).toBe(0.25);
  });
});

describe("Aturan tambahan", () => {
  it("BEP belum bisa dihitung jika margin nol atau negatif", () => {
    expect(hitungBep(9_000_000, 10000, 10000)).toBeNull();
    expect(hitungBep(9_000_000, 10000, 12000)).toBeNull();
    expect(hitungBep(9_000_000, 0, 0)).toBeNull();
  });

  it("biaya tetap dibebankan ke setiap hari kalender", () => {
    expect(biayaTetapRentang("2026-02-01", "2026-02-28", 9_000_000)).toBe(9_000_000);
    expect(biayaTetapRentang("2026-12-01", "2026-12-31", 9_000_000)).toBe(9_000_000);
    expect(biayaTetapRentang("2026-11-30", "2026-11-30", 9_000_000)).toBe(300_000);
  });

  it("pesanan offline tidak kena komisi dan kemasan", () => {
    const p = buatPesanan({ keranjang: [{ menuId: "mie-biasa", qty: 2 }], kanal: "offline", bayar: "Tunai", diterima: 50000 });
    expect(p.sales).toBe(30000);
    expect(p.komisi).toBe(0);
    expect(p.hpp).toBe(13440);
    expect(p.diterima).toBe(50000);
  });

  it("ringkasan mengabaikan pesanan batal dan menghitung satu pesanan satu customer", () => {
    const w = new Date("2026-12-12T05:00:00Z");
    const a = buatPesanan({ keranjang: [{ menuId: "mie-biasa", qty: 1 }], kanal: "online", waktu: w });
    const b = buatPesanan({ keranjang: [{ menuId: "es-teh", qty: 2 }], kanal: "offline", bayar: "QRIS", waktu: w });
    const c = { ...buatPesanan({ keranjang: [{ menuId: "mie-jumbo", qty: 1 }], kanal: "offline", waktu: w }), status: "batal" as const };
    const r = ringkas([a, b, c], {
      dari: "2026-12-12", sampai: "2026-12-12", tanggalMulai: "2026-12-01", hariIni: "2026-12-12", hariKe: kunciHari,
    });
    expect(r.customer).toBe(2);
    expect(r.dibatalkan).toBe(1);
    expect(r.sales).toBe(26000);
    expect(r.komisi).toBe(3600);
    expect(r.hpp).toBe(7520 + 1200);
    expect(r.biayaTetap).toBe(Math.round(9_000_000 / 31));
    expect(r.profit).toBe(26000 - 3600 - 8720 - Math.round(9_000_000 / 31));
    expect(r.rataSalesMie).toBe(18000);
  });
});
