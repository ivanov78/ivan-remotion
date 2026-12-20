import React from "react";
import { Figure, faceAt } from "../percikan/figure";
import { Ripple, Sparkle } from "../percikan/props";
import { E, bounce, clamp, kf, lerp, rng, seg } from "../percikan/util";
import { serif, serifItalic } from "./fonts";
import { Compass } from "./scenesA";
import { Land, MP, camT } from "./world";

type V = [number, number];
const hk = (ms: number, keys: [number, V][]): V => [kf(ms, keys.map(([t, v]) => [t, v[0]] as [number, number])), kf(ms, keys.map(([t, v]) => [t, v[1]] as [number, number]))];

const star = (r: number, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.283 - 1.5708, rr = i % 2 ? r * 0.42 : r; return `${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(" ");

const Vig: React.FC<{ id: string; x: number; y: number; s: number; label: string; ms: number; kind: 0 | 1 | 2 }> = ({ id, x, y, s, label, ms, kind }) => {
  const R = 150;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.001, s)})`}>
      <defs><clipPath id={id}><circle r={R} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {kind === 0 && (<g>
          <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#2A2358" />
          <g transform={`translate(0 -60) rotate(${Math.sin(ms / 600) * 4})`}><polygon points={star(66)} fill={MP.gold} /><polygon points={star(100)} fill={MP.goldSoft} opacity={0.25} /></g>
          <path d="M -140 150 L -140 70 Q 0 10 140 70 L 140 150 Z" fill="#17143A" />
          <polygon points="-90,70 0,10 90,70" fill="#5A3E2A" /><rect x={-70} y={70} width={140} height={80} fill="#3E2C20" />
          <rect x={-22} y={96} width={44} height={26} rx={6} fill={MP.gold} /><circle cy={90} r={30} fill="#FFE9A8" opacity={0.5} />
        </g>)}
        {kind === 1 && (<g>
          <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#F2C07B" />
          <circle cx={70} cy={-70} r={34} fill="#FFF0C4" />
          <polygon points="-110,90 -20,-30 70,90" fill="#C98E4A" /><polygon points="-20,90 50,0 120,90" fill="#B27A3A" />
          <rect x={-R} y={90} width={2 * R} height={60} fill="#E0A862" />
          <g transform="translate(-90 70)"><rect x={-3} y={0} width={6} height={60} fill="#6B4A2A" /><path d="M0 0 Q -34 -14 -44 10 M0 0 Q 34 -14 46 10 M0 0 Q -10 -36 -26 -30 M0 0 Q 12 -36 28 -28" stroke="#3E7A4E" strokeWidth={8} fill="none" strokeLinecap="round" /></g>
        </g>)}
        {kind === 2 && (<g>
          <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#3A2A5C" />
          <circle cy={-20} r={96} fill="#E7A1B8" opacity={0.28} />
          <path d="M -150 110 Q -40 40 150 100 L 150 150 L -150 150 Z" fill="#17143A" />
          <rect x={-9} y={-96} width={18} height={190} fill="#120F2C" /><rect x={-48} y={-56} width={96} height={18} fill="#120F2C" />
        </g>)}
        <circle r={R} fill="none" stroke="#CFC6E0" strokeOpacity={0.45} strokeWidth={30} />
      </g>
      <circle r={R + 6} fill="none" stroke={MP.cream} strokeOpacity={0.7} strokeWidth={4} strokeDasharray="14 10" />
      <text y={R + 62} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={58} fill={MP.cream} stroke="#14122E" strokeWidth={9} paintOrder="stroke" opacity={0.95}>{label}</text>
    </g>
  );
};

