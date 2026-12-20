import React from "react";
import { body, display } from "../percikan/fonts";
import { PAL } from "../percikan/util";

/**
 * Rig MANUSIA PENUH (uji lembar rupa, belum dipakai video).
 * Kaki, lutut, sepatu, badan, lengan, tangan berjari, kepala besar karikatur lembut.
 * Berdiri sendiri: tidak mengubah src/percikan/figure.tsx. Koordinat lokal: kaki di y=0, tinggi dewasa ~723.
 */
export type Who = "anak" | "lansia" | "imam";
export type Mood = "netral" | "senang" | "sedih" | "kaget";

const INK = "#2A2118";
const SKIN = "#F0C79F", SKIN_D = "#E2A97F";

type Look = {
  bs: number; hs: number; // skala badan dan kepala
  top: string; topD: string; bottom: string; shoe: string; sleeve: "long" | "short"; legs: "pants" | "skirt" | "shorts"; sock?: string;
};
const LOOK: Record<Who, Look> = {
  anak: { bs: 0.74, hs: 0.9, top: "#F2B843", topD: "#D99B2C", bottom: "#3A6EA5", shoe: "#E8704F", sleeve: "short", legs: "shorts", sock: "#FFFFFF" },
  lansia: { bs: 0.9, hs: 0.98, top: "#8A5F7A", topD: "#6B4560", bottom: "#5E4A66", shoe: "#4A3A2E", sleeve: "long", legs: "skirt", sock: "#E6C9A8" },
  imam: { bs: 1, hs: 1, top: "#2E2E3A", topD: "#1C1C26", bottom: "#25252F", shoe: "#15151B", sleeve: "long", legs: "pants" },
};

const ik = (hx: number, hy: number, tx: number, ty: number, a: number, b: number, sign: number): [number, number] => {
  let dx = tx - hx, dy = ty - hy;
  let d = Math.hypot(dx, dy);
  const max = a + b - 0.5;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const ang = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const base = Math.atan2(dy, dx);
  const th = base + sign * ang;
  return [hx + Math.cos(th) * a, hy + Math.sin(th) * a];
};

