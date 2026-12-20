import React from "react";
import { Figure, faceAt } from "../percikan/figure";
import { Beam, Sparkle, Speech } from "../percikan/props";
import { E, bounce, clamp, lerp, rng, seg } from "../percikan/util";
import { serif, serifItalic } from "./fonts";
import { MP } from "./world";

const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

export const NightBg: React.FC<{ ms: number }> = ({ ms }) => (
  <g>
    <defs><linearGradient id="nb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0F0D28" /><stop offset="1" stopColor="#2E2461" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#nb)" />
    {Array.from({ length: 50 }, (_, i) => { const q = rng(i + 1); return <circle key={i} cx={q() * 1080} cy={q() * 1300} r={1.2 + q() * 2.4} fill={MP.cream} opacity={0.2 + 0.5 * Math.abs(Math.sin(ms / 900 + i))} />; })}
  </g>
);

/** gulungan peta; open 0..1 membuka dari tengah */
export const Parchment: React.FC<{ x: number; y: number; w: number; h: number; open: number; children?: React.ReactNode }> = ({ x, y, w, h, open, children }) => {
  const hh = h * open;
  return (
    <g>
      <defs><clipPath id={`pc${x}${y}`}><rect x={x} y={y + (h - hh) / 2} width={w} height={hh} /></clipPath></defs>
      <rect x={x + 8} y={y + (h - hh) / 2 + 14} width={w} height={hh} rx={14} fill="#000" opacity={0.25} />
      <rect x={x} y={y + (h - hh) / 2} width={w} height={hh} rx={14} fill={MP.parch} />
      <g clipPath={`url(#pc${x}${y})`}>
        {Array.from({ length: 9 }, (_, i) => <path key={`h${i}`} d={`M ${x} ${y + (i + 1) * (h / 10)} H ${x + w}`} stroke="#C9B382" strokeWidth={2} opacity={0.6} />)}
        {Array.from({ length: 7 }, (_, i) => <path key={`v${i}`} d={`M ${x + (i + 1) * (w / 8)} ${y} V ${y + h}`} stroke="#C9B382" strokeWidth={2} opacity={0.6} />)}
        <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} fill="none" stroke="#B89A62" strokeWidth={4} strokeDasharray="14 9" rx={8} />
        {children}
      </g>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(0 ${sd < 0 ? y + (h - hh) / 2 : y + (h + hh) / 2})`}>
          <rect x={x - 22} y={-22} width={w + 44} height={44} rx={22} fill="#9A6B3C" />
          <rect x={x - 22} y={-14} width={w + 44} height={12} rx={6} fill="#C28C52" opacity={0.7} />
          <circle cx={x - 22} cy={0} r={26} fill="#7A4F2A" /><circle cx={x + w + 22} cy={0} r={26} fill="#7A4F2A" />
        </g>
      ))}
    </g>
  );
};

export const Compass: React.FC<{ x: number; y: number; r: number; draw: number; spin?: number; color?: string }> = ({ x, y, r, draw, spin = 0, color = "#6B4A2A" }) => (
  <g transform={`translate(${x} ${y})`} opacity={clamp(draw * 3)}>
    <circle r={r} fill="none" stroke={color} strokeWidth={5} strokeDasharray={`${2 * Math.PI * r}`} strokeDashoffset={2 * Math.PI * r * (1 - draw)} />
    <circle r={r * 0.78} fill="none" stroke={color} strokeWidth={2.5} opacity={draw} />
    {[0, 90, 180, 270].map((a) => <polygon key={a} points={`0,${-r * 1.05} ${r * 0.12},0 ${-r * 0.12},0`} fill={color} opacity={draw} transform={`rotate(${a})`} />)}
    {[45, 135, 225, 315].map((a) => <polygon key={a} points={`0,${-r * 0.7} ${r * 0.07},0 ${-r * 0.07},0`} fill={color} opacity={0.6 * draw} transform={`rotate(${a})`} />)}
    <g transform={`rotate(${spin})`} opacity={draw}>
      <polygon points={`0,${-r * 0.92} ${r * 0.09},0 ${-r * 0.09},0`} fill="#C0392B" />
      <polygon points={`0,${r * 0.92} ${r * 0.09},0 ${-r * 0.09},0`} fill="#F4E9D0" stroke={color} strokeWidth={2} />
      <circle r={r * 0.07} fill={color} />
    </g>
  </g>
);

/* ───────── S1 • JUDUL ───────── */
export const SceneJudul: React.FC<{ ms: number }> = ({ ms }) => {
  const open = E.out(seg(ms, 0, 700));
  const wob = (t: number) => bounce(ms - t, 6, 14);
  const compass = E.out(seg(ms, 2300, 3000));
  const spin = ms > 2900 ? Math.sin((ms - 2900) / 260) * 140 + (ms - 2900) / 5 : 0;
  const w = (t: number) => ms >= t;
  return (
    <SVG>
      <NightBg ms={ms} />
      <g transform={`translate(0 ${Math.sin(ms / 1300) * 5})`}>
        <Parchment x={110} y={250} w={860} h={1000} open={open}>
          <Compass x={540} y={1085} r={125} draw={compass} spin={spin} />
          <text x={540} y={560} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={200} fill={MP.ink} fillOpacity={w(30) ? 1 : 0} transform={`translate(0 ${(1 - clamp(wob(30), 0, 1.15)) * -80})`}>Maria</text>
          <text x={540} y={740} textAnchor="middle" fontFamily={serif} fontWeight={700} fontSize={118} fill={MP.ink}>
            <tspan fillOpacity={w(760) ? 1 : 0} fill="#8A3A2B">tidak</tspan><tspan fillOpacity={w(1330) ? 1 : 0}> memegang</tspan>
          </text>
          {w(1330) && <path d="M 200 700 H 880" stroke="#8A3A2B" strokeWidth={6} strokeLinecap="round" strokeDasharray="680" strokeDashoffset={680 * (1 - E.out(seg(ms, 1400, 2200)))} opacity={0} />}
          <text x={540} y={880} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={190} fill={MP.ink} fillOpacity={w(2280) ? 1 : 0} transform={`translate(0 ${(1 - clamp(wob(2280), 0, 1.15)) * 60})`}>peta.</text>
        </Parchment>
      </g>
      {ms > 2300 && Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283, d = 40 + 360 * E.out(seg(ms, 2300, 3000)); return <Sparkle key={i} x={540 + Math.cos(a) * d} y={1010 + Math.sin(a) * d * 0.6} s={12} rot={ms / 4} color={MP.gold} opacity={1 - seg(ms, 2300, 3000)} />; })}
    </SVG>
  );
};

/* ───────── S2 • PETA DI TANGAN TUHAN ───────── */
export const ScenePeta: React.FC<{ ms: number }> = ({ ms }) => {
  const t = ms - 3060;
  const descend = E.out(seg(ms, 4970, 5800));
  const open = E.io(seg(ms, 5830, 6500));
  const route = E.io(seg(ms, 6740, 8400));
  const face = faceAt(ms, [[3060, "worried"], [8300, "calm"], [10300, "happy"], [12090, "happy"]], 500);
  const beam = E.out(seg(ms, 3800, 4800));
  const L = 1600;
  const pins = [[0.12, "#C0392B"], [0.3, "#2F7F8F"], [0.5, "#C0392B"], [0.7, "#2F7F8F"], [0.9, "#C0392B"]] as const;
  const pt = (u: number): [number, number] => {
    // titik di kurva kubik hias
    const p0 = [230, 1050], p1 = [900, 930], p2 = [150, 640], p3 = [830, 400];
    const m = 1 - u;
    return [m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0], m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1]];
  };
  const yaT = bounce(ms - 12090, 6, 14);
  return (
    <SVG>
      <NightBg ms={ms} />
      <Beam x={540} w={460} bottom={1300} opacity={0.55 * beam} color="#FFE9A8" />
      {/* pita turun */}
      <path d={`M 540 -20 V ${lerp(-100, 300, descend)}`} stroke={MP.gold} strokeWidth={10} />
      <g transform={`translate(0 ${(1 - descend) * -520})`}>
        <Parchment x={120} y={280} w={840} h={880} open={open}>
          <g opacity={1}>
            {/* sungai & gunung & pohon */}
            <path d="M 120 760 C 360 700 520 880 960 760" stroke="#6FB0C8" strokeWidth={34} fill="none" opacity={0.7} strokeLinecap="round" />
            {[[300, 520], [420, 600], [680, 880], [800, 700]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><polygon points="0,-70 60,30 -60,30" fill="#B79A6A" /><polygon points="0,-70 18,-30 -18,-30" fill="#fff" opacity={0.85} /></g>)}
            {[[250, 900], [650, 520], [760, 1060], [380, 760], [520, 950]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><rect x={-4} y={0} width={8} height={26} fill="#7A5A3A" /><circle cy={-8} r={24} fill="#6E9A5E" /></g>)}
            <Compass x={820} y={1030} r={60} draw={open} spin={Math.sin(ms / 700) * 6} />
            {/* rute */}
            <path d={`M 230 1050 C 900 930 150 640 830 400`} fill="none" stroke={MP.gold} strokeWidth={14} strokeLinecap="round" strokeDasharray="4 26" strokeDashoffset={-ms / 12} opacity={0.35} />
            <path d={`M 230 1050 C 900 930 150 640 830 400`} fill="none" stroke="#D9892B" strokeWidth={12} strokeLinecap="round" strokeDasharray={`${L}`} strokeDashoffset={L * (1 - route)} />
            {pins.map(([u, c], i) => {
              const [x, y] = pt(u);
              const b = bounce(ms - (6740 + u * 1660), 6, 14);
              return ms >= 6740 + u * 1660 ? <g key={i} transform={`translate(${x} ${y}) scale(${clamp(b, 0, 1.2)})`}><path d="M 0 0 C -30 -40 -30 -76 0 -76 C 30 -76 30 -40 0 0 Z" fill={c} /><circle cy={-52} r={9} fill="#fff" /></g> : null;
            })}
            {route > 0.97 && <Sparkle x={830} y={380} s={34 + 8 * Math.sin(ms / 140)} rot={ms / 6} color={MP.gold} />}
          </g>
        </Parchment>
      </g>
      {/* tokoh kita */}
      <g transform={`translate(0 ${(1 - E.out(seg(ms, 3200, 3900))) * 500})`}>
        <Figure kind="kita" x={880} y={1270} scale={0.58} flip face={face} ms={ms} hem={200} tilt={-4} handL={[-60, 150]} handR={[60, 150]} />
      </g>
      {ms > 12090 && (
        <g transform={`translate(780 1110) scale(${Math.max(0.001, yaT)})`}>
          <Speech x={0} y={0} w={230} h={130} tail={[70, 56]} fill={MP.goldSoft} stroke="#14122E"><text y={36} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={104} fill="#14122E">Ya</text></Speech>
        </g>
      )}
      {ms > 12090 && Array.from({ length: 12 }, (_, i) => { const p = seg(ms, 12090, 13000), a = (i / 12) * 6.283; return <Sparkle key={i} x={780 + Math.cos(a) * (80 + 260 * E.out(p))} y={1110 + Math.sin(a) * (60 + 200 * E.out(p))} s={(i % 2 ? 14 : 22) * (1 - p * 0.6)} rot={p * 180} color={MP.gold} opacity={1 - p} />; })}
      {void t}
    </SVG>
  );
};
