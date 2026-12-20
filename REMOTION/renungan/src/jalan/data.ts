import duck from "./duck.json";
import kata from "./kata.json";
import env from "./env.json";
import { Chunk, W } from "../percikan/data";
import { FPS, kf, E } from "../percikan/util";

export const ID = "jalan-ke-kantor-pos-0212ed33";
export const VOICE_MS = 102291;
export const TOTAL_MS = 104000;
export const TOTAL_FRAMES = Math.ceil((TOTAL_MS / 1000) * FPS);
/** suara Romo membaca judul (0 sampai 4,2 s) dibisukan: kartu judul bisu */
export const TITLE_MUTE_END = 4200;
export const duckAt = (ms: number) => (ms < TITLE_MUTE_END ? 0 : duck.curve[Math.max(0, Math.min(duck.curve.length - 1, Math.round(ms / duck.stepMs)))] / 100);
export const voiceAt = (ms: number) => (env as number[])[Math.max(0, Math.min(env.length - 1, Math.round((ms / 1000) * FPS)))] ?? 0;

/* ---- takarir: waktu kata sudah diselaraskan ke jeda nyata (align-kata.mjs) ---- */
export const WORDS: W[] = kata as W[];
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: W[] = [];
  const flush = () => { if (cur.length) { out.push({ words: cur, from: 0, to: 0 }); cur = []; } };
  WORDS.filter((w) => w.s >= TITLE_MUTE_END - 100).forEach((w) => {
    const prev = cur[cur.length - 1];
    if (prev && w.s - prev.e > 420) flush();
    cur.push(w);
    const len = cur.reduce((a, x) => a + x.t.length + 1, 0);
    if (/[.?!]["”]?$/.test(w.t) || (/[,]["”]?$/.test(w.t) && cur.length >= 2) || cur.length >= 5 || len > 26) flush();
  });
  flush();
  out.forEach((c, i) => {
    const nxt = out[i + 1];
    c.from = c.words[0].s - 120; // muncul sedikit sebelum kata pertama diucapkan
    const hold = c.words[c.words.length - 1].e + 320;
    c.to = nxt ? Math.min(hold, nxt.words[0].s - 130) : hold;
  });
  return out;
})();
export const NEG = new Set(["ketus", "nggak", "mematung", "salah", "kurang", "ajar", "tersesat", "panas", "lembap", "terlewat", "berkerut"]);
export const GOOD = new Set(["surga", "bertanya", "jalan", "belakangnya", "lucu", "tersenyum", "kantor", "pos", "imam", "nenek"]);

export const GY = 1340; // garis tanah dunia
export const S = 0.62; // skala imam dan nenek
export const SA = 0.47; // skala anak
export const NX = 1400; // nenek
/** posisi dunia imam dan anak (ms, x) */
export const IXK: [number, number][] = [[0, 1150], [4200, 900], [4260, 880], [5900, 520], [6300, 520], [7700, 800], [8600, 800], [9500, 480], [10300, 790], [11500, 650], [13800, 540], [91300, 540], [93000, 470]];
export const AXK: [number, number][] = [[0, 2400], [14900, 2400], [15000, 1300], [17200, 790], [34400, 790], [36500, 1800], [40500, 2500], [94000, 2500], [94100, 1850], [96800, 1020], [110000, 1020]];
export const IX = (ms: number) => kf(ms, IXK, E.io);
export const AX = (ms: number) => kf(ms, AXK, E.io);
export const walking = (fn: (m: number) => number, ms: number) => Math.abs(fn(ms + 80) - fn(ms - 80)) > 12;

/** jendela bicara: gerak mulut mengikuti envelope suara hanya saat tokoh itu berbicara */
export const IMAM_SAYS: [number, number][] = [[20800, 22800]];
export const ANAK_SAYS: [number, number][] = [[28800, 30700], [31650, 33000]];
export const inAny = (ms: number, w: [number, number][]) => w.some(([a, b]) => ms >= a && ms <= b);

type Sfx = { ms: number; n: string; v: number };
const steps = (): Sfx[] => {
  const out: Sfx[] = [];
  let li = -999, la = -999;
  for (let t = 0; t < TOTAL_MS; t += 10) {
    if (walking(IX, t) && t - li >= 330) { out.push({ ms: t, n: "step", v: 0.5 }); li = t; }
    if (walking(AX, t) && AX(t) < 1900 && t - la >= 280) { out.push({ ms: t, n: "step", v: 0.38 }); la = t; }
  }
  return out;
};
export const SFX: Sfx[] = [
  ...steps(),
  { ms: 13600, n: "tap", v: 0.35 },
  { ms: 31700, n: "pop", v: 0.7 },
  { ms: 32500, n: "getar", v: 0.5 },
  { ms: 35000, n: "swish", v: 0.45 },
  { ms: 46700, n: "glow", v: 0.3 },
  { ms: 52500, n: "pop", v: 0.35 },
  { ms: 58500, n: "pop", v: 0.35 },
  { ms: 83150, n: "pop", v: 0.6 },
  { ms: 88300, n: "hush", v: 0.5 },
  { ms: 89300, n: "ting", v: 0.4 },
  { ms: 93300, n: "setdown", v: 0.45 },
  { ms: 93360, n: "ting", v: 0.5 },
  { ms: 97000, n: "glow", v: 0.25 },
  // peralihan
  { ms: 4260, n: "swish", v: 0.3 }, { ms: 15070, n: "swish", v: 0.3 }, { ms: 41070, n: "swish", v: 0.35 }, { ms: 63000, n: "swish", v: 0.35 }, { ms: 75300, n: "glow", v: 0.3 }, { ms: 87500, n: "swish", v: 0.3 },
];
