import React from "react";
import { CANDLES, FLIGHTS, GROUND, bloomAt, flameLean, flameSize, flickAmp, heightOf, lightR, topOf, voiceAt, warmAt } from "./data";
import { Candle, Flame, wob } from "./parts";
import { Stickman } from "../stickman/Stickman";
import { PS, handWorld, pelitaAt } from "./pelita";
import { serifItalic } from "./fonts";
import { E, clamp, kf, rng, seg } from "../percikan/util";
import { mixC } from "./parts";

const camAt = (ms: number) => {
  const s = kf(ms, [[0, 1.0], [9000, 1.05], [9860, 1.12], [11500, 1.05], [15400, 1.05], [15560, 1.12], [17500, 1.04], [19640, 1.0], [22000, 0.96], [30000, 1.0], [44000, 1.05], [47700, 1.16], [51940, 1.25], [53160, 1.27], [57000, 0.62], [73940, 0.62], [79500, 0.7], [82700, 0.7]]);
  const cx = kf(ms, [[0, 540], [53160, 540], [57000, 850], [73940, 850], [76000, 1150], [79500, 1560], [82700, 1560]]);
  const cy = kf(ms, [[0, 1030], [44000, 1020], [51940, 950], [53160, 950], [57000, 1000], [82700, 1000]]);
  const kick = (t: number) => (ms > t ? Math.exp(-(ms - t) / 260) : 0);
  const k = kick(47740) + kick(51940) * 1.3 + kick(15560) * 0.6;
  return { s: s * (1 + 0.012 * k), cx: cx + Math.sin(ms * 0.0004) * 6 + Math.sin(ms * 0.11) * 7 * k, cy: cy + Math.cos(ms * 0.0003) * 5 + Math.cos(ms * 0.13) * 6 * k };
};

/* ---- bentuk statis ---- */
const scribble = (r: number, seed: number) => {
  const R = rng(seed);
  const ph = [R() * 6, R() * 6, R() * 6];
  let d = "";
  const N = 150, turns = 2.6;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2 * turns;
    const rr = r * (1 + 0.07 * Math.sin(a * 3 + ph[0]) + 0.05 * Math.sin(a * 5.3 + ph[1]) + 0.04 * Math.sin(i * 0.9 + ph[2]) + (i / N) * 0.05);
    d += `${i ? "L" : "M"}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)} `;
  }
  return d;
};
const RINGS = [
  { r: 200, t0: 30170, d: scribble(200, 3) },
  { r: 300, t0: 35340, d: scribble(300, 8) },
  { r: 410, t0: 43540, d: scribble(410, 13) },
];
const GHOST = [
  { w: "damai", show: 26900, strike: 30170, end: 31500 },
  { w: "kasih", show: 32800, strike: 35340, end: 36700 },
  { w: "terang", show: 38400, strike: 43540, end: 44700 },
];
const MOTES = (() => { const R = rng(21); return Array.from({ length: 46 }, () => ({ x: -200 + R() * 2900, y: 250 + R() * 1250, r: 1.2 + R() * 2.4, sp: 0.01 + R() * 0.03, ph: R() * 6 })); })();
const BOOKS = (() => { const R = rng(5); return Array.from({ length: 5 }, (_, r) => { const out: { x: number; h: number; w: number; tilt: number }[] = []; let x = 0; while (x < 238) { const w = 14 + R() * 20, h = 100 + R() * 70; out.push({ x, h, w, tilt: R() < 0.1 ? 0.2 : 0 }); x += w + 3; } return { row: r, out }; }); })();
const STARS = (() => { const R = rng(9); return Array.from({ length: 14 }, () => ({ x: 175 + R() * 230, y: 525 + R() * 510, r: 1 + R() * 2 })); })();

