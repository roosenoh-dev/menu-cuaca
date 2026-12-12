// Semua angka di file ini adalah DATA CONTOH untuk tugas Minibootcamp.

export type Kategori = "Mie Ayam" | "Tambahan" | "Minuman";
export const KATEGORI: Kategori[] = ["Mie Ayam", "Tambahan", "Minuman"];

export interface Bahan {
  id: string;
  nama: string;
  satuan: string;
  /** Harga per satuan, dalam rupiah. */
  harga: number;
}

export interface BarisResep {
  bahan: string;
  takaran: number;
}

export interface MenuItem {
  id: string;
  nama: string;
  kategori: Kategori;
  harga: number;
  hargaOnline: number;
  resep: BarisResep[];
  /** Foto di folder public/. Sementara ilustrasi AI; ganti file dengan nama sama untuk foto asli. */
  foto?: string;
}

export const BAHAN: Bahan[] = [
  { id: "mie", nama: "Mie", satuan: "g", harga: 18 },
  { id: "ayam", nama: "Ayam", satuan: "g", harga: 55 },
  { id: "sayur", nama: "Sayur", satuan: "g", harga: 12 },
  { id: "bumbu", nama: "Bumbu & kuah", satuan: "porsi", harga: 900 },
  { id: "bakso", nama: "Bakso", satuan: "butir", harga: 900 },
  { id: "pangsit", nama: "Pangsit", satuan: "buah", harga: 500 },
  { id: "ceker", nama: "Ceker", satuan: "buah", harga: 1000 },
  { id: "teh", nama: "Teh", satuan: "gelas", harga: 600 },
  { id: "jeruk", nama: "Jeruk", satuan: "gelas", harga: 2200 },
  { id: "air", nama: "Air mineral", satuan: "botol", harga: 2000 },
];

const RESEP_BIASA: BarisResep[] = [
  { bahan: "mie", takaran: 120 },
  { bahan: "ayam", takaran: 60 },
  { bahan: "sayur", takaran: 30 },
  { bahan: "bumbu", takaran: 1 },
];

export const MENU: MenuItem[] = [
  { id: "mie-biasa", foto: "/menu/mie-biasa.webp", nama: "Mie Ayam Biasa", kategori: "Mie Ayam", harga: 15000, hargaOnline: 18000, resep: RESEP_BIASA },
  {
    id: "mie-jumbo", foto: "/menu/mie-jumbo.webp", nama: "Mie Ayam Jumbo", kategori: "Mie Ayam", harga: 20000, hargaOnline: 24000,
    resep: [
      { bahan: "mie", takaran: 180 },
      { bahan: "ayam", takaran: 90 },
      { bahan: "sayur", takaran: 40 },
      { bahan: "bumbu", takaran: 1 },
    ],
  },
  { id: "mie-bakso", foto: "/menu/mie-bakso.webp", nama: "Mie Ayam Bakso", kategori: "Mie Ayam", harga: 20000, hargaOnline: 24000, resep: [...RESEP_BIASA, { bahan: "bakso", takaran: 3 }] },
  { id: "mie-pangsit", foto: "/menu/mie-pangsit.webp", nama: "Mie Ayam Pangsit", kategori: "Mie Ayam", harga: 19000, hargaOnline: 23000, resep: [...RESEP_BIASA, { bahan: "pangsit", takaran: 3 }] },
  { id: "mie-ceker", foto: "/menu/mie-ceker.webp", nama: "Mie Ayam Ceker", kategori: "Mie Ayam", harga: 19000, hargaOnline: 23000, resep: [...RESEP_BIASA, { bahan: "ceker", takaran: 2 }] },
  { id: "bakso-3", foto: "/menu/bakso-3.webp", nama: "Bakso (3)", kategori: "Tambahan", harga: 6000, hargaOnline: 8000, resep: [{ bahan: "bakso", takaran: 3 }] },
  { id: "pangsit-3", foto: "/menu/pangsit-3.webp", nama: "Pangsit (3)", kategori: "Tambahan", harga: 5000, hargaOnline: 7000, resep: [{ bahan: "pangsit", takaran: 3 }] },
  { id: "ceker-2", foto: "/menu/ceker-2.webp", nama: "Ceker (2)", kategori: "Tambahan", harga: 5000, hargaOnline: 7000, resep: [{ bahan: "ceker", takaran: 2 }] },
  { id: "es-teh", foto: "/menu/es-teh.webp", nama: "Es Teh", kategori: "Minuman", harga: 4000, hargaOnline: 6000, resep: [{ bahan: "teh", takaran: 1 }] },
  { id: "es-jeruk", foto: "/menu/es-jeruk.webp", nama: "Es Jeruk", kategori: "Minuman", harga: 7000, hargaOnline: 9000, resep: [{ bahan: "jeruk", takaran: 1 }] },
  { id: "air-mineral", foto: "/menu/air-mineral.webp", nama: "Air Mineral", kategori: "Minuman", harga: 4000, hargaOnline: 6000, resep: [{ bahan: "air", takaran: 1 }] },
];

export interface Pengaturan {
  /** Komisi aplikasi pesan antar, pecahan dari Sales online. */
  komisiOnline: number;
  /** Biaya kemasan per pesanan online. */
  kemasanOnline: number;
  biayaTetapBulanan: number;
  modalAwal: number;
  /** Profit yang sudah terkumpul sebelum app dipakai. */
  profitSebelumnya: number;
}

export const PENGATURAN: Pengaturan = {
  komisiOnline: 0.2,
  kemasanOnline: 800,
  biayaTetapBulanan: 9_000_000,
  modalAwal: 60_000_000,
  profitSebelumnya: 0,
};

export const PLATFORM = ["GoFood", "GrabFood", "ShopeeFood"] as const;
export type Platform = (typeof PLATFORM)[number];

export const METODE_BAYAR = ["Tunai", "QRIS", "Transfer"] as const;
export type MetodeBayar = (typeof METODE_BAYAR)[number];
