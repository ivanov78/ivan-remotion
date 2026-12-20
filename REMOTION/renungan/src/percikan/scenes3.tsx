import React from "react";
import { Figure, faceAt, mixFace, MOOD } from "./figure";
import { Anger, Beam, Bubble, Cloud, Gear, Heart, Paper, Petal, Ripple, Rose, Sparkle, Speech, Splat, Sweat, Drop } from "./props";
import { display, displayItalic } from "./fonts";
import { E, PAL, bounce, clamp, kf, lerp, mixC, rng, seg } from "./util";

const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

/* ───────── S6 • KUDUS = LUAR BIASA ───────── */
export const SceneKudus: React.FC<{ ms: number }> = ({ ms }) => {
  const steps = Array.from({ length: 7 }, (_, i) => ({ x: 30 + i * 140, top: 1310 - i * 132, s: 56500 + i * 300 }));
  const hop = (ms: number) => {
    // posisi tokoh melompati anak tangga setelah "harus melakukan"
    const n = [0, 59700, 60050, 60400, 60750, 61100];
    let idx = 0;
    for (let i = 1; i < n.length; i++) if (ms >= n[i]) idx = i;
    const t0 = n[idx], p = idx === 0 ? 0 : clamp((ms - t0) / 300);
    const a = Math.min(idx, 6) - 1 < 0 ? 0 : idx - 1, b = idx;
    const fromS = steps[Math.max(0, a)], toS = steps[Math.min(6, b)];
    const x = lerp(fromS.x + 70, toS.x + 70, E.io(p)), y = lerp(fromS.top, toS.top, E.io(p)) - Math.sin(Math.PI * p) * 70;
    return { x, y };
  };
  const pos = hop(ms);
  const face = faceAt(ms, [[55900, "worried"], [58760, "sad"], [59700, "annoyed"], [61250, "surprised"]]);
  const halo = E.out(seg(ms, 59000, 59800));
  const burst = seg(ms, 61450, 62500);
  const stamp = bounce(ms - 61300, 6, 14);
  return (
    <SVG>
      <defs>
        <linearGradient id="k-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FCE0B0" /><stop offset="1" stopColor="#F8EEDA" /></linearGradient>
        <radialGradient id="k-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF1B8" stopOpacity={1} /><stop offset="1" stopColor="#FFF1B8" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#k-bg)" />
      <Cloud x={220} y={380} s={1.3} opacity={0.85} /><Cloud x={620} y={250} s={0.9} opacity={0.7} /><Cloud x={900} y={900} s={1} opacity={0.7} />
      {/* cahaya puncak */}
      <g transform="translate(940 370)" opacity={halo}>
        <circle r={300 + Math.sin(ms / 200) * 10} fill="url(#k-halo)" />
        <g transform={`rotate(${ms / 30})`} opacity={0.5}>{Array.from({ length: 12 }, (_, i) => <polygon key={i} points="0,0 -26,-270 26,-270" fill="#FFF6D2" transform={`rotate(${i * 30})`} />)}</g>
        <ellipse cx={0} cy={0} rx={96} ry={32} fill="none" stroke={PAL.gold} strokeWidth={16} transform="translate(0 -20)" />
        <ellipse cx={0} cy={0} rx={96} ry={32} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={4} transform="translate(0 -26)" />
      </g>
      {/* tangga */}
      {steps.map((st, i) => {
        const b = bounce(ms - st.s, 7, 14);
        if (ms < st.s) return null;
        const dy = (1 - clamp(b, 0, 1.2)) * 260;
        return (
          <g key={i} transform={`translate(0 ${dy})`}>
            <rect x={st.x} y={st.top} width={142} height={1500 - st.top} fill={mixC("#E9C98A", "#D4A95A", i / 6)} />
            <rect x={st.x} y={st.top} width={142} height={22} fill="#F8E3B0" />
            <rect x={st.x} y={st.top} width={142} height={1500 - st.top} fill="none" stroke="#B98A3E" strokeOpacity={0.3} strokeWidth={3} />
          </g>
        );
      })}
      {/* tokoh */}
      {ms > 56000 && (() => {
        const sweat = ms > 58700 && ms < 61200;
        const lift = ms > 59600 && ms < 61300;
        return (
          <g>
            <Figure kind="kita" x={pos.x} y={pos.y - 560 * 0.42 + 6} scale={0.42} face={face} ms={ms} handL={lift ? [-250, 130 + Math.sin(ms / 70) * 30] : null} handR={lift ? [250, 130 - Math.sin(ms / 70) * 30] : null} tilt={lift ? -4 : 0} />
            {sweat && <Sweat x={pos.x + 50} y={pos.y - 290 + ((ms / 6) % 20)} s={0.9} />}
          </g>
        );
      })()}
      {/* kata KUDUS */}
      {ms > 59100 && (
        <g transform={`translate(520 ${250}) rotate(-5) scale(${Math.max(0.001, bounce(ms - 59100, 6, 14))})`}>
          <text textAnchor="middle" y={8} x={6} fontFamily={displayItalic} fontWeight={800} fontSize={130} fill="#000" opacity={0.12} stroke="#000" strokeWidth={16}>kudus</text>
          <text textAnchor="middle" fontFamily={displayItalic} fontWeight={800} fontSize={130} fill={PAL.gold} stroke="#fff" strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">kudus</text>
        </g>
      )}
      {/* luar biasa! */}
      {ms > 61250 && (
        <g transform={`translate(470 900) rotate(-6)`}>
          <g transform={`scale(${Math.max(0.001, stamp)})`}>
            <polygon points={Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.283, r = i % 2 ? 300 : 380; return `${Math.cos(a) * r * 1.05},${Math.sin(a) * r * 0.6}`; }).join(" ")} fill={PAL.coral} stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
            <text textAnchor="middle" y={-12} fontFamily={display} fontWeight={900} fontSize={128} fill="#fff">luar</text>
            <text textAnchor="middle" y={112} fontFamily={display} fontWeight={900} fontSize={128} fill="#FFF1B8">biasa!</text>
          </g>
        </g>
      )}
      {burst > 0 && burst < 1 && Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * 6.283, d = 80 + 520 * E.out(burst);
        return <Sparkle key={i} x={470 + Math.cos(a) * d * 1.1} y={900 + Math.sin(a) * d * 0.75 + 60 * burst * burst} s={(i % 3 ? 16 : 26) * (1 - burst * 0.6)} rot={burst * 180} color={i % 2 ? PAL.gold : PAL.coral} opacity={1 - burst} />;
      })}
    </SVG>
  );
};