const talkMouth = (open: number, cx: number, cy: number, w: number) => (
  <g>
    <ellipse cx={cx} cy={cy} rx={w * (0.55 + 0.35 * open)} ry={4 + open * 22} fill="#7A2B34" stroke={INK} strokeWidth={4} />
    <ellipse cx={cx} cy={cy + 3 + open * 8} rx={w * 0.4} ry={2 + open * 7} fill="#D9707A" />
  </g>
);
/* ---------- kepala ---------- */
export const Head: React.FC<{ who: Who; mood: Mood; look?: [number, number]; open?: number; blink?: number }> = ({ who, mood, look = [0.25, 0.1], open, blink = 0 }) => {
  const [lx, ly] = look;
  const brow = mood === "senang" ? [-3, -3] : mood === "sedih" ? [-14, 14] : mood === "kaget" ? [-14, -14] : [0, 0];
  const raise = mood === "kaget" ? -12 : mood === "senang" ? -3 : 0;
  const eyeOpen = mood === "kaget" ? 1.2 : mood === "senang" ? 0.78 : 1;
  const eye = (sx: number) => (
    <g transform={`translate(${sx * 33} -4)`}>
      <ellipse rx={20} ry={Math.max(2, 24 * eyeOpen * (1 - blink * 0.92))} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={lx * 8} cy={ly * 8} r={10.5} fill="#3B2A1E" />
      <circle cx={lx * 8 + 3.5} cy={ly * 8 - 4} r={3.6} fill="#fff" />
      {mood === "senang" && <path d="M -20 4 Q 0 -4 20 4 L 20 24 L -20 24 Z" fill={SKIN} />}
    </g>
  );
  const mouth = (() => {
    if (open !== undefined && open > 0.05) return talkMouth(open, 0, 66, 26);
    if (mood === "senang") return <g><path d="M -34 52 Q 0 92 34 52 Q 0 60 -34 52 Z" fill="#7A2B34" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M -26 54 Q 0 62 26 54 L 22 62 Q 0 68 -22 62 Z" fill="#fff" /><path d="M -14 76 Q 0 70 14 76 Q 0 86 -14 76 Z" fill="#D9707A" /></g>;
    if (mood === "sedih") return <path d="M -26 74 Q 0 52 26 74" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    if (mood === "kaget") return <g><ellipse cx={0} cy={68} rx={17} ry={22} fill="#7A2B34" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={78} rx={9} ry={7} fill="#D9707A" /></g>;
    return <path d="M -24 64 Q 0 76 24 64" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  })();

  const hairBack = who === "lansia" ? <circle cx={0} cy={-102} r={38} fill="#C9C6C0" /> : who === "anak" ? (
    <g>
      <circle cx={-80} cy={-60} r={34} fill="#2A2118" /><circle cx={80} cy={-60} r={34} fill="#2A2118" />
    </g>
  ) : null;
  const hairFront = who === "imam" ? (
    <g>
      <path d="M -88 -22 C -96 -96 -52 -112 0 -112 C 56 -112 98 -92 88 -22 C 78 -58 60 -72 30 -74 C 4 -52 -50 -50 -88 -22 Z" fill="#2A2118" />
      <path d="M -10 -108 Q 20 -96 40 -76" fill="none" stroke="#4A3A30" strokeWidth={4} strokeLinecap="round" />
    </g>
  ) : who === "lansia" ? (
    <path d="M -90 -10 C -102 -92 -56 -110 0 -110 C 58 -110 104 -92 90 -10 C 80 -52 54 -66 24 -62 C -10 -58 -56 -64 -90 -10 Z" fill="#C9C6C0" />
  ) : (
    <g>
      <path d="M -88 -20 C -98 -96 -54 -110 0 -110 C 56 -110 100 -94 88 -20 C 76 -52 44 -70 8 -62 C -24 -54 -60 -58 -88 -20 Z" fill="#2A2118" />
      <g fill="#E8704F"><rect x={-100} y={-70} width={40} height={16} rx={7} transform="rotate(-16 -80 -62)" /><rect x={60} y={-70} width={40} height={16} rx={7} transform="rotate(16 80 -62)" /></g>
    </g>
  );

  return (
    <g>
      {hairBack}
      {/* telinga */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 86} 6)`}>
          <ellipse rx={20} ry={26} fill={SKIN} /><ellipse cx={s * 2} rx={9} ry={14} fill={SKIN_D} opacity={0.7} />
        </g>
      ))}
      {/* wajah */}
      <path d="M -84 -8 C -84 -80 -50 -100 0 -100 C 50 -100 84 -80 84 -8 C 84 52 52 98 0 100 C -52 98 -84 52 -84 -8 Z" fill={SKIN} />
      <path d="M -62 78 Q 0 112 62 78 Q 40 102 0 104 Q -40 102 -62 78 Z" fill={SKIN_D} opacity={0.35} />
      {hairFront}
      {/* pipi */}
      <circle cx={-56} cy={38} r={17} fill="#F0907F" opacity={0.55} /><circle cx={56} cy={38} r={17} fill="#F0907F" opacity={0.55} />
      {eye(-1)}{eye(1)}
      {who === "lansia" && (
        <g fill="none" stroke="#5A4A3A" strokeWidth={5}>
          <circle cx={-33} cy={-4} r={31} /><circle cx={33} cy={-4} r={31} /><path d="M -3 -6 Q 0 -12 3 -6" /><path d="M -64 -8 L -84 -14" /><path d="M 64 -8 L 84 -14" />
        </g>
      )}
      {/* alis tebal */}
      <g stroke={who === "lansia" ? "#8A857F" : INK} strokeWidth={10} strokeLinecap="round" fill="none">
        <path d={`M -54 ${-46 + raise + brow[0] * 0.5} Q -32 ${-60 + raise} -12 ${-46 + raise + brow[1] * 0.5}`} />
        <path d={`M 12 ${-46 + raise + brow[1] * 0.5} Q 32 ${-60 + raise} 54 ${-46 + raise + brow[0] * 0.5}`} />
      </g>
      {/* hidung */}
      <path d="M -4 -6 Q -10 22 -16 30" fill="none" stroke={SKIN_D} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={0} cy={30} rx={17} ry={14} fill="#EAB68C" /><ellipse cx={-5} cy={25} rx={6} ry={4} fill="#F7D9BC" />
      {/* kerut lansia */}
      {who === "lansia" && (
        <g fill="none" stroke="#C99B76" strokeWidth={3.5} strokeLinecap="round">
          <path d="M -40 -78 Q 0 -90 40 -78" /><path d="M -30 -68 Q 0 -76 30 -68" /><path d="M -72 -2 l -8 4 M -72 10 l -9 2" /><path d="M 72 -2 l 8 4 M 72 10 l 9 2" /><path d="M -40 48 Q -48 62 -36 74" /><path d="M 40 48 Q 48 62 36 74" />
        </g>
      )}
      {who === "imam" && <path d="M -50 86 Q 0 108 50 86" fill="none" stroke="#6B5545" strokeWidth={3} opacity={0.25} />}
      {mouth}
    </g>
  );
};

/* ---------- badan penuh ---------- */
const Hand: React.FC<{ x: number; y: number; rot: number; flip: number }> = ({ x, y, rot, flip }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip} 1)`}>
    <path d="M -15 -6 Q -18 20 -6 34 Q 6 40 14 30 Q 18 14 15 -6 Z" fill={SKIN} />
    {[-11, -3.5, 4, 11].map((fx, i) => <path key={i} d={`M ${fx - 3.5} 26 q 0 ${12 - Math.abs(fx) * 0.3} 3.5 ${14 - Math.abs(fx) * 0.4} q 3.5 -3 3.5 -14 Z`} fill={SKIN} stroke={SKIN_D} strokeWidth={1.2} />)}
    <path d="M 12 6 Q 28 8 26 24 Q 20 26 14 16 Z" fill={SKIN} stroke={SKIN_D} strokeWidth={1.2} />
  </g>
);

