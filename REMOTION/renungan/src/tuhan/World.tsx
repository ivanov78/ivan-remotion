import React from "react";
import { CHIPS, GROUND, PHONE_GROUND, RIPPLES, SOSOK_S, SOSOK_X, dawnAt, phoneI, reveal, sosokFlame, tableAt, voiceAt } from "./data";
import { Flame, mixC, wob } from "../lilin-pelita/parts";
import { Stickman } from "../stickman/Stickman";
import { PS, SEDIH, handWorld, pelitaAt, phoneAt, sosokFace, sosokPose } from "./pelita";
import { E, clamp, kf, rng, seg } from "../percikan/util";

/* ---------------- kamera ---------------- */
const SHOTS: [number, number, number, number][] = [
  [0, 3.0, 500, 1060], [3300, 1.05, 690, 1030], [4500, 1.05, 690, 1030], [5000, 1.5, 560, 1050], [8500, 1.6, 540, 1045], [11800, 1.75, 520, 1020], [12800, 1.2, 690, 1050],
  [15600, 1.25, 700, 1050], [16100, 1.5, 900, 1110], [18600, 1.55, 930, 1100], [19200, 1.5, 560, 1040], [24000, 1.55, 560, 1035], [24350, 1.7, 560, 1020], [25400, 1.55, 580, 1035],
  [26500, 1.4, 800, 1060], [28500, 1.8, 990, 1105], [31600, 1.7, 990, 1105], [32500, 1.3, 760, 1060], [35800, 1.4, 800, 1060], [36100, 1.75, 1000, 1110], [38000, 1.55, 900, 1090],
  [42700, 1.5, 900, 1090], [42900, 2.0, 1000, 1115], [43600, 1.3, 700, 1050], [45000, 1.3, 700, 1050], [46900, 1.35, 600, 1050], [47150, 1.65, 560, 1040], [48600, 1.5, 560, 1040],
  [50100, 1.45, 900, 1090], [52500, 1.55, 980, 1100], [53900, 1.45, 980, 1100], [55200, 1.0, 690, 1040], [62700, 1.1, 640, 1060], [63500, 1.4, 600, 1160], [64600, 1.35, 640, 1150],
  [65980, 1.2, 700, 1080], [68400, 1.45, 860, 1060], [70000, 1.9, 865, 1040], [71000, 1.95, 865, 1030], [72200, 1.9, 865, 1030], [73000, 1.4, 865, 1060], [75000, 0.95, 800, 1040],
  [78500, 0.85, 760, 1000], [90000, 0.85, 760, 1000],
];
const kick = (ms: number, t: number, d = 260) => (ms > t ? Math.exp(-(ms - t) / d) : 0);
const camAt = (ms: number) => {
  const s = kf(ms, SHOTS.map((a) => [a[0], a[1]] as [number, number]));
  const cx = kf(ms, SHOTS.map((a) => [a[0], a[2]] as [number, number]));
  const cy = kf(ms, SHOTS.map((a) => [a[0], a[3]] as [number, number]));
  const k = kick(ms, 4650) * 0.8 + kick(ms, 47100) + kick(ms, 36100) * 0.5 + kick(ms, 42900) * 0.8 + kick(ms, 63750, 200) * 0.6 + kick(ms, 71650, 300) * 0.7;
  return { s: s * (1 + 0.014 * k), cx: cx + Math.sin(ms * 0.0004) * 5 + Math.sin(ms * 0.12) * 6 * k, cy: cy + Math.cos(ms * 0.0003) * 4 + Math.cos(ms * 0.14) * 6 * k };
};