/* ───────── S7 • SETIAP HARI ───────── */
export const SceneCalendar: React.FC<{ ms: number }> = ({ ms }) => {
  const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  const hits = days.map((_, i) => 65300 + i * 170);
  const face = faceAt(ms, [[62600, "neutral"], [65300, "wince"], [66100, "annoyed"], [66850, "wince"]]);
  const big = seg(ms, 66850, 67500);
  return (
    <SVG>
      <Paper color="#F8F0DE" color2="#EADFC6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M 0 ${220 + i * 140} H 1080`} stroke="#E0D2B2" strokeWidth={3} />)}
      {ms > 63100 && (
        <g transform={`translate(540 430) rotate(-3) scale(${Math.max(0.001, bounce(ms - 63100, 6, 13))})`}>
          <text textAnchor="middle" fontFamily={displayItalic} fontWeight={800} fontSize={150} fill={PAL.ink}>setiap</text>
          <text textAnchor="middle" y={150} fontFamily={display} fontWeight={900} fontSize={170} fill={PAL.coral}>hari</text>
        </g>
      )}
      {days.map((d, i) => {
        const s0 = 63150 + i * 150;
        if (ms < s0) return null;
        const b = bounce(ms - s0, 6, 13);
        const cx = 540 + (i - 3) * 148;
        const hit = hits[i];
        const wob = ms > hit && ms < hit + 400 ? Math.sin((ms - hit) / 25) * 4 * (1 - (ms - hit) / 400) : 0;
        const q = rng(i + 31);
        return (
          <g key={d} transform={`translate(${cx} ${790 - (1 - clamp(b, 0, 1.2)) * 500 + wob}) rotate(${wob})`}>
            <rect x={-64} y={-100} width={128} height={200} rx={22} fill="#000" opacity={0.12} transform="translate(5 9)" />
            <rect x={-64} y={-100} width={128} height={200} rx={22} fill="#fff" />
            <path d="M -64 -78 a22 22 0 0 1 22 -22 h84 a22 22 0 0 1 22 22 v22 h-128 Z" fill={i > 4 ? PAL.coral : PAL.waterDeep} />
            <text y={-62} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={34} fill="#fff">{d}</text>
            <text y={46} textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={76} fill={PAL.ink} opacity={0.8}>{i + 1}</text>
            {ms >= hit + 260 && <Splat x={(q() - 0.5) * 40} y={10 + q() * 40} r={30 + q() * 20} seed={i + 2} p={seg(ms, hit + 260, hit + 420)} color={PAL.mud} drip={Math.min(40, (ms - hit - 260) * 0.03)} />}
          </g>
        );
      })}
      {/* tetes jatuh */}
      {hits.map((h, i) => {
        const p = seg(ms, h, h + 260);
        const cx = 540 + (i - 3) * 148;
        return p > 0 && p < 1 ? <Drop key={i} x={cx} y={lerp(-60, 700, p * p)} vx={0} vy={1100} r={18} color={PAL.mud} /> : null;
      })}
      {/* tokoh */}
      {ms > 63400 && <Figure kind="kita" x={540} y={1130} scale={0.55} face={face} ms={ms} hem={330} tilt={Math.sin(ms / 160) * (ms > 65300 && ms < 67000 ? 5 : 1)}>
        {ms > 65500 && <Splat x={-40} y={-120} r={20} seed={3} p={seg(ms, 65500, 65700)} drip={Math.min(40, (ms - 65500) * 0.02)} />}
        {ms > 66200 && <Splat x={50} y={-170} r={22} seed={8} p={seg(ms, 66200, 66400)} drip={0} />}
      </Figure>}
      {big > 0 && <g opacity={0.92 * (1 - seg(ms, 67500, 67900))}><Splat x={540} y={940} r={520 * E.out(big)} seed={21} p={1} color={PAL.mud} /></g>}
    </SVG>
  );
};

