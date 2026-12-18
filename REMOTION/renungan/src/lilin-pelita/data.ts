import kata from "./kata.json";
import duck from "./duck.json";
import env from "./env.json";
import { Chunk, W } from "../percikan/data";
import { E, FPS, clamp, kf, seg } from "../percikan/util";

export const WORDS: W[] = kata as W[];
export const VOICE_MS = 80614;
export const TOTAL_MS = 82700;
export const TOTAL_FRAMES = Math.ceil((TOTAL_MS / 1000) * FPS);
export const duckAt = (ms: number) => duck.curve[Math.max(0, Math.min(duck.curve.length - 1, Math.round(ms / duck.stepMs)))] / 100;
export const voiceAt = (ms: number) => (env as number[])[Math.max(0, Math.min(env.length - 1, Math.round((ms / 1000) * FPS)))] ?? 0;

export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: W[] = [];
  const flush = () => { if (cur.length) { out.push({ words: cur, from: 0, to: 0 }); cur = []; } };
  WORDS.forEach((w) => {
    const prev = cur[cur.length - 1];
    if (prev && w.s - prev.e > 650) flush();
    cur.push(w);
    const len = cur.reduce((a, x) => a + x.t.length + 1, 0);
    if (/[.?!]["”]?$/.test(w.t) || (/[,]["”]?$/.test(w.t) && cur.length >= 2) || cur.length >= 5 || len > 28) flush();
  });
  flush();
  out.forEach((c, i) => {
    const nxt = out[i + 1];
    c.from = c.words[0].s - 90;
    const hold = c.words[c.words.length - 1].e + 380;
    c.to = nxt ? Math.min(hold, nxt.words[0].s - 40) : hold;
  });
  return out;
})();
export const NEG = new Set(["takut", "habis", "meleleh", "mengalah", "kenyamananku", "kehilangan", "berkorban", "jangan", "tanpa", "ganggu"]);
export const GOOD = new Set(["menerangi", "terang", "damai", "kasih", "mengasihi", "adventus", "lilin", "memberikan", "dirinya", "dinyalakan", "menyalakan"]);

/* ---------------- linimasa dunia ---------------- */
export const GROUND = 1500;
export type CandleDef = { id: string; x: number; lit: number; tone: "gray" | "violet" | "rose" };
export const CANDLES: CandleDef[] = [
  { id: "A", x: 540, lit: 300, tone: "gray" },
  { id: "B", x: 840, lit: 57600, tone: "violet" },
  { id: "C", x: 1140, lit: 58500, tone: "rose" },
  { id: "D", x: 1440, lit: 61100, tone: "violet" },
  { id: "P", x: 1800, lit: 80500, tone: "gray" },
];
export const FLIGHTS = [
  { from: "A", to: "B", t0: 57150, dur: 450 },
  { from: "B", to: "C", t0: 58000, dur: 500 },
  { from: "C", to: "D", t0: 60500, dur: 600 },
];

const H_A: [number, number][] = [[0, 760], [15500, 760], [16300, 735], [44000, 705], [47800, 665], [52000, 615], [54000, 605], [57500, 595], [62000, 575], [64550, 545], [65490, 540], [65900, 520], [66480, 515], [66900, 495], [72000, 445], [80000, 395], [82700, 385]];
export const heightOf = (id: string, ms: number) => {
  if (id === "A") return kf(ms, H_A);
  if (id === "P") return 430;
  const c = CANDLES.find((x) => x.id === id)!;
  return 700 - Math.max(0, ms - c.lit) * 0.0028;
};
export const topOf = (id: string, ms: number) => GROUND - heightOf(id, ms);

const SIZE_A: [number, number][] = [[0, 0], [300, 0.05], [900, 1.15], [1300, 1], [1890, 1], [2300, 0.55], [3000, 0.62], [4300, 0.95], [9000, 1], [9860, 1.25], [11500, 1.1], [15000, 1], [15560, 0.5], [16500, 0.8], [18000, 0.95], [29000, 1], [30170, 0.68], [31200, 0.9], [35300, 0.62], [36200, 0.85], [43540, 0.5], [44300, 0.75], [47740, 0.42], [48500, 0.7], [51940, 0.24], [52800, 0.15], [54000, 0.2], [55500, 0.9], [57000, 1], [82700, 1]];
export const flameSize = (id: string, ms: number) => {
  if (id === "A") return kf(ms, SIZE_A);
  const c = CANDLES.find((x) => x.id === id)!;
  if (ms < c.lit) return 0;
  let s = kf(ms, [[c.lit, 0], [c.lit + 260, 1.25], [c.lit + 700, 1]]);
  if (id === "D") s *= kf(ms, [[75300, 1], [75600, 0.72], [76600, 1]]);
  if (id === "P") s *= 0.95;
  return s;
};
export const flameLean = (ms: number) =>
  kf(ms, [[0, 0], [15500, 0], [15650, -0.6], [16600, 0], [47600, 0], [47740, -0.55], [48600, 0], [51900, 0], [51940, -0.8], [53000, 0], [73940, 0], [75500, 0.28], [79000, 0.35], [80600, 0.1]]);
export const flickAmp = (ms: number) => (ms > 72620 && ms < 73940 ? 0.2 : 1);

