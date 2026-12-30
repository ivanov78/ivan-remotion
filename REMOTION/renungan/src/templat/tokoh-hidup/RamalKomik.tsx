// Tambahan untuk video "Ramalan": kabut takut yang menebal lalu tersapu, ponsel, segitiga awas,
// gigi jatuh, bola kristal, jejak dua orang, salib cahaya, hati yang kembali. Aktif lewat nama "r-...".
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#2B1D18";
const KERTAS = "#FFF8EA";
const EMAS = "#FFD045";
const MERAH = "#B8321F";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));

export const cssRamal = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("r-")) return "";
  const [nama, ...p] = mode.split(":");
  const a = Number(p[0] ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  const muncul = lenting((t - a) / 0.4);
  if (nama === "r-kabut" || nama === "r-sapu") {
    // r-kabut:kuat  asap merapat dari tepi; r-sapu:saat  asap tersapu keluar
    const sapu = nama === "r-sapu" ? halus(jepit((t - a) / 1.3)) : 0;
    const kuat = nama === "r-kabut" ? a : 0.95;
    const rapat = (nama === "r-kabut" ? 1.28 - 0.26 * kuat * halus(jepit(t / 1.2)) : 1.04) + sapu * 0.9;
    root(`scale(${rapat.toFixed(3)},${(rapat * 1.72).toFixed(3)})`, `opacity:${(Math.min(0.92, 0.3 + kuat * 0.65) * (1 - sapu)).toFixed(2)};`);
    for (let i = 1; i <= 6; i++) s("#k" + i, `${fb}transform:translate(${(Math.sin(t * 1.5 + i) * 26).toFixed(0)}px,${(Math.cos(t * 1.2 + i * 2) * 22).toFixed(0)}px) rotate(${(Math.sin(t * 0.9 + i) * 7).toFixed(1)}deg) scale(${(1 + 0.07 * Math.sin(t * 2.2 + i)).toFixed(3)});`);
  }
  if (nama === "r-ponsel") {
    root(`scale(${muncul.toFixed(3)}) rotate(${(Math.sin(t * 2) * 1.6).toFixed(1)}deg)`, `opacity:${t >= a ? 1 : 0};`);
    ["#suka", "#komentar", "#teruskan"].forEach((id, i) => s(id, `${fb}transform:scale(${(1 + 0.18 * Math.pow(Math.max(0, Math.sin(t * 5 - i * 1.6)), 3)).toFixed(3)});`));
  }
  if (nama === "r-awas") {
    root(`scale(${muncul.toFixed(3)}) rotate(${(Math.sin(t * 34) * 3 * jepit(1.4 - (t - a))).toFixed(1)}deg)`, `opacity:${t >= a ? 1 : 0};`);
    s("#seru", `${fb}transform:scale(${(1 + 0.12 * Math.sin(t * 12)).toFixed(3)});`);
    [1, 2, 3].forEach((i) => s("#sinar" + i, `opacity:${Math.floor(t * 7 + i) % 3 === 0 ? 0.2 : 1};`));
  }
  if (nama === "r-gigi") {
    const d = t - a;
    const jatuh = d < 0.4 ? -(1 - jepit(d / 0.4) ** 2) * 160 : -Math.abs(Math.sin((d - 0.4) * 8)) * 45 * Math.exp(-(d - 0.4) * 2.5);
    root(`translateY(${jatuh.toFixed(1)}%) rotate(${(Math.sin(t * 9) * 8 * jepit(1.6 - d)).toFixed(1)}deg)`, `opacity:${d >= 0 ? 1 : 0};`);
    [1, 2, 3].forEach((i) => s("#b" + i, `${fb}transform:rotate(${(t * 140 * (i % 2 ? 1 : -1)).toFixed(0)}deg) scale(${(0.7 + 0.5 * Math.abs(Math.sin(t * 6 + i * 2))).toFixed(3)});`));
  }
  if (nama === "r-kristal") {
    root(`translateY(${(Math.sin(t * 2.2) * 5).toFixed(1)}%) scale(${muncul.toFixed(3)})`, `opacity:${t >= a ? 1 : 0};`);
    s("#pusaran", `transform-box:view-box;transform-origin:500px 445px;transform:rotate(${(t * 130).toFixed(0)}deg);`);
    [1, 2, 3].forEach((i) => s("#s" + i, `${fb}transform:scale(${(0.6 + 0.7 * Math.abs(Math.sin(t * 4 + i * 2))).toFixed(3)});`));
  }
  if (nama === "r-jejak") {
    // r-jejak:saat  dua pasang jejak tumbuh berdampingan
    root("none");
    for (let i = 1; i <= 6; i++) {
      for (const [sisi, geser] of [["a", 0], ["b", 0.14]] as const) {
        s("#" + sisi + i, `${fb}opacity:${jepit((t - a - (i - 1) * 0.34 - geser) / 0.18).toFixed(2)};transform:scale(${lenting((t - a - (i - 1) * 0.34 - geser) / 0.3).toFixed(3)});`);
      }
    }
  }
  if (nama === "r-salib") {
    // r-salib:saat  atas ke bawah, lalu dari bahu kiri ke bahu kanan (dilihat penonton: kanan ke kiri)
    const d = t - a;
    root("none", `opacity:${d >= 0 ? 1 : 0};`);
    s("#tegak", `clip-path:inset(0 0 ${(100 * (1 - halus(jepit(d / 0.6)))).toFixed(1)}% 0);`);
    s("#datar", `clip-path:inset(0 0 0 ${(100 * (1 - halus(jepit((d - 0.75) / 0.6)))).toFixed(1)}%);`);
    [[1, 0], [2, 0.55], [4, 0.75], [3, 1.3]].forEach(([i, w]) => s("#k" + i, `${fb}opacity:${d >= w ? 1 : 0};transform:scale(${(lenting((d - w) / 0.3) * (1 + 0.2 * Math.sin(t * 5 + i))).toFixed(3)});`));
  }
  if (nama === "r-hati") {
    // r-hati:saat  hati pulang dari kanan ke tengah, lalu berdenyut
    const q = halus(jepit((t - a) / 1.1));
    root(`translate(${((1 - q) * 210).toFixed(0)}%,${(-Math.sin(q * Math.PI) * 60).toFixed(0)}%) rotate(${((1 - q) * 30).toFixed(0)}deg)`, `opacity:${t >= a ? 1 : 0};`);
    s("#hati", `${fb}transform:scale(${(1 + 0.1 * Math.pow(Math.max(0, Math.sin(t * 5)), 3)).toFixed(3)});`);
    s("#sinar", `${fb}opacity:${q.toFixed(2)};transform:rotate(${(t * 25).toFixed(0)}deg);`);
    s("#tali", `opacity:${(1 - q).toFixed(2)};`);
  }
  return r.join("");
};

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const huruf: React.CSSProperties = { fontFamily: HURUF, fontWeight: 800, textAlign: "center", color: GARIS };
const garisTeks: React.CSSProperties = { WebkitTextStroke: `14px ${GARIS}`, paintOrder: "stroke fill" };
const svgPenuh = (anak: React.ReactNode) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>
  </AbsoluteFill>
);
const Tanya = ({ x, y, s, warna = EMAS }: { x: number; y: number; s: number; warna?: string }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={HURUF} fontWeight="800" fontSize={s} fill={warna} stroke={GARIS} strokeWidth="10" paintOrder="stroke">?</text>
);

