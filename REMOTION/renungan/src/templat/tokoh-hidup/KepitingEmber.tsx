// Tambahan untuk "Kepiting dalam Ember": capit yang menarik, balon bercapit, ember rebah, mata di gelap, peralihan.
// Hanya aktif lewat nama "e-..." (hiasan, transisi) atau mode "e-..." pada benda; episode lain tidak berubah.
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 57.3 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};
// balon muncul 0,9 dtk sebelum capitnya menutup, lalu menarik ke bawah
const turunBalon = (t: number, saat: number) => halus(jepit((t - saat - 0.15) / 0.5)) * 150;

export const cssEmber = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("e-")) return "";
  const [nama, a] = mode.split(":");
  const saat = Number(a ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 60%;transform:${tr};${extra}`);
  // capit: sudut jepit (0 terbuka, 1 tertutup)
  const jepitan = (q: number) => {
    s("#capit-atas", `${fb}transform-origin:30% 90%;transform:rotate(${(-16 + 26 * q).toFixed(1)}deg);`);
    s("#capit-bawah", `${fb}transform-origin:70% 90%;transform:rotate(${(16 - 26 * q).toFixed(1)}deg);`);
  };
  if (nama === "e-tarik") {
    // naik dari bawah, menjepit pada detik `saat`, lalu menyentak turun
    const datang = halus(jepit((t - saat + 0.55) / 0.55));
    const sentak = halus(jepit((t - saat - 0.12) / 0.3));
    jepitan(jepit((t - saat) / 0.1));
    root(`translateY(${(900 * (1 - datang) + 620 * sentak).toFixed(0)}px) rotate(${(Math.sin(t * 30) * 2 * (1 - sentak)).toFixed(1)}deg)`);
  }
  if (nama === "e-buka") {
    // tertutup, bergetar, lalu terbuka lebar dan mundur
    const q = halus(jepit((t - saat) / 0.6));
    jepitan(1 - q);
    root(`translateY(${(160 * q).toFixed(0)}px) rotate(${(Math.sin(t * 24) * 3 * (1 - q)).toFixed(1)}deg) scale(${(1.08 - 0.08 * q).toFixed(3)})`);
  }
  if (nama === "e-balon") {
    const masuk = halus(jepit((t - saat + 0.9) / 0.3));
    jepitan(jepit((t - saat) / 0.12));
    root(`translateY(${turunBalon(t, saat).toFixed(0)}px) scale(${(masuk * (1 + 0.14 * Math.sin(masuk * Math.PI))).toFixed(3)})`, `opacity:${jepit(masuk * 3).toFixed(2)};`);
  }
  if (nama === "e-lempar") {
    const q = jepit((t - saat) / 0.7);
    root(`translate(${(760 * q).toFixed(0)}px,${(-900 * q + 500 * q * q).toFixed(0)}px) rotate(${(520 * q).toFixed(0)}deg)`);
  }
  if (nama === "e-goyang") root(`rotate(${(Math.sin(t * 9) * 2.2).toFixed(2)}deg)`);
  if (nama === "e-rebah") {
    const q = jepit((t - saat) / 0.6);
    const lenting = q * q + Math.sin(jepit((t - saat - 0.6) / 0.4) * Math.PI) * -0.06;
    s("svg", `overflow:visible;transform-origin:78% 86%;transform:rotate(${(t < saat ? Math.sin(t * 16) * 3 : 88 * lenting).toFixed(1)}deg);`);
    s("#air", `opacity:${(1 - jepit((t - saat) / 0.4)).toFixed(2)};`);
  }
  if (nama === "e-kilau") {
    s("#kilau", `opacity:${(0.5 + 0.5 * Math.sin(t * 3)).toFixed(2)};`);
    root(`scale(${(1 + 0.02 * Math.sin(t * 1.5)).toFixed(3)})`);
  }
  if (nama === "e-terbit") {
    const q = halus(jepit(t / 1.8));
    s("#matahari", `${fb}transform:translateY(${(260 * (1 - q)).toFixed(0)}px);`);
    [1, 2, 3].forEach((i) => s("#sinar" + i, `${fb}opacity:${(jepit((t - 0.5 - i * 0.25) / 0.3) * (0.7 + 0.3 * Math.sin(t * 4 + i * 2))).toFixed(2)};`));
    const kokok = Math.max(0, Math.sin(jepit((t - 1.2) / 0.8) * Math.PI * 2));
    s("#ayam", `${fb}transform-origin:50% 100%;transform:rotate(${(-12 * kokok).toFixed(1)}deg) scale(${(1 + 0.08 * kokok).toFixed(3)});`);
  }
  return r.join("");
};

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const svg = (anak: React.ReactNode) => penuh(<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>);

export const HiasanEmber = ({ jenis, frame }: { jenis: string; frame: number }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  if (nama === "e-ucap") {
    // e-ucap:saatJepit:mulaiTeks:x:y:TEKS  (tulisan di dalam balon bercapit; "|" = ganti baris)
    const [saat, a, x, y] = p.slice(0, 4).map(Number);
    const q = jepit((t - a) / 0.2);
    if (q <= 0) return null;
    return penuh(
      <div style={{ position: "absolute", left: x - 320, width: 640, top: y + turunBalon(t, saat), textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 78, lineHeight: 1.12, color: "#FFF8EA", textShadow: "0 4px 10px rgba(0,0,0,0.9)", opacity: q, transform: `scale(${1 + 0.3 * (1 - q)})` }}>
        {p.slice(4).join(":").split("|").map((b, i) => <div key={i}>{b}</div>)}
      </div>,
    );
  }
  if (nama === "e-mata") {
    // pasangan mata membuka satu per satu di dalam gelap
    const letak = [[210, 820], [850, 760], [330, 1180], [760, 1240], [170, 1480], [540, 1560], [900, 1520], [540, 640]];
    return svg(
      letak.map(([x, y], i) => {
        const buka = jepit((t - i * 0.06) / 0.14) * (((t + acak(i)) % 1.1) < 0.1 ? 0.1 : 1);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${1.1 + acak(i) * 0.5})`}>
            {[-38, 38].map((dx) => (
              <g key={dx} transform={`translate(${dx} 0) scale(1 ${buka})`}>
                <ellipse rx="30" ry="34" fill="#FFF3C4" />
                <circle cx={dx < 0 ? 8 : -8} cy="4" r="13" fill="#1B120C" />
                <path d="M-30 -16 L30 -16 L30 -36 L-30 -36 Z" fill="#05040A" transform={`rotate(${dx < 0 ? 14 : -14} 0 -20)`} />
              </g>
            ))}
          </g>
        );
      }),
    );
  }
  if (nama === "e-cipratan") {
    // e-cipratan:detik:y
    const [a, y] = p.map(Number);
    const q = (t - a) / 0.7;
    if (q < 0 || q >= 1) return null;
    return svg(
      Array.from({ length: 22 }, (_, i) => {
        const sudut = -Math.PI * (0.1 + 0.8 * acak(i));
        const jauh = 300 + 420 * acak(i + 30);
        return <ellipse key={i} cx={540 + Math.cos(sudut) * jauh * q} cy={y + Math.sin(sudut) * jauh * q + 620 * q * q} rx={10 + 14 * acak(i + 9)} ry={16 + 20 * acak(i + 5)} fill="#CFEAF2" opacity={0.9 * (1 - q)} />;
      }),
    );
  }
  if (nama === "e-sentak") {
    // garis tarikan ke bawah dan kilat merah saat ditarik
    const q = (t - Number(p[0] ?? 0)) / 0.45;
    if (q < 0 || q >= 1) return null;
    return (
      <>
        <AbsoluteFill style={{ background: "#B3301C", opacity: 0.35 * (1 - q), pointerEvents: "none" }} />
        {svg(Array.from({ length: 14 }, (_, i) => <line key={i} x1={40 + i * 76} y1={-200 + 1800 * q + acak(i) * 500} x2={40 + i * 76} y2={120 + 1800 * q + acak(i) * 500} stroke="#FFF3D0" strokeWidth={10 * (1 - q) + 2} strokeLinecap="round" opacity={0.8 * (1 - q)} />))}
      </>
    );
  }
  if (nama === "e-ukur") {
    // jarak ke bibir ember: garis putus-putus berdenyut di mulut ember
    const y = Number(p[0] ?? 560);
    return svg(<line x1="120" x2="960" y1={y} y2={y} stroke="#FFD45A" strokeWidth="12" strokeDasharray="34 30" strokeDashoffset={-t * 120} opacity={0.55 + 0.45 * Math.sin(t * 8)} />);
  }
  if (nama === "e-tukar") {
    // e-tukar:detik  dua kalimat bertukar tempat
    const q = halus(jepit((t - Number(p[0])) / 0.55));
    const kartu = (teks: string[], y: number, x: number, tampil: number, warna: string) => (
      <div style={{ position: "absolute", left: 90, width: 900, top: y, transform: `translateX(${x}px) scale(${0.9 + 0.1 * tampil})`, opacity: tampil, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 108, lineHeight: 1.16, color: "#FFF8E4", textShadow: "0 6px 18px rgba(0,0,0,0.95)" }}>
        {teks[0]}
        <div style={{ color: warna }}>{teks[1]}</div>
      </div>
    );
    const busur = Math.sin(q * Math.PI) * 220;
    return penuh(
      <>
        {kartu(["SENANG LIHAT", "ORANG SUSAH"], 330 + 620 * q, busur, jepit(t / 0.2), "#FF8A5C")}
        {kartu(["SUSAH LIHAT", "ORANG SENANG"], 950 - 620 * q, -busur, jepit((t - Number(p[0]) + 0.15) / 0.2), "#FFD45A")}
      </>,
    );
  }
  return null;
};

