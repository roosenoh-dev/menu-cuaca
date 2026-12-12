# POS Mie Ayam

Tugas Minibootcamp: web app POS (kasir) dan laporan balik modal untuk kedai mie ayam.
Cakupan dan rumus ada di [HANDOFF.md](HANDOFF.md) (bagian "Cakupan tugas" yang berlaku).

- Tanpa login dan tanpa database server. Pesanan disimpan di **localStorage** browser.
- Semua menu, resep, harga bahan, komisi 20%, biaya tetap Rp9 juta/bulan, dan modal Rp60 juta adalah **data contoh** (`src/lib/data.ts`).
- Zona waktu Asia/Jakarta, Rupiah tanpa desimal.
- Foto menu di `public/menu/` adalah **ilustrasi buatan AI** (sementara). Untuk foto asli, ganti file dengan nama yang sama (`<id-menu>.webp`, rasio 4:3, sekitar 640×480). File `.jpg` atau `.png` juga bisa, asalkan kolom `foto` di `src/lib/data.ts` ikut diganti. Menu tanpa foto menampilkan ikon kategori.

## Layar

| Rute | Isi |
|---|---|
| `/` POS | Menu per kategori, keranjang, Offline/Online, aplikasi (GoFood/GrabFood/ShopeeFood) atau pembayaran (Tunai/QRIS/Transfer, dengan kembalian), simpan pesanan, daftar pesanan hari ini dengan tombol batal |
| `/laporan` | Sales, Profit, Jumlah Customer, BEP (rupiah dan porsi mie per hari), Balik modal, rincian profit, tabel per hari. Periode: hari ini, 7 hari, bulan ini, sejak mulai. Tombol "Isi data contoh" mengisi 14 hari pesanan untuk demo |

## Menjalankan

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

Tes di `src/lib/calc.test.ts` memeriksa angka uji 1–4 dari HANDOFF.md, ditambah aturan biaya tetap harian, pesanan batal, dan BEP yang belum bisa dihitung.

## Deploy ke Vercel

1. Buka vercel.com → **Add New… → Project**, pilih repositori ini.
2. Framework terdeteksi sebagai Next.js; biarkan pengaturan bawaan. Tidak perlu environment variable untuk cakupan ini.
3. Klik **Deploy**. Setiap push ke cabang lain menghasilkan alamat preview.

## Struktur

```
src/lib/data.ts        data contoh: menu, resep, bahan, pengaturan
src/lib/calc.ts        rumus HPP, pesanan, BEP, biaya tetap, ringkasan periode
src/lib/tanggal.ts     tanggal Asia/Jakarta
src/lib/store.ts       penyimpanan localStorage (UUID per pesanan, simpan ulang tidak menggandakan)
src/lib/contoh.ts      pembuat data pesanan contoh 14 hari
src/components/        Pos, Laporan, Nav
public/menu/           foto menu (sementara ilustrasi AI)
docs/reference/        tempat prototipe-kasir.html
docs/arsip/            halaman lama "menu cuaca" yang sebelumnya ada di repo ini
```

## Catatan perhitungan

- HPP per porsi = Σ takaran × harga bahan; pesanan online ditambah kemasan Rp800 dan komisi 20% dari Sales.
- Harga, HPP, dan komisi disalin ke pesanan saat disimpan. Pesanan dibatalkan, tidak dihapus, dan tidak masuk laporan.
- Biaya tetap harian = Rp9 juta ÷ jumlah hari di bulan itu, dibebankan ke setiap hari kalender sejak tanggal mulai (termasuk hari libur).
- Tanggal mulai = hari pertama app dibuka di browser itu (atau awal data contoh).
- BEP memakai margin periode yang dipilih; jika margin ≤ 0 tampil "Belum bisa dihitung".
- Balik modal selalu dihitung dari profit sejak mulai (profit sebelumnya contoh: Rp0).
