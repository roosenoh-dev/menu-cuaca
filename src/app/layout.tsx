import type { Metadata, Viewport } from "next";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "POS Mie Ayam",
  description: "POS dan laporan balik modal untuk kedai mie ayam (tugas Minibootcamp, data contoh).",
};

export const viewport: Viewport = {
  themeColor: "#d9822b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5">{children}</main>
        <footer className="px-4 pb-6 text-center text-xs text-stone-500">
          Tugas Minibootcamp · semua menu, harga, dan biaya adalah data contoh · foto menu ilustrasi AI · data tersimpan di browser ini
        </footer>
      </body>
    </html>
  );
}
