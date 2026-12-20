import React from "react";
import { clamp, lerp, PAL } from "./util";

export type Face = { brow: number; mouth: number; open: number; blink: number; lx: number; ly: number; blush: number };
const F = (brow: number, mouth: number, open: number, blink: number, lx = 0, ly = 0, blush = 0.25): Face => ({ brow, mouth, open, blink, lx, ly, blush });
export const MOOD = {
  neutral: F(0, 0.2, 0, 0),
  calm: F(0.15, 0.55, 0, 0, 0, 0, 0.4),
  annoyed: F(-0.9, -0.55, 0, 0.15, 0, 0, 0.1),
  grumpy: F(-1, -0.9, 0, 0.2, 0, 0, 0),
  happy: F(0.35, 0.95, 0.25, 0, 0, 0, 0.5),
  laugh: F(0.5, 1, 1, 0.95, 0, 0, 0.6),
  worried: F(0.95, -0.35, 0, 0, 0, 0, 0.1),
  pray: F(0.25, 0.4, 0, 1, 0, 0, 0.35),
  smug: F(-0.35, 0.75, 0, 0.1, -0.7, 0, 0.3),
  wince: F(-0.5, -0.4, 0.3, 1, 0, 0, 0.1),
  surprised: F(0.7, 0, 0.7, 0, 0, 0, 0.2),
  sad: F(0.8, -0.7, 0, 0.2, 0, 0.5, 0.1),
} satisfies Record<string, Face>;
export type MoodName = keyof typeof MOOD;
export const mixFace = (a: Face, b: Face, t: number): Face => ({
  brow: lerp(a.brow, b.brow, t), mouth: lerp(a.mouth, b.mouth, t), open: lerp(a.open, b.open, t), blink: lerp(a.blink, b.blink, t),
  lx: lerp(a.lx, b.lx, t), ly: lerp(a.ly, b.ly, t), blush: lerp(a.blush, b.blush, t),
});
/** mood berdasarkan keyframe [ms, mood] dengan transisi halus */
export const faceAt = (ms: number, keys: [number, MoodName][], blendMs = 350): Face => {
  let cur = MOOD[keys[0][1]], prev = cur;
  let t0 = -1e9;
  for (const [k, m] of keys) { if (ms >= k) { prev = cur; cur = MOOD[m]; t0 = k; } }
  return mixFace(prev, cur, clamp((ms - t0) / blendMs));
};

