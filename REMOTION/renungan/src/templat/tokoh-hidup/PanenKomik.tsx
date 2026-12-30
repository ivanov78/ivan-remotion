// Tambahan untuk video "Panen Bersama": layar HP jadi ladang, tongkol menyala dan bolong, benih, tunas,
// roda musim, tanah retak, dan transisi jagung. Aktif lewat nama "b-...".
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#2B1D18";
const KERTAS = "#FFF8EA";
const EMAS = "#FFD045";
const MERAH = "#E0452F";
const DAUN = "#5E6B2E";
const DAUN2 = "#7C8A3A";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));

export const cssPanen = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("b-")) return "";
  const [nama, ...p] = mode.split(":");
  const d = t - Number(p[0] ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  const muncul = lenting(d / 0.45);
  const ada = `opacity:${d >= 0 ? 1 : 0};`;
  const kedip = (i: number) => `${fb}transform:scale(${(0.5 + 0.7 * Math.abs(Math.sin(t * 3.4 + i * 2))).toFixed(3)});`;
  if (nama === "b-hp") {
    root(`scale(${muncul.toFixed(3)}) rotate(${(Math.sin(t * 2.2) * 2.5).toFixed(1)}deg)`, ada);
    [1, 2, 3].forEach((i) => s("#kilau" + i, kedip(i)));
  }
  if (nama === "b-uang") {
    root("none", ada);
    for (let i = 1; i <= 8; i++) {
      const q = halus(jepit((d - i * 0.05) / 0.55));
      s("#u" + i, `${fb}opacity:${q > 0 ? 1 : 0};transform:translate(${((1 - q) * (500 - 120 * i)) * 0}px,${(Math.sin(t * 4 + i) * 16 + (1 - q) * 120).toFixed(0)}px) scale(${(0.2 + 0.8 * lenting((d - i * 0.05) / 0.6)).toFixed(3)}) rotate(${(Math.sin(t * 3 + i * 3) * 9).toFixed(0)}deg);`);
    }
  }
  if (nama === "b-jagung") {
    // kulit terbuka, bulir menyala dari bawah ke atas
    root(`scale(${muncul.toFixed(3)}) rotate(${(Math.sin(t * 1.6) * 2).toFixed(1)}deg)`, ada);
    const buka = halus(jepit((d - 0.15) / 0.6));
    s("#kulit_kiri", `transform-box:view-box;transform-origin:500px 865px;transform:rotate(${(14 * (1 - buka) - 4 * buka).toFixed(1)}deg);`);
    s("#kulit_kanan", `transform-box:view-box;transform-origin:500px 865px;transform:rotate(${(-14 * (1 - buka) + 4 * buka).toFixed(1)}deg);`);
    for (let i = 1; i <= 6; i++) {
      const u = d - 0.55 - (i - 1) * 0.22;
      const denyut = u > 0 && u < 0.3 ? Math.sin((u / 0.3) * Math.PI) : 0;
      s("#b" + i, `${fb}filter:brightness(${(u < 0 ? 0.55 : 1 + 0.55 * denyut).toFixed(2)});transform:scale(${(1 + 0.09 * denyut).toFixed(3)});`);
    }
  }
  if (nama === "b-bolong") {
    root(`scale(${muncul.toFixed(3)}) rotate(${(Math.sin(t * 1.3) * 3).toFixed(1)}deg)`, ada);
    for (let i = 1; i <= 5; i++) {
      const q = lenting((d - 0.3 - (i - 1) * 0.35) / 0.35);
      s("#lubang" + i, `${fb}opacity:${q > 0 ? 1 : 0};transform:scale(${q.toFixed(3)});`);
    }
  }
  if (nama === "b-daun") {
    root("none", ada);
    for (let i = 1; i <= 4; i++) {
      const sisi = i <= 2 ? -1 : 1;
      const q = halus(jepit(d / 0.6));
      s("#daun" + i, `transform:translateX(${(sisi * 320 * (1 - q) + sisi * Math.sin(t * 2 + i) * 14).toFixed(0)}px) translateY(${(Math.sin(t * 1.7 + i * 2) * 14).toFixed(0)}px);`);
    }
  }
  if (nama === "b-benih") {
    root(`scale(${muncul.toFixed(3)})`, ada);
    s("#sinar", `transform-box:view-box;transform-origin:500px 500px;transform:rotate(${(t * 28).toFixed(0)}deg);`);
    [1, 2, 3].forEach((i) => s("#biji" + i, `${fb}transform:translateY(${(Math.sin(t * 4 + i * 2) * 24).toFixed(0)}px) rotate(${(Math.sin(t * 3 + i) * 10).toFixed(0)}deg);`));
  }
  if (nama === "b-tunas") {
    root("none", ada);
    for (let i = 1; i <= 4; i++) {
      const q = lenting((d - (i - 1) * 0.55) / 0.7);
      s("#t" + i, `transform-box:fill-box;transform-origin:50% 100%;opacity:${q > 0 ? 1 : 0};transform:scaleY(${q.toFixed(3)}) rotate(${(Math.sin(t * 2 + i) * 2).toFixed(1)}deg);`);
    }
  }
  if (nama === "b-roda") {
    root(`scale(${muncul.toFixed(3)})`, ada);
    s("#roda", `transform-box:view-box;transform-origin:500px 500px;`);
    s("#matahari,." + k + " #awan", `${fb}transform:scale(${(1 + 0.07 * Math.sin(t * 5)).toFixed(3)});`);
    s("#hujan", `transform:translateY(${((t * 80) % 24).toFixed(0)}px);`);
    s("svg", `overflow:visible;transform-origin:50% 50%;transform:scale(${muncul.toFixed(3)}) rotate(${(halus(jepit((d - 0.8) / 0.9)) * 180).toFixed(0)}deg);${ada}`);
  }
  if (nama === "b-retak") {
    root("none", ada);
    for (let i = 1; i <= 3; i++) s("#retak" + i, `stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - halus(jepit((d - (i - 1) * 0.3) / 0.8)))).toFixed(1)};`);
  }
  return r.join("");
};

