import type { Potongan } from "./proyek";

export const FPS = 30;
export const msToFrame = (ms: number) => Math.round((ms * FPS) / 1000);

/** Area teks yang tidak tertutup tombol TikTok, Reels, dan Shorts. */
export const AMAN = { left: 120, width: 660, top: 290, bottom: 1248 };

export type Segmen = {
  /** Posisi di video asli (ms). */
  dariMs: number;
  sampaiMs: number;
  /** Awal segmen pada video hasil potong (ms dan bingkai). */
  awalMs: number;
  awalFrame: number;
  panjangFrame: number;
};

/** Susun potongan menjadi garis waktu berurutan tanpa jeda. */
export const susunSegmen = (potongan: Potongan[]): Segmen[] => {
  let awalMs = 0;
  return potongan.map(([dariMs, sampaiMs]) => {
    const segmen: Segmen = {
      dariMs,
      sampaiMs,
      awalMs,
      awalFrame: msToFrame(awalMs),
      panjangFrame: Math.max(1, msToFrame(sampaiMs - dariMs)),
    };
    awalMs += sampaiMs - dariMs;
    return segmen;
  });
};

/** Ubah waktu video asli menjadi waktu video hasil potong; null bila terbuang. */
export const petakan = (segmen: Segmen[], asliMs: number): number | null => {
  const s = segmen.find((x) => asliMs >= x.dariMs && asliMs < x.sampaiMs);
  return s ? asliMs - s.dariMs + s.awalMs : null;
};
