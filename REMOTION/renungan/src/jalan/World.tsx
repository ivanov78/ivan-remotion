import React from "react";
import { Figure, Face, MOOD, MoodName, mixFace, faceAt } from "../percikan/figure";
import { Cloud, Heart, Paper, Ripple, Sparkle, Sweat } from "../percikan/props";
import { E, PAL, bounce, clamp, kf, lerp, mixC, rng, seg } from "../percikan/util";
import { ANAK_SAYS, AX, GY, IMAM_SAYS, IX, NX, S, SA, inAny, voiceAt, walking } from "./data";

const ORANGE = "#F07F3C";
const kick = (ms: number, t: number, d = 240) => (ms > t ? Math.exp(-(ms - t) / d) : 0);
const pulse = (ms: number, a: number, b: number, rise = 400, fall = 400) => E.io(seg(ms, a, a + rise)) * (1 - E.io(seg(ms, b - fall, b)));
export type Cam = { s: number; cx: number; cy: number };

const Envelope: React.FC<{ wet: number; drip: number }> = ({ wet, drip }) => (
  <g>
    <rect x={-40} y={-26} width={80} height={52} rx={5} fill="#FFFDF6" stroke={PAL.ink} strokeWidth={4} />
    <path d="M -40 -26 L 0 6 L 40 -26" fill="none" stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -34 22 Q -10 10 18 18 Q 34 10 36 22 Z" fill="#8FB8D8" opacity={0.55 * wet} />
    {drip > 0 && drip < 1 && <g transform={`translate(${-14 + drip * 4} ${28 + drip * 130})`} opacity={1 - drip}><path d="M0 -12 C8 -2 9 4 0 8 C-9 4 -8 -2 0 -12 Z" fill="#8FD3EA" stroke="#fff" strokeWidth={2} /></g>}
  </g>
);

