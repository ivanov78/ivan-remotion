// Siapkan data video "Jalan ke kantor pos": ducking dan SFX sintetis lokal.
import fs from "node:fs";
const P = "../../PROJECTS/jalan-ke-kantor-pos-0212ed33";
fs.copyFileSync(`${P}/audio/duck.json`, "src/jalan/duck.json");
const out = "public/jalan-sfx";
fs.mkdirSync(out, { recursive: true });
for (const n of ["step", "tap", "setdown", "hush", "glow"]) fs.copyFileSync(`public/tuhan-sfx/${n}.wav`, `${out}/${n}.wav`);
const SR = 44100;
let seed = 23; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function wav(name, samples) {
  const n2 = samples.length, buf = Buffer.alloc(44 + n2 * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n2 * 2, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n2 * 2, 40);
  let pk = 0; for (const s of samples) pk = Math.max(pk, Math.abs(s)); const g = pk > 0 ? 0.89 / pk : 1;
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * g)) * 32767), 44 + i * 2));
  fs.writeFileSync(`${out}/${name}.wav`, buf);
}
const gen = (sec, f) => Array.from({ length: Math.floor(sec * SR) }, (_, i) => f(i / SR, i));
// pop: stiker muncul, sapuan nada naik singkat
wav("pop", gen(0.22, (t) => Math.sin(2 * Math.PI * (380 + 1400 * t) * t) * Math.exp(-t * 22) * Math.min(1, t * 900)));
// getar: papan penunjuk bergetar
wav("getar", gen(0.45, (t) => (Math.sin(2 * Math.PI * 70 * t) * 0.6 + Math.sin(2 * Math.PI * 1100 * t) * 0.25 * Math.sin(2 * Math.PI * 38 * t)) * Math.exp(-t * 7) * Math.min(1, t * 500)));
// swish: anak melenggang pergi, desau
{ let lp = 0; wav("swish", gen(0.5, (t) => { lp += (rnd() - lp) * (0.1 + 0.5 * t); return lp * Math.sin(Math.PI * Math.min(1, t / 0.5)) * 0.9; })); }
// ting: lonceng kecil pintu kantor pos
wav("ting", gen(1.1, (t) => (Math.sin(2 * Math.PI * 2093 * t) * 0.7 + Math.sin(2 * Math.PI * 3136 * t) * 0.35) * Math.exp(-t * 5) * Math.min(1, t * 600)));
console.log("jalan-sfx ok");
