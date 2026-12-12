import { ZONA } from "./tanggal";

export function rupiah(n: number): string {
  const bulat = Math.round(n);
  const teks = "Rp" + Math.abs(bulat).toLocaleString("id-ID");
  return bulat < 0 ? "−" + teks : teks;
}

export function angka(n: number, desimal = 0): string {
  return n.toLocaleString("id-ID", { maximumFractionDigits: desimal, minimumFractionDigits: desimal });
}

export function persen(pecahan: number, desimal = 1): string {
  return angka(pecahan * 100, desimal) + "%";
}

const FORMAT_JAM = new Intl.DateTimeFormat("id-ID", { timeZone: ZONA, hour: "2-digit", minute: "2-digit" });
const FORMAT_TANGGAL = new Intl.DateTimeFormat("id-ID", { timeZone: ZONA, day: "numeric", month: "short", year: "numeric" });

export function jam(iso: string): string {
  return FORMAT_JAM.format(new Date(iso));
}

export function tanggalPendek(kunci: string): string {
  return FORMAT_TANGGAL.format(new Date(kunci + "T12:00:00+07:00"));
}
