// Semua tanggal memakai zona waktu Asia/Jakarta, dengan kunci "YYYY-MM-DD".

export const ZONA = "Asia/Jakarta";

const FORMAT_KUNCI = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit",
});

export function kunciHari(waktu: Date | string): string {
  return FORMAT_KUNCI.format(typeof waktu === "string" ? new Date(waktu) : waktu);
}

function urai(kunci: string): [number, number, number] {
  const [y, m, d] = kunci.split("-").map(Number);
  return [y, m, d];
}

export function hariDalamBulan(kunci: string): number {
  const [y, m] = urai(kunci);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function geserHari(kunci: string, n: number): string {
  const [y, m, d] = urai(kunci);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function awalBulan(kunci: string): string {
  return kunci.slice(0, 8) + "01";
}

/** Daftar kunci hari dari `dari` sampai `sampai`, inklusif. */
export function rentangHari(dari: string, sampai: string): string[] {
  const hasil: string[] = [];
  for (let h = dari; h <= sampai; h = geserHari(h, 1)) hasil.push(h);
  return hasil;
}
