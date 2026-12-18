import React from "react";
import { clamp, lerp } from "../percikan/util";

/* ===== PELITA — stickman orisinal. Ciri tetap:
   kepala pasir hangat bergaris tinta indigo, JAMBUL API di ubun-ubun (api bereaksi pada emosi),
   selendang teal yang ikut bergerak, sendi bulat (sarung tangan), sepatu koral. ===== */
export const C = {
  ink: "#1E2142", skin: "#F8DDB8", skinSh: "#EAC298", blush: "#F29A86",
  scarf: "#1FA59B", scarfD: "#147A74", shoe: "#E8704F", shoeD: "#B84F32",
  f1: "#FF7A1A", f2: "#FFB02E", f3: "#FFE9A6", mouth: "#6E2233", tongue: "#E8697D", sweat: "#8FD0EE",
};

export type Face = { open: number; size: number; pup: number; happy: number; browY: number; browA: number; browAsym: number; mW: number; mOpen: number; smile: number; blush: number; sweat: number; lx: number; ly: number; flame: number; jitter: number };
const base: Face = { open: 1, size: 1, pup: 0.8, happy: 0, browY: -50, browA: 0, browAsym: 0, mW: 18, mOpen: 0, smile: 0.5, blush: 0.25, sweat: 0, lx: 0, ly: 0, flame: 1, jitter: 0 };
const F = (o: Partial<Face>): Face => ({ ...base, ...o });
export const FACES = {
  netral: F({}),
  takut: F({ size: 1.22, pup: 0.5, browY: -58, browA: -14, mW: 20, mOpen: 12, smile: -0.5, sweat: 1, blush: 0.05, flame: 0.4, jitter: 1 }),
  kaget: F({ size: 1.32, pup: 0.34, browY: -66, browA: -6, mW: 15, mOpen: 36, smile: 0, blush: 0.05, flame: 1.35, jitter: 0.3 }),
  lega: F({ open: 0.5, pup: 0.9, browY: -48, browA: -8, mW: 24, mOpen: 0, smile: 0.9, blush: 0.6, flame: 0.9 }),
  ragu: F({ pup: 0.7, browY: -52, browAsym: 11, browA: 6, mW: 16, mOpen: 0, smile: -0.15, lx: 9, ly: -3, flame: 0.7, blush: 0.1 }),
  berani: F({ size: 0.95, pup: 0.95, browY: -50, browA: 12, mW: 26, mOpen: 6, smile: 0.7, blush: 0.2, flame: 1.55 }),
  syukur: F({ open: 0, happy: 1, browY: -54, browA: -6, mW: 30, mOpen: 20, smile: 1.1, blush: 1, flame: 1.2 }),
  bingung: F({ pup: 0.6, browY: -56, browAsym: 16, browA: -4, mW: 14, mOpen: 0, smile: -0.35, lx: 7, ly: -9, flame: 0.85, blush: 0.15 }),
};
export type FaceName = keyof typeof FACES;
export const mixFace = (a: Face, b: Face, t: number): Face => {
  const o = {} as Face;
  (Object.keys(a) as (keyof Face)[]).forEach((k) => { o[k] = lerp(a[k], b[k], clamp(t)); });
  return o;
};

