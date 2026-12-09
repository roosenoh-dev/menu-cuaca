/*
 * Data menu DUMMY Kedai Kopi Senja.
 * Semua nama, harga, dan deskripsi di sini fiktif — ganti dengan menu asli kapan saja.
 *
 * `cocok` berisi skor 0–3 untuk tiap jenis cuaca:
 *   panas, cerah, berawan, gerimis, hujan, badai, dingin
 * Semakin tinggi skornya, semakin cocok menu itu disajikan pada cuaca tersebut.
 */
(function (root) {
  const MENU = [
    // ---------- Kopi ----------
    {
      id: "kopi-susu-senja",
      nama: "Kopi Susu Senja",
      kategori: "kopi",
      suhu: "dingin",
      harga: 24000,
      emoji: "🧋",
      deskripsi: "Espresso, susu segar, dan gula aren karamel. Andalan kedai.",
      cocok: { panas: 3, cerah: 3, berawan: 2, gerimis: 1, hujan: 0, badai: 0, dingin: 0 },
    },
    {
      id: "es-kopi-kelapa",
      nama: "Es Kopi Kelapa Muda",
      kategori: "kopi",
      suhu: "dingin",
      harga: 28000,
      emoji: "🥥",
      deskripsi: "Cold brew dicampur air & serutan kelapa muda. Segar maksimal.",
      cocok: { panas: 3, cerah: 2, berawan: 1, gerimis: 0, hujan: 0, badai: 0, dingin: 0 },
    },
    {
      id: "americano-jingga",
      nama: "Americano Jingga",
      kategori: "kopi",
      suhu: "dingin",
      harga: 22000,
      emoji: "🍊",
      deskripsi: "Americano dingin dengan sentuhan kulit jeruk. Ringan dan wangi.",
      cocok: { panas: 2, cerah: 3, berawan: 2, gerimis: 0, hujan: 0, badai: 0, dingin: 0 },
    },
    {
      id: "kopi-tubruk-rempah",
      nama: "Kopi Tubruk Rempah",
      kategori: "kopi",
      suhu: "panas",
      harga: 18000,
      emoji: "☕",
      deskripsi: "Tubruk robusta dengan kayu manis, cengkih, dan kapulaga.",
      cocok: { panas: 0, cerah: 0, berawan: 1, gerimis: 2, hujan: 3, badai: 3, dingin: 3 },
    },
    {
      id: "cappuccino-temaram",
      nama: "Cappuccino Temaram",
      kategori: "kopi",
      suhu: "panas",
      harga: 26000,
      emoji: "☕",
      deskripsi: "Cappuccino hangat dengan busa lembut dan taburan kakao.",
      cocok: { panas: 0, cerah: 1, berawan: 3, gerimis: 2, hujan: 2, badai: 1, dingin: 2 },
    },
    {
      id: "v60-lembayung",
      nama: "V60 Lembayung",
      kategori: "kopi",
      suhu: "panas",
      harga: 30000,
      emoji: "🫖",
      deskripsi: "Manual brew single origin Gayo, catatan rasa berry & cokelat.",
      cocok: { panas: 0, cerah: 1, berawan: 3, gerimis: 3, hujan: 1, badai: 0, dingin: 1 },
    },

    // ---------- Non-kopi ----------
    {
      id: "es-teh-serai",
      nama: "Es Teh Serai Madu",
      kategori: "non-kopi",
      suhu: "dingin",
      harga: 18000,
      emoji: "🍹",
      deskripsi: "Teh melati, serai, dan madu hutan dengan banyak es.",
      cocok: { panas: 3, cerah: 2, berawan: 1, gerimis: 0, hujan: 0, badai: 0, dingin: 0 },
    },
    {
      id: "matcha-awan",
      nama: "Matcha Awan",
      kategori: "non-kopi",
      suhu: "dingin",
      harga: 27000,
      emoji: "🍵",
      deskripsi: "Matcha latte dingin dengan cold foam vanila di atasnya.",
      cocok: { panas: 2, cerah: 2, berawan: 3, gerimis: 1, hujan: 0, badai: 0, dingin: 0 },
    },
    {
      id: "wedang-jahe-susu",
      nama: "Wedang Jahe Susu",
      kategori: "non-kopi",
      suhu: "panas",
      harga: 17000,
      emoji: "🫚",
      deskripsi: "Jahe bakar, gula batu, dan susu. Penghangat badan paling ampuh.",
      cocok: { panas: 0, cerah: 0, berawan: 0, gerimis: 2, hujan: 3, badai: 3, dingin: 3 },
    },
    {
      id: "cokelat-panas-senja",
      nama: "Cokelat Panas Senja",
      kategori: "non-kopi",
      suhu: "panas",
      harga: 25000,
      emoji: "🍫",
      deskripsi: "Dark chocolate kental dengan marshmallow panggang.",
      cocok: { panas: 0, cerah: 0, berawan: 1, gerimis: 2, hujan: 3, badai: 2, dingin: 3 },
    },

    // ---------- Makanan ----------
    {
      id: "pisang-goreng-keju",
      nama: "Pisang Goreng Keju",
      kategori: "makanan",
      suhu: "panas",
      harga: 20000,
      emoji: "🍌",
      deskripsi: "Pisang kepok goreng renyah, keju parut, dan susu kental manis.",
      cocok: { panas: 0, cerah: 1, berawan: 2, gerimis: 3, hujan: 3, badai: 2, dingin: 2 },
    },
    {
      id: "mi-rebus-telur",
      nama: "Mi Rebus Telur Senja",
      kategori: "makanan",
      suhu: "panas",
      harga: 22000,
      emoji: "🍜",
      deskripsi: "Mi rebus kuah kaldu, telur setengah matang, dan cabai rawit.",
      cocok: { panas: 0, cerah: 0, berawan: 1, gerimis: 2, hujan: 3, badai: 3, dingin: 3 },
    },
    {
      id: "roti-bakar-srikaya",
      nama: "Roti Bakar Srikaya",
      kategori: "makanan",
      suhu: "panas",
      harga: 19000,
      emoji: "🍞",
      deskripsi: "Roti bakar tebal dengan selai srikaya pandan buatan sendiri.",
      cocok: { panas: 1, cerah: 2, berawan: 3, gerimis: 2, hujan: 1, badai: 1, dingin: 1 },
    },
    {
      id: "croissant-almond",
      nama: "Croissant Almond",
      kategori: "makanan",
      suhu: "suhu ruang",
      harga: 26000,
      emoji: "🥐",
      deskripsi: "Croissant mentega dengan krim dan irisan almond panggang.",
      cocok: { panas: 2, cerah: 3, berawan: 2, gerimis: 1, hujan: 0, badai: 0, dingin: 1 },
    },
    {
      id: "mangkuk-buah-tropis",
      nama: "Mangkuk Buah Tropis",
      kategori: "makanan",
      suhu: "dingin",
      harga: 23000,
      emoji: "🥭",
      deskripsi: "Mangga, semangka, dan melon segar dengan yogurt dan granola.",
      cocok: { panas: 3, cerah: 2, berawan: 1, gerimis: 0, hujan: 0, badai: 0, dingin: 0 },
    },
  ];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { MENU };
  } else {
    root.KedaiSenja = Object.assign(root.KedaiSenja || {}, { MENU });
  }
})(typeof window !== "undefined" ? window : globalThis);
