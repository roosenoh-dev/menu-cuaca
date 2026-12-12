import {
  BAHAN, MENU, PENGATURAN,
  type Bahan, type Kategori, type MenuItem, type MetodeBayar, type Pengaturan, type Platform,
} from "./data";
import { hariDalamBulan, rentangHari } from "./tanggal";

export type Kanal = "offline" | "online";

export interface BarisPesanan {
  menuId: string;
  nama: string;
  kategori: Kategori;
  qty: number;
  /** Harga jual per porsi saat transaksi (disalin, bukan dirujuk). */
  harga: number;
  /** HPP bahan per porsi saat transaksi, tanpa kemasan. */
  hpp: number;
}

export interface Pesanan {
  id: string;
  /** Waktu ISO 8601. */
  waktu: string;
  kanal: Kanal;
  platform: Platform | null;
  bayar: MetodeBayar | null;
  /** Uang yang diterima, untuk pembayaran tunai. */
  diterima: number | null;
  baris: BarisPesanan[];
  sales: number;
  komisi: number;
  /** HPP total pesanan, termasuk kemasan online. */
  hpp: number;
  status: "selesai" | "batal";
  dibatalkanPada?: string;
}

const PETA_BAHAN = new Map(BAHAN.map((b) => [b.id, b]));
const PETA_MENU = new Map(MENU.map((m) => [m.id, m]));

export function cariMenu(id: string): MenuItem | undefined {
  return PETA_MENU.get(id);
}

/** HPP satu porsi = Σ (takaran × harga bahan). Kemasan dihitung per pesanan. */
export function hppMenu(menu: MenuItem, bahan: Map<string, Bahan> = PETA_BAHAN): number {
  return menu.resep.reduce((total, r) => {
    const b = bahan.get(r.bahan);
    if (!b) throw new Error(`Bahan tidak dikenal: ${r.bahan}`);
    return total + r.takaran * b.harga;
  }, 0);
}

export function hargaMenu(menu: MenuItem, kanal: Kanal): number {
  return kanal === "online" ? menu.hargaOnline : menu.harga;
}

export interface IsiKeranjang {
  menuId: string;
  qty: number;
}

export interface DataPesananBaru {
  keranjang: IsiKeranjang[];
  kanal: Kanal;
  platform?: Platform | null;
  bayar?: MetodeBayar | null;
  diterima?: number | null;
  id?: string;
  waktu?: Date;
}

/** Membuat pesanan dengan harga, HPP, dan komisi disalin saat transaksi. */
export function buatPesanan(data: DataPesananBaru, atur: Pengaturan = PENGATURAN): Pesanan {
  const baris: BarisPesanan[] = data.keranjang
    .filter((k) => k.qty > 0)
    .map((k) => {
      const menu = cariMenu(k.menuId);
      if (!menu) throw new Error(`Menu tidak dikenal: ${k.menuId}`);
      return {
        menuId: menu.id,
        nama: menu.nama,
        kategori: menu.kategori,
        qty: k.qty,
        harga: hargaMenu(menu, data.kanal),
        hpp: hppMenu(menu),
      };
    });
  if (baris.length === 0) throw new Error("Keranjang kosong");

  const online = data.kanal === "online";
  const sales = baris.reduce((t, b) => t + b.harga * b.qty, 0);
  const hppBahan = baris.reduce((t, b) => t + b.hpp * b.qty, 0);

  return {
    id: data.id ?? crypto.randomUUID(),
    waktu: (data.waktu ?? new Date()).toISOString(),
    kanal: data.kanal,
    platform: online ? (data.platform ?? null) : null,
    bayar: online ? null : (data.bayar ?? null),
    diterima: !online && data.bayar === "Tunai" ? (data.diterima ?? sales) : null,
    baris,
    sales,
    komisi: online ? Math.round(sales * atur.komisiOnline) : 0,
    hpp: hppBahan + (online ? atur.kemasanOnline : 0),
    status: "selesai",
  };
}

/** Margin kontribusi = Sales − Komisi − HPP. */
export function marginPesanan(p: Pick<Pesanan, "sales" | "komisi" | "hpp">): number {
  return p.sales - p.komisi - p.hpp;
}

/**
 * BEP (rupiah per bulan) = Biaya tetap sebulan / ((Sales − Komisi − HPP) / Sales).
 * Mengembalikan null jika margin nol atau negatif (belum bisa dihitung).
 */
