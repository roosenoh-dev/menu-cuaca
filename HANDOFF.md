# HANDOFF — Kasir & Laporan Mie Ayam

## Cakupan tugas

Kerjakan hanya bagian ini untuk tugas Minibootcamp. Bagian lain adalah rencana pengembangan berikutnya, dan jika bertentangan, bagian ini yang berlaku.

Yang dibuat adalah satu web app Next.js tanpa login dan tanpa database server. Data contoh dan pesanan disimpan di browser (localStorage), sehingga Supabase belum diperlukan. Layar kasir berisi menu per kategori, keranjang, pilihan offline atau online, pembayaran, dan simpan pesanan. Layar laporan berisi Sales, Profit, Jumlah Customer, BEP, dan persentase balik modal.

Stok, mode offline penuh, peran pengguna, dan ubah menu tidak dikerjakan. Menu, resep, komisi, biaya tetap Rp9 juta, dan modal Rp60 juta ditulis sebagai data contoh.

Urutannya: buat proyek dan deploy halaman kosong ke Vercel, lalu layar kasir, lalu laporan. Tugas selesai jika alamat Vercel bisa dibuka, pesanan tetap ada setelah halaman dimuat ulang, laporan ikut berubah, dan angka uji 1 sampai 4 cocok.

## Produk dan cara pakai dokumen

Simpan dokumen ini sebagai HANDOFF.md di akar repositori (ekspor sebagai Markdown). Taruh file prototipe-kasir.html di docs/reference/. Prototipe adalah acuan alur dan tampilan, bukan kode produksi.

Masalahnya, jualan laku tetapi modal sulit kembali karena pencatatan manual menyembunyikan untung, biaya bahan, dan kebocoran stok. App ini membantu pemilik melihat profit, titik impas (BEP), dan persentase balik modal.

Versi pertama punya tiga fitur. Kasir cepat mencatat pesanan offline dan online (GoFood, GrabFood, ShopeeFood) dengan pembayaran tunai, QRIS, atau transfer. Stok dan resep mengurangi stok otomatis dan mencocokkannya dengan hitung fisik. Laporan pemilik menampilkan Sales, Profit, Jumlah Customer, BEP, Top 20 item, HPP, nilai stok, dan balik modal.

Di luar cakupan: integrasi otomatis aplikasi pesan antar, cetak struk, banyak cabang, penggajian, utang pelanggan, dan akuntansi lengkap.

Target berhasil: satu pesanan tercatat di bawah 10 detik, dan hasil hari itu terbaca di bawah 1 menit.

## Arsitektur, peran, dan offline

Stack yang disarankan adalah Next.js (App Router) dengan TypeScript dan Tailwind, Supabase untuk Postgres serta login, Serwist untuk PWA, dan IndexedDB (lewat Dexie) untuk antrean offline. Pakai versi stabil terbaru saat proyek dibuat. Antarmuka berbahasa Indonesia, mata uang Rupiah tanpa desimal, zona waktu Asia/Jakarta.

Ada tiga peran dengan akun terpisah. Kasir hanya membuat dan membatalkan pesanan di tablet. Admin mencatat barang masuk dan hitung fisik. Pemilik melihat laporan dan mengubah menu, resep, harga, serta pengaturan.

Hak akses harus ditegakkan di database dengan Row Level Security, bukan hanya disembunyikan di layar. HPP, harga bahan, dan profit tidak boleh terkirim ke perangkat Kasir. PIN pada prototipe hanya simulasi dan jangan dibawa ke produksi.

Kasir harus bisa dibuka ulang dan mencatat pesanan tanpa internet. Setiap pesanan diberi UUID di tablet, disimpan di IndexedDB, lalu dikirim saat tersambung. Pengiriman ulang tidak boleh menggandakan data.

Layar kasir menampilkan jumlah pesanan yang belum tersinkron. HPP dan komisi dihitung di server saat pesanan diterima, lalu disimpan di tabel khusus Pemilik.

## Data dan rumus

Tabel inti: profiles (peran), menu_items, ingredients, recipe_lines, orders, order_lines, order_costs (khusus Pemilik), stock_movements, dan settings.

Stok tidak disimpan sebagai angka yang ditimpa. Stok dihitung dari riwayat gerakan: awal, barang masuk, terjual, pembatalan, dan penyesuaian hitung fisik. Harga jual, resep, dan biaya disalin ke pesanan saat transaksi, supaya perubahan harga tidak mengubah laporan lama. Pesanan yang salah dibatalkan, bukan dihapus. Harga bahan memakai rata-rata tertimbang.

$$\text{HPP} = \sum (\text{takaran} \times \text{harga bahan}) + \text{kemasan (online)}$$

$$\text{Profit} = \text{Sales} - \text{Komisi} - \text{HPP} - \text{Biaya tetap periode itu}$$

