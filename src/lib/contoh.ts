import { buatPesanan, type IsiKeranjang, type Pesanan } from "./calc";
import { METODE_BAYAR, PLATFORM } from "./data";
import { geserHari, kunciHari } from "./tanggal";

/** PRNG sederhana agar data contoh selalu sama. */
function acak(benih: number) {
  let s = benih >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const MIE = ["mie-biasa", "mie-biasa", "mie-biasa", "mie-jumbo", "mie-bakso", "mie-pangsit", "mie-ceker"];
const TAMBAHAN = ["bakso-3", "pangsit-3", "ceker-2"];
const MINUM = ["es-teh", "es-teh", "es-jeruk", "air-mineral"];

/** Membuat pesanan contoh untuk `jumlahHari` hari terakhir, termasuk hari ini. */
export function buatDataContoh(jumlahHari = 14, sekarang = new Date()): { pesanan: Pesanan[]; tanggalMulai: string } {
  const r = acak(20261212);
  const pilih = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)];
  const hariIni = kunciHari(sekarang);
  const tanggalMulai = geserHari(hariIni, -(jumlahHari - 1));
  const pesanan: Pesanan[] = [];

  for (let i = 0; i < jumlahHari; i++) {
    const hari = geserHari(tanggalMulai, i);
    const libur = i % 7 === 3; // satu hari libur per pekan
    if (libur) continue;
    const jumlah = 35 + Math.floor(r() * 25);
    for (let n = 0; n < jumlah; n++) {
      const menit = 10 * 60 + Math.floor(r() * 11 * 60); // 10.00–21.00 WIB
      const waktu = new Date(`${hari}T00:00:00+07:00`);
      waktu.setUTCMinutes(waktu.getUTCMinutes() + menit);
      if (waktu > sekarang) continue;

      const keranjang: IsiKeranjang[] = [];
      const porsi = r() < 0.7 ? 1 : 2;
      keranjang.push({ menuId: pilih(MIE), qty: porsi });
      if (r() < 0.25) keranjang.push({ menuId: pilih(TAMBAHAN), qty: 1 });
      if (r() < 0.6) keranjang.push({ menuId: pilih(MINUM), qty: porsi });

      const online = r() < 0.35;
      pesanan.push(
        buatPesanan({
          keranjang,
          kanal: online ? "online" : "offline",
          platform: online ? pilih([...PLATFORM]) : null,
          bayar: online ? null : pilih([...METODE_BAYAR, "Tunai", "Tunai"]),
          waktu,
        }),
      );
    }
  }
  pesanan.sort((a, b) => a.waktu.localeCompare(b.waktu));
  return { pesanan, tanggalMulai };
}