const ink = "#7C8494";
const Room: React.FC<{ ms: number }> = ({ ms }) => (
  <g fill="none" stroke={ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    {/* jendela */}
    <rect x={150} y={500} width={280} height={560} fill="#0A0D14" />
    <rect x={168} y={518} width={244} height={524} />
    <line x1={290} y1={518} x2={290} y2={1042} /><line x1={168} y1={780} x2={412} y2={780} />
    <line x1={128} y1={1070} x2={452} y2={1070} strokeWidth={10} />
    {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#AEB6C8" stroke="none" opacity={0.7} />)}
    {/* rak buku */}
    <rect x={720} y={470} width={290} height={1030} />
    {BOOKS.map((b) => (
      <g key={b.row} transform={`translate(740 ${470 + 40 + b.row * 195})`}>
        <line x1={-10} y1={170} x2={270} y2={170} strokeWidth={6} />
        {b.out.map((k, i) => <rect key={i} x={k.x} y={170 - k.h} width={k.w} height={k.h} transform={`rotate(${k.tilt * 40} ${k.x + k.w} 170)`} strokeWidth={3.5} />)}
      </g>
    ))}
    {/* bingkai */}
    <rect x={1130} y={560} width={210} height={250} /><rect x={1148} y={578} width={174} height={214} strokeWidth={3} />
    <path d="M1148 760 L1210 680 L1250 730 L1285 690 L1322 750" strokeWidth={3.5} />
    {/* jam dinding: detik berdetak */}
    <circle cx={1860} cy={500} r={78} /><circle cx={1860} cy={500} r={64} strokeWidth={2.5} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={1860 + Math.sin((i * Math.PI) / 6) * 56} y1={500 - Math.cos((i * Math.PI) / 6) * 56} x2={1860 + Math.sin((i * Math.PI) / 6) * 64} y2={500 - Math.cos((i * Math.PI) / 6) * 64} strokeWidth={3} />)}
    <line x1={1860} y1={500} x2={1860 + Math.sin(ms / 720000 * 6.28) * 36} y2={500 - Math.cos(ms / 720000 * 6.28) * 36} strokeWidth={6} />
    <line x1={1860} y1={500} x2={1860 + Math.sin(ms / 60000 * 6.28) * 54} y2={500 - Math.cos(ms / 60000 * 6.28) * 54} strokeWidth={4} />
    <line x1={1860} y1={500} x2={1860 + Math.sin(Math.floor(ms / 1000) * 0.1047) * 60} y2={500 - Math.cos(Math.floor(ms / 1000) * 0.1047) * 60} strokeWidth={2} stroke="#B9625A" />
    {/* pintu */}
    <rect x={2060} y={420} width={270} height={1080} />
    <rect x={2082} y={450} width={226} height={430} strokeWidth={3.5} /><rect x={2082} y={920} width={226} height={540} strokeWidth={3.5} />
    <circle cx={2110} cy={1180} r={12} />
    <path d="M2060 420 L2028 450 L2028 1500 L2060 1500" fill="#030406" />
  </g>
);

const Silhouette: React.FC<{ ms: number }> = ({ ms }) => {
  const p = E.out(seg(ms, 19640, 21400));
  const out = seg(ms, 43500, 45200);
  if (p <= 0 || out >= 1) return null;
  const br = Math.sin(ms * 0.0022) * 3;
  const c = "#06070A";
  return (
    <g transform={`translate(250 ${GROUND}) scale(${0.9 + 0.1 * p} ${p})`} opacity={0.93 * (1 - out)} filter="url(#rough)">
      {[1, 0].map((rim) => (
      <g key={rim} stroke={rim ? "#98A0B2" : c} fill={rim ? "#98A0B2" : c} strokeLinecap="round" strokeLinejoin="round" transform={rim ? "translate(3 -2)" : undefined}>
        <circle cx={70} cy={-585 + br} r={rim ? 57 : 52} stroke="none" />
        <line x1={-70} y1={-230} x2={22} y2={-495 + br} strokeWidth={130} />
        <line x1={-70} y1={-230} x2={150} y2={-48} strokeWidth={92} />
        <line x1={150} y1={-48} x2={-120} y2={-34} strokeWidth={70} />
        <line x1={28} y1={-480 + br} x2={140} y2={-370} strokeWidth={50} />
        <line x1={140} y1={-370} x2={212} y2={-478 + br} strokeWidth={46} />
        <ellipse cx={214} cy={-486 + br} rx={26} ry={34} stroke="none" />
      </g>
      ))}
      <path d={`M 118 -610 Q 140 -560 128 -520`} stroke="#5E6676" strokeWidth={4} fill="none" opacity={0.7} />
    </g>
  );
};

