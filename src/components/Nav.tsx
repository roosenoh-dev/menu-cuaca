"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TAUTAN = [
  { href: "/", label: "Kasir" },
  { href: "/laporan", label: "Laporan" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-kuah-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <span className="flex items-center gap-2 font-bold">
          <span aria-hidden className="text-2xl">🍜</span>
          Kasir Mie Ayam
        </span>
        <nav className="ml-auto flex gap-1 rounded-full bg-kuah-100 p-1">
          {TAUTAN.map((t) => {
            const aktif = path === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={aktif ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  aktif ? "bg-kuah-600 text-white shadow" : "text-kuah-700 hover:bg-kuah-200"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
