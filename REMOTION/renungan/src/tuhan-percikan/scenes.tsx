import React from "react";
import { Figure, faceAt, MoodName } from "../percikan/figure";
import { Anger, Beam, Cloud, Heart, Paper, Ripple, Sparkle, Sweat } from "../percikan/props";
import { display, displayItalic } from "../percikan/fonts";
import { E, PAL, bounce, clamp, kf, lerp, mixC, rng, seg } from "../percikan/util";

const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);
const BLUE = "#4E9BEA", BLUE2 = "#9AD0FF";

/** ponsel kartun, tergambar di titik (0,0) */
const Phone: React.FC<{ on: number; w?: number; h?: number }> = ({ on, w = 70, h = 124 }) => (
  <g>
    <rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} rx={18} fill="#262B45" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={mixC("#2B3350", BLUE2, clamp(on))} />
    <rect x={-w / 2 + 8} y={-h / 2 + 14} width={w * 0.55} height={9} rx={4} fill="#fff" opacity={0.7 * on} />
    <rect x={-w / 2 + 8} y={-h / 2 + 30} width={w * 0.36} height={8} rx={4} fill="#fff" opacity={0.45 * on} />
    <circle cx={0} cy={h / 2 - 16} r={6} fill="#fff" opacity={0.45 * on} />
  </g>
);