/* sudut anggota badan: 0 = ke bawah, + = ke depan/luar, 180 = lurus ke atas */
export type Pose = { mode: "front" | "side"; armL: [number, number]; armR: [number, number]; legL: [number, number]; legR: [number, number]; lean?: number; tilt?: number; bob?: number; squash?: number; holdFlame?: boolean; front?: boolean; drop?: number; flameK?: number };
export const POSE = {
  berdiri: { mode: "front", armL: [12, 6], armR: [12, 6], legL: [5, 0], legR: [5, 0] } as Pose,
  takut: { mode: "front", armL: [75, 125], armR: [75, 125], legL: [14, 30], legR: [14, 30], lean: -4, squash: 0.94, front: true } as Pose,
  kaget: { mode: "front", armL: [112, 22], armR: [112, 22], legL: [10, 8], legR: [10, 8], lean: -6, squash: 1.04 } as Pose,
  berani: { mode: "front", armL: [20, 10], armR: [110, 65], legL: [14, 0], legR: [14, 0], lean: 3, tilt: -3, squash: 1.03 } as Pose,
  berbagi: { mode: "side", armL: [8, 6], armR: [98, 28], legL: [10, 6], legR: [-8, 6], lean: 5, holdFlame: true } as Pose,
  ragu: { mode: "front", armL: [12, 6], armR: [60, 118], legL: [6, 0], legR: [6, 0], tilt: 7 } as Pose,
  syukur: { mode: "front", armL: [30, -130], armR: [30, -130], front: true, legL: [5, 0], legR: [5, 0], tilt: -3 } as Pose,
};
export const walkPose = (ms: number, speed = 1.7): Pose => {
  const ph = (ms / 1000) * Math.PI * 2 * speed;
  const kn = (p: number) => Math.max(0, Math.cos(p)) * 50;
  return { mode: "side", armL: [-Math.sin(ph) * 32, 22], armR: [Math.sin(ph) * 32, 22], legL: [Math.sin(ph) * 30, kn(ph)], legR: [-Math.sin(ph) * 30, kn(ph + Math.PI)], lean: 6, bob: Math.abs(Math.sin(ph)) * 7 };
};
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const m2 = (p: [number, number], q: [number, number]): [number, number] => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  return { mode: t < 0.5 ? a.mode : b.mode, armL: m2(a.armL, b.armL), armR: m2(a.armR, b.armR), legL: m2(a.legL, b.legL), legR: m2(a.legR, b.legR), lean: lerp(a.lean ?? 0, b.lean ?? 0, t), tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, t), bob: lerp(a.bob ?? 0, b.bob ?? 0, t), squash: lerp(a.squash ?? 1, b.squash ?? 1, t), holdFlame: t < 0.5 ? a.holdFlame : b.holdFlame, front: t < 0.5 ? a.front : b.front, drop: lerp(a.drop ?? 0, b.drop ?? 0, t), flameK: lerp(a.flameK ?? 1, b.flameK ?? 1, t) };
};

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number, len: number, sx: number): [number, number] => [Math.sin(rad(a)) * len * sx, Math.cos(rad(a)) * len];
const wob = (ms: number, seed: number, a: number) => (Math.sin(ms * 0.013 + seed) * 0.5 + Math.sin(ms * 0.031 + seed * 2.3) * 0.3 + Math.sin(ms * 0.071 + seed * 5.1) * 0.2) * a;


