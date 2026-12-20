import React from "react";
import { E, PAL, clamp, lerp, mixC, rng, seg } from "../percikan/util";

export const MP = {
  indigo: "#14122E", night: "#241E4D", violet: "#4B3A7A", purple: "#6C4F9E", rose: "#E7A1B8", dusk: "#C9718F",
  amber: "#F2B26B", gold: "#F2B843", goldSoft: "#FBE3A1", cream: "#F6EEDC", fog: "#CFC6E0", blue: "#2F5E9E", parch: "#EBD9B0", ink: "#3A2A22",
};

export const camT = (cx: number, cy: number, z: number, rot = 0) => `translate(540 960) rotate(${rot}) scale(${z}) translate(${-cx} ${-cy})`;

export const pathX = (t: number) => 540 + Math.sin(t * 4.2 + 0.4) * 120 * t;
export const pathY = (t: number) => 1500 - 405 * Math.pow(t, 0.72);
export const pathW = (t: number) => lerp(240, 12, Math.pow(t, 0.75));

/** langit malam Adven + bukit + jalan + kabut */
export const Land: React.FC<{
  ms: number; dawn?: number; fog?: number; fogBottom?: number; fogTop?: number;
  lit?: (t: number) => number; scroll?: number; stones?: number; moon?: boolean;
}> = ({ ms, dawn = 0, fog = 0.4, fogBottom = 1250, fogTop = 700, lit = () => 0, scroll = 0, stones = 9, moon = true }) => {
  const sky0 = mixC(MP.indigo, "#3A3470", dawn * 0.6), sky1 = mixC(MP.night, "#9A6AA0", dawn), sky2 = mixC(MP.dusk, MP.amber, dawn);
  const hill = (base: number, amp: number, a: number, ph: number, col: string) => {
    let d = `M -400 2000 L -400 ${base}`;
    for (let x = -400; x <= 1500; x += 40) d += ` L ${x} ${base + Math.sin(x / a + ph) * amp + Math.sin(x / (a * 0.43) + ph * 2) * amp * 0.3}`;
    return <path d={d + " L 1500 2000 Z"} fill={col} />;
  };
  const left: string[] = [], right: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, x = pathX(t), y = pathY(t), w = pathW(t);
    left.push(`${x - w},${y}`); right.unshift(`${x + w},${y}`);
  }
  const st = Array.from({ length: stones }, (_, i) => {
    const t = ((i + scroll) % stones + stones) % stones / stones;
    return { t, i };
  }).sort((a, b) => b.t - a.t);
  return (
    <g>
      <defs>
        <linearGradient id="ld-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky0} /><stop offset="0.45" stopColor={sky1} /><stop offset="0.62" stopColor={sky2} /><stop offset="0.66" stopColor={sky2} />
        </linearGradient>
        <radialGradient id="ld-dawn" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE2A0" stopOpacity={0.95} /><stop offset="1" stopColor="#FFE2A0" stopOpacity={0} /></radialGradient>
        <linearGradient id="ld-path" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#D8C39A" /><stop offset="1" stopColor="#8E7FB0" /></linearGradient>
        <linearGradient id="ld-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={MP.fog} stopOpacity={1} /><stop offset="1" stopColor={MP.fog} stopOpacity={0} /></linearGradient>
        <radialGradient id="ld-stone" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.95} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-600} y={-900} width={2280} height={2900} fill="url(#ld-sky)" />
      {Array.from({ length: 70 }, (_, i) => { const q = rng(i + 3); const x = q() * 1500 - 200, y = q() * 1000 - 200; return <circle key={i} cx={x} cy={y} r={1.2 + q() * 2.4} fill={MP.cream} opacity={(0.25 + 0.55 * Math.abs(Math.sin(ms / 900 + i))) * (1 - dawn * 0.8)} />; })}
      {moon && <g transform="translate(860 280)" opacity={1 - dawn * 0.7}><circle r={120} fill="url(#ld-stone)" opacity={0.35} /><path d="M 0 -52 A 52 52 0 1 0 0 52 A 40 52 0 1 1 0 -52 Z" fill={MP.cream} /></g>}
      <circle cx={540} cy={1100} r={720} fill="url(#ld-dawn)" opacity={dawn * 0.9 + 0.12} />
      {hill(1080, 34, 150, 0.6, mixC("#3A2F66", "#7A5A88", dawn))}
      {hill(1130, 30, 120, 2.1, mixC("#2C2552", "#5A4478", dawn))}
      <polygon points={[...left, ...right].join(" ")} fill="url(#ld-path)" />
      {hill(1470, 20, 210, 4, "#1A1638")}
      {/* batu pijakan */}
      {st.map(({ t, i }) => {
        const x = pathX(t), y = pathY(t), rx = lerp(86, 9, Math.pow(t, 0.75)), ry = rx * 0.34, L = clamp(lit(t));
        return (
          <g key={i}>
            {L > 0 && <ellipse cx={x} cy={y} rx={rx * 3} ry={ry * 3.6} fill="url(#ld-stone)" opacity={L * 0.85} />}
            <ellipse cx={x} cy={y + ry * 0.35} rx={rx} ry={ry} fill="#000" opacity={0.25} />
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={mixC("#8E86A6", "#FFE9A8", L)} />
            <ellipse cx={x - rx * 0.2} cy={y - ry * 0.25} rx={rx * 0.5} ry={ry * 0.35} fill="#fff" opacity={0.18 + 0.3 * L} />
          </g>
        );
      })}
      {/* kabut */}
      <rect x={-600} y={fogTop} width={2280} height={Math.max(1, fogBottom - fogTop)} fill="url(#ld-fog)" opacity={fog * 0.92} transform={`translate(0 ${fogTop}) scale(1 1) translate(0 ${-fogTop})`} />
      {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={(i * 260 - 100 + ms / 40 * (i % 2 ? 1 : -1) * 0.6 + 2400) % 1500 - 200} cy={lerp(fogTop + 40, fogBottom - 40, (i % 4) / 3)} rx={260} ry={46} fill={MP.fog} opacity={fog * 0.4} />)}
    </g>
  );
};

/** batu-batu jejak di dasar layar = kemajuan renungan */
export const FootBar: React.FC<{ ms: number; final: number }> = ({ ms, final }) => {
  const N = 15;
  const p = seg(ms, 600, 90300) * N;
  return (
    <g>
      <rect x={0} y={1800} width={1080} height={120} fill="#0F0D26" opacity={0.55} />
      {Array.from({ length: N }, (_, i) => {
        const on = clamp(p - i), x = 60 + i * 68, y = 1858 + Math.sin(i * 0.7) * 12;
        const pulse = i === N - 1 ? final : 0;
        return (
          <g key={i}>
            {on > 0 && <ellipse cx={x} cy={y} rx={42} ry={22} fill="url(#ld-stone)" opacity={0.7 * on} />}
            <ellipse cx={x} cy={y} rx={22 + pulse * 8} ry={10 + pulse * 4} fill={mixC("#4A4470", "#FFE9A8", Math.max(on, pulse))} />
          </g>
        );
      })}
    </g>
  );
};

export const Chip: React.FC<{ x: number; y: number; text: string; s?: number; rot?: number; color?: string; size?: number; font: string }> = ({ x, y, text, s = 1, rot = 0, color = MP.cream, size = 64, font }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.max(0.001, s)})`}>
    <text textAnchor="middle" fontFamily={font} fontWeight={700} fontSize={size} fill={color} stroke="#14122E" strokeOpacity={0.55} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{text}</text>
  </g>
);
export { E, PAL };
