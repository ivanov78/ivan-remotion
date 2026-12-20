import React from "react";
import { clamp, PAL, rng } from "./util";

/** gumpalan tak beraturan (percikan) */
export const blobPath = (seed: number, r: number, n = 12, jitter = 0.55) => {
  const R = rng(seed);
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 - jitter / 2 + R() * jitter);
    return [Math.cos(a) * rr, Math.sin(a) * rr] as [number, number];
  });
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M ${mid(pts[n - 1], pts[0]).join(" ")}`;
  for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += ` Q ${pts[i][0]} ${pts[i][1]} ${m[0]} ${m[1]}`; }
  return d + " Z";
};

export const Splat: React.FC<{ x: number; y: number; r: number; seed: number; color?: string; p?: number; opacity?: number; drip?: number }> = ({ x, y, r, seed, color = PAL.mud, p = 1, opacity = 1, drip = 0 }) => {
  const R = rng(seed * 7 + 3);
  const s = 0.25 + 0.75 * (1 - Math.pow(1 - clamp(p), 3));
  const sat = Array.from({ length: 6 }, () => ({ a: R() * Math.PI * 2, d: r * (1.1 + R() * 0.9), q: r * (0.1 + R() * 0.18) }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <path d={blobPath(seed, r)} fill={color} />
      <path d={blobPath(seed + 9, r * 0.45, 8, 0.5)} fill="#fff" opacity={0.08} transform={`translate(${-r * 0.2} ${-r * 0.25})`} />
      {sat.map((q, i) => <circle key={i} cx={Math.cos(q.a) * q.d} cy={Math.sin(q.a) * q.d} r={q.q} fill={color} />)}
      {drip > 0 && <path d={`M -2.5 0 L -2.5 ${r * 0.6 + drip * 0.7} Q 0 ${r * 0.6 + drip * 0.7 + 9} 2.5 ${r * 0.6 + drip * 0.7} L 2.5 0 Z`} fill={color} />}
    </g>
  );
};

export const Drop: React.FC<{ x: number; y: number; vx: number; vy: number; r?: number; color?: string }> = ({ x, y, vx, vy, r = 16, color = PAL.mud }) => {
  const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
  const sp = Math.min(2.2, 1 + Math.hypot(vx, vy) / 1200);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`}>
      <ellipse cx={-r * (sp - 1) * 1.1} cy={0} rx={r * sp * 1.15} ry={r * 0.82} fill={color} />
      <ellipse cx={-r * 0.3} cy={-r * 0.3} rx={r * 0.4} ry={r * 0.22} fill="#fff" opacity={0.3} />
    </g>
  );
};

export const Ripple: React.FC<{ x: number; y: number; p: number; r?: number; color?: string; squash?: number; w?: number }> = ({ x, y, p, r = 120, color = "#fff", squash = 0.35, w = 5 }) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 0.18, 0.36].map((d, i) => {
        const q = clamp((p - d) / (1 - d));
        if (q <= 0) return null;
        return <ellipse key={i} rx={r * q} ry={r * q * squash} fill="none" stroke={color} strokeWidth={w * (1 - q)} opacity={(1 - q) * 0.9} />;
      })}
    </g>
  );
};

export const Sparkle: React.FC<{ x: number; y: number; s: number; rot?: number; color?: string; opacity?: number }> = ({ x, y, s, rot = 0, color = PAL.gold, opacity = 1 }) => (
  <path d="M0 -1 C0.12 -0.3 0.3 -0.12 1 0 C0.3 0.12 0.12 0.3 0 1 C-0.12 0.3 -0.3 0.12 -1 0 C-0.3 -0.12 -0.12 -0.3 0 -1 Z" fill={color} opacity={opacity} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />
);

export const Petal: React.FC<{ x: number; y: number; s: number; rot: number; color?: string; opacity?: number }> = ({ x, y, s, rot, color = PAL.rose, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <path d="M0 -14 C14 -12 14 10 0 16 C-14 10 -14 -12 0 -14 Z" fill={color} />
    <path d="M0 -10 C2 0 1 8 0 13" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.5} fill="none" />
  </g>
);

export const Rose: React.FC<{ x: number; y: number; s: number; rot?: number; color?: string }> = ({ x, y, s, rot = 0, color = PAL.rose }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r={30} fill={color} />
    <circle r={30} fill="none" stroke="#000" strokeOpacity={0.08} strokeWidth={4} />
    <path d="M0 0 m-4 0 a4 4 0 1 1 8 0 a8 8 0 1 1 -16 0 a13 13 0 1 1 26 0 a19 19 0 1 1 -38 0" stroke="#fff" strokeOpacity={0.55} strokeWidth={3.5} fill="none" strokeLinecap="round" />
  </g>
);

export const Gear: React.FC<{ x: number; y: number; r: number; rot: number; color?: string; teeth?: number }> = ({ x, y, r, rot, color = "#9A8A6A", teeth = 10 }) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, w = Math.PI / teeth * 0.55;
    [[a - w, 1], [a - w * 0.6, 1.25], [a + w * 0.6, 1.25], [a + w, 1]].forEach(([aa, k]) => pts.push(`${Math.cos(aa) * r * k},${Math.sin(aa) * r * k}`));
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <polygon points={pts.join(" ")} fill={color} />
      <circle r={r * 0.42} fill={PAL.paper} opacity={0.9} />
    </g>
  );
};

