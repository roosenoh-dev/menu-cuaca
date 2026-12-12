"use client";

import { useMemo, useState } from "react";
import { hitungBalikModal, ringkas, type Ringkasan } from "@/lib/calc";
import { buatDataContoh } from "@/lib/contoh";
import { PENGATURAN } from "@/lib/data";
import { angka, persen, rupiah, tanggalPendek } from "@/lib/format";
import { gantiSemua, hapusSemua, useKeadaan } from "@/lib/store";
import { awalBulan, geserHari, hariDalamBulan, kunciHari, rentangHari } from "@/lib/tanggal";

type Periode = "hari" | "7hari" | "bulan" | "semua";
const PERIODE: { id: Periode; label: string }[] = [
  { id: "hari", label: "Hari ini" },
  { id: "7hari", label: "7 hari" },
  { id: "bulan", label: "Bulan ini" },
  { id: "semua", label: "Sejak mulai" },
];

function Kartu({ judul, nilai, catatan, nada }: { judul: string; nilai: string; catatan?: string; nada?: "baik" | "buruk" }) {
  const warna = nada === "baik" ? "text-green-700" : nada === "buruk" ? "text-red-700" : "text-arang";
  return (
    <div className="rounded-2xl border border-kuah-100 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{judul}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${warna}`}>{nilai}</p>
      {catatan && <p className="mt-1 text-xs text-stone-500">{catatan}</p>}
    </div>
  );
}

function Baris({ label, nilai, tebal, kurang }: { label: string; nilai: number; tebal?: boolean; kurang?: boolean }) {
  return (
    <div className={`flex justify-between py-2 ${tebal ? "border-t border-kuah-200 font-bold" : ""}`}>
      <span>{label}</span>
      <span className={`tabular-nums ${tebal && nilai < 0 ? "text-red-700" : ""}`}>
        {kurang && nilai > 0 ? "−" : ""}
        {rupiah(nilai)}
      </span>
    </div>
  );
}