$$\text{BEP} = \frac{\text{Biaya tetap sebulan}}{(\text{Sales} - \text{Komisi} - \text{HPP}) / \text{Sales}}$$

$$\text{Balik modal} = \frac{\text{Profit sebelumnya} + \text{Profit sejak mulai}}{\text{Modal awal}}$$

Biaya tetap harian adalah biaya bulanan dibagi jumlah hari di bulan itu, dan dihitung untuk setiap hari kalender termasuk hari libur. Ini memperbaiki prototipe, yang hanya menghitung hari berjualan pada akumulasi. Satu pesanan dihitung satu customer. Porsi BEP per hari adalah BEP dibagi jumlah hari, lalu dibagi rata-rata Sales per porsi mie. Uang yang diambil pemilik ditampilkan terpisah dan tidak mengurangi profit. Jika margin nol atau negatif, BEP ditampilkan sebagai belum bisa dihitung.

Semua harga dan takaran di bawah ini data contoh untuk seed dan pengujian.

| Menu | Harga | Harga online | Resep |
|---|---:|---:|---|
| Mie Ayam Biasa | 15.000 | 18.000 | mie 120 g, ayam 60 g, sayur 30 g, bumbu 1 |
| Mie Ayam Jumbo | 20.000 | 24.000 | mie 180 g, ayam 90 g, sayur 40 g, bumbu 1 |
| Mie Ayam Bakso | 20.000 | 24.000 | resep Biasa + bakso 3 |
| Mie Ayam Pangsit | 19.000 | 23.000 | resep Biasa + pangsit 3 |
| Mie Ayam Ceker | 19.000 | 23.000 | resep Biasa + ceker 2 |
| Bakso (3) | 6.000 | 8.000 | bakso 3 |
| Pangsit (3) | 5.000 | 7.000 | pangsit 3 |
| Ceker (2) | 5.000 | 7.000 | ceker 2 |
| Es Teh | 4.000 | 6.000 | teh 1 |
| Es Jeruk | 7.000 | 9.000 | jeruk 1 |
| Air Mineral | 4.000 | 6.000 | air 1 |

Harga bahan contoh dalam rupiah: mie 18/g, ayam 55/g, sayur 12/g, bumbu dan kuah 900/porsi, bakso 900, pangsit 500, ceker 1.000, teh 600, jeruk 2.200, air 2.000, kemasan 800 per pesanan online. Komisi online contoh 20%.

Angka uji otomatis:

1. HPP Mie Ayam Biasa = Rp6.720, dan Jumbo = Rp9.570.
2. Satu pesanan online Mie Ayam Biasa: Sales 18.000, komisi 3.600, HPP 7.520, margin 6.880.
3. Biaya tetap Rp9 juta, harga Rp15.000, biaya variabel Rp7.000: BEP 1.125 porsi atau Rp16.875.000.
4. Modal Rp60 juta, profit terkumpul Rp15 juta: balik modal 25%.

## Tahapan kerja

Kerjakan berurutan, dan lanjut hanya setelah kriteria tahap itu lulus.

1. **Fondasi.** Buat proyek, skema database, migrasi, seed, dan deploy preview kosong. Lulus jika preview terbuka di Vercel.
2. **Login dan peran.** Lulus jika tes membuktikan Kasir tidak bisa membaca HPP, harga bahan, atau profit lewat API.
3. **Kasir online.** Kategori, keranjang, online/offline, pembayaran, pembatalan. Lulus jika pesanan tercatat di bawah 10 detik di tablet.
4. **Mode offline.** PWA dan antrean sinkron. Lulus jika 20 pesanan dibuat dalam mode pesawat, app dibuka ulang, lalu tepat 20 tersimpan di server.
5. **Stok.** Barang masuk, pengurangan resep, hitung fisik, selisih. Lulus jika stok selalu sama dengan jumlah riwayat gerakan.
6. **Laporan dan pengaturan.** Termasuk ubah menu, resep, dan biaya. Lulus jika keempat angka uji cocok.
7. **Uji lapangan.** Jalankan berdampingan dengan buku catatan selama satu minggu. Lulus jika total penjualan dan uang kas cocok setiap hari.

## Deploy, keputusan terbuka, dan prompt

Hubungkan repositori GitHub ke Vercel dan isi NEXT_PUBLIC_SUPABASE_URL serta NEXT_PUBLIC_SUPABASE_ANON_KEY. Kunci service role hanya untuk server dan tidak boleh masuk repositori. Pisahkan database preview dari produksi.

Proyek ini adalah tugas Minibootcamp dan bukan untuk pemakaian komersial, jadi Vercel Hobby cukup. Paket itu hanya untuk pemakaian pribadi non-komersial, sehingga perlu pindah ke Pro jika kelak dipakai restoran sungguhan. Supabase Free juga cukup, tetapi proyeknya dijeda jika sepekan minim aktivitas. Cek dan aktifkan kembali sebelum demo. Pakai data contoh saja.
