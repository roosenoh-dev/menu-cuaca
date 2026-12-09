# ☕ Kedai Kopi Senja — Menu Sesuai Cuaca

Aplikasi web sederhana yang menampilkan **3 rekomendasi menu** Kedai Kopi Senja berdasarkan cuaca saat ini.

> Semua menu dan harga di aplikasi ini adalah **data dummy**. Ganti di `js/menu.js` dengan menu asli kapan saja.

## Cara kerja

1. Aplikasi meminta izin lokasi browser. Jika ditolak, aplikasi memakai lokasi bawaan (Jakarta).
2. Cuaca saat ini diambil dari [Open-Meteo](https://open-meteo.com/) (gratis, tanpa API key).
3. Kode cuaca + suhu dikelompokkan menjadi salah satu dari 7 kondisi:
   **panas, cerah, berawan, gerimis, hujan, badai, dingin**.
4. Setiap menu punya skor kecocokan (0–3) untuk tiap kondisi. Aplikasi memilih 3 menu dengan skor tertinggi,
   dengan batas maksimal 2 menu dari kategori yang sama (kopi / non-kopi / makanan) supaya rekomendasinya bervariasi.
5. Pengunjung juga bisa memilih cuaca secara manual, dan ini juga dipakai bila data cuaca gagal diambil.

## Menjalankan

Tanpa instalasi apa pun: buka `index.html` langsung di browser.

Atau lewat server lokal (disarankan agar izin lokasi bekerja di semua browser):

```bash
npm start
```

Lalu buka http://localhost:8000.

## Versi satu file

`standalone/index.html` berisi seluruh aplikasi (HTML, CSS, dan JS) dalam **satu file**, jadi bisa dikirim
atau dibuka sendirian tanpa folder `css/` dan `js/`. File ini dibuat otomatis dari kode utama, jadi jangan
diedit langsung. Setelah mengubah menu atau kode, buat ulang dengan:

```bash
npm run build
```

## Tes

Butuh Node.js 18+:

```bash
npm test
```

## Struktur

```
index.html            Halaman utama
css/style.css         Tampilan (warna latar berubah mengikuti cuaca)
js/menu.js            Data menu dummy + skor kecocokan per cuaca
js/rekomendasi.js     Logika klasifikasi cuaca & pemilihan 3 menu (tanpa DOM, bisa diuji)
js/app.js             Ambil lokasi & cuaca, lalu tampilkan hasilnya
test/                 Tes unit (node:test)
scripts/              Skrip pembuat versi satu file
standalone/index.html Seluruh aplikasi dalam satu file (hasil `npm run build`)
```

## Mengganti menu

Tambah atau ubah item di `js/menu.js`. Setiap item butuh `id`, `nama`, `kategori`, `suhu`, `harga`, `emoji`,
`deskripsi`, dan `cocok` (skor 0–3 untuk ketujuh kondisi cuaca). Jalankan `npm test` untuk memastikan datanya valid.
