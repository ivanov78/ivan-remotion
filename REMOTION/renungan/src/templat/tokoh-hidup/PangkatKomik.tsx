// Tambahan untuk video humor "Anak Siapa Paling Tinggi Pangkatnya": meteran pangkat, stempel level, menara pamer,
// kata membanting, meteran jebol. Hanya aktif lewat nama "m-..." (hiasan atau mode benda); episode lain tidak berubah.
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#17100C";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));

export const cssPangkat = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("m-")) return "";
  const [nama, a, b] = mode.split(":");
  const saat = Number(a ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  if (nama === "m-gigil") {
    root(`translate(${(Math.sin(t * 47) * 9).toFixed(1)}px,0) scale(${lenting(t / 0.4).toFixed(3)})`);
    [1, 2, 3].forEach((i) => s("#es" + i, `${fb}transform-origin:50% 0%;transform:scaleY(${jepit((t - 0.25 * i) / 0.5).toFixed(3)});`));
    s("#uapdingin", `${fb}transform:translateY(${(-((t * 90) % 80)).toFixed(0)}px);`);
  }
  if (nama === "m-naik") {
    const q = halus(jepit((t - 0.1) / Math.max(0.2, saat)));
    root(`translate(${(t > saat ? Math.sin(t * 60) * 14 : 0).toFixed(1)}px,0)`);
    s("#isi", `${fb}transform-origin:50% 100%;transform:scaleY(${(0.18 + 0.82 * q).toFixed(3)});`);
    s("#retak", `${fb}opacity:${t >= saat ? 1 : 0};transform:scale(${lenting((t - saat) / 0.3).toFixed(3)});`);
    [1, 2].forEach((i) => s("#asap" + i, `${fb}opacity:${t >= saat ? 1 : 0};transform:translateY(${(-Math.max(0, t - saat) * 90).toFixed(0)}px) scale(${(1 + Math.max(0, t - saat) * 0.5).toFixed(3)});`));
  }
  if (nama === "m-turun") {
    // jatuh dari atas dan memantul tepat di tempatnya, m-turun:saat:jarak
    const q = jepit((t - saat) / 0.55);
    const sisa = Math.max(0, t - saat - 0.55);
    const y = -Number(b ?? 500) * (1 - q * q) - Math.abs(Math.sin(sisa * 15)) * 40 * Math.exp(-sisa * 5);
    root(`translateY(${y.toFixed(0)}px) rotate(${((1 - q) * -35).toFixed(1)}deg)`, `opacity:${t >= saat ? 1 : 0};`);
    s("#jumbai", `${fb}transform-origin:50% 0%;transform:rotate(${(Math.sin(t * 11) * 14).toFixed(1)}deg);`);
    s("#kilap", `${fb}opacity:${q >= 1 && (t * 1.6) % 1 < 0.45 ? 1 : 0.15};`);
  }
  if (nama === "m-kilau") {
    root(`scale(${lenting((t - saat) / 0.35).toFixed(3)}) rotate(${(Math.sin(t * 5) * 9).toFixed(1)}deg)`);
    [1, 2, 3].forEach((i) => s("#kilau" + i, `${fb}transform:scale(${(0.55 + 0.6 * Math.abs(Math.sin(t * 6 + i * 2))).toFixed(3)});`));
  }
  if (nama === "m-asap") {
    root(`scale(${lenting(t / 0.35).toFixed(3)})`);
    [1, 2, 3].forEach((i) => {
      const q = jepit((t - 0.18 * i) / 0.45);
      s("#asap" + i, `${fb}opacity:${q.toFixed(2)};transform:translate(${(Math.sin(t * 3 + i) * 18).toFixed(0)}px,${(60 * (1 - q) - t * 22 * i).toFixed(0)}px) scale(${(lenting(q) * (1 + t * 0.1)).toFixed(3)});`);
    });
  }
  if (nama === "m-jam") {
    root(`rotate(${(Math.sin(t * 40) * 6).toFixed(1)}deg) scale(${lenting(t / 0.3).toFixed(3)})`);
    s("#jarumpanjang", `transform-box:view-box;transform-origin:500px 500px;transform:rotate(${(t * 900).toFixed(0)}deg);`);
    s("#jarumpendek", `transform-box:view-box;transform-origin:500px 500px;transform:rotate(${(t * 150).toFixed(0)}deg);`);
  }
  if (nama === "m-gugur") {
    for (let i = 1; i <= 8; i++) s("#k" + i, `${fb}transform:translate(${(Math.sin(t * 2 + i) * 60).toFixed(0)}px,${(((t * (120 + i * 22) + i * 140) % 1500) - 700).toFixed(0)}px) rotate(${(t * 90 + i * 45).toFixed(0)}deg);`);
  }
  // Kasih Umat: lonceng, awan mendung, matahari, keringat, hati, bulu ayam
  if (nama === "m-lonceng") {
    root(`scale(${lenting(t / 0.4).toFixed(3)})`);
    const ayun = Math.sin(t * 6) * 18;
    s("#lonceng", `transform-box:view-box;transform-origin:500px 180px;transform:rotate(${ayun.toFixed(1)}deg);`);
    s("#bandul", `transform-box:view-box;transform-origin:500px 180px;transform:rotate(${(Math.sin(t * 6 - 0.7) * 24).toFixed(1)}deg);`);
    [1, 2].forEach((i) => s("#gema" + i, `${fb}opacity:${Math.abs(Math.sin(t * 6 + i)).toFixed(2)};transform:scale(${(0.9 + 0.2 * Math.abs(Math.sin(t * 6))).toFixed(3)});`));
  }
  if (nama === "m-awan") {
    root(`translateX(${(Math.sin(t * 2) * 30).toFixed(0)}px) scale(${lenting((t - saat) / 0.4).toFixed(3)})`, `opacity:${t >= saat ? 1 : 0};`);
    s("#petir", `opacity:${(t * 2.3) % 1 < 0.22 ? 1 : 0};`);
    for (let i = 1; i <= 6; i++) {
      const q = (t * 1.8 + i * 0.17) % 1;
      s("#h" + i, `transform:translateY(${(q * 190 - 50).toFixed(0)}px);opacity:${(1 - q * q).toFixed(2)};`);
    }
  }
  if (nama === "m-matahari") {
    const q = lenting((t - saat) / 0.5);
    root(`translateY(${((1 - jepit((t - saat) / 0.4)) * 500).toFixed(0)}px) scale(${q.toFixed(3)})`, `opacity:${t >= saat ? 1 : 0};`);
    s("#sinar", `transform-box:view-box;transform-origin:500px 500px;transform:rotate(${(t * 70).toFixed(0)}deg);`);
  }
  if (nama === "m-tetes") {
    [1, 2, 3].forEach((i) => {
      const q = (t * 1.7 + i * 0.31) % 1;
      s("#t" + i, `${fb}transform:translate(${((i - 2) * 160 * q).toFixed(0)}px,${(-120 * q + 340 * q * q).toFixed(0)}px);opacity:${(1 - q * q * q).toFixed(2)};`);
    });
  }
  if (nama === "m-hati") {
    [1, 2, 3].forEach((i) => {
      const q = halus(jepit((t - saat - i * 0.35) / 0.8));
      s("#hati" + i, `${fb}opacity:${q.toFixed(2)};transform:translateY(${(80 * (1 - q) - Math.max(0, t - saat) * 18).toFixed(0)}px) scale(${(0.6 + 0.4 * q + 0.04 * Math.sin(t * 4 + i)).toFixed(3)});`);
    });
  }
  if (nama === "m-bulu") {
    for (let i = 1; i <= 8; i++) {
      const d = Math.max(0, t - saat);
      s("#b" + i, `${fb}opacity:${t >= saat ? Math.max(0, 1 - d / 1.6).toFixed(2) : 0};transform:translate(${(Math.cos(i * 0.8) * 420 * d).toFixed(0)}px,${(Math.sin(i * 0.8) * 420 * d + 260 * d * d).toFixed(0)}px) rotate(${(d * 300 + i * 40).toFixed(0)}deg);`);
    }
  }
  return r.join("");
};

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const svg = (anak: React.ReactNode) => penuh(<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>);
const tulisan = (size: number, warna: string): React.CSSProperties => ({ fontFamily: HURUF, fontWeight: 800, fontSize: size, lineHeight: 1.05, color: warna, WebkitTextStroke: `${Math.round(size * 0.15)}px ${GARIS}`, paintOrder: "stroke fill", whiteSpace: "nowrap" });

