// Alat bantu untuk komposisi SuratNazaret: waktu dalam milidetik,
// goresan yang tergambar pelan-pelan, dan tulisan tangan (tegaki).
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { TegakiRenderer } from "tegaki";
import caveat from "tegaki/fonts/caveat";
import italianno from "tegaki/fonts/italianno";
import { C, FPS } from "../theme";

/** Waktu sekarang dalam milidetik. */
export const useMs = () => (useCurrentFrame() * 1000) / FPS;

/** 0 → 1 antara `at` dan `at + dur` (milidetik). */
export const prog = (
  ms: number,
  at: number,
  dur: number,
  easing: (t: number) => number = Easing.out(Easing.cubic),
) =>
  interpolate(ms, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

const tengah: React.CSSProperties = {
  transformBox: "fill-box",
  transformOrigin: "center",
};

/** Garis yang digambar, lalu diisi warna. */
export const Gores: React.FC<{
  at: number;
  dur?: number;
  d: string;
  w?: number;
  stroke?: string;
  fill?: string;
  opacity?: number;
}> = ({ at, dur = 700, d, w = 7, stroke = C.ink, fill, opacity = 1 }) => {
  const ms = useMs();
  const p = prog(ms, at, dur);
  const f = fill ? prog(ms, at + dur * 0.6, 350) : 0;
  return (
    <g opacity={p > 0 ? opacity : 0}>
      {fill ? <path d={d} fill={fill} opacity={f} stroke="none" /> : null}
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={stroke}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
      />
    </g>
  );
};

/** Muncul memantul dari tengah, dengan geser awal (dy) bila perlu. */
export const Muncul: React.FC<{
  at: number;
  dur?: number;
  dy?: number;
  children: React.ReactNode;
}> = ({ at, dur = 450, dy = 0, children }) => {
  const ms = useMs();
  const s = prog(ms, at, dur, Easing.out(Easing.back(1.8)));
  const o = prog(ms, at, 150);
  return (
    <g
      style={{
        ...tengah,
        scale: String(Math.max(0.001, s)),
        translate: `0px ${(1 - s) * dy}px`,
        opacity: o,
      }}
    >
      {children}
    </g>
  );
};

/** Pudar masuk. */
export const Pudar: React.FC<{
  at: number;
  dur?: number;
  children: React.ReactNode;
}> = ({ at, dur = 500, children }) => {
  const ms = useMs();
  return <g style={{ opacity: prog(ms, at, dur) }}>{children}</g>;
};

export type Seg = { t: string; w?: string; tanda?: boolean };
export const k = (t: string, tanda = false, w: string = C.red): Seg => ({
  t,
  w,
  tanda,
});
export const b = (t: string, w: string = C.ink): Seg => ({ t, w });

type Huruf = "caveat" | "italianno";
const HURUF = { caveat, italianno } as const;

/**
 * Tulisan tangan yang ditulis goresan demi goresan.
 * Tiap kata ditulis berurutan sepanjang `durasi`; `tanda` memberi sapuan
 * penanda kuning di belakang kata.
 */
export const Tulis: React.FC<{
  seg: Seg[];
  mulai: number;
  durasi: number;
  ukuran: number;
  huruf?: Huruf;
  rata?: "kiri" | "tengah";
  warna?: string;
  jarak?: number;
}> = ({
  seg,
  mulai,
  durasi,
  ukuran,
  huruf = "caveat",
  rata = "kiri",
  warna = C.ink,
  jarak,
}) => {
  const ms = useMs();
  const kata = seg.flatMap((s) =>
    s.t
      .split(" ")
      .filter(Boolean)
      .map((t) => ({ t, w: s.w ?? warna, tanda: !!s.tanda })),
  );
  const total = kata.reduce((n, x) => n + x.t.length + 1, 0);
  let acc = 0;
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        columnGap: jarak ?? ukuran * 0.22,
        justifyContent: rata === "tengah" ? "center" : "flex-start",
        lineHeight: 1,
      }}
    >
      {kata.map((x, i) => {
        const dari = mulai + (durasi * acc) / total;
        const lama = (durasi * (x.t.length + 1)) / total;
        acc += x.t.length + 1;
        const p = prog(ms, dari, lama, (t) => t);
        const m = prog(ms, dari - 80, lama + 280, Easing.out(Easing.cubic));
        return (
          <div key={i} style={{ position: "relative", color: x.w }}>
            {x.tanda ? (
              <div
                style={{
                  position: "absolute",
                  left: -ukuran * 0.08,
                  right: -ukuran * 0.08,
                  top: ukuran * 0.46,
                  height: ukuran * 0.42,
                  borderRadius: ukuran * 0.1,
                  backgroundColor: C.marker,
                  opacity: 0.9,
                  transformOrigin: "left center",
                  transform: `scaleX(${m}) rotate(-1.4deg)`,
                }}
              />
            ) : null}
            <div style={{ position: "relative" }}>
              <TegakiRenderer
                font={HURUF[huruf]}
                text={x.t}
                style={{ fontSize: ukuran, lineHeight: 1 }}
                time={{ mode: "controlled", value: p, unit: "progress" }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
