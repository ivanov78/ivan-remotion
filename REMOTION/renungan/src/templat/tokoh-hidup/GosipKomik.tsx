// Tambahan untuk video "Omong Nama Orang": balon kata yang membesar, teks mengikuti ucapan, beban di punggung,
// dan transisi balon. Hanya aktif lewat nama "o-...". Teks dijaga di antara y 270 dan 640.
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#2B1D18";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));

export const cssGosip = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("o-")) return "";
  const [nama, ...p] = mode.split(":");
  const a = Number(p[0] ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  const titik = (laju: number) => [1, 2, 3].forEach((i) => s("#titik" + i, `${fb}transform:translateY(${(-Math.max(0, Math.sin(t * laju - i * 0.8)) * 46).toFixed(0)}px);`));
  if (nama === "o-balon") {
    // o-balon:saat:ayun  balon muncul melenting, bergoyang, titik bicara melompat
    const q = lenting((t - a) / 0.35);
    root(`translateY(${(Math.sin(t * 2.4 + a) * 4).toFixed(1)}%) rotate(${(Math.sin(t * 3 + a) * 5).toFixed(1)}deg) scale(${q.toFixed(3)})`, `opacity:${t >= a ? 1 : 0};`);
    titik(9);
  }
  if (nama === "o-tumbuh") {
    // o-tumbuh:t2:t3:t4  balon berganti makin besar dan gelap
    const ts = [0, ...p.map(Number)];
    const ke = ts.filter((x) => t >= x).length;
    const d = t - ts[ke - 1];
    [1, 2, 3, 4].forEach((i) => s("#b" + i, i === ke ? `${fb}opacity:1;transform:scale(${(0.55 + 0.45 * lenting(d / 0.35)).toFixed(3)}) rotate(${(Math.sin(t * 7) * ke * 1.4).toFixed(1)}deg);` : "opacity:0;"));
    root(`scale(${(0.8 + 0.13 * ke).toFixed(3)})`);
  }
  if (nama === "o-awan") {
    // o-awan:saat  awan gosip menggulung membesar, duri berdenyut
    const q = halus(jepit((t - a) / 2.6));
    root(`translateX(${(Math.sin(t * 1.7) * 2).toFixed(2)}%) scale(${(0.15 + 0.85 * q + 0.02 * Math.sin(t * 5)).toFixed(3)})`, `opacity:${t >= a ? 1 : 0};`);
    s("#duri", `${fb}transform:rotate(${(Math.sin(t * 2.2) * 6).toFixed(1)}deg) scale(${(1 + 0.05 * Math.sin(t * 8)).toFixed(3)});`);
    [1, 2, 3].forEach((i) => s("#kecil" + i, `${fb}transform:translate(${(Math.sin(t * 3 + i * 2) * 30).toFixed(0)}px,${(Math.cos(t * 2.6 + i) * 26).toFixed(0)}px) scale(${(1 + 0.2 * Math.sin(t * 6 + i)).toFixed(3)});`));
  }
  if (nama === "o-jatuh") {
    // o-jatuh:saat  beban jatuh di punggung, memantul gepeng lalu menekan
    const d = t - a;
    const jatuh = d < 0 ? -1 : halus(jepit(d / 0.28));
    const gepeng = d > 0.28 ? Math.exp(-(d - 0.28) * 5) * Math.sin((d - 0.28) * 18) * 0.16 : 0;
    root(`translateY(${(d < 0.28 ? -(1 - jepit(jatuh)) * 190 : 0).toFixed(0)}%) scale(${(1 + gepeng).toFixed(3)},${(1 - gepeng + 0.012 * Math.sin(t * 2)).toFixed(3)})`, `opacity:${d >= 0 ? 1 : 0};`);
    s("#tali", `${fb}transform:rotate(${(Math.sin(t * 2.4) * 2.5).toFixed(1)}deg);`);
  }
  if (nama === "o-kempis") {
    // o-kempis:saat  balon mengempis berputar lalu jatuh
    const d = t - a;
    const q = jepit(d / 1.1);
    root(`translate(${(d > 0 ? Math.sin(d * 22) * 16 * (1 - q) : 0).toFixed(1)}%,${(90 * q * q).toFixed(0)}%) rotate(${(200 * q * q).toFixed(0)}deg) scale(${(1 - 0.8 * q).toFixed(3)},${(1 - 0.9 * q).toFixed(3)})`, `opacity:${(1 - jepit((d - 0.9) / 0.4)).toFixed(2)};`);
    titik(d > 0 ? 0 : 5);
  }
  if (nama === "o-tahan") {
    // balon yang belum jadi: membesar sedikit lalu ditarik kembali, gemetar
    const q = 0.25 + 0.3 * Math.abs(Math.sin(t * 2.3));
    root(`translateX(${(Math.sin(t * 40) * 2.5).toFixed(1)}%) scale(${(q * lenting(t / 0.5)).toFixed(3)})`);
    titik(4);
  }
  if (nama === "o-asap") {
    root("none");
    [1, 2, 3].forEach((i) => s("#asap" + i, `${fb}opacity:${jepit((t - i * 0.18) / 0.3).toFixed(2)};transform:translateX(${(Math.sin(t * 3 - i) * 22).toFixed(0)}px);`));
    s("#balon", `${fb}transform:scale(${lenting((t - 0.75) / 0.4).toFixed(3)}) rotate(${(Math.sin(t * 3) * 4).toFixed(1)}deg);`);
  }
  if (nama === "o-lonceng") {
    const ay = Math.sin((t - a) * 5.2) * 17 * (t >= a ? Math.max(0.3, Math.exp(-(t - a) * 0.6)) : 0);
    root(`scale(${lenting(t / 0.35).toFixed(3)})`);
    s("#lonceng", `transform-box:view-box;transform-origin:500px 290px;transform:rotate(${ay.toFixed(1)}deg);`);
    s("#bandul", `transform-box:view-box;transform-origin:500px 290px;transform:rotate(${(-ay * 1.4).toFixed(1)}deg);`);
    [1, 2].forEach((i) => {
      const q = (t * 1.5 + i * 0.5) % 1;
      s("#gema" + i, `${fb}opacity:${(1 - q).toFixed(2)};transform:scale(${(0.85 + 0.5 * q).toFixed(3)});`);
    });
  }
  if (nama === "o-hari") {
    // o-hari:saat  matahari tenggelam, bulan senja naik
    const q = halus(jepit((t - a) / 1.3));
    root("none");
    s("#matahari", `${fb}transform:translate(${(70 * q).toFixed(0)}px,${(420 * q).toFixed(0)}px) rotate(${(t * 20).toFixed(0)}deg);opacity:${(1 - 0.8 * q).toFixed(2)};`);
    s("#bulan", `${fb}transform:translateY(${(260 * (1 - q)).toFixed(0)}px);opacity:${q.toFixed(2)};`);
    s("#bintang", `${fb}opacity:${(q * (0.6 + 0.4 * Math.abs(Math.sin(t * 4)))).toFixed(2)};`);
  }
  if (nama === "o-cahaya") {
    const q = halus(jepit(t / 1.2));
    root("none", `opacity:${q.toFixed(2)};`);
    s("#sinar", `transform-box:view-box;transform-origin:500px 0px;transform:scaleX(${(q * (1 + 0.07 * Math.sin(t * 2.4))).toFixed(3)});`);
    [1, 2, 3].forEach((i) => s("#k" + i, `${fb}transform:translateY(${(-((t * 40 + i * 70) % 160)).toFixed(0)}px) scale(${(0.6 + 0.6 * Math.abs(Math.sin(t * 3 + i * 2))).toFixed(3)});`));
  }
  return r.join("");
};

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;

