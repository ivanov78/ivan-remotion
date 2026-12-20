import React from "react";
import { Figure, faceAt } from "./figure";
import { Anger, Beam, Cloud, Gear, Paper, Petal, Ripple, Rose, Sparkle, Splat, Sweat, Drop, Heart } from "./props";
import { display, displayItalic } from "./fonts";
import { E, PAL, bounce, clamp, kf, lerp, mixC, rng, seg } from "./util";

const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

/* ───────── S1 • JUDUL ───────── */
export const SceneTitle: React.FC<{ ms: number }> = ({ ms }) => {
  const poolY = 1130;
  const R = rng(11);
  const spray = Array.from({ length: 18 }, (_, i) => ({ a: -Math.PI / 2 + (R() - 0.5) * 2.4, v: 520 + R() * 700, r: 7 + R() * 12 }));
  const t0 = 2150;
  const since = (ms - t0) / 1000;
  const drop = (a: number, b: number, x: number, r: number) => {
    const p = seg(ms, a, b);
    return p > 0 && p < 1 ? <Drop x={x} y={lerp(-60, poolY, p * p)} vx={0} vy={900} r={r} color={PAL.mudLight} /> : null;
  };
  const words: { t: string; s: number; size: number; font: string; fill: string }[] = [
    { t: "Percikan", s: 2183, size: 196, font: display, fill: "#F6EEDC" },
    { t: "air", s: 2810, size: 150, font: displayItalic, fill: "#9ADBE8" },
    { t: "kotor", s: 3290, size: 190, font: display, fill: "#D2B672" },
  ];
  const out = E.in(seg(ms, 4350, 4800));
  return (
    <SVG>
      <defs>
        <linearGradient id="t-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10192B" /><stop offset="1" stopColor="#24304A" /></linearGradient>
        <linearGradient id="t-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8C7A52" /><stop offset="1" stopColor="#4A3F2B" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#t-bg)" />
      {Array.from({ length: 26 }, (_, i) => { const q = rng(i * 3 + 1); const x = q() * 1080, y = q() * 900; return <circle key={i} cx={x} cy={y + Math.sin(ms / 900 + i) * 6} r={1.5 + q() * 2.5} fill="#F6EEDC" opacity={0.15 + 0.25 * Math.abs(Math.sin(ms / 700 + i))} />; })}
      <g transform={`translate(0 ${out * 160})`} opacity={1 - out}>
        {/* kolam keruh */}
        <rect x={0} y={poolY} width={1080} height={900} fill="url(#t-w)" />
        <path d={`M 0 ${poolY} ${Array.from({ length: 37 }, (_, i) => `L ${i * 30} ${poolY + Math.sin(i * 0.7 + ms / 420) * 6 * (1 + (ms > 2150 && ms < 3600 ? 1.5 : 0))}`).join(" ")} L 1080 ${poolY} Z`} fill="#A39066" opacity={0.55} />
        <Ripple x={540} y={poolY + 6} p={seg(ms, 750, 1700)} r={260} color="#D9C79A" />
        <Ripple x={540} y={poolY + 6} p={seg(ms, 1650, 2650)} r={340} color="#D9C79A" />
        <Ripple x={540} y={poolY + 6} p={seg(ms, 2150, 3800)} r={720} color="#E9DDB8" w={8} />
        {drop(300, 750, 540, 15)}
        {drop(1180, 1650, 540, 17)}
        {drop(1700, 2150, 540, 34)}
        {/* semburan */}
        {ms > t0 && ms < t0 + 1400 && spray.map((s, i) => {
          const x = 540 + Math.cos(s.a) * s.v * since, y = poolY + Math.sin(s.a) * s.v * since + 1500 * since * since;
          if (y > poolY + 10 && since > 0.1) return null;
          return <Drop key={i} x={x} y={y} vx={Math.cos(s.a) * s.v} vy={Math.sin(s.a) * s.v + 3000 * since} r={s.r} color={i % 3 ? PAL.mudLight : "#CBB982"} />;
        })}
        {/* judul */}
        {[{ y: 700, items: [words[0]] }, { y: 915, items: [words[1], words[2]] }].map((ln, li) => {
          const glyphs: { ch: string; w: (typeof words)[number] | null; i: number }[] = [];
          ln.items.forEach((w, wi) => {
            w.t.split("").forEach((ch, i) => glyphs.push({ ch, w, i }));
            if (wi < ln.items.length - 1) glyphs.push({ ch: " ", w: null, i: 0 });
          });
          let prevOff = 0;
          return (
            <text key={li} x={540} y={ln.y} textAnchor="middle" style={{ whiteSpace: "pre" }}>
              {glyphs.map((g, k) => {
                let off = 0, on = false;
                if (g.w) {
                  const st = ms - g.w.s - g.i * 38;
                  on = st >= 0;
                  off = on ? (1 - clamp(bounce(st, 6, 15), -0.3, 1.3)) * 230 + Math.sin(ms / 380 + k * 0.8) * 3 : 0;
                }
                const dy = off - prevOff;
                prevOff = off;
                return <tspan key={k} dy={dy} fontFamily={g.w?.font ?? display} fontWeight={g.w?.t === "air" ? 700 : 900} fontSize={g.w ? (g.w.t === "air" ? 140 : g.w.size) : 100} fill={g.w?.fill ?? "#fff"} fillOpacity={on ? 1 : 0}>{g.ch}</tspan>;
              })}
            </text>
          );
        })}
        {ms > 3700 && [-90, 30, 170].map((dx, i) => {
          const L = Math.min(150, (ms - 3700 - i * 260) * 0.1);
          return L > 0 ? <path key={i} d={`M ${560 + dx - 6} 940 v ${L} q 6 16 12 0 v ${-L} z`} fill="#B9A472" /> : null;
        })}
      </g>
    </SVG>
  );
};

