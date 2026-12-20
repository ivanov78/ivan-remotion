import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "../percikan/Captions";
import { body, display } from "../percikan/fonts";
import { E, FPS, PAL, bounce, lerp, seg } from "../percikan/util";
import { CHUNKS, GOOD, ID, IX, AX, NEG, SFX, TITLE_MUTE_END, TOTAL_MS, VOICE_MS, duckAt } from "./data";
import { Cam, World } from "./World";

/** volume: musik puncak 0,38 dan SFX x0,56, sesuai arahan Romo (lebih pelan) */
const MUSIK_PUNCAK = 0.38;
const SFX_GAIN = 0.56;

type Trans = "cut" | "iris" | "slide" | "slideL";
type Follow = "i" | "a" | number;
type Shot = { t: number; trans: Trans; f: Follow; off?: number; cy: number; s0: number; s1: number; ox?: [number, number]; ix?: number; iy?: number };

/** daftar bidikan: f = titik yang diikuti (imam, anak, atau x tetap) */
const SHOTS: Shot[] = [
  { t: 0, trans: "cut", f: 700, cy: 1000, s0: 0.78, s1: 0.82 },
  { t: 4260, trans: "iris", f: "i", off: 120, cy: 1000, s0: 0.9, s1: 1.0 },
  { t: 8610, trans: "cut", f: "i", off: 40, cy: 1020, s0: 1.25, s1: 1.4 },
  { t: 10890, trans: "cut", f: "i", off: 0, cy: 960, s0: 2.0, s1: 2.2 },
  { t: 12180, trans: "cut", f: "i", off: -30, cy: 1150, s0: 1.7, s1: 1.5 },
  { t: 15070, trans: "slide", f: "a", off: -100, cy: 1000, s0: 0.85, s1: 0.95 },
  { t: 17870, trans: "cut", f: "a", off: 0, cy: 1090, s0: 1.35, s1: 1.5 },
  { t: 19970, trans: "cut", f: "i", off: 40, cy: 1000, s0: 1.6, s1: 1.75 },
  { t: 23750, trans: "cut", f: "a", off: 0, cy: 1100, s0: 1.5, s1: 1.9 },
  { t: 27710, trans: "cut", f: 640, cy: 1030, s0: 1.2, s1: 1.15 },
  { t: 28860, trans: "cut", f: "a", off: 0, cy: 1030, s0: 1.8, s1: 2.0 },
  { t: 31690, trans: "cut", f: "a", off: 0, cy: 1020, s0: 2.3, s1: 2.5 },
  { t: 32950, trans: "cut", f: "i", off: 20, cy: 1000, s0: 1.9, s1: 2.1 },
  { t: 34490, trans: "cut", f: 1000, cy: 1000, s0: 0.8, s1: 0.85 },
  { t: 37720, trans: "cut", f: "i", off: 100, cy: 1000, s0: 1.2, s1: 0.95 },
  { t: 41070, trans: "slide", f: 1300, cy: 1120, s0: 0.85, s1: 0.95 },
  { t: 44620, trans: "cut", f: 1400, cy: 1200, s0: 1.35, s1: 1.5 },
  { t: 46630, trans: "cut", f: 1400, cy: 1230, s0: 2.0, s1: 2.3 },
  { t: 52460, trans: "cut", f: 1470, cy: 1130, s0: 1.2, s1: 1.1 },
  { t: 63000, trans: "slideL", f: "i", off: 80, cy: 1000, s0: 1.05, s1: 1.2 },
  { t: 69560, trans: "cut", f: "i", off: 20, cy: 960, s0: 1.8, s1: 1.95 },
  { t: 75320, trans: "iris", f: 600, cy: 1000, s0: 0.85, s1: 0.8 },
  { t: 82040, trans: "cut", f: "i", off: 30, cy: 980, s0: 1.9, s1: 2.0 },
  { t: 84620, trans: "cut", f: "i", off: 40, cy: 1000, s0: 1.2, s1: 1.1 },
  { t: 87530, trans: "slide", f: 420, cy: 1000, s0: 0.85, s1: 0.95 },
  { t: 91990, trans: "cut", f: "i", off: -20, cy: 1050, s0: 1.2, s1: 1.1 },
  { t: 94700, trans: "iris", f: 800, cy: 1000, s0: 0.82, s1: 0.72 },
];
const TRANS_MS = 520;

const shotAt = (ms: number) => {
  let k = 0;
  for (let i = 0; i < SHOTS.length; i++) if (ms >= SHOTS[i].t) k = i;
  return k;
};
const camOf = (k: number, ms: number): Cam => {
  const sh = SHOTS[k];
  const end = SHOTS[k + 1]?.t ?? TOTAL_MS;
  const p = E.sine ? E.sine(seg(ms, sh.t, end)) : seg(ms, sh.t, end);
  const fx = sh.f === "i" ? IX(ms) : sh.f === "a" ? AX(ms) : sh.f;
  const cx = typeof sh.f === "number" ? sh.f : fx + (sh.off ?? 0);
  return { s: lerp(sh.s0, sh.s1, p), cx, cy: sh.cy };
};