export function hitungBep(biayaTetapBulanan: number, sales: number, biayaVariabel: number): number | null {
  const margin = sales - biayaVariabel;
  if (sales <= 0 || margin <= 0) return null;
  return Math.round((biayaTetapBulanan * sales) / margin);
}

/** Balik modal = (Profit sebelumnya + Profit sejak mulai) / Modal awal. Hasil berupa pecahan. */
export function hitungBalikModal(profitSebelumnya: number, profitSejakMulai: number, modalAwal: number): number {
  if (modalAwal <= 0) return 0;
  return (profitSebelumnya + profitSejakMulai) / modalAwal;
}

/**
 * Biaya tetap untuk rentang hari kalender (inklusif). Setiap hari, termasuk hari libur,
 * dibebani biaya bulanan dibagi jumlah hari di bulan itu.
 */
export function biayaTetapRentang(dari: string, sampai: string, biayaTetapBulanan: number): number {
  return Math.round(
    rentangHari(dari, sampai).reduce((t, hari) => t + biayaTetapBulanan / hariDalamBulan(hari), 0),
  );
}

export interface Ringkasan {
  sales: number;
  komisi: number;
  hpp: number;
  margin: number;
  biayaTetap: number;
  profit: number;
  customer: number;
  porsiMie: number;
  /** Rata-rata Sales per porsi mie, null jika belum ada mie terjual. */
  rataSalesMie: number | null;
  /** BEP rupiah per bulan, null jika belum bisa dihitung. */
  bep: number | null;
  /** Porsi mie per hari untuk mencapai BEP, null jika belum bisa dihitung. */
  bepPorsiHari: number | null;
  /** Jumlah hari kalender yang dibebani biaya tetap. */
  jumlahHari: number;
  /** Pesanan dibatalkan dalam periode (tidak dihitung). */
  dibatalkan: number;
}

/**
 * Ringkasan periode [dari, sampai] (kunci tanggal Asia/Jakarta, inklusif).
 * `hariKe` mengubah waktu ISO menjadi kunci tanggal. Biaya tetap dihitung
 * mulai `tanggalMulai` dan tidak melewati `hariIni`.
 */
export function ringkas(
  pesanan: Pesanan[],
  opsi: {
    dari: string;
    sampai: string;
    tanggalMulai: string;
    hariIni: string;
    hariKe: (waktuIso: string) => string;
    atur?: Pengaturan;
  },
): Ringkasan {
  const atur = opsi.atur ?? PENGATURAN;
  const dalam = pesanan.filter((p) => {
    const h = opsi.hariKe(p.waktu);
    return h >= opsi.dari && h <= opsi.sampai;
  });
  const aktif = dalam.filter((p) => p.status === "selesai");

  const sales = aktif.reduce((t, p) => t + p.sales, 0);
  const komisi = aktif.reduce((t, p) => t + p.komisi, 0);
  const hpp = aktif.reduce((t, p) => t + p.hpp, 0);
  const margin = sales - komisi - hpp;

  const awalBiaya = opsi.dari > opsi.tanggalMulai ? opsi.dari : opsi.tanggalMulai;
  const akhirBiaya = opsi.sampai < opsi.hariIni ? opsi.sampai : opsi.hariIni;
  const jumlahHari = awalBiaya <= akhirBiaya ? rentangHari(awalBiaya, akhirBiaya).length : 0;
  const biayaTetap = jumlahHari > 0 ? biayaTetapRentang(awalBiaya, akhirBiaya, atur.biayaTetapBulanan) : 0;

  let porsiMie = 0;
  let salesMie = 0;
  for (const p of aktif) {
    for (const b of p.baris) {
      if (b.kategori === "Mie Ayam") {
        porsiMie += b.qty;
        salesMie += b.qty * b.harga;
      }
    }
  }
  const rataSalesMie = porsiMie > 0 ? salesMie / porsiMie : null;

  const bep = hitungBep(atur.biayaTetapBulanan, sales, komisi + hpp);
  const bepPorsiHari =
    bep !== null && rataSalesMie !== null ? bep / hariDalamBulan(opsi.hariIni) / rataSalesMie : null;

  return {
    sales, komisi, hpp, margin, biayaTetap,
    profit: margin - biayaTetap,
    customer: aktif.length,
    porsiMie, rataSalesMie, bep, bepPorsiHari, jumlahHari,
    dibatalkan: dalam.length - aktif.length,
  };
}
