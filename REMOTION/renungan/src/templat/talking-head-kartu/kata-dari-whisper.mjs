// Ubah hasil Whisper (captions per token) jadi daftar kata {t,a,b} dalam ms video ASLI, dibuang setelah detik akhir.
// Pakai: node kata-dari-whisper.mjs transkrip.json kata-asli.json 200.6
import fs from "node:fs";
const [masuk, keluar, akhir = "1e9"] = process.argv.slice(2);
const j = JSON.parse(fs.readFileSync(masuk, "utf8"));
const caps = Array.isArray(j) ? j : j.captions;
const w = [];
for (const c of caps) {
  if (c.startMs > +akhir * 1000) break;
  if (c.text.startsWith(" ") || !w.length) w.push({ t: c.text.trim(), a: c.startMs, b: c.endMs });
  else {
    w[w.length - 1].t += c.text;
    w[w.length - 1].b = c.endMs;
  }
}
fs.writeFileSync(keluar, JSON.stringify(w));
console.log("kata:", w.length);