/* ---------------- bahan dunia ---------------- */
const STARS = (() => { const R = rng(9); return Array.from({ length: 70 }, () => ({ x: -900 + R() * 3600, y: 120 + R() * 900, r: 1 + R() * 2.2, ph: R() * 6 })); })();
const MOTES = (() => { const R = rng(21); return Array.from({ length: 50 }, () => ({ x: -200 + R() * 2300, y: 600 + R() * 900, r: 1.2 + R() * 2.4, sp: 0.01 + R() * 0.03, ph: R() * 6 })); })();
const sosokHead = (ms: number): [number, number] => {
  const p = sosokPose(ms);
  const tl = ((p.tilt ?? 0) + (p.lean ?? 0) * 0.5) * (Math.PI / 180);
  const hy = -222 * SOSOK_S + (GROUND - 186 * SOSOK_S);
  return [SOSOK_X - ((p.lean ?? 0) * 0.9 + 72 * Math.sin(tl)) * SOSOK_S, hy - 72 * Math.cos(tl) * SOSOK_S + 8];
};
const pelitaHead = (ms: number): [number, number] => { const p = pelitaAt(ms); return [p.x + 6, p.y - 294 * PS]; };

type Burst = { t0: number; at: [number, number]; col: string; n: number; spd: number; g: number; life: number; seed: number; up?: number };
const BURSTS: Burst[] = [
  { t0: 13000, at: [388, 905], col: "#FFB02E", n: 4, spd: 90, g: 700, life: 1100, seed: 1 },
  { t0: 37700, at: [980, 962], col: "#FFB02E", n: 6, spd: 130, g: 600, life: 1200, seed: 2 },
  { t0: 43500, at: [980, 972], col: "#FF7A1A", n: 7, spd: 150, g: 600, life: 1300, seed: 3 },
  { t0: 53900, at: [SOSOK_X, 1140], col: "#FFD98A", n: 12, spd: 380, g: 300, life: 1500, seed: 4 },
  { t0: 63850, at: [PHONE_GROUND[0], PHONE_GROUND[1] - 10], col: "#7EC0FF", n: 18, spd: 520, g: 1500, life: 900, seed: 5, up: 1 },
  { t0: 71650, at: [SOSOK_X, 965], col: "#FFD27E", n: 28, spd: 640, g: 900, life: 1500, seed: 6 },
];