type KataT = { t: string; startMs: number; endMs: number };
type PotongT = { startMs: number; endMs: number; kata: KataT[] };
const PENTING = /^(percaya|allah|minggu|senin|awas|sial|tidur|demam|curiga|kirim|gigi|copot|tenang|peramal|makan|apa|serahkan|hati|yesus|janganlah|khawatir|besok|siapa|bersama|jangan|diteruskan|tutup|salib|tuhan|kepadamu)$/;

export const HiasanRamal = ({ jenis, frame, ms, potong }: { jenis: string; frame: number; ms: number; potong: PotongT[] }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  const a = Number(p[0] ?? 0);
  const d = t - a;
  if (nama === "r-kata") {
    const kini = [...potong].reverse().find((x) => x.kata[0] && x.kata[0].startMs <= ms + 90);
    if (!kini) return null;
    return penuh(
      <div style={{ position: "absolute", left: 65, width: 950, top: 280, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 86, lineHeight: 1.16 }}>
        {kini.kata.map((w) => {
          const q = lenting((ms - w.startMs + 90) / 280);
          const kuat = PENTING.test(w.t.toLowerCase().replace(/[^a-z]/g, ""));
          return (
            <span key={w.startMs} style={{ display: "inline-block", margin: "0 0.17em", transform: `translateY(${(1 - q) * 40}px) scale(${q}) rotate(${kuat ? (w.startMs % 2 ? 2 : -2) : 0}deg)`, opacity: q > 0 ? 1 : 0, color: kuat ? EMAS : KERTAS, ...garisTeks, textShadow: "0 8px 0 rgba(43,29,24,0.55)" }}>{w.t}</span>
          );
        })}
      </div>,
    );
  }
  if (d < 0) return null;
  if (nama === "r-suara") {
    // gelombang suara iman melebar dari mulut  r-suara:saat:x:y
    const x = Number(p[1] ?? 540);
    const y = Number(p[2] ?? 900);
    return svgPenuh(
      Array.from({ length: 4 }, (_, i) => {
        const q = (d * 0.9 - i * 0.25 + 4) % 1;
        if (d * 0.9 < i * 0.25) return null;
        return <circle key={i} cx={x} cy={y} r={120 + q * 560} fill="none" stroke={EMAS} strokeWidth={18 * (1 - q) + 3} opacity={(1 - q) * 0.75} />;
      }),
    );
  }
  if (nama === "r-sobek") {
    // lembar kalender Minggu tersobek, tinggal Senin
    const q = halus(jepit((d - 0.25) / 0.6));
    const lembar = (teks: string, warna: string, gaya: React.CSSProperties) => (
      <div style={{ ...huruf, position: "absolute", left: 0, top: 0, width: 330, background: KERTAS, border: `9px solid ${GARIS}`, borderRadius: 26, overflow: "hidden", boxShadow: "0 12px 0 rgba(43,29,24,0.35)", ...gaya }}>
        <div style={{ background: warna, height: 52, borderBottom: `7px solid ${GARIS}` }} />
        <div style={{ fontSize: 68, padding: "20px 0 30px", color: warna }}>{teks}</div>
      </div>
    );
    return penuh(
      <div style={{ position: "absolute", left: 80, top: 560, transform: `scale(${lenting(d / 0.3) * (1 - jepit((t - a - 2.2) / 0.3))})` }}>
        {lembar("SENIN", MERAH, {})}
        {lembar("MINGGU", "#2F6B66", { transform: `translate(${-240 * q}px, ${520 * q * q}px) rotate(${-55 * q}deg)`, opacity: 1 - jepit((q - 0.8) * 5) })}
      </div>,
    );
  }
  if (nama === "r-jam") {
    // jarum jam berputar cepat  r-jam:saat
    return svgPenuh(
      <g transform={`translate(220 700) scale(${lenting(d / 0.4)})`}>
        <circle r="135" fill={KERTAS} stroke={GARIS} strokeWidth="14" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-112" x2="0" y2="-94" stroke={GARIS} strokeWidth="9" transform={`rotate(${i * 30})`} />)}
        <line x1="0" y1="0" x2="0" y2="-64" stroke={GARIS} strokeWidth="17" strokeLinecap="round" transform={`rotate(${d * d * 130})`} />
        <line x1="0" y1="0" x2="0" y2="-98" stroke={MERAH} strokeWidth="10" strokeLinecap="round" transform={`rotate(${d * d * 900})`} />
        <circle r="13" fill={GARIS} />
      </g>,
    );
  }
  if (nama === "r-termo") {
    // termometer: naik sedikit saja, takutnya yang besar
    const isi = 90 + halus(jepit(d / 0.5)) * 70;
    return svgPenuh(
      <g transform={`translate(880 760) scale(${lenting(d / 0.3)}) rotate(${Math.sin(t * 30) * 4})`}>
        <rect x="-40" y="-190" width="80" height="330" rx="40" fill={KERTAS} stroke={GARIS} strokeWidth="14" />
        <circle cy="160" r="68" fill={MERAH} stroke={GARIS} strokeWidth="14" />
        <rect x="-17" y={130 - isi} width="34" height={isi} fill={MERAH} />
      </g>,
    );
  }
  if (nama === "r-kirim") {
    // bungkusan "kiriman" khayalan melayang
    const pos = [[170, 720], [900, 640], [930, 1060]];
    return svgPenuh(
      pos.map(([x, y], i) => {
        const q = lenting((d - i * 0.22) / 0.35);
        return q > 0 ? (
          <g key={i} transform={`translate(${x} ${y + Math.sin(t * 4 + i * 2) * 26}) rotate(${Math.sin(t * 3 + i) * 14}) scale(${q})`}>
            <rect x="-78" y="-62" width="156" height="124" rx="18" fill="#6B4A8C" stroke={GARIS} strokeWidth="11" />
            <path d="M-78 -10 H78 M0 -62 V62" stroke={GARIS} strokeWidth="9" />
            <Tanya x={0} y={32} s={96} />
          </g>
        ) : null;
      }),
    );
  }
  if (nama === "r-tanya") {
    // balon pikiran peramal: makan apa?
    const q = lenting(d / 0.35);
    return penuh(
      <>
        {[[640, 840, 22], [690, 780, 34]].map(([x, y, rr], i) => (
          <div key={i} style={{ position: "absolute", left: x - rr, top: y - rr, width: rr * 2, height: rr * 2, borderRadius: rr, background: KERTAS, border: `7px solid ${GARIS}`, transform: `scale(${lenting((d - i * 0.08) / 0.2)})` }} />
        ))}
        <div style={{ ...huruf, position: "absolute", left: 500, top: 560, width: 500, padding: "34px 0 44px", background: KERTAS, border: `10px solid ${GARIS}`, borderRadius: 110, fontSize: 70, lineHeight: 1.1, transform: `scale(${q}) rotate(${Math.sin(t * 3) * 2}deg)` }}>makan apa<br />besok?</div>
      </>,
    );
  }
  if (nama === "r-bingung") {
    return svgPenuh(
      Array.from({ length: 7 }, (_, i) => {
        const q = lenting((d - i * 0.12) / 0.3);
        const x = [150, 330, 520, 730, 920, 110, 970][i];
        const y = [760, 620, 690, 600, 750, 1000, 990][i];
        return q > 0 ? <g key={i} transform={`translate(${x} ${y + Math.sin(t * 4 + i) * 22}) scale(${q}) rotate(${Math.sin(t * 3 + i) * 16})`}><Tanya x={0} y={0} s={130 + (i % 3) * 30} /></g> : null;
      }),
    );
  }
  if (nama === "r-sinar") {
    // sinar lembut dari atas kepala  r-sinar:saat:y
    const y = Number(p[1] ?? 900);
    return (
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: halus(jepit(d / 0.9)) * 0.28 }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <g transform={`translate(540 ${y}) rotate(${t * 8})`}>
            {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0 L-90 -1300 L90 -1300 Z" fill="#FFE7A0" opacity={0.35 + 0.2 * Math.sin(t * 2 + i * 2)} transform={`rotate(${i * 22.5})`} />)}
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (nama === "r-kalender") {
    // lembar "besok" kosong berkibar
    return penuh(
      <div style={{ ...huruf, position: "absolute", left: 650, top: 600, width: 340, background: KERTAS, border: `9px solid ${GARIS}`, borderRadius: 26, overflow: "hidden", boxShadow: "0 12px 0 rgba(43,29,24,0.35)", transformOrigin: "50% 0%", transform: `scale(${lenting(d / 0.35)}) rotate(${Math.sin(t * 3.4) * 7}deg)` }}>
        <div style={{ background: "#2E6F9E", color: KERTAS, fontSize: 52, padding: "6px 0 12px", borderBottom: `7px solid ${GARIS}` }}>BESOK</div>
        <div style={{ fontSize: 150, lineHeight: 1.4, color: "#B9AE97" }}>?</div>
      </div>,
    );
  }
  if (nama === "r-stop") {
    // r-stop:saat  tombol Teruskan ditekan... lalu dicoret
    const coret = halus(jepit((d - 0.2) / 0.4));
    return penuh(
      <div style={{ position: "absolute", left: 250, top: 560, width: 580, height: 170, transform: `scale(${lenting(d / 0.3)}) rotate(${Math.sin(t * 40) * 3 * jepit(1 - d)}deg)` }}>
        <div style={{ ...huruf, position: "absolute", inset: 0, borderRadius: 100, border: `10px solid ${GARIS}`, background: coret >= 1 ? "#BDB3A6" : "#2E6F9E", color: KERTAS, fontSize: 72, lineHeight: "144px" }}>Teruskan ➜</div>
        <svg width="580" height="170" style={{ position: "absolute", overflow: "visible" }}>
          {[["M20 -40 L560 210", coret], ["M560 -40 L20 210", halus(jepit((d - 0.55) / 0.35))]].map(([path, q], i) => (
            <g key={i}>
              <path d={path as string} stroke={GARIS} strokeWidth="56" strokeLinecap="round" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - (q as number)} opacity={(q as number) > 0 ? 1 : 0} />
              <path d={path as string} stroke="#E0452F" strokeWidth="32" strokeLinecap="round" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - (q as number)} opacity={(q as number) > 0 ? 1 : 0} />
            </g>
          ))}
        </svg>
      </div>,
    );
  }
  if (nama === "r-mati") {
    // layar ponsel dimatikan: menyusut jadi garis lalu titik, kemudian terbuka lagi
    const tutup = d < 0.45 ? halus(jepit(d / 0.3)) : 1 - halus(jepit((d - 0.6) / 0.3));
    const garis = d > 0.26 && d < 0.6 ? 1 - jepit((d - 0.34) / 0.26) : 0;
    return penuh(
      <>
        <div style={{ position: "absolute", left: 0, width: W, top: 0, height: (H / 2) * tutup, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, width: W, bottom: 0, height: (H / 2) * tutup, background: "#000" }} />
        <div style={{ position: "absolute", left: 540 - 520 * garis, width: 1040 * garis, top: 954, height: 12, borderRadius: 8, background: "#FFFFFF", boxShadow: "0 0 40px 14px rgba(255,255,255,0.8)" }} />
      </>,
    );
  }
  return null;
};

