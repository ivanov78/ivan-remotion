import React from "react";
import { Figure, faceAt, mixFace, MOOD } from "./figure";
import { Anger, Bubble, Drop, Note, Petal, Ripple, Sparkle, Speech, Splat, Sweat } from "./props";
import { display, displayItalic } from "./fonts";
import { E, PAL, bounce, clamp, kf, lerp, mixC, rng, seg } from "./util";

/** ───── jadwal adegan cuci pakaian (ms) ───── */
const TX = 190, SX = 890, FY = 800; // posisi tokoh
const FLIGHT = 650;
const V1 = [28850, 29450, 30000, 30500];
const V2 = [43900, 44700, 45500, 46300, 47100];
const HIT_LOCAL: [number, number][] = [[42, -118], [-34, -208], [6, 120], [-62, -96], [30, 40]];
const FLICKS = [...V1.map((t, i) => ({ t, i, v: 1 })), ...V2.map((t, i) => ({ t, i, v: 2 }))];
export const HITS = FLICKS.map((f) => f.t + FLIGHT);

const camAt = (ms: number) => {
  const k = (keys: [number, number][]) => kf(ms, keys);
  const cx = k([[21200, 540], [23800, 540], [24800, 780], [27100, 780], [28000, 540], [29500, 450], [31000, 330], [32300, 205], [34300, 205], [35300, 400], [39300, 400], [43000, 300], [43600, 300], [44400, 540], [48600, 540], [50400, 270], [54300, 270], [54900, 235], [55900, 235]]);
  const cy = k([[21200, 900], [23800, 900], [24800, 820], [27100, 820], [28000, 890], [31000, 820], [32300, 645], [34300, 650], [35300, 830], [39300, 830], [43000, 760], [43600, 760], [44400, 900], [48600, 900], [50400, 720], [54300, 720], [54900, 655], [55900, 655]]);
  const z = k([[21200, 1.0], [23800, 1.04], [24800, 1.55], [27100, 1.58], [28000, 1.1], [29500, 1.2], [31000, 1.36], [32300, 2.7], [34300, 2.85], [35300, 1.2], [39300, 1.2], [43000, 1.42], [43600, 1.42], [44400, 1.05], [48600, 1.05], [50400, 1.75], [54300, 1.8], [54900, 2.3], [55900, 2.35]]);
  return { cx, cy, z };
};

const scrub = (ms: number, ph: number, amp = 1) => ({
  a: Math.sin(ms / 150 + ph) * amp,
  b: Math.sin(ms / 75 + ph) * amp,
});