/* ===== balutan songke: dasar gelap, motif belah ketupat, zigzag, pita emas-merah, rumbai ===== */
const SG = { base: "#2B2147", gold: "#F0B73E", red: "#C9443B", cream: "#F6ECD6", plum: "#46306B" };
const Songke: React.FC<{ uid: string; lean: number; side: boolean }> = ({ uid, lean, side }) => {
  const body = "M -40 -143 L 40 -143 Q 45 -100 39 -40 Q 36 -14 53 46 Q 0 58 -53 46 Q -36 -14 -39 -40 Q -45 -100 -40 -143 Z";
  const xs = (step: number, from = -78, to = 78) => { const a: number[] = []; for (let x = from; x <= to; x += step) a.push(x); return a; };
  const dia = (cx: number, cy: number, w: number, h: number, f: string, st?: string) => <path key={`${cx}-${cy}`} d={`M ${cx} ${cy - h} L ${cx + w} ${cy} L ${cx} ${cy + h} L ${cx - w} ${cy} Z`} fill={f} stroke={st} strokeWidth={st ? 1.6 : 0} />;
  const zig = (cy: number, amp: number, step: number) => "M -80 " + cy + " " + xs(step).map((x, i) => `L ${x} ${cy + (i % 2 ? amp : -amp)}`).join(" ");
  return (
    <g transform={`skewX(${(Math.atan((-lean * 0.8) / 140) * 180) / Math.PI}) scale(${side ? 0.78 : 1} 1)`}>
      <clipPath id={`${uid}-sg`}><path d={body} /></clipPath>
      <path d={body} fill="none" stroke="#F3EADB" strokeWidth={13} strokeLinejoin="round" />
      <path d={body} fill={SG.base} />
      <g clipPath={`url(#${uid}-sg)`}>
        <rect x={-70} y={-143} width={140} height={13} fill={SG.gold} />
        <rect x={-70} y={-128} width={140} height={3} fill={SG.cream} />
        {xs(26, -66, 66).map((x) => dia(x, -102, 13, 17, SG.red, SG.gold))}
        {xs(26, -66, 66).map((x) => dia(x, -102, 4.5, 6, SG.cream))}
        {xs(13, -72, 72).map((x) => <circle key={x} cx={x} cy={-76} r={2.4} fill={SG.cream} />)}
        <path d={zig(-62, 6, 13)} fill="none" stroke={SG.gold} strokeWidth={3.2} strokeLinejoin="round" />
        <rect x={-70} y={-50} width={140} height={4} fill={SG.cream} />
        <rect x={-70} y={-43} width={140} height={14} fill={SG.red} />
        <path d={zig(-36, 3.5, 9)} fill="none" stroke={SG.gold} strokeWidth={2.4} />
        {xs(34, -85, 85).map((x) => dia(x, -4, 17, 24, SG.plum, SG.gold))}
        {xs(34, -85, 85).map((x) => dia(x, -4, 7, 10, SG.red))}
        {xs(17, -76, 76).map((x) => dia(x + 17, 28, 6, 8, SG.cream))}
        <rect x={-70} y={34} width={140} height={4} fill={SG.cream} />
        <rect x={-70} y={39} width={140} height={14} fill={SG.gold} />
        <path d={zig(46, 3, 9)} fill="none" stroke={SG.red} strokeWidth={2.4} />
      </g>
      {xs(8, -47, 47).map((x, i) => <path key={x} d={`M ${x * (1 + 0.003)} 52 L ${x * 1.01} ${64 + (i % 3) * 3}`} stroke={i % 2 ? SG.gold : SG.cream} strokeWidth={3} strokeLinecap="round" />)}
      <path d={body} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

const FlameShape: React.FC<{ w: number; h: number; tx: number; id: string; opacity?: number }> = ({ w, h, tx, id, opacity = 1 }) => {
  const d = `M ${-w} 0 C ${-w * 1.15} ${-h * 0.45} ${tx - w * 0.3} ${-h * 0.72} ${tx} ${-h} C ${tx + w * 0.3} ${-h * 0.72} ${w * 1.15} ${-h * 0.45} ${w} 0 C ${w * 0.6} ${h * 0.1} ${-w * 0.6} ${h * 0.1} ${-w} 0 Z`;
  const iw = w * 0.5, ih = h * 0.58;
  const di = `M ${-iw} 0 C ${-iw * 1.1} ${-ih * 0.5} ${tx * 0.4 - iw * 0.2} ${-ih * 0.8} ${tx * 0.4} ${-ih} C ${tx * 0.4 + iw * 0.2} ${-ih * 0.8} ${iw * 1.1} ${-ih * 0.5} ${iw} 0 C ${iw * 0.6} ${h * 0.06} ${-iw * 0.6} ${h * 0.06} ${-iw} 0 Z`;
  return (
    <g opacity={opacity}>
      <path d={d} fill={`url(#${id}-f1)`} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={di} fill={C.f3} />
    </g>
  );
};

export const Stickman: React.FC<{ x: number; y: number; s?: number; flip?: boolean; ms: number; pose: Pose; face: Face; uid: string; turn?: number; wind?: number }> = ({ x, y, s = 1, flip, ms, pose, face, uid, turn, wind = 0 }) => {
  const side = pose.mode === "side";
  const sx = flip ? -1 : 1;
  const tn = turn ?? (side ? 0.55 : 0);
  const sq = pose.squash ?? 1, bob = pose.bob ?? 0;
  const jit = face.jitter * Math.sin(ms * 0.085) * 3.2;
  // sendi
  const shO = side ? 0 : 37, hipO = side ? 0 : 20;
  const sh = (k: number) => [k * shO, -136] as [number, number];
  const hp = (k: number) => [k * hipO, 0] as [number, number];
  const arm = (a: [number, number], k: number) => { const s0 = sh(k); const o = side ? 1 : k; const e = dir(a[0], 84, o); const el: [number, number] = [s0[0] + e[0], s0[1] + e[1]]; const w = dir(a[0] + a[1], 80, o); return [s0, el, [el[0] + w[0], el[1] + w[1]]] as [number, number][]; };
  const leg = (a: [number, number], k: number) => { const h0 = hp(k); const o = side ? 1 : k; const t = dir(a[0], 92, o); const kn: [number, number] = [h0[0] + t[0], h0[1] + t[1]]; const sh2 = dir(a[0] - a[1], 90, o); return [h0, kn, [kn[0] + sh2[0], kn[1] + sh2[1]]] as [number, number][]; };
  const aL = arm(pose.armL, -1), aR = arm(pose.armR, 1), lL = leg(pose.legL, -1), lR = leg(pose.legR, 1);
  const pl = (p: [number, number][]) => p.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
  const lean = pose.lean ?? 0;
  const headTilt = (pose.tilt ?? 0) + lean * 0.5 + Math.sin(ms * 0.0017 + 1) * 1.2;
  // kepala
  const hy = -136 - 92;
  const fx = tn * 30; // geser fitur wajah (tampak 3/4)
  const blinkT = ms % 3300;
  const blink = blinkT > 3160 ? 1 - Math.sin(((blinkT - 3160) / 140) * Math.PI) * 0.95 : 1;
  const eyeY = -6, eyeX = 33;
  const eye = (k: number) => {
    const ex = k * eyeX + fx * (k === -Math.sign(tn || 1) * -1 ? 1 : 1) + (k * tn > 0 ? -k * 0 : 0);
    const rx = 21 * face.size * (1 - 0.14 * Math.max(0, k * tn)), ry = 28 * face.size;
    const open = clamp(face.open * blink, 0, 1.2);
    const lookX = clamp(face.lx + tn * 4, -10, 12), lookY = face.ly;
    if (face.happy > 0.5) return <path key={k} d={`M ${ex - rx} ${eyeY + 8} Q ${ex} ${eyeY - 26} ${ex + rx} ${eyeY + 8}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
    if (open < 0.1) return <path key={k} d={`M ${ex - rx} ${eyeY} Q ${ex} ${eyeY + 8} ${ex + rx} ${eyeY}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
    const lid = (1 - Math.min(1, open)) * 2 * ry;
    return (
      <g key={k}>
        <clipPath id={`${uid}-ec${k}`}><ellipse cx={ex} cy={eyeY} rx={rx} ry={ry} /></clipPath>
        <ellipse cx={ex} cy={eyeY} rx={rx} ry={ry} fill="#fff" />
        <g clipPath={`url(#${uid}-ec${k})`}>
          <circle cx={ex + lookX} cy={eyeY + 3 + lookY} r={12 * face.pup + 4} fill={C.ink} />
          <circle cx={ex + lookX + 4} cy={eyeY + lookY - 3} r={3.6} fill="#fff" />
          <rect x={ex - rx - 2} y={eyeY - ry - 2} width={rx * 2 + 4} height={lid + 2} fill={C.skin} />
        </g>
        <ellipse cx={ex} cy={eyeY} rx={rx} ry={ry} fill="none" stroke={C.ink} strokeWidth={5.5} />
        {lid > 4 && <line x1={ex - rx} y1={eyeY - ry + lid} x2={ex + rx} y2={eyeY - ry + lid} stroke={C.ink} strokeWidth={5.5} strokeLinecap="round" />}
      </g>
    );
  };
  const brow = (k: number) => {
    const ex = k * eyeX + fx;
    const dl = Math.tan(rad(face.browA)) * 24;
    const asym = (k < 0 ? -face.browAsym : face.browAsym * 0.2);
    const by = face.browY + asym - (face.size - 1) * 14;
    return <line key={k} x1={ex - k * 26} y1={by - dl} x2={ex + k * -(-26)} y2={by + dl} stroke="none" />;
  };
  void brow;
  const browLine = (k: number) => {
    const ex = k * eyeX + fx;
    const dl = Math.tan(rad(face.browA)) * 24;
    const asym = k < 0 ? -face.browAsym : face.browAsym * 0.15;
    const by = face.browY + asym - (face.size - 1) * 16;
    // sisi dalam (dekat tengah) = x - k*24; sisi luar = x + k*24
    return <path key={k} d={`M ${ex + k * 24} ${by - dl} Q ${ex} ${by - 6} ${ex - k * 24} ${by + dl}`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />;
  };
  const my = 50, mw = face.mW, sm = face.smile * 14, mo = face.mOpen;
  const wv = face.jitter ? Math.sin(ms * 0.07) * 2.5 : 0;
  const mx = fx * 0.8;
  const mouth = mo > 3
    ? <g><path d={`M ${mx - mw} ${my - sm} Q ${mx} ${my + sm * 2 - 6} ${mx + mw} ${my - sm} Q ${mx} ${my + sm * 2 + mo * 1.6 + wv} ${mx - mw} ${my - sm} Z`} fill={C.mouth} stroke={C.ink} strokeWidth={5.5} strokeLinejoin="round" /><ellipse cx={mx} cy={my + sm * 1.2 + mo * 0.62} rx={mw * 0.5} ry={Math.max(2, mo * 0.2)} fill={C.tongue} /></g>
    : <path d={`M ${mx - mw} ${my - sm} Q ${mx} ${my + sm * 2 + wv} ${mx + mw} ${my - sm}`} fill="none" stroke={C.ink} strokeWidth={6.5} strokeLinecap="round" />;
  // jambul api
  const fl = face.flame;
  const ftx = wob(ms, 2, 14 * fl) + lean * 2 + (face.jitter ? Math.sin(ms * 0.11) * 7 : 0);
  const fh = 78 * fl + 10, fw = 26 + 8 * Math.min(1.3, fl);
  const ftx2 = wob(ms + 500, 5, 10 * fl) - lean;
  // selendang
  const wave = (p: number) => Math.sin(ms * 0.0062 + p) * 11;
  const wd = wind * 70 + 18;
  const frontArms = (
    <g>
      {(side ? [aR] : [aL, aR]).map((p, i) => (
          <g key={`a${i}`}>
            <path d={pl(p)} fill="none" stroke="#F3EADB" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
            <path d={pl(p)} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={p[2][0]} cy={p[2][1]} r={18} fill={C.skin} stroke={C.ink} strokeWidth={5} />
            {pose.holdFlame && i === (side ? 0 : 1) && (
              <g transform={`translate(${p[2][0] + 4} ${p[2][1] - 14}) scale(${pose.flameK ?? 1})`}><FlameShape w={13} h={44 + wob(ms, 9, 6)} tx={wob(ms, 3, 5)} id={uid} /></g>
            )}
          </g>
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>
      <defs>
        <linearGradient id={`${uid}-f1`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={C.f1} /><stop offset="0.55" stopColor={C.f2} /><stop offset="1" stopColor={C.f3} /></linearGradient>
      </defs>
      <ellipse cx={0} cy={186} rx={118} ry={14} fill="#000" opacity={0.22} />
      <g transform={`translate(${jit} ${-bob + (pose.drop ?? 0)}) rotate(${lean * 0.6} 0 0) scale(1 ${sq})`} >
        {/* kaki */}
        {[[lL, -1], [lR, 1]].map(([L, k]) => {
          const p = L as [number, number][]; const e = p[2];
          return (
            <g key={k as number}>
              <path d={pl(p)} fill="none" stroke="#F3EADB" strokeWidth={23} strokeLinecap="round" strokeLinejoin="round" />
              <path d={pl(p)} fill="none" stroke={C.ink} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M ${e[0] - 10} ${e[1] - 4} Q ${e[0] - 12} ${e[1] + 20} ${e[0] + 6} ${e[1] + 20} L ${e[0] + (side ? 36 : (k as number) * 26)} ${e[1] + 20} Q ${e[0] + (side ? 48 : (k as number) * 34)} ${e[1] + 20} ${e[0] + (side ? 42 : (k as number) * 30)} ${e[1] + 6} Q ${e[0] + 20} ${e[1] - 6} ${e[0] + 10} ${e[1] - 4} Z`} fill={C.shoe} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
              <path d={`M ${e[0] - 8} ${e[1] + 20} L ${e[0] + (side ? 42 : (k as number) * 30)} ${e[1] + 20}`} stroke={C.shoeD} strokeWidth={5} strokeLinecap="round" />
            </g>
          );
        })}
        {/* lengan belakang (sisi) */}
        {(side ? [aL] : []).map((p, i) => <g key={`b${i}`}><path d={pl(p)} fill="none" stroke="#F3EADB" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /><path d={pl(p)} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /><circle cx={p[2][0]} cy={p[2][1]} r={18} fill={C.skin} stroke={C.ink} strokeWidth={5} /></g>)}
        {/* badan */}
        <Songke uid={uid} lean={lean} side={side} />
        {!pose.front && frontArms}
        {/* selendang: ekor di belakang kepala */}
        <g transform={`translate(${lean * 0.8} -142)`}>
          <path d={`M -6 4 Q ${-wd * 0.6} ${22 + wave(0)} ${-wd} ${46 + wave(1) * 1.4}`} fill="none" stroke={C.scarfD} strokeWidth={20} strokeLinecap="round" />
          <path d={`M 4 4 Q ${-wd * 0.45} ${44 + wave(2)} ${-wd * 0.8} ${86 + wave(3) * 1.4}`} fill="none" stroke={C.scarf} strokeWidth={20} strokeLinecap="round" />
          <path d={`M -34 -2 Q 0 24 34 -2`} fill="none" stroke={C.scarf} strokeWidth={24} strokeLinecap="round" />
          <circle cx={8} cy={12} r={14} fill={C.scarfD} />
        </g>
        {/* kepala */}
        <g transform={`translate(${lean * 0.9} ${hy + 6}) rotate(${headTilt})`}>
          <g transform={`translate(0 ${-72}) rotate(${-lean * 0.4})`}>
            <g transform={`translate(${ftx2 * 0.2} 6)`}><FlameShape w={fw} h={fh} tx={ftx} id={uid} /></g>
          </g>
          <ellipse cx={0} cy={0} rx={92} ry={84} fill={C.skin} stroke={C.ink} strokeWidth={7} />
          <path d="M -74 44 Q 0 96 74 44" fill="none" stroke={C.skinSh} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
          <ellipse cx={-60 + fx} cy={34} rx={19} ry={11} fill={C.blush} opacity={face.blush} />
          <ellipse cx={60 + fx} cy={34} rx={19} ry={11} fill={C.blush} opacity={face.blush} />
          {eye(-1)}{eye(1)}{browLine(-1)}{browLine(1)}
          {mouth}
          {face.sweat > 0.1 && (
            <g transform={`translate(${82 + Math.sin(ms * 0.004) * 2} ${-28 + ((ms * 0.03) % 24)})`} opacity={face.sweat}>
              <path d="M 0 -20 Q 12 2 0 10 Q -12 2 0 -20 Z" fill={C.sweat} stroke={C.ink} strokeWidth={4} />
            </g>
          )}
        </g>
        {pose.front && frontArms}
      </g>
    </g>
  );
};
