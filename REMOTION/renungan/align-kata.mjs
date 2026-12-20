// Selaraskan waktu kata Whisper dengan segmen suara nyata di audio final.
// Pakai: node align-kata.mjs <ID proyek>
// Hasil: PROJECTS/<ID>/transcript/kata.aligned.json (kata.json tidak diubah)
import fs from "node:fs";
import { spawnSync } from "node:child_process";

const id = process.argv[2];
if (!id) throw new Error("Beri ID proyek");
const P = `../../PROJECTS/${id}`;
const kata = JSON.parse(fs.readFileSync(`${P}/transcript/kata.json`, "utf8"));
const dur = JSON.parse(fs.readFileSync(`${P}/audio/duck.json`, "utf8")).durationMs;

// 1) jeda nyata dengan ffmpeg
const r = spawnSync("ffmpeg", ["-hide_banner", "-i", `${P}/audio/final.wav`, "-af", "silencedetect=noise=-38dB:d=0.14", "-f", "null", "-"], { encoding: "utf8" });
const log = (r.stderr || "") + (r.stdout || "");
const sil = [];
let cur = null;
for (const m of log.matchAll(/silence_(start|end): ([\d.]+)/g)) {
  if (m[1] === "start") cur = Math.round(+m[2] * 1000);
  else if (cur !== null) { sil.push([cur, Math.round(+m[2] * 1000)]); cur = null; }
}
if (cur !== null) sil.push([cur, dur]);
// 2) segmen suara = komplemen jeda, buang yang sangat pendek
let runs = [];
let t = 0;
for (const [a, b] of sil) { if (a - t > 120) runs.push([t, a]); t = Math.max(t, b); }
if (dur - t > 120) runs.push([t, dur]);
console.log("segmen suara:", runs.length, "jeda:", sil.length);

// 3) DP: tiap segmen mendapat blok kata berurutan, kata dibagi menurut jumlah huruf
const W = kata.map((k) => ({ t: k.text.trim(), s: k.startMs, e: k.endMs, c: Math.max(0.15, k.confidence ?? 0.5), w: Math.max(2, k.text.replace(/[^\p{L}]/gu, "").length + 1) }));
const n = W.length, R = runs.length;
const pre = [0];
W.forEach((x) => pre.push(pre[pre.length - 1] + x.w));
const totalSpeech = runs.reduce((a, [x, y]) => a + (y - x), 0);
const medRate = pre[n] / totalSpeech; // bobot per ms
function cost(k, a, b) {
  // letakkan kata a..b-1 di segmen k, kembalikan biaya
  const [x, y] = runs[k];
  const len = y - x;
  if (b === a) return 0;
  const weight = pre[b] - pre[a];
  const rate = weight / len;
  let c = 0;
  let acc = 0;
  for (let i = a; i < b; i++) {
    const ts = x + (acc / weight) * len;
    acc += W[i].w;
    const te = x + (acc / weight) * len;
    const mid = (ts + te) / 2, wm = (W[i].s + W[i].e) / 2;
    c += (0.35 + W[i].c) * Math.min(4000, Math.abs(mid - wm));
  }
  const dev = Math.abs(Math.log(rate / medRate));
  if (dev > 0.35) c += 6000 * (dev - 0.35) * (len / 1000);
  // jeda panjang jatuh di tanda baca: kata terakhir sebelum jeda harus berakhir dengan tanda baca
  const gap = k + 1 < R ? runs[k + 1][0] - runs[k][1] : 9999;
  if (gap >= 450 && !/[.,?!;:]["”]?$/.test(W[b - 1].t)) c += gap >= 700 ? 5000 : 800;
  if (len > 500 && b === a) c += 400;
  return c;
}
const INF = 1e18;
const dp = Array.from({ length: R + 1 }, () => new Float64Array(n + 1).fill(INF));
const bk = Array.from({ length: R + 1 }, () => new Int32Array(n + 1).fill(-1));
dp[0][0] = 0;
for (let k = 0; k < R; k++) {
  for (let a = 0; a <= n; a++) {
    if (dp[k][a] >= INF) continue;
    for (let b = a; b <= Math.min(n, a + 40); b++) {
      const c = dp[k][a] + cost(k, a, b);
      if (c < dp[k + 1][b]) { dp[k + 1][b] = c; bk[k + 1][b] = a; }
    }
  }
}
// telusuri
const assign = new Array(R);
let b = n;
for (let k = R; k >= 1; k--) { const a = bk[k][b]; assign[k - 1] = [a, b]; b = a; }
const out = kata.map((k) => ({ ...k }));
assign.forEach(([a, bb], k) => {
  if (bb === a) return;
  const [x, y] = runs[k];
  const len = y - x, weight = pre[bb] - pre[a];
  let acc = 0;
  for (let i = a; i < bb; i++) {
    const ts = Math.round(x + (acc / weight) * len);
    acc += W[i].w;
    const te = Math.round(x + (acc / weight) * len);
    out[i].startMs = ts; out[i].endMs = te; out[i].aligned = true;
  }
});
fs.writeFileSync(`${P}/transcript/kata.aligned.json`, JSON.stringify(out));
const diffs = out.map((o, i) => ({ i, t: W[i].t, d: o.startMs - kata[i].startMs, old: kata[i].startMs, nw: o.startMs }));
const big = diffs.filter((x) => Math.abs(x.d) > 300);
console.log("kata digeser >300 ms:", big.length, "dari", n);
big.forEach((x) => console.log(String(x.old).padStart(6), "->", String(x.nw).padStart(6), (x.d > 0 ? "+" : "") + x.d, x.t));