/* ---------------- potongan kecil ---------------- */
const Phone: React.FC<{ ms: number }> = ({ ms }) => {
  const p = phoneAt(ms);
  const I = phoneI(ms);
  const w = 56, h = 100;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot - p.flat * 90}) scale(${1 - p.flat * 0.0} 1)`}>
      <rect x={-w / 2 - 5} y={-h / 2 - 5} width={w + 10} height={h + 10} rx={14} fill="#0B0E1E" stroke="#8FB5FF" strokeWidth={2.5} opacity={0.95} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={9} fill={mixC("#17224A", "#7EC0FF", clamp(I * 0.7))} />
      <rect x={-w / 2 + 5} y={-h / 2 + 8} width={w * 0.5} height={7} rx={3} fill="#EAF4FF" opacity={0.55 * clamp(I)} />
      <rect x={-w / 2 + 5} y={-h / 2 + 20} width={w * 0.32} height={6} rx={3} fill="#EAF4FF" opacity={0.35 * clamp(I)} />
      <circle cx={0} cy={h / 2 - 12} r={5} fill="#EAF4FF" opacity={0.4 * clamp(I)} />
    </g>
  );
};

const Chip: React.FC<{ ms: number; c: (typeof CHIPS)[number] }> = ({ ms, c }) => {
  const t = ms - c.t0;
  if (t < 0 || t > 1500) return null;
  const [px, py] = (() => { const p = phoneAt(c.t0); return [p.x, p.y]; })();
  const pop = E.out(seg(t, 0, 300));
  const go = E.in(seg(t, 780, 1000));
  const sc = pop * (1 + 0.16 * Math.sin(Math.PI * seg(t, 0, 300))) * (1 - go);
  const x = px + c.dx * pop, y = py + c.dy * pop - t * 0.02;
  const ring = seg(t, 900, 1500);
  return (
    <g>
      {sc > 0.01 && (
        <g transform={`translate(${x} ${y}) rotate(${c.rot * pop}) scale(${sc})`}>
          <rect x={-78} y={-30} width={156} height={60} rx={18} fill="#1A2650" stroke="#7EC0FF" strokeWidth={3} />
          <circle cx={-48} cy={0} r={15} fill="#5AA8FF" />
          <rect x={-22} y={-14} width={82} height={9} rx={4.5} fill="#B9CFF2" opacity={0.75} />
          <rect x={-22} y={4} width={54} height={8} rx={4} fill="#B9CFF2" opacity={0.45} />
        </g>
      )}
      {ring > 0 && ring < 1 && <circle cx={x} cy={y} r={30 + ring * 120} fill="none" stroke="#7EC0FF" strokeWidth={3 * (1 - ring)} opacity={1 - ring} />}
    </g>
  );
};

const Ripples: React.FC<{ ms: number }> = ({ ms }) => (
  <g style={{ mixBlendMode: "screen" }} fill="none">
    {RIPPLES.map((r, i) => {
      const t = ms - r.t0;
      if (t < 0 || t > r.dur) return null;
      const p = t / r.dur;
      const pe = E.out(p);
      let pos: [number, number];
      let flat = false;
      if (r.at === "phone") { const ph = phoneAt(r.t0); pos = [ph.x, ph.y]; }
      else if (r.at === "pocket") { const pl = pelitaAt(r.t0); pos = [pl.x + 24, pl.y + 10]; }
      else if (r.at === "sosok") pos = [SOSOK_X, GROUND - 186 * SOSOK_S - 120 * SOSOK_S];
      else if (r.at === "mid") { pos = [868, GROUND - 6]; flat = true; }
      else { pos = [PHONE_GROUND[0], GROUND - 4]; flat = true; }
      const col = r.col === "blue" ? "#6FB6FF" : "#FFD27E";
      const rr = r.r * pe;
      const op = Math.pow(1 - p, 1.4) * (r.ghost ? 0.35 : 1);
      const dash = r.ghost ? "14 18" : undefined;
      return (
        <g key={i} transform={`translate(${pos[0]} ${pos[1]})`} opacity={op}>
          {flat ? (
            <>
              <ellipse rx={rr} ry={rr * 0.16} stroke={col} strokeWidth={5 * (1 - p) + 1.5} />
              <ellipse rx={rr * 0.72} ry={rr * 0.115} stroke={col} strokeWidth={3 * (1 - p) + 1} opacity={0.6} />
            </>
          ) : (
            <>
              <circle r={rr} stroke={col} strokeWidth={7 * (1 - p) + 2} strokeDasharray={dash} />
              <circle r={rr * 0.76} stroke={col} strokeWidth={3.5 * (1 - p) + 1} opacity={0.55} strokeDasharray={dash} />
            </>
          )}
        </g>
      );
    })}
  </g>
);

const Particles: React.FC<{ ms: number }> = ({ ms }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {BURSTS.map((b, bi) => {
      const t = ms - b.t0;
      if (t < 0 || t > b.life) return null;
      const R = rng(b.seed * 17);
      const s = t / 1000;
      return (
        <g key={bi}>
          {Array.from({ length: b.n }, (_, i) => {
            const a = (b.up ? -Math.PI / 2 + (R() - 0.5) * 2.3 : R() * Math.PI * 2);
            const v = b.spd * (0.45 + R() * 0.7);
            const x = b.at[0] + Math.cos(a) * v * s;
            const y = b.at[1] + Math.sin(a) * v * s + 0.5 * b.g * s * s - (b.up ? 0 : 60 * s);
            const k = 1 - t / b.life;
            const r = (3 + R() * 5) * (0.35 + 0.65 * k);
            return <circle key={i} cx={x} cy={y} r={r} fill={b.col} opacity={Math.min(1, k * 1.8)} />;
          })}
        </g>
      );
    })}
  </g>
);

/** percikan api terbang dari Pelita ke jambul orang lain */
const Flight: React.FC<{ ms: number }> = ({ ms }) => {
  if (ms < 71000 || ms > 71700) return null;
  const a = pelitaHead(71000), b = sosokHead(71650);
  const at = (t: number): [number, number] => { const u = E.io(clamp(t)); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * 150]; };
  const t = seg(ms, 71000, 71650);
  const trail = [0, 0.05, 0.1, 0.15, 0.2, 0.26, 0.33].map((d) => at(t - d));
  return (
    <g style={{ mixBlendMode: "screen" }}>
      {trail.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={20 - i * 2.4} fill="#FFC25C" opacity={0.85 - i * 0.11} />)}
      <circle cx={at(t)[0]} cy={at(t)[1]} r={11} fill="#FFFFFF" />
    </g>
  );
};

const Table: React.FC<{ ms: number }> = ({ ms }) => {
  const { draw, fade } = tableAt(ms);
  if (draw <= 0 || fade <= 0) return null;
  const L = 700;
  return (
    <g opacity={fade} fill="none" stroke="#6E7AB8" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - draw)}>
      <path d="M 520 1330 L 840 1330" strokeWidth={12} />
      <path d="M 548 1337 L 548 1500 M 812 1337 L 812 1500" />
      {/* dua cangkir */}
      <path d="M 592 1284 L 598 1324 L 636 1324 L 642 1284 Z M 642 1296 Q 662 1298 658 1312 Q 654 1322 638 1318" />
      <path d="M 742 1284 L 748 1324 L 786 1324 L 792 1284 Z M 742 1296 Q 722 1298 726 1312 Q 730 1322 746 1318" />
    </g>
  );
};

/* ---------------- dunia ---------------- */
export const World: React.FC<{ ms: number; frame: number }> = ({ ms }) => {
  const cam = camAt(ms);
  const pel = pelitaAt(ms);
  const sp = sosokPose(ms);
  const S = sosokFlame(ms);
  const rv = reveal(ms);
  const dawn = dawnAt(ms);
  const I = phoneI(ms);
  const v = voiceAt(ms);
  const ph = phoneAt(ms);
  const sh = sosokHead(ms);
  const sy = GROUND - 186 * SOSOK_S;
  const flameSize = (0.85 * S) * (1 + 0.12 * v);
  const pelFlame = pel.face.flame;
  const ph0 = pelitaHead(ms);
  const dark = 0.9 - 0.32 * dawn;
  const sosokFaceNow = { ...sosokFace(ms), flame: clamp(0.3 + S * 1.0, 0.3, 1.6) };
  const sosokSil = { ...SEDIH, flame: 0.8 };
  const lights: { x: number; y: number; r: number; k: number }[] = [
    { x: ph.x, y: ph.y, r: 230 + 360 * clamp(I, 0, 1.5), k: 1 },
    { x: sh[0], y: sh[1] - 40, r: 160 + 640 * S, k: 0.98 },
    { x: ph0[0], y: ph0[1] + 40, r: 200 + 120 * pelFlame, k: 0.55 },
    { x: 868, y: 1300, r: 900 * dawn, k: 0.8 * dawn },
  ];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="fl-out" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FF6A12" /><stop offset="0.5" stopColor="#FFA526" /><stop offset="1" stopColor="#FFD873" /></linearGradient>
        <linearGradient id="fl-in" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE9A0" /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
        <radialGradient id="hole"><stop offset="0" stopColor="#000" stopOpacity={1} /><stop offset="0.5" stopColor="#000" stopOpacity={0.55} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        <radialGradient id="bluew"><stop offset="0" stopColor="#6FB6FF" stopOpacity={0.4} /><stop offset="1" stopColor="#3E6FD8" stopOpacity={0} /></radialGradient>
        <radialGradient id="warmw"><stop offset="0" stopColor="#FFC570" stopOpacity={0.6} /><stop offset="1" stopColor="#FF8A30" stopOpacity={0} /></radialGradient>
        <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060818" /><stop offset="1" stopColor="#0E1330" /></linearGradient>
        <linearGradient id="dawng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF8A3D" stopOpacity={0} /><stop offset="1" stopColor="#FFB05A" stopOpacity={0.75} /></linearGradient>
        <linearGradient id="groundg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1030" /><stop offset="1" stopColor="#04050E" /></linearGradient>
        <filter id="sil" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.1  0 0 0 0 0.22  0 0 0 1 0" /></filter>
        <radialGradient id="vg" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.8} /></radialGradient>
        <mask id="lm" maskUnits="userSpaceOnUse" x={-2000} y={-800} width={6500} height={3600}>
          <rect x={-2000} y={-800} width={6500} height={3600} fill="#fff" />
          {lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill="url(#hole)" opacity={l.k} />)}
        </mask>
      </defs>
      <g transform={`translate(540 960) scale(${cam.s}) translate(${-cam.cx} ${-cam.cy})`}>
        {/* langit dan tanah */}
        <rect x={-2000} y={-800} width={6500} height={2310} fill="url(#skyg)" />
        <rect x={-2000} y={900} width={6500} height={610} fill="url(#dawng)" opacity={dawn} />
        <rect x={-2000} y={GROUND} width={6500} height={900} fill="url(#groundg)" />
        <line x1={-2000} y1={GROUND} x2={4500} y2={GROUND} stroke="#3B4580" strokeWidth={5} />
        <circle cx={sh[0]} cy={sh[1] + 60} r={200 + 760 * S} fill="url(#warmw)" opacity={0.5 + 0.5 * clamp(S)} />
        <Table ms={ms} />
        {/* orang lain: siluet lalu berwarna */}
        <g filter="url(#sil)" opacity={1 - rv}>
          <Stickman x={SOSOK_X} y={sy} s={SOSOK_S} flip ms={ms} pose={sp} face={sosokSil} uid="sos" turn={0.55} />
        </g>
        {rv > 0.01 && (
          <g opacity={rv}>
            <Stickman x={SOSOK_X} y={sy} s={SOSOK_S} flip ms={ms} pose={sp} face={sosokFaceNow} uid="soc" turn={0.55} />
          </g>
        )}
        <Stickman x={pel.x} y={pel.y} s={PS} ms={ms} pose={pel.pose} face={{ ...pel.face, flame: pel.face.flame * (1 + 0.1 * v) }} uid="pel" wind={0.15} />
        {/* gelap, dilubangi cahaya */}
        <rect x={-2000} y={-800} width={6500} height={3600} fill="#02030A" opacity={dark} mask="url(#lm)" />
        {/* debu terang di dekat cahaya */}
        {MOTES.map((m, i) => (
          <circle key={i} cx={m.x + Math.sin(ms * 0.0003 + m.ph) * 30} cy={m.y - ((ms * m.sp) % 900) + 450} r={m.r} fill="#CFE0FF" opacity={0.28} />
        ))}
        {/* api orang lain */}
        <g opacity={1 - rv}>
          <Flame x={sh[0] - 8} y={sh[1] - 26} size={flameSize} lean={-0.12} ms={ms} seed={4} amp={1} />
        </g>
        <Phone ms={ms} />
        {/* cahaya aditif */}
        <g style={{ mixBlendMode: "screen" }}>
          <circle cx={ph.x} cy={ph.y} r={220 + 420 * clamp(I, 0, 1.4)} fill="url(#bluew)" opacity={clamp(0.15 + 0.5 * I, 0, 1) * (1 - 0.7 * rv)} />
          <circle cx={ph0[0]} cy={ph0[1] + 30} r={150 + 150 * pelFlame} fill="url(#warmw)" opacity={0.28 * pelFlame} />
          <ellipse cx={868} cy={1500} rx={1200} ry={260} fill="url(#warmw)" opacity={dawn * 0.5} />
        </g>
        {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#C9D8FF" opacity={(0.25 + 0.3 * Math.sin(ms * 0.002 + s.ph)) * (1 - 0.8 * dawn)} />)}
        <Ripples ms={ms} />
        {CHIPS.map((c, i) => <Chip key={i} ms={ms} c={c} />)}
        <Particles ms={ms} />
        <Flight ms={ms} />
      </g>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#vg)" />
    </svg>
  );
};
void handWorld; void wob;