/* ───────── S8 • TIGA PERCIKAN ───────── */
export const SceneCards: React.FC<{ ms: number }> = ({ ms }) => {
  const cards = [
    { s: 68150, hit: 69450, y: 440, label: "komentar", dir: -1 },
    { s: 70050, hit: 71550, y: 830, label: "sikap", dir: 1 },
    { s: 72450, hit: 74100, y: 1220, label: "perkataan", dir: -1 },
  ];
  const icon = (i: number, c: (typeof cards)[0]) => {
    const since = ms - c.hit;
    const sh = since > 0 && since < 450 ? Math.sin(since / 22) * 7 * (1 - since / 450) : 0;
    if (i === 0) return (
      <g transform={`translate(${-290 + sh} 0)`}>
        <rect x={-78} y={-120} width={156} height={240} rx={26} fill="#2E3440" />
        <rect x={-66} y={-100} width={132} height={196} rx={12} fill="#fff" />
        <Speech x={4} y={-44} w={110} h={58} tail={[-24, 22]} fill="#E9EEF2" stroke="#2E3440"><rect x={-36} y={-8} width={70} height={7} rx={3} fill="#9AA7B2" /><rect x={-36} y={8} width={44} height={7} rx={3} fill="#9AA7B2" /></Speech>
        <g transform="translate(0 52)"><circle r={30} fill="#D6402E" /><path d="M -14 -6 L 14 -6 M -10 12 Q 0 0 10 12" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" /></g>
      </g>
    );
    if (i === 1) return (
      <g transform={`translate(${-290 + sh} 0)`}>
        <defs><clipPath id="c-sk"><circle r={118} /></clipPath></defs>
        <circle r={122} fill="#fff" stroke={PAL.ink} strokeWidth={6} />
        <g clipPath="url(#c-sk)"><rect x={-120} y={-120} width={240} height={240} fill="#E8D3B5" /><Figure kind="orang" x={0} y={78} scale={0.62} face={{ ...MOOD.annoyed, lx: Math.cos(ms / 180) * 0.9, ly: -0.9 + Math.sin(ms / 180) * 0.2 }} ms={ms} handL={[70, 126]} handR={[-70, 150]} hem={260} /></g>
      </g>
    );
    const crack = seg(ms, c.hit - 100, c.hit + 200);
    return (
      <g transform={`translate(${-290 + sh} 0)`}>
        <polygon points={Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * 6.283, r = k % 2 ? 64 : 118; return `${Math.cos(a) * r - 10},${Math.sin(a) * r - 10}`; }).join(" ")} fill="#8A5AC4" stroke={PAL.ink} strokeWidth={5} strokeLinejoin="round" />
        <text x={-10} y={10} textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={60} fill="#fff">!?</text>
        <g transform={`translate(72 62)`}>
          <Heart x={-crack * 5} y={0} s={1.5} color={PAL.rose} rot={-crack * 6} />
          {crack > 0 && <path d="M -2 -28 L 6 -10 L -6 0 L 4 18" stroke={PAL.ink} strokeWidth={5} fill="none" strokeLinecap="round" opacity={crack} />}
        </g>
      </g>
    );
  };
  return (
    <SVG>
      <Paper color="#E5E4E6" color2="#CFCBD0" grain={0.12} />
      {cards.map((c, i) => {
        if (ms < c.s) return null;
        const b = bounce(ms - c.s, 6, 12);
        const dx = (1 - clamp(b, 0, 1.15)) * 900 * c.dir;
        const since = ms - c.hit;
        return (
          <g key={i} transform={`translate(${540 + dx} ${c.y})`}>
            <rect x={-440} y={-150} width={880} height={300} rx={48} fill="#000" opacity={0.13} transform="translate(8 14)" />
            <rect x={-440} y={-150} width={880} height={300} rx={48} fill="#FFFDF7" />
            <rect x={-440} y={-150} width={24} height={300} rx={12} fill={PAL.coral} />
            {icon(i, c)}
            <text x={-150} y={30} fontFamily={display} fontWeight={900} fontSize={i === 2 ? 92 : 100} fill={PAL.ink}>{c.label}</text>
            {since > 0 && <Splat x={372} y={74 - i * 6} r={52} seed={i * 5 + 3} p={seg(ms, c.hit, c.hit + 200)} color={PAL.mud} drip={Math.min(70, since * 0.04)} />}
          </g>
        );
      })}
    </SVG>
  );
};

