// Siapkan data video "Lilin yang takut habis": kata, ducking, envelope suara, SFX sintetis lokal.
import fs from "node:fs";
const P = "../../PROJECTS/tuhan-datang-tanpa-notifikasi-174662b3";
const kata = JSON.parse(fs.readFileSync(`${P}/transcript/kata.json`, "utf8")).map((w) => ({ t: w.text.trim(), s: w.startMs, e: w.endMs }));
fs.writeFileSync("src/tuhan/kata.json", JSON.stringify(kata));
fs.copyFileSync(`${P}/audio/duck.json`, "src/tuhan/duck.json");
// envelope amplitudo per frame (30 fps)
const b = fs.readFileSync("public/produksi/tuhan-datang-tanpa-notifikasi-174662b3/narasi.wav");
let o = 12, fmt, data;
while (o < b.length - 8) { const id = b.toString("latin1", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === "data") { data = [o + 8, Math.min(sz, b.length - o - 8)]; break; } o += 8 + sz + (sz & 1); }
const bps = fmt.bits / 8, frameB = bps * fmt.ch, n = Math.floor(data[1] / frameB);
const rd = (i) => { const p = data[0] + i * frameB; return fmt.bits === 24 ? b.readIntLE(p, 3) / 8388608 : fmt.bits === 16 ? b.readInt16LE(p) / 32768 : b.readInt32LE(p) / 2147483648; };
const per = Math.round(fmt.sr / 30), env = [];
for (let f = 0; f * per < n; f++) { let s = 0, c = 0; for (let i = f * per; i < Math.min(n, (f + 1) * per); i += 4) { const v = rd(i); s += v * v; c++; } env.push(Math.sqrt(s / Math.max(1, c))); }
const sorted = [...env].sort((a, b) => a - b), ref = sorted[Math.floor(sorted.length * 0.95)] || 1;
let sm = 0; const outEnv = env.map((v) => { const x = Math.min(1, v / ref); sm += (x - sm) * (x > sm ? 0.6 : 0.3); return Math.round(sm * 100) / 100; });
fs.writeFileSync("src/tuhan/env.json", JSON.stringify(outEnv));
console.log("kata", kata.length, "env", outEnv.length, fmt);
// ---- SFX ----
const SR = 44100, out = "public/tuhan-sfx";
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

// ping: nada notifikasi dua nada, bersih dan dingin
wav("ping", gen(0.9, (t) => (Math.sin(2*Math.PI*1318*t)*Math.exp(-t*7) + (t>0.11 ? Math.sin(2*Math.PI*1760*(t-0.11))*Math.exp(-(t-0.11)*6)*0.8 : 0)) * Math.min(1, t*400)));
// tap: ketukan jari di kaca
{ let lp = 0; wav("tap", gen(0.12, (t) => { lp += (rnd()-lp)*0.35; return (lp*0.6 + Math.sin(2*Math.PI*210*t)*0.7)*Math.exp(-t*55)*Math.min(1,t*900); })); }
// setdown: ponsel diletakkan di tanah
{ let lp = 0; wav("setdown", gen(0.5, (t) => { lp += (rnd()-lp)*0.25; return (Math.sin(2*Math.PI*(90*Math.exp(-t*9)+55)*t)*Math.exp(-t*12) + lp*0.35*Math.exp(-t*60))*Math.min(1,t*800); })); }
// step: langkah lembut
{ let lp = 0; wav("step", gen(0.16, (t) => { lp += (rnd()-lp)*0.2; return (Math.sin(2*Math.PI*105*t)*0.8 + lp*0.4)*Math.exp(-t*34)*Math.min(1,t*700); })); }
// breath, heart, scribble, hush, glow, ignite memakai versi lilin
console.log("sfx ok");
for (const n of ["breath", "heart", "scribble", "hush", "glow", "ignite"]) fs.copyFileSync(`public/lilin-sfx/${n}.wav`, `${out}/${n}.wav`);