/* ───────── S2 • BERDOA ───────── */
export const SceneDoa: React.FC<{ ms: number }> = ({ ms }) => {
  const t = ms - 4800;
  const face = faceAt(ms, [[4800, "neutral"], [5600, "pray"], [8300, "worried"]]);
  const med = bounce(t - 150, 6, 12);
  const bubbleT = bounce(ms - 7880, 7, 14);
  return (
    <SVG>
      <Paper color="#FBF1DE" color2="#EBDAB9" />
      <Beam x={540} w={420} bottom={1300} opacity={0.5 * clamp(seg(ms, 5000, 5900))} />
      {/* medalion */}
      <g transform={`translate(540 860) scale(${Math.max(0.001, med)})`}>
        <defs><clipPath id="m-doa"><circle r={330} /></clipPath><radialGradient id="m-g" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor="#FFF4CF" /><stop offset="1" stopColor="#F2D9A0" /></radialGradient></defs>
        <circle r={330} fill="url(#m-g)" />
        <g clipPath="url(#m-doa)">
          <g transform={`rotate(${ms / 40})`} opacity={0.35}>{Array.from({ length: 16 }, (_, i) => <polygon key={i} points="0,0 -40,-340 40,-340" fill="#fff" transform={`rotate(${i * 22.5})`} />)}</g>
          <Figure kind="kita" x={0} y={110} scale={1.12} face={face} ms={ms} handL={[-12, 92]} handR={[12, 92]} tilt={Math.sin(ms / 900) * 1.5} hem={300} />
        </g>
        <circle r={330} fill="none" stroke={PAL.gold} strokeWidth={14} />
        <circle r={346} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={4} />
      </g>
      {/* kilau naik */}
      {Array.from({ length: 12 }, (_, i) => { const q = rng(i + 40); const p = ((ms / 3600 + q()) % 1); const x = 540 + (q() - 0.5) * 700; return <Sparkle key={i} x={x} y={1250 - p * 900} s={10 + q() * 14} rot={ms / 8} opacity={Math.sin(Math.PI * p) * 0.9} />; })}
      <Cloud x={130} y={420} s={1.1} opacity={0.8} />
      <Cloud x={960} y={1130} s={0.9} opacity={0.7} />
      {/* tanda tanya melayang */}
      {["?", "?", "?"].map((q, i) => {
        const s0 = 5710 + i * 260;
        const b = bounce(ms - s0, 6, 13);
        if (ms < s0) return null;
        const pos = [[170, 560], [900, 640], [160, 1140]][i];
        return <text key={i} x={0} y={0} fontFamily={display} fontWeight={900} fontSize={120 + i * 20} fill={PAL.gold} opacity={0.9} textAnchor="middle" transform={`translate(${pos[0]} ${pos[1] + Math.sin(ms / 500 + i) * 10}) rotate(${[-14, 10, -8][i]}) scale(${b})`}>{q}</text>;
      })}
      {/* gelembung pikiran: seseorang */}
      {ms > 7880 && (
        <g transform={`translate(810 520) scale(${Math.max(0.001, bubbleT)})`}>
          <circle cx={-110} cy={190} r={14} fill="#fff" stroke={PAL.ink} strokeWidth={5} />
          <circle cx={-70} cy={140} r={24} fill="#fff" stroke={PAL.ink} strokeWidth={5} />
          <circle r={140} fill="#fff" stroke={PAL.ink} strokeWidth={7} />
          <circle cx={0} cy={-18} r={40} fill="#B7AA94" /><path d="M -78 100 Q 0 20 78 100 Z" fill="#B7AA94" />
          <text y={30} textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={96} fill={PAL.ink} opacity={0.75}>?</text>
        </g>
      )}
    </SVG>
  );
};