/* ───────── S3–S6 • DUNIA MARIA ───────── */
export const SceneMaria: React.FC<{ ms: number }> = ({ ms }) => {
  const cx = kf(ms, [[13100, 540], [18200, 540], [21600, 540], [23200, 540]]);
  const cy = kf(ms, [[13100, 960], [16000, 940], [18200, 790], [21600, 790], [23200, 900], [38400, 880], [41700, 940], [43200, 930]]);
  const z = kf(ms, [[13100, 1.0], [16000, 1.0], [18200, 1.38], [21600, 1.38], [23200, 0.95], [38400, 0.98], [41700, 1.2], [43200, 1.22]]);
  const fog = kf(ms, [[13100, 0.2], [22100, 0.2], [25200, 0.92], [41500, 0.92], [43100, 0.55]]);
  const litN = kf(ms, [[13100, 0], [16000, 1.1], [18000, 2.2], [38400, 2.2], [39200, 3.3], [40000, 4.4], [40800, 5.6], [41660, 8], [43200, 9]]);
  const dawn = kf(ms, [[13100, 0], [41600, 0.05], [43100, 0.3]]);
  const face = faceAt(ms, [[13100, "neutral"], [14400, "calm"], [18000, "pray"], [22000, "calm"], [23200, "worried"], [38360, "neutral"], [39300, "happy"], [41660, "happy"]], 500);
  const hl = hk(ms, [[13100, [-200, 262]], [17800, [-200, 262]], [18240, [-14, 96]], [22100, [-14, 96]], [22700, [-150, 335]], [38400, [-150, 335]], [39200, [-190, 285]]]);
  const hr = hk(ms, [[13100, [200, 262]], [17800, [200, 262]], [18240, [14, 96]], [22100, [14, 96]], [22700, [150, 335]], [38400, [150, 335]], [39200, [190, 285]]]);
  const mx = 540, my = 890, ms_ = 0.95;
  // peta kosong melayang pergi
  const drift = seg(ms, 13200, 14900);
  const quote: [string, number, number, number][] = [["Terjadilah", 18240, 540, 330], ["padaku", 19410, 540, 330], ["menurut", 19870, 540, 440], ["perkataanmu", 20540, 540, 440], ["itu,", 21600, 540, 440]];
  const quoteA = (1 - E.in(seg(ms, 21900, 22600))) * E.out(seg(ms, 18200, 18700));
  const light = E.out(seg(ms, 16200, 17600)) * (1 - E.in(seg(ms, 22000, 23000)));
  const nQ = Math.floor(kf(ms, [[22100, 0], [25000, 14], [38400, 14]]));
  const yaT = bounce(ms - 41660, 5, 12);
  const vig = [
    { id: "v1", t: 29190, x: 200, label: "Betlehem", kind: 0 as const },
    { id: "v2", t: 31970, x: 540, label: "Mesir", kind: 1 as const },
    { id: "v3", t: 35420, x: 880, label: "salib", kind: 2 as const },
  ];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <g transform={camT(cx, cy, z)}>
        <Land ms={ms} dawn={dawn} fog={fog} fogTop={560} fogBottom={1150} lit={(t) => litN - t * 9} />
        {/* berkas cahaya Maria dipanggil */}
        {light > 0 && (<g opacity={light * 0.6}><defs><linearGradient id="ann" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3C4" stopOpacity={0.95} /><stop offset="1" stopColor="#FFF3C4" stopOpacity={0} /></linearGradient></defs><polygon points="150,-400 400,-400 780,1000 380,1000" fill="url(#ann)" /></g>)}
        {/* halo emas */}
        {ms > 41660 && <circle cx={mx} cy={my - 140 * ms_} r={150 + 20 * Math.sin(ms / 150)} fill="none" stroke={MP.gold} strokeWidth={12} opacity={clamp(yaT) * (1 - seg(ms, 42800, 43200) * 0.4)} />}
        {/* tanya di kabut */}
        {Array.from({ length: nQ }, (_, i) => {
          const q = rng(i + 77), x = 90 + q() * 900, y = 560 + q() * 420 + Math.sin(ms / 700 + i) * 16;
          return <text key={i} x={x} y={y} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={60 + q() * 70} fill={MP.cream} opacity={(0.15 + 0.25 * q()) * (1 - seg(ms, 38400, 39200))} transform={`rotate(${(q() - 0.5) * 40} ${x} ${y})`}>?</text>;
        })}
        {/* peta kosong */}
        {drift > 0 && drift < 1 && (
          <g transform={`translate(${lerp(540, 900, E.in(drift))} ${lerp(1110, 360, E.io(drift))}) rotate(${drift * 40}) scale(${1 - drift * 0.6})`} opacity={1 - drift * 0.9}>
            <rect x={-130} y={-165} width={260} height={330} rx={10} fill={MP.parch} stroke="#B89A62" strokeWidth={6} />
            {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M -130 ${-120 + i * 60} H 130`} stroke="#C9B382" strokeWidth={2} />)}
          </g>
        )}
        {/* maria */}
        <Figure kind="maria" x={mx} y={my} scale={ms_} face={face} ms={ms} handL={hl} handR={hr} tilt={ms > 18240 && ms < 22000 ? 4 : 0} hem={360}>
          <g transform="translate(-34 372)"><ellipse rx={26} ry={12} fill="#2A1A14" /></g><g transform="translate(34 372)"><ellipse rx={26} ry={12} fill="#2A1A14" /></g>
        </Figure>
        {/* tangan kosong disorot */}
        {ms > 15100 && ms < 16600 && [-1, 1].map((sd) => <g key={sd}><Ripple x={mx + sd * 190} y={my + 250} p={seg(ms, 15170, 16200)} r={110} squash={1} color="#FFE9A8" w={7} /><circle cx={mx + sd * 190} cy={my + 250} r={70} fill="#FFE9A8" opacity={0.25 * (1 - seg(ms, 15300, 16500))} /></g>)}
      </g>
      {/* kutipan */}
      <g opacity={quoteA}>
        {[{ y: 330, ws: [["Terjadilah", 18240], [" padaku", 19410]] }, { y: 440, ws: [["menurut", 19870], [" perkataanmu", 20540], [" itu,", 21600]] }].map((ln, li) => (
          <text key={li} x={540} y={ln.y} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={86} fill={MP.cream} stroke="#14122E" strokeWidth={10} paintOrder="stroke" style={{ whiteSpace: "pre" }}>
            {ln.ws.map(([w, t]) => <tspan key={w as string} fillOpacity={ms >= (t as number) ? 1 : 0} strokeOpacity={ms >= (t as number) ? 1 : 0}>{w}</tspan>)}
          </text>
        ))}
      </g>
      {/* tiga bayangan masa depan */}
      {vig.map((v, i) => {
        if (ms < v.t) return null;
        const b = bounce(ms - v.t, 5, 12);
        const out = seg(ms, 38360, 39000);
        return (
          <g key={v.id} opacity={(1 - out) * 0.96} transform={`translate(0 ${out * -60})`}>
            <Vig id={v.id} x={v.x} y={490 + Math.sin(ms / 800 + i) * 8} s={clamp(b, 0, 1.15) * (1 + out * 0.3)} label={v.label} ms={ms} kind={v.kind} />
            {/* kata belum */}
            <text x={v.x} y={286} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={44} fill={MP.fog} opacity={clamp(b)}>belum</text>
          </g>
        );
      })}
      {out38(ms) && Array.from({ length: 16 }, (_, i) => { const p = seg(ms, 38360, 39500), a = (i / 16) * 6.283; return <Sparkle key={i} x={540 + Math.cos(a) * (120 + 440 * p)} y={500 + Math.sin(a) * (60 + 160 * p)} s={14 * (1 - p)} rot={p * 120} color={MP.fog} opacity={1 - p} />; })}
      {/* YA besar */}
      {ms > 41660 && ms < 43300 && (
        <g transform={`translate(540 520) scale(${Math.max(0.001, yaT)})`} opacity={1 - seg(ms, 42900, 43250)}>
          <text textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={340} fill={MP.gold} stroke="#14122E" strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">ya</text>
        </g>
      )}
      {ms > 41660 && Array.from({ length: 18 }, (_, i) => { const p = seg(ms, 41660, 42800), a = (i / 18) * 6.283; return <Sparkle key={i} x={540 + Math.cos(a) * (160 + 420 * E.out(p))} y={620 + Math.sin(a) * (120 + 300 * E.out(p))} s={(i % 2 ? 16 : 26) * (1 - p * 0.6)} rot={p * 200} color={i % 2 ? MP.goldSoft : MP.gold} opacity={1 - p} />; })}
      {void Compass}{void serif}
    </svg>
  );
};
const out38 = (ms: number) => ms >= 38360 && ms < 39600;
