import type { Metadata } from "next";
import Laporan from "@/components/Laporan";

export const metadata: Metadata = { title: "Laporan · Kasir Mie Ayam" };

export default function HalamanLaporan() {
  return <Laporan />;
}
