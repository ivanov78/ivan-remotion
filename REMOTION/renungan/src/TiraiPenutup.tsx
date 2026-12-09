// Tirai dua sisi, mengikuti contoh tirai-penutup.html.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { HURUF_JUDUL, useTema } from "./palet";
import { Band } from "./shapes";
import { C, FPS } from "./theme";

/** Lama tirai, dari mulai menutup sampai video selesai. */
export const TIRAI_MS = 6000;

const LEBAR = 546; // sedikit lebih dari setengah kanvas agar rapat
const lipatan = [
  "repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0, rgba(0,0,0,.30) 60px, rgba(255,255,255,.05) 120px)",
  "linear-gradient(180deg, rgba(0,0,0,.35), transparent 22%, transparent 78%, rgba(0,0,0,.35))",
].join(", ");

/** Ditaruh di dalam <Sequence> yang mulai saat tirai mulai menutup. */
export const TiraiPenutup: React.FC<{ tulisan: string }> = ({ tulisan }) => {
  const frame = useCurrentFrame();
  const tema = useTema();
  const kain = tema.gelap ? tema.latar : C.ink;
  const teks = tema.gelap ? tema.teks : C.cream;
  const aksen = tema.gelap ? tema.aksen : C.yellow;

  const maju = (mulai: number, lama: number, easing: (t: number) => number) =>
    interpolate(frame, [mulai * FPS, (mulai + lama) * FPS], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    });
  const tutup = maju(0, 2.2, Easing.bezier(0.65, 0, 0.25, 1));
  const muncul = maju(2.3, 1.7, Easing.bezier(0.2, 0.7, 0.2, 1));
  const garis = maju(3.3, 1.1, Easing.bezier(0.2, 0.7, 0.2, 1));

  const terpanjang = Math.max(...tulisan.split(" ").map((k) => k.length));
  const ukuran = Math.min(150, Math.floor(690 / (terpanjang * 0.6)));

  return (
    <AbsoluteFill>
      {(["left", "right"] as const).map((sisi) => (
        <div
          key={sisi}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            [sisi]: 0,
            width: LEBAR,
            backgroundColor: kain,
            backgroundImage: lipatan,
            translate: `${(sisi === "left" ? -1 : 1) * (1 - tutup) * 103}% 0px`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              [sisi === "left" ? "right" : "left"]: 0,
              // Pita tengah memudar agar tulisan bersih.
              opacity: 1 - muncul,
            }}
          >
            <Band
              id={`tepi-${sisi}`}
              width={56}
              height={1920}
              tile={56}
              motif={tema.motif}
            />
          </div>
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          top: 560,
          left: 192,
          width: 696,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 40,
        }}
      >
        <div
          style={{
            fontFamily: HURUF_JUDUL,
            fontSize: ukuran,
            lineHeight: 1.05,
            textTransform: "uppercase",
            textAlign: "center",
            color: teks,
            opacity: muncul,
            letterSpacing: `${0.2 - 0.16 * muncul}em`,
            translate: `0px ${(1 - muncul) * 30}px`,
          }}
        >
          {tulisan}
        </div>
        <div
          style={{
            height: 8,
            width: 200 * garis,
            borderRadius: 4,
            background: aksen,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
