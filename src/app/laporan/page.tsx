import type { Metadata } from "next";
import Laporan from "@/components/Laporan";

export const metadata: Metadata = { title: "Laporan · POS Mie Ayam" };

export default function HalamanLaporan() {
  return <Laporan />;
}