const R_A: [number, number][] = [[0, 0], [500, 330], [1000, 540], [2000, 420], [3000, 500], [9000, 520], [9860, 720], [12000, 760], [15500, 760], [16200, 380], [17500, 560], [29500, 700], [31000, 520], [35000, 540], [36200, 410], [43000, 430], [44200, 300], [47500, 235], [51900, 120], [53000, 60], [54500, 400], [56500, 700]];
export const lightR = (id: string, ms: number) => {
  if (id === "A") return kf(ms, R_A);
  const s = flameSize(id, ms);
  if (id === "P") return 640 * s + 300 * bloomAt(ms);
  return 650 * Math.min(1.1, s);
};
export const warmAt = (ms: number) => kf(ms, [[0, 0], [56000, 0], [57800, 0.35], [61500, 1], [82700, 1]]);
export const bloomAt = (ms: number) => kf(ms, [[80500, 0], [81400, 1], [82700, 0.85]]);

/* tetesan lilin A: menempel lalu jatuh */
export const DRIPS = [
  { t0: 15600, dx: -40, len: 120, w: 15 },
  { t0: 47800, dx: 44, len: 150, w: 16 },
  { t0: 52000, dx: -18, len: 190, w: 17 },
  { t0: 62100, dx: 32, len: 100, w: 14 },
  { t0: 65500, dx: -46, len: 110, w: 14 },
  { t0: 66500, dx: 14, len: 90, w: 13 },
  { t0: 70200, dx: -30, len: 130, w: 14 },
];
export const dripEnd = (d: (typeof DRIPS)[number]) => d.t0 + d.len * 6;
const G = 1500; // px/s^2 jatuh
export const dropFall = (d: (typeof DRIPS)[number]) => {
  const t0 = dripEnd(d);
  const ys = topOf("A", d.t0) + 8 + d.len;
  const dur = Math.sqrt((2 * (GROUND - ys)) / G) * 1000;
  return { t0, ys, tl: t0 + dur, g: G };
};

/* SFX */
export type Sfx = { ms: number; n: string; v?: number; d?: "lilin" | "percikan" };
export const SFX: Sfx[] = [
  { ms: 250, n: "strike", v: 0.9, d: "lilin" },
  { ms: 2300, n: "heart", v: 0.7, d: "lilin" },
  { ms: 3100, n: "breath", v: 0.5, d: "lilin" },
  { ms: 9800, n: "glow", v: 0.35, d: "lilin" },
  { ms: 15500, n: "breath", v: 0.7, d: "lilin" },
  { ms: 19500, n: "hush", v: 0.45, d: "lilin" },
  { ms: 27000, n: "glow", v: 0.25, d: "lilin" },
  { ms: 30170, n: "slash", v: 0.85, d: "lilin" }, { ms: 30250, n: "scribble", v: 0.5, d: "lilin" },
  { ms: 32800, n: "glow", v: 0.25, d: "lilin" },
  { ms: 35340, n: "slash", v: 0.85, d: "lilin" }, { ms: 35420, n: "scribble", v: 0.5, d: "lilin" },
  { ms: 38500, n: "glow", v: 0.25, d: "lilin" },
  { ms: 43540, n: "slash", v: 0.9, d: "lilin" }, { ms: 43620, n: "scribble", v: 0.6, d: "lilin" },
  { ms: 46300, n: "heart", v: 0.6, d: "lilin" }, { ms: 47740, n: "heart", v: 0.85, d: "lilin" }, { ms: 49300, n: "heart", v: 0.7, d: "lilin" }, { ms: 50700, n: "heart", v: 0.8, d: "lilin" }, { ms: 51940, n: "heart", v: 1, d: "lilin" },
  { ms: 52200, n: "hush", v: 0.6, d: "lilin" },
  { ms: 53100, n: "breath", v: 0.9, d: "lilin" }, { ms: 53200, n: "whoosh", v: 0.45, d: "percikan" },
  { ms: 57150, n: "whoosh", v: 0.3, d: "percikan" }, { ms: 57600, n: "ignite", v: 0.8, d: "lilin" }, { ms: 57620, n: "glow", v: 0.5, d: "lilin" },
  { ms: 58000, n: "whoosh", v: 0.3, d: "percikan" }, { ms: 58500, n: "ignite", v: 0.8, d: "lilin" },
  { ms: 60500, n: "whoosh", v: 0.3, d: "percikan" }, { ms: 61100, n: "ignite", v: 0.8, d: "lilin" }, { ms: 61120, n: "glow", v: 0.6, d: "lilin" },
  { ms: 65490, n: "tick", v: 0.6, d: "percikan" }, { ms: 66490, n: "tick", v: 0.6, d: "percikan" },
  { ms: 72620, n: "hush", v: 0.5, d: "lilin" },
  { ms: 73940, n: "whoosh", v: 0.3, d: "percikan" },
  { ms: 75400, n: "whoosh", v: 0.35, d: "percikan" }, { ms: 75800, n: "ignite", v: 0.7, d: "lilin" }, { ms: 75820, n: "glow", v: 0.6, d: "lilin" }, { ms: 80500, n: "ignite", v: 0.9, d: "lilin" }, { ms: 80520, n: "glow", v: 0.9, d: "lilin" },
  ...DRIPS.map((d): Sfx => ({ ms: dropFall(d).tl, n: "drip", v: 0.55, d: "lilin" })),
];
void E; void clamp; void seg;
