// Tambahan untuk video "Lupa Terima Kasih": ombak, ikan melompat, uang, kartu janji yang menyusut,
// sepuluh orang (satu kembali), kartu telepon, dan transisi laut. Hanya aktif lewat nama "t-...".
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#2B1D18";
const KERTAS = "#FFF8EA";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));

export const cssLupa = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("t-")) return "";
  const [nama, ...p] = mode.split(":");
  const a = Number(p[0] ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  if (nama === "t-ombak") {
    root("none");
    [1, 2, 3].forEach((i) => s("#o" + i, `transform:translate(${(Math.sin(t * (1.1 + i * 0.35) + i * 2) * 70).toFixed(0)}px,${(Math.sin(t * (1.8 + i * 0.2) + i) * 20).toFixed(0)}px);`));
  }
  if (nama === "t-jala") {
    root(`translateY(${(-(1 - halus(jepit((t - a) / 0.45))) * 120).toFixed(0)}%) rotate(${(Math.sin(t * 2.6) * 9).toFixed(1)}deg) scale(${(1 + 0.04 * Math.sin(t * 5)).toFixed(3)})`, `opacity:${t >= a ? 1 : 0};`);
    [1, 2, 3].forEach((i) => s("#pelampung" + i, `${fb}transform:translateY(${(Math.sin(t * 6 + i * 2) * 18).toFixed(0)}px);`));
  }
  if (nama === "t-ikan") {
    // t-ikan:saat  ikan melompat bergantian, ekor mengibas
    root("none");
    for (let i = 1; i <= 6; i++) {
      const d = t - a - i * 0.12;
      const q = d < 0 ? 0 : (d * 0.95) % 1;
      const lompat = -Math.sin(q * Math.PI) * (260 + acak(i) * 220);
      s("#ikan" + i, `${fb}opacity:${d < 0 ? 0 : 1};transform:translate(${((q - 0.5) * (i % 2 ? 150 : -150)).toFixed(0)}px,${(lompat + 110).toFixed(0)}px) rotate(${((q - 0.5) * (i % 2 ? 110 : -110)).toFixed(0)}deg);`);
      s("#ekor" + i, `${fb}transform:rotate(${(Math.sin(t * 17 + i) * 16).toFixed(1)}deg);`);
    }
  }
  if (nama === "t-uang" || nama === "t-masuk") {
    // t-uang: koin dan lembar berputar di udara; t-masuk:saat  semuanya tersedot ke titik tengah (saku)
    const q = nama === "t-masuk" ? halus(jepit((t - a) / 0.8)) : 0;
    root(`scale(${(lenting(t / 0.3) * (1 - 0.94 * q)).toFixed(3)}) rotate(${(540 * q).toFixed(0)}deg)`, `opacity:${(1 - jepit((t - a - 0.75) / 0.2) * (nama === "t-masuk" ? 1 : 0)).toFixed(2)};`);
    for (let i = 1; i <= 5; i++) s("#koin" + i, `${fb}transform:translateY(${(Math.sin(t * 5 + i * 1.3) * 45).toFixed(0)}px) scaleX(${Math.cos(t * 6 + i).toFixed(2)});`);
    for (let i = 1; i <= 3; i++) s("#lembar" + i, `${fb}transform:translate(${(Math.sin(t * 3 + i) * 40).toFixed(0)}px,${(Math.cos(t * 4 + i * 2) * 50).toFixed(0)}px) rotate(${(Math.sin(t * 3.4 + i) * 24).toFixed(0)}deg);`);
  }
  if (nama === "t-telepon") {
    // t-telepon:saat  ponsel bergetar, gelombang dering menyebar
    const d = t - a;
    const getar = d > 0 && d % 1.1 < 0.6 ? Math.sin(t * 60) * 6 : 0;
    root(`rotate(${getar.toFixed(1)}deg) scale(${lenting(d / 0.35).toFixed(3)})`, `opacity:${d >= 0 ? 1 : 0};`);
    [1, 2, 3].forEach((i) => {
      const q = (t * 1.6 - i * 0.22 + 2) % 1;
      s("#gel" + i, `${fb}opacity:${(1 - q * q).toFixed(2)};transform:scale(${(0.9 + 0.22 * q).toFixed(3)});`);
    });
  }
  if (nama === "t-hati") {
    root(`scale(${lenting((t - a) / 0.4).toFixed(3)})`, `opacity:${t >= a ? 1 : 0};`);
    s("#hati", `${fb}transform:scale(${(1 + 0.1 * Math.pow(Math.max(0, Math.sin(t * 5)), 3)).toFixed(3)});`);
    [1, 2, 3].forEach((i) => {
      const q = (t * 0.6 + i * 0.33) % 1;
      s("#h" + i, `${fb}opacity:${(Math.min(1, q * 4) * (1 - q)).toFixed(2)};transform:translate(${(Math.sin(t * 3 + i) * 30).toFixed(0)}px,${(80 - 300 * q).toFixed(0)}px);`);
    });
  }
  if (nama === "t-cahaya") {
    const q = halus(jepit((t - a) / 0.8));
    root("none", `opacity:${q.toFixed(2)};`);
    s("#sinar", `transform-box:view-box;transform-origin:500px 0px;transform:scaleX(${(q * (1 + 0.08 * Math.sin(t * 2.4))).toFixed(3)});`);
    [1, 2, 3].forEach((i) => s("#k" + i, `${fb}transform:translateY(${(-((t * 45 + i * 70) % 170)).toFixed(0)}px) scale(${(0.6 + 0.6 * Math.abs(Math.sin(t * 3 + i * 2))).toFixed(3)});`));
  }
  if (nama === "t-awan") {
    // t-awan:saat  awan menyibak
    const q = halus(jepit((t - a) / 1.2));
    root("none");
    s("#kiri", `transform:translateX(${(-300 * q + Math.sin(t * 1.3) * 14).toFixed(0)}px);`);
    s("#kanan", `transform:translateX(${(300 * q - Math.sin(t * 1.3) * 14).toFixed(0)}px);`);
    s("#terang", `${fb}opacity:${q.toFixed(2)};transform:scale(${(0.7 + 0.3 * q + 0.04 * Math.sin(t * 4)).toFixed(3)});`);
  }
  return r.join("");
};

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const huruf: React.CSSProperties = { fontFamily: HURUF, fontWeight: 800, textAlign: "center", color: GARIS };

