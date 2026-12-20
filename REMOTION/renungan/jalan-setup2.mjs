// Tambahan setup Jalan v2: kata selaras, envelope suara untuk gerak mulut.
import fs from "node:fs";
const P = "../../PROJECTS/jalan-ke-kantor-pos-0212ed33";
const kata = JSON.parse(fs.readFileSync(`${P}/transcript/kata.aligned.json`, "utf8")).map((w) => ({ t: w.text.trim(), s: w.startMs, e: w.endMs }));
fs.writeFileSync("src/jalan/kata.json", JSON.stringify(kata));
const b = fs.readFileSync("public/produksi/jalan-ke-kantor-pos-0212ed33/narasi.wav");
let o = 12, fmt, data;
while (o < b.length - 8) { const id = b.toString("latin1", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === "data") { data = [o + 8, Math.min(sz, b.length - o - 8)]; break; } o += 8 + sz + (sz & 1); }
const bps = fmt.bits / 8, frameB = bps * fmt.ch, n = Math.floor(data[1] / frameB);
const rd = (i) => { const p = data[0] + i * frameB; return fmt.bits === 24 ? b.readIntLE(p, 3) / 8388608 : fmt.bits === 16 ? b.readInt16LE(p) / 32768 : b.readInt32LE(p) / 2147483648; };
const per = Math.round(fmt.sr / 30), env = [];
for (let f = 0; f * per < n; f++) { let s = 0, c = 0; for (let i = f * per; i < Math.min(n, (f + 1) * per); i += 4) { const v = rd(i); s += v * v; c++; } env.push(Math.sqrt(s / Math.max(1, c))); }
const sorted = [...env].sort((a, b) => a - b), ref = sorted[Math.floor(sorted.length * 0.95)] || 1;
let sm = 0; const outEnv = env.map((v) => { const x = Math.min(1, v / ref); sm += (x - sm) * (x > sm ? 0.6 : 0.3); return Math.round(sm * 100) / 100; });
fs.writeFileSync("src/jalan/env.json", JSON.stringify(outEnv));
console.log("kata", kata.length, "env", outEnv.length, fmt);