const Stamp: React.FC<{ ms: number; t0: number; t1: number; lines: string[]; accentLine: number; accentAt: number; y: number; rot: number }> = ({ ms, t0, t1, lines, accentLine, accentAt, y, rot }) => {
  if (ms < t0 || ms > t1) return null;
  const out = 1 - seg(ms, t1 - 350, t1);
  return (
    <g transform={`translate(540 ${y}) rotate(${rot})`} opacity={out}>
      {lines.map((t, i) => {
        const b = Math.max(0.001, bounce(ms - (t0 + i * 280), 6, 15));
        const acc = i === accentLine ? 1 + 0.14 * (ms > accentAt ? Math.exp(-(ms - accentAt) / 260) : 0) : 1;
        const size = i === accentLine ? 150 : 124;
        return (
          <g key={i} transform={`translate(0 ${i * 150}) scale(${b * acc})`}>
            <text textAnchor="middle" y={8} x={6} fontFamily={display} fontWeight={900} fontSize={size} fill="#000" opacity={0.18} stroke="#000" strokeWidth={18} strokeLinejoin="round">{t}</text>
            <text textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={size} fill={PAL.coral} stroke="#fff" strokeWidth={20} strokeLinejoin="round" paintOrder="stroke">{t}</text>
          </g>
        );
      })}
    </g>
  );
};

const Title: React.FC<{ ms: number }> = ({ ms }) => {
  if (ms > 4400) return null;
  const out = E.in(seg(ms, 3700, 4300));
  const words = [
    { t: "Jalan", s: 450, x: 360, y: 400 }, { t: "ke", s: 950, x: 740, y: 400 },
    { t: "kantor", s: 1500, x: 370, y: 590 }, { t: "pos", s: 2100, x: 850, y: 590 },
  ];
  return (
    <g transform={`translate(0 ${-out * 160})`} opacity={1 - out}>
      {words.map((w, i) => {
        if (ms < w.s) return null;
        const b = Math.max(0.001, bounce(ms - w.s, 6, 15));
        const col = i >= 2 ? PAL.coral : PAL.ink;
        return (
          <g key={i} transform={`translate(${w.x} ${w.y}) scale(${b})`}>
            <text textAnchor="middle" y={8} x={6} fontFamily={display} fontWeight={900} fontSize={170} fill="#000" opacity={0.18} stroke="#000" strokeWidth={18} strokeLinejoin="round">{w.t}</text>
            <text textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={170} fill={col} stroke="#fff" strokeWidth={22} strokeLinejoin="round" paintOrder="stroke">{w.t}</text>
          </g>
        );
      })}
    </g>
  );
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const fade = E.io(seg(ms, TOTAL_MS - 1300, TOTAL_MS - 100));
  const k = shotAt(ms);
  const sh = SHOTS[k];
  const tp = sh.trans === "cut" || k === 0 ? 1 : seg(ms, sh.t, sh.t + TRANS_MS);
  const inTrans = tp < 1;
  const camNow = camOf(k, ms);
  const camPrev = inTrans ? camOf(k - 1, ms) : camNow;
  const ep = E.io(tp);
  // dua lapisan selama peralihan: lama di bawah, baru di atas
  let newStyle: React.CSSProperties = {};
  let oldStyle: React.CSSProperties = {};
  if (inTrans) {
    if (sh.trans === "iris") {
      newStyle = { clipPath: `circle(${ep * 2300}px at 540px 900px)` };
    } else if (sh.trans === "slide") {
      newStyle = { transform: `translateX(${(1 - ep) * 1080}px)` };
      oldStyle = { transform: `translateX(${-ep * 300}px)` };
    } else if (sh.trans === "slideL") {
      newStyle = { transform: `translateX(${-(1 - ep) * 1080}px)` };
      oldStyle = { transform: `translateX(${ep * 300}px)` };
    }
  }
  return (
    <AbsoluteFill style={{ background: "#F6EEDC", fontFamily: body, overflow: "hidden" }}>
      {inTrans && <AbsoluteFill style={oldStyle}><World ms={ms} cam={camPrev} /></AbsoluteFill>}
      <AbsoluteFill style={newStyle}><World ms={ms} cam={camNow} /></AbsoluteFill>
      {inTrans && sh.trans === "iris" && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <circle cx={540} cy={900} r={ep * 2300} fill="none" stroke="#fff" strokeWidth={14} opacity={1 - ep} />
        </svg>
      )}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Title ms={ms} />
        <Stamp ms={ms} t0={31690} t1={34900} lines={["Apalagi", "ke surga."]} accentLine={1} accentAt={32505} y={330} rot={-5} />
        <Stamp ms={ms} t0={83158} t1={85800} lines={["yang mau", "bertanya."]} accentLine={1} accentAt={83330} y={330} rot={4} />
      </svg>
      {ms >= TITLE_MUTE_END - 100 && <Captions ms={ms} chunks={CHUNKS} neg={NEG} good={GOOD} dark={false} />}
      <AbsoluteFill style={{ background: "#F6EEDC", opacity: fade, pointerEvents: "none" }} />
      <Audio
        src={staticFile(`produksi/${ID}/narasi.wav`)}
        volume={(f) => {
          const m = (f / FPS) * 1000;
          return m < TITLE_MUTE_END - 250 ? 0 : Math.min(1, (m - (TITLE_MUTE_END - 250)) / 250);
        }}
      />
      <Audio
        src={staticFile("audio-v1/musik/langit-pagi.mp3")}
        volume={(f) => {
          const m = (f / FPS) * 1000;
          return MUSIK_PUNCAK * (1 - 0.72 * duckAt(m)) * Math.min(1, m / 2500) * Math.min(1, Math.max(0, (TOTAL_MS - m) / 2400));
        }}
      />
      {SFX.map((e, i) => (
        <Sequence key={i} from={Math.round((e.ms / 1000) * FPS)} durationInFrames={110} layout="none">
          <Audio src={staticFile(`jalan-sfx/${e.n}.wav`)} volume={e.v * SFX_GAIN} />
        </Sequence>
      ))}
      <div style={{ display: "none" }}>{VOICE_MS}</div>
    </AbsoluteFill>
  );
};
