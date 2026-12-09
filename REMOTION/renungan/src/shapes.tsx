import React from "react";
import { C } from "./theme";

export const line = (w = 7, stroke = C.ink) =>
  ({
    stroke,
    strokeWidth: w,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  }) as const;

export type Mood = "senyum" | "datar" | "sedih" | "diam";

/** Wajah garis sederhana. */
export const Face: React.FC<{
  x: number;
  y: number;
  r: number;
  mood?: Mood;
  fill?: string;
}> = ({ x, y, r, mood = "senyum", fill = C.cream }) => {
  const w = Math.max(5, r * 0.075);
  const mouth = {
    senyum: `M${x - r * 0.45} ${y + r * 0.22} Q${x} ${y + r * 0.7} ${x + r * 0.45} ${y + r * 0.22}`,
    datar: `M${x - r * 0.35} ${y + r * 0.4} H${x + r * 0.35}`,
    sedih: `M${x - r * 0.4} ${y + r * 0.52} Q${x} ${y + r * 0.16} ${x + r * 0.4} ${y + r * 0.52}`,
    diam: `M${x - r * 0.28} ${y + r * 0.4} H${x + r * 0.28}`,
  }[mood];
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} {...line(w)} />
      <circle cx={x - r * 0.32} cy={y - r * 0.18} r={r * 0.08} fill={C.ink} />
      <circle cx={x + r * 0.32} cy={y - r * 0.18} r={r * 0.08} fill={C.ink} />
      <path d={mouth} fill="none" {...line(w)} />
    </g>
  );
};

/** Orang: badan setengah lingkaran dan kepala. (x, y) = titik kaki. */
export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  fill: string;
  mood?: Mood;
}> = ({ x, y, s = 1, fill, mood = "senyum" }) => (
  <g>
    <path
      d={`M${x - 78 * s} ${y} V${y - 82 * s} C${x - 78 * s} ${y - 168 * s} ${x + 78 * s} ${y - 168 * s} ${x + 78 * s} ${y - 82 * s} V${y}Z`}
      fill={fill}
      {...line()}
    />
    <Face x={x} y={y - 204 * s} r={58 * s} mood={mood} />
  </g>
);

/** Balon ucapan. `tail` = arah ekor. */
export const Bubble: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  tail?: "kiri" | "kanan";
  fill?: string;
  dots?: boolean;
}> = ({ x, y, w, h, tail = "kiri", fill = C.white, dots = true }) => {
  const tx = tail === "kiri" ? x + w * 0.24 : x + w * 0.76;
  const dir = tail === "kiri" ? -1 : 1;
  return (
    <g>
      <path
        d={`M${tx - 26} ${y + h - 4} L${tx + dir * 34} ${y + h + 54} L${tx + 30} ${y + h - 4}Z`}
        fill={fill}
        {...line()}
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={h * 0.42}
        fill={fill}
        {...line()}
      />
      <rect x={tx - 22} y={y + h - 8} width={48} height={9} fill={fill} />
      {dots
        ? [-1, 0, 1].map((i) => (
            <circle
              key={i}
              cx={x + w / 2 + i * w * 0.18}
              cy={y + h / 2}
              r={11}
              fill={C.ink}
            />
          ))
        : null}
    </g>
  );
};

export const Ear: React.FC<{ x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M-60 -40 C-60 -150 110 -150 110 -30 C110 50 40 62 36 112 C30 170 -48 172 -52 108"
      fill={C.wood}
      {...line(9)}
    />
    <path
      d="M-16 -42 C-14 -98 66 -92 60 -26 C56 14 20 22 18 56"
      fill="none"
      {...line(8)}
    />
  </g>
);

export const Heart: React.FC<{ x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 60 C-90 -4 -80 -78 -36 -78 C-14 -78 0 -62 0 -48 C0 -62 14 -78 36 -78 C80 -78 90 -4 0 60Z"
    fill={C.red}
    {...line(6)}
  />
);

export const Lock: React.FC<{ x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M-46 -20 V-62 C-46 -126 46 -126 46 -62 V-20"
      fill="none"
      {...line(16)}
    />
    <rect
      x={-78}
      y={-30}
      width={156}
      height={130}
      rx={24}
      fill={C.yellow}
      {...line(8)}
    />
    <circle cx={0} cy={22} r={16} fill={C.ink} />
    <path d="M0 30 V60" {...line(11)} />
  </g>
);

export const Sun: React.FC<{ x: number; y: number; r: number }> = ({
  x,
  y,
  r,
}) => (
  <g>
    {Array.from({ length: 10 }, (_, i) => (
      <path
        key={i}
        d={`M${x} ${y - r - 34} v-52`}
        transform={`rotate(${i * 36} ${x} ${y})`}
        {...line(10, C.yellow)}
      />
    ))}
    <circle cx={x} cy={y} r={r} fill={C.marker} />
  </g>
);

/** Pita songke: motif belah ketupat. */
export const Band: React.FC<{
  id: string;
  width: number;
  height: number;
  tile?: number;
  /** Bila diisi: motif satu warna untuk palet gelap. */
  motif?: string;
}> = ({ id, width, height, tile = height, motif }) => {
  const t = tile;
  if (motif) {
    return (
      <svg width={width} height={height} style={{ display: "block" }}>
        <defs>
          <pattern
            id={id}
            width={t}
            height={t}
            patternUnits="userSpaceOnUse"
            viewBox="0 0 28 28"
          >
            <path
              d="M14 3 L25 14 L14 25 L3 14 Z"
              fill="none"
              stroke={motif}
              strokeWidth="2"
            />
            <path d="M14 9 L19 14 L14 19 L9 14 Z" fill={motif} />
          </pattern>
        </defs>
        <rect width={width} height={height} fill={`url(#${id})`} />
      </svg>
    );
  }
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      <defs>
        <pattern
          id={id}
          width={t * 0.86}
          height={t}
          patternUnits="userSpaceOnUse"
        >
          <rect width={t * 0.86} height={t} fill={C.ink} />
          <path
            d={`M${t * 0.43} ${t * 0.14} L${t * 0.73} ${t * 0.5} L${t * 0.43} ${t * 0.86} L${t * 0.13} ${t * 0.5}Z`}
            fill="none"
            stroke={C.red}
            strokeWidth={t * 0.07}
          />
          <path
            d={`M${t * 0.43} ${t * 0.34} L${t * 0.57} ${t * 0.5} L${t * 0.43} ${t * 0.66} L${t * 0.29} ${t * 0.5}Z`}
            fill={C.yellow}
          />
          <path
            d={`M0 ${t * 0.5} H${t * 0.13} M${t * 0.73} ${t * 0.5} H${t * 0.86}`}
            stroke={C.green}
            strokeWidth={t * 0.07}
          />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${id})`} />
    </svg>
  );
};

export const Mark: React.FC<{ size: number; motif?: string }> = ({
  size,
  motif,
}) =>
  motif ? (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M14 3 L25 14 L14 25 L3 14 Z"
        fill="none"
        stroke={motif}
        strokeWidth="2"
      />
      <path d="M14 9 L19 14 L14 19 L9 14 Z" fill={motif} />
    </svg>
  ) : (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      style={{ flexShrink: 0 }}
    >
      <rect width="120" height="120" rx="28" fill={C.ink} />
      <path
        d="M60 16 L100 60 L60 104 L20 60Z"
        fill="none"
        stroke={C.red}
        strokeWidth="8"
      />
      <path d="M60 38 L80 60 L60 82 L40 60Z" fill={C.yellow} />
      <circle cx="60" cy="60" r="7" fill={C.green} />
    </svg>
  );