export const Human: React.FC<{ who: Who; x: number; y: number; scale?: number; mood?: Mood; walk?: number; look?: [number, number]; hands?: ([number, number] | null)[]; item?: { hand: 0 | 1; node: React.ReactNode }; open?: number; blink?: number; tilt?: number; armsOver?: boolean }> = ({ who, x, y, scale = 1, mood = "netral", walk, look, hands, item, open, blink, tilt = 0, armsOver }) => {
  const L = LOOK[who];
  const walking = walk !== undefined;
  const ph = (walk ?? 0) * Math.PI * 2;
  const bob = walking ? -Math.abs(Math.sin(ph)) * 10 : 0;
  const HIP = -290, SH = -490;
  const lw = who === "lansia" ? 40 : 46;
  // kaki: target pergelangan, kaki kiri (-1) dan kanan (+1)
  const foot = (s: 1 | -1): [number, number] => {
    if (!walking) return [s * 34, -24];
    const p = ph + (s === 1 ? 0 : Math.PI);
    return [Math.sin(p) * 55, -24 - Math.max(0, Math.cos(p)) * 22];
  };
  const hand = (s: 1 | -1): [number, number] => {
    const o = hands?.[s === 1 ? 1 : 0];
    if (o) return o;
    if (!walking) return [s * 84, -246];
    const p = ph + (s === 1 ? Math.PI : 0);
    { const th = Math.sin(p) * 0.3; return [Math.sin(th) * 246, -490 + Math.cos(th) * 238]; }
  };
  const legs = ([-1, 1] as const).map((s) => {
    const hx = s * 32, hy = HIP + bob / L.bs;
    const f = foot(s);
    const dd = Math.hypot(f[0] - hx, f[1] + bob / L.bs - hy);
    const k = walking ? ik(hx, hy, f[0], f[1] + bob / L.bs, dd * 0.52, dd * 0.52, -1) : ik(hx, hy, f[0], f[1] + bob / L.bs, dd * 0.505, dd * 0.505, -1);
    return { hx, hy, k, f: [f[0], f[1] + bob / L.bs] as [number, number], s };
  });
  const arms = ([-1, 1] as const).map((s) => {
    const sx = s * 76, sy = SH + bob / L.bs;
    const h = hand(s);
    const dh = Math.hypot(h[0] - sx, h[1] + bob / L.bs - sy);
    const e = ik(sx, sy, h[0], h[1] + bob / L.bs, dh * (walking ? 0.53 : 0.503), dh * (walking ? 0.53 : 0.503), walking ? -1 : s === 1 ? -1 : 1);
    const fa = Math.atan2(h[1] + bob / L.bs - e[1], h[0] - e[0]);
    return { sx, sy, e, h: [h[0], h[1] + bob / L.bs] as [number, number], s, fa };
  });
  const bb = bob / L.bs;

  const shoe = (f: [number, number], s: number) => (
    <g transform={`translate(${f[0]} ${f[1] + 24})`}>
      <path d={`M -24 -30 L 6 -30 Q 48 -26 56 -8 Q 58 2 46 2 L -28 2 Q -34 2 -34 -8 Z`} fill={L.shoe} />
      <rect x={-34} y={-4} width={92} height={8} rx={4} fill="#fff" opacity={who === "anak" ? 0.9 : 0.12} />
    </g>
  );
  const legPart = (l: (typeof legs)[number]) => {
    const [kx, ky] = l.k;
    if (L.legs === "pants") return <path d={`M ${l.hx} ${l.hy} L ${kx} ${ky} L ${l.f[0]} ${l.f[1]}`} fill="none" stroke={L.bottom} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round" />;
    if (L.legs === "skirt") return (
      <g>
        <path d={`M ${kx} ${ky} L ${l.f[0]} ${l.f[1]}`} fill="none" stroke={L.sock} strokeWidth={lw - 10} strokeLinecap="round" />
        <path d={`M ${l.hx} ${l.hy} L ${kx} ${ky}`} fill="none" stroke={L.bottom} strokeWidth={lw + 6} strokeLinecap="round" />
      </g>
    );
    // shorts: paha bawah kulit, betis kulit, kaus kaki putih
    const mx = lerp2(l.hx, kx, 0.55), my = lerp2(l.hy, ky, 0.55);
    return (
      <g>
        <path d={`M ${mx} ${my} L ${kx} ${ky} L ${l.f[0]} ${l.f[1]}`} fill="none" stroke={SKIN} strokeWidth={lw - 8} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${lerp2(kx, l.f[0], 0.55)} ${lerp2(ky, l.f[1], 0.55)} L ${l.f[0]} ${l.f[1]}`} fill="none" stroke={L.sock} strokeWidth={lw - 6} strokeLinecap="round" />
        <path d={`M ${l.hx} ${l.hy} L ${mx} ${my}`} fill="none" stroke={L.bottom} strokeWidth={lw + 4} strokeLinecap="round" />
      </g>
    );
  };

  const armPart = (a: (typeof arms)[number]) => {
    const w = who === "anak" ? 34 : 38;
    const flipSide = a.s === 1 ? 1 : -1;
    const long = L.sleeve === "long";
    const lowerStart: [number, number] = [a.e[0], a.e[1]];
    return (
      <g>
        {!long && <path d={`M ${a.e[0]} ${a.e[1]} L ${a.h[0]} ${a.h[1]}`} stroke={SKIN} strokeWidth={w - 8} strokeLinecap="round" />}
        {long && <path d={`M ${lowerStart[0]} ${lowerStart[1]} L ${a.h[0]} ${a.h[1]}`} stroke={L.top} strokeWidth={w} strokeLinecap="round" />}
        <path d={`M ${a.sx} ${a.sy} L ${a.e[0]} ${a.e[1]}`} stroke={L.top} strokeWidth={w + 2} strokeLinecap="round" />
        {long && <circle cx={a.h[0] - Math.cos(a.fa) * 14} cy={a.h[1] - Math.sin(a.fa) * 14} r={w / 2 + 1} fill={who === "imam" ? "#F4F1EA" : L.topD} opacity={who === "imam" ? 0.95 : 0.6} />}
        <Hand x={a.h[0]} y={a.h[1]} rot={(a.fa * 180) / Math.PI - 90} flip={flipSide} />
      </g>
    );
  };

  const armsNode = (
    <g>
      {arms.map((a) => <g key={a.s}>{armPart(a)}</g>)}
      {item && <g transform={`translate(${arms[item.hand].h[0]} ${arms[item.hand].h[1]})`}>{item.node}</g>}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={150 * L.bs} ry={16} fill="#000" opacity={0.1} />
      <g transform={`scale(${L.bs})`}>
        {/* kaki belakang dulu, lalu rok/badan */}
        {legs.map((l) => <g key={l.s}>{legPart(l)}</g>)}
        {legs.map((l) => <g key={"s" + l.s}>{shoe(l.f, l.s)}</g>)}
        {/* rok lansia */}
        {L.legs === "skirt" && <path d={`M -72 ${HIP - 10 + bb} Q 0 ${HIP - 30 + bb} 72 ${HIP - 10 + bb} L 98 ${-100 + bb} Q 0 ${-78 + bb} -98 ${-100 + bb} Z`} fill={L.bottom} />}
        {/* leher dan badan */}
        <rect x={-18} y={SH - 52 + bb} width={36} height={62} rx={14} fill={SKIN_D} />
        <path d={`M -80 ${SH + 6 + bb} Q -82 ${SH - 20 + bb} -54 ${SH - 24 + bb} L 54 ${SH - 24 + bb} Q 82 ${SH - 20 + bb} 80 ${SH + 6 + bb} L 66 ${HIP + 8 + bb} Q 0 ${HIP + 28 + bb} -66 ${HIP + 8 + bb} Z`} fill={L.top} />
        <path d={`M -66 ${HIP + 8 + bb} Q 0 ${HIP + 28 + bb} 66 ${HIP + 8 + bb} L 64 ${HIP - 6 + bb} Q 0 ${HIP + 12 + bb} -64 ${HIP - 6 + bb} Z`} fill={L.topD} opacity={0.5} />
        {who === "imam" && (
          <g>
            <path d={`M -20 ${SH - 26 + bb} L 20 ${SH - 26 + bb} L 12 ${SH - 6 + bb} L -12 ${SH - 6 + bb} Z`} fill="#fff" />
            <rect x={-70} y={HIP - 8 + bb} width={140} height={14} rx={5} fill="#15151B" />
          </g>
        )}
        {who === "lansia" && (
          <g>
            <path d={`M -34 ${SH - 24 + bb} L 0 ${SH + 46 + bb} L 34 ${SH - 24 + bb} Z`} fill="#F2ECE4" />
            <circle cx={0} cy={SH + 60 + bb} r={9} fill={PAL.gold} /><path d={`M 0 ${SH + 46 + bb} L 0 ${HIP + 10 + bb}`} stroke={L.topD} strokeWidth={4} />
          </g>
        )}
        {who === "anak" && (
          <g>
            <path d={`M -34 ${SH - 24 + bb} Q 0 ${SH + 6 + bb} 34 ${SH - 24 + bb}`} fill="none" stroke={L.topD} strokeWidth={8} strokeLinecap="round" />
            <path d={`M -66 ${HIP - 40 + bb} Q 0 ${HIP - 20 + bb} 66 ${HIP - 40 + bb} L 66 ${HIP + 10 + bb} Q 0 ${HIP + 30 + bb} -66 ${HIP + 10 + bb} Z`} fill={L.bottom} opacity={0} />
          </g>
        )}
        {!armsOver && armsNode}
      </g>
      {/* kepala: besar, di atas badan */}
      <g transform={`translate(0 ${-(-SH + 24 + 100 * L.hs) * L.bs + bob}) rotate(${tilt} 0 ${90 * L.hs}) scale(${L.hs})`}>
        <Head who={who} mood={mood} look={look} open={open} blink={blink} />
      </g>
      {armsOver && <g transform={`scale(${L.bs})`}>{armsNode}</g>}
    </g>
  );
};
const lerp2 = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- tampak samping (menghadap kanan) ---------- */
export const HeadSide: React.FC<{ who: Who; mood?: Mood; open?: number; blink?: number; look?: [number, number] }> = ({ who, mood = "netral", open, blink = 0, look = [0.4, 0] }) => {
  const happy = mood === "senang";
  const hairBack = who === "lansia" ? <circle cx={-40} cy={-96} r={36} fill="#C9C6C0" /> : who === "anak" ? <circle cx={-70} cy={-62} r={38} fill="#2A2118" /> : null;
  const hair = who === "imam" ? (
    <path d="M -82 -6 C -92 -92 -40 -112 6 -108 C 56 -106 80 -84 78 -48 C 60 -70 36 -74 14 -62 C -10 -50 -40 -52 -52 -20 C -58 -4 -70 4 -82 -6 Z" fill="#2A2118" />
  ) : who === "lansia" ? (
    <path d="M -84 -6 C -96 -92 -44 -110 6 -108 C 54 -106 80 -84 76 -50 C 56 -68 34 -66 14 -58 C -14 -46 -44 -48 -56 -16 C -62 -2 -72 6 -84 -6 Z" fill="#C9C6C0" />
  ) : (
    <g>
      <path d="M -82 -6 C -92 -92 -40 -112 6 -108 C 56 -106 80 -84 78 -48 C 56 -70 30 -72 8 -60 C -16 -50 -44 -52 -54 -20 C -60 -4 -70 4 -82 -6 Z" fill="#2A2118" />
      <rect x={-96} y={-80} width={44} height={16} rx={7} fill="#E8704F" transform="rotate(-20 -74 -72)" />
    </g>
  );
  return (
    <g>
      {hairBack}
      <path d="M -78 -10 C -80 -78 -40 -100 6 -100 C 52 -100 74 -76 76 -44 L 80 -8 Q 84 2 100 24 Q 104 36 86 38 Q 80 42 78 46 L 80 56 Q 86 62 78 68 Q 86 82 70 92 Q 50 104 20 100 Q -40 96 -68 56 Q -80 30 -78 -10 Z" fill={SKIN} />
      <path d="M -50 80 Q 0 108 60 94 Q 30 104 0 102 Q -30 98 -50 80 Z" fill={SKIN_D} opacity={0.35} />
      {hair}
      <ellipse cx={-14} cy={12} rx={21} ry={28} fill={SKIN} /><ellipse cx={-12} cy={14} rx={9} ry={15} fill={SKIN_D} opacity={0.7} />
      <circle cx={38} cy={42} r={17} fill="#F0907F" opacity={0.55} />
      <ellipse cx={44} cy={-6} rx={15} ry={Math.max(2, (happy ? 18 : 23) * (1 - blink * 0.92))} fill="#fff" stroke={INK} strokeWidth={3} />
      {blink < 0.6 && <g><circle cx={44 + look[0] * 10} cy={-4 + look[1] * 8} r={10} fill="#3B2A1E" /><circle cx={47 + look[0] * 10} cy={-8 + look[1] * 8} r={3.4} fill="#fff" /></g>}
      <path d={`M 22 ${-46} Q 46 ${-62} 70 ${-48}`} fill="none" stroke={who === "lansia" ? "#8A857F" : INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M 84 20 Q 92 28 84 34" fill="none" stroke={SKIN_D} strokeWidth={4} strokeLinecap="round" />
      {open !== undefined && open > 0.05 ? talkMouth(open, 66, 68, 18) : happy ? <path d="M 50 64 Q 68 82 80 62" fill="#7A2B34" stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : <path d="M 52 66 Q 66 74 80 64" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {who === "lansia" && (
        <g fill="none" stroke="#5A4A3A" strokeWidth={5}>
          <circle cx={46} cy={-4} r={30} /><path d="M 16 -6 L -8 2" />
          <path d="M 10 -76 Q 40 -88 66 -76" stroke="#C99B76" strokeWidth={3.5} /><path d="M 52 50 Q 60 60 52 72" stroke="#C99B76" strokeWidth={3.5} />
        </g>
      )}
    </g>
  );
};

export const HumanSide: React.FC<{ who: Who; x: number; y: number; scale?: number; walk?: number; mood?: Mood; hands?: ([number, number] | null)[]; item?: React.ReactNode; open?: number; blink?: number; tilt?: number; look?: [number, number]; armsOver?: boolean }> = ({ who, x, y, scale = 1, walk, mood = "netral", hands, item, open, blink, tilt = 0, look, armsOver }) => {
  const L = LOOK[who];
  const walking = walk !== undefined;
  const ph = (walk ?? 0) * Math.PI * 2;
  const bob = walking ? -Math.abs(Math.cos(ph)) * 9 : 0;
  const HIP = -290, SH = -490;
  const lw = who === "lansia" ? 40 : 46;
  const legs = ([0, 1] as const).map((n) => {
    const q = ph + n * Math.PI;
    const hx = 0, hy = HIP + bob;
    const fx = walking ? Math.sin(q) * 58 : n === 0 ? 22 : -16, fy = walking ? -24 - Math.max(0, Math.cos(q)) * 30 : -24;
    const k = ik(hx, hy, fx, fy, 135, 135, -1);
    return { n, hx, hy, k, f: [fx, fy] as [number, number] };
  });
  const arms = ([0, 1] as const).map((n) => {
    const th = walking ? Math.sin(ph + (n === 0 ? Math.PI : 0)) * 0.42 : n === 0 ? 0.07 : -0.05;
    const sx = 0, sy = SH + bob + 4;
    const h: [number, number] = hands?.[n] ?? [sx + Math.sin(th) * 238, sy + Math.cos(th) * 238];
    const e = ik(sx, sy, h[0], h[1], 128, 128, hands?.[n] && h[1] > -340 ? 1 : -1);
    return { n, sx, sy, e, h, fa: Math.atan2(h[1] - e[1], h[0] - e[0]) };
  });
  const shoe = (f: [number, number], dark: boolean) => (
    <g transform={`translate(${f[0]} ${f[1] + 24})`} opacity={dark ? 0.82 : 1}>
      <path d="M -24 -30 L 6 -30 Q 48 -26 56 -8 Q 58 2 46 2 L -28 2 Q -34 2 -34 -8 Z" fill={L.shoe} />
      <rect x={-34} y={-4} width={92} height={8} rx={4} fill="#fff" opacity={who === "anak" ? 0.9 : 0.12} />
    </g>
  );
  const legPart = (l: (typeof legs)[number], dark: boolean) => {
    const [kx, ky] = l.k;
    const shade = dark ? 0.82 : 1;
    if (L.legs === "pants") return <path d={`M ${l.hx} ${l.hy} L ${kx} ${ky} L ${l.f[0]} ${l.f[1]}`} fill="none" stroke={L.bottom} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round" opacity={shade} />;
    if (L.legs === "skirt") return (
      <g opacity={shade}>
        <path d={`M ${kx} ${ky} L ${l.f[0]} ${l.f[1]}`} fill="none" stroke={L.sock} strokeWidth={lw - 10} strokeLinecap="round" />
        <path d={`M ${l.hx} ${l.hy} L ${kx} ${ky}`} fill="none" stroke={L.bottom} strokeWidth={lw + 6} strokeLinecap="round" />
      </g>
    );
    const mx = lerp2(l.hx, kx, 0.55), my = lerp2(l.hy, ky, 0.55);
    return (
      <g opacity={shade}>
        <path d={`M ${mx} ${my} L ${kx} ${ky} L ${l.f[0]} ${l.f[1]}`} fill="none" stroke={SKIN} strokeWidth={lw - 8} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${lerp2(kx, l.f[0], 0.55)} ${lerp2(ky, l.f[1], 0.55)} L ${l.f[0]} ${l.f[1]}`} fill="none" stroke={L.sock} strokeWidth={lw - 6} strokeLinecap="round" />
        <path d={`M ${l.hx} ${l.hy} L ${mx} ${my}`} fill="none" stroke={L.bottom} strokeWidth={lw + 4} strokeLinecap="round" />
      </g>
    );
  };
  const armPart = (a: (typeof arms)[number], dark: boolean) => {
    const w = who === "anak" ? 34 : 38;
    const long = L.sleeve === "long";
    return (
      <g opacity={dark ? 0.82 : 1}>
        {long ? <path d={`M ${a.e[0]} ${a.e[1]} L ${a.h[0]} ${a.h[1]}`} stroke={L.top} strokeWidth={w} strokeLinecap="round" /> : <path d={`M ${a.e[0]} ${a.e[1]} L ${a.h[0]} ${a.h[1]}`} stroke={SKIN} strokeWidth={w - 8} strokeLinecap="round" />}
        <path d={`M ${a.sx} ${a.sy} L ${a.e[0]} ${a.e[1]}`} stroke={L.top} strokeWidth={w + 2} strokeLinecap="round" />
        {long && <circle cx={a.h[0] - Math.cos(a.fa) * 14} cy={a.h[1] - Math.sin(a.fa) * 14} r={w / 2 + 1} fill={who === "imam" ? "#F4F1EA" : L.topD} opacity={who === "imam" ? 0.95 : 0.6} />}
        <Hand x={a.h[0]} y={a.h[1]} rot={(a.fa * 180) / Math.PI - 90} flip={1} />
      </g>
    );
  };
  const far = legs[1], near = legs[0];
  const farArm = arms[1], nearArm = arms[0];
  const sideArms = (
    <g>
      {armPart(nearArm, false)}
      {item && <g transform={`translate(${nearArm.h[0]} ${nearArm.h[1]})`}>{item}</g>}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={130 * L.bs} ry={15} fill="#000" opacity={0.1} />
      <g transform={`scale(${L.bs})`}>
        {armPart(farArm, true)}
        {legPart(far, true)}{shoe(far.f, true)}
        {legPart(near, false)}{shoe(near.f, false)}
        <rect x={-17} y={SH - 52 + bob} width={34} height={62} rx={14} fill={SKIN_D} />
        <path d={`M -50 ${SH + 6 + bob} Q -52 ${SH - 22 + bob} -28 ${SH - 24 + bob} L 34 ${SH - 24 + bob} Q 56 ${SH - 20 + bob} 54 ${SH + 6 + bob} L 46 ${HIP + 8 + bob} Q 0 ${HIP + 24 + bob} -46 ${HIP + 8 + bob} Z`} fill={L.top} />
        {L.legs === "skirt" && <path d={`M -52 ${HIP - 10 + bob} Q 0 ${HIP - 22 + bob} 52 ${HIP - 10 + bob} L ${74 + Math.sin(ph) * 8} ${-100 + bob} Q 0 ${-82 + bob} ${-74 + Math.sin(ph) * 8} ${-100 + bob} Z`} fill={L.bottom} />}
        {who === "imam" && <g><path d={`M -6 ${SH - 26 + bob} L 24 ${SH - 26 + bob} L 18 ${SH - 8 + bob} L -2 ${SH - 8 + bob} Z`} fill="#fff" /><rect x={-48} y={HIP - 8 + bob} width={96} height={14} rx={5} fill="#15151B" /></g>}
        {who === "lansia" && <g><path d={`M 6 ${SH - 24 + bob} L 34 ${SH - 24 + bob} L 30 ${SH + 40 + bob} Z`} fill="#F2ECE4" /><circle cx={30} cy={SH + 56 + bob} r={8} fill={PAL.gold} /></g>}
        {!armsOver && sideArms}
      </g>
      <g transform={`translate(${8 * L.bs} ${-(-SH + 24 + 100 * L.hs) * L.bs + bob}) rotate(${tilt} 0 ${90 * L.hs}) scale(${L.hs})`}>
        <HeadSide who={who} mood={mood} open={open} blink={blink} look={look} />
      </g>
      {armsOver && <g transform={`scale(${L.bs})`}>{sideArms}</g>}
    </g>
  );
};