const IconBubble: React.FC<{ x: number; y: number; s: number; kind: "smile" | "furrow" }> = ({ x, y, s, kind }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.001, s)})`}>
    <circle cx={-86} cy={96} r={11} fill="#fff" stroke={PAL.ink} strokeWidth={5} />
    <circle cx={-58} cy={62} r={19} fill="#fff" stroke={PAL.ink} strokeWidth={5} />
    <circle r={84} fill="#fff" stroke={PAL.ink} strokeWidth={7} />
    {kind === "smile" ? (
      <g stroke={PAL.ink} strokeWidth={9} strokeLinecap="round" fill="none"><path d="M -38 -2 Q 0 44 38 -2" /><circle cx={-24} cy={-30} r={3} fill={PAL.ink} /><circle cx={24} cy={-30} r={3} fill={PAL.ink} /></g>
    ) : (
      <g stroke={PAL.ink} strokeWidth={9} strokeLinecap="round" fill="none"><path d="M -42 -34 Q -22 -52 -4 -36" /><path d="M 4 -36 Q 22 -52 42 -34" /><path d="M -34 26 Q -14 12 0 24 Q 14 36 34 22" /></g>
    )}
  </g>
);

const Arrow: React.FC<{ x: number; y: number; deg: number; color: string; icon: "mail" | "star" }> = ({ x, y, deg, color, icon }) => (
  <g transform={`translate(${x} ${y}) rotate(${deg})`}>
    <path d="M 0 -22 H 150 V -40 L 214 0 L 150 40 V 22 H 0 Z" fill={color} stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    <g transform={`translate(86 0) rotate(${-deg})`}>
      {icon === "mail" ? (
        <g><rect x={-22} y={-15} width={44} height={30} rx={4} fill="#fff" /><path d="M -22 -15 L 0 4 L 22 -15" fill="none" stroke={color} strokeWidth={4} /></g>
      ) : (
        <path d="M 0 -20 L 6 -6 L 21 -6 L 9 4 L 13 19 L 0 10 L -13 19 L -9 4 L -21 -6 L -6 -6 Z" fill="#fff" />
      )}
    </g>
  </g>
);

const Leaf: React.FC<{ ms: number; i: number }> = ({ ms, i }) => {
  const q = rng(i * 11 + 5);
  const t0 = 88300 + q() * 600;
  const p = seg(ms, t0, t0 + 1500);
  if (p <= 0 || p >= 1) return null;
  const x = 150 + q() * 150 + p * (260 + q() * 160), y = 760 + q() * 120 + p * (140 + q() * 120) + Math.sin(p * 9 + i) * 24;
  return <path d="M 0 -9 Q 12 0 0 9 Q -12 0 0 -9 Z" fill={i % 2 ? "#7FB069" : "#A5C36A"} transform={`translate(${x} ${y}) rotate(${p * 360 + i * 40})`} opacity={1 - p * 0.7} />;
};

const Bird: React.FC<{ ms: number; i: number }> = ({ ms, i }) => {
  const x = ((ms * 0.05 + i * 330) % 3600) - 700, y = 380 + i * 55 + Math.sin(ms / 500 + i) * 18;
  const f = Math.sin(ms / 110 + i * 2) * 10;
  return <path d={`M -16 ${f} Q -8 -8 0 0 Q 8 -8 16 ${f}`} transform={`translate(${x} ${y})`} stroke="#5A4A3A" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />;
};

const faceK = (ms: number, keys: [number, Face | MoodName][], blend = 320): Face => {
  const get = (k: Face | MoodName) => (typeof k === "string" ? MOOD[k] : k);
  let cur = get(keys[0][1]), prev = cur, t0 = -1e9;
  for (const [k, m] of keys) if (ms >= k) { prev = cur; cur = get(m); t0 = k; }
  return mixFace(prev, cur, clamp((ms - t0) / blend));
};
const GELI: Face = { brow: 0.95, mouth: 0.85, open: 0.12, blink: 0, lx: -0.8, ly: 0, blush: 0.5 };
const KERUT: Face = { brow: 1, mouth: 0.5, open: 0, blink: 0, lx: -0.8, ly: 0, blush: 0.2 };
const mixV = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export const World: React.FC<{ ms: number; cam: Cam }> = ({ ms, cam }) => {
  const warm = kf(ms, [[0, 0], [75300, 0], [91000, 0.6], [96000, 1]]);
  const k = kick(ms, 32500, 260) + kick(ms, 32951, 200) * 0.3;
  const camT = `translate(540 960) scale(${cam.s * 1.12 * (1 + 0.012 * k)}) translate(${-cam.cx + Math.sin(ms * 0.13) * 4 * k} ${-(cam.cy - 90) + Math.cos(ms * 0.15) * 4 * k})`;

  /* ---- imam ---- */
  const ix = IX(ms), mvI = walking(IX, ms);
  const iy = GY - 560 * S + (mvI ? -Math.abs(Math.sin(ms / 140)) * 9 : 0);
  const fan = pulse(ms, 10300, 12300, 400, 400);
  const wipe = pulse(ms, 12300, 13300, 300, 300);
  const point = pulse(ms, 63200, 67400, 500, 500);
  const scratch = pulse(ms, 69800, 72800, 400, 400);
  const mail = pulse(ms, 92000, 94400, 800, 600);
  const L0: [number, number] = [-118, 350], R0: [number, number] = [118, 352];
  let hL = mixV(L0, [-70 + 25 * Math.sin(ms / 110), -60 + 35 * Math.sin(ms / 110 + 1)], fan);
  hL = mixV(hL, [-290, 170], mail);
  // gestur bicara: tangan kanan mengangkat saat bertanya
  const askG = pulse(ms, 20860, 22800, 250, 400);
  let hR = mixV(R0, [70 + 10 * Math.sin(ms / 150), -150], wipe);
  hR = mixV(hR, [150, 120 + 15 * Math.sin(ms / 130)], askG);
  hR = mixV(hR, [185, -200], point);
  hR = mixV(hR, [85 + 12 * Math.sin(ms / 90), -205], scratch);
  const iFace0 = faceAt(ms, [[0, "neutral"], [8600, "worried"], [10300, "wince"], [11500, "annoyed"], [13800, "neutral"], [19970, "calm"], [22770, "neutral"], [31690, "surprised"], [33000, "wince"], [34600, "neutral"], [36500, "worried"], [40500, "neutral"], [63000, "smug"], [69560, "worried"], [71000, "wince"], [73020, "worried"], [75316, "calm"], [77500, "happy"], [86000, "calm"], [89300, "surprised"], [91990, "happy"], [94000, "calm"]] as [number, MoodName][], 300);
  const talkI = inAny(ms, IMAM_SAYS);
  const iFace: Face = {
    ...iFace0,
    open: talkI ? clamp(voiceAt(ms) * 1.25) * 0.85 : iFace0.open,
    mouth: talkI ? 0.35 : iFace0.mouth,
    brow: talkI ? 0.4 : iFace0.brow,
    lx: kf(ms, [[0, 0.3], [14000, 0.3], [17000, 1], [34400, 1], [35000, 0.5], [36500, 0], [40500, 0], [63000, 0.5], [74000, 0.6], [75316, 0.9], [86000, 1], [87500, -1], [92000, -0.9], [94500, 0.8], [104000, 0.8]]),
    ly: kf(ms, [[0, 0.3], [14000, 0.3], [20000, 0.6], [23000, 0.6], [28000, 0], [34800, 0.4], [40500, 0.6], [63000, -0.3], [68500, -0.3], [69500, 0.5], [72500, 0.5], [74000, 0], [104000, 0]]),
  };
  const iTurn = kf(ms, [[0, 0], [14000, 0], [17000, 0.8], [34400, 0.8], [36500, 0.2], [40500, 0], [63000, 0.1], [75316, 0.7], [86000, 0.9], [87300, -0.9], [92000, -0.7], [94500, 0.6], [104000, 0.6]]);
  const iTilt = kf(ms, [[19800, 0], [20600, 7], [23000, 7], [23600, 0]]) - kick(ms, 31900, 500) * 9 + (ms > 83000 && ms < 84500 ? Math.sin(((ms - 83000) / 1500) * Math.PI * 2) * 6 : 0) + (mvI ? Math.sin(ms / 140) * 2 : 0) - 5 * pulse(ms, 87300, 90500) + (talkI ? Math.sin(ms / 170) * 2.5 : 0);
  const envOn = ms < 93400;
  const wet = seg(ms, 5000, 13500);
  const drip = ms > 13500 && ms < 14500 ? seg(ms, 13500, 14500) : 0;

  /* ---- anak ---- */
  const ax = AX(ms), mvA = walking(AX, ms);
  const ay = GY - 560 * SA + (mvA ? -Math.abs(Math.sin(ms / 120)) * 7 : 0);
  const hip = pulse(ms, 23800, 34400, 700, 400);
  const aL = mixV([-110, 150], [-200, 235], hip), aR = mixV([110, 150], [200, 235], hip);
  const aFace0 = faceAt(ms, [[0, "neutral"], [24500, "annoyed"], [28860, "grumpy"], [31690, "smug"], [34600, "neutral"], [96800, "happy"]] as [number, MoodName][], 280);
  const talkA = inAny(ms, ANAK_SAYS);
  const aFace: Face = {
    ...aFace0,
    open: talkA ? clamp(voiceAt(ms) * 1.25) * 0.8 : aFace0.open,
    mouth: talkA ? -0.25 : aFace0.mouth,
    lx: 0.9,
    ly: kf(ms, [[0, 0], [23200, -0.4], [24200, -0.4], [26000, 0.9], [26700, -0.1], [34700, -0.1], [35500, 0]]),
  };
  const aTurn = kf(ms, [[0, -0.5], [34400, -0.8], [35200, 0.5], [94000, 0.5], [96800, -0.9]]);
  const aTilt = -6 * pulse(ms, 26700, 34600, 500, 300) + (mvA ? Math.sin(ms / 120) * 3 : 0) + (talkA ? Math.sin(ms / 150) * 3 : 0);

  /* ---- nenek ---- */
  const ny = GY - 330;
  const nFace = faceK(ms, [[0, "calm"], [46630, GELI], [48110, KERUT], [49930, GELI], [52460, "calm"], [54880, "happy"], [58540, "worried"], [61000, "calm"], [96800, "happy"]], 380);
  const nTilt = (ms > 61000 && ms < 62200 ? Math.sin(((ms - 61000) / 1200) * Math.PI * 2) * 5 : 0) + 2.5 * pulse(ms, 46630, 52000, 500, 500);
  const wave = pulse(ms, 97000, 100200, 300, 300);
  const nHandR = mixV([120, 262], [150 + 30 * Math.sin(ms / 110), -50], wave);

  /* ---- papan penunjuk ---- */
  const align = E.io(seg(ms, 75400, 77600));
  const shake = Math.sin(ms / 22) * 6 * kick(ms, 32500, 300);
  const degA = lerp(180 - clamp((IX(ms) - 640) * 0.08, -25, 25) + (ms > 4300 && ms < 13200 ? Math.sin(ms / 500) * 8 : 0), 180, align);
  const degB = lerp(-35 + shake + (ms > 4300 && ms < 13200 ? Math.sin(ms / 640) * 10 : 0), -180, align);
  const open = E.io(seg(ms, 89300, 90000));
  const sway = kf(ms, [[88300, 0], [88800, 0], [89500, 230], [90500, 190]]) + Math.sin(ms / 800) * 6;
  const bushX = kf(ms, [[88700, 0], [89300, 125]]);
  const slotBounce = kick(ms, 93360, 400);
  const pulpit = pulse(ms, 64000, 69000, 600, 800);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Paper color={mixC("#EAF4F2", "#FFEFC6", warm)} color2={mixC("#CFE3E6", "#F5C98A", warm)} />
      <g transform={camT}>
        {/* langit */}
        <circle cx={720} cy={430} r={170} fill={PAL.gold} opacity={0.3 + 0.4 * warm} />
        {[[300, 480, 2.4], [1050, 420, 2.0], [1800, 540, 2.6], [2400, 470, 2.2], [-300, 520, 2.1]].map(([x, y, sc], i) => <Cloud key={i} x={x + ms * 0.004 + i * 7} y={y} s={sc} opacity={0.9} />)}
        {[0, 1, 2, 3].map((i) => <Bird key={i} ms={ms} i={i} />)}
        <path d={`M -600 ${GY - 140} h 220 v -120 h 160 v 90 h 120 v -40 h 180 v 70 h 1500 v 100 h -2180 Z`} fill="#E3D6B8" opacity={0.7} />
        {/* tanah */}
        <rect x={-1500} y={GY} width={5200} height={1000} fill={mixC("#E3D2AE", "#E8B880", warm * 0.6)} />
        <rect x={-1500} y={GY - 4} width={5200} height={8} fill="#C9B88F" opacity={0.7} />
        <rect x={840} y={GY} width={310} height={1000} fill="#CDBF9C" />
        <rect x={836} y={GY} width={8} height={1000} fill="#B5A57E" /><rect x={1146} y={GY} width={8} height={1000} fill="#B5A57E" />
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={868 + i * 58} y={GY + 90} width={32} height={10} rx={4} fill="#F6EEDC" opacity={0.8} />)}
        {/* bendera kecil dari bangunan ke tiang papan */}
        <path d={`M 430 690 Q 630 760 826 700`} fill="none" stroke="#7B4F2E" strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => { const t = (i + 0.7) / 9.6; const x = lerp(430, 826, t), y = 690 + Math.sin(t * Math.PI) * 52 + (1 - Math.abs(t - 0.5) * 2) * 8 + Math.sin(ms / 300 + i) * 3; return <path key={i} d={`M ${x - 16} ${y} L ${x + 16} ${y} L ${x} ${y + 34} Z`} fill={["#E8704F", "#F2B843", "#4E9BEA"][i % 3]} />; })}

        {/* kantor pos */}
        <rect x={-140} y={640} width={560} height={GY - 640} fill="#E9C9A0" />
        <rect x={-160} y={598} width={600} height={58} rx={10} fill="#B5533A" />
        <rect x={-140} y={656} width={560} height={14} fill="#000" opacity={0.08} />
        {[[-112, 880, 84], [290, 880, 120]].map(([x, y, w], i) => (
          <g key={i}><rect x={x - 8} y={y - 8} width={w + 16} height={156} rx={8} fill="#FBF1DE" /><rect x={x} y={y} width={w} height={140} rx={4} fill={mixC("#A9D3E6", "#FFE3A8", warm)} /><rect x={x + w / 2 - 3} y={y} width={6} height={140} fill="#FBF1DE" /></g>
        ))}
        <rect x={20} y={738} width={180} height={92} rx={14} fill={ORANGE} stroke="#fff" strokeWidth={6} />
        <g transform="translate(110 784)"><rect x={-34} y={-22} width={68} height={44} rx={5} fill="#fff" /><path d="M -34 -22 L 0 6 L 34 -22" fill="none" stroke={ORANGE} strokeWidth={5} strokeLinejoin="round" /></g>
        <rect x={32} y={GY - 14} width={136} height={14} fill="#C9B88F" />
        <rect x={44} y={955} width={112} height={GY - 955 - 14} fill="#FFD98A" />
        {open > 0.01 && <ellipse cx={100} cy={GY - 6} rx={150 * open} ry={26 * open} fill="#FFE9A8" opacity={0.7 * open} />}
        <g transform={`translate(44 955) scale(${1 - 0.82 * open} 1)`}><rect width={112} height={GY - 955 - 14} fill="#8A5A3A" /><rect x={18} y={36} width={76} height={110} rx={6} fill="#A06A46" /><circle cx={96} cy={250} r={7} fill={PAL.gold} /></g>
        {/* pot bunga */}
        {[-20, 360].map((x, i) => <g key={i} transform={`translate(${x} ${GY})`}><path d="M -26 -46 L 26 -46 L 18 0 L -18 0 Z" fill="#C65F42" /><circle cx={-10} cy={-70} r={16} fill={i ? "#E98A9B" : "#F2B843"} /><circle cx={12} cy={-62} r={14} fill={i ? "#F6EEDC" : "#E8704F"} /><path d="M 0 -46 L 0 -60" stroke="#6FA05B" strokeWidth={5} /></g>)}

        {/* bayangan mimbar di dinding */}
        {pulpit > 0.01 && (
          <g opacity={0.2 * pulpit} fill="#2A2118">
            <path d="M 120 1330 L 140 1010 H 300 L 320 1330 Z" /><rect x={110} y={990} width={220} height={28} rx={8} />
            <g transform={`rotate(${-18 + 10 * Math.sin(ms / 400)} 220 990)`}><rect x={206} y={800} width={30} height={196} rx={14} /><path d="M 206 810 Q 221 760 236 810 Z" /></g>
          </g>
        )}
        {/* kotak pos, di balik semak sampai tersibak */}
        <g transform={`translate(290 ${GY})`}>
          <rect x={-38} y={-290} width={76} height={290} rx={14} fill={ORANGE} /><path d="M -38 -290 Q 0 -340 38 -290 Z" fill={ORANGE} />
          <rect x={-38} y={-200} width={76} height={26} fill="#fff" opacity={0.9} /><rect x={-24} y={-250} width={48} height={9} rx={4} fill="#5A361B" />
          {slotBounce > 0.02 && <circle cx={0} cy={-245} r={50 * (1 - slotBounce)} fill="none" stroke={PAL.gold} strokeWidth={6} opacity={slotBounce} />}
        </g>
        <g transform={`translate(${290 + bushX} ${GY})`}><ellipse cx={0} cy={-120} rx={96} ry={140} fill="#7FB069" /><ellipse cx={-30} cy={-170} rx={60} ry={90} fill="#95C47B" /><ellipse cx={46} cy={-90} rx={46} ry={70} fill="#6FA05B" /></g>
        {/* pohon penutup papan nama */}
        <rect x={210} y={830} width={44} height={GY - 830} rx={12} fill="#7B4F2E" />
        <g transform={`translate(${sway} 0)`}>
          <circle cx={120} cy={810} r={118} fill="#7FB069" /><circle cx={30} cy={850} r={92} fill="#6FA05B" /><circle cx={200} cy={850} r={98} fill="#95C47B" /><circle cx={110} cy={740} r={86} fill="#8CBC74" />
        </g>
        {Array.from({ length: 9 }, (_, i) => <Leaf key={i} ms={ms} i={i} />)}

        {/* papan penunjuk */}
        <rect x={822} y={GY - 700} width={14} height={700} rx={6} fill="#7B4F2E" />
        <circle cx={829} cy={GY - 702} r={14} fill="#7B4F2E" />
        <Arrow x={829} y={GY - 640} deg={degA} color="#E8704F" icon="mail" />
        <Arrow x={829} y={GY - 550} deg={degB} color="#4E9BEA" icon="star" />

        {/* warung nenek */}
        <rect x={1180} y={860} width={500} height={GY - 860} fill="#EAD2A6" />
        <rect x={1170} y={830} width={520} height={110} fill="#E8704F" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={1170 + i * 52} y={830} width={26} height={110} fill="#FBF1DE" />)}
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={1196 + i * 52} cy={940} r={26} fill={i % 2 ? "#FBF1DE" : "#E8704F"} />)}
        <rect x={1200} y={1040} width={120} height={14} fill="#A06A3E" /><rect x={1500} y={1040} width={120} height={14} fill="#A06A3E" />
        {[1220, 1260, 1520, 1570].map((x, i) => <rect key={i} x={x} y={998} width={28} height={42} rx={8} fill={i % 2 ? PAL.gold : "#9FB2CF"} />)}
        <rect x={1180} y={860} width={14} height={GY - 860} fill="#7B4F2E" /><rect x={1666} y={860} width={14} height={GY - 860} fill="#7B4F2E" />
        <g transform={`translate(${NX} ${ny})`}>
          <Figure elbow="out" kind="lansia" x={0} y={0} scale={S} face={{ ...nFace, lx: -0.9 }} ms={ms} handL={[-120, 262]} handR={nHandR} tilt={nTilt} bob={1.1} turn={-0.6} />
        </g>
        <rect x={1160} y={ny + 270 * S} width={540} height={GY - ny - 270 * S + 10} fill="#7B4F2E" /><rect x={1150} y={ny + 270 * S - 14} width={560} height={26} rx={8} fill="#A06A3E" />
        <g transform={`translate(1560 ${ny + 270 * S - 14})`}>
          <path d="M -26 -52 L -20 0 L 20 0 L 26 -52 Z" fill="#fff" stroke={PAL.ink} strokeWidth={4} /><path d="M 24 -40 q 22 0 18 14 q -4 9 -20 6" fill="none" stroke={PAL.ink} strokeWidth={4} />
          <path d={`M 0 -60 q ${8 * Math.sin(ms / 400)} -18 0 -34 q ${-8 * Math.sin(ms / 380)} -18 0 -34`} stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.7} />
        </g>
        {ms > 52460 && ms < 62600 && <IconBubble x={NX + 160} y={ny - 260 + Math.sin(ms / 500) * 5} s={ms < 58300 ? bounce(ms - 52460, 6, 14) * (ms > 57800 ? 1 - seg(ms, 57800, 58300) : 1) : bounce(ms - 58540, 6, 14) * (1 - seg(ms, 62000, 62600))} kind={ms < 58400 ? "smile" : "furrow"} />}

        {/* anak */}
        {ax < 2000 && (
          <g>
            <g transform={`translate(${ax} ${ay}) scale(${SA})`}>
              <rect x={-150} y={-40} width={300} height={450} rx={60} fill="#E8704F" /><rect x={-100} y={230} width={200} height={130} rx={28} fill="#C65F42" />
              <rect x={-118} y={-70} width={236} height={50} rx={22} fill="#C65F42" /><circle cx={140} cy={380} r={16} fill={PAL.gold} />
            </g>
            <Figure elbow="out" kind="anak" x={ax} y={ay} scale={SA} flip face={aFace} ms={ms} handL={aL} handR={aR} tilt={aTilt} bob={1.2} turn={aTurn}>
              <path d="M -62 14 L -74 260 M 62 14 L 74 260" stroke="#C65F42" strokeWidth={16} strokeLinecap="round" />
            </Figure>
            {ms > 31690 && ms < 33000 && <Anger2 x={ax - 90} y={ay - 190} ms={ms} />}
          </g>
        )}

        {/* imam */}
        <g>
          <Figure elbow="out" kind="imam" x={ix} y={iy} scale={S} face={iFace} ms={ms} handL={hL} handR={hR} tilt={iTilt} bob={1.2} point={point > 0.5} turn={iTurn}>
            {envOn && <g transform={`translate(${hL[0]} ${hL[1] - 8}) rotate(${-12 + fan * 20})`}><Envelope wet={wet} drip={drip} /></g>}
          </Figure>
          {ms > 10300 && ms < 12300 && <Sweat x={ix + 78} y={iy - 150 + (ms % 900) * 0.04} s={1.1} opacity={fan * 0.9} />}
          {ms > 32951 && ms < 34500 && <Sweat x={ix - 96} y={iy - 150} s={1.2} opacity={clamp(bounce(ms - 32951, 6, 14)) * (1 - seg(ms, 34000, 34500))} />}
          {ms > 37720 && ms < 41000 && (
            <g transform={`translate(${ix + 40} ${iy - 330})`} opacity={pulse(ms, 37720, 41000, 500, 500)}>
              <circle cx={-18} cy={64} r={9} fill="#fff" stroke={PAL.ink} strokeWidth={4} /><circle cx={0} cy={30} r={14} fill="#fff" stroke={PAL.ink} strokeWidth={4} />
              <ellipse cx={20} cy={-30} rx={80} ry={52} fill="#fff" stroke={PAL.ink} strokeWidth={6} />
              {[-34, 0, 34].map((x, i) => <circle key={i} cx={20 + x} cy={-30} r={8} fill={PAL.ink} opacity={0.35 + 0.65 * Math.abs(Math.sin(ms / 400 - i * 0.7))} />)}
            </g>
          )}
        </g>

        {/* cincin emas dan kilau penutup */}
        {ms > 93360 && ms < 96300 && <Ripple x={290} y={GY - 240} p={seg(ms, 93360, 96300)} r={420} color={PAL.gold} squash={1} w={10} />}
        {ms > 93500 && Array.from({ length: 10 }, (_, i) => { const q = rng(i + 40); const p = ((ms - 93500) / 3200 + q() * 0.4) % 1; return <Sparkle key={i} x={150 + q() * 500} y={820 - p * 360} s={12 + q() * 14} rot={ms / 8} opacity={Math.sin(Math.PI * p) * 0.9} />; })}
        {ms > 97000 && ms < 99500 && <Heart x={1020} y={GY - 360 - (ms - 97000) * 0.03} s={1.3 * bounce(ms - 97000, 6, 14)} color={PAL.coral} />}
        <rect x={-1500} y={-600} width={5200} height={3200} fill="#FFD98A" opacity={0.16 * warm} style={{ mixBlendMode: "multiply" }} />
      </g>
    </svg>
  );
};

/** tanda kesal kecil di atas kepala anak */
const Anger2: React.FC<{ x: number; y: number; ms: number }> = ({ x, y, ms }) => {
  const p = bounce(ms - 31690, 6, 14);
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.001, p) * 0.9})`} stroke="#D6402E" strokeWidth={9} strokeLinecap="round" fill="none">
      {[0, 90, 180, 270].map((a) => <path key={a} d="M 8 -8 Q 30 -10 30 -32" transform={`rotate(${a})`} />)}
    </g>
  );
};