type V = [number, number];
const SH: [V, V] = [[-92, 36], [92, 36]];
function ik(s: V, t: V, l1: number, l2: number, outward = 0) {
  let dx = t[0] - s[0], dy = t[1] - s[1];
  let d = Math.hypot(dx, dy) || 1;
  const max = l1 + l2 - 2;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  if (d < 40) { dx *= 40 / d; dy *= 40 / d; d = 40; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mx = s[0] + (dx * a) / d, my = s[1] + (dy * a) / d;
  const e1: V = [mx - (dy * h) / d, my + (dx * h) / d];
  const e2: V = [mx + (dy * h) / d, my - (dx * h) / d];
  // outward: siku menekuk keluar badan (lengan normal), kecuali tangan terangkat di atas bahu
  const raised = t[1] < s[1] - 20;
  const e = outward && !raised ? (outward * e1[0] > outward * e2[0] ? e1 : e2) : e1[1] > e2[1] ? e1 : e2;
  return { e, h: [s[0] + dx, s[1] + dy] as V };
}

// TERKUNCI 2026-12-17: anak, lansia, imam (lihat REMOTION/PERCIKAN.md bagian 3). Jangan ubah rupa di tempat; buat ID baru.
export type Kind = "teresia" | "sister" | "kita" | "orang" | "maria" | "anak" | "lansia" | "imam";
const STYLE: Record<Kind, { sleeve: string; body: string; shade: string; cloth: string; hair: string }> = {
  teresia: { sleeve: "#7B4F2E", body: "#7B4F2E", shade: "#5E3A1F", cloth: "#2B2623", hair: "#2B2623" },
  sister: { sleeve: "#5C7691", body: "#5C7691", shade: "#455E78", cloth: "#2A3445", hair: "#2A3445" },
  kita: { sleeve: "#2F8C9A", body: "#2F8C9A", shade: "#23707C", cloth: "#3A2A22", hair: "#3A2A22" },
  maria: { sleeve: "#3B67A8", body: "#3B67A8", shade: "#2A4C84", cloth: "#2F5E9E", hair: "#2F5E9E" },
  orang: { sleeve: "#C65F42", body: "#C65F42", shade: "#A24A32", cloth: "#5A3A28", hair: "#5A3A28" },
  anak: { sleeve: "#F2B843", body: "#F2B843", shade: "#C9922A", cloth: "#3A6EA5", hair: "#2A2118" },
  lansia: { sleeve: "#8A5F7A", body: "#8A5F7A", shade: "#6B4760", cloth: "#F2EDE6", hair: "#C9C6C0" },
  imam: { sleeve: "#2E2E3A", body: "#2E2E3A", shade: "#1F1F29", cloth: "#F8F3E6", hair: "#2A2118" },
};

export type FigureProps = {
  kind: Kind; x: number; y: number; scale?: number; flip?: boolean; rot?: number;
  face: Face; ms: number; handL?: V | null; handR?: V | null; tilt?: number; bob?: number;
  noBody?: boolean; elbow?: "low" | "out"; turn?: number; skin?: string; point?: boolean; children?: React.ReactNode; hem?: number; front?: React.ReactNode;
};

export const Figure: React.FC<FigureProps> = ({ kind, x, y, scale = 1, flip, rot = 0, face, ms, handL, handR, tilt = 0, bob = 1, noBody, elbow, turn = 0, skin = PAL.skin, point, children, hem = 560, front }) => {
  const st = STYLE[kind];
  const breathe = Math.sin(ms / 620 + x) * 3 * bob;
  const hl = handL ?? [-150, 340];
  const hr = handR ?? [150, 340];
  const o = elbow === "out" ? 1 : 0;
  const aL = ik(SH[0], hl, 175, 175, -o);
  const aR = ik(SH[1], hr, 175, 175, o);
  // kedip otomatis
  const ph = (ms + x * 9) % 3300;
  const auto = ph < 130 ? Math.sin((ph / 130) * Math.PI) : 0;
  const blink = Math.max(face.blink, auto);
  const closed = blink > 0.82;
  const eyeRy = lerp(15, 1.5, clamp(blink));
  const ex = face.lx * 7, ey = face.ly * 6;
  const brow = face.brow;
  const bY = -180;
  const browPath = (side: number) => {
    const ox = side * 62, ix = side * 20;
    const oy = bY + (brow > 0 ? -brow * 2 : brow * -6) ;
    const iy = bY - brow * 13;
    return `M ${ox} ${oy} Q ${(ox + ix) / 2} ${(oy + iy) / 2 - 5} ${ix} ${iy}`;
  };
  const mw = 36 + face.open * 4;
  const my = -92;
  const curve = face.mouth * 26;
  const mouth = face.open > 0.12
    ? `M ${-mw} ${my} Q 0 ${my + curve * 0.4} ${mw} ${my} Q 0 ${my + 8 + face.open * 46 + curve * 0.7} ${-mw} ${my} Z`
    : `M ${-mw} ${my} Q 0 ${my + curve} ${mw} ${my}`;
  const isNun = kind === "teresia" || kind === "sister" || kind === "maria";
  const hand = (p: V) => <circle cx={p[0]} cy={p[1]} r={27} fill={skin} />;
  const sleeve = (s: V, a: ReturnType<typeof ik>) => (
    <>
      <path d={`M ${s[0]} ${s[1]} L ${a.e[0]} ${a.e[1]} L ${a.h[0]} ${a.h[1]}`} stroke={st.shade} strokeWidth={74} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M ${s[0]} ${s[1]} L ${a.e[0]} ${a.e[1]} L ${a.h[0]} ${a.h[1]}`} stroke={st.sleeve} strokeWidth={64} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {isNun && <circle cx={a.h[0]} cy={a.h[1]} r={33} fill="#F8F3E6" />}
      {hand(a.h)}
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -scale : scale} ${scale})`}>
      {!noBody && <ellipse cx={0} cy={hem + 12} rx={190} ry={26} fill="#000" opacity={0.12} />}
      <g transform={`translate(0 ${breathe})`}>
        {/* kerudung / rambut belakang */}
        {isNun && <path d="M -130 -150 C -140 -310 140 -310 130 -150 L 168 80 Q 0 130 -168 80 Z" fill={st.cloth} />}
        {kind === "lansia" && <circle cx={0} cy={-258} r={40} fill={st.hair} />}
        {kind === "anak" && <><circle cx={-112} cy={-185} r={34} fill={st.hair} /><circle cx={112} cy={-185} r={34} fill={st.hair} /></>}
        {kind === "kita" && <path d="M -112 -160 C -125 -290 125 -290 112 -160 L 118 -70 Q 0 -100 -118 -70 Z" fill={st.hair} />}
        {/* badan */}
        {!noBody && (
          <>
            {isNun ? (
              <path d={`M -112 20 Q -10 -6 112 20 L 190 ${hem} Q 0 ${hem + 38} -190 ${hem} Z`} fill={st.body} />
            ) : (
              <path d={`M -118 24 Q 0 -8 118 24 L 176 ${hem} Q 0 ${hem + 30} -176 ${hem} Z`} fill={st.body} />
            )}
            {isNun && <path d={`M -62 18 L 62 18 L 100 ${hem + 22} Q 0 ${hem + 50} -100 ${hem + 22} Z`} fill={st.shade} />}
            {isNun && <path d="M -78 60 Q 0 150 78 60 L 66 12 Q 0 -4 -66 12 Z" fill="#F8F3E6" />}
            {kind === "kita" && <path d="M -44 8 Q 0 62 44 8 Z" fill={skin} />}
            {kind === "orang" && <path d="M -40 8 L 0 70 L 40 8 Z" fill="#F2E7D0" />}
            {kind === "lansia" && <><path d="M -44 8 L 0 76 L 44 8 Z" fill="#F2EDE6" /><circle cx={0} cy={84} r={10} fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} /></>}
            {kind === "imam" && <><rect x={-18} y={2} width={36} height={24} rx={5} fill="#fff" /><path d="M -18 26 L 18 26" stroke="#D8D2C2" strokeWidth={3} /></>}
            {kind === "anak" && <><path d={`M -72 112 L 72 112 L 98 ${hem} L -98 ${hem} Z`} fill={st.cloth} /><path d="M -64 22 L -54 112 M 64 22 L 54 112" stroke={st.cloth} strokeWidth={16} strokeLinecap="round" /><circle cx={-54} cy={118} r={8} fill={PAL.gold} /><circle cx={54} cy={118} r={8} fill={PAL.gold} /></>}
            {kind === "teresia" && <path d={`M -150 300 Q 0 330 150 300 L 156 318 Q 0 350 -156 318 Z`} fill="#EBDCB8" />}
            <rect x={-26} y={-60} width={52} height={80} rx={22} fill={skin} />
          </>
        )}
        {noBody && <rect x={-26} y={-60} width={52} height={80} rx={22} fill={skin} />}
        {/* kepala */}
        <g transform={`rotate(${tilt} 0 -40)`}>
          {isNun && <ellipse cx={0} cy={-142} rx={108} ry={116} fill="#F8F3E6" />}
          {!isNun ? <ellipse cx={-92} cy={-135} rx={15} ry={22} fill={skin} /> : null}
          {!isNun ? <ellipse cx={92} cy={-135} rx={15} ry={22} fill={skin} /> : null}
          <ellipse cx={0} cy={-140} rx={isNun ? 80 : 94} ry={isNun ? 88 : 100} fill={skin} />
          <ellipse cx={0} cy={-62} rx={isNun ? 60 : 70} ry={14} fill={PAL.skinShade} opacity={0.25} />
          <g transform={`translate(${(flip ? -turn : turn) * 30} 0)`}>
          {/* pipi */}
          <ellipse cx={-52} cy={-108} rx={18} ry={11} fill="#E9707A" opacity={face.blush} />
          <ellipse cx={52} cy={-108} rx={18} ry={11} fill="#E9707A" opacity={face.blush} />
          {/* mata */}
          {closed ? (
            <>
              <path d={`M -58 -146 Q -38 ${face.mouth > 0.6 ? -168 : -128} -18 -146`} stroke={PAL.ink} strokeWidth={7} strokeLinecap="round" fill="none" />
              <path d={`M 18 -146 Q 38 ${face.mouth > 0.6 ? -168 : -128} 58 -146`} stroke={PAL.ink} strokeWidth={7} strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <ellipse cx={-38 + ex} cy={-146 + ey} rx={11.5} ry={eyeRy} fill={PAL.ink} />
              <ellipse cx={38 + ex} cy={-146 + ey} rx={11.5} ry={eyeRy} fill={PAL.ink} />
              <circle cx={-34 + ex} cy={-152 + ey} r={4} fill="#fff" opacity={blink < 0.4 ? 0.95 : 0} />
              <circle cx={42 + ex} cy={-152 + ey} r={4} fill="#fff" opacity={blink < 0.4 ? 0.95 : 0} />
            </>
          )}
          {/* alis */}
          <path d={browPath(-1)} stroke={kind === "orang" ? "#3A2A22" : PAL.inkSoft} strokeWidth={kind === "orang" ? 11 : 8} strokeLinecap="round" fill="none" />
          <path d={browPath(1)} stroke={kind === "orang" ? "#3A2A22" : PAL.inkSoft} strokeWidth={kind === "orang" ? 11 : 8} strokeLinecap="round" fill="none" />
          {/* hidung */}
          <path d="M -5 -122 Q 0 -114 5 -122" stroke={PAL.skinShade} strokeWidth={5} strokeLinecap="round" fill="none" />
          {/* mulut */}
          {face.open > 0.12 ? (
            <>
              <path d={mouth} fill="#7A2E34" />
              <ellipse cx={0} cy={my + 12 + face.open * 26} rx={mw * 0.5} ry={Math.max(3, face.open * 10)} fill="#E07A82" />
            </>
          ) : (
            <path d={mouth} stroke={PAL.ink} strokeWidth={6.5} strokeLinecap="round" fill="none" />
          )}
          </g>
          {/* penutup kepala depan */}
          {isNun && (
            <>
              <path d="M -126 -150 C -134 -300 134 -300 126 -150 L 108 -176 C 70 -240 -70 -240 -108 -176 Z" fill={st.cloth} />
              <path d="M -108 -176 C -70 -240 70 -240 108 -176 L 96 -150 C 60 -208 -60 -208 -96 -150 Z" fill="#F8F3E6" />
            </>
          )}
          {kind === "kita" && (
            <path d="M -102 -150 C -112 -270 112 -270 102 -150 C 96 -190 70 -214 20 -218 C -20 -190 -70 -186 -102 -150 Z" fill={st.hair} />
          )}
          {kind === "lansia" && (
            <>
              <path d="M -98 -158 C -104 -246 -44 -262 0 -256 C 50 -260 104 -240 98 -158 C 92 -194 66 -208 30 -212 C -10 -198 -62 -198 -98 -158 Z" fill={st.hair} />
              <path d="M -60 -196 q 30 -10 60 0 M -42 -208 q 42 -10 84 0" stroke={PAL.skinShade} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8} />
              <path d="M -64 -126 q -8 6 -10 14 M 64 -126 q 8 6 10 14" stroke={PAL.skinShade} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8} />
              <circle cx={-38} cy={-146} r={29} fill="#fff" fillOpacity={0.18} stroke={PAL.inkSoft} strokeWidth={5} /><circle cx={38} cy={-146} r={29} fill="#fff" fillOpacity={0.18} stroke={PAL.inkSoft} strokeWidth={5} />
              <path d="M -9 -150 Q 0 -158 9 -150" stroke={PAL.inkSoft} strokeWidth={5} fill="none" />
            </>
          )}
          {kind === "imam" && (
            <path d="M -98 -156 C -104 -252 -40 -266 0 -262 C 50 -266 104 -244 98 -156 C 92 -196 66 -214 30 -218 C -10 -204 -62 -204 -98 -156 Z" fill={st.hair} />
          )}
          {kind === "anak" && (
            <>
              <path d="M -98 -156 C -108 -262 108 -262 98 -156 C 80 -206 40 -222 0 -216 C -44 -222 -80 -206 -98 -156 Z" fill={st.hair} />
              <path d="M -104 -190 h 26 M 78 -190 h 26" stroke="#E8704F" strokeWidth={14} strokeLinecap="round" />
            </>
          )}
          {kind === "orang" && (
            <path d="M -100 -156 C -108 -262 -30 -280 20 -268 C 80 -276 112 -230 100 -156 C 92 -196 70 -214 40 -220 C 0 -200 -60 -204 -100 -156 Z" fill={st.hair} />
          )}
        </g>
        {/* lengan */}
        {!noBody && (
          <g>
            {sleeve(SH[0], aL)}
            {sleeve(SH[1], aR)}
            {point && <path d={`M ${aR.h[0]} ${aR.h[1]} l 46 -10 l -2 -16 z`} fill={skin} />}
          </g>
        )}
        {children}
      </g>
      {front}
    </g>
  );
};