/* ───────── S9 • MINTA ORANG LAIN DIUBAH ───────── */
export const ScenePray: React.FC<{ ms: number }> = ({ ms }) => {
  const pop = bounce(ms - 75150, 6, 12);
  const bub = bounce(ms - 76000, 5, 11);
  const hits = [77900, 78550, 79250];
  const strike = (t: number) => {
    const w = kf(ms, [[t - 420, 0], [t - 60, 1], [t, 0.0], [t + 260, 0]], E.io);
    return w;
  };
  const hamAng = Math.max(...hits.map((t) => (ms > t - 420 && ms < t + 260 ? -55 * strike(t) * (ms < t ? 1 : 0) + (ms >= t ? 8 * (1 - seg(ms, t, t + 260)) : 0) : 0)), -80) ;
  const hitAmt = Math.max(...hits.map((t) => (ms >= t ? Math.exp(-(ms - t) / 140) : 0)));
  const oFace = mixFace(faceAt(ms, [[75000, "grumpy"], [79600, "annoyed"]]), MOOD.wince, clamp(hitAmt));
  const tagT = bounce(ms - 79500, 6, 13);
  return (
    <SVG>
      <Paper color="#FBE4CC" color2="#EBC9A8" />
      <Beam x={700} w={380} bottom={900} opacity={0.5 * seg(ms, 77000, 77900)} />
      {/* rantai gelembung */}
      {ms > 76000 && [[430, 880, 18], [480, 810, 28], [545, 735, 40]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={(r as number) * clamp(bounce(ms - 76000 - i * 120, 6, 12), 0, 1.2)} fill="#fff" stroke={PAL.ink} strokeWidth={5} />)}
      {/* gelembung besar */}
      <g transform={`translate(720 480) scale(${Math.max(0.001, bub)})`}>
        <defs><clipPath id="pr-b"><circle r={270} /></clipPath></defs>
        <circle r={270} fill="#fff" stroke={PAL.ink} strokeWidth={8} />
        <g clipPath="url(#pr-b)">
          <circle r={270} fill="#FFF3DC" />
          <g transform={`rotate(${ms / 50})`} opacity={0.3}>{Array.from({ length: 14 }, (_, i) => <polygon key={i} points="0,0 -30,-300 30,-300" fill="#fff" transform={`rotate(${i * 25.7})`} />)}</g>
          <g transform={`translate(${-hitAmt * 6} ${hitAmt * 12})`}>
            <Figure kind="orang" x={0} y={140} scale={0.9} face={oFace} ms={ms} handL={[72, 126]} handR={[-72, 150]} hem={330} />
          </g>
          {/* palu */}
          {ms > 77200 && (
            <g transform={`translate(190 -150) rotate(${hamAng})`}>
              <rect x={-12} y={0} width={24} height={200} rx={8} fill="#9C6B3C" transform="rotate(10) translate(0 -40)" />
              <rect x={-70} y={-40} width={140} height={64} rx={14} fill="#8E98A4" transform="rotate(10)" />
              <rect x={-70} y={-40} width={140} height={20} rx={10} fill="#B9C2CC" transform="rotate(10)" />
            </g>
          )}
          {hits.map((t, i) => ms >= t && ms < t + 400 ? <g key={i}>{Array.from({ length: 5 }, (_, k) => { const a = -0.6 + (k / 5) * 3.6, d = 30 + 110 * E.out((ms - t) / 400); return <Sparkle key={k} x={-30 + Math.cos(a - 1) * d} y={-250 + Math.sin(a - 1) * d} s={16 * (1 - (ms - t) / 400) + 4} rot={k * 40} color={k % 2 ? PAL.gold : "#fff"} />; })}</g> : null)}
        </g>
        <circle r={270} fill="none" stroke={PAL.ink} strokeWidth={8} />
        {/* roda gigi */}
        {ms > 76800 && [[-250, 210, 48, 1], [-160, 290, 32, -1.6], [255, 190, 40, -1.2], [190, 280, 28, 2]].map(([x, y, r, k], i) => (
          <Gear key={i} x={x as number} y={y as number} r={(r as number) * Math.min(1, bounce(ms - 76800 - i * 100, 6, 12))} rot={(ms / 14) * (k as number)} color={i % 2 ? "#C9A24A" : "#9A8A6A"} />
        ))}
      </g>
      {/* label orang lain */}
      {ms > 79500 && (
        <g transform={`translate(800 860) rotate(4) scale(${Math.max(0.001, tagT)})`}>
          <text textAnchor="middle" y={8} x={5} fontFamily={display} fontWeight={900} fontSize={84} fill="#000" opacity={0.18} stroke="#000" strokeWidth={16}>orang lain</text>
          <text textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={84} fill={PAL.coral} stroke="#fff" strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">orang lain</text>
        </g>
      )}
      {/* kita berdoa */}
      <g transform={`translate(0 ${(1 - clamp(pop, 0, 1.1)) * 700})`}>
        <ellipse cx={310} cy={1370} rx={290} ry={30} fill="#000" opacity={0.1} />
        <Figure kind="kita" x={310} y={1040} scale={1.0} face={faceAt(ms, [[75000, "pray"], [79400, "pray"]])} ms={ms} handL={[-14, 96]} handR={[14, 96]} hem={330} tilt={Math.sin(ms / 700) * 2} />
      </g>
    </SVG>
  );
};