export default function Laporan() {
  const keadaan = useKeadaan();
  const [periode, setPeriode] = useState<Periode>("hari");

  const hasil = useMemo(() => {
    if (!keadaan) return null;
    const hariIni = kunciHari(new Date());
    const { pesanan, tanggalMulai } = keadaan;
    const dari =
      periode === "hari" ? hariIni
      : periode === "7hari" ? geserHari(hariIni, -6)
      : periode === "bulan" ? awalBulan(hariIni)
      : tanggalMulai;
    const dasar = { tanggalMulai, hariIni, hariKe: kunciHari };
    const r = ringkas(pesanan, { ...dasar, dari, sampai: hariIni });
    const sejakMulai = ringkas(pesanan, { ...dasar, dari: tanggalMulai, sampai: hariIni });
    const harian = rentangHari(dari < tanggalMulai ? tanggalMulai : dari, hariIni)
      .reverse()
      .map((h) => ({ hari: h, r: ringkas(pesanan, { ...dasar, dari: h, sampai: h }) }));
    return { r, sejakMulai, harian, dari, hariIni, tanggalMulai, jumlahPesanan: pesanan.length };
  }, [keadaan, periode]);

  if (!keadaan || !hasil) return <p className="text-stone-500">Memuat laporan…</p>;

  const { r, sejakMulai, harian, hariIni, tanggalMulai } = hasil;
  const balik = hitungBalikModal(PENGATURAN.profitSebelumnya, sejakMulai.profit, PENGATURAN.modalAwal);

  function isiContoh() {
    if (keadaan!.pesanan.length > 0 && !confirm("Ganti semua pesanan di browser ini dengan data contoh 14 hari?")) return;
    const { pesanan, tanggalMulai } = buatDataContoh(14);
    gantiSemua(pesanan, tanggalMulai);
  }

  function hapus() {
    if (confirm("Hapus semua pesanan di browser ini? Tindakan ini tidak bisa dibatalkan.")) hapusSemua();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Laporan pemilik</h1>
          <p className="text-sm text-stone-600">
            {hasil.dari === hariIni ? tanggalPendek(hariIni) : `${tanggalPendek(hasil.dari < tanggalMulai ? tanggalMulai : hasil.dari)} – ${tanggalPendek(hariIni)}`}
            {" · "}mulai dicatat {tanggalPendek(tanggalMulai)}
          </p>
        </div>
        <div className="flex gap-1 rounded-full bg-white p-1 ring-1 ring-kuah-200" role="tablist">
          {PERIODE.map((p) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={periode === p.id}
              onClick={() => setPeriode(p.id)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${periode === p.id ? "bg-arang text-white" : "text-arang hover:bg-kuah-100"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Kartu judul="Sales" nilai={rupiah(r.sales)} catatan={r.dibatalkan ? `${r.dibatalkan} pesanan batal tidak dihitung` : undefined} />
        <Kartu judul="Profit" nilai={rupiah(r.profit)} nada={r.profit >= 0 ? "baik" : "buruk"} catatan={`setelah biaya tetap ${r.jumlahHari} hari`} />
        <Kartu judul="Jumlah customer" nilai={angka(r.customer)} catatan="1 pesanan = 1 customer" />
        <Kartu
          judul="BEP sebulan"
          nilai={r.bep === null ? "Belum bisa dihitung" : rupiah(r.bep)}
          catatan={
            r.bep === null
              ? r.sales === 0 ? "belum ada penjualan" : "margin nol atau negatif"
              : r.bepPorsiHari === null ? "porsi/hari: belum ada mie terjual" : `≈ ${angka(Math.ceil(r.bepPorsiHari))} porsi mie per hari`
          }
        />
        <Kartu judul="Balik modal" nilai={persen(balik)} nada={balik >= 0 ? "baik" : "buruk"} catatan={`dari modal ${rupiah(PENGATURAN.modalAwal)}`} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-kuah-100 bg-white p-5 shadow-sm">
          <h2 className="mb-2 font-bold">Rincian profit</h2>
          <div className="text-sm">
            <Baris label="Sales" nilai={r.sales} />
            <Baris label="Komisi aplikasi online" nilai={r.komisi} kurang />
            <Baris label="HPP (bahan + kemasan online)" nilai={r.hpp} kurang />
            <Baris label="Margin kontribusi" nilai={r.margin} tebal />
            <Baris label={`Biaya tetap (${r.jumlahHari} hari kalender)`} nilai={r.biayaTetap} kurang />
            <Baris label="Profit" nilai={r.profit} tebal />
          </div>
          <p className="mt-3 text-xs text-stone-500">
            Biaya tetap {rupiah(PENGATURAN.biayaTetapBulanan)}/bulan dibagi jumlah hari di bulan itu
            ({rupiah(PENGATURAN.biayaTetapBulanan / hariDalamBulan(hariIni))}/hari bulan ini), dihitung setiap hari termasuk hari libur.
          </p>
        </section>

        <section className="rounded-2xl border border-kuah-100 bg-white p-5 shadow-sm">
          <h2 className="mb-2 font-bold">Balik modal</h2>
          <div className="h-4 overflow-hidden rounded-full bg-kuah-100">
            <div className="h-full rounded-full bg-kuah-600 transition-all" style={{ width: `${Math.min(100, Math.max(0, balik * 100))}%` }} />
          </div>
          <div className="mt-3 text-sm">
            <Baris label="Profit sebelumnya" nilai={PENGATURAN.profitSebelumnya} />
            <Baris label={`Profit sejak ${tanggalPendek(tanggalMulai)}`} nilai={sejakMulai.profit} />
            <Baris label="Modal awal" nilai={PENGATURAN.modalAwal} />
            <div className="flex justify-between border-t border-kuah-200 py-2 font-bold">
              <span>Sudah kembali</span>
              <span className="tabular-nums">{persen(balik)}</span>
            </div>
          </div>
          <BepInfo r={r} />
        </section>
      </div>

      <section className="rounded-2xl border border-kuah-100 bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-bold">Per hari</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="py-2 pr-3">Tanggal</th>
                <th className="py-2 pr-3 text-right">Customer</th>
                <th className="py-2 pr-3 text-right">Sales</th>
                <th className="py-2 pr-3 text-right">Margin</th>
                <th className="py-2 text-right">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-kuah-100">
              {harian.map(({ hari, r: h }) => (
                <tr key={hari} className={h.customer === 0 ? "text-stone-400" : ""}>
                  <td className="py-2 pr-3">{tanggalPendek(hari)}{h.customer === 0 && " · tidak ada penjualan"}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{angka(h.customer)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{rupiah(h.sales)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{rupiah(h.margin)}</td>
                  <td className={`py-2 text-right font-semibold tabular-nums ${h.profit < 0 ? "text-red-700" : "text-green-700"}`}>{rupiah(h.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-kuah-200 p-4 text-sm">
        <span className="flex-1 text-stone-600">
          {angka(hasil.jumlahPesanan)} pesanan tersimpan di browser ini. Untuk demo, isi data contoh 14 hari.
        </span>
        <button onClick={isiContoh} className="rounded-xl bg-kuah-100 px-4 py-2 font-semibold text-kuah-700 hover:bg-kuah-200">
          Isi data contoh
        </button>
        <button onClick={hapus} className="rounded-xl px-4 py-2 font-semibold text-red-700 hover:bg-red-50">
          Hapus semua
        </button>
      </section>
    </div>
  );
}

function BepInfo({ r }: { r: Ringkasan }) {
  if (r.bep === null) return null;
  const rasio = r.margin / r.sales;
  return (
    <p className="mt-3 text-xs text-stone-500">
      Margin {persen(rasio)} dari Sales, jadi BEP = {rupiah(PENGATURAN.biayaTetapBulanan)} ÷ {persen(rasio)} = {rupiah(r.bep)} sebulan.
      {r.rataSalesMie !== null && r.bepPorsiHari !== null &&
        ` Dengan rata-rata ${rupiah(r.rataSalesMie)} per porsi mie, perlu ≈ ${angka(Math.ceil(r.bepPorsiHari))} porsi per hari.`}
    </p>
  );
}

