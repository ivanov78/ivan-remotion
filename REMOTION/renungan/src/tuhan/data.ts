import kata from "./kata.json";
import duck from "./duck.json";
import env from "./env.json";
import { Chunk, W } from "../percikan/data";
import { FPS, kf } from "../percikan/util";

export const WORDS: W[] = kata as W[];
export const VOICE_MS = 78528;
export const TOTAL_MS = 80700;
export const TOTAL_FRAMES = Math.ceil((TOTAL_MS / 1000) * FPS);
export const duckAt = (ms: number) => duck.curve[Math.max(0, Math.min(duck.curve.length - 1, Math.round(ms / duck.stepMs)))] / 100;
export const voiceAt = (ms: number) => (env as number[])[Math.max(0, Math.min(env.length - 1, Math.round((ms / 1000) * FPS)))] ?? 0;

/* ---- takarir: pecah per satuan makna ---- */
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
export const NEG = new Set(["cek", "nanti", "menatap", "layar", "sedih", "menunggu", "diam", "tetap", "hp", "hpnya", "hpmu", "bunyi", "notifikasi", "diingatkan"]);
export const GOOD = new Set(["wajah", "bicara", "didengarkan", "letakkanlah", "tatap", "baik-baik", "tuhan", "datang", "mengangkat", "adventus", "berjaga-jaga", "kecil", "sebentar", "tanyakan", "terkadang"]);

/* ---- linimasa dunia (ms absolut pada audio final) ---- */
export const GROUND = 1500;
export const SOSOK_X = 1000;
export const SOSOK_S = 1.12;
export const PHONE_GROUND: [number, number] = [610, 1486];

/** besar api orang lain (0..1.3): meredup tiap Nanti, bangkit saat ditatap */
export const sosokFlame = (ms: number) =>
  kf(ms, [[0, 0.62], [15800, 0.62], [16400, 0.5], [30000, 0.48], [36900, 0.46], [37700, 0.27], [42800, 0.26], [43500, 0.1], [47000, 0.1], [52400, 0.1], [53900, 0.22], [58000, 0.3], [66000, 0.34], [71000, 0.34], [71650, 1.1], [73500, 1.25], [78500, 1.2]]);
/** kecerahan layar ponsel */
export const phoneI = (ms: number) => {
  const pulses = [300, 1500, 4650, 4790, 4930, 47100, 76500];
  let p = 0;
  for (const t of pulses) if (ms >= t) p = Math.max(p, Math.exp(-(ms - t) / 420) * (t === 47100 || t === 76500 ? 0.55 : 1));
  const base = kf(ms, [[0, 0.78], [4500, 0.85], [8600, 0.8], [8900, 0.28], [10100, 0.28], [10300, 0.8], [11800, 0.8], [11950, 0.9], [16000, 0.75], [43400, 0.75], [43900, 0.5], [45000, 0.55], [47000, 0.75], [60000, 0.7], [63400, 0.7], [64300, 0.4], [66000, 0.22], [76400, 0.2], [76600, 0.25], [80000, 0.15]]);
  return Math.min(1.6, base + p * 0.9);
};
/** pengungkapan sosok: 0 siluet, 1 berwarna */
export const reveal = (ms: number) => kf(ms, [[0, 0], [70400, 0], [72200, 1], [90000, 1]]);
/** fajar hangat dari bawah */
export const dawnAt = (ms: number) => kf(ms, [[0, 0], [54800, 0], [60500, 0.5], [70000, 0.7], [73000, 1]]);
/** meja */
export const tableAt = (ms: number) => ({ draw: kf(ms, [[13000, 0], [14400, 1]]), fade: kf(ms, [[55400, 1], [58200, 0]]) });

/* ---- riak dan percikan ---- */
export type Ripple = { t0: number; at: "phone" | "pocket" | "sosok" | "mid" | "ground"; col: "blue" | "gold"; r: number; dur: number; ghost?: boolean };
export const RIPPLES: Ripple[] = [
  { t0: 300, at: "phone", col: "blue", r: 520, dur: 1600 },
  { t0: 1500, at: "phone", col: "blue", r: 700, dur: 1900 },
  { t0: 4650, at: "phone", col: "blue", r: 560, dur: 1300 },
  { t0: 4900, at: "phone", col: "blue", r: 760, dur: 1500 },
  { t0: 8780, at: "phone", col: "blue", r: 420, dur: 1500, ghost: true },
  { t0: 9500, at: "phone", col: "blue", r: 520, dur: 1500, ghost: true },
  { t0: 47100, at: "pocket", col: "blue", r: 360, dur: 1100 },
  { t0: 53900, at: "sosok", col: "gold", r: 620, dur: 2400 },
  { t0: 54500, at: "sosok", col: "gold", r: 880, dur: 2600 },
  { t0: 63800, at: "ground", col: "blue", r: 300, dur: 1000 },
  { t0: 71650, at: "sosok", col: "gold", r: 560, dur: 1800 },
  { t0: 72300, at: "mid", col: "gold", r: 900, dur: 2800 },
  { t0: 73800, at: "mid", col: "gold", r: 1200, dur: 3200 },
  { t0: 75600, at: "mid", col: "gold", r: 1500, dur: 3400 },
  { t0: 76500, at: "ground", col: "blue", r: 200, dur: 1400 },
];
export const CHIPS = [
  { t0: 4650, dx: -150, dy: -150, rot: -9 },
  { t0: 4790, dx: 40, dy: -250, rot: 6 },
  { t0: 4930, dx: 190, dy: -140, rot: 11 },
];

export const SFX: { n: string; ms: number; v?: number }[] = [
  { n: "ping", ms: 300, v: 0.4 }, { n: "ping", ms: 1500, v: 0.32 },
  { n: "ping", ms: 4650, v: 0.62 }, { n: "tap", ms: 10250, v: 0.5 }, { n: "tap", ms: 12000, v: 0.5 },
  { n: "hush", ms: 8700, v: 0.35 }, { n: "breath", ms: 13000, v: 0.5 },
  { n: "scribble", ms: 37100, v: 0.5 }, { n: "scribble", ms: 43000, v: 0.55 },
  { n: "heart", ms: 43700, v: 0.7 }, { n: "heart", ms: 44350, v: 0.7 },
  { n: "ping", ms: 47100, v: 0.45 },
  { n: "glow", ms: 53900, v: 0.5 },
  { n: "setdown", ms: 63750, v: 0.6 },
  { n: "step", ms: 66000, v: 0.28 }, { n: "step", ms: 66500, v: 0.28 }, { n: "step", ms: 67000, v: 0.28 }, { n: "step", ms: 67500, v: 0.28 }, { n: "step", ms: 68000, v: 0.26 },
  { n: "ignite", ms: 71000, v: 0.5 }, { n: "glow", ms: 71600, v: 0.62 }, { n: "glow", ms: 73800, v: 0.4 },
  { n: "ping", ms: 76500, v: 0.32 },
];
