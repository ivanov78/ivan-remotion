// Tambahan untuk video "Misa akhir tahun": kursi biru, lampu bintang, mata yang pura-pura tidak lihat,
// lembar kalender terakhir, kembang api, piring makan, dan transisi songke. Aktif lewat nama "a-...".
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#2B1D18";
const KERTAS = "#FFF8EA";
const EMAS = "#FFD045";
const BIRU = "#1F6FD1";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));

export const cssMisa = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("a-")) return "";
  const [nama, ...p] = mode.split(":");
  const a = Number(p[0] ?? 0);
  const d = t - a;
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  const muncul = lenting(d / 0.4);
  const ada = `opacity:${d >= 0 ? 1 : 0};`;
  if (nama === "a-lampu") {
    root(`rotate(${(Math.sin(t * 1.7) * 1.4).toFixed(1)}deg)`);
    for (let i = 1; i <= 8; i++) s("#l" + i, `opacity:${Math.floor(t * 3 + i) % 3 === 0 ? 0.45 : 1};`);
    s("#bintang", `transform-box:view-box;transform-origin:500px 458px;transform:rotate(${(Math.sin(t * 2.3) * 8).toFixed(1)}deg);`);
  }
  if (nama === "a-gemetar") {
    root("none", ada);
    for (let i = 1; i <= 6; i++) s("#g" + i, `${fb}opacity:${Math.floor(t * 12 + i) % 3 === 0 ? 0.25 : 1};transform:translateX(${(Math.sin(t * 38 + i * 2) * 14).toFixed(0)}px);`);
  }
  if (nama === "a-mata") {
    // a-mata:saat:arah  arah "lihat" = melirik lalu terpaku; "pura" = buru-buru berpaling ke atas
    root(`scale(${muncul.toFixed(3)})`, ada);
    const pura = p[1] === "pura";
    const q = halus(jepit((d - 0.45) / 0.25));
    const x = pura ? -55 + q * 100 : -55 * q;
    const y = pura ? -45 * q : 0;
    const kedip = d > 1.15 && d < 1.27 ? 0.12 : 1;
    s("#pupil_kiri,." + k + " #pupil_kanan", `transform:translate(${x.toFixed(0)}px,${y.toFixed(0)}px);`);
    s("#mata_kiri,." + k + " #mata_kanan", `${fb}transform:scaleY(${kedip});`);
    s("#alis_kiri,." + k + " #alis_kanan", `transform:translateY(${pura ? (-28 * q).toFixed(0) : (-12 * q).toFixed(0)}px);`);
  }
  if (nama === "a-jejak") {
    root("none", ada);
    s("#garis1,." + k + " #garis2", `stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - halus(jepit(d / 1.4)))).toFixed(1)};`);
    for (let i = 1; i <= 4; i++) s("#d" + i, `${fb}opacity:${jepit((d - i * 0.25) / 0.2).toFixed(2)};transform:translateY(${(-Math.abs(Math.sin(t * 6 + i)) * 22).toFixed(0)}px) scale(${(lenting((d - i * 0.25) / 0.4) * (1 + 0.12 * Math.sin(t * 8 + i))).toFixed(3)});`);
  }
  if (nama === "a-kursi") {
    // kursi melompat masuk, mendarat, lalu berkilau
    const jatuh = d < 0.35 ? -(1 - jepit(d / 0.35) ** 2) * 90 : -Math.abs(Math.sin((d - 0.35) * 9)) * 14 * Math.exp(-(d - 0.35) * 3);
    root(`translateY(${jatuh.toFixed(1)}%) rotate(${(Math.sin(d * 14) * 7 * Math.exp(-d * 2.5)).toFixed(1)}deg)`, ada);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}opacity:${d > 0.4 ? 1 : 0};transform:scale(${(0.4 + 0.8 * Math.abs(Math.sin(t * 3.5 + i * 2))).toFixed(3)});`);
  }
  if (nama === "a-kalender") {
    // a-kalender:saat  lembar terakhir terkelupas lalu melayang jatuh
    root(`rotate(${(Math.sin(t * 2) * 2).toFixed(1)}deg)`);
    const q = jepit(d / 1.3);
    s("#lembar", `${fb}transform:translate(${(-260 * q + Math.sin(q * 9) * 70).toFixed(0)}px,${(850 * q * q).toFixed(0)}px) rotate(${(-48 * q).toFixed(0)}deg);opacity:${(1 - jepit((q - 0.75) * 4)).toFixed(2)};`);
  }
  if (nama === "a-kembang") {
    root("none", ada);
    [1, 2, 3].forEach((i) => {
      const u = ((d - (i - 1) * 0.45) % 1.5) / 1.5;
      const hidup = d >= (i - 1) * 0.45;
      s("#k" + i, `${fb}opacity:${hidup ? (1 - jepit((u - 0.6) / 0.4)).toFixed(2) : 0};transform:scale(${hidup ? (0.2 + 1.0 * (1 - Math.pow(1 - jepit(u / 0.6), 3))).toFixed(3) : 0});`);
    });
  }
  if (nama === "a-piring") {
    root(`scale(${muncul.toFixed(3)}) rotate(${((1 - halus(jepit(d / 0.9))) * -200).toFixed(0)}deg)`, ada);
    [1, 2, 3].forEach((i) => {
      const u = (t * 0.7 + i * 0.33) % 1;
      s("#uap" + i, `opacity:${(Math.sin(u * Math.PI) * 0.95).toFixed(2)};transform:translate(${(Math.sin(t * 3 + i) * 14).toFixed(0)}px,${(-u * 70).toFixed(0)}px);`);
    });
  }
  return r.join("");
};

const huruf: React.CSSProperties = { fontFamily: HURUF, fontWeight: 800, textAlign: "center", color: GARIS };
const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const svgPenuh = (anak: React.ReactNode) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>
  </AbsoluteFill>
);
const Kursi = ({ warna = BIRU }: { warna?: string }) => (
  <g stroke={GARIS} strokeWidth="14" strokeLinejoin="round" fill={warna}>
    <path d="M-120 60 L-150 260 H-105 L-70 80 Z M120 60 L150 260 H105 L70 80 Z" />
    <path d="M-110 -250 Q0 -285 110 -250 L122 20 H-122 Z" />
    <path d="M-60 -200 V-40 M0 -205 V-40 M60 -200 V-40" stroke="#0E3F7C" strokeWidth="30" strokeLinecap="round" fill="none" />
    <path d="M-150 10 H150 L135 75 H-135 Z" />
  </g>
);
const Hati = ({ s }: { s: number }) => <path transform={`scale(${s})`} d="M0 40 C-90 -20 -55 -95 0 -48 C55 -95 90 -20 0 40 Z" fill="#E0452F" stroke={GARIS} strokeWidth="8" />;

type KataT = { t: string; startMs: number; endMs: number };
type PotongT = { startMs: number; endMs: number; kata: KataT[] };
const PENTING = /^(penuh|kakek|gemetar|lihat|pura|purapura|anak|kursi|biru|taruh|duduk|sudah|besar|tempat|saling|mendahului|hormat|baru|sendirian|rumah|ajak|makan|samasama)$/;

export const HiasanMisa = ({ jenis, frame, ms, potong }: { jenis: string; frame: number; ms: number; potong: PotongT[] }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  const a = Number(p[0] ?? 0);
  const d = t - a;
  if (nama === "a-kata") {
    const kini = [...potong].reverse().find((x) => x.kata[0] && x.kata[0].startMs <= ms + 90);
    if (!kini) return null;
    return penuh(
      <div style={{ position: "absolute", left: 65, width: 950, top: 280, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 86, lineHeight: 1.16 }}>
        {kini.kata.map((w, i) => {
          const q = i === 0 && w.startMs < 200 ? 1 : lenting((ms - w.startMs + 90) / 280);
          const kuat = PENTING.test(w.t.toLowerCase().replace(/[^a-z]/g, ""));
          return (
            <span key={w.startMs} style={{ display: "inline-block", margin: "0 0.17em", transform: `translateY(${(1 - q) * 40}px) scale(${q}) rotate(${kuat ? (w.startMs % 2 ? 2 : -2) : 0}deg)`, opacity: q > 0 ? 1 : 0, color: kuat ? EMAS : KERTAS, WebkitTextStroke: `14px ${GARIS}`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(43,29,24,0.55)" }}>{w.t}</span>
          );
        })}
      </div>,
    );
  }
  if (d < 0) return null;
  if (nama === "a-sinar") {
    const y = Number(p[1] ?? 1100);
    return (
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: halus(jepit(d / 0.9)) * 0.3 }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <g transform={`translate(540 ${y}) rotate(${t * 8})`}>
            {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0 L-90 -1300 L90 -1300 Z" fill="#FFE7A0" opacity={0.35 + 0.2 * Math.sin(t * 2 + i * 2)} transform={`rotate(${i * 22.5})`} />)}
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (nama === "a-not") {
    // siulan pura-pura  a-not:saat
    return svgPenuh(
      [0, 1, 2].map((i) => {
        const u = (d * 0.8 + i * 0.33) % 1;
        return d * 0.8 + i * 0.33 >= 1 || i === 0 ? (
          <g key={i} transform={`translate(${270 - u * 150 + Math.sin(u * 9) * 25} ${900 - u * 260}) rotate(${Math.sin(t * 5 + i) * 18})`} opacity={Math.sin(u * Math.PI)}>
            <ellipse cx="-22" cy="34" rx="30" ry="22" fill={EMAS} stroke={GARIS} strokeWidth="8" />
            <path d="M8 34 V-58 Q52 -44 50 -8" fill="none" stroke={GARIS} strokeWidth="14" strokeLinecap="round" />
          </g>
        ) : null;
      }),
    );
  }
  if (nama === "a-ngengat") {
    // ngengat keluar dari dompet kosong  a-ngengat:saat:x:y
    const x = Number(p[1] ?? 560);
    const y = Number(p[2] ?? 1350);
    const u = jepit(d / 2.6);
    const kepak = Math.abs(Math.sin(t * 22)) * 0.8 + 0.2;
    return svgPenuh(
      <g transform={`translate(${x + u * 330 + Math.sin(u * 14) * 80} ${y - u * 700 + Math.cos(u * 11) * 50}) scale(${lenting(d / 0.3)})`}>
        <g transform={`scale(${kepak} 1)`}>
          <path d="M0 0 C-90 -80 -130 0 -20 20 Z M0 0 C90 -80 130 0 20 20 Z" fill="#C9B79A" stroke={GARIS} strokeWidth="8" />
        </g>
        <ellipse rx="14" ry="34" fill="#6F5A45" stroke={GARIS} strokeWidth="7" />
      </g>,
    );
  }
  if (nama === "a-hati") {
    // hati kecil naik  a-hati:saat:y
    const y = Number(p[1] ?? 1200);
    return svgPenuh(
      Array.from({ length: 9 }, (_, i) => {
        const u = d * 0.45 - acak(i) * 0.6;
        if (u < 0) return null;
        const v = u % 1;
        return (
          <g key={i} transform={`translate(${110 + acak(i + 4) * 860 + Math.sin(t * 3 + i) * 24} ${y - v * 560})`} opacity={Math.sin(v * Math.PI)}>
            <Hati s={0.45 + acak(i + 7) * 0.5} />
          </g>
        );
      }),
    );
  }
  if (nama === "a-debu") {
    return svgPenuh(
      Array.from({ length: 10 }, (_, i) => {
        const v = (d * 1.4 + acak(i)) % 1;
        return <circle key={i} cx={260 - v * 220 + acak(i + 2) * 120} cy={1700 - v * 130 - acak(i + 5) * 60} r={16 + v * 42} fill="#D9B58A" opacity={(1 - v) * 0.7 * jepit(d / 0.3)} />;
      }),
    );
  }
  if (nama === "a-label") {
    // pita nama kecil  a-label:saat:teks
    const q = lenting(d / 0.35);
    return penuh(
      <div style={{ ...huruf, position: "absolute", left: 270, width: 540, top: 530, fontSize: 56, padding: "10px 0 18px", background: KERTAS, border: `8px solid ${GARIS}`, borderRadius: 50, transform: `scale(${q}) rotate(${Math.sin(t * 3) * 1.5}deg)` }}>{p.slice(1).join(":")}</div>,
    );
  }
  return null;
};

export const PeralihanMisa = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = jenis === "a-cahaya" ? [7, 11] : [9, 11];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  const maju = lf <= 0 ? (lf + T) / T : 1 + lf / B; // 0..2
  if (jenis === "a-cahaya") return <AbsoluteFill style={{ pointerEvents: "none", background: "#FFF3D6", opacity: c }} />;
  if (jenis === "a-songke") {
    // kain songke menyapu dari kiri ke kanan
    const x = -1500 + maju * 1350;
    return svgPenuh(
      <g transform={`translate(${x} 0)`}>
        <rect x="0" y="-20" width="1420" height={H + 40} fill="#1F1A1C" />
        {[90, 390, 690, 990, 1290].map((cx, j) => (
          <g key={cx}>
            <path d={`M${cx - 105} -20 V${H + 20} M${cx + 105} -20 V${H + 20}`} stroke={["#F0B73E", "#C9573B"][j % 2]} strokeWidth="16" />
            {Array.from({ length: 11 }, (_, i) => (
              <g key={i} transform={`translate(${cx} ${90 + i * 185 + (j % 2) * 60})`}>
                <path d="M0 -78 L62 0 L0 78 L-62 0 Z" fill={["#F0B73E", "#C9573B", KERTAS, "#2F6B66"][(i + j) % 4]} />
                <path d="M0 -34 L27 0 L0 34 L-27 0 Z" fill="#1F1A1C" />
              </g>
            ))}
          </g>
        ))}
        {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M0 ${i * 50 + 10} h-70 M1420 ${i * 50 + 10} h70`} stroke={KERTAS} strokeWidth="12" strokeLinecap="round" />)}
      </g>,
    );
  }
  if (jenis === "a-pintu") {
    // dua daun pintu kapel menutup lalu terbuka
    const lebar = c * (W / 2 + 6);
    return svgPenuh(
      [0, 1].map((i) => (
        <g key={i} transform={i ? `translate(${W} 0) scale(-1 1)` : undefined}>
          <g transform={`translate(${lebar - W / 2 - 10} 0)`}>
            <rect x="0" y="-20" width={W / 2 + 10} height={H + 40} fill="#8A5A36" stroke={GARIS} strokeWidth="16" />
            {[110, 220, 330, 440].map((x) => <line key={x} x1={x} x2={x} y1="0" y2={H} stroke="#6F3F23" strokeWidth="9" />)}
            {[260, 1640].map((y) => <rect key={y} x="0" y={y} width={W / 2 + 10} height="70" fill="#4A2F22" />)}
            <circle cx={W / 2 - 60} cy="1000" r="34" fill={EMAS} stroke={GARIS} strokeWidth="12" />
          </g>
        </g>
      )),
    );
  }
  if (jenis === "a-kursi") {
    // kursi biru raksasa meluncur melintasi layar, menyeret bidang biru
    const x = -900 + maju * 1500;
    return svgPenuh(
      <g>
        <rect x={x - 1560} y="-20" width="1520" height={H + 40} fill="#14477F" stroke={GARIS} strokeWidth="16" />
        <g transform={`translate(${x} 980) rotate(${-9 + Math.sin(lf * 0.9) * 4}) scale(3)`}><Kursi /></g>
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={x - 320 - i * 130} cy={1760 - (i % 2) * 60} r={70 - i * 10} fill="#D9B58A" opacity="0.85" />)}
      </g>,
    );
  }
  if (jenis === "a-kalender") {
    // lembar terakhir tahun ini tersobek ke bawah
    const y = lf <= 0 ? -H * (1 - halus((lf + T) / T)) : H * halus(lf / B);
    const miring = lf <= 0 ? 0 : (lf / B) * 9;
    return svgPenuh(
      <g transform={`translate(0 ${y}) rotate(${miring} 540 0)`}>
        <rect x="-20" y="-30" width={W + 40} height={H + 60} fill={KERTAS} stroke={GARIS} strokeWidth="14" />
        <rect x="-20" y="-30" width={W + 40} height="360" fill="#C9573B" />
        {Array.from({ length: 31 }, (_, i) => <circle key={i} cx={120 + (i % 7) * 140} cy={620 + Math.floor(i / 7) * 220} r={i === 30 ? 62 : 34} fill={i === 30 ? EMAS : "#CBBFA6"} stroke={i === 30 ? GARIS : "none"} strokeWidth="12" />)}
        {[250, 540, 830].map((x) => <circle key={x} cx={x} cy="90" r="36" fill={KERTAS} stroke={GARIS} strokeWidth="12" />)}
      </g>,
    );
  }
  if (jenis === "a-kembang") {
    // ledakan kembang api menutup layar
    return svgPenuh(
      <g>
        <rect x="0" y="0" width={W} height={H} fill="#0E1B3D" opacity={c} />
        {[[540, 900, EMAS], [220, 520, "#E0452F"], [860, 1400, "#4FA3FF"], [200, 1500, KERTAS], [880, 440, "#C58BE8"]].map(([x, y, w], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 13 + lf * 2})`} opacity={jepit(c * 1.6)}>
            {Array.from({ length: 16 }, (_, j) => <line key={j} x1="0" y1={-60 - 200 * jepit(maju - i * 0.08)} x2="0" y2={-120 - 340 * jepit(maju - i * 0.08)} stroke={w as string} strokeWidth="20" strokeLinecap="round" transform={`rotate(${j * 22.5})`} />)}
          </g>
        ))}
      </g>,
    );
  }
  // a-piring: piring enamel raksasa berputar membesar
  const r = c * 1250;
  return svgPenuh(
    <g transform={`translate(540 1000) rotate(${lf * 9})`}>
      <circle r={r} fill={KERTAS} stroke={GARIS} strokeWidth="18" />
      <circle r={r * 0.9} fill="none" stroke={BIRU} strokeWidth={r * 0.035} />
      <circle r={r * 0.82} fill="none" stroke={BIRU} strokeWidth={r * 0.012} />
      {Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx={Math.cos(i * 2.4) * r * 0.012 * i} cy={Math.sin(i * 2.4) * r * 0.012 * i} rx={r * 0.04} ry={r * 0.02} fill="#F1EBDD" stroke="#CFC4A8" strokeWidth="4" transform={`rotate(${i * 37})`} />)}
    </g>,
  );
};