/* ───────── S3 • ORANG ITU ───────── */
export const SceneOrang: React.FC<{ ms: number }> = ({ ms }) => {
  const t = ms - 9600;
  const face = faceAt(ms, [[9600, "neutral"], [10300, "annoyed"], [11100, "grumpy"], [13300, "annoyed"], [14800, "grumpy"]]);
  const panel = bounce(t - 300, 6, 12);
  const shake = ms > 14700 ? Math.sin(ms / 22) * 5 * (1 - seg(ms, 14700, 15400)) : 0;
  const pat = kf(ms, [[13400, 1], [14050, 1], [15050, 0.06]], E.io);
  const patCol = pat > 0.55 ? mixC("#E8B63C", "#6FC27A", (pat - 0.55) / 0.45) : mixC("#D6402E", "#E8B63C", pat / 0.55);
  const sticker = (txt: string, s: number, x: number, y: number, rot: number, col: string) => {
    if (ms < s) return null;
    const b = bounce(ms - s, 6, 15);
    const sh = ms - s < 600 ? Math.sin(ms / 28) * 4 * (1 - (ms - s) / 600) : 0;
    return (
      <g transform={`translate(${x + sh} ${y}) rotate(${rot}) scale(${b})`}>
        <text textAnchor="middle" y={8} x={6} fontFamily={display} fontWeight={900} fontSize={94} fill="#000" opacity={0.18} stroke="#000" strokeWidth={18} strokeLinejoin="round">{txt}</text>
        <text textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={94} fill={col} stroke="#fff" strokeWidth={20} strokeLinejoin="round" paintOrder="stroke">{txt}</text>
      </g>
    );
  };
  return (
    <SVG>
      <Paper color="#E9DFCB" color2="#D8CBB0" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${60 + i * 120} 1260 q 30 -60 60 0 t 60 0`} stroke="#CDBFA0" strokeWidth={6} fill="none" opacity={0.5} />)}
      {/* meter kesabaran */}
      <g transform={`translate(${shake} 0)`} opacity={E.out(seg(ms, 13300, 13700))}>
        <text x={190} y={286} fontFamily={display} fontWeight={800} fontSize={40} fill={PAL.inkSoft}>kesabaran</text>
        <rect x={190} y={306} width={700} height={52} rx={26} fill="#fff" stroke={PAL.ink} strokeWidth={6} />
        <rect x={198} y={314} width={Math.max(28, 684 * pat)} height={36} rx={18} fill={patCol} />
        {pat < 0.2 && <g><Anger x={930} y={330} s={1.1} rot={ms / 6} /></g>}
      </g>
      {/* panel tokoh */}
      <g transform={`translate(540 880) rotate(${-2 + Math.sin(ms / 700) * 0.6}) scale(${Math.max(0.001, panel)})`}>
        <rect x={-372} y={-420} width={744} height={870} rx={60} fill="#000" opacity={0.12} transform="translate(10 18)" />
        <rect x={-372} y={-420} width={744} height={870} rx={60} fill="#fff" />
        <defs><clipPath id="p-or"><rect x={-352} y={-400} width={704} height={830} rx={46} /></clipPath></defs>
        <g clipPath="url(#p-or)">
          <rect x={-352} y={-400} width={704} height={830} fill="#EBC9A0" />
          <circle cx={0} cy={-60} r={290} fill="#F4D9B0" />
          <Figure kind="orang" x={0} y={140} scale={1.15} face={face} ms={ms} handL={[72, 126]} handR={[-72, 150]} hem={330} bob={1.6} tilt={Math.sin(ms / 340) * 2} />
          {ms > 11300 && <Anger x={190} y={-290} s={1.3 + 0.12 * Math.sin(ms / 90)} rot={Math.sin(ms / 120) * 6} />}
          {/* uap */}
          {ms > 12400 && [-1, 1].map((sd) => Array.from({ length: 3 }, (_, i) => {
            const p = ((ms / 900 + i / 3) % 1);
            return <circle key={sd * 10 + i} cx={sd * (130 + p * 40)} cy={-170 - p * 150} r={12 + p * 26} fill="#fff" opacity={(1 - p) * 0.7} />;
          }))}
        </g>
      </g>
      {sticker("menjengkelkan", 11120, 540, 410, -5, PAL.coral)}
      {sticker("menyebalkan", 12150, 560, 1330, 4, "#8A5AC4")}
    </SVG>
  );
};

/* ───────── S4 • KISAH (buku) ───────── */
export const SceneBuku: React.FC<{ ms: number }> = ({ ms }) => {
  const t = ms - 16000;
  const pop = bounce(t - 100, 6, 12);
  const flip = (a: number) => E.io(seg(ms, a, a + 520));
  const f1 = flip(16700), f2 = flip(17450);
  const med = bounce(ms - 18050, 5, 11);
  const bookY = 1010 + E.io(seg(ms, 18000, 18700)) * 70;
  const face = faceAt(ms, [[16000, "calm"], [19000, "happy"]]);
  const words = [["Santa", 18560], ["Teresia", 19000], ["dari", 19760], ["Lisieux", 19930]] as const;
  const page = (side: number, k = 0) => (
    <g transform={`scale(${side} 1)`}>
      <path d="M0 -190 Q 160 -230 330 -180 L 330 190 Q 160 150 0 200 Z" fill="#FFFBF0" stroke="#D8C7A0" strokeWidth={4} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={36} y={-130 + i * 40 + k} width={i % 3 === 2 ? 150 : 230 - (i % 2) * 24} height={9} rx={4} fill="#D9CBAA" />)}
    </g>
  );
  return (
    <SVG>
      <Paper color="#F8E3D0" color2="#EACBB0" />
      <Beam x={540} w={380} bottom={1500} opacity={0.35 * seg(ms, 17800, 18600)} />
      {/* medalion tokoh */}
      {ms > 18050 && (
        <g transform={`translate(540 640) scale(${Math.max(0.001, med)})`}>
          <defs><clipPath id="m-bk"><circle r={250} /></clipPath></defs>
          {Array.from({ length: 10 }, (_, i) => <Rose key={i} x={Math.cos((i / 10) * 6.283 + ms / 2500) * 290} y={Math.sin((i / 10) * 6.283 + ms / 2500) * 290} s={0.62 + 0.08 * Math.sin(ms / 400 + i)} rot={i * 40} color={i % 2 ? PAL.rose : "#F2B3BE"} />)}
          <circle r={250} fill="#FFF1D2" />
          <g clipPath="url(#m-bk)"><Figure kind="teresia" x={0} y={78} scale={0.86} face={face} ms={ms} hem={300} noBody={false} handL={[-80, 160]} handR={[80, 160]} /></g>
          <circle r={250} fill="none" stroke={PAL.gold} strokeWidth={12} />
        </g>
      )}
      {/* buku */}
      <g transform={`translate(540 ${bookY}) scale(${Math.max(0.001, pop) * (ms > 18000 ? 0.85 : 1)})`}>
        <ellipse cx={0} cy={230} rx={360} ry={34} fill="#000" opacity={0.14} />
        <path d="M -350 -170 Q 0 -250 350 -170 L 360 220 Q 0 160 -360 220 Z" fill="#8F4A3A" />
        {page(-1)}
        {page(1)}
        {/* halaman terbalik */}
        <g transform={`scale(${f1 < 1 ? 1 - 2 * f1 : -1} 1)`} opacity={f1 > 0 && f1 < 1 ? 1 : 0}>{page(1, 6)}</g>
        <g transform={`scale(${f2 < 1 ? 1 - 2 * f2 : -1} 1)`} opacity={f2 > 0 && f2 < 1 ? 1 : 0}>{page(1, 12)}</g>
        <path d="M0 -196 L0 206" stroke="#C9B58A" strokeWidth={6} />
      </g>
      {/* pita nama */}
      {ms > 18500 && (
        <g transform={`translate(540 1365)`}>
          <g transform={`scale(${E.back(seg(ms, 18500, 18900))} 1)`}>
            <path d="M -400 -52 H 400 L 440 0 L 400 52 H -400 L -440 0 Z" fill="#5E3A1F" />
            <path d="M -400 -42 H 400 L 424 0 L 400 42 H -400 L -424 0 Z" fill="#7B4F2E" />
          </g>
          <text textAnchor="middle" y={16} fontFamily={displayItalic} fontWeight={800} fontSize={52} fill="#FBEFD2">
            {words.map(([w, s], i) => <tspan key={w} fillOpacity={ms >= s ? 1 : 0} dx={i ? 14 : 0}>{w}</tspan>)}
          </text>
        </g>
      )}
      {Array.from({ length: 8 }, (_, i) => { const q = rng(i + 70); const p = ((ms / 4000 + q()) % 1); return ms > 18000 ? <Petal key={i} x={160 + q() * 760 + Math.sin(ms / 500 + i) * 30} y={300 + p * 1000} s={1.3} rot={ms / 5 + i * 50} color={i % 2 ? PAL.rose : "#F7C2CC"} opacity={Math.sin(Math.PI * p)} /> : null; })}
    </SVG>
  );
};
export { Heart, Sweat, Gear, Splat };