type KataT = { t: string; startMs: number; endMs: number };
type PotongT = { startMs: number; endMs: number; kata: KataT[] };
const PENTING = /^(panennya|besarbesar|penuh|indah|bertepuk|tangan|diam|menanam|tidak|duduk|sampingnya|benih|tanah|gagal|keberhasilan|hasil|lupa|menanamnya|indahnya|panen|bersama)$/;

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const svgPenuh = (anak: React.ReactNode) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>
  </AbsoluteFill>
);
const tebal: React.CSSProperties = { fontFamily: HURUF, fontWeight: 800, textAlign: "center", color: KERTAS, WebkitTextStroke: `14px ${GARIS}`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(43,29,24,0.55)" };
const Biji = ({ x, y, s, r = 0 }: { x: number; y: number; s: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 -60 C52 -56 58 6 24 48 Q0 68 -24 48 C-58 6 -52 -56 0 -60 Z" fill="#F2B632" stroke={GARIS} strokeWidth="9" />
    <ellipse cx="0" cy="24" rx="15" ry="24" fill="#FFF0C4" />
  </g>
);
const Daun = ({ d = DAUN }: { d?: string }) => (
  <g>
    <path d="M0 0 C260 -190 760 -170 1180 30 C760 40 320 150 0 0 Z" fill={d} stroke={GARIS} strokeWidth="14" />
    <path d="M20 0 C330 -50 760 -40 1150 28" fill="none" stroke="#D8C877" strokeWidth="14" strokeLinecap="round" />
  </g>
);

export const HiasanPanen = ({ jenis, frame, ms, potong }: { jenis: string; frame: number; ms: number; potong: PotongT[] }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  const a = Number(p[0] ?? 0);
  const d = t - a;
  if (nama === "b-kata") {
    // b-kata:sampai  teks kinetik; kata kunci emas bergaris bawah merah. "sampai" = detik teks narasi disembunyikan.
    if (p[0] && t >= a) return null;
    const kini = [...potong].reverse().find((x) => x.kata[0] && x.kata[0].startMs <= ms + 90);
    if (!kini) return null;
    return penuh(
      <div style={{ position: "absolute", left: 65, width: 950, top: 280, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 82, lineHeight: 1.2 }}>
        {kini.kata.map((w, i) => {
          const q = i === 0 && w.startMs < 200 ? 1 : lenting((ms - w.startMs + 90) / 280);
          const kuat = PENTING.test(w.t.toLowerCase().replace(/[^a-z]/g, ""));
          const garis = halus(jepit((ms - w.startMs - 80) / 320));
          return (
            <span key={w.startMs} style={{ ...tebal, position: "relative", display: "inline-block", margin: kuat ? "0 0.34em" : "0 0.17em", transform: `translateY(${(1 - q) * 40}px) scale(${q * (kuat ? 1.14 : 1)})`, opacity: q > 0 ? 1 : 0, color: kuat ? EMAS : KERTAS }}>
              {w.t}
              {kuat ? (
                <svg viewBox="0 0 100 14" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -14, width: "100%", height: 24, overflow: "visible" }}>
                  <path d="M2 8 C 22 2, 40 13, 58 7 S 88 3, 98 8" fill="none" stroke={MERAH} strokeWidth="11" strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - garis} opacity={garis > 0 ? 1 : 0} />
                </svg>
              ) : null}
            </span>
          );
        })}
      </div>,
    );
  }
  if (d < 0) return null;
  if (nama === "b-teks") {
    // b-teks:saat:y:ukuran:warna:isi  (isi boleh memakai | untuk baris baru)
    const y = Number(p[1] ?? 560);
    const uk = Number(p[2] ?? 100);
    const q = a === 0 ? 1 + 0.12 * Math.sin(jepit(d / 0.45) * Math.PI) : lenting(d / 0.35);
    return penuh(
      <div style={{ ...tebal, position: "absolute", left: 65, width: 950, top: y, fontSize: uk, lineHeight: 1.12, color: p[3] === "emas" ? EMAS : p[3] === "merah" ? "#FF6B52" : KERTAS, transform: `scale(${q}) rotate(${-2 + Math.sin(t * 3) * 1}deg)` }}>
        {p.slice(4).join(":").split("|").map((b) => <div key={b}>{b}</div>)}
      </div>,
    );
  }
  if (nama === "b-nol") {
    // angka 0 di layar HP  b-nol:saat:x:y
    const q = lenting(d / 0.35);
    return penuh(<div style={{ position: "absolute", left: Number(p[1]) - 150, width: 300, top: Number(p[2]) - 170, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 290, color: "#8C8078", transform: `scale(${q}) translateX(${Math.sin(t * 24) * 6 * (1 - jepit(d / 0.8))}px)` }}>0</div>);
  }
  if (nama === "b-tepuk") {
    // percikan tepuk tangan dan "PLOK!"
    const titik = [[180, 800], [900, 760], [320, 640], [770, 1000], [140, 1100], [940, 1150]];
    return penuh(
      <>
        {titik.map(([x, y], i) => {
          const u = ((d * 2.1 + acak(i)) % 1);
          const tampil = d > i * 0.12;
          return tampil ? (
            <div key={i} style={{ position: "absolute", left: x - 110, width: 220, top: y - 40, ...tebal, fontSize: 58, color: i % 2 ? EMAS : KERTAS, opacity: Math.sin(u * Math.PI), transform: `translateY(${-u * 60}px) scale(${0.7 + 0.5 * u}) rotate(${(i % 2 ? 1 : -1) * 10}deg)` }}>PLOK!</div>
          ) : null;
        })}
      </>,
    );
  }
  if (nama === "b-tanya") {
    return svgPenuh(
      [0, 1, 2].map((i) => {
        const q = lenting((d - i * 0.22) / 0.4);
        return q > 0 ? (
          <text key={i} x={[190, 880, 800][i]} y={[760, 700, 900][i] + Math.sin(t * 3 + i * 2) * 18} fontSize={[190, 150, 100][i]} fontFamily={HURUF} fontWeight="800" textAnchor="middle" fill={KERTAS} stroke={GARIS} strokeWidth="14" paintOrder="stroke" opacity={jepit(q)} transform={`rotate(${Math.sin(t * 4 + i) * 7} ${[190, 880, 800][i]} ${[760, 700, 900][i]})`}>?</text>
        ) : null;
      }),
    );
  }
  if (nama === "b-hujanbiji") {
    // butir jagung beterbangan  b-hujanbiji:saat:jumlah
    const n = Number(p[1] ?? 14);
    return svgPenuh(
      Array.from({ length: n }, (_, i) => {
        const u = d * 0.35 + acak(i);
        const v = u % 1;
        return d * 0.35 > acak(i + 9) * 0.3 ? <Biji key={i} x={60 + acak(i + 2) * 960 + Math.sin(t * 2 + i) * 30} y={520 + v * 1300} s={0.35 + acak(i + 5) * 0.3} r={t * 90 + i * 40} /> : null;
      }),
    );
  }
  if (nama === "b-tanah") {
    // bongkah tanah terpental tiap hentakan cangkul  b-tanah:saat:x:y
    const x = Number(p[1] ?? 760);
    const y = Number(p[2] ?? 1640);
    const u = (d % 0.75) / 0.75;
    return svgPenuh(
      Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={x + (acak(i) - 0.35) * 420 * u} cy={y - Math.sin(u * Math.PI) * (90 + acak(i + 3) * 230)} r={10 + acak(i + 6) * 18} fill="#8A5A36" stroke={GARIS} strokeWidth="5" opacity={1 - u * u} />
      )),
    );
  }
  if (nama === "b-busur") {
    // benih terbang dari tangan yang memberi ke tangan yang menerima  b-busur:saat
    return svgPenuh(
      Array.from({ length: 7 }, (_, i) => {
        const u = (d * 0.65 + i / 7) % 1;
        if (d * 0.65 < i / 7) return null;
        const x = 230 + u * 620;
        const y = 880 - Math.sin(u * Math.PI) * 280 + u * 320;
        return <Biji key={i} x={x} y={y} s={0.55} r={u * 360} />;
      }),
    );
  }
  if (nama === "b-penutup") {
    // kartu teks penutup  b-penutup:saat
    const q = lenting(d / 0.45);
    const q2 = lenting((d - 0.9) / 0.45);
    return penuh(
      <div style={{ position: "absolute", left: 65, width: 950, top: 275, textAlign: "center", fontFamily: HURUF, fontWeight: 800 }}>
        <div style={{ ...tebal, fontSize: 74, lineHeight: 1.15, transform: `scale(${q})` }}>Jangan cuma tunjukkan hasilnya.</div>
        <div style={{ marginTop: 22, display: "inline-block", background: KERTAS, color: GARIS, border: `8px solid ${GARIS}`, borderRadius: 36, padding: "8px 34px 18px", fontSize: 72, lineHeight: 1.16, transform: `scale(${q2}) rotate(-1.5deg)` }}>
          Ajarkan juga <span style={{ color: "#C0311F" }}>caranya.</span>
        </div>
      </div>,
    );
  }
  return null;
};