export const Title: React.FC<{ ms: number }> = ({ ms }) => {
  const lines = [["Lilin", "yang"], ["takut", "habis."]];
  const times = [[320, 1210], [1890, 2940]];
  const fade = 1 - E.io(seg(ms, 4700, 5700));
  if (fade <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: serifItalic, fontWeight: 700, fontSize: 176, lineHeight: 1.02, color: "#EFE9DA", opacity: fade, textShadow: "0 0 40px rgba(255,190,110,.35), 0 4px 3px rgba(0,0,0,.8)" }}>
      {lines.map((ln, li) => (
        <div key={li}>
          {ln.map((w, wi) => {
            const t0 = times[li][wi];
            const crumble = w === "habis.";
            return (
              <span key={wi} style={{ display: "inline-block", margin: "0 22px" }}>
                {w.split("").map((ch, ci) => {
                  const p = E.out(seg(ms, t0 + ci * 45, t0 + ci * 45 + 380));
                  let y = (1 - p) * 40, rot = 0, op = p, x = 0;
                  if (crumble && ms > 3300 + ci * 90) {
                    const s = (ms - 3300 - ci * 90) / 1000;
                    y += 520 * s * s + s * 40; x = (ci - 2.5) * 22 * s; rot = (ci % 2 ? 1 : -1) * 70 * s; op = p * clamp(1 - s / 0.95);
                  }
                  return <span key={ci} style={{ display: "inline-block", transform: `translate(${x}px,${y}px) rotate(${rot}deg)`, opacity: op, filter: `blur(${(1 - p) * 8}px)` }}>{ch}</span>;
                })}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const World: React.FC<{ ms: number; frame: number }> = ({ ms, frame }) => {
  const cam = camAt(ms);
  const warm = warmAt(ms), bloom = bloomAt(ms);
  const amp = flickAmp(ms), lean = flameLean(ms), voice = voiceAt(ms);
  const seed = Math.floor(frame / 3) % 24;
  const ps = CANDLES.map((c) => {
    const size0 = flameSize(c.id, ms);
    const size = c.id === "A" ? size0 * (1 + 0.1 * voice) : size0;
    const top = topOf(c.id, ms);
    return { c, size, top, fy: top - 28, R: lightR(c.id, ms) * (c.id === "A" ? 1 + 0.06 * voice : 1) };
  });
  const lights = ps.filter((p) => p.R > 5);
  const A = ps[0];
  const washCol = mixC("#D8D6D0", "#FFC670", warm);
  const washCore = mixC("#EDEAE2", "#FFE2A8", warm);
  const ringC = { x: 540, y: A.fy - 70 * Math.max(0.3, A.size) };
  const contract = kf(ms, [[44400, 1], [47740, 0.8], [51940, 0.52], [53100, 0.48]]);
  const burst = seg(ms, 53160, 54000);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="fl-out" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FF6A12" /><stop offset="0.5" stopColor="#FFA526" /><stop offset="1" stopColor="#FFD873" /></linearGradient>
        <linearGradient id="fl-in" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE9A0" /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
        <linearGradient id="cand-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.5} /><stop offset="0.3" stopColor="#000" stopOpacity={0} /><stop offset="0.7" stopColor="#000" stopOpacity={0.05} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></linearGradient>
        <radialGradient id="lmg"><stop offset="0" stopColor="#fff" /><stop offset="0.45" stopColor="#fff" stopOpacity={0.6} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
        <radialGradient id="wash"><stop offset="0" stopColor={washCore} stopOpacity={0.5} /><stop offset="0.4" stopColor={washCol} stopOpacity={0.2} /><stop offset="1" stopColor={washCol} stopOpacity={0} /></radialGradient>
        <radialGradient id="halo"><stop offset="0" stopColor="#FFC570" stopOpacity={0.75} /><stop offset="1" stopColor="#FF9A30" stopOpacity={0} /></radialGradient>
        <filter id="rough" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed={seed} /><feDisplacementMap in="SourceGraphic" scale="6" /></filter>
        <mask id="lm" maskUnits="userSpaceOnUse" x={-1500} y={-500} width={5200} height={3000}>
          <rect x={-1500} y={-500} width={5200} height={3000} fill="#000" />
          {lights.map((l) => <circle key={l.c.id} cx={l.c.x} cy={l.fy - 80} r={l.R} fill="url(#lmg)" />)}
        </mask>
        <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B0E15" /><stop offset="1" stopColor="#06070B" /></linearGradient>
        <linearGradient id="tableg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14171E" /><stop offset="1" stopColor="#040507" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="#05060A" />
      <g transform={`translate(540 960) scale(${cam.s}) translate(${-cam.cx} ${-cam.cy})`}>
        <rect x={-1800} y={-900} width={5400} height={GROUND + 900} fill="url(#wallg)" />
        {/* ruang, hanya tampak dalam cahaya */}
        <g mask="url(#lm)" filter="url(#rough)"><Room ms={ms} /></g>
        {/* cahaya di dinding */}
        {lights.map((l) => <circle key={l.c.id} cx={l.c.x} cy={l.fy - 80} r={l.R} fill="url(#wash)" />)}
        {/* meja */}
        <rect x={-1800} y={GROUND} width={5400} height={900} fill="url(#tableg)" />
        <line x1={-1800} y1={GROUND} x2={3600} y2={GROUND} stroke="#2B303B" strokeWidth={4} />
        {lights.map((l) => <ellipse key={l.c.id} cx={l.c.x} cy={GROUND + 18} rx={l.R * 0.62} ry={46} fill={washCol} opacity={0.2 * Math.min(1, l.size)} />)}
        {/* siluet kita yang berdoa */}
        {/* debu cahaya */}
        {MOTES.map((m, i) => {
          const y = ((m.y - ms * m.sp) % 1250 + 1250) % 1250 + 250;
          const x = m.x + Math.sin(ms * 0.0007 + m.ph) * 26;
          let o = 0;
          for (const l of lights) { const dd = Math.hypot(x - l.c.x, y - l.fy) / l.R; o = Math.max(o, clamp(1 - dd) * 0.8); }
          return o > 0.02 ? <circle key={i} cx={x} cy={y} r={m.r} fill="#E8E2D2" opacity={o} /> : null;
        })}
        {/* lilin */}
        {CANDLES.map((c, i) => {
          if (c.id !== "A" && ms < 54000) return null;
          const op = c.id === "A" ? 1 : E.io(seg(ms, 54000, 56800));
          const amb = Math.max(0, ...lights.filter((l) => l.c.id !== c.id).map((l) => clamp(1 - Math.abs(l.c.x - c.x) / (l.R * 1.1)) * 0.75));
          return <Candle key={c.id} def={c} ms={ms} warm={warm} litAmt={clamp(Math.max(ps[i].size * 1.1, amb))} seed={seed} opacity={op} />;
        })}
        {/* Pelita */}
        {(() => { const p = pelitaAt(ms); return p.vis ? <Stickman x={p.x} y={p.y} s={PS} ms={ms} pose={p.pose} face={p.face} uid="pel" wind={ms > 66900 && ms < 71400 ? 0.5 : 0.15} /> : null; })()}
        {/* percikan dari lilin ke tangan Pelita */}
        {ms >= 75400 && ms <= 75840 && (() => {
          const t = (ms - 75400) / 420;
          const sx = 1440, sy = topOf("D", 75400) - 28 - 175 * 0.85;
          const [ex, ey] = handWorld(75820);
          const mx = (sx + ex) / 2 - 40, my = Math.min(sy, ey) - 120;
          const at = (q: number) => { const u = E.io(clamp(q)); return [(1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * ex, (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * ey]; };
          return <g>{Array.from({ length: 9 }, (_, k) => { const [px, py] = at(t - k * 0.04); return <circle key={k} cx={px} cy={py} r={11 - k} fill="#FFD27A" opacity={(1 - k / 9) * 0.7} />; })}{(() => { const [px, py] = at(t); return <g><circle cx={px} cy={py} r={46} fill="url(#halo)" /><circle cx={px} cy={py} r={11} fill="#FFF3C8" /></g>; })()}</g>;
        })()}
        {/* kata hantu dan coretan */}
        {GHOST.map((g, i) => {
          if (ms < g.show || ms > g.end) return null;
          const p = E.out(seg(ms, g.show, g.show + 600));
          const o = p * (1 - seg(ms, g.end - 700, g.end));
          const sp = E.out(seg(ms, g.strike, g.strike + 420));
          return (
            <g key={i} opacity={o} transform={`translate(540 ${480 + (1 - p) * 30})`}>
              <text textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={220} fill="#F1EBDC" style={{ filter: "drop-shadow(0 0 28px rgba(255,200,130,.4))" }}>{g.w}</text>
              {sp > 0 && (
                <g filter="url(#rough)">
                  <path d="M -330 -30 Q -40 -75 330 -48" stroke="#5B6270" strokeWidth={66} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sp} />
                  <path d="M -330 -30 Q -40 -75 330 -48" stroke="#06070A" strokeWidth={56} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sp} />
                </g>
              )}
            </g>
          );
        })}
        {/* sangkar coretan yang menyesakkan */}
        {RINGS.map((r, i) => {
          if (ms < r.t0) return null;
          const dr = seg(ms, r.t0, r.t0 + 800);
          const f = (ms < 44400 ? 1 : contract) * (1 + 0.45 * E.in(burst));
          const op = (0.9 - 0.06 * i) * (1 - E.in(burst));
          if (op <= 0.01) return null;
          return (
            <g key={i} transform={`translate(${ringC.x} ${ringC.y}) scale(${f}) rotate(${ms * 0.004 * (i % 2 ? -1 : 1)})`} filter="url(#rough)" opacity={op}>
              <path d={r.d} fill="none" stroke="#8D95A5" strokeWidth={6 - i} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - E.out(dr)} />
            </g>
          );
        })}
        {/* serpihan sangkar yang terbang saat terlepas */}
        {burst > 0 && burst < 1 && Array.from({ length: 22 }, (_, i) => {
          const a = (i / 22) * Math.PI * 2 + i, d = 90 + E.out(burst) * (260 + (i % 5) * 70);
          return <rect key={i} x={ringC.x + Math.cos(a) * d - 8} y={ringC.y + Math.sin(a) * d - 2 + burst * 90} width={16} height={4} fill="#9AA2B2" opacity={1 - burst} transform={`rotate(${i * 40 + burst * 200} ${ringC.x + Math.cos(a) * d} ${ringC.y + Math.sin(a) * d})`} />;
        })}
        {/* nyala dan halo */}
        {ps.map((p) => p.size > 0.02 && (
          <g key={p.c.id}>
            <circle cx={p.c.x} cy={p.fy - 60 * p.size} r={210 * p.size + 40} fill="url(#halo)" opacity={0.55 * Math.min(1, p.size) + 0.15 * (p.c.id === "A" ? voice : 0)} />
            <Flame x={p.c.x + 2} y={p.fy} size={p.size} lean={lean + (p.c.id === "A" ? wob(ms, 3, 0.04) : 0)} ms={ms} seed={p.c.x * 0.01} amp={amp} />
          </g>
        ))}
        {/* percikan terbang: api yang dibagi tanpa berkurang */}
        {FLIGHTS.map((f, fi) => {
          if (ms < f.t0 || ms > f.t0 + f.dur + 40) return null;
          const A0 = CANDLES.find((c) => c.id === f.from)!, B0 = CANDLES.find((c) => c.id === f.to)!;
          const sx = A0.x, sy = topOf(f.from, f.t0) - 28 - 175 * flameSize(f.from, f.t0) * 0.85;
          const ex = B0.x, ey = topOf(f.to, f.t0 + f.dur) - 34;
          const mx = (sx + ex) / 2, my = Math.min(sy, ey) - 230 - Math.abs(ex - sx) * 0.1;
          const at = (t: number) => { const u = E.io(clamp(t)); return [(1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * ex, (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * ey]; };
          const t = (ms - f.t0) / f.dur;
          return (
            <g key={fi}>
              {Array.from({ length: 9 }, (_, k) => { const [px, py] = at(t - k * 0.035); return <circle key={k} cx={px} cy={py} r={11 - k} fill="#FFD27A" opacity={(1 - k / 9) * 0.7} />; })}
              {(() => { const [px, py] = at(t); return <g><circle cx={px} cy={py} r={46} fill="url(#halo)" /><circle cx={px} cy={py} r={11} fill="#FFF3C8" /></g>; })()}
            </g>
          );
        })}
        {/* mekar cahaya saat yang terakhir menyala */}
        {bloom > 0 && <circle cx={1800} cy={topOf("P", ms) - 90} r={900 * bloom} fill="url(#halo)" opacity={0.5 * bloom} />}
      </g>
      {/* vinyet */}
      <defs><radialGradient id="vg" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.82} /></radialGradient></defs>
      <rect width={1080} height={1920} fill="url(#vg)" />
    </svg>
  );
};
void heightOf;
void Silhouette;
