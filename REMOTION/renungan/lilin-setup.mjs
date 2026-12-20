// Siapkan data video "Lilin yang takut habis": kata, ducking, envelope suara, SFX sintetis lokal.
import fs from "node:fs";
const P = "../../PROJECTS/lilin-yang-takut-habis-f6b20074";
const kata = JSON.parse(fs.readFileSync(`${P}/transcript/kata.json`, "utf8")).map((w) => ({ t: w.text.trim(), s: w.startMs, e: w.endMs }));
fs.writeFileSync("src/lilin/kata.json", JSON.stringify(kata));
fs.copyFileSync(`${P}/audio/duck.json`, "src/lilin/duck.json");
// envelope amplitudo per frame (30 fps)
const b = fs.readFileSync("public/produksi/lilin-yang-takut-habis-f6b20074/narasi.wav");
let o = 12, fmt, data;
while (o < b.length - 8) { const id = b.toString("latin1", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === "data") { data = [o + 8, Math.min(sz, b.length - o - 8)]; break; } o += 8 + sz + (sz & 1); }
const bps = fmt.bits / 8, frameB = bps * fmt.ch, n = Math.floor(data[1] / frameB);
const rd = (i) => { const p = data[0] + i * frameB; return fmt.bits === 24 ? b.readIntLE(p, 3) / 8388608 : fmt.bits === 16 ? b.readInt16LE(p) / 32768 : b.readInt32LE(p) / 2147483648; };
const per = Math.round(fmt.sr / 30), env = [];
for (let f = 0; f * per < n; f++) { let s = 0, c = 0; for (let i = f * per; i < Math.min(n, (f + 1) * per); i += 4) { const v = rd(i); s += v * v; c++; } env.push(Math.sqrt(s / Math.max(1, c))); }
const sorted = [...env].sort((a, b) => a - b), ref = sorted[Math.floor(sorted.length * 0.95)] || 1;
let sm = 0; const outEnv = env.map((v) => { const x = Math.min(1, v / ref); sm += (x - sm) * (x > sm ? 0.6 : 0.3); return Math.round(sm * 100) / 100; });
fs.writeFileSync("src/lilin/env.json", JSON.stringify(outEnv));
console.log("kata", kata.length, "env", outEnv.length, fmt);
// ---- SFX ----
const SR = 44100, out = "public/lilin-sfx";
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function wav(name, samples) {
  const n2 = samples.length, buf = Buffer.alloc(44 + n2 * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n2 * 2, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n2 * 2, 40);
  let pk = 0; for (const s of samples) pk = Math.max(pk, Math.abs(s)); const g = pk > 0 ? 0.89 / pk : 1;
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * g)) * 32767), 44 + i * 2));
  fs.writeFileSync(`${out}/${name}.wav`, buf);
}
const gen = (sec, f) => Array.from({ length: Math.floor(sec * SR) }, (_, i) => f(i / SR, i));
// strike: korek api digores lalu menyala
{ let lp = 0; wav("strike", gen(0.9, (t) => { lp += (rnd() - lp) * (t < 0.22 ? 0.7 : 0.12); const scr = t < 0.22 ? lp * 0.9 * (0.5 + 0.5 * Math.sin(t * 600)) : 0; const fl = t >= 0.2 ? lp * Math.min(1, (t - 0.2) * 14) * Math.exp(-(t - 0.2) * 5) * 1.3 : 0; return scr + fl; })); }
// ignite: sumbu menyala dari percikan
{ let lp = 0; wav("ignite", gen(0.5, (t) => { lp += (rnd() - lp) * 0.2; return (lp * 0.8 * Math.exp(-t * 7) + Math.sin(2 * Math.PI * (300 + 900 * t) * t) * 0.15 * Math.exp(-t * 9)) * Math.min(1, t * 200); })); }
// drip: tetes lilin jatuh ke genangan
wav("drip", gen(0.22, (t) => Math.sin(2 * Math.PI * (1500 * Math.exp(-t * 28) + 320) * t) * Math.exp(-t * 22) * Math.min(1, t * 1200)));
// breath: embusan napas
{ let lp = 0, lp2 = 0; wav("breath", gen(1.1, (t) => { const e = Math.sin(Math.PI * Math.min(1, t / 1.1)) ** 2; lp += (rnd() - lp) * 0.08; lp2 += (lp - lp2) * 0.3; return lp2 * e * 2; })); }
// heart: denyut rendah dua ketukan
wav("heart", gen(0.7, (t) => { const k = (a, d) => Math.sin(2 * Math.PI * (70 * Math.exp(-(t - a) * 12) + 38) * (t - a)) * Math.exp(-(t - a) * 16) * (t >= a ? 1 : 0); return k(0, 0) + 0.7 * k(0.22, 0); }));
// scribble: coretan arang
{ let lp = 0; wav("scribble", gen(0.7, (t) => { lp += (rnd() - lp) * 0.5; const m = 0.5 + 0.5 * Math.sin(t * 90 + Math.sin(t * 23) * 3); return lp * m * Math.sin(Math.PI * Math.min(1, t / 0.7)) * 0.9; })); }
// slash: sapuan goresan tebal
{ let lp = 0; wav("slash", gen(0.35, (t) => { lp += (rnd() - lp) * (0.1 + t * 1.5); return lp * Math.exp(-t * 7) * Math.min(1, t * 90); })); }
// hush: drone sunyi rendah yang menahan napas
wav("hush", gen(2.4, (t) => { const e = Math.sin(Math.PI * Math.min(1, t / 2.4)) ** 2; return (Math.sin(2 * Math.PI * 55 * t) * 0.6 + Math.sin(2 * Math.PI * 82.5 * t + 1) * 0.3) * e; }));
// glow: lonceng hangat saat cahaya dibagikan
wav("glow", gen(2.4, (t) => [1, 1.5, 2.0, 3.0].reduce((a, m, k) => a + Math.sin(2 * Math.PI * 392 * m * t) * Math.exp(-t * (1.6 + k * 1.2)) / (k + 1), 0) * Math.min(1, t * 120)));
console.log("sfx ok");
