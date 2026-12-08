import React from "react";
import { Pop } from "./anim";
import { Face } from "./shapes";

/** [teks, waktu ucap (ms), 1 = kata kunci] */
export type Word = [string, number, 1?];

export type Scene = {
  start: number;
  words: Word[];
  label?: string;
  title?: boolean;
  /** Tirai songke menutup saat babak berganti. */
  curtain?: boolean;
  /** Gambar, dalam area 900 x 780. */
  art: React.ReactNode;
};

/** Nama file suara di folder public/, atau null bila belum ada. */
export const AUDIO: string | null = null;

/** Awal kartu penutup: sekitar 100 ms sesudah suara selesai. */
export const END_MS = 3000;
export const TOTAL_MS = END_MS + 7000;

/** Isi kartu penutup. Ayat diisi hanya setelah disetujui dan dicocokkan. */
export const PENUTUP = {
  judul: "JUDUL RENUNGAN",
  pesan: "Pesan utama renungan.",
  ayat: "",
  rujukan: "",
};

export const SCENES: Scene[] = [
  {
    start: 0,
    title: true,
    words: [
      ["Judul", 300],
      ["Renungan", 700, 1],
    ],
    art: (
      <Pop at={0}>
        <Face x={450} y={410} r={220} />
      </Pop>
    ),
  },
];
