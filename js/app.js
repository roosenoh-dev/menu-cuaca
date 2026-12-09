/*
 * Bagian tampilan: ambil cuaca, lalu tampilkan 3 rekomendasi.
 * Sumber cuaca: Open-Meteo (gratis, tanpa API key).
 */
(function () {
  const { MENU, CUACA, klasifikasiCuaca, rekomendasikan, formatRupiah } = window.KedaiSenja;

  // Lokasi cadangan bila izin lokasi ditolak / tidak tersedia.
  const LOKASI_DEFAULT = { lat: -6.2, lon: 106.816, nama: "Jakarta (lokasi bawaan)" };

  const el = {
    status: document.getElementById("status-cuaca"),
    ikon: document.getElementById("ikon-cuaca"),
    label: document.getElementById("label-cuaca"),
    detail: document.getElementById("detail-cuaca"),
    sapaan: document.getElementById("sapaan"),
    daftar: document.getElementById("daftar-rekomendasi"),
    pilihan: document.getElementById("pilihan-cuaca"),
    tombolLokasi: document.getElementById("tombol-lokasi"),
    menuLengkap: document.getElementById("menu-lengkap"),
  };

  function tampilkanCuaca(kunci, detail) {
    const info = CUACA[kunci];
    document.body.dataset.cuaca = kunci;
    el.ikon.textContent = info.ikon;
    el.label.textContent = info.label;
    el.detail.textContent = detail;
    el.sapaan.textContent = info.sapaan;

    for (const tombol of el.pilihan.querySelectorAll("button")) {
      tombol.setAttribute("aria-pressed", String(tombol.dataset.cuaca === kunci));
    }
    tampilkanRekomendasi(kunci);
  }

  function tampilkanRekomendasi(kunci) {
    const hasil = rekomendasikan(MENU, kunci, 3);
    el.daftar.innerHTML = "";
    hasil.forEach((item, i) => {
      const li = document.createElement("li");
      li.className = "kartu";
      li.style.animationDelay = `${i * 90}ms`;
      li.innerHTML = `
        <span class="peringkat">#${i + 1}</span>
        <span class="emoji" aria-hidden="true">${item.emoji}</span>
        <h3>${item.nama}</h3>
        <p class="deskripsi">${item.deskripsi}</p>
        <div class="meta">
          <span class="tag">${item.kategori}</span>
          <span class="tag">${item.suhu}</span>
          <span class="harga">${formatRupiah(item.harga)}</span>
        </div>`;
      el.daftar.appendChild(li);
    });
  }

  function tampilkanMenuLengkap() {
    const urutKategori = ["kopi", "non-kopi", "makanan"];
    el.menuLengkap.innerHTML = urutKategori
      .map((kat) => {
        const baris = MENU.filter((m) => m.kategori === kat)
          .map((m) => `<li><span>${m.emoji} ${m.nama}</span><span>${formatRupiah(m.harga)}</span></li>`)
          .join("");
        return `<div><h3>${kat}</h3><ul>${baris}</ul></div>`;
      })
      .join("");
  }

  async function ambilCuaca(lat, lon) {
    const url =
      "https://api.open-meteo.com/v1/forecast" +
      `?latitude=${lat}&longitude=${lon}` +
      "&current=temperature_2m,weather_code&timezone=auto";
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo menjawab ${res.status}`);
    const data = await res.json();
    return { suhu: data.current.temperature_2m, kode: data.current.weather_code };
  }

  function mintaLokasi() {
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) return reject(new Error("Geolokasi tidak didukung"));
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude, nama: "lokasimu" }),
        reject,
        { timeout: 8000, maximumAge: 10 * 60 * 1000 }
      );
    });
  }

  async function muatCuacaOtomatis() {
    el.status.classList.add("memuat");
    el.label.textContent = "Membaca langit…";
    el.detail.textContent = "Meminta izin lokasi untuk cek cuaca.";

    let lokasi;
    try {
      lokasi = await mintaLokasi();
    } catch {
      lokasi = LOKASI_DEFAULT;
    }

    try {
      const { suhu, kode } = await ambilCuaca(lokasi.lat, lokasi.lon);
      const kunci = klasifikasiCuaca(kode, suhu);
      tampilkanCuaca(kunci, `${Math.round(suhu)}°C di ${lokasi.nama} · data Open-Meteo`);
    } catch (err) {
      console.warn("Gagal mengambil cuaca:", err);
      tampilkanCuaca("cerah", "Cuaca tidak bisa diambil. Pilih cuaca secara manual di bawah.");
    } finally {
      el.status.classList.remove("memuat");
    }
  }

  // Tombol pilihan cuaca manual.
  el.pilihan.innerHTML = Object.entries(CUACA)
    .map(
      ([kunci, info]) =>
        `<button type="button" data-cuaca="${kunci}" aria-pressed="false">${info.ikon} ${info.label}</button>`
    )
    .join("");
  el.pilihan.addEventListener("click", (e) => {
    const tombol = e.target.closest("button[data-cuaca]");
    if (tombol) tampilkanCuaca(tombol.dataset.cuaca, "Dipilih manual.");
  });
  el.tombolLokasi.addEventListener("click", muatCuacaOtomatis);

  tampilkanMenuLengkap();
  muatCuacaOtomatis();
})();