const WARNA = ["#FFC400", "#9B3FC8", "#E8261C"];
const METER_Y = 1395;

export const HiasanPangkat = ({ jenis, frame }: { jenis: string; frame: number }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  if (nama === "m-meter") {
    // m-meter:dari:ke:saat
    const [dari, ke, saat] = p.map(Number);
    const q = jepit((t - saat) / 0.45);
    const isi = dari + (ke - dari) * (ke < dari ? halus(q) : lenting(q));
    const jatuh = ke === 0 && t > saat ? Math.sin((t - saat) * 38) * 14 * Math.exp(-(t - saat) * 3) : 0;
    return svg(
      <g transform={`translate(${jatuh} 0)`}>
        <rect x="90" y={METER_Y - 62} width="900" height="150" rx="34" fill="#FFFDF5" stroke={GARIS} strokeWidth="10" />
        <text x="540" y={METER_Y - 16} textAnchor="middle" fontFamily={HURUF} fontWeight="800" fontSize="40" fill={GARIS}>
          {ke === 0 && q > 0.6 ? "PANGKAT: NOL BESAR" : "METER PANGKAT"}
        </text>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={120 + i * 283} y={METER_Y + 4} width="272" height="60" rx="14" fill="#D9D2C4" />
            <rect x={120 + i * 283} y={METER_Y + 4} width={272 * jepit(isi - i)} height="60" rx="14" fill={WARNA[i]} />
            <rect x={120 + i * 283} y={METER_Y + 4} width="272" height="60" rx="14" fill="none" stroke={GARIS} strokeWidth="6" />
          </g>
        ))}
      </g>,
    );
  }
  if (nama === "m-stempel") {
    // m-stempel:saat:x:y:miring:BARIS1|BARIS2
    const [saat, x, y, miring] = p.slice(0, 4).map(Number);
    const q = jepit((t - saat) / 0.16);
    if (t < saat) return null;
    const baris = p.slice(4).join(":").split("|");
    return penuh(
      <div style={{ position: "absolute", left: x - 260, width: 520, top: y, display: "flex", justifyContent: "center", transform: `rotate(${miring}deg) scale(${1 + 2.6 * (1 - q * q)})`, opacity: q }}>
        <div style={{ background: "#FFFDF5", border: "12px solid #C8140C", outline: `7px solid ${GARIS}`, borderRadius: 26, padding: "8px 30px 14px", textAlign: "center", color: "#C8140C", fontFamily: HURUF, fontWeight: 800, boxShadow: "0 16px 0 rgba(23,16,12,0.35)" }}>
          <div style={{ fontSize: 46 }}>{baris[0]}</div>
          <div style={{ fontSize: 76, lineHeight: 1.05 }}>{baris[1]}</div>
        </div>
      </div>,
    );
  }
  if (nama === "m-slam") {
    // m-slam:a:b:y:ukuran:miring:TEKS  satu kata membanting dari depan layar
    const [a, b, y, size, miring] = p.slice(0, 5).map(Number);
    if (t < a || t > b) return null;
    const q = jepit((t - a) / 0.14);
    const sisa = Math.max(0, t - a - 0.14);
    const denyut = 1 + Math.sin(sisa * 30) * 0.09 * Math.exp(-sisa * 7);
    return penuh(
      <div style={{ position: "absolute", left: -400, width: W + 800, top: y, textAlign: "center", transform: `rotate(${miring}deg) scale(${(1 + 3 * (1 - q * q)) * denyut})`, opacity: q, filter: "drop-shadow(0 16px 0 rgba(23,16,12,0.5))" }}>
        <span style={tulisan(size, "#FFD400")}>{p.slice(5).join(":")}</span>
      </div>,
    );
  }
  if (nama === "m-menara") {
    // m-menara:saat:x:lebar:tinggi:warna  podium pamer yang meninggi di bawah kaki
    const [saat, x, lebar, tinggi] = p.slice(0, 4).map(Number);
    const q = lenting((t - saat) / 0.6);
    const h = tinggi * q;
    const dasar = 1328;
    if (h < 4) return null;
    return svg(
      <g>
        <rect x={x - lebar / 2} y={dasar - h} width={lebar} height={h} fill={"#" + p[4]} stroke={GARIS} strokeWidth="11" />
        {Array.from({ length: Math.floor(h / 70) }, (_, i) => (
          <rect key={i} x={x - lebar / 2 + 6} y={dasar - h + 36 + i * 70} width={lebar - 12} height="18" fill="#FFF" opacity="0.4" />
        ))}
        <rect x={x - lebar / 2 - 26} y={dasar - h - 8} width={lebar + 52} height="34" rx="12" fill="#FFD426" stroke={GARIS} strokeWidth="10" />
      </g>,
    );
  }
  if (nama === "m-bungkuk") {
    // m-bungkuk:saat  deretan umat menunduk dalam-dalam
    const saat = Number(p[0]);
    return svg(
      [150, 420, 690, 950].map((x, i) => {
        const masuk = lenting((t - saat - i * 0.08) / 0.3);
        const tunduk = lenting((t - saat - 0.45 - i * 0.12) / 0.4);
        return (
          <g key={x} transform={`translate(${x} ${1640 + (1 - masuk) * 500})`}>
            <path d="M-120 180 C-120 -10 120 -10 120 180 Z" fill={["#1F6FB5", "#C8481C", "#7A3A8C", "#B98A12"][i]} stroke={GARIS} strokeWidth="11" />
            {/* kepala turun sampai hanya ubun-ubun yang tampak: menunduk dalam */}
            <g transform={`translate(0 ${-70 + 100 * tunduk})`}>
              <circle r="78" fill="#C98552" stroke={GARIS} strokeWidth="11" />
              <path d={`M-78 0 C-80 -104 80 -104 78 0 C46 ${-46 + 100 * tunduk} -46 ${-46 + 100 * tunduk} -78 0 Z`} fill={GARIS} />
              {tunduk < 0.5 ? <path d="M-34 6 h18 M16 6 h18 M-18 40 h36" stroke={GARIS} strokeWidth="9" strokeLinecap="round" /> : null}
            </g>
          </g>
        );
      }),
    );
  }
  if (nama === "m-haha") {
    const saat = Number(p[0] ?? 0);
    return penuh(
      Array.from({ length: 9 }, (_, i) => {
        const q = ((t - saat - i * 0.17) % 1.5) / 1.5;
        if (t < saat + i * 0.17) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 60 + acak(i) * 820, top: 900 - q * 420 - acak(i + 3) * 200, transform: `rotate(${(acak(i + 7) - 0.5) * 34}deg) scale(${lenting(q * 4)})`, opacity: 1 - q * q * q }}>
            <span style={tulisan(92, "#FFFFFF")}>HA!</span>
          </div>
        );
      }),
    );
  }
  if (nama === "m-laju") {
    const q = (t - Number(p[0] ?? 0)) / 0.7;
    if (q < 0 || q > 1) return null;
    return svg(
      Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={-700 + q * 2300 - acak(i) * 500} y={420 + i * 68 + acak(i + 2) * 30} width={260 + acak(i + 5) * 380} height={10 + acak(i + 9) * 14} rx="8" fill={GARIS} opacity={0.7 * (1 - q)} />
      )),
    );
  }
  if (nama === "m-tinggi") {
    // m-tinggi:a:b:x  kata memanjang ke atas mengikuti badan si anak
    const [a, b, x] = p.map(Number);
    if (t < a || t > b) return null;
    const s = 1 + 3.2 * halus(jepit((t - a - 0.2) / 1.1));
    return penuh(
      <div style={{ position: "absolute", left: x - 300, width: 600, bottom: H - 640, textAlign: "center", transform: `scale(${lenting((t - a) / 0.3)}, ${lenting((t - a) / 0.3) * Math.min(2.6, s)})`, transformOrigin: "50% 100%" }}>
        <span style={tulisan(96, "#FFD400")}>TINGGI</span>
      </div>,
    );
  }
  if (nama === "m-sinetron") {
    const q = halus(jepit(t / 0.5));
    return svg(
      <g>
        <rect x="0" y={-190 + 190 * q} width={W} height="190" fill="#0B0708" />
        <rect x="0" y={H - 330 * q} width={W} height="330" fill="#0B0708" />
        {Array.from({ length: 12 }, (_, i) => {
          const k = (Math.sin(t * 5 + i * 1.9) + 1) / 2;
          const x = 80 + acak(i) * 920;
          const y = 260 + acak(i + 4) * 1200;
          return <path key={i} d="M0 -34 L8 -8 L34 0 L8 8 L0 34 L-8 8 L-34 0 L-8 -8 Z" fill="#FFF7C2" stroke={GARIS} strokeWidth="4" transform={`translate(${x} ${y}) scale(${k * 1.3})`} />;
        })}
      </g>,
    );
  }
  if (nama === "m-jebol") {
    // m-jebol:saat  meteran pecah, tiang pangkat meroket menembus atas layar
    const saat = Number(p[0]);
    if (t < saat) return null;
    const d = t - saat;
    const naik = halus(jepit(d / 0.5));
    const atas = METER_Y - (METER_Y + 200) * naik;
    return svg(
      <g>
        {[0, 1].map((sisi) => {
          const x = sisi ? 985 : 15;
          return (
            <g key={sisi} transform={`translate(${Math.sin(t * 40 + sisi) * 6} 0)`}>
              <rect x={x} y={atas} width="80" height={METER_Y + 80 - atas} fill="#E8261C" stroke={GARIS} strokeWidth="11" />
              <path d={`M${x - 30} ${atas + 30} L${x + 40} ${atas - 90} L${x + 110} ${atas + 30} Z`} fill="#FFD426" stroke={GARIS} strokeWidth="11" />
            </g>
          );
        })}
        {Array.from({ length: 26 }, (_, i) => {
          const s = acak(i) * Math.PI * 2;
          const v = 500 + acak(i + 2) * 900;
          const x = 540 + Math.cos(s) * v * d;
          const y = METER_Y - 200 + Math.sin(s) * v * d + 900 * d * d;
          return <rect key={i} x={x} y={y} width={30 + acak(i + 5) * 50} height="30" rx="6" fill={["#FFD426", "#9B3FC8", "#E8261C", "#FFFDF5"][i % 4]} stroke={GARIS} strokeWidth="6" transform={`rotate(${d * 500 + i * 37} ${x} ${y})`} />;
        })}
      </g>,
    );
  }
  if (nama === "m-timbang") {
    // m-timbang:dari:ke:saat  jarum muatan motor 0-100, lewat 100 = jebol
    const [dari, ke, saat] = p.map(Number);
    const q = lenting((t - saat) / 0.6);
    const nilai = dari + (ke - dari) * q;
    const jebol = ke > 100 && t > saat + 0.2;
    const sudut = jebol ? -90 + (t - saat) * 900 : -90 + Math.min(100, nilai) * 1.8 + Math.sin(t * 25) * 1.5;
    const busur = (a0: number, a1: number, warna: string) => {
      const xy = (a: number) => `${540 + 190 * Math.sin((a * Math.PI) / 180)} ${1500 - 190 * Math.cos((a * Math.PI) / 180)}`;
      return <path d={`M${xy(a0)} A190 190 0 0 1 ${xy(a1)}`} fill="none" stroke={warna} strokeWidth="52" />;
    };
    return svg(
      <g transform={`translate(${540 + (jebol ? Math.sin(t * 60) * 14 : 0)} ${590 + (jebol ? Math.cos(t * 47) * 8 : 0)}) scale(0.66) translate(-540 -1270)`}>
        <rect x="290" y="1270" width="500" height="300" rx="40" fill="#FFFDF5" stroke={GARIS} strokeWidth="11" />
        {busur(-90, -30, "#3FA7E0")}
        {busur(-30, 30, "#FFC400")}
        {busur(30, 90, "#E8261C")}
        <line x1="540" y1="1500" x2="540" y2="1335" stroke={GARIS} strokeWidth="18" strokeLinecap="round" transform={`rotate(${sudut} 540 1500)`} />
        <circle cx="540" cy="1500" r="26" fill={GARIS} />
        <text x="540" y="1552" textAnchor="middle" fontFamily={HURUF} fontWeight="800" fontSize="40" fill={jebol ? "#C8140C" : GARIS}>
          {jebol ? "MUATAN: JEBOL!" : "MUATAN MOTOR"}
        </text>
      </g>,
    );
  }
  if (nama === "m-cuaca") {
    // m-cuaca:a:b:STATUS:warna  kartu prakiraan cuaca wajah Mama
    const [a, b] = p.slice(0, 2).map(Number);
    if (t < a || t > b) return null;
    const q = lenting((t - a) / 0.3);
    return penuh(
      <div style={{ position: "absolute", left: 140, width: 800, top: 280, transform: `scale(${q}) rotate(${Math.sin(t * 3) * 1.2}deg)`, background: "#FFFDF5", border: `11px solid ${GARIS}`, borderRadius: 36, overflow: "hidden", textAlign: "center", fontFamily: HURUF, fontWeight: 800, boxShadow: "0 18px 0 rgba(23,16,12,0.35)" }}>
        <div style={{ background: GARIS, color: "#FFFDF5", fontSize: 42, padding: "8px 0 12px" }}>PRAKIRAAN CUACA WAJAH MAMA</div>
        <div style={{ fontSize: 108, lineHeight: 1.3, color: "#" + p[3], whiteSpace: "nowrap" }}>{p[2]}</div>
      </div>,
    );
  }
  if (nama === "m-pilih") {
    // m-pilih:saat  empat pilihan untuk dijawab di komentar
    const saat = Number(p[0]);
    return penuh(
      ["1  MAMA ROMO", "2  MAMA USKUP", "3  MAMA KARDINAL", "4  MAMA PISANG"].map((teks, i) => {
        const q = lenting((t - saat - i * 0.3) / 0.35);
        return (
          <div key={teks} style={{ position: "absolute", left: i % 2 ? 550 : 50, width: 480, top: 1240 + Math.floor(i / 2) * 112, transform: `scale(${q})`, opacity: q > 0 ? 1 : 0, background: ["#FFC400", "#9B3FC8", "#E8261C", "#8A4B22"][i], color: i ? "#FFFFFF" : GARIS, border: `8px solid ${GARIS}`, borderRadius: 24, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 40, lineHeight: "86px", whiteSpace: "pre" }}>
            {teks}
          </div>
        );
      }),
    );
  }
  return null;
};