type KataT = { t: string; startMs: number; endMs: number };
type PotongT = { startMs: number; endMs: number; kata: KataT[] };
const PENTING = /^(jala|kosong|nekat|tuhan|banyak|besar|penuh|ikan|saku|janjinya|langit|maaf|lupa|juga|sakit|uang|kae|sembuh|dapat|diam|yesus|sepuluh|satu|kembali|sembilan|telepon|susah|terima|kasih)$/;

// orang kecil: bulat kepala dan badan, dengan lingkaran cahaya
const Orang = ({ x, y, warna, o = 1, s = 1, putus }: { x: number; y: number; warna: string; o?: number; s?: number; putus?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <g fill={putus ? "none" : warna} stroke={putus ? KERTAS : GARIS} strokeWidth="8" strokeDasharray={putus ? "14 10" : undefined} strokeLinejoin="round">
      <circle cx="0" cy="-42" r="27" />
      <path d="M-42 56 C-42 -18 42 -18 42 56 Z" />
    </g>
  </g>
);
const kursi = (i: number) => ({ x: 170 + (i % 5) * 185, y: 570 + Math.floor(i / 5) * 140 });

export const HiasanLupa = ({ jenis, frame, ms, potong }: { jenis: string; frame: number; ms: number; potong: PotongT[] }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  const a = Number(p[0] ?? 0);
  if (nama === "t-kata") {
    // teks besar mengikuti ucapan, kata muncul satu per satu
    const kini = [...potong].reverse().find((x) => x.kata[0] && x.kata[0].startMs <= ms + 90);
    if (!kini) return null;
    return penuh(
      <div style={{ position: "absolute", left: 65, width: 950, top: 280, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 88, lineHeight: 1.16 }}>
        {kini.kata.map((w) => {
          const q = lenting((ms - w.startMs + 90) / 280);
          const kuat = PENTING.test(w.t.toLowerCase().replace(/[^a-z]/g, ""));
          return (
            <span key={w.startMs} style={{ display: "inline-block", margin: "0 0.13em", transform: `scale(${q}) rotate(${kuat ? (w.startMs % 2 ? 2 : -2) : 0}deg)`, opacity: q > 0 ? 1 : 0, color: kuat ? "#FFD045" : KERTAS, WebkitTextStroke: `14px ${GARIS}`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(43,29,24,0.55)" }}>{w.t}</span>
          );
        })}
      </div>,
    );
  }
  if (nama === "t-janji") {
    // t-janji:saat:susut  kartu janji; bila susut diisi, bagian untuk Tuhan menyusut sampai nol
    const d = t - a;
    if (d < 0) return null;
    const susut = p[1] === undefined ? 0 : halus(jepit((t - Number(p[1])) / 0.9));
    const persen = Math.round(80 * (1 - susut));
    const nol = susut >= 1;
    return penuh(
      <div style={{ ...huruf, position: "absolute", left: 170, width: 740, top: 530, transform: `scale(${lenting(d / 0.35)}) rotate(${-2 + (susut > 0 && !nol ? Math.sin(t * 50) * 1.6 : 0)}deg)`, background: KERTAS, border: `10px solid ${GARIS}`, borderRadius: 34, overflow: "hidden", boxShadow: "0 16px 0 rgba(43,29,24,0.35)" }}>
        <div style={{ background: nol ? "#B8321F" : "#2E6F9E", color: KERTAS, fontSize: 46, padding: "8px 0 12px" }}>{nol ? "JANJI: HANGUS" : "JANJI UNTUK TUHAN"}</div>
        <div style={{ fontSize: 58, padding: "12px 0 4px", color: nol ? "#B8321F" : GARIS }}>{nol ? "“lupa...”" : "SEBAGIAN BESAR"}</div>
        <div style={{ margin: "8px 34px 22px", height: 66, borderRadius: 36, border: `7px solid ${GARIS}`, background: "#E8DFC9", overflow: "hidden", position: "relative" }}>
          <div style={{ width: `${persen}%`, height: "100%", background: "#F0B73E" }} />
          <div style={{ position: "absolute", inset: 0, fontSize: 40, lineHeight: "50px" }}>{persen}%</div>
        </div>
      </div>,
    );
  }
  if (nama === "t-krik") {
    if (t < a) return null;
    return penuh(<div style={{ ...huruf, position: "absolute", left: 0, width: W, top: 850, fontSize: 64, color: KERTAS, WebkitTextStroke: `10px ${GARIS}`, paintOrder: "stroke fill", opacity: (t - a) % 0.8 < 0.55 ? 1 : 0 }}>krik... krik...</div>);
  }
  if (nama === "t-sepuluh" || nama === "t-pergi" || nama === "t-kosong") {
    return penuh(
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {Array.from({ length: 10 }, (_, i) => {
          const c = kursi(i);
          if (nama === "t-sepuluh") {
            // t-sepuluh:saat  sepuluh orang muncul satu per satu, lalu bersinar sembuh
            const q = lenting((t - a - i * 0.11) / 0.3);
            const sembuh = t > a + 1.5 + i * 0.05;
            return (
              <g key={i}>
                {sembuh ? <circle cx={c.x} cy={c.y - 10} r={72 + Math.sin(t * 6 + i) * 6} fill="#FFE7A0" opacity="0.55" /> : null}
                <Orang x={c.x} y={c.y} s={q} o={q > 0 ? 1 : 0} warna={sembuh ? "#F0B73E" : "#8A8078"} />
              </g>
            );
          }
          if (nama === "t-pergi") {
            // sembilan pergi, satu (nomor 7) kembali turun ke depan
            if (i === 7) {
              const q = halus(jepit((t - a - 0.45) / 0.7));
              return (
                <g key={i}>
                  <circle cx={c.x + (540 - c.x) * q} cy={c.y - 10} r={80 + Math.sin(t * 6) * 8} fill="#FFE7A0" opacity="0.7" />
                  <Orang x={c.x + (540 - c.x) * q} y={c.y} s={1 + 0.5 * q} warna="#F0B73E" />
                </g>
              );
            }
            const q = halus(jepit((t - a - (i % 4) * 0.08) / 0.8));
            return <Orang key={i} x={c.x + (i % 5 < 3 ? -1 : 1) * 900 * q} y={c.y - Math.abs(Math.sin(q * 18)) * 24} warna="#F0B73E" o={1 - q * 0.4} />;
          }
          // t-kosong: sembilan tempat kosong berkedip dengan tanda tanya, satu tetap terang
          if (i === 7) return <Orang key={i} x={c.x} y={c.y} warna="#F0B73E" />;
          const q = lenting((t - a - i * 0.07) / 0.3);
          return (
            <g key={i} opacity={q > 0 ? 0.75 + 0.25 * Math.sin(t * 5 + i) : 0}>
              <Orang x={c.x} y={c.y} s={q} warna="none" putus />
              <text x={c.x} y={c.y + 34} textAnchor="middle" fontFamily={HURUF} fontWeight="800" fontSize="58" fill="#FFD045" stroke={GARIS} strokeWidth="8" paintOrder="stroke">?</text>
            </g>
          );
        })}
      </svg>,
    );
  }
  if (nama === "t-kontak") {
    // t-kontak:saatMuncul:saatTekan  kartu kontak di ponsel
    const d = t - a;
    if (d < 0) return null;
    const tekan = t >= Number(p[1]);
    return penuh(
      <div style={{ ...huruf, position: "absolute", left: 190, width: 700, top: 500, transform: `translateY(${(1 - lenting(d / 0.4)) * -60}px) scale(${lenting(d / 0.4)})`, background: KERTAS, border: `9px solid ${GARIS}`, borderRadius: 40, padding: "16px 24px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 14px 0 rgba(43,29,24,0.35)" }}>
        <div style={{ flex: 1, textAlign: "left" }}>
          <div style={{ fontSize: 52 }}>Kae</div>
          <div style={{ fontSize: 34, color: "#8A5A36" }}>{tekan ? "memanggil" + ".".repeat(1 + (Math.floor(t * 4) % 3)) : "dulu tolong saya"}</div>
        </div>
        <div style={{ width: 104, height: 104, borderRadius: 60, background: "#2F9E5B", border: `7px solid ${GARIS}`, transform: `scale(${tekan ? 0.9 + 0.08 * Math.sin(t * 12) : 1})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill={KERTAS}><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.200.200 2.400.600 3.600.1.300 0 .7-.2 1z" /></svg>
        </div>
      </div>,
    );
  }
  return null;
};

const svgPenuh = (anak: React.ReactNode) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>
  </AbsoluteFill>
);

export const PeralihanLupa = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = jenis === "t-cahaya" ? [8, 12] : [9, 10];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  if (jenis === "t-cahaya") return <AbsoluteFill style={{ pointerEvents: "none", background: "#FFF3D6", opacity: c }} />;
  if (jenis === "t-ombak") {
    // ombak naik menenggelamkan layar lalu surut
    return svgPenuh(
      ["#7FB6C9", "#2E6F9E", "#1D4E75"].map((w, i) => {
        const y = H + 160 - c * (H + 520 - i * 90);
        const g = lf * 40 + i * 170;
        const d = `M-300 ${y} ` + Array.from({ length: 8 }, (_, j) => `Q ${-300 + j * 240 + 60 + (g % 240)} ${y - 110} ${-300 + j * 240 + 120 + (g % 240)} ${y} T ${-300 + (j + 1) * 240 + (g % 240)} ${y}`).join(" ") + ` L 1700 ${H + 200} L -300 ${H + 200} Z`;
        return <path key={w} d={d} fill={w} stroke={KERTAS} strokeWidth="14" />;
      }),
    );
  }
  if (jenis === "t-ikan" || jenis === "t-koin") {
    // gerombolan ikan atau hujan koin menyapu layar
    const maju = lf <= 0 ? (lf + T) / T : 1 + lf / B;
    return svgPenuh(
      Array.from({ length: 90 }, (_, i) => {
        const gx = acak(i) * W;
        const gy = (Math.floor(i / 6) + 0.5) * (H / 15) + (acak(i + 5) - 0.5) * 80;
        if (jenis === "t-koin") {
          const y = gy - H + maju * H + (acak(i + 2) - 0.5) * 200;
          return (
            <g key={i} transform={`translate(${gx} ${y}) scale(${Math.cos(lf * 0.5 + i)} 1)`}>
              <circle r={104} fill="#F0B73E" stroke={GARIS} strokeWidth="12" />
              <circle r={66} fill="none" stroke="#8A5A36" strokeWidth="10" />
            </g>
          );
        }
        const x = gx - W * 1.3 + maju * W * 1.3;
        return (
          <g key={i} transform={`translate(${x} ${gy + Math.sin(lf * 0.7 + i) * 18}) scale(${1.5 + acak(i + 8) * 0.7})`}>
            <path d="M-80 0 C-40 -58 40 -58 80 0 C40 58 -40 58 -80 0 Z M-70 0 L-118 -38 L-118 38 Z" fill={["#7FB6C9", "#2E6F9E", "#F0B73E", "#C9573B"][i % 4]} stroke={GARIS} strokeWidth="8" />
            <circle cx="42" cy="-10" r="11" fill={KERTAS} stroke={GARIS} strokeWidth="5" />
          </g>
        );
      }),
    );
  }
  if (jenis === "t-jala") {
    // jala jatuh menutup layar lalu terangkat
    const y = -(1 - c) * (H + 200);
    return svgPenuh(
      <g transform={`translate(0 ${y})`}>
        <rect x="-40" y="-40" width={W + 80} height={H + 40} fill="rgba(29,78,117,0.82)" />
        {Array.from({ length: 26 }, (_, i) => (
          <g key={i} stroke="#E9CF9A" strokeWidth="9">
            <line x1={-H + i * 150} y1={-40} x2={i * 150} y2={H} />
            <line x1={i * 150} y1={-40} x2={-H + i * 150} y2={H} />
          </g>
        ))}
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={40 + i * 170} cy={H} r="46" fill={i % 2 ? "#C9573B" : "#F0B73E"} stroke={GARIS} strokeWidth="10" />)}
      </g>,
    );
  }
  // t-putar: cincin warna mengembang dari tengah
  return svgPenuh(
    ["#F0B73E", "#C9573B", "#2F6B66", "#FFF8EA"].map((w, i) => <circle key={w} cx={W / 2} cy={H / 2} r={Math.max(0, c * (1500 - i * 110))} fill={w} stroke={GARIS} strokeWidth="14" />),
  );
};
