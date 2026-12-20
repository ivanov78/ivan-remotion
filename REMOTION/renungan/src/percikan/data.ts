import kata from "./kata.json";
import duck from "./duck.json";
import { FPS } from "./util";

export type W = { t: string; s: number; e: number };
export const WORDS: W[] = kata as W[];
export const VOICE_MS = 96057;
export const TOTAL_MS = 98200;
export const TOTAL_FRAMES = Math.ceil((TOTAL_MS / 1000) * FPS);

export const duckAt = (ms: number) => {
  const i = Math.max(0, Math.min(duck.curve.length - 1, Math.round(ms / duck.stepMs)));
  return duck.curve[i] / 100;
};

export type Chunk = { words: W[]; from: number; to: number };
const endsHard = (t: string) => /[.?!]$/.test(t);
const endsSoft = (t: string) => /[,]$/.test(t);
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: W[] = [];
  const flush = () => { if (cur.length) { out.push({ words: cur, from: 0, to: 0 }); cur = []; } };
  WORDS.forEach((w, i) => {
    const prev = cur[cur.length - 1];
    if (prev && w.s - prev.e > 650) flush();
    cur.push(w);
    const len = cur.reduce((a, x) => a + x.t.length + 1, 0);
    if (endsHard(w.t) || (endsSoft(w.t) && cur.length >= 2) || cur.length >= 5 || len > 30) flush();
    void i;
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

/** kata kunci: nada negatif atau anugerah */
export const NEG = new Set(["kotor", "percikan", "percikan-percikan", "menjengkelkan,", "menyebalkan,", "menyakitkan.", "menyinggung", "terganggu.", "menguji"]);
export const GOOD = new Set(["kasih.", "sukacita", "kudus", "tuhan", "kita?", "kita"]);
export const norm = (t: string) => t.toLowerCase();

/** SFX: ms, nama, volume */
export const SFX: { ms: number; n: string; v?: number }[] = [
  // judul
  { ms: 700, n: "plop", v: 0.7 }, { ms: 1650, n: "plop2", v: 0.7 }, { ms: 2150, n: "splash", v: 0.9 },
  { ms: 2800, n: "pop", v: 0.5 }, { ms: 3280, n: "pop", v: 0.55 }, { ms: 4300, n: "whoosh", v: 0.5 },
  // doa → orang itu
  { ms: 5000, n: "chime", v: 0.45 }, { ms: 8700, n: "pop", v: 0.5 }, { ms: 9350, n: "whoosh", v: 0.55 },
  { ms: 11150, n: "tick", v: 0.6 }, { ms: 12170, n: "tick", v: 0.6 }, { ms: 14200, n: "thud", v: 0.5 },
  // kisah
  { ms: 16400, n: "whoosh", v: 0.4 }, { ms: 17000, n: "pop", v: 0.5 }, { ms: 18550, n: "chime", v: 0.5 },
  // cuci
  { ms: 20900, n: "whoosh", v: 0.5 },
  { ms: 28850, n: "splash", v: 0.6 }, { ms: 29450, n: "splash", v: 0.6 }, { ms: 30000, n: "splash", v: 0.6 }, { ms: 30500, n: "splash", v: 0.6 },
  { ms: 28900, n: "whoosh", v: 0.5 }, { ms: 29500, n: "whoosh", v: 0.5 }, { ms: 30050, n: "whoosh", v: 0.5 }, { ms: 30550, n: "whoosh", v: 0.5 },
  { ms: 29500, n: "splat", v: 1 }, { ms: 30100, n: "splat", v: 1 }, { ms: 30650, n: "splat", v: 1 }, { ms: 31150, n: "splat", v: 1 },
  { ms: 29500, n: "splash", v: 0.9 }, { ms: 30100, n: "splash", v: 0.9 }, { ms: 30650, n: "splash", v: 0.95 }, { ms: 31150, n: "splash", v: 1 },
  { ms: 29500, n: "thud", v: 0.6 }, { ms: 30100, n: "thud", v: 0.6 }, { ms: 30650, n: "thud", v: 0.7 }, { ms: 31150, n: "thud", v: 0.8 },
  { ms: 31900, n: "pop", v: 0.5 }, { ms: 34700, n: "pop", v: 0.5 }, { ms: 37450, n: "pop", v: 0.5 },
  { ms: 39900, n: "chime-low", v: 0.5 }, { ms: 40800, n: "pop", v: 0.5 },
  { ms: 43900, n: "whoosh", v: 0.3 }, { ms: 44550, n: "chime", v: 0.4 }, { ms: 45350, n: "chime", v: 0.4 }, { ms: 46150, n: "chime", v: 0.4 }, { ms: 46950, n: "chime", v: 0.45 }, { ms: 47750, n: "chime", v: 0.5 },
  { ms: 50900, n: "rise", v: 0.5 }, { ms: 51300, n: "pop", v: 0.5 }, { ms: 51700, n: "pop", v: 0.45 }, { ms: 52300, n: "pop", v: 0.45 },
  { ms: 54800, n: "pop", v: 0.6 }, { ms: 55400, n: "whoosh", v: 0.45 },
  // kudus
  { ms: 56500, n: "tick", v: 0.5 }, { ms: 56800, n: "tick", v: 0.5 }, { ms: 57100, n: "tick", v: 0.5 }, { ms: 57400, n: "tick", v: 0.5 }, { ms: 57700, n: "tick", v: 0.5 },
  { ms: 59000, n: "chime", v: 0.6 }, { ms: 59150, n: "rise", v: 0.35 }, { ms: 61450, n: "burst", v: 0.8 },
  // kalender
  { ms: 62650, n: "whoosh", v: 0.4 }, { ms: 63150, n: "pop", v: 0.4 }, { ms: 63300, n: "pop", v: 0.4 }, { ms: 63450, n: "pop", v: 0.4 }, { ms: 63600, n: "pop", v: 0.4 }, { ms: 63750, n: "pop", v: 0.4 }, { ms: 63900, n: "pop", v: 0.4 }, { ms: 64050, n: "pop", v: 0.4 },
  { ms: 65300, n: "plop", v: 0.7 }, { ms: 65550, n: "splat", v: 0.6 }, { ms: 65800, n: "plop2", v: 0.7 }, { ms: 66050, n: "splat", v: 0.6 }, { ms: 66300, n: "plop", v: 0.7 }, { ms: 66550, n: "splat", v: 0.6 }, { ms: 66850, n: "splash", v: 0.9 },
  // tiga kartu
  { ms: 67950, n: "whoosh", v: 0.4 }, { ms: 68150, n: "pop", v: 0.55 }, { ms: 69400, n: "splat", v: 0.8 },
  { ms: 70050, n: "pop", v: 0.55 }, { ms: 71500, n: "splat", v: 0.8 },
  { ms: 72450, n: "pop", v: 0.55 }, { ms: 74100, n: "thud", v: 0.7 }, { ms: 74250, n: "tick", v: 0.6 },
  // doa untuk mengubah
  { ms: 75050, n: "whoosh", v: 0.4 }, { ms: 76850, n: "chime-low", v: 0.4 }, { ms: 77900, n: "thud", v: 0.5 }, { ms: 78550, n: "thud", v: 0.5 }, { ms: 79250, n: "thud", v: 0.5 }, { ms: 79500, n: "pop", v: 0.5 },
  // hening → cermin
  { ms: 80700, n: "plop", v: 0.45 }, { ms: 82450, n: "chime-low", v: 0.5 }, { ms: 85000, n: "pop", v: 0.4 },
  { ms: 90300, n: "whoosh", v: 0.3 }, { ms: 91700, n: "plop", v: 0.9 }, { ms: 91750, n: "chime", v: 0.6 }, { ms: 93500, n: "rise", v: 0.4 }, { ms: 94600, n: "chime", v: 0.7 },
];

/** tema caption pada saat ms: latar gelap atau terang */
export const darkAt = (ms: number) => ms < 4700 || ms >= 80500;