const Chip: React.FC<{ ms: number; t0: number; x0: number; y0: number; x1: number; y1: number; kind: "heart" | "bell" | "chat"; rot: number; exit: number }> = ({ ms, t0, x0, y0, x1, y1, kind, rot, exit }) => {
  if (ms < t0 || ms > exit + 700) return null;
  const b = bounce(ms - t0, 6, 15);
  const pos = E.out(seg(ms, t0, t0 + 380));
  const go = E.in(seg(ms, exit, exit + 280));
  const x = lerp(x0, x1, pos), y = lerp(y0, y1, pos) + Math.sin(ms / 420 + t0) * 8;
  const ring = seg(ms, exit + 200, exit + 700);
  const col = kind === "heart" ? PAL.coral : kind === "bell" ? PAL.gold : BLUE;
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${rot * pos}) scale(${Math.max(0.001, b * (1 - go))})`}>
        <rect x={-100} y={-44} width={200} height={88} rx={28} fill="#000" opacity={0.14} transform="translate(6 10)" />
        <rect x={-100} y={-44} width={200} height={88} rx={28} fill="#fff" stroke={PAL.ink} strokeWidth={6} />
        <circle cx={-56} cy={0} r={27} fill={col} />
        {kind === "heart" ? <Heart x={-56} y={2} s={0.5} color="#fff" /> : kind === "bell" ? <path d="M -56 -14 Q -72 -10 -72 8 L -76 14 L -36 14 L -40 8 Q -40 -10 -56 -14 Z" fill="#fff" /> : <path d="M -72 -12 h32 v18 h-20 l-8 8 v-8 h-4 z" fill="#fff" />}
        <rect x={-20} y={-16} width={96} height={12} rx={6} fill={PAL.inkSoft} opacity={0.7} />
        <rect x={-20} y={6} width={62} height={11} rx={5.5} fill={PAL.inkSoft} opacity={0.35} />
      </g>
      <Ripple x={x1} y={y1} p={ring} r={120} color={BLUE} squash={1} w={7} />
    </g>
  );
};

/* ───────── 1 • JUDUL ───────── */
export const SceneJudul: React.FC<{ ms: number }> = ({ ms }) => {
  const out = E.in(seg(ms, 3900, 4400));
  const words: { t: string; s: number; x: number; y: number; size: number; font: string; fill: string; it?: boolean }[] = [
    { t: "Tuhan", s: 350, x: 540, y: 430, size: 170, font: display, fill: PAL.goldSoft },
    { t: "datang", s: 1220, x: 540, y: 610, size: 170, font: display, fill: "#F6EEDC" },
    { t: "tanpa", s: 1680, x: 540, y: 780, size: 130, font: displayItalic, fill: "#F6EEDC", it: true },
    { t: "notifikasi", s: 2440, x: 540, y: 950, size: 150, font: display, fill: BLUE2 },
  ];
  return (
    <SVG>
      <defs>
        <linearGradient id="j-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10192B" /><stop offset="1" stopColor="#233252" /></linearGradient>
        <radialGradient id="j-glow"><stop offset="0" stopColor={BLUE2} stopOpacity={0.55} /><stop offset="1" stopColor={BLUE} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#j-bg)" />
      {Array.from({ length: 26 }, (_, i) => { const q = rng(i * 3 + 1); const x = q() * 1080, y = q() * 900; return <circle key={i} cx={x} cy={y + Math.sin(ms / 900 + i) * 6} r={1.5 + q() * 2.5} fill="#F6EEDC" opacity={0.15 + 0.25 * Math.abs(Math.sin(ms / 700 + i))} />; })}
      <g transform={`translate(0 ${out * 180})`} opacity={1 - out}>
        <circle cx={540} cy={1330} r={420} fill="url(#j-glow)" opacity={0.7 + 0.2 * Math.sin(ms / 500)} />
        <Ripple x={540} y={1330} p={seg(ms, 300, 1900)} r={460} color={BLUE2} squash={0.5} w={9} />
        <Ripple x={540} y={1330} p={seg(ms, 1500, 3400)} r={620} color={BLUE2} squash={0.5} w={9} />
        <g transform={`translate(540 1330) rotate(-12) scale(2.1)`}><Phone on={0.9} /></g>
        {words.map((w, i) => {
          const b = bounce(ms - w.s, 6, 15);
          if (ms < w.s) return null;
          const sc = Math.max(0.001, b);
          return (
            <g key={i} transform={`translate(${w.x} ${w.y + (1 - clamp(b, 0, 1)) * -60}) scale(${sc})`}>
              <text textAnchor="middle" y={8} x={6} fontFamily={w.font} fontWeight={900} fontSize={w.size} fill="#000" opacity={0.25}>{w.t}</text>
              <text textAnchor="middle" fontFamily={w.font} fontWeight={900} fontSize={w.size} fill={w.fill}>{w.t}</text>
            </g>
          );
        })}
      </g>
    </SVG>
  );
};

/* ───────── 2 • LAYAR ───────── */
export const SceneLayar: React.FC<{ ms: number }> = ({ ms }) => {
  const base = faceAt(ms, [[4400, "smug"], [4650, "surprised"], [5500, "smug"], [8780, "worried"], [10250, "smug"], [11900, "worried"], [12900, "wince"]] as [number, MoodName][], 220);
  const look = Math.sin(ms / 260) * (ms > 8780 && ms < 10250 ? 0.9 : 0.05);
  const face = { ...base, lx: 0.8 + look, ly: 0.55 };
  const on = ms < 8780 ? 1 : ms < 10250 ? 0.08 : ms < 12000 ? 1 : 0.9;
  const buzz = ms > 4650 && ms < 5200 ? Math.sin(ms / 14) * 6 * (1 - seg(ms, 4650, 5200)) : 0;
  const jolt = ms > 4650 ? Math.exp(-(ms - 4650) / 260) : 0;
  const tapJ = (ms > 10250 ? Math.exp(-(ms - 10250) / 160) : 0) + (ms > 12000 ? Math.exp(-(ms - 12000) / 160) : 0);
  const P: [number, number] = [650, 1010];
  const sig = bounce(ms - 8900, 6, 13);
  return (
    <SVG>
      <Paper color="#FBF1DE" color2="#E6EAF0" />
      <rect width={1080} height={1920} fill="#7EC0FF" opacity={0.12 + 0.12 * on} />
      <circle cx={P[0]} cy={P[1]} r={520} fill={BLUE2} opacity={0.25 * on} />
      <Figure elbow="out" kind="kita" x={420} y={1090} scale={1.15} face={face} ms={ms} handL={[-150, 300]} handR={[200, -70]} hem={330} tilt={5 - jolt * 8 + tapJ * 3} bob={1.2 + jolt * 3}>
        <g transform={`translate(${200 + buzz} -70) rotate(-10)`}><Phone on={on} w={74} h={130} /></g>
      </Figure>
      {ms > 8780 && ms < 10250 && (
        <g>
          <Sweat x={560} y={850} s={1.3} opacity={clamp(sig)} />
          <g transform={`translate(${P[0] + 120} ${P[1] - 220}) scale(${Math.max(0.001, sig)})`}>
            <text textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={190} fill={PAL.inkSoft} opacity={0.65} transform={`rotate(${Math.sin(ms / 160) * 6})`}>?</text>
          </g>
          <Ripple x={P[0]} y={P[1]} p={seg(ms, 8780, 10200)} r={320} color={BLUE} squash={1} w={6} />
        </g>
      )}
      <Chip ms={ms} t0={4650} x0={P[0]} y0={P[1]} x1={330} y1={600} kind="heart" rot={-8} exit={6300} />
      <Chip ms={ms} t0={4790} x0={P[0]} y0={P[1]} x1={780} y1={560} kind="bell" rot={6} exit={6500} />
      <Chip ms={ms} t0={4930} x0={P[0]} y0={P[1]} x1={900} y1={820} kind="chat" rot={9} exit={6700} />
      {ms > 4650 && ms < 5300 && <Ripple x={P[0]} y={P[1]} p={seg(ms, 4650, 5300)} r={380} color={BLUE} squash={1} w={9} />}
      {ms > 12950 && ms < 13600 && <g><Anger x={300} y={790} s={0.9} rot={-10} /></g>}
    </SVG>
  );
};

/* ───────── 3 • MEJA (sampai akhir) ───────── */
const SHOTS: [number, number, number, number][] = [
  [13000, 1.0, 540, 1000], [15800, 1.0, 540, 1000], [16200, 1.5, 740, 900], [18800, 1.5, 740, 900], [19300, 1.6, 340, 930], [24000, 1.6, 340, 930], [24400, 1.9, 380, 930], [25400, 1.6, 340, 930],
  [26500, 1.5, 700, 900], [28500, 1.8, 740, 900], [31600, 1.7, 740, 900], [32500, 1.0, 540, 1000], [35800, 1.1, 560, 990], [36100, 1.7, 740, 900], [38000, 1.2, 640, 950], [42700, 1.2, 640, 950],
  [42900, 1.8, 740, 900], [43600, 1.15, 540, 1000], [45000, 1.15, 540, 1000], [46900, 1.3, 400, 950], [47150, 1.7, 380, 940], [48600, 1.5, 380, 940], [50100, 1.5, 720, 900], [53900, 1.5, 740, 900],
  [55200, 1.0, 540, 1000], [62700, 1.1, 540, 1000], [63500, 1.5, 460, 1200], [65000, 1.4, 540, 1050], [66000, 1.2, 540, 990], [68400, 1.5, 540, 950], [70000, 1.9, 540, 930], [72200, 1.9, 540, 930],
  [73000, 1.3, 540, 980], [75000, 1.0, 540, 1000], [90000, 1.0, 540, 1000],
];
const kick = (ms: number, t: number, d = 240) => (ms > t ? Math.exp(-(ms - t) / d) : 0);
const KX = 340, OX = 740, FY = 1000, FS = 0.62;

const Stamp: React.FC<{ ms: number; t0: number; t1: number; txt: string; x: number; y: number; rot: number; col: string }> = ({ ms, t0, t1, txt, x, y, rot, col }) => {
  if (ms < t0 || ms > t1) return null;
  const b = bounce(ms - t0, 6, 15);
  const sh = ms - t0 < 600 ? Math.sin(ms / 28) * 4 * (1 - (ms - t0) / 600) : 0;
  const out = 1 - seg(ms, t1 - 300, t1);
  return (
    <g transform={`translate(${x + sh} ${y}) rotate(${rot}) scale(${Math.max(0.001, b) * out})`}>
      <text textAnchor="middle" y={8} x={6} fontFamily={display} fontWeight={900} fontSize={104} fill="#000" opacity={0.18} stroke="#000" strokeWidth={18} strokeLinejoin="round">{txt}</text>
      <text textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={104} fill={col} stroke="#fff" strokeWidth={20} strokeLinejoin="round" paintOrder="stroke">{txt}</text>
    </g>
  );
};

const RainBubble: React.FC<{ ms: number; x: number; y: number; s: number; drops: number }> = ({ ms, x, y, s, drops }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.001, s)})`}>
    <circle cx={-90} cy={150} r={12} fill="#fff" stroke={PAL.ink} strokeWidth={5} />
    <circle cx={-60} cy={110} r={20} fill="#fff" stroke={PAL.ink} strokeWidth={5} />
    <circle r={120} fill="#fff" stroke={PAL.ink} strokeWidth={7} />
    <g transform="translate(0 -22)"><Cloud x={0} y={0} s={0.55} color="#9FB2CF" /></g>
    {Array.from({ length: drops }, (_, i) => {
      const p = ((ms / 900 + i * 0.37) % 1);
      return <path key={i} d="M 0 -10 Q 8 4 0 10 Q -8 4 0 -10 Z" fill={BLUE} transform={`translate(${-34 + i * 34} ${20 + p * 64})`} opacity={1 - p} />;
    })}
  </g>
);

