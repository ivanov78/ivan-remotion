import React from "react";
import { Figure, faceAt, MOOD, mixFace } from "../percikan/figure";
import { Beam, Ripple, Sparkle, Sweat } from "../percikan/props";
import { E, bounce, clamp, kf, lerp, rng, seg } from "../percikan/util";
import { serif, serifItalic } from "./fonts";
import { NightBg } from "./scenesA";
import { Land, MP, camT } from "./world";

type V = [number, number];
const hk = (ms: number, keys: [number, V][]): V => [kf(ms, keys.map(([t, v]) => [t, v[0]] as [number, number])), kf(ms, keys.map(([t, v]) => [t, v[1]] as [number, number]))];
const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);
const Shoes: React.FC<{ ms: number; lift?: number; walk?: boolean; hem?: number }> = ({ ms, lift = 0, walk = false, hem = 372 }) => {
  const a = walk ? Math.max(0, Math.sin(ms / 230)) : 0, b = walk ? Math.max(0, -Math.sin(ms / 230)) : 0;
  return (<g><ellipse cx={-34} cy={hem - a * 26 - lift * 40} rx={26} ry={12} fill="#2A1A14" /><ellipse cx={34} cy={hem - b * 26} rx={26} ry={12} fill="#2A1A14" /></g>);
};
const Presence: React.FC<{ x: number; y: number; s: number; ms: number; a: number }> = ({ x, y, s, ms, a }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a}>
    <defs>
      <linearGradient id="pr-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6D6" /><stop offset="0.6" stopColor="#F9D77C" /><stop offset="1" stopColor="#F2B843" stopOpacity={0} /></linearGradient>
      <radialGradient id="pr-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.9} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient>
    </defs>
    <circle cy={-60} r={340 + Math.sin(ms / 300) * 10} fill="url(#pr-g)" />
    <g transform={`rotate(${ms / 40})`} opacity={0.35}>{Array.from({ length: 12 }, (_, i) => <polygon key={i} points="0,0 -18,-300 18,-300" fill="#FFF6D6" transform={`rotate(${i * 30} 0 0) translate(0 -60)`} />)}</g>
    <path d="M -70 -110 Q 0 -150 70 -110 L 130 380 Q 0 430 -130 380 Z" fill="url(#pr-b)" />
    <circle cy={-196} r={66} fill="#FFF8E0" />
    <circle cy={-196} r={80} fill="none" stroke="#FFE9A8" strokeWidth={5} opacity={0.7} />
  </g>
);

