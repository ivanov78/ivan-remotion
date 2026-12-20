// Sintesis SFX lokal untuk video Percikan (tanpa sampel pihak ketiga).
import fs from "node:fs";
const SR = 44100;
const out = "public/percikan-sfx";
fs.mkdirSync(out, { recursive: true });
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function wav(name, samples) {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  let peak = 0; for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const g = peak > 0 ? 0.89 / peak : 1;
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * g)) * 32767), 44 + i * 2));
  fs.writeFileSync(`${out}/${name}.wav`, buf);
}
const gen = (sec, f) => Array.from({ length: Math.floor(sec * SR) }, (_, i) => f(i / SR, i));
// plop: tetes air jatuh (sinus turun cepat)
wav("plop", gen(0.28, (t) => { const f = 900 * Math.exp(-t * 14) + 180; return Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 16) * Math.min(1, t * 900); }));
wav("plop2", gen(0.22, (t) => { const f = 1300 * Math.exp(-t * 18) + 260; return Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 20) * Math.min(1, t * 900); }));
// splash: derau terfilter + gelembung
{ let lp = 0, lp2 = 0; wav("splash", gen(0.55, (t) => { const n = rnd(); lp += (n - lp) * (0.55 - 0.4 * Math.min(1, t * 3)); lp2 += (lp - lp2) * 0.5; return (lp - lp2 * 0.6) * Math.exp(-t * 7) * Math.min(1, t * 400) + Math.sin(2*Math.PI*(500+700*t)*t)*Math.exp(-t*25)*0.3; })); }
// splat: benturan basah
{ let lp = 0; wav("splat", gen(0.3, (t) => { lp += (rnd() - lp) * 0.25; return (lp * 1.2 + Math.sin(2 * Math.PI * 110 * Math.exp(-t * 6) * t * 3) * 0.7) * Math.exp(-t * 16) * Math.min(1, t * 700); })); }
// whoosh: derau menyapu
{ let lp = 0; wav("whoosh", gen(0.5, (t) => { const c = 0.04 + 0.5 * Math.sin(Math.PI * Math.min(1, t / 0.5)) ** 2; lp += (rnd() - lp) * c; return lp * Math.sin(Math.PI * Math.min(1, t / 0.5)) ** 1.5; })); }
// chime: lonceng kecil berkilau
wav("chime", gen(1.4, (t) => [1, 2.01, 3.02, 4.2].reduce((a, m, k) => a + Math.sin(2 * Math.PI * 880 * m * t) * Math.exp(-t * (3 + k * 2.2)) / (k + 1), 0) * Math.min(1, t * 600)));
wav("chime-low", gen(1.8, (t) => [1, 2.0, 3.0].reduce((a, m, k) => a + Math.sin(2 * Math.PI * 523 * m * t) * Math.exp(-t * (2 + k * 2)) / (k + 1), 0) * Math.min(1, t * 400)));
// pop: gelembung / kartu muncul
wav("pop", gen(0.14, (t) => Math.sin(2 * Math.PI * (500 + 1800 * t) * t) * Math.exp(-t * 32) * Math.min(1, t * 1500)));
// tick: ketukan ringan
wav("tick", gen(0.07, (t) => (Math.sin(2 * Math.PI * 1800 * t) * 0.6 + rnd() * 0.4) * Math.exp(-t * 90)));
// thud: palu/ketukan
wav("thud", gen(0.3, (t) => Math.sin(2 * Math.PI * (140 * Math.exp(-t * 9) + 50) * t) * Math.exp(-t * 14) * Math.min(1, t * 900)));
// rise: naik harapan
wav("rise", gen(1.2, (t) => { const f = 300 + 700 * (t / 1.2) ** 2; return Math.sin(2 * Math.PI * f * t) * Math.sin(Math.PI * Math.min(1, t / 1.2)) * 0.6 + Math.sin(2 * Math.PI * f * 1.5 * t) * Math.sin(Math.PI * Math.min(1, t / 1.2)) * 0.25; }));
// boom lembut: ledakan bintang
{ let lp = 0; wav("burst", gen(0.9, (t) => { lp += (rnd() - lp) * 0.2; return (lp * 0.7 + Math.sin(2 * Math.PI * 70 * t) * 0.8) * Math.exp(-t * 5) * Math.min(1, t * 500); })); }
console.log("ok");