export const SceneMeja: React.FC<{ ms: number }> = ({ ms }) => {
  const s = kf(ms, SHOTS.map((a) => [a[0], a[1]] as [number, number]));
  const cx = kf(ms, SHOTS.map((a) => [a[0], a[2]] as [number, number]));
  const cy = kf(ms, SHOTS.map((a) => [a[0], a[3]] as [number, number]));
  const k = kick(ms, 36100) * 0.5 + kick(ms, 42900) * 0.8 + kick(ms, 47150) + kick(ms, 63750, 200) * 0.6;
  const cam = `translate(540 960) scale(${s * (1 + 0.012 * k)}) translate(${-cx + Math.sin(ms * 0.12) * 5 * k} ${-cy + Math.cos(ms * 0.14) * 5 * k})`;
  const warm = kf(ms, [[0, 0], [54800, 0], [57500, 1]]);
  const dim = kf(ms, [[0, 0], [35900, 0], [36300, 0.18], [42700, 0.18], [43000, 0.32], [43500, 0.7], [44900, 0.7], [45300, 0.34], [46900, 0.34], [47000, 0.15], [52000, 0.15], [54800, 0]]);
  const reveal = kf(ms, [[0, 0], [70400, 0], [71900, 1]]);

  const kitaF = faceAt(ms, [[13000, "neutral"], [16150, "calm"], [19300, "neutral"], [24360, "surprised"], [25400, "worried"], [36000, "wince"], [38400, "worried"], [42840, "wince"], [44000, "worried"], [47100, "surprised"], [48540, "neutral"], [52430, "worried"], [54000, "calm"], [58200, "calm"], [70060, "worried"], [71700, "happy"]] as [number, MoodName][], 260);
  const glance = E.out(seg(ms, 24300, 24700)) * (1 - E.io(seg(ms, 25000, 25600)));
  const onPhone = ms < 55130 || (ms > 56000 && ms < 63500);
  const kita = { ...kitaF, lx: lerp(onPhone ? 0.6 : 1, 1, glance), ly: ms < 55130 ? lerp(0.7, -0.1, glance) : ms < 63500 ? 0.3 : 0 };
  const orangF = faceAt(ms, [[13000, "sad"], [53900, "worried"], [70400, "surprised"], [71900, "happy"], [73500, "laugh"]] as [number, MoodName][], 360);
  const orang = { ...orangF, lx: -0.7, ly: ms < 70000 ? 0.5 : 0 };
  const nod = ms > 19300 && ms < 21200 ? Math.sin(((ms - 19300) / 950) * Math.PI * 2) * 5 : 0;
  const wait = Math.max(E.io(seg(ms, 35900, 36300)) * (1 - E.io(seg(ms, 37000, 37500))), E.io(seg(ms, 42700, 43000)) * (1 - E.io(seg(ms, 43800, 44300))));
  const pocket = kick(ms, 47100, 220);
  const lean = ms > 65400 ? E.io(seg(ms, 65400, 68400)) * 6 : 0;
  const kitaTilt = nod - pocket * 9 + lean + (ms < 19300 ? 3 : 0);
  const hrY = kf(ms, [[0, -70], [55130, -70], [56500, 120], [63400, 120], [63900, 340], [90000, 340]]);
  const hrX = kf(ms, [[0, 190], [55130, 190], [56500, 160], [90000, 150]]);
  const phoneOn = ms < 43400 ? 0.9 : ms < 45000 ? 0.55 : 0.9;
  const buzz = ms > 47100 && ms < 47700 ? Math.sin(ms / 14) * 5 * (1 - seg(ms, 47100, 47700)) : 0;
  const held = ms < 63500;
  // ponsel di meja
  const tPh = E.in(seg(ms, 63500, 63850));
  const heldW: [number, number] = [KX + hrX * FS, FY + hrY * FS - 6];
  const phone: [number, number] = [lerp(heldW[0], 520, tPh), lerp(heldW[1], 1272, tPh)];
  const pingOn = ms > 76500 ? Math.exp(-(ms - 76500) / 500) : 0;
  const bub = kf(ms, [[0, 0], [16150, 0], [16600, 1], [19000, 1], [19500, 0.7], [30170, 0.7], [30900, 1.15], [35900, 1.15], [36300, 0.8], [42800, 0.8], [43200, 0.5], [44800, 0.5], [45200, 0], [90000, 0]]);
  const bubBounce = ms > 16150 && ms < 17000 ? bounce(ms - 16150, 6, 14) / Math.max(0.001, 1) : 1;
  const tableBase = PAL.brown;
  const bgCol = mixC("#FBF1DE", "#FFE3A8", warm);
  const steam = (x: number, ph: number) => <path d={`M ${x} 1270 q ${10 * Math.sin(ms / 400 + ph)} -22 0 -44 q ${-10 * Math.sin(ms / 380 + ph)} -22 0 -44`} stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.55 * (1 - 0.6 * dim)} />;
  return (
    <SVG>
      <Paper color={bgCol} color2={mixC("#EBDAB9", "#F5C98A", warm)} />
      <g transform={cam}>
        <rect x={-1500} y={1330} width={4200} height={900} fill={mixC("#E3D2AE", "#E8B880", warm)} />
        <rect x={-1500} y={1326} width={4200} height={8} fill="#C9B88F" opacity={0.7} />
        {warm > 0.01 && <g opacity={warm}><Beam x={540} w={520} bottom={1330} opacity={0.5} /></g>}
        {/* kita (kiri) dan orang itu (kanan) di balik meja */}
        <Figure elbow="out" kind="kita" x={KX} y={FY} scale={FS} face={kita} ms={ms} handL={[-125 - 65 * wait, 360 - 450 * wait]} handR={[hrX, hrY]} tilt={kitaTilt} bob={1.3 + pocket * 3}>
          {held && <g transform={`translate(${hrX + buzz} ${hrY - 6}) rotate(-8)`}><Phone on={phoneOn} w={78} h={136} /></g>}
        </Figure>
        <Figure elbow="out" kind="orang" x={OX} y={FY} scale={FS} flip face={orang} ms={ms} handL={[-125, 360]} handR={[125, 360]} tilt={ms < 70000 ? 8 + kick(ms, 36100, 500) * 4 + kick(ms, 42900, 500) * 5 : lerp(8, -2, reveal)} bob={1.2} />
        {/* meja */}
        <rect x={150} y={1290} width={780} height={30} rx={10} fill="#000" opacity={0.15} transform="translate(0 10)" />
        <rect x={150} y={1290} width={780} height={30} rx={10} fill={tableBase} />
        <rect x={190} y={1318} width={700} height={80} fill={PAL.brownDark} />
        <rect x={190} y={1396} width={44} height={170} fill={PAL.brownDark} /><rect x={846} y={1396} width={44} height={170} fill={PAL.brownDark} />
        {/* cangkir */}
        {[[250, 0], [820, 2]].map(([x, ph], i) => (
          <g key={i}>
            <path d={`M ${x - 40} 1240 L ${x - 32} 1290 L ${x + 32} 1290 L ${x + 40} 1240 Z`} fill="#fff" stroke={PAL.ink} strokeWidth={5} />
            <path d={`M ${x + 38} 1252 q 30 0 24 20 q -6 12 -28 8`} fill="none" stroke={PAL.ink} strokeWidth={5} />
            {steam(x, ph)}
          </g>
        ))}
        {/* ponsel */}
        {!held && (
          <g transform={`translate(${phone[0]} ${phone[1]}) rotate(${lerp(-8, 90, tPh)}) scale(${lerp(1, 0.78, tPh)})`}><Phone on={0.35 + pingOn * 0.65} w={78} h={136} /></g>
        )}
        {ms > 63800 && ms < 64900 && <Ripple x={520} y={1296} p={seg(ms, 63800, 64900)} r={300} color={BLUE} squash={0.22} w={8} />}
        {ms > 76500 && ms < 78400 && <Ripple x={520} y={1296} p={seg(ms, 76500, 78400)} r={260} color={BLUE} squash={0.22} w={6} />}
        {ms > 47100 && ms < 48200 && <Ripple x={KX + 170 * FS} y={FY - 70 * FS} p={seg(ms, 47100, 48200)} r={260} color={BLUE} squash={1} w={7} />}
        {/* gelembung hujan sedih orang itu */}
        {bub > 0.01 && <RainBubble ms={ms} x={OX + 40} y={680 + Math.sin(ms / 500) * 6} s={bub * (ms < 17000 ? Math.max(0, bubBounce) : 1)} drops={ms > 30170 ? 3 : 2} />}
        <Stamp ms={ms} t0={36000} t1={38300} txt="Nanti ya." x={640} y={560} rot={-7} col={PAL.coral} />
        <Stamp ms={ms} t0={42840} t1={44700} txt="Nanti." x={700} y={540} rot={6} col={PAL.coral} />
        {/* tanda sadar: cincin emas dari orang itu */}
        {ms > 53900 && ms < 56300 && <Ripple x={OX} y={FY - 40} p={seg(ms, 53900, 56300)} r={420} color={PAL.gold} squash={1} w={10} />}
        {ms > 53900 && ms < 55200 && <Heart x={OX + 30} y={FY - 330 - (ms - 53900) * 0.05} s={1.1 * E.out(seg(ms, 53900, 54300))} color={PAL.gold} />}
        {/* pertemuan: hati dan kilau */}
        {ms > 71400 && Array.from({ length: 10 }, (_, i) => { const q = rng(i + 70); const p = ((ms - 71400) / 2600 + q() * 0.4) % 1; return <Sparkle key={i} x={340 + q() * 400} y={820 - p * 360} s={12 + q() * 14} rot={ms / 8} opacity={Math.sin(Math.PI * p) * 0.9} />; })}
        {ms > 71700 && ms < 74800 && [0, 1, 2].map((i) => { const p = clamp((ms - 71700 - i * 380) / 1700); return p > 0 && p < 1 ? <Heart key={i} x={540 + (i - 1) * 90} y={820 - p * 300} s={0.9 + i * 0.1} color={PAL.coral} /> : null; })}
        {ms > 72000 && <Ripple x={540} y={1330} p={seg(ms, 72000, 75500)} r={900} color={PAL.gold} squash={0.18} w={9} />}
        {/* peredupan */}
        <rect x={-1500} y={-600} width={4200} height={3200} fill="#0E1A33" opacity={dim} />
        {dim > 0.05 && <circle cx={phone[0]} cy={phone[1]} r={300} fill={BLUE2} opacity={dim * 0.45} style={{ mixBlendMode: "screen" }} />}
      </g>
    </SVG>
  );
};
void Anger;
