import React from "react";
import { Pop } from "./anim";
import type { NamaPalet } from "./palet";
import { RoughCircle, RoughPath, RoughRect } from "./rough";
import { Face } from "./shapes";
import { C } from "./theme";

/** [teks, waktu ucap (ms), 1 = kata kunci] */
export type Word = [string, number, 1?];

export type Scene = {
  start: number;
  words: Word[];
  label?: string;
  title?: boolean;
  /** Tirai songke menutup saat babak berganti. */
  curtain?: boolean;
  /** Cara adegan ini masuk. Bawaan: "pudar". */
  transisi?: "pudar" | "geser" | "usap";
  /** Gambar, dalam area 900 x 780. */
  art: React.ReactNode;
};

/** Warna video: "krem" (gaya lama), "songke", atau "lingko". */
export const PALET: NamaPalet = "krem";

/** Nama file suara di folder public/, atau null bila belum ada. */
export const AUDIO: string | null = null;

/** Awal kartu penutup: sekitar 100 ms sesudah suara selesai. */
export const END_MS = 7500;
export const TOTAL_MS = END_MS + 7000;

/** Isi kartu penutup. Ayat diisi hanya setelah disetujui dan dicocokkan. */
export const PENUTUP = {
  judul: "JUDUL RENUNGAN",
  pesan: "Pesan utama renungan.",
  ayat: "",
  rujukan: "",
  /** Tirai dua sisi di akhir video. Isi true hanya bila diminta. */
  tirai: false,
  tulisanTirai: "Terima kasih",
};

// Contoh tiga adegan. Ganti dengan isi renungan yang baru.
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
        <RoughCircle x={450} y={410} r={290} fill={C.oat} />
        <Face x={450} y={410} r={190} />
      </Pop>
    ),
  },
  {
    start: 2500,
    transisi: "geser",
    label: "Contoh geser",
    words: [
      ["Adegan", 2800],
      ["ini", 3100],
      ["masuk", 3400, 1],
      ["dari", 3700],
      ["samping.", 4000],
    ],
    art: (
      <Pop at={2800}>
        <RoughRect x={220} y={330} width={460} height={340} fill={C.wood} />
        <RoughPath d="M180 340 L450 120 L720 340 Z" fill={C.red} />
        <RoughRect x={390} y={480} width={120} height={190} fill={C.cream} />
      </Pop>
    ),
  },
  {
    start: 5000,
    transisi: "usap",
    label: "Contoh usap",
    words: [
      ["Goresan", 5300],
      ["tangan", 5700, 1],
      ["yang", 6100],
      ["hangat.", 6400],
    ],
    art: (
      <Pop at={5300}>
        <RoughCircle x={450} y={390} r={170} fill={C.marker} />
        <RoughPath
          d="M450 130 V60 M450 650 V720 M190 390 H120 M710 390 H780 M265 205 L215 155 M635 575 L685 625 M265 575 L215 625 M635 205 L685 155"
          stroke={C.yellow}
          strokeWidth={10}
        />
      </Pop>
    ),
  },
];