/* ───────── S10 • CERMIN AIR ───────── */
export const SceneBasin: React.FC<{ ms: number }> = ({ ms }) => {
  const R = 340, CX = 540, CY = 820;
  const clear = E.io(seg(ms, 80600, 83600));
  const water = mixC("#6F6040", "#235F78", clear);
  const water2 = mixC("#8A7A55", "#3A93AC", clear);
  const orangA = E.io(seg(ms, 85200, 86200)) * (1 - E.io(seg(ms, 91800, 92700)));
  const kitaA = E.io(seg(ms, 91900, 92800));
  const faceKita = faceAt(ms, [[91800, "grumpy"], [93300, "annoyed"], [93900, "calm"], [94700, "happy"]], 500);
  const faceOrang = faceAt(ms, [[85000, "grumpy"]]);
  const wob = (k: number) => Math.sin(ms / 160 + k) * (1.5 + 14 * Math.exp(-Math.max(0, ms - 91750) / 900) * (ms > 91750 ? 1 : 0) + (ms > 90300 && ms < 91750 ? 3 : 0));
  const drop = seg(ms, 91000, 91750);
  const aura = E.out(seg(ms, 93300, 95000));
  const title = E.out(seg(ms, 96600, 97500));
  return (
    <SVG>
      <defs>
        <linearGradient id="b-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1A27" /><stop offset="1" stopColor="#1B3446" /></linearGradient>
        <radialGradient id="b-w" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor={water2} /><stop offset="1" stopColor={water} /></radialGradient>
        <clipPath id="b-clip"><circle cx={CX} cy={CY} r={R} /></clipPath>
        <radialGradient id="b-aura" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.9} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#b-bg)" />
      {Array.from({ length: 30 }, (_, i) => { const q = rng(i + 5); return <circle key={i} cx={q() * 1080} cy={q() * 1300} r={1.5 + q() * 2.2} fill="#F6EEDC" opacity={0.12 + 0.3 * Math.abs(Math.sin(ms / 800 + i))} />; })}
      {/* bejana */}
      <circle cx={CX} cy={CY + 14} r={R + 56} fill="#000" opacity={0.25} />
      <circle cx={CX} cy={CY} r={R + 46} fill="#6E6150" />
      <circle cx={CX} cy={CY} r={R + 46} fill="none" stroke="#A39278" strokeWidth={8} />
      <circle cx={CX} cy={CY} r={R + 12} fill="#4B4236" />
      <circle cx={CX} cy={CY} r={R} fill="url(#b-w)" />
      <g clipPath="url(#b-clip)">
        {/* pantulan */}
        <g opacity={orangA * 0.95} transform={`translate(${wob(1)} ${wob(2)}) rotate(${wob(3) * 0.3} ${CX} ${CY})`}>
          <Figure kind="orang" x={CX} y={CY + 170} scale={1.2} face={faceOrang} ms={ms} handL={[72, 126]} handR={[-72, 150]} hem={330} />
          {ms > 88200 && [[-210, -70, 54], [220, 40, 44], [-170, 200, 36]].map(([x, y, r], i) => <Gear key={i} x={CX + (x as number)} y={CY + (y as number)} r={r as number} rot={ms / 12 * (i % 2 ? -1 : 1)} color="#D9C27A" />)}
        </g>
        <g opacity={kitaA} transform={`translate(${wob(4)} ${wob(5)})`}>
          {aura > 0 && <circle cx={CX} cy={CY - 20} r={300} fill="url(#b-aura)" opacity={aura} />}
          <Figure kind="kita" x={CX} y={CY + 170} scale={1.2} face={faceKita} ms={ms} hem={330} />
          {aura > 0.3 && Array.from({ length: 9 }, (_, i) => <Sparkle key={i} x={CX + Math.cos(i * 0.7 + ms / 900) * (230 + (i % 3) * 25)} y={CY - 40 + Math.sin(i * 0.7 + ms / 900) * 200} s={9 + (i % 4) * 5} rot={ms / 10} opacity={aura * (0.5 + 0.5 * Math.sin(ms / 200 + i))} />)}
        </g>
        {/* kilau permukaan */}
        <ellipse cx={CX - 120} cy={CY - 220} rx={150} ry={40} fill="#fff" opacity={0.07 + 0.08 * clear} transform={`rotate(-16 ${CX} ${CY})`} />
        {/* riak */}
        <Ripple x={CX} y={CY} p={seg(ms, 80700, 82600)} r={300} squash={1} color="#EEE0B4" />
        <Ripple x={CX} y={CY} p={seg(ms, 91750, 94000)} r={560} squash={1} color="#fff" w={9} />
        <Ripple x={CX} y={CY} p={seg(ms, 92000, 95000)} r={420} squash={1} color="#FFE9A8" w={7} />
        <Ripple x={CX} y={CY} p={seg(ms, 94600, 97200)} r={380} squash={1} color="#FFE9A8" w={5} />
        {/* tanda tanya di air */}
        {ms > 82400 && ms < 91000 && (
          <text x={CX} y={CY + 60 - Math.min(40, (ms - 82400) / 60)} textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={300} fill="#FFE9A8" opacity={Math.min(0.9, (ms - 82400) / 600) * (1 - seg(ms, 84300, 85600)) * (0.8 + 0.2 * Math.sin(ms / 200))}>?</text>
        )}
      </g>
      {/* tetes cahaya jatuh */}
      {drop > 0 && drop < 1 && (<g><Beam x={CX} w={80} bottom={CY - 40} opacity={0.5 * drop} color="#FFE9A8" /><Drop x={CX} y={lerp(-80, CY, drop * drop)} vx={0} vy={1500} r={26} color="#FFE9A8" /></g>)}
      {/* kata kita */}
      {ms > 94500 && (
        <g transform={`translate(540 1330) scale(${Math.max(0.001, bounce(ms - 94500, 6, 13))})`} opacity={1 - 0.0 * title}>
          <text textAnchor="middle" fontFamily={displayItalic} fontWeight={800} fontSize={150} fill={PAL.gold} stroke="#1B3446" strokeWidth={0}>kita</text>
        </g>
      )}
      {ms > 96600 && (
        <g opacity={title} transform={`translate(540 1560)`}>
          <text textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={54} fill="#F6EEDC" letterSpacing={2}>Percikan air kotor</text>
          <Sparkle x={-300} y={-16} s={16} color={PAL.gold} /><Sparkle x={310} y={-16} s={16} color={PAL.gold} />
        </g>
      )}
      {Array.from({ length: 0 }, () => null)}
    </SVG>
  );
};
export { Bubble, Cloud, Rose, Anger, Petal };