/* ───────── S7 • KITA MENUNTUT SELURUH JALAN ───────── */
export const SceneJalan: React.FC<{ ms: number }> = ({ ms }) => {
  const cy = kf(ms, [[43200, 940], [46000, 940], [46940, 820], [48000, 820], [48600, 940]]);
  const z = kf(ms, [[43200, 1.0], [46000, 1.0], [46940, 0.92], [48000, 0.92], [48600, 1.05], [51000, 1.12]]);
  const litAll = E.out(seg(ms, 46940, 48100));
  const fog = kf(ms, [[43200, 0.7], [46000, 0.7], [47600, 0.12], [48600, 0.3]]);
  const dawn = kf(ms, [[43200, 0.08], [47000, 0.08], [48100, 0.55], [48800, 0.2]]);
  const face = faceAt(ms, [[43200, "worried"], [45900, "annoyed"], [47600, "surprised"], [48450, "worried"], [49800, "sad"]], 400);
  const arms = hk(ms, [[43200, [-150, 335]], [44800, [-150, 335]], [45500, [-190, -140]], [46400, [-190, -140]], [47000, [-150, 335]], [48400, [-150, 335]], [48600, [-60, 132]]]);
  const armsR = hk(ms, [[43200, [150, 335]], [44800, [150, 335]], [45500, [190, -140]], [46400, [190, -140]], [47000, [150, 335]], [48400, [150, 335]], [48600, [60, 150]]]);
  const hover = E.io(seg(ms, 49000, 49600)) * (1 - E.io(seg(ms, 49900, 50300)));
  const pulse = ms > 50200 ? 0.5 + 0.5 * Math.sin((ms - 50200) / 70) : 0.25 + 0.2 * Math.sin(ms / 260);
  return (
    <SVG>
      <g transform={camT(540, cy, z)}>
        <Land ms={ms} dawn={dawn} fog={fog} fogTop={560} fogBottom={1150} lit={(t) => (t < 0.12 ? pulse : 0) + litAll * 1} />
        <Beam x={540} w={520} top={-400} bottom={1000} opacity={0.6 * E.out(seg(ms, 45970, 46700)) * (1 - seg(ms, 47600, 48400))} color="#FFE9A8" />
        <Figure kind="kita" x={540} y={890} scale={0.95} face={face} ms={ms} handL={arms} handR={armsR} hem={360} tilt={ms > 48450 ? -4 : 0}>
          <Shoes ms={ms} lift={hover} />
        </Figure>
        {ms > 49500 && ms < 51200 && <Sweat x={640} y={640} s={1.3} />}
        {ms > 50200 && <Ripple x={540} y={1330} p={seg(ms, 50200, 51100)} r={160} color="#FFE9A8" w={6} />}
      </g>
      {/* gulungan jalan */}
      {ms > 46940 && ms < 48500 && (
        <g opacity={1 - seg(ms, 48200, 48600)}>
          <text x={540} y={300} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={130} fill={MP.cream} stroke="#14122E" strokeWidth={10} paintOrder="stroke" transform={`translate(0 ${(1 - clamp(bounce(ms - 46940, 6, 12), 0, 1.1)) * 50})`}>seluruh jalan</text>
        </g>
      )}
      {ms > 50200 && ms < 51400 && (
        <g opacity={1 - seg(ms, 50900, 51400)} transform={`translate(540 1180) scale(${clamp(bounce(ms - 50200, 6, 12), 0, 1.2)})`}>
          <text textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={96} fill={MP.goldSoft} stroke="#14122E" strokeWidth={10} paintOrder="stroke">satu langkah</text>
        </g>
      )}
    </SVG>
  );
};