export const PeralihanRamal = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = jenis === "r-cahaya" || jenis === "r-denyut" ? [7, 11] : [9, 10];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  const maju = lf <= 0 ? (lf + T) / T : 1 + lf / B;
  if (jenis === "r-cahaya") return <AbsoluteFill style={{ pointerEvents: "none", background: "#FFF3D6", opacity: c }} />;
  if (jenis === "r-denyut") return <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(circle, rgba(184,50,31,0.35), #5A0F0A)", opacity: c }} />;
  if (jenis === "r-halaman") {
    // lembar kertas besar dibalik dari kanan ke kiri
    const x = W + 200 - maju * (W + 300);
    return svgPenuh(
      <g>
        <path d={`M${x} 0 L${x + W + 200} 0 L${x + W + 200} ${H} L${x - 180} ${H} Z`} fill={KERTAS} stroke={GARIS} strokeWidth="16" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={x + 90} x2={x + W} y1={260 + i * 180} y2={260 + i * 180} stroke="#D8CBB0" strokeWidth="10" />)}
        <path d={`M${x} 0 L${x - 180} ${H}`} stroke="#8A5A36" strokeWidth="40" opacity="0.5" />
      </g>,
    );
  }
  if (jenis === "r-geser") {
    // umpan video digeser ke atas
    const y = H - maju * H;
    return svgPenuh(
      <g transform={`translate(0 ${y})`}>
        <rect x="0" y="0" width={W} height={H} rx="70" fill="#1D1630" stroke={EMAS} strokeWidth="18" />
        <path d="M420 760 L720 960 L420 1160 Z" fill={KERTAS} stroke={GARIS} strokeWidth="14" />
        {[0, 1, 2].map((i) => <circle key={i} cx="960" cy={1180 + i * 170} r="58" fill={["#C9573B", KERTAS, EMAS][i]} stroke={GARIS} strokeWidth="10" />)}
        <rect x="70" y="1640" width="620" height="44" rx="22" fill="#6B4A8C" />
        <rect x="70" y="1720" width="440" height="44" rx="22" fill="#6B4A8C" />
      </g>,
    );
  }
  if (jenis === "r-mata") {
    // kelopak mata menutup
    const k = c * (H / 2 + 170);
    return svgPenuh(
      <g fill="#0D0A18">
        <path d={`M-20 -20 H${W + 20} V${k - 170} Q540 ${k + 170} -20 ${k - 170} Z`} />
        <path d={`M-20 ${H + 20} H${W + 20} V${H - k + 170} Q540 ${H - k - 170} -20 ${H - k + 170} Z`} />
      </g>,
    );
  }
  if (jenis === "r-tirai") {
    // dua tirai songke menutup dari samping
    const lebar = c * (W / 2 + 40);
    return svgPenuh(
      [0, 1].map((i) => (
        <g key={i} transform={i ? `translate(${W} 0) scale(-1 1)` : undefined}>
          <rect x={lebar - W / 2 - 60} y="-20" width={W / 2 + 60} height={H + 40} fill="#1F1A1C" stroke={GARIS} strokeWidth="14" />
          {Array.from({ length: 11 }, (_, j) => <path key={j} d={`M${lebar - 110} ${60 + j * 190} l60 70 l-60 70 l-60 -70 Z`} fill={["#F0B73E", "#C9573B", KERTAS, "#2F6B66"][j % 4]} />)}
        </g>
      )),
    );
  }
  // r-asap (kabut ungu) dan r-kristal (bola ungu mengembang)
  if (jenis === "r-kristal") return svgPenuh(["#6B4A8C", "#8E6BB0", "#C9B4E0"].map((w, i) => <circle key={w} cx="540" cy="1000" r={Math.max(0, c * (1500 - i * 170))} fill={w} stroke={GARIS} strokeWidth="14" />));
  return svgPenuh(
    Array.from({ length: 42 }, (_, i) => {
      const sx = (i % 6) * 216 + acak(i) * 80;
      const sy = Math.floor(i / 6) * 310 + acak(i + 3) * 90;
      return <circle key={i} cx={sx + Math.sin(lf * 0.2 + i) * 30} cy={sy} r={Math.max(0, c * (230 + acak(i + 9) * 80))} fill={["#3B3150", "#4C4066", "#2E2740"][i % 3]} />;
    }),
  );
};
