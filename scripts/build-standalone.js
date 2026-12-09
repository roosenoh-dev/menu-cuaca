/*
 * Gabungkan index.html + css/ + js/ menjadi satu file mandiri: standalone/index.html.
 * Jalankan: npm run build
 */
const fs = require("node:fs");
const path = require("node:path");

const akar = path.join(__dirname, "..");
const baca = (f) => fs.readFileSync(path.join(akar, f), "utf8");

let html = baca("index.html");
html = html.replace(
  /<link rel="stylesheet" href="([^"]+)" \/>/g,
  (_, href) => `<style>\n${baca(href)}</style>`
);
html = html.replace(
  /<script src="([^"]+)"><\/script>/g,
  (_, src) => `<script>\n${baca(src).replace(/<\/script/gi, "<\\/script")}</script>`
);

if (/<link rel="stylesheet"|<script src=/.test(html)) {
  throw new Error("Masih ada file eksternal yang belum digabung.");
}

const tujuan = path.join(akar, "standalone", "index.html");
fs.mkdirSync(path.dirname(tujuan), { recursive: true });
fs.writeFileSync(tujuan, html);
console.log(`Tertulis: ${path.relative(akar, tujuan)} (${(html.length / 1024).toFixed(1)} KB)`);