/* ───────── S8 • KEPASTIAN DULU ───────── */
export const SceneKepastian: React.FC<{ ms: number }> = ({ ms }) => {
  const second = ms >= 57700;
  const face = faceAt(ms, [[52200, "neutral"], [53500, "surprised"], [54500, "smug"], [54900, "worried"], [57700, "neutral"], [60200, "worried"], [62300, "calm"]], 400);
  // BUKU
  const flipN = Math.floor(kf(ms, [[53300, 0], [54250, 9]]));
  const flipP = (ms: number, i: number) => seg(ms, 53300 + i * 105, 53300 + i * 105 + 240);
  const bookIn = bounce(ms - 52300, 6, 12);
  // CEKLIS
  const rows = [["", 58000], ["", 58500], ["", 59000], ["", 59600]] as const;
  const stampT = bounce(ms - 59650, 5, 13);
  const clipIn = bounce(ms - 57800, 6, 12) * (1 - E.in(seg(ms, 60000, 60500)));
  // jatuh percaya
  const lean = E.io(seg(ms, 60700, 62400));
  const handsIn = E.out(seg(ms, 61100, 61900));
  const bookOut = 1 - E.in(seg(ms, 57000, 57600));
  return (
    <SVG>
      <NightBg ms={ms} />
      <defs><radialGradient id="kp-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.8} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient></defs>
      {/* tokoh */}
      <g transform={`translate(0 ${second ? 0 : 0})`}>
        {!second ? (
          <Figure kind="kita" x={540} y={850} scale={0.88} face={face} ms={ms} hem={330} tilt={Math.sin(ms / 300) * 2} handL={[-60, 150]} handR={[60, 150]} />
        ) : (
          <g transform={`translate(0 ${lean * 70})`}>
            <Figure kind="kita" x={540} y={960} rot={-lean * 22} scale={0.9} face={face} ms={ms} hem={330} handL={[72, 126]} handR={[-72, 150]} />
          </g>
        )}
      </g>
      {/* buku */}
      {!second && (
        <g transform={`translate(540 ${1080 + (1 - clamp(bookIn, 0, 1.1)) * 700}) scale(${bookOut})`}>
          <ellipse cy={230} rx={380} ry={30} fill="#000" opacity={0.3} />
          <path d="M -370 -190 Q 0 -260 370 -190 L 380 220 Q 0 160 -380 220 Z" fill="#6C3E2E" />
          <path d="M -350 -176 Q 0 -240 0 -176 L 0 200 Q -200 150 -350 200 Z" fill="#FFFBF0" stroke="#D8C7A0" strokeWidth={4} />
          <path d="M 350 -176 Q 0 -240 0 -176 L 0 200 Q 200 150 350 200 Z" fill="#FFFBF0" stroke="#D8C7A0" strokeWidth={4} />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-300} y={-120 + i * 44} width={i % 3 === 2 ? 150 : 250} height={9} rx={4} fill="#D9CBAA" />)}
          {/* halaman membalik cepat */}
          {Array.from({ length: Math.min(9, flipN + 1) }, (_, i) => { const p = flipP(ms, i); return p > 0 && p < 1 ? <path key={i} d={`M 0 -176 Q ${300 * Math.cos(p * Math.PI)} -230 ${340 * Math.cos(p * Math.PI)} -150 L ${340 * Math.cos(p * Math.PI)} 190 Q ${160 * Math.cos(p * Math.PI)} 150 0 200 Z`} fill="#FFFBF0" stroke="#D8C7A0" strokeWidth={3} /> : null; })}
          {/* halaman terakhir: TAMAT */}
          {ms > 54250 && (<g opacity={E.out(seg(ms, 54250, 54500))}>
            <text x={170} y={-20} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={110} fill="#6C3E2E" transform={`rotate(-4 170 -20)`}>Tamat</text>
            <polygon points={`170,50 ${170 + 44},120 ${170 - 44},120`} fill={MP.gold} />
          </g>)}
        </g>
      )}
      {/* ceklis */}
      {second && clipIn > 0.01 && (
        <g transform={`translate(540 ${760 + (1 - clamp(clipIn, 0, 1.1)) * -900}) rotate(-3)`}>
          <rect x={-300} y={-330} width={600} height={660} rx={30} fill="#000" opacity={0.3} transform="translate(8 14)" />
          <rect x={-300} y={-330} width={600} height={660} rx={30} fill="#C9A66B" />
          <rect x={-264} y={-290} width={528} height={590} rx={14} fill="#FFFBF0" />
          <rect x={-90} y={-350} width={180} height={64} rx={20} fill="#8A8F9A" />
          {rows.map(([, t], i) => (
            <g key={i} transform={`translate(0 ${-190 + i * 130})`}>
              <rect x={-220} y={-40} width={80} height={80} rx={14} fill="none" stroke="#6C3E2E" strokeWidth={8} />
              {ms >= t && <path d="M -206 2 L -184 24 L -150 -26" stroke="#2F8C5A" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="120" strokeDashoffset={120 * (1 - E.out(seg(ms, t, t + 220)))} />}
              <rect x={-100} y={-12} width={i % 2 ? 250 : 320} height={24} rx={12} fill="#D9CBAA" />
            </g>
          ))}
          {ms > 59650 && (
            <g transform={`translate(110 230) rotate(-14) scale(${Math.max(0.001, stampT) * 1.0})`}>
              <rect x={-190} y={-62} width={380} height={124} rx={18} fill="none" stroke="#C0392B" strokeWidth={14} />
              <text textAnchor="middle" y={34} fontFamily={serif} fontWeight={700} fontSize={104} fill="#C0392B" letterSpacing={6}>PASTI</text>
            </g>
          )}
        </g>
      )}
      {/* tangan penyambut */}
      {second && handsIn > 0 && (
        <g transform={`translate(540 ${1400 - handsIn * 70})`} opacity={handsIn}>
          <circle cy={-60} r={260} fill="url(#kp-g)" />
          {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 210} 40 C ${sd * 220} -60 ${sd * 120} -110 ${sd * 30} -80 C ${sd * 10} -40 ${sd * 60} -20 ${sd * 60} 40 Z`} fill="#FBE3A1" stroke="#F2B843" strokeWidth={6} />)}
        </g>
      )}
    </SVG>
  );
};

/* ───────── S9 • ADVENTUS ───────── */
export const SceneAdven: React.FC<{ ms: number }> = ({ ms }) => {
  const cand = [{ x: -250, y: 20, c: "#6C4F9E", t: 64100 }, { x: -90, y: 70, c: "#6C4F9E", t: 64600 }, { x: 90, y: 70, c: "#E7A1B8", t: 65050 }, { x: 250, y: 20, c: "#6C4F9E", t: 65450 }];
  const wordIn = bounce(ms - 64020, 5, 12);
  return (
    <SVG>
      <NightBg ms={ms} />
      <circle cx={540} cy={900} r={520} fill="url(#kp-g2)" opacity={0.25} />
      <defs><radialGradient id="kp-g2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE9A8" /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient></defs>
      <g transform="translate(540 980)">
        {/* karangan */}
        <ellipse rx={380} ry={130} cy={70} fill="#0F2B1F" />
        {Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * 6.283; return <ellipse key={i} cx={Math.cos(a) * 350} cy={70 + Math.sin(a) * 110} rx={34} ry={14} fill={i % 2 ? "#2F7A4E" : "#3E9A5E"} transform={`rotate(${a * 57 + 90} ${Math.cos(a) * 350} ${70 + Math.sin(a) * 110})`} />; })}
        <ellipse rx={300} ry={92} cy={70} fill="#14122E" />
        {cand.map((c, i) => {
          const on = ms >= c.t, g = clamp((ms - c.t) / 300), fl = 1 + 0.12 * Math.sin(ms / 90 + i * 2);
          return (
            <g key={i} transform={`translate(${c.x} ${c.y + 60})`}>
              <ellipse cy={10} rx={36} ry={12} fill="#000" opacity={0.3} />
              <rect x={-24} y={-170} width={48} height={180} fill={c.c} /><ellipse cy={-170} rx={24} ry={8} fill="#fff" opacity={0.2} />
              {on && (<g transform={`translate(0 -186) scale(${g})`}>
                <circle cy={-30} r={120 * fl} fill="url(#kp-g2)" opacity={0.9} />
                <path d={`M 0 12 C -22 -8 -16 -40 0 -66 C 16 -40 22 -8 0 12 Z`} fill="#FFB43A" transform={`scale(1 ${fl})`} /><path d="M 0 6 C -9 -6 -6 -22 0 -34 C 6 -22 9 -6 0 6 Z" fill="#FFF3C4" />
              </g>)}
            </g>
          );
        })}
      </g>
      {ms > 64020 && (
        <text x={540} y={500} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={190} fill={MP.cream} stroke={MP.gold} strokeWidth={0} transform={`translate(0 ${(1 - clamp(wordIn, 0, 1.1)) * 60})`} opacity={clamp(wordIn * 2)}>Adventus</text>
      )}
      {Array.from({ length: 14 }, (_, i) => { const q = rng(i + 9); const p = ((ms / 2600 + q()) % 1); return ms > 64100 ? <Sparkle key={i} x={200 + q() * 680} y={900 - p * 500} s={8 + q() * 10} rot={ms / 8} color={MP.goldSoft} opacity={Math.sin(Math.PI * p) * 0.9} /> : null; })}
    </SVG>
  );
};

/* ───────── S10 • MARIA BERJALAN BERSAMA-NYA ───────── */
export const SceneJalanMaria: React.FC<{ ms: number }> = ({ ms }) => {
  const go = E.io(seg(ms, 66900, 68200));
  const scroll = ((ms - 66900) / 1000) * 0.95 * go * 0.6 + (ms > 68200 ? (ms - 68200) / 1000 * 0.55 : 0);
  const pres = E.out(seg(ms, 72880, 74000));
  const face = faceAt(ms, [[66900, "worried"], [71000, "calm"], [71760, "happy"], [72880, "happy"]], 500);
  const hr = hk(ms, [[66900, [150, 335]], [72500, [150, 335]], [73400, [215, 140]]]);
  const walkBob = Math.sin(ms / 230) * 6 * go;
  const fog = kf(ms, [[66900, 0.9], [70600, 0.9], [72900, 0.35], [75000, 0.5]]);
  const dawn = kf(ms, [[66900, 0.05], [72800, 0.05], [74600, 0.35]]);
  return (
    <SVG>
      <g transform={camT(540, 930, 1.0)}>
        <Land ms={ms} dawn={dawn} fog={fog} fogTop={600} fogBottom={1150} scroll={scroll} lit={(t) => (1 - t * 3.2) * 1.2} />
        <Presence x={810} y={880} s={0.95} ms={ms} a={pres} />
        <Figure kind="maria" x={540} y={890 + walkBob} scale={0.95} face={face} ms={ms} handL={[-150, 335]} handR={hr} hem={360} tilt={Math.sin(ms / 460) * 1.5}>
          <Shoes ms={ms} walk hem={372} />
        </Figure>
        {/* benang cahaya antara tangan */}
        {pres > 0.2 && <path d={`M ${540 + hr[0] * 0.95} ${890 + hr[1] * 0.95} Q 700 ${890 + hr[1] * 0.95 - 40} 760 ${940}`} stroke="#FFE9A8" strokeWidth={10} strokeLinecap="round" fill="none" opacity={pres * 0.9} />}
      </g>
      {ms > 71000 && ms < 72700 && (
        <g opacity={E.out(seg(ms, 71000, 71500)) * (1 - seg(ms, 72300, 72700))}>
          <text x={540} y={380} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={140} fill={MP.goldSoft} stroke="#14122E" strokeWidth={10} paintOrder="stroke" transform={`translate(0 ${(1 - clamp(bounce(ms - 71000, 6, 12), 0, 1.1)) * 40})`}>percaya</text>
        </g>
      )}
      {ms > 72880 && ms < 75000 && (
        <g opacity={E.out(seg(ms, 72900, 73500)) * (1 - seg(ms, 74600, 75000))}>
          <text x={540} y={380} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={140} fill={MP.goldSoft} stroke="#14122E" strokeWidth={10} paintOrder="stroke">menyertainya</text>
        </g>
      )}
    </SVG>
  );
};

/* ───────── S11 • BANYAK PERTANYAAN ───────── */
export const SceneTanya: React.FC<{ ms: number }> = ({ ms }) => {
  const cnt = Math.floor(kf(ms, [[75000, 0], [77100, 4], [79400, 22], [82400, 30], [85600, 30]]));
  const clearQ = E.io(seg(ms, 85500, 86500));
  const dawn = kf(ms, [[75000, 0.0], [82400, 0.0], [84500, 0.3], [88000, 0.5]]);
  const fog = kf(ms, [[75000, 0.6], [80000, 0.95], [83000, 0.95], [86000, 0.3], [88000, 0.2]]);
  const stoneOn = E.out(seg(ms, 85600, 86600));
  const cy = kf(ms, [[75000, 930], [86000, 930], [88000, 985]]);
  const z = kf(ms, [[75000, 1.0], [86000, 1.0], [88000, 1.15]]);
  const face = faceAt(ms, [[75000, "worried"], [79400, "sad"], [83600, "neutral"], [85600, "calm"]], 600);
  const beam = E.out(seg(ms, 82420, 83700)) * (1 - 0.3 * seg(ms, 85600, 87000));
  return (
    <SVG>
      <g transform={camT(540, cy, z)}>
        <Land ms={ms} dawn={dawn} fog={fog} fogTop={540} fogBottom={1200} lit={(t) => (t < 0.12 ? stoneOn : 0)} />
        <Beam x={540} w={460} top={-400} bottom={1000} opacity={0.55 * beam} color="#FFE9A8" />
        <Figure kind="kita" x={540} y={890} scale={0.95} face={face} ms={ms} hem={360} tilt={ms < 83700 ? Math.sin(ms / 600) * 2 : 0}>
          <Shoes ms={ms} />
        </Figure>
        {Array.from({ length: cnt }, (_, i) => {
          const q = rng(i + 301), ang = q() * 6.283 + ms / (2200 + q() * 1800) * (i % 2 ? 1 : -1), rad = 170 + q() * 340, x = 540 + Math.cos(ang) * rad, y = 760 + Math.sin(ang) * rad * 0.62;
          const born = 75000 + (i / 30) * 7000;
          return <text key={i} x={x} y={y} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={56 + q() * 70} fill={i % 3 ? MP.fog : MP.rose} opacity={(0.55 + 0.35 * q()) * (1 - clearQ) * clamp((ms - born) / 400 + 0.3)}>?</text>;
        })}
        {clearQ > 0 && Array.from({ length: 22 }, (_, i) => { const q = rng(i + 51), p = clearQ; return <Sparkle key={i} x={140 + q() * 800} y={500 + q() * 600 - p * 160} s={14 * (1 - p) + 3} rot={p * 120} color={MP.goldSoft} opacity={1 - p} />; })}
      </g>
      {ms > 85600 && ms < 87000 && (<text x={540} y={420} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={130} fill={MP.goldSoft} stroke="#14122E" strokeWidth={10} paintOrder="stroke" opacity={E.out(seg(ms, 85600, 86100)) * (1 - seg(ms, 86500, 87000))}>sederhana</text>)}
    </SVG>
  );
};

/* ───────── S12 • SATU LANGKAH LAGI ───────── */
export const SceneLangkah: React.FC<{ ms: number }> = ({ ms }) => {
  const go = E.io(seg(ms, 90500, 91800));
  const scroll = ms > 90500 ? ((ms - 90500) / 1000) * 0.5 * go + 0.0 : 0;
  const stepP = bounce(ms - 90500, 6, 12);
  const pres = E.out(seg(ms, 92110, 93200));
  const dawn = kf(ms, [[88000, 0.5], [90500, 0.55], [93500, 1.0]]);
  const cy = kf(ms, [[88000, 985], [90500, 960], [93800, 780]]);
  const z = kf(ms, [[88000, 1.15], [90500, 1.1], [93800, 0.88]]);
  const face = faceAt(ms, [[88000, "calm"], [88800, "worried"], [90450, "calm"], [90600, "happy"], [92110, "happy"]], 450);
  const walkBob = Math.sin(ms / 230) * 6 * go;
  const stones = kf(ms, [[88000, 0], [90500, 1], [92000, 9]]);
  const tail = E.out(seg(ms, 93600, 94600));
  const endFade = seg(ms, 95000, 95900);
  const stepY = -Math.max(0, Math.sin(Math.PI * clamp((ms - 90200) / 500))) * 30;
  return (
    <SVG>
      <g transform={camT(540, cy, z)}>
        <Land ms={ms} dawn={dawn} fog={kf(ms, [[88000, 0.3], [91000, 0.1], [93800, 0.0]])} fogTop={540} fogBottom={1150} scroll={scroll} lit={(t) => (ms < 90500 ? (t < 0.12 ? 1 : 0) : 1.6 - t * 1.6 + stones * 0.05)} />
        <Presence x={820} y={880} s={0.95} ms={ms} a={pres} />
        <Figure kind="kita" x={540} y={890 + walkBob + stepY} scale={0.95} face={face} ms={ms} hem={360} handL={[-150, 335]} handR={ms > 92110 ? [215, 140] : [150, 335]}>
          <Shoes ms={ms} walk={ms > 90500} />
        </Figure>
        {ms > 92110 && <path d={`M ${540 + 215 * 0.95} ${890 + 140 * 0.95} Q 720 ${870} 770 ${940}`} stroke="#FFE9A8" strokeWidth={10} strokeLinecap="round" fill="none" opacity={pres * 0.9} />}
        {ms > 90500 && <Ripple x={540} y={1330} p={seg(ms, 90500, 91500)} r={220} color="#FFE9A8" w={8} />}
        {void stepP}
      </g>
      {ms > 90200 && ms < 91700 && (<text x={540} y={380} textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={150} fill={MP.goldSoft} stroke="#14122E" strokeWidth={10} paintOrder="stroke" opacity={E.out(seg(ms, 90200, 90700)) * (1 - seg(ms, 91200, 91700))}>satu langkah</text>)}
      {tail > 0 && (
        <g opacity={tail * (1 - endFade)} transform="translate(540 560)">
          <text textAnchor="middle" fontFamily={serifItalic} fontWeight={700} fontSize={92} fill={MP.cream} stroke="#14122E" strokeWidth={9} paintOrder="stroke">Maria tidak memegang peta</text>
          <Sparkle x={-440} y={-30} s={20} color={MP.gold} /><Sparkle x={440} y={-30} s={20} color={MP.gold} />
        </g>
      )}
      <rect width={1080} height={1920} fill="#14122E" opacity={endFade * 0.9} />
      {void MOOD}{void mixFace}{void lerp}
    </SVG>
  );
};