export const Bubble: React.FC<{ x: number; y: number; r: number; opacity?: number }> = ({ x, y, r, opacity = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <circle r={r} fill="#fff" fillOpacity={0.22} stroke="#fff" strokeOpacity={0.85} strokeWidth={Math.max(2, r * 0.07)} />
    <path d={`M ${-r * 0.55} ${-r * 0.1} A ${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.1} ${-r * 0.55}`} stroke="#fff" strokeWidth={Math.max(2, r * 0.1)} strokeLinecap="round" fill="none" />
    <circle cx={r * 0.3} cy={r * 0.35} r={r * 0.12} fill={PAL.rose} opacity={0.35} />
  </g>
);

export const Anger: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke="#D6402E" strokeWidth={8} strokeLinecap="round" fill="none">
    {[0, 90, 180, 270].map((a) => <path key={a} d="M 8 -8 Q 30 -10 30 -32" transform={`rotate(${a})`} />)}
  </g>
);

export const Sweat: React.FC<{ x: number; y: number; s: number; opacity?: number }> = ({ x, y, s, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path d="M0 -26 C14 -4 16 6 0 14 C-16 6 -14 -4 0 -26 Z" fill="#8FD3EA" stroke="#fff" strokeWidth={3} />
    <ellipse cx={-4} cy={2} rx={3} ry={5} fill="#fff" opacity={0.7} />
  </g>
);

export const Note: React.FC<{ x: number; y: number; s: number; rot?: number; color?: string; opacity?: number }> = ({ x, y, s, rot = 0, color = PAL.ink, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity} fill={color}>
    <ellipse cx={0} cy={0} rx={12} ry={8.5} transform="rotate(-20)" />
    <rect x={9} y={-38} width={4} height={38} />
    <path d="M13 -38 Q 28 -30 24 -14 Q 22 -26 13 -26 Z" />
  </g>
);

export const Heart: React.FC<{ x: number; y: number; s: number; color?: string; rot?: number }> = ({ x, y, s, color = PAL.coral, rot = 0 }) => (
  <path d="M0 18 C-34 -4 -30 -30 -14 -30 C-6 -30 0 -24 0 -18 C0 -24 6 -30 14 -30 C30 -30 34 -4 0 18 Z" fill={color} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />
);

/** balon ucapan dengan ekor */
export const Speech: React.FC<{ x: number; y: number; w: number; h: number; tail?: [number, number]; fill?: string; stroke?: string; children?: React.ReactNode }> = ({ x, y, w, h, tail = [0, 70], fill = "#fff", stroke = PAL.ink, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-w / 2 + 30} ${-h / 2} H ${w / 2 - 30} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 30} V ${h / 2 - 30} Q ${w / 2} ${h / 2} ${w / 2 - 30} ${h / 2} H ${tail[0] + 24} L ${tail[0]} ${h / 2 + tail[1]} L ${tail[0] - 20} ${h / 2} H ${-w / 2 + 30} Q ${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 30} V ${-h / 2 + 30} Q ${-w / 2} ${-h / 2} ${-w / 2 + 30} ${-h / 2} Z`} fill={fill} stroke={stroke} strokeWidth={6} strokeLinejoin="round" />
    {children}
  </g>
);

/** cahaya dari atas */
export const Beam: React.FC<{ x: number; w: number; top?: number; bottom: number; opacity?: number; color?: string }> = ({ x, w, top = 0, bottom, opacity = 0.5, color = "#FFF3C4" }) => (
  <g opacity={opacity}>
    <defs>
      <linearGradient id={`bm${x}${w}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={0.95} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
    </defs>
    <polygon points={`${x - w / 3},${top} ${x + w / 3},${top} ${x + w},${bottom} ${x - w},${bottom}`} fill={`url(#bm${x}${w})`} />
  </g>
);

/** kertas hangat dengan butiran halus */
export const Paper: React.FC<{ color?: string; color2?: string; grain?: number }> = ({ color = PAL.paper, color2 = PAL.paper2, grain = 0.1 }) => (
  <g>
    <defs>
      <radialGradient id="pp-g" cx="0.5" cy="0.42" r="0.85">
        <stop offset="0" stopColor={color} />
        <stop offset="1" stopColor={color2} />
      </radialGradient>
      <filter id="pp-n" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0 0.12  0 0 0 0.9 0" />
      </filter>
    </defs>
    <rect width={1080} height={1920} fill="url(#pp-g)" />
    <rect width={1080} height={1920} filter="url(#pp-n)" opacity={grain} />
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; s: number; color?: string; opacity?: number }> = ({ x, y, s, color = "#fff", opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} opacity={opacity}>
    <circle cx={-50} cy={6} r={34} /><circle cx={-6} cy={-12} r={46} /><circle cx={48} cy={4} r={36} />
    <rect x={-84} y={6} width={168} height={34} rx={17} />
  </g>
);
