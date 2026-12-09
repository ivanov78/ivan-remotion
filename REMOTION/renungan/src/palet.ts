// Pilihan palet. "krem" adalah gaya lama. Dua lainnya mengikuti file
// palet-songke.md dan palet-lingko.md di folder utama.
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import React from "react";
import { C } from "./theme";

const anton = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin"],
}).fontFamily;

export type NamaPalet = "krem" | "songke" | "lingko";

export type Tema = {
  gelap: boolean;
  latar: string;
  teks: string;
  isi: string;
  aksen: string;
  motif: string;
  rujukan: string;
};

export const TEMA: Record<NamaPalet, Tema> = {
  krem: {
    gelap: false,
    latar: C.cream,
    teks: C.ink,
    isi: C.ink,
    aksen: C.red,
    motif: C.yellow,
    rujukan: C.marker,
  },
  songke: {
    gelap: true,
    latar: "#16110E",
    teks: "#F3EADA",
    isi: "#CFC5B3",
    aksen: "#C8483A",
    motif: "#B58A3C",
    rujukan: "#B58A3C",
  },
  lingko: {
    gelap: true,
    latar: "#0F2219",
    teks: "#EEF0E2",
    isi: "#BFC9B4",
    aksen: "#D6A63A",
    motif: "#6F8F4E",
    rujukan: "#D6A63A",
  },
};

/** Huruf judul untuk palet gelap. */
export const HURUF_JUDUL = anton;

export const TemaContext = React.createContext<Tema>(TEMA.krem);
export const useTema = () => React.useContext(TemaContext);