/* ---------- lembar rupa ---------- */
const CAST: { id: Who; nama: string; ciri: string; sc: number }[] = [
  { id: "anak", nama: "ANAK", ciri: "dua kuncir berpita koral, kaus kuning lengan pendek, celana pendek biru, kaus kaki putih, sepatu koral", sc: 0.8 },
  { id: "lansia", nama: "LANSIA", ciri: "rambut abu bersanggul, kacamata bulat, kerut halus, kardigan ungu, rok panjang, bros emas", sc: 0.74 },
  { id: "imam", nama: "IMAM", ciri: "rambut hitam rapi, kemeja hitam berkerah putih (tab collar), celana dan sepatu hitam", sc: 0.74 },
];
const MOODS: Mood[] = ["netral", "senang", "sedih", "kaget"];

export const SheetManusia: React.FC = () => (
  <div style={{ width: 1920, height: 1200, background: "linear-gradient(#FBF1DE,#EBDAB9)", position: "relative", fontFamily: body }}>
    <div style={{ position: "absolute", left: 60, top: 30, fontFamily: display, fontWeight: 900, fontSize: 60, color: PAL.ink }}>Lembar rupa • manusia penuh (usulan)</div>
    <div style={{ position: "absolute", left: 62, top: 108, fontWeight: 700, fontSize: 27, color: PAL.inkSoft }}>Anak, lansia, imam dengan kaki, sepatu, lengan, tangan berjari, badan, dan wajah karikatur lembut. Belum dikunci, menunggu persetujuan Romo.</div>
    {CAST.map((c, i) => (
      <div key={c.id} style={{ position: "absolute", left: 40 + i * 625, top: 165, width: 590, height: 1005, borderRadius: 40, background: "rgba(255,255,255,0.55)", boxShadow: "0 12px 30px rgba(80,55,20,.15)" }}>
        <div style={{ position: "absolute", left: 30, top: 16, fontFamily: display, fontWeight: 900, fontSize: 48, color: PAL.ink }}>{c.nama}</div>
        <svg width={590} height={1005} viewBox="0 0 590 1005" style={{ position: "absolute", left: 0, top: 0 }}>
          <Human who={c.id} x={120} y={640} scale={c.sc * 0.82} mood="senang" look={[0.5, 0.1]} />
          <HumanSide who={c.id} x={300} y={640} scale={c.sc * 0.82} walk={0.12} mood="senang" />
          <HumanSide who={c.id} x={480} y={640} scale={c.sc * 0.82} walk={0.62} mood="senang" />
          {MOODS.map((m, k) => (
            <g key={m} transform={`translate(${78 + k * 145} 790)`}>
              <g transform="scale(0.5)"><Head who={c.id} mood={m} look={[0.3, 0.1]} /></g>
              <text y={86} textAnchor="middle" fontFamily={body} fontWeight={800} fontSize={24} fill={PAL.inkSoft}>{m}</text>
            </g>
          ))}
        </svg>
        <div style={{ position: "absolute", left: 30, right: 30, top: 905, fontWeight: 700, fontSize: 24, lineHeight: 1.3, color: PAL.ink }}>{c.ciri}</div>
      </div>
    ))}
  </div>
);
