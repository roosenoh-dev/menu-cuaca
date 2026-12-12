"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { buatPesanan, cariMenu, hargaMenu, type IsiKeranjang, type Kanal } from "@/lib/calc";
import { KATEGORI, MENU, METODE_BAYAR, PLATFORM, type Kategori, type MetodeBayar, type Platform } from "@/lib/data";
import { jam, rupiah } from "@/lib/format";
import { batalkanPesanan, simpanPesanan, useKeadaan } from "@/lib/store";
import { kunciHari } from "@/lib/tanggal";

const IKON: Record<Kategori, string> = { "Mie Ayam": "🍜", Tambahan: "🥟", Minuman: "🥤" };

function Pilihan<T extends string>({
  label,
  nilai,
  opsi,
  onPilih,
  tampil = (v) => v,
}: {
  label: string;
  nilai: T | null;
  opsi: readonly T[];
  onPilih: (v: T) => void;
  tampil?: (v: T) => string;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${opsi.length}, minmax(0, 1fr))` }}>
        {opsi.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={nilai === o}
            onClick={() => onPilih(o)}
            className={`rounded-xl border px-2 py-2.5 text-sm font-semibold transition ${
              nilai === o
                ? "border-kuah-600 bg-kuah-600 text-white"
                : "border-kuah-200 bg-white text-arang hover:border-kuah-500"
            }`}
          >
            {tampil(o)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Pos() {
  const keadaan = useKeadaan();
  const [kategori, setKategori] = useState<Kategori>("Mie Ayam");
  const [keranjang, setKeranjang] = useState<IsiKeranjang[]>([]);
  const [kanal, setKanal] = useState<Kanal>("offline");
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [bayar, setBayar] = useState<MetodeBayar | null>("Tunai");
  const [diterimaTeks, setDiterimaTeks] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);

  const total = keranjang.reduce((t, k) => t + hargaMenu(cariMenu(k.menuId)!, kanal) * k.qty, 0);
  const jumlahItem = keranjang.reduce((t, k) => t + k.qty, 0);
  const diterima = diterimaTeks === "" ? null : Number(diterimaTeks.replace(/\D/g, ""));
  const tunai = kanal === "offline" && bayar === "Tunai";
  const kembalian = tunai && diterima !== null ? diterima - total : null;

  const kurang =
    keranjang.length === 0
      ? "Keranjang masih kosong"
      : kanal === "online" && !platform
        ? "Pilih aplikasi pesan antar"
        : kanal === "offline" && !bayar
          ? "Pilih metode bayar"
          : tunai && diterima !== null && diterima < total
            ? "Uang diterima kurang"
            : null;

  const hariIni = keadaan ? kunciHari(new Date()) : null;
  const pesananHariIni = useMemo(
    () => (keadaan && hariIni ? keadaan.pesanan.filter((p) => kunciHari(p.waktu) === hariIni).reverse() : []),
    [keadaan, hariIni],
  );
  const aktifHariIni = pesananHariIni.filter((p) => p.status === "selesai");

  function tambah(menuId: string, delta = 1) {
    setPesan(null);
    setKeranjang((k) => {
      const ada = k.find((x) => x.menuId === menuId);
      if (!ada) return delta > 0 ? [...k, { menuId, qty: delta }] : k;
      return k.map((x) => (x.menuId === menuId ? { ...x, qty: x.qty + delta } : x)).filter((x) => x.qty > 0);
    });
  }

  function pilihKanal(k: Kanal) {
    setKanal(k);
    if (k === "offline" && !bayar) setBayar("Tunai");
  }

  function simpan() {
    if (kurang) return;
    const p = buatPesanan({ keranjang, kanal, platform, bayar, diterima: tunai ? (diterima ?? total) : null });
    simpanPesanan(p);
    const info = tunai && kembalian ? ` · kembalian ${rupiah(kembalian)}` : "";
    setPesan(`Pesanan ${rupiah(p.sales)} tersimpan${info}`);
    setKeranjang([]);
    setDiterimaTeks("");
    setPlatform(null);
  }

  const daftar = MENU.filter((m) => m.kategori === kategori);
  const uangCepat = [...new Set([total, 20000, 50000, 100000].filter((n) => n >= total && n > 0))];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
      {/* Menu */}
      <section aria-label="Menu">
        <div className="mb-4 flex gap-2 overflow-x-auto" role="tablist">
          {KATEGORI.map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={kategori === k}
              onClick={() => setKategori(k)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                kategori === k ? "bg-arang text-white" : "bg-white text-arang ring-1 ring-kuah-200 hover:ring-kuah-500"
              }`}
            >
              <span aria-hidden>{IKON[k]}</span>
              {k}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {daftar.map((m) => {
            const qty = keranjang.find((k) => k.menuId === m.id)?.qty ?? 0;
            return (
              <button
                key={m.id}
                onClick={() => tambah(m.id)}
                className={`relative flex flex-col overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition active:scale-[.98] ${
                  qty > 0 ? "border-kuah-500 ring-2 ring-kuah-200" : "border-kuah-100 hover:border-kuah-500"
                }`}
              >
                <span className="relative block aspect-[4/3] w-full bg-kuah-100">
                  {m.foto ? (
                    <Image
                      src={m.foto}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
                      className="object-cover"
                    />
                  ) : (
                    <span aria-hidden className="grid h-full place-items-center text-4xl">
                      {IKON[m.kategori]}
                    </span>
                  )}
                </span>
                <span className="flex flex-1 flex-col justify-between gap-1 p-3">
                  <span className="font-semibold leading-tight">{m.nama}</span>
                  <span className="text-lg font-bold text-kuah-700">{rupiah(hargaMenu(m, kanal))}</span>
                </span>
                {qty > 0 && (
                  <span className="absolute right-2 top-2 grid h-8 min-w-8 place-items-center rounded-full bg-kuah-600 px-2 text-sm font-bold text-white shadow ring-2 ring-white">
                    {qty}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-stone-500">
          Harga {kanal === "online" ? "online" : "di tempat"} ditampilkan. Ketuk menu untuk menambah ke keranjang.
        </p>
      </section>

      {/* Keranjang */}
      <aside
        aria-label="Keranjang"
        className="lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
      >
        <div className="flex flex-col gap-4 rounded-3xl border border-kuah-200 bg-white p-5 shadow-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-bold">Keranjang</h2>
            {keranjang.length > 0 && (
              <button
                onClick={() => setKeranjang([])}
                className="text-xs font-semibold text-stone-500 hover:text-red-700"
              >
                Kosongkan
              </button>
            )}
          </div>

          <Pilihan<Kanal>
            label="Jenis pesanan"
            nilai={kanal}
            opsi={["offline", "online"]}
            onPilih={pilihKanal}
            tampil={(k) => (k === "online" ? "Online" : "Offline")}
          />
          {kanal === "online" ? (
            <Pilihan label="Aplikasi" nilai={platform} opsi={PLATFORM} onPilih={setPlatform} />
          ) : (
            <Pilihan label="Pembayaran" nilai={bayar} opsi={METODE_BAYAR} onPilih={setBayar} />
          )}

          {keranjang.length === 0 ? (
            <p className="rounded-xl bg-kuah-50 p-4 text-center text-sm text-stone-500">Belum ada item.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {keranjang.map((k) => {
                const m = cariMenu(k.menuId)!;
                return (
                  <li key={k.menuId} className="flex items-center gap-2">
                    <span className="flex-1 text-sm">
                      <span className="font-medium">{m.nama}</span>
                      <span className="block text-xs text-stone-500">{rupiah(hargaMenu(m, kanal))}</span>
                    </span>
                    <button
                      aria-label={`Kurangi ${m.nama}`}
                      onClick={() => tambah(k.menuId, -1)}
                      className="h-9 w-9 rounded-lg bg-kuah-100 text-lg font-bold text-kuah-700"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-semibold tabular-nums">{k.qty}</span>
                    <button
                      aria-label={`Tambah ${m.nama}`}
                      onClick={() => tambah(k.menuId)}
                      className="h-9 w-9 rounded-lg bg-kuah-100 text-lg font-bold text-kuah-700"
                    >
                      +
                    </button>
                    <span className="w-20 text-right text-sm font-semibold tabular-nums">
                      {rupiah(hargaMenu(m, kanal) * k.qty)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="flex items-baseline justify-between border-t border-kuah-100 pt-3">
            <span className="text-sm text-stone-600">Total · {jumlahItem} item</span>
            <span className="text-2xl font-bold tabular-nums">{rupiah(total)}</span>
          </div>

          {tunai && keranjang.length > 0 && (
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-stone-500" htmlFor="diterima">
                Uang diterima
              </label>
              <input
                id="diterima"
                inputMode="numeric"
                placeholder={`Kosongkan jika uang pas (${rupiah(total)})`}
                value={diterima === null ? "" : diterima.toLocaleString("id-ID")}
                onChange={(e) => setDiterimaTeks(e.target.value)}
                className="rounded-xl border border-kuah-200 px-3 py-2.5 tabular-nums outline-none focus:border-kuah-500"
              />
              <div className="flex flex-wrap gap-2">
                {uangCepat.map((n) => (
                  <button
                    key={n}
                    onClick={() => setDiterimaTeks(String(n))}
                    className="rounded-lg bg-kuah-100 px-3 py-1.5 text-xs font-semibold text-kuah-700"
                  >
                    {n === total ? "Uang pas" : rupiah(n)}
                  </button>
                ))}
              </div>
              {kembalian !== null && kembalian >= 0 && (
                <p className="text-sm">
                  Kembalian: <strong className="tabular-nums">{rupiah(kembalian)}</strong>
                </p>
              )}
            </div>
          )}

          <button
            onClick={simpan}
            disabled={!!kurang || !keadaan}
            className="rounded-2xl bg-kuah-600 py-4 text-lg font-bold text-white shadow transition enabled:hover:bg-kuah-700 disabled:bg-stone-300 disabled:text-stone-500"
          >
            Simpan pesanan
          </button>
          {kurang && keranjang.length > 0 && <p className="-mt-2 text-center text-xs text-stone-500">{kurang}</p>}
          {pesan && (
            <p role="status" className="rounded-xl bg-green-50 p-3 text-center text-sm font-semibold text-green-800">
              ✓ {pesan}
            </p>
          )}
        </div>
      </aside>

      {/* Pesanan hari ini */}
      <section aria-label="Pesanan hari ini" className="lg:col-start-1">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-bold">Pesanan hari ini</h2>
          <span className="text-sm text-stone-600">
            {aktifHariIni.length} pesanan · {rupiah(aktifHariIni.reduce((t, p) => t + p.sales, 0))}
          </span>
        </div>
        {!keadaan ? (
          <p className="text-sm text-stone-500">Memuat…</p>
        ) : pesananHariIni.length === 0 ? (
          <p className="rounded-xl border border-dashed border-kuah-200 p-4 text-sm text-stone-500">
            Belum ada pesanan hari ini.
          </p>
        ) : (
          <ul className="divide-y divide-kuah-100 rounded-2xl border border-kuah-100 bg-white">
            {pesananHariIni.slice(0, 8).map((p) => (
              <li
                key={p.id}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm ${p.status === "batal" ? "opacity-50" : ""}`}
              >
                <span className="w-12 tabular-nums text-stone-500">{jam(p.waktu)}</span>
                <span className="flex-1 truncate">
                  {p.baris.map((b) => `${b.qty}× ${b.nama}`).join(", ")}
                  <span className="block text-xs text-stone-500">
                    {p.kanal === "online" ? `Online · ${p.platform ?? "-"}` : `Offline · ${p.bayar ?? "-"}`}
                    {p.status === "batal" && " · DIBATALKAN"}
                  </span>
                </span>
                <span className={`font-semibold tabular-nums ${p.status === "batal" ? "line-through" : ""}`}>
                  {rupiah(p.sales)}
                </span>
                {p.status === "selesai" && (
                  <button
                    onClick={() => {
                      if (confirm(`Batalkan pesanan ${rupiah(p.sales)} pukul ${jam(p.waktu)}?`)) batalkanPesanan(p.id);
                    }}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Batalkan
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
