import kata from "./kata.json";
import duck from "./duck.json";
import { Chunk, W } from "../percikan/data";
import { FPS } from "../percikan/util";

export const WORDS: W[] = kata as W[];
export const VOICE_MS = 93458;
export const TOTAL_MS = 95900;
export const TOTAL_FRAMES = Math.ceil((TOTAL_MS / 1000) * FPS);
export const duckAt = (ms: number) => duck.curve[Math.max(0, Math.min(duck.curve.length - 1, Math.round(ms / duck.stepMs)))] / 100;

export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: W[] = [];
  const flush = () => { if (cur.length) { out.push({ words: cur, from: 0, to: 0 }); cur = []; } };
  WORDS.forEach((w) => {
    const prev = cur[cur.length - 1];
    if (prev && w.s - prev.e > 650) flush();
    cur.push(w);
    const len = cur.reduce((a, x) => a + x.t.length + 1, 0);
    if (/[.?!]["”]?$/.test(w.t) || (/[,]["”]?$/.test(w.t) && cur.length >= 2) || cur.length >= 5 || len > 30) flush();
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
export const NEG = new Set(["peta", "peta.", "belum", "pertanyaan", "terjawab", "meminta", "kepastian", "seluruh"]);
export const GOOD = new Set(["ya", "\"ya\".", "percaya", "bersama-nya?", "langkah", "langkah.", "berani", "adventus", "menyertainya."]);

export const SFX: { ms: number; n: string; v?: number }[] = [
  { ms: 200, n: "whoosh", v: 0.5 }, { ms: 800, n: "pop", v: 0.5 }, { ms: 1400, n: "pop", v: 0.5 }, { ms: 2300, n: "thud", v: 0.7 }, { ms: 2350, n: "chime-low", v: 0.5 },
  { ms: 3800, n: "chime", v: 0.5 }, { ms: 5000, n: "whoosh", v: 0.4 }, { ms: 6400, n: "pop", v: 0.5 }, { ms: 6900, n: "tick", v: 0.5 }, { ms: 7300, n: "tick", v: 0.5 }, { ms: 7700, n: "tick", v: 0.5 }, { ms: 8100, n: "tick", v: 0.5 },
  { ms: 12100, n: "chime", v: 0.7 }, { ms: 12130, n: "pop", v: 0.6 },
  { ms: 13400, n: "whoosh", v: 0.4 }, { ms: 14500, n: "splash", v: 0.35 }, { ms: 18250, n: "chime-low", v: 0.6 }, { ms: 18300, n: "rise", v: 0.4 },
  { ms: 22800, n: "whoosh", v: 0.4 }, { ms: 29300, n: "pop", v: 0.55 }, { ms: 29350, n: "chime", v: 0.4 }, { ms: 32000, n: "pop", v: 0.55 }, { ms: 35450, n: "pop", v: 0.55 }, { ms: 37100, n: "thud", v: 0.5 },
  { ms: 38400, n: "whoosh", v: 0.4 }, { ms: 40000, n: "tick", v: 0.6 }, { ms: 41700, n: "chime", v: 0.8 }, { ms: 41720, n: "burst", v: 0.6 },
  { ms: 43250, n: "pop", v: 0.5 }, { ms: 46950, n: "rise", v: 0.35 }, { ms: 50300, n: "thud", v: 0.4 },
  { ms: 52500, n: "pop", v: 0.5 }, { ms: 54000, n: "tick", v: 0.5 }, { ms: 55800, n: "whoosh", v: 0.45 }, { ms: 57800, n: "pop", v: 0.5 }, { ms: 58500, n: "tick", v: 0.5 }, { ms: 59000, n: "tick", v: 0.5 }, { ms: 59600, n: "thud", v: 0.5 }, { ms: 61200, n: "rise", v: 0.4 },
  { ms: 64050, n: "chime", v: 0.7 }, { ms: 64800, n: "chime", v: 0.5 }, { ms: 65400, n: "chime", v: 0.5 },
  { ms: 66900, n: "whoosh", v: 0.35 }, { ms: 72900, n: "chime-low", v: 0.6 }, { ms: 72920, n: "rise", v: 0.4 },
  { ms: 75100, n: "whoosh", v: 0.3 }, { ms: 77200, n: "pop", v: 0.4 }, { ms: 77600, n: "pop", v: 0.4 }, { ms: 78100, n: "pop", v: 0.4 }, { ms: 83750, n: "chime-low", v: 0.5 }, { ms: 85300, n: "chime", v: 0.4 },
  { ms: 88300, n: "whoosh", v: 0.3 }, { ms: 90500, n: "thud", v: 0.55 }, { ms: 90550, n: "chime", v: 0.7 }, { ms: 92150, n: "chime-low", v: 0.7 }, { ms: 92200, n: "rise", v: 0.5 },
];
