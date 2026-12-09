/*
 * Logika rekomendasi Kedai Kopi Senja.
 * Tidak bergantung pada DOM, jadi bisa diuji langsung dengan Node (`npm test`).
 */
(function (root) {
  const CUACA = {
    panas:   { label: "Panas Terik",  ikon: "🔥", sapaan: "Lagi gerah? Yang dingin-dingin dulu, yuk." },
    cerah:   { label: "Cerah",        ikon: "☀️", sapaan: "Cuaca cerah, pas buat ngopi santai di teras." },
    berawan: { label: "Berawan",      ikon: "⛅", sapaan: "Langit teduh, enaknya ngopi sambil ngobrol." },
    gerimis: { label: "Gerimis",      ikon: "🌦️", sapaan: "Gerimis manja, pas ditemani yang hangat." },
    hujan:   { label: "Hujan",        ikon: "🌧️", sapaan: "Hujan turun, waktunya yang hangat dan berkuah." },
    badai:   { label: "Badai Petir",  ikon: "⛈️", sapaan: "Di luar sedang badai, berteduh dulu di sini." },
    dingin:  { label: "Sejuk Dingin", ikon: "🌫️", sapaan: "Udara dingin, mari hangatkan badan." },
  };

  /**
   * Ubah kode cuaca WMO (dipakai Open-Meteo) + suhu (°C) menjadi salah satu kunci CUACA.
   * Referensi kode: https://open-meteo.com/en/docs (bagian "WMO Weather interpretation codes").
   */
  function klasifikasiCuaca(kodeWmo, suhuC) {
    const kode = Number(kodeWmo);
    const suhu = Number(suhuC);

    if ([95, 96, 99].includes(kode)) return "badai";
    if ([65, 67, 82].includes(kode)) return "hujan";
    if ([61, 63, 66, 80, 81].includes(kode)) return "hujan";
    if ([51, 53, 55, 56, 57].includes(kode)) return "gerimis";

    // Tanpa hujan: suhu ikut menentukan.
    if (Number.isFinite(suhu) && suhu < 20) return "dingin";
    if ([45, 48].includes(kode)) return Number.isFinite(suhu) && suhu < 24 ? "dingin" : "berawan";
    if ([2, 3].includes(kode)) return Number.isFinite(suhu) && suhu >= 32 ? "panas" : "berawan";
    if ([0, 1].includes(kode)) return Number.isFinite(suhu) && suhu >= 30 ? "panas" : "cerah";

    // Kode salju (71–77, 85, 86) atau tak dikenal: pakai suhu saja.
    if (Number.isFinite(suhu)) {
      if (suhu >= 30) return "panas";
      if (suhu < 22) return "dingin";
    }
    return "berawan";
  }

  /**
   * Pilih `jumlah` menu terbaik untuk cuaca tertentu.
   * Aturan:
   *  - diurutkan dari skor kecocokan tertinggi;
   *  - maksimal 2 menu dari kategori yang sama, agar rekomendasinya bervariasi
   *    (mis. tidak tiga-tiganya kopi);
   *  - menu dengan skor 0 tidak pernah direkomendasikan;
   *  - bila skor sama, urutan di data menu dipertahankan (hasil selalu konsisten).
   */
  function rekomendasikan(menu, cuaca, jumlah = 3) {
    if (!CUACA[cuaca]) throw new Error(`Cuaca tidak dikenal: ${cuaca}`);

    const kandidat = menu
      .map((item, urutan) => ({ item, urutan, skor: (item.cocok && item.cocok[cuaca]) || 0 }))
      .filter((k) => k.skor > 0)
      .sort((a, b) => b.skor - a.skor || a.urutan - b.urutan);

    const terpilih = [];
    const perKategori = {};
    for (const k of kandidat) {
      if (terpilih.length >= jumlah) break;
      const n = perKategori[k.item.kategori] || 0;
      if (n >= 2) continue;
      perKategori[k.item.kategori] = n + 1;
      terpilih.push({ ...k.item, skor: k.skor });
    }
    return terpilih;
  }

  function formatRupiah(angka) {
    return "Rp" + Number(angka).toLocaleString("id-ID");
  }

  const api = { CUACA, klasifikasiCuaca, rekomendasikan, formatRupiah };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.KedaiSenja = Object.assign(root.KedaiSenja || {}, api);
  }
})(typeof window !== "undefined" ? window : globalThis);