export const SceneLaundry: React.FC<{ ms: number }> = ({ ms }) => {
  const R = rng(5);
  void R;
  const cam = camAt(ms);
  const warm = kf(ms, [[39600, 0], [42800, 1], [50000, 0.8], [55000, 0.5]]);
  const clear = E.io(seg(ms, 43600, 52000));
  const grace = E.io(seg(ms, 43700, 46500)) * (1 - E.io(seg(ms, 54500, 55800)) * 0.4);
  const water = mixC(PAL.mud, "#7FCBDA", clear);
  const waterDark = mixC(PAL.mudDark, "#4FA7BC", clear);

  /** ── gerak tangan ── */
  const sc = ms > 21800 ? 1 : 0.4;
  const stopT = ms >= 31800 && ms < 43800; // Teresia diam saat terganggu / berpikir
  const calmScrub = ms >= 43800 ? 0.7 : 1;
  const tS = scrub(ms, 0, stopT ? 0 : calmScrub * sc);
  const tHandR: [number, number] = [214 + tS.a * 30, 226 + tS.b * 4];
  const tHandL: [number, number] = [132 + tS.a * 26 + 6, 246 + tS.b * 4];
  // hentakan suster
  const s0 = scrub(ms, 1.5, 1);
  let sHandR: [number, number] = [222 + s0.a * 34, 228 + s0.b * 5];
  let sHandL: [number, number] = [140 + s0.a * 22, 248 + s0.b * 5];
  FLICKS.forEach((f) => {
    const w = kf(ms, [[f.t - 380, 0], [f.t - 70, 1], [f.t + 60, 1], [f.t + 360, 0]], E.io);
    const hit = E.in(seg(ms, f.t - 70, f.t));
    const wind: [number, number] = [150, 100];
    const strike: [number, number] = [238, 212];
    const fp: [number, number] = [lerp(wind[0], strike[0], hit), lerp(wind[1], strike[1], hit)];
    sHandR = [lerp(sHandR[0], fp[0], w), lerp(sHandR[1], fp[1], w)];
    sHandL = [lerp(sHandL[0], fp[0] - 40, w * 0.6), lerp(sHandL[1], fp[1] + 26, w * 0.6)];
  });
  const sisterStill = ms > 48500;
  if (sisterStill) { sHandR = [178, 262]; sHandL = [140, 262]; }
  // pelajaran: suster bergumam / bingung
  const sFace = faceAt(ms, [[21200, "calm"], [24500, "smug"], [31600, "surprised"], [32600, "smug"], [43600, "smug"], [45400, "surprised"], [47600, "worried"], [49600, "calm"], [51800, "happy"]]);

  /** ── wajah Teresia ── */
  const baseFace = faceAt(ms, [[21200, "calm"], [27800, "neutral"], [28900, "worried"], [31800, "annoyed"], [34200, "neutral"], [34700, "neutral"], [39800, "calm"], [43600, "calm"], [46000, "happy"], [49000, "happy"], [50800, "laugh"], [53200, "happy"], [54700, "smug"]], 450);
  let flinch = 0;
  HITS.forEach((h, i) => { if (i < 4) flinch = Math.max(flinch, ms >= h ? Math.exp(-(ms - h) / 230) : 0); });
  const tFace = mixFace(baseFace, MOOD.wince, clamp(flinch * 1.2));
  if (ms > 34700 && ms < 39700) { tFace.ly = -0.9; tFace.lx = Math.sin(ms / 800) * 0.6; }
  const tilt = (ms > 34700 && ms < 39700 ? Math.sin(ms / 900) * 3 : 0) - flinch * 7 + (ms > 50800 && ms < 53500 ? Math.sin(ms / 140) * 3 : 0);
  const kick = flinch * -14;

  /** ── noda persisten ── */
  const marks: React.ReactNode[] = [];
  V1.forEach((f, i) => {
    const th = f + FLIGHT;
    if (ms < th) return;
    const fade = 1 - E.io(seg(ms, 40000, 42600));
    if (fade <= 0) return;
    const [lx, ly] = HIT_LOCAL[i];
    marks.push(<Splat key={`m${i}`} x={lx} y={ly} r={i === 2 ? 52 : 38} seed={i + 4} p={seg(ms, th, th + 160)} opacity={fade * 0.95} drip={Math.min(60, (ms - th) * 0.018)} color={PAL.mud} />);
  });

  /** ── tetes terbang ── */
  const drops: React.ReactNode[] = [];
  FLICKS.forEach((f, fi) => {
    const t = (ms - f.t) / 1000;
    const F = FLIGHT / 1000;
    const [lx, ly] = HIT_LOCAL[f.i % HIT_LOCAL.length];
    const tx = TX + lx, ty = FY + ly;
    const x0 = SX - 238, y0 = FY + 190, g = 1900;
    const big = f.v === 1 ? 1.7 : 1;
    const parts = [{ r: 21 * big, dx: 0, dy: 0, lag: 0 }, { r: 12 * big, dx: -30, dy: -20, lag: 0.03 }, { r: 10 * big, dx: 24, dy: 26, lag: 0.05 }, { r: 9 * big, dx: -12, dy: 40, lag: 0.08 }, { r: 8 * big, dx: 40, dy: -30, lag: 0.1 }, { r: 7 * big, dx: -40, dy: 10, lag: 0.12 }];
    parts.forEach((pt, pi) => {
      const tt = t - pt.lag;
      if (tt < 0 || tt > F) return;
      const vx = (tx + pt.dx - x0) / F, vy = (ty + pt.dy - y0 - 0.5 * g * F * F) / F;
      const x = x0 + vx * tt, y = y0 + vy * tt + 0.5 * g * tt * tt;
      const col = f.v === 2 ? mixC(PAL.mud, PAL.gold, seg(tt, 0.1, F)) : PAL.mud;
      drops.push(<Drop key={`d${fi}-${pi}`} x={x} y={y} vx={vx} vy={vy + g * tt} r={pt.r} color={col} />);
    });
    if (f.v === 1 && t > 0 && t < 0.5) for (let k = 0; k < 10; k++) {
      const q = rng(fi * 29 + k)(), a = -Math.PI / 2 + (q - 0.5) * 2.2, v = 300 + q * 420;
      drops.push(<circle key={`cr${fi}-${k}`} cx={640 + Math.cos(a) * v * t} cy={1030 + Math.sin(a) * v * t + 1700 * t * t} r={6 + q * 9} fill={PAL.mudLight} opacity={1 - t / 0.5} />);
    }
    // semburan di tangan suster
    if (t > 0 && t < 0.35) for (let k = 0; k < 5; k++) {
      const q = rng(fi * 13 + k)(), a = -0.4 - q * 1.6;
      drops.push(<circle key={`sp${fi}-${k}`} cx={x0 + Math.cos(a) * 160 * t * (1 + q)} cy={y0 + Math.sin(a) * 160 * t + 900 * t * t} r={4 + 5 * q} fill={f.v === 2 ? PAL.goldSoft : PAL.mudLight} opacity={1 - t / 0.35} />);
    }
  });
  // dampak
  const impacts = HITS.map((h, i) => {
    const f = FLICKS[i];
    const [lx, ly] = HIT_LOCAL[f.i % HIT_LOCAL.length];
    const p = seg(ms, h, h + 700);
    if (p <= 0 || p >= 1) return null;
    const cx = TX + lx, cy = FY + ly;
    return (
      <g key={`i${i}`}>
        {f.v === 1 ? (
          <g><circle cx={cx} cy={cy} r={110 * E.out(seg(p, 0, 0.35))} fill={PAL.mud} opacity={0.55 * (1 - seg(p, 0.15, 0.6))} />{Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * 6.283 + i, d = (90 + (k % 3) * 45) * E.out(p); return <circle key={k} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d + 90 * p * p} r={(k % 2 ? 11 : 17) * (1 - p)} fill={k % 2 ? PAL.mudLight : PAL.mud} />; })}</g>
        ) : (
          <>
            <circle cx={cx} cy={cy} r={80 * E.out(p)} fill="none" stroke={PAL.gold} strokeWidth={6 * (1 - p)} opacity={1 - p} />
            {Array.from({ length: 5 }, (_, k) => { const a = (k / 5) * 6.283 + i; const d = 30 + 90 * E.out(p); return <Sparkle key={k} x={cx + Math.cos(a) * d} y={cy + Math.sin(a) * d - 30 * p} s={14 * (1 - p) + 4} rot={p * 90} color={k % 2 ? PAL.goldSoft : PAL.gold} />; })}
            {Array.from({ length: 3 }, (_, k) => <Petal key={k} x={cx + (k - 1) * 40} y={cy + 20 + p * 120} s={1.2} rot={p * 200 + k * 60} color={PAL.rose} opacity={1 - p} />)}
          </>
        )}
      </g>
    );
  });

  /** ── latar ── */
  const sheet = (x: number, w: number, k: number, col: string) => {
    const sw = Math.sin(ms / 700 + k) * 8;
    return (
      <g key={k}>
        <path d={`M ${x} 168 H ${x + w} V ${330 + k * 10} Q ${x + w * 0.75 + sw} ${350 + k * 10 + sw} ${x + w * 0.5} ${332 + k * 10} T ${x} ${340 + k * 10} Z`} fill={col} />
        <circle cx={x + 12} cy={170} r={7} fill="#B58A58" /><circle cx={x + w - 12} cy={170} r={7} fill="#B58A58" />
      </g>
    );
  };
  const kickV1 = Math.max(0, ...V1.map((t) => (ms >= t + FLIGHT ? Math.exp(-(ms - t - FLIGHT) / 170) : 0)));
  const light = 0.22 + warm * 0.38;
  const camT = `translate(540 960) rotate(${Math.sin(ms / 1300) * 0.25}) scale(${cam.z * (1 + 0.07 * kickV1)}) translate(${-cam.cx + Math.sin(ms / 900) * 5 + Math.sin(ms / 17) * 16 * kickV1} ${-cam.cy + Math.cos(ms / 1100) * 4 + Math.cos(ms / 21) * 14 * kickV1})`;

  /** ── kartu pilihan (layar) ── */
  const cardA = ms >= 34700 && ms < 40200;
  const cardB = ms >= 37300 && ms < 40200;
  const exit = E.in(seg(ms, 39800, 40300));
  const cardC = ms >= 40700 && ms < 43900;
  const card = (x: number, y: number, rot: number, s0: number, children: React.ReactNode, label: string, tintGray = 0) => {
    const b = bounce(ms - s0, 6, 14);
    return (
      <g transform={`translate(${x + exit * (x < 540 ? -700 : 700)} ${y}) rotate(${rot + exit * (x < 540 ? -12 : 12)}) scale(${Math.max(0.001, b)})`}>
        <rect x={-190} y={-140} width={380} height={290} rx={40} fill="#000" opacity={0.14} transform="translate(8 14)" />
        <rect x={-190} y={-140} width={380} height={290} rx={40} fill="#FBF4E3" stroke={tintGray ? "#B8AD98" : PAL.inkSoft} strokeWidth={6} strokeDasharray="18 12" />
        {children}
        <text y={118} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={46} fill={PAL.inkSoft}>{label}</text>
      </g>
    );
  };

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="brick" width={120} height={60} patternUnits="userSpaceOnUse">
          <rect width={120} height={60} fill="#E7D3AC" />
          <path d="M0 0H120M0 30H120M60 0V30M0 30V60M120 30V60" stroke="#D6BF92" strokeWidth={3} fill="none" />
        </pattern>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B99B6F" /><stop offset="1" stopColor="#8C7048" /></linearGradient>
        <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3C2" stopOpacity={0.95} /><stop offset="1" stopColor="#FFF3C2" stopOpacity={0} /></linearGradient>
        <radialGradient id="grace" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.95} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient>
      </defs>
      <g transform={camT}>
        {/* dinding & lantai */}
        <rect x={-1200} y={-900} width={3480} height={2200} fill="url(#brick)" />
        <rect x={-1200} y={1300} width={3480} height={1500} fill="url(#floor)" />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${540 + (i - 7) * 90} 1300 L ${540 + (i - 7) * 260} 1900`} stroke="#7C6140" strokeWidth={3} opacity={0.35} />)}
        {/* jendela lengkung */}
        <g>
          <path d="M 390 620 V 360 A 150 150 0 0 1 690 360 V 620 Z" fill="#9C6B3C" />
          <path d="M 410 610 V 362 A 130 130 0 0 1 670 362 V 610 Z" fill="#BFE3EE" />
          <path d="M 410 440 H 670 M 540 232 V 610" stroke="#9C6B3C" strokeWidth={9} />
          <rect x={540 - 6} y={150} width={12} height={60} fill="#C9A24A" /><rect x={540 - 28} y={168} width={56} height={12} fill="#C9A24A" />
        </g>
        <polygon points="410,610 670,610 900,1320 150,1320" fill="url(#shaft)" opacity={light} />
        {/* jemuran */}
        <path d="M -200 150 Q 540 230 1280 150" stroke="#8A6A44" strokeWidth={5} fill="none" />
        {[[-80, 150, "#fff"], [160, 160, "#F4EEE0"], [760, 160, "#F4EEE0"], [980, 150, "#fff"]].map(([x, w, c], i) => sheet(x as number, 140 + (i % 2) * 20, i, c as string))}
        {/* aura kasih */}
        {grace > 0 && <circle cx={TX} cy={FY - 130} r={280 + Math.sin(ms / 300) * 8} fill="url(#grace)" opacity={grace} />}
        {/* trog belakang */}
        <ellipse cx={540} cy={1022} rx={218} ry={48} fill="#6B4423" />
        <ellipse cx={540} cy={1026} rx={202} ry={38} fill={waterDark} />
        <ellipse cx={540} cy={1030} rx={198} ry={32} fill={water} />
        {/* kain & busa */}
        <g transform={`translate(${430 + tS.a * 16} ${1020})`}>
          <path d="M -70 6 Q -60 -26 -10 -18 Q 40 -36 70 0 Q 60 24 0 22 Q -50 26 -70 6 Z" fill="#F7F1E2" stroke="#E2D6BC" strokeWidth={3} />
          <path d="M -30 0 Q 0 -10 30 -2" stroke="#D8CBAC" strokeWidth={3} fill="none" />
        </g>
        {Array.from({ length: 12 }, (_, i) => { const q = rng(i + 90); return <Bubble key={i} x={390 + q() * 300 + Math.sin(ms / 600 + i) * 4} y={1020 + q() * 22 - 6} r={7 + q() * 9} opacity={0.75} />; })}
        <Ripple x={540} y={1030} p={((ms / 1700) % 1)} r={110} color="#fff" w={3} />
        {/* gelembung sukacita */}
        {ms > 49000 && ms < 55800 && Array.from({ length: 16 }, (_, i) => {
          const q = rng(i + 200); const p = ((ms - 49000) / 4200 + q()) % 1;
          return <Bubble key={i} x={150 + q() * 780 + Math.sin(ms / 500 + i) * 20} y={1000 - p * 800} r={14 + q() * 26} opacity={Math.sin(Math.PI * p) * 0.95} />;
        })}
        {/* tokoh */}
        <Figure kind="sister" x={SX} y={FY} flip face={sFace} ms={ms} handL={sHandL} handR={sHandR} tilt={Math.sin(ms / 500) * 2} />
        <Figure kind="teresia" x={TX + kick} y={FY} face={tFace} ms={ms} handL={tHandL} handR={tHandR} tilt={tilt}>
          {marks}
        </Figure>
        {/* sweatdrop & efek di suster */}
        {ms > 45400 && ms < 49800 && <Sweat x={SX - 90} y={FY - 270 + Math.min(30, (ms - 45400) / 80)} s={1.4} opacity={1 - seg(ms, 49000, 49800)} />}
        {ms > 21800 && ms < 31500 && [0, 1].map((i) => { const p = ((ms / 1800 + i * 0.5) % 1); return <Note key={i} x={SX - 40 + Math.sin(p * 6) * 30} y={FY - 330 - p * 140} s={1.1} rot={-10 + i * 20} opacity={Math.sin(Math.PI * p) * 0.85} color="#5C7691" />; })}
        {ms > 51500 && ms < 55800 && [0, 1, 2].map((i) => { const p = ((ms / 1500 + i / 3) % 1); return <Note key={i} x={SX - 60 + Math.sin(p * 6 + i) * 30} y={FY - 330 - p * 150} s={1.1} rot={i * 12 - 10} opacity={Math.sin(Math.PI * p) * 0.9} color="#E8704F" />; })}
        {/* trog depan */}
        <path d="M 326 1034 H 754 L 742 1262 Q 540 1290 338 1262 Z" fill="#9C6B3C" />
        <path d="M 326 1034 H 754 L 752 1062 H 328 Z" fill="#B9824A" />
        {[1100, 1196].map((y) => <path key={y} d={`M 331 ${y} H 749 V ${y + 20} H 331 Z`} fill="#4B4036" opacity={0.85} />)}
        {[400, 470, 540, 610, 680].map((x) => <path key={x} d={`M ${x} 1062 V 1270`} stroke="#7E532B" strokeWidth={4} opacity={0.7} />)}
        {/* semua tetes di depan */}
        {drops}
        {impacts}
        {/* dampak: amarah kecil, helaan */}
        {ms > 32100 && ms < 34600 && <Anger x={TX + 120} y={FY - 270} s={1.05 + 0.1 * Math.sin(ms / 80)} rot={Math.sin(ms / 100) * 8} />}
        {ms > 32500 && ms < 34400 && <Sweat x={TX - 112} y={FY - 230} s={1.3} />}
      </g>
      {V1.map((t, i) => {
        const h = t + FLIGHT, p = seg(ms, h, h + 1100);
        if (p <= 0 || p >= 1) return null;
        const pos: [number, number, number][] = [[250, 520, 120], [820, 760, 150], [380, 1060, 135], [700, 380, 170]];
        return <g key={`ln${i}`} opacity={1 - E.in(p)}><Splat x={pos[i][0]} y={pos[i][1]} r={pos[i][2]} seed={i + 40} p={seg(ms, h, h + 140)} color={PAL.mud} drip={p * 160} /></g>;
      })}
      {/* sorot fokus suster */}
      {ms > 24200 && ms < 28100 && (
        <g opacity={Math.min(E.out(seg(ms, 24300, 24900)), 1 - E.in(seg(ms, 27500, 28000)))}>
          <circle cx={540} cy={960} r={390 + Math.sin(ms / 160) * 8} fill="none" stroke={PAL.gold} strokeWidth={10} strokeDasharray="30 22" transform={`rotate(${ms / 20} 540 960)`} />
        </g>
      )}
      {/* kartu pilihan */}
      {cardA && card(300, 400, -4, 34700, (
        <g>
          <Speech x={0} y={-20} w={250} h={130} tail={[40, 40]} fill="#fff"><text y={34} textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={96} fill={PAL.coral}>Hei!</text></Speech>
        </g>
      ), "menegur", exit)}
      {cardB && card(780, 400, 4, 37300, (
        <g>
          <rect x={-120} y={-70} width={90} height={60} rx={10} fill="#9C6B3C" />
          <path d="M -20 -40 C 40 -110 100 -110 130 -50" stroke={PAL.inkSoft} strokeWidth={10} strokeDasharray="4 18" strokeLinecap="round" fill="none" />
          <path d="M 116 -76 L 136 -42 L 100 -44 Z" fill={PAL.inkSoft} />
          <rect x={60} y={-20} width={90} height={60} rx={10} fill="#C9B9A0" />
        </g>
      ), "pindah", exit)}
      {cardC && (
        <g transform={`translate(540 410) scale(${Math.max(0.001, bounce(ms - 40700, 6, 13))})`}>
          <rect x={-300} y={-120} width={600} height={250} rx={50} fill="#FFF1C2" stroke={PAL.gold} strokeWidth={10} />
          <text y={12} textAnchor="middle" fontFamily={displayItalic} fontWeight={800} fontSize={70} fill={PAL.brownDark}>sesuatu yang</text>
          <text y={92} textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={80} fill={PAL.coral}>berbeda</text>
          {Array.from({ length: 6 }, (_, i) => <Sparkle key={i} x={-270 + i * 108} y={i % 2 ? -125 : 135} s={18 + 8 * Math.sin(ms / 120 + i)} rot={ms / 6} />)}
        </g>
      )}
      {/* cahaya hangat menyapu saat memilih */}
      <rect width={1080} height={1920} fill="#FFE7A6" opacity={0.18 * warm} />
    </svg>
  );
};