export const PeralihanPanen = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = [9, 11];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  const maju = lf <= 0 ? (lf + T) / T : 1 + lf / B; // 0..2
  if (jenis === "b-kulit") {
    // dua helai kulit jagung menutup lalu terkelupas ke samping
    return svgPenuh(
      [0, 1].map((i) => (
        <g key={i} transform={i ? `translate(${W} 0) scale(-1 1)` : undefined}>
          <g transform={`translate(${(c - 1) * 760} 0) rotate(${(1 - c) * -16} 0 ${H})`}>
            <path d={`M-200 -80 H430 C640 420 690 1250 500 ${H + 80} H-200 Z`} fill={DAUN} stroke={GARIS} strokeWidth="18" />
            {[60, 190, 320].map((x, j) => <path key={x} d={`M${x} -60 C${x + 180 + j * 20} 500 ${x + 190} 1300 ${x + 60} ${H + 60}`} fill="none" stroke={j % 2 ? "#D8C877" : DAUN2} strokeWidth="18" strokeLinecap="round" />)}
          </g>
        </g>
      )),
    );
  }
  if (jenis === "b-daun") {
    // daun-daun jagung menyapu layar dari kanan ke kiri
    return svgPenuh(
      <g>
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`translate(${1180 - maju * 1250 + (i % 3) * 140 - 320} ${-60 + i * 180}) rotate(${-14 + (i % 4) * 8 + Math.sin(lf * 0.6 + i) * 4}) scale(1.35)`}>
            <Daun d={i % 2 ? DAUN : DAUN2} />
          </g>
        ))}
      </g>,
    );
  }
  if (jenis === "b-usap") {
    // usapan jari di layar HP: bidang layar lewat bersama jempol
    const x = -1180 + maju * 1180;
    return svgPenuh(
      <g>
        <rect x={x} y="-40" width="1180" height={H + 80} rx="90" fill="#F6F0E4" stroke="#3A2A24" strokeWidth="46" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={x + 130} y={330 + i * 290} width={920 - (i % 2) * 220} height="150" rx="40" fill="#E2D8C6" />)}
        <g transform={`translate(${x + 1120} 1180) rotate(-24)`}>
          <rect x="-75" y="0" width="150" height="520" rx="75" fill="#C07A48" stroke={GARIS} strokeWidth="16" />
          <ellipse cx="0" cy="66" rx="44" ry="52" fill="#E9B48A" />
          <circle cx="0" cy="40" r={90 + 60 * c} fill="none" stroke={EMAS} strokeWidth="14" opacity={c} />
        </g>
      </g>,
    );
  }
  if (jenis === "b-biji") {
    // butir jagung raksasa berjatuhan menutup layar lalu gugur
    return svgPenuh(
      <g>
        {Array.from({ length: 90 }, (_, i) => {
          const gx = (i % 8) * 155 + (Math.floor(i / 8) % 2) * 75;
          const gy = Math.floor(i / 8) * 175 - 40;
          const tunda = acak(i) * 0.25;
          const q = halus(jepit((maju - tunda) / 0.75));
          const jatuh = halus(jepit((maju - 1 - tunda) / 0.75));
          return <Biji key={i} x={gx} y={gy - (1 - q) * 2100 + jatuh * 2200} s={2} r={(acak(i + 3) - 0.5) * 40 + (1 - q) * 200} />;
        })}
      </g>,
    );
  }
  if (jenis === "b-cangkul") {
    // hentakan cangkul: tanah menyembur dari bawah menutup layar
    const y = H + 200 - c * (H + 420);
    return svgPenuh(
      <g transform={`translate(${Math.sin(lf * 2.6) * 16 * c} 0)`}>
        <path d={`M-40 ${y} q90 -110 190 -10 q100 -140 230 -20 q110 -90 220 10 q120 -150 250 -20 q90 -80 210 30 V${H + 420} H-40 Z`} fill="#6F4327" stroke={GARIS} strokeWidth="18" />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={acak(i) * W} cy={y + 80 + acak(i + 4) * H * 0.9} r={20 + acak(i + 8) * 50} fill={i % 2 ? "#8A5A36" : "#54311C"} />)}
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={acak(i + 20) * W} cy={y - 80 - acak(i + 30) * 280 * c} r={14 + acak(i + 40) * 30} fill="#8A5A36" stroke={GARIS} strokeWidth="6" />)}
      </g>,
    );
  }
  if (jenis === "b-musim") {
    // lingkaran musim berputar: separuh panas, separuh hujan
    const r = c * 1500;
    return svgPenuh(
      <g transform={`translate(540 960) rotate(${lf * 14})`}>
        <path d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0 Z`} fill="#F2B632" />
        <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill="#2F6FA8" />
        <circle r={r} fill="none" stroke="#8A5A36" strokeWidth={r * 0.07} />
        <circle cx="0" cy={-r * 0.3} r={r * 0.12} fill="#FFE08A" stroke={GARIS} strokeWidth="14" />
        {[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M${i * r * 0.14} ${r * 0.2} l${-r * 0.04} ${r * 0.14}`} stroke={KERTAS} strokeWidth={r * 0.025} strokeLinecap="round" />)}
      </g>,
    );
  }
  // b-tumbuh: batang jagung tumbuh dari bawah memenuhi layar lalu rebah ke samping
  return svgPenuh(
    <g>
      {Array.from({ length: 9 }, (_, i) => {
        const x = i * 135;
        const q = halus(jepit(lf <= 0 ? (lf + T) / T + (i % 2) * 0.05 : 1));
        const geser = lf <= 0 ? 0 : (lf / B) * (i < 4.5 ? -1 : 1) * 1200;
        const tinggi = q * 2200;
        return (
          <g key={i} transform={`translate(${x + geser} ${H + 40})`}>
            <rect x="-55" y={-tinggi} width="110" height={tinggi} rx="40" fill={i % 2 ? DAUN : DAUN2} stroke={GARIS} strokeWidth="14" />
            {[0.2, 0.42, 0.64, 0.86].map((u, j) => (
              <g key={u} transform={`translate(0 ${-tinggi * u}) scale(${(j % 2 ? -1 : 1) * 0.24 * q} ${0.55 * q}) rotate(-24)`}>
                <Daun d={(i + j) % 2 ? DAUN : DAUN2} />
              </g>
            ))}
            <g transform={`translate(0 ${-tinggi})`}>
              <ellipse rx={62 * q} ry={130 * q} fill="#F2B632" stroke={GARIS} strokeWidth="12" />
            </g>
          </g>
        );
      })}
    </g>,
  );
};