const DUR: Record<string, [number, number]> = { "e-bulat": [10, 13], "e-tarik": [8, 12], "e-naik": [8, 14], "e-gelap": [6, 10] };

export const PeralihanEmber = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = DUR[jenis] ?? [8, 12];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  if (jenis === "e-gelap") return <AbsoluteFill style={{ pointerEvents: "none", background: "#030308", opacity: c }} />;
  if (jenis === "e-bulat") {
    // mulut ember: lingkaran seng menutup lalu membuka
    const r = 1200 * (1 - c);
    return svg(
      <>
        <path d={`M0 0H${W}V${H}H0Z M${540 - r} 960a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`} fill="#0B1316" fillRule="evenodd" />
        {r > 2 ? <circle cx="540" cy="960" r={r} fill="none" stroke="#9AA0A6" strokeWidth="42" /> : null}
        {r > 2 ? <circle cx="540" cy="960" r={r + 14} fill="none" stroke="#DCE2E6" strokeWidth="8" /> : null}
      </>,
    );
  }
  // tirai bergerigi: e-tarik turun dari atas, e-naik naik dari bawah
  const arah = jenis === "e-tarik" ? 1 : -1;
  const geser = arah * (lf <= 0 ? -(1 - c) : 1 - c) * (H + 160);
  const gigi = Array.from({ length: 13 }, (_, i) => `${i * 90},${i % 2 ? -70 : 0}`).join(" ");
  const gigiBawah = Array.from({ length: 13 }, (_, i) => `${(12 - i) * 90},${H + (i % 2 ? 70 : 0)}`).join(" ");
  return svg(
    <g transform={`translate(0 ${geser})`}>
      <polygon points={`${gigi} ${gigiBawah}`} fill={arah > 0 ? "#5A1E14" : "#F0B73E"} stroke={arah > 0 ? "#C9573B" : "#FFF3C4"} strokeWidth="14" />
    </g>,
  );
};
