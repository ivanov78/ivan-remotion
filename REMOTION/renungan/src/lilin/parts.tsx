import React from "react";
import { CandleDef, DRIPS, GROUND, dripEnd, dropFall, topOf, heightOf } from "./data";
import { E, clamp, seg } from "../percikan/util";

const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** campur dua warna hex, hasil tetap hex agar bisa dicampur lagi */
export const mixC = (a: string, b: string, t: number) => {
  const A = hx(a), B = hx(b), u = clamp(t);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join("");
};

export const wob = (ms: number, seed: number, a: number) =>
  (Math.sin(ms * 0.013 + seed) * 0.5 + Math.sin(ms * 0.031 + seed * 2.3) * 0.3 + Math.sin(ms * 0.071 + seed * 5.1) * 0.2) * a;

/** Nyala api. (x,y) = pangkal api di ujung sumbu. */
export const Flame: React.FC<{ x: number; y: number; size: number; lean: number; ms: number; seed: number; amp: number }> = ({ x, y, size, lean, ms, seed, amp }) => {
  if (size < 0.02) return null;
  const h = 175 * size, w = 40 * size;
  const tx = lean * h * 0.55 + wob(ms, seed, 15) * amp * size;
  const mid = wob(ms + 400, seed + 2, 7) * amp * size + lean * h * 0.25;
  const d = `M ${-w} ${-h * 0.1} C ${-w * 1.15} ${-h * 0.5 + mid * 0.3} ${tx - w * 0.3} ${-h * 0.72} ${tx} ${-h} C ${tx + w * 0.3} ${-h * 0.72} ${w * 1.15} ${-h * 0.5 + mid * 0.3} ${w} ${-h * 0.1} C ${w * 0.8} ${h * 0.1} ${-w * 0.8} ${h * 0.1} ${-w} ${-h * 0.1} Z`;
  const iw = w * 0.5, ih = h * 0.55, itx = tx * 0.45;
  const di = `M ${-iw} ${-h * 0.06} C ${-iw * 1.1} ${-ih * 0.55} ${itx - iw * 0.2} ${-ih * 0.8} ${itx} ${-ih} C ${itx + iw * 0.2} ${-ih * 0.8} ${iw * 1.1} ${-ih * 0.55} ${iw} ${-h * 0.06} C ${iw * 0.7} ${h * 0.05} ${-iw * 0.7} ${h * 0.05} ${-iw} ${-h * 0.06} Z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={d} fill="url(#fl-out)" />
      <path d={di} fill="url(#fl-in)" />
      <ellipse cx={0} cy={-h * 0.02} rx={w * 0.55} ry={h * 0.09} fill="#6E9BFF" opacity={0.55} />
    </g>
  );
};

type Tone = { lit: string; mid: string; dark: string };
const TONES: Record<string, Tone> = {
  gray: { lit: "#EDE7D8", mid: "#A29E98", dark: "#2B2E38" },
  violet: { lit: "#D2B8F4", mid: "#7A58B5", dark: "#2F2249" },
  rose: { lit: "#F8C3D3", mid: "#CC7396", dark: "#3C1F2D" },
};
const GRAY = TONES.gray;

export const Candle: React.FC<{ def: CandleDef; ms: number; warm: number; litAmt: number; seed: number; opacity?: number }> = ({ def, ms, warm, litAmt, seed, opacity = 1 }) => {
  const { id, x } = def;
  const H = heightOf(id, ms);
  const top = GROUND - H;
  const tn = TONES[def.tone];
  const col = (k: keyof Tone) => mixC(GRAY[k], tn[k], warm);
  const isA = id === "A";
  const poolRx = 84 + (760 - H) * 0.2 + (isA ? 0 : 0);
  const gid = `cb-${id}`;
  return (
    <g filter="url(#rough)" opacity={opacity}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mixC(col("mid"), col("lit"), litAmt)} />
          <stop offset="0.22" stopColor={mixC(col("dark"), col("mid"), 0.55 + 0.4 * litAmt)} />
          <stop offset="0.6" stopColor={mixC(col("dark"), col("mid"), 0.2 + 0.35 * litAmt)} />
          <stop offset="1" stopColor={col("dark")} />
        </linearGradient>
        <clipPath id={`cc-${id}`}><rect x={x - 130} y={top} width={260} height={H + 40} /></clipPath>
      </defs>
      {/* genangan lilin di dasar */}
      <ellipse cx={x} cy={GROUND + 4} rx={poolRx} ry={14 + (760 - H) * 0.03} fill={mixC("#2A2C33", col("mid"), 0.55)} />
      <ellipse cx={x} cy={GROUND + 1} rx={poolRx * 0.86} ry={10 + (760 - H) * 0.02} fill={mixC("#4A4A4E", col("lit"), 0.4 + 0.3 * litAmt)} />
      {/* badan */}
      <path d={`M ${x - 60} ${top + 6} L ${x - 60} ${GROUND - 8} Q ${x - 60} ${GROUND} ${x - 52} ${GROUND} L ${x + 52} ${GROUND} Q ${x + 60} ${GROUND} ${x + 60} ${GROUND - 8} L ${x + 60} ${top + 6} Z`} fill={`url(#${gid})`} stroke="#0A0B0F" strokeWidth={5} />
      <rect x={x - 60} y={top} width={120} height={H} fill="url(#cand-side)" />
      {/* tetesan menempel */}
      <g clipPath={`url(#cc-${id})`}>
        {isA && DRIPS.map((d, i) => {
          if (ms < d.t0) return null;
          const y0 = topOf("A", d.t0) + 4;
          const p = E.out(seg(ms, d.t0, dripEnd(d)));
          const y1 = y0 + 6 + d.len * p;
          return (
            <g key={i}>
              <line x1={x + d.dx} y1={y0} x2={x + d.dx} y2={y1} stroke={mixC("#D9D3C4", col("lit"), 0.5)} strokeWidth={d.w} strokeLinecap="round" />
              <circle cx={x + d.dx} cy={y1} r={d.w * 0.78} fill={mixC("#EDE7D8", col("lit"), 0.5)} />
            </g>
          );
        })}
      </g>
      {/* kubangan cair di puncak */}
      <ellipse cx={x} cy={top + 4} rx={60} ry={17} fill={mixC("#7A7670", col("lit"), 0.25 + 0.7 * litAmt)} stroke="#0A0B0F" strokeWidth={4} />
      <ellipse cx={x} cy={top + 5} rx={39} ry={9.5} fill={mixC("#2B2A2A", "#FFD27E", litAmt)} opacity={0.35 + 0.65 * litAmt} />
      {/* sumbu */}
      <line x1={x} y1={top + 2} x2={x + 2} y2={top - 28} stroke="#0A0B0F" strokeWidth={6} strokeLinecap="round" />
      {/* tetes jatuh (hanya di A) */}
      {isA && DRIPS.map((d, i) => {
        const f = dropFall(d);
        if (ms < f.t0 || ms > f.tl + 900) return null;
        const s = (ms - f.t0) / 1000;
        if (ms < f.tl) {
          const y = f.ys + 0.5 * f.g * s * s;
          return <path key={i} d={`M ${x + d.dx} ${y - 22} Q ${x + d.dx + 11} ${y} ${x + d.dx} ${y + 9} Q ${x + d.dx - 11} ${y} ${x + d.dx} ${y - 22} Z`} fill="#EDE7D8" />;
        }
        const p = seg(ms, f.tl, f.tl + 900);
        return <ellipse key={i} cx={x + d.dx} cy={GROUND + 6} rx={14 + p * 70} ry={3 + p * 9} fill="none" stroke="#EDE7D8" strokeWidth={3} opacity={1 - p} />;
      })}
    </g>
  );
};
