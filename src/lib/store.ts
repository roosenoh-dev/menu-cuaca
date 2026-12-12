"use client";

import { useSyncExternalStore } from "react";
import type { Pesanan } from "./calc";
import { kunciHari } from "./tanggal";

const KUNCI_PESANAN = "kasir-mie.pesanan.v1";
const KUNCI_MULAI = "kasir-mie.tanggal-mulai.v1";
const EVENT = "kasir-mie:berubah";

export interface Keadaan {
  pesanan: Pesanan[];
  /** Hari pertama app dipakai (Asia/Jakarta); biaya tetap dihitung sejak hari ini. */
  tanggalMulai: string;
}

let cacheMentah: string | null | undefined;
let cacheMulai: string | null | undefined;
let cacheKeadaan: Keadaan | null = null;

function baca(): Keadaan {
  const mentah = localStorage.getItem(KUNCI_PESANAN);
  let mulai = localStorage.getItem(KUNCI_MULAI);
  if (!mulai) {
    mulai = kunciHari(new Date());
    localStorage.setItem(KUNCI_MULAI, mulai);
  }
  if (cacheKeadaan && mentah === cacheMentah && mulai === cacheMulai) return cacheKeadaan;
  let pesanan: Pesanan[] = [];
  try {
    const hasil = mentah ? JSON.parse(mentah) : [];
    if (Array.isArray(hasil)) pesanan = hasil;
  } catch {
    pesanan = [];
  }
  cacheMentah = mentah;
  cacheMulai = mulai;
  cacheKeadaan = { pesanan, tanggalMulai: mulai };
  return cacheKeadaan;
}

function langganan(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KUNCI_PESANAN || e.key === KUNCI_MULAI) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, cb);
  };
}

/** Keadaan dari localStorage; null saat dirender di server (sebelum browser siap). */
export function useKeadaan(): Keadaan | null {
  return useSyncExternalStore(langganan, baca, () => null);
}

function tulis(pesanan: Pesanan[], tanggalMulai?: string) {
  localStorage.setItem(KUNCI_PESANAN, JSON.stringify(pesanan));
  if (tanggalMulai) localStorage.setItem(KUNCI_MULAI, tanggalMulai);
  window.dispatchEvent(new Event(EVENT));
}

export function simpanPesanan(p: Pesanan) {
  const { pesanan } = baca();
  // UUID dari perangkat: simpan ulang dengan id yang sama tidak menggandakan data.
  if (pesanan.some((x) => x.id === p.id)) return;
  tulis([...pesanan, p]);
}

export function batalkanPesanan(id: string) {
  const { pesanan } = baca();
  tulis(
    pesanan.map((p) =>
      p.id === id && p.status === "selesai"
        ? { ...p, status: "batal" as const, dibatalkanPada: new Date().toISOString() }
        : p,
    ),
  );
}

export function gantiSemua(pesanan: Pesanan[], tanggalMulai: string) {
  tulis(pesanan, tanggalMulai);
}

export function hapusSemua() {
  localStorage.removeItem(KUNCI_PESANAN);
  localStorage.setItem(KUNCI_MULAI, kunciHari(new Date()));
  window.dispatchEvent(new Event(EVENT));
}