type KataG = { t: string; startMs: number; endMs: number };
// Frasa layar: tiap frasa dimulai pada kata dengan startMs ini (audio asli, sesudah koreksi ejaan).
const FRASA = [0, 1850, 2980, 5080, 7000, 8080, 10800, 13120, 14820, 16190, 17660, 18800, 20880, 22760, 25600, 27230, 28790, 31160, 32850, 34600, 37040, 39000, 41120, 43250, 45440, 46510, 47390, 49000, 50470, 52330, 54210, 55260, 56510, 57520, 59430, 60240, 61120, 62740];
const PENTING = /^(omong|belakang|masak|belanja|pesta|ojek|gereja|misa|pelan|dengarkah|ditambah|tambah|lain|lupa|malu|lama|anaknya|memuji|sama|mengutuk|berdoa|aib|tanya|sini|berani|diam)$/;

export const HiasanGosip = ({ jenis, frame, ms, kata }: { jenis: string; frame: number; ms: number; kata: KataG[] }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  if (nama === "o-kata") {
    // o-kata:ukuran:y  teks besar mengikuti ucapan, kata muncul satu per satu
    const size = Number(p[0] ?? 92);
    const y = Number(p[1] ?? 290);
    const mulai = [...FRASA].reverse().find((x) => x <= ms + 80) ?? 0;
    const akhir = FRASA.find((x) => x > mulai) ?? Infinity;
    const ws = kata.filter((w) => w.startMs >= mulai - 40 && w.startMs < akhir - 40);
    if (!ws.length) return null;
    return penuh(
      <div style={{ position: "absolute", left: 65, width: 950, top: y, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: size, lineHeight: 1.16 }}>
        {ws.map((w) => {
          const q = lenting((ms - w.startMs + 90) / 280);
          const kuat = PENTING.test(w.t.toLowerCase().replace(/[^a-z]/g, ""));
          return (
            <span key={w.startMs} style={{ display: "inline-block", margin: "0 0.13em", transform: `scale(${q}) rotate(${kuat ? (w.startMs % 2 ? 2 : -2) : 0}deg)`, opacity: q > 0 ? 1 : 0, color: kuat ? "#FFD045" : "#FFF8EA", WebkitTextStroke: `14px ${GARIS}`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(43,29,24,0.55)" }}>{w.t}</span>
          );
        })}
      </div>,
    );
  }
  if (nama === "o-ekor") {
    // balon-balon kecil menguntit punggung
    return penuh(
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {Array.from({ length: 6 }, (_, i) => {
          const q = lenting((t - 0.2 - i * 0.28) / 0.35);
          const x = 540 + (i % 2 ? 1 : -1) * (170 + acak(i) * 150) + Math.sin(t * 2.4 + i) * 26;
          const y = 820 + i * 105 + Math.cos(t * 3 + i) * 22;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${q * (0.75 + i * 0.09)})`}>
              <path d="M-70 0 C-70 -62 70 -62 70 0 C70 46 20 56 -14 50 L-52 76 L-40 40 C-62 30 -70 18 -70 0 Z" fill="#FFF8EA" stroke={GARIS} strokeWidth="10" />
              {[-26, 0, 26].map((cx, j) => <circle key={cx} cx={cx} cy={-2 - Math.max(0, Math.sin(t * 8 - j)) * 9} r="8" fill={GARIS} />)}
            </g>
          );
        })}
      </svg>,
    );
  }
  if (nama === "o-hujan") {
    // o-hujan:saat  balon kecil beterbangan memenuhi kampung
    const d = t - Number(p[0] ?? 0);
    if (d < 0) return null;
    return penuh(
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {Array.from({ length: 16 }, (_, i) => {
          const q = (d * (0.28 + acak(i) * 0.2) + acak(i + 3)) % 1;
          const x = 80 + acak(i + 9) * 920 + Math.sin(t * 2 + i) * 40;
          return (
            <g key={i} transform={`translate(${x} ${680 + q * 820}) scale(${0.35 + acak(i + 5) * 0.4}) rotate(${Math.sin(t * 3 + i) * 18})`} opacity={Math.min(1, q * 5) * (1 - q * q)}>
              <path d="M-70 0 C-70 -62 70 -62 70 0 C70 46 20 56 -14 50 L-52 76 L-40 40 C-62 30 -70 18 -70 0 Z" fill={i % 3 ? "#8C8399" : "#5B4A6B"} stroke={GARIS} strokeWidth="12" />
              <text y="20" textAnchor="middle" fontFamily={HURUF} fontWeight="800" fontSize="68" fill="#FFF8EA">{i % 2 ? "!" : "?"}</text>
            </g>
          );
        })}
      </svg>,
    );
  }
  if (nama === "o-retak") {
    // o-retak:saat  bingkai terbelah: lidah yang sama
    const q = halus(jepit((t - Number(p[0] ?? 0)) / 0.5));
    if (q <= 0) return null;
    return penuh(
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <rect width={W} height={H} fill="#1C0F2B" opacity={0.34 * q} />
        <polyline points="610,0 530,330 620,560 470,840 575,1090 455,1400 540,1640 470,1920" fill="none" stroke="#FFF8EA" strokeWidth={6 + 10 * q} strokeDasharray="2400" strokeDashoffset={2400 * (1 - q)} opacity="0.9" />
      </svg>,
    );
  }
  if (nama === "o-garis") {
    // o-garis:y  garis pemisah pagi dan sore
    return penuh(<div style={{ position: "absolute", left: 0, top: Number(p[0] ?? 1150), width: W * halus(jepit(t / 0.5)), height: 12, background: "#FFF8EA", boxShadow: `0 8px 0 ${GARIS}` }} />);
  }
  return null;
};

const BALON = "M0 -500 C420 -500 620 -270 620 0 C620 300 300 510 -60 480 L-420 640 L-330 390 C-520 290 -620 160 -620 0 C-620 -270 -420 -500 0 -500 Z";

export const PeralihanGosip = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = jenis === "o-putih" ? [8, 12] : [8, 9];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  if (jenis === "o-putih") return <AbsoluteFill style={{ pointerEvents: "none", background: "#FFF3D6", opacity: c }} />;
  // o-balon / o-gelap: balon kata raksasa menyapu layar, lalu pecah mengecil
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <g transform={`translate(${lf <= 0 ? 200 + 340 * c : 540 + 340 * (1 - c)} ${960}) rotate(${(1 - c) * (lf <= 0 ? -18 : 18)}) scale(${c * 2.55})`}>
          <path d={BALON} fill={jenis === "o-gelap" ? "#5B4A6B" : "#FFF8EA"} stroke={GARIS} strokeWidth="22" />
          {[-190, 0, 190].map((x, i) => <circle key={x} cx={x} cy={Math.sin(lf * 0.9 - i) * 30} r="62" fill={jenis === "o-gelap" ? "#FFF8EA" : GARIS} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
