// Tambahan untuk "Pulang Lewat Jalan Lain": latar lukisan penuh, pelaku PNG/klip yang ditata bebas,
// gerak SVG, hiasan kode, dan transisi bertema jalan (nama "p-..."). Hanya aktif bila adegan punya `latar`.
import { AbsoluteFill, Img, spring, staticFile, useVideoConfig } from "remotion";

const W = 1080;
const H = 1920;
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);

export type KlipPulang = { dir: string; sekali?: boolean; bolak?: boolean; n: number; w: number; h: number };
export type Pelaku = {
  img: string; x: number; bawah: number; w: number; h: number; klip?: KlipPulang;
  balik?: boolean; pudarAtas?: number; pudarBawah?: number; geserX?: [number, number]; skala?: [number, number];
  gerak?: "napas" | "diam" | "getar" | "langkah"; langkahDi?: number; kuning?: [number, number]; bulat?: [number, number, number];
};
// kam: [zoom awal, zoom akhir, geser-x awal, geser-x akhir, geser-y awal, geser-y akhir]
export type Kam = number[];

export const kamera = (kam: Kam | undefined, p: number) => {
  const [z0, z1, x0 = 0, x1 = 0, y0 = 0, y1 = 0] = kam ?? [1.02, 1.1];
  const q = halus(jepit(p));
  return `translate(${x0 + (x1 - x0) * q}px, ${y0 + (y1 - y0) * q}px) scale(${z0 + (z1 - z0) * p})`;
};

export const LatarLukis = ({ id, file, tint }: { id: string; file: string; tint?: string }) => (
  <AbsoluteFill>
    <Img src={staticFile("produksi/" + id + "/latar/" + file)} style={{ width: W, height: H, objectFit: "cover" }} />
    {tint ? <AbsoluteFill style={{ background: tint }} /> : null}
  </AbsoluteFill>
);

// bayangan bawah supaya teks tetap terbaca di atas lukisan
export const Tirai = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,8,14,0.28) 0%, rgba(12,8,14,0) 18%, rgba(12,8,14,0) 56%, rgba(12,8,14,0.62) 72%, rgba(12,8,14,0.72) 86%, rgba(12,8,14,0.5) 100%)", pointerEvents: "none" }} />
);

const masker = (atas?: number, bawah?: number) => {
  if (!atas && !bawah) return {};
  const g = `linear-gradient(180deg, transparent 0%, #000 ${atas ?? 0}%, #000 ${100 - (bawah ?? 0)}%, transparent 100%)`;
  return { WebkitMaskImage: g, maskImage: g };
};

export const Para = ({ id, daftar, frame, durF, awal }: { id: string; daftar: Pelaku[]; frame: number; durF: number; awal: boolean }) => {
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = frame / Math.max(1, durF);
  return (
    <>
      {daftar.map((a, i) => {
        const k = a.klip;
        const h = k ? (a.w * k.h) / k.w : a.h;
        const pop = awal ? 1 : spring({ frame: Math.max(0, frame - 2 - i * 4), fps, config: { damping: 14, stiffness: 110, mass: 0.8 } });
        const gx = a.geserX ? a.geserX[0] + (a.geserX[1] - a.geserX[0]) * p : 0;
        const sk = a.skala ? a.skala[0] + (a.skala[1] - a.skala[0]) * halus(jepit(p)) : 1;
        const gerak = a.gerak ?? (k ? "diam" : "napas");
        let napas = 1;
        let tx = 0;
        let ty = 0;
        if (gerak === "napas") napas = 1 + 0.012 * Math.sin(t * 2.1 + i);
        if (gerak === "getar") tx = Math.sin(t * 23) * 3 + Math.sin(t * 2) * 4;
        if (gerak === "langkah") {
          // diam total, lalu satu langkah pada detik `langkahDi`
          const q = halus(jepit((t - (a.langkahDi ?? 1.6)) / 0.55));
          ty = -Math.sin(q * Math.PI) * 46 + q * 26;
          tx = q * 18;
        }
        const n = k ? (k.sekali ? Math.min(frame, k.n - 1) : k.bolak ? k.n - 1 - Math.abs((frame % (2 * k.n - 2)) - (k.n - 1)) : frame % k.n) : 0;
        const src = k ? staticFile("produksi/" + id + "/" + k.dir + "/" + String(n + 1).padStart(3, "0") + ".png") : staticFile("produksi/" + id + "/kartun/" + a.img);
        // jalur [[detik, dx, dy, putar, skala], ...]: tokoh berpindah mengikuti titik-titik ini
        let putar = 0;
        let jsk = 1;
        const jl = (a as { jalur?: number[][] }).jalur;
        if (jl) {
          const j = jl.findIndex((x) => x[0] > t);
          const A = j < 0 ? jl[jl.length - 1] : jl[Math.max(0, j - 1)];
          const B = j < 0 ? A : jl[j];
          const [d0, x0, y0, r0 = 0, s0 = 1] = A;
          const [d1, x1, y1, r1 = 0, s1 = 1] = B;
          const u = halus(jepit((t - d0) / Math.max(0.001, d1 - d0)));
          tx += x0 + (x1 - x0) * u;
          ty += y0 + (y1 - y0) * u;
          putar = r0 + (r1 - r0) * u;
          jsk = s0 + (s1 - s0) * u;
        }
        const isi = (
          <div key={i} style={{ position: "absolute", left: a.x - a.w / 2 + gx + tx, top: a.bawah - h + (1 - pop) * 46 + ty, width: a.w, height: h, opacity: Math.min(1, pop * 1.5), transform: `scale(${sk * jsk}) rotate(${putar}deg)`, transformOrigin: "50% 100%" }}>
            <Img src={src} style={{ width: "100%", height: "100%", transformOrigin: "50% 100%", transform: `${a.balik ? "scaleX(-1) " : ""}scaleY(${napas})`, filter: (a.kuning ? (() => { const y = a.kuning[0] + (a.kuning[1] - a.kuning[0]) * jepit(p * 1.25); return `sepia(${(0.65 * y).toFixed(2)}) saturate(${(1 + 1.6 * y).toFixed(2)}) brightness(${(1 + 0.1 * y).toFixed(2)}) `; })() : "") + "drop-shadow(0 18px 22px rgba(10,5,10,0.45))", ...masker(a.pudarAtas, a.pudarBawah) }} />
          </div>
        );
        // bulat [cx, cy, r]: pelaku hanya tampak di dalam lingkaran (mulut wadah)
        return a.bulat ? <AbsoluteFill key={i} style={{ clipPath: `circle(${a.bulat[2]}px at ${a.bulat[0]}px ${a.bulat[1]}px)` }}>{isi}</AbsoluteFill> : isi;
      })}
    </>
  );
};

// hiasan kode per adegan
export const Hiasan = ({ jenis, frame, durF }: { jenis: string; frame: number; durF: number }) => {
  const t = frame / 30;
  const p = frame / Math.max(1, durF);
  const svg = (anak: React.ReactNode, style?: React.CSSProperties) => (
    <AbsoluteFill style={{ pointerEvents: "none", ...style }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>
    </AbsoluteFill>
  );
  const debu = (warna: string, n: number, naik: number) =>
    Array.from({ length: n }, (_, i) => {
      const y = ((acak(i + 40) * 1500 - t * naik * (0.6 + acak(i))) % 1500 + 1500) % 1500;
      return <circle key={i} cx={acak(i + 7) * W + Math.sin(t + i) * 18} cy={y + 60} r={2 + acak(i + 3) * 5} fill={warna} opacity={0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + i))} />;
    });
  if (jenis === "debu") return svg(debu("#FFE3A6", 34, 40));
  if (jenis === "bara") return svg(debu("#FF8A4A", 46, 150));
  if (jenis === "panas")
    return <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(circle at 50% 45%, rgba(255,60,20,0) 30%, rgba(190,20,10,0.6) 100%)", opacity: 0.55 + 0.45 * Math.sin(t * 6) }} />;
  if (jenis === "biru")
    return <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(circle at 34% 52%, rgba(80,190,255,0.45) 0%, rgba(80,190,255,0) 34%)", opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1)) }} />;
  if (jenis === "bintang")
    return svg(Array.from({ length: 60 }, (_, i) => <circle key={i} cx={acak(i + 2) * W} cy={acak(i + 9) * 900} r={1.5 + acak(i + 5) * 3} fill="#FFF6D8" opacity={0.2 + 0.8 * Math.abs(Math.sin(t * (1 + acak(i) * 2) + i))} />));
  if (jenis === "kembang")
    // kembang api kecil di jendela tahun baru
    return svg(
      [0, 1, 2].map((k) => {
        const q = ((t * 0.7 + k * 0.37) % 1);
        const cx = 170 + k * 330;
        const cy = 250 + (k % 2) * 110;
        const c = ["#FFD45A", "#FF8FA3", "#8FE0FF"][k];
        return (
          <g key={k} opacity={1 - q}>
            {Array.from({ length: 12 }, (_, i) => {
              const s = (i / 12) * Math.PI * 2;
              return <line key={i} x1={cx + Math.cos(s) * q * 60} y1={cy + Math.sin(s) * q * 60 + q * q * 40} x2={cx + Math.cos(s) * q * 120} y2={cy + Math.sin(s) * q * 120 + q * q * 70} stroke={c} strokeWidth={6 * (1 - q) + 1} strokeLinecap="round" />;
            })}
          </g>
        );
      }),
    );
  if (jenis === "tetes")
    return svg(
      Array.from({ length: 7 }, (_, i) => {
        const q = (t * 1.5 + i * 0.143) % 1;
        return <ellipse key={i} cx={575 + acak(i) * 34} cy={640 + q * q * 330} rx={7} ry={13} fill="#BFE6FF" opacity={0.85 * (1 - q * 0.4)} />;
      }),
    );
  if (jenis === "turun-cahaya") {
    // cahaya turun dari atas ke kaki, lalu cincin kompas berputar di tanah
    const q = halus(jepit(t / 2.2));
    const c = jepit((t - 2.4) * 2);
    const putar = halus(jepit((t - 2.6) / 2)) * 130;
    return svg(
      <>
        <defs><radialGradient id="pjSorot"><stop offset="0" stopColor="#FFF4C8" stopOpacity=".95" /><stop offset="1" stopColor="#FFD45A" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx="540" cy={380 + q * 820} rx={230 + q * 80} ry={230 - q * 130} fill="url(#pjSorot)" opacity={0.85} />
        <g transform={`translate(540 1225) scale(1 0.34)`} opacity={c}>
          <circle r="420" fill="none" stroke="#FFD45A" strokeWidth="10" />
          <circle r="360" fill="none" stroke="#FFF4C8" strokeWidth="4" strokeDasharray="6 26" />
          <g transform={`rotate(${putar - 20})`}>
            <path d="M0 -520 L46 -380 L0 -410 L-46 -380 Z" fill="#FFD45A" />
            <line x1="0" y1="-380" x2="0" y2="380" stroke="#FFD45A" strokeWidth="6" opacity=".5" />
          </g>
        </g>
      </>,
    );
  }
  if (jenis === "fajar") {
    const q = halus(jepit(p * 1.1));
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 540 - 520, top: 640 - 520 - q * 90, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,246,206,0.95) 0%, rgba(255,205,110,0.55) 22%, rgba(255,180,90,0) 68%)", opacity: 0.35 + 0.65 * q }} />
        {svg(
          <g transform={`translate(540 ${640 - q * 90}) rotate(${t * 4})`} opacity={0.16 * q}>
            {Array.from({ length: 14 }, (_, i) => { const s = (i / 14) * Math.PI * 2; return <polygon key={i} points={`0,0 ${Math.cos(s - 0.06) * 1300},${Math.sin(s - 0.06) * 1300} ${Math.cos(s + 0.06) * 1300},${Math.sin(s + 0.06) * 1300}`} fill="#FFF2C4" />; })}
          </g>,
        )}
        {svg(debu("#FFF2C4", 22, 30))}
      </AbsoluteFill>
    );
  }
  return null;
};

export const cssPulang = (n: string, k: string, t: number, durT: number, mode?: string) => {
  const fb = "transform-box:fill-box;transform-origin:center;";
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const sin = Math.sin;
  if (n === "kalender") {
    // lembar teratas (3) lepas lebih dulu
    const jadwal = mode === "sendiri" ? [0.45, 1.35] : [1.1, 2.5];
    ["lembar3", "lembar2"].forEach((id, i) => {
      const q = jepit((t - jadwal[i]) / 0.9);
      if (mode === "sendiri") s("#" + id, `transform-box:fill-box;transform-origin:50% 0%;transform:scaleY(${(1 - 2 * halus(q)).toFixed(3)});opacity:${q > 0.75 ? ((1 - q) * 4).toFixed(2) : 1};`);
      else s("#" + id, `${fb}transform:translate(${((i ? 1 : -1) * 620 * q).toFixed(0)}px,${(-160 * q + 900 * q * q).toFixed(0)}px) rotate(${((i ? 1 : -1) * 70 * q).toFixed(1)}deg);opacity:${(1 - q * q).toFixed(2)};`);
    });
  }
  if (n === "jejak-lingkar") {
    // jejak muncul satu per satu mengelilingi lingkaran, berulang: kaki yang hafal jalan lama
    for (let i = 1; i <= 12; i++) {
      const u = t * 9 - (i - 1);
      const sisa = u < 0 ? 0 : 1 - 0.6 * jepit(((u % 12) - 1) / 9);
      s("#j" + i, `${fb}opacity:${sisa.toFixed(2)};transform:scale(${(1 + 0.3 * Math.max(0, 1 - (u < 0 ? 9 : u % 12))).toFixed(3)});`);
    }
  }
  if (n === "bintang-ekor") {
    s("#bintang", `${fb}transform:scale(${(1 + 0.09 * sin(t * 4)).toFixed(3)});`);
    s("#ekor", `opacity:${(0.75 + 0.25 * sin(t * 6)).toFixed(2)};`);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}transform:scale(${(0.6 + 0.6 * Math.abs(sin(t * 3 + i * 2))).toFixed(3)}) rotate(${(t * 40 + i * 30).toFixed(0)}deg);`);
  }
  if (n === "istana-garis") {
    s("#istana", `stroke:#FFD45A;stroke-width:9px;stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - jepit(t / 1.5))).toFixed(2)};filter:drop-shadow(0 0 12px #FFB93C);`);
    s("#takhta", `stroke:#FFF0B8;stroke-width:9px;stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - jepit((t - 0.9) / 1.0))).toFixed(2)};filter:drop-shadow(0 0 12px #FFB93C);`);
  }
  if (n === "takhta-pengawal") {
    // takhta luruh saat kata "takhta", pengawal saat kata "pengawal"
    const a = jepit((t - 1.0) / 1.0);
    const b = jepit((t - 2.5) / 0.8);
    s("#takhta", `${fb}transform:translateY(${(150 * a * a).toFixed(0)}px) scaleY(${(1 - 0.6 * a).toFixed(3)});opacity:${(1 - a).toFixed(2)};filter:sepia(${a.toFixed(2)}) blur(${(a * 5).toFixed(1)}px);`);
    for (const [id, arah] of [["pengawal1", -1], ["pengawal2", 1]] as const) s("#" + id, `${fb}transform:translate(${(arah * 40 * b).toFixed(0)}px,${(170 * b * b).toFixed(0)}px) scaleY(${(1 - 0.6 * b).toFixed(3)});opacity:${(1 - b).toFixed(2)};filter:sepia(${b.toFixed(2)}) blur(${(b * 5).toFixed(1)}px);`);
    for (let i = 1; i <= 8; i++) {
      const q = jepit((t - 1.1 - i * 0.18) / 0.7);
      s("#p" + i, `transform:translateY(${(-240 * (1 - q * q)).toFixed(0)}px);opacity:${q > 0 ? 1 : 0};`);
    }
  }
  if (n === "mahkota-retak") {
    const q = jepit((t - 2.3) / 0.7);
    s("#mahkota", `${fb}transform:translateY(${(10 * sin(t * 1.4)).toFixed(1)}px) scale(${(0.92 + 0.14 * jepit(t / Math.max(1, durT))).toFixed(3)})${q > 0 && q < 1 ? ` translateX(${(sin(t * 60) * 8 * (1 - q)).toFixed(1)}px)` : ""};`);
    s("#retak", `stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - q)).toFixed(1)};stroke-width:14px;filter:drop-shadow(0 0 12px #FFB93C);`);
    s("#bayang", `${fb}opacity:${(0.8 + 0.2 * sin(t * 2)).toFixed(2)};`);
  }
  if (n === "jejak-emas") {
    const mulai = mode === "penuh" ? -9 : mode === "nanti" ? 0.8 : 0.2;
    s("#jalur", `opacity:${(0.8 * jepit((t - mulai) / 1.2)).toFixed(2)};stroke-dashoffset:${(-t * 40).toFixed(0)};`);
    for (let i = 1; i <= 10; i++) {
      const q = jepit((t - mulai - (i - 1) * 0.2) * 3.5);
      s("#e" + i, `${fb}opacity:${(q * (0.75 + 0.25 * sin(t * 4 - i * 0.7))).toFixed(2)};transform:scale(${(1.55 - 0.3 * q).toFixed(3)});filter:drop-shadow(0 0 18px #FFC93C) brightness(1.25);`);
    }
  }
  return r.join("");
};

// ---------- transisi ----------
const DUR: Record<string, [number, number]> = {
  "p-kalender": [8, 14], "p-jejak": [10, 14], "p-retak": [8, 14], "p-duri": [10, 14], "p-ponsel": [9, 13], "p-bintang": [9, 14],
  "p-pasir": [9, 14], "p-pintu": [8, 16], "p-luruh": [6, 18], "p-cahaya": [9, 15], "p-jubah": [10, 14], "p-mimpi": [12, 18],
  "p-belah": [9, 15], "p-emas": [10, 14], "p-kompas": [9, 13], "p-gelap": [3, 20], "p-fajar": [12, 20],
};

export const PeralihanPulang = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = DUR[jenis] ?? [8, 12];
  if (lf < -T || lf > B) return null;
  const tutup = lf <= 0;
  const p = halus(jepit(tutup ? (lf + T) / T : lf / B)); // 0..1 tiap fase
  const c = tutup ? p : 1 - p; // tingkat tertutup
  const full = (anak: React.ReactNode, style?: React.CSSProperties) => (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none", ...style }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ overflow: "visible" }}>{anak}</svg>
    </AbsoluteFill>
  );
  const warna = (bg: string, o: number) => <AbsoluteFill style={{ pointerEvents: "none", background: bg, opacity: o }} />;
  const kaki = (x: number, y: number, rot: number, s: number, fill: string, key: number, o = 1) => (
    <g key={key} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} fill={fill} stroke="#2B1D18" strokeWidth={5 / Math.max(0.3, s)}>
      <path d="M0 -70 C 34 -70 40 -30 30 4 C 24 30 30 46 24 62 C 14 84 -20 82 -24 60 C -26 40 -18 24 -28 -4 C -40 -40 -30 -70 0 -70 Z" />
      <ellipse cx="-22" cy="-92" rx="11" ry="14" /><ellipse cx="2" cy="-98" rx="9" ry="12" /><ellipse cx="22" cy="-90" rx="8" ry="10" />
    </g>
  );
  if (jenis === "p-kalender") {
    // lembar kalender menimpa layar lalu tersobek jatuh
    const y = tutup ? -H * (1 - p) : H * 1.1 * p * p;
    const rot = tutup ? -6 * (1 - p) : 14 * p;
    const gigi = Array.from({ length: 28 }, (_, i) => `${(i * W) / 27},${i % 2 ? 34 : 0}`).join(" L ");
    return full(
      <g transform={`translate(0 ${y}) rotate(${rot} 540 0)`}>
        <path d={`M ${gigi} L ${W},${H + 60} L 0,${H + 60} Z`} fill="#FFF8EA" stroke="#2B1D18" strokeWidth="8" />
        <rect x="0" y="120" width={W} height="260" fill="#B8432F" />
        <text x="540" y="300" textAnchor="middle" fontFamily="LoraLocal, serif" fontWeight="800" fontSize="150" fill="#FFF8EA">JANUARI</text>
        <text x="540" y="1220" textAnchor="middle" fontFamily="LoraLocal, serif" fontWeight="800" fontSize="760" fill="#2B1D18">1</text>
      </g>,
    );
  }
  if (jenis === "p-jejak") {
    return (
      <>
        {warna("#3A2616", c)}
        {full(Array.from({ length: 26 }, (_, i) => {
          const muncul = jepit(((lf + T) / (T + B)) * 34 - i);
          const x = 140 + (i % 4) * 270 + (acak(i) - 0.5) * 80;
          const y = 1900 - i * 76;
          return muncul > 0 ? kaki(x, y, (i % 2 ? 14 : -14), 1.5 + (1 - muncul), "#F0B73E", i, c) : null;
        }))}
      </>
    );
  }
  if (jenis === "p-retak") {
    const jalur = ["M540 900 L380 640 L430 470 L240 260 L260 -20", "M540 900 L720 720 L690 540 L880 380 L1100 300", "M540 900 L330 1010 L250 1230 L-20 1320", "M540 900 L660 1160 L580 1400 L760 1650 L720 1940", "M540 900 L860 990 L1100 1180", "M540 900 L400 1300 L170 1600 L120 1940"];
    return (
      <>
        {warna("#6E120C", c * c)}
        {full(jalur.map((d, i) => (
          <g key={i} fill="none" strokeLinecap="round" opacity={Math.min(1, c * 2.5)}>
            <path d={d} pathLength={1} stroke="#1A0503" strokeWidth={34} strokeDasharray="1 1" strokeDashoffset={tutup ? 1 - jepit(p * 1.6) : 0} />
            <path d={d} pathLength={1} stroke="#FF6A3A" strokeWidth={10} strokeDasharray="1 1" strokeDashoffset={tutup ? 1 - jepit(p * 1.6) : 0} />
          </g>
        )))}
      </>
    );
  }
  if (jenis === "p-duri") {
    // batang berduri merambat dari kiri dan kanan; duri runcing dihitung di sepanjang kurva
    return (
      <>
        {warna("#14210F", c * c)}
        {full(Array.from({ length: 8 }, (_, i) => {
          const kiri = i % 2 === 0;
          const y = 120 + i * 245;
          const P = [[kiri ? -60 : 1140, y], [kiri ? 300 : 780, y - 190], [kiri ? 420 : 660, y + 200], [kiri ? 1140 : -60, y + (kiri ? -40 : 60)]];
          const titik = (u: number, j: 0 | 1) => (1 - u) ** 3 * P[0][j] + 3 * (1 - u) ** 2 * u * P[1][j] + 3 * (1 - u) * u * u * P[2][j] + u ** 3 * P[3][j];
          const d = `M ${P[0]} C ${P[1]} ${P[2]} ${P[3]}`;
          return (
            <g key={i}>
              {Array.from({ length: 13 }, (_, n) => {
                const u = (n + 0.5) / 13;
                if (u > c) return null;
                const x = titik(u, 0);
                const yy = titik(u, 1);
                const sudut = (Math.atan2(titik(u + 0.01, 1) - yy, titik(u + 0.01, 0) - x) * 180) / Math.PI;
                const arah = n % 2 ? 1 : -1;
                return <path key={n} d={`M -26 0 Q -4 ${arah * 34} 34 ${arah * 86} Q 6 ${arah * 30} 26 0 Z`} fill="#C9B27A" stroke="#1E2A14" strokeWidth="5" transform={`translate(${x} ${yy}) rotate(${sudut})`} />;
              })}
              <path d={d} pathLength={1} fill="none" stroke="#2F4A22" strokeWidth="40" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - c} />
              <path d={d} pathLength={1} fill="none" stroke="#5C7A38" strokeWidth="12" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - c} />
            </g>
          );
        }))}
      </>
    );
  }
  if (jenis === "p-ponsel") {
    // layar ponsel membesar sampai menelan layar
    const s = tutup ? 0.05 + 1.9 * p * p : 1.95 + p * 1.6;
    return full(
      <g transform={`translate(540 960) scale(${s}) rotate(${(1 - c) * -10})`} opacity={tutup ? 1 : 1 - p}>
        <rect x="-300" y="-560" width="600" height="1120" rx="70" fill="#0C1018" />
        <rect x="-270" y="-520" width="540" height="1040" rx="46" fill="#4FB8E8" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i % 2 ? -40 : -230} y={-420 + i * 180 - ((lf + T) * 14) % 180} width="270" height="110" rx="34" fill="#FFFFFF" opacity=".85" />)}
      </g>,
    );
  }
  if (jenis === "p-bintang") {
    const x = -200 + ((lf + T) / (T + B)) * 1500;
    const y = 200 + ((lf + T) / (T + B)) * 1300;
    return (
      <>
        {warna("#0A1230", c)}
        {full(
          <g transform={`translate(${x} ${y}) rotate(41)`} opacity={Math.min(1, c * 2 + 0.2)}>
            <path d="M0 0 L -760 -44 L -760 44 Z" fill="#FFE9A8" opacity=".55" />
            <path d="M0 -130 L28 -28 L130 0 L28 28 L0 130 L-28 28 L-130 0 L-28 -28 Z" fill="#FFF8DA" />
            <circle r="70" fill="#FFFFFF" opacity=".8" />
          </g>,
        )}
      </>
    );
  }
  if (jenis === "p-pasir") {
    const x = tutup ? -1400 * (1 - p) : 1400 * p;
    return full(
      <g transform={`translate(${x} 0)`}>
        <path d="M0 -20 C 160 300 -110 640 90 960 C 260 1280 -60 1600 60 1940 L 1200 1940 C 1060 1560 1320 1260 1140 920 C 990 620 1300 300 1100 -20 Z" fill="#D8A860" />
        {Array.from({ length: 160 }, (_, i) => <circle key={i} cx={acak(i) * 1500 - 200 + lf * 12 * acak(i + 3)} cy={acak(i + 9) * H} r={3 + acak(i + 5) * 9} fill={i % 3 ? "#F6DCA0" : "#A8742F"} opacity=".85" />)}
      </g>,
    );
  }
  if (jenis === "p-pintu") {
    const lebar = tutup ? 60 + 1100 * p * p : 1160;
    return (
      <>
        {warna("#FFF0C4", tutup ? p * p : 1 - p)}
        {tutup ? full(<rect x={540 - lebar / 2} y={300 - 320 * p} width={lebar} height={1300 + 660 * p} rx={lebar * 0.45 * (1 - p)} fill="#FFF6D6" style={{ filter: "drop-shadow(0 0 60px #FFC95A)" }} />) : null}
      </>
    );
  }
  if (jenis === "p-luruh") {
    // butir pasir berguguran menutup lalu jatuh
    return full(Array.from({ length: 300 }, (_, i) => {
      const u = (lf + T) / (T + B);
      const y = -200 - acak(i + 1) * 900 + u * (1800 + acak(i + 2) * 1500);
      return <circle key={i} cx={acak(i + 5) * W} cy={y} r={8 + acak(i + 8) * 26} fill={["#D8A860", "#A8742F", "#F6DCA0"][i % 3]} opacity={Math.min(1, c * 1.6)} />;
    }));
  }
  if (jenis === "p-cahaya") {
    return warna("radial-gradient(circle at 50% 48%, #FFFDF0 0%, #FFE3A0 40%, #E9A94A 100%)", c);
  }
  if (jenis === "p-jubah") {
    // kain jubah merah, emas, biru menyapu turun
    return full(["#7A2F3E", "#C9922E", "#34497A"].map((w, i) => {
      const q = jepit(tutup ? p * 1.5 - i * 0.22 : p * 1.5 - (2 - i) * 0.22);
      const y = tutup ? -2100 * (1 - q) : 2100 * q;
      return <path key={i} d={`M -60 -80 L 1140 -80 L 1140 ${H + 40} C 880 ${H + 190 - i * 30} 760 ${H - 30} 540 ${H + 90} C 320 ${H + 210} 180 ${H - 20} -60 ${H + 110} Z`} fill={w} transform={`translate(0 ${y})`} />;
    }));
  }
  if (jenis === "p-mimpi") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(circle at 50% 48%, rgba(30,4,10,${jepit(c * 1.6 - 0.5)}) ${Math.max(0, 70 - c * 90)}%, rgba(20,2,8,${c}) ${Math.max(10, 100 - c * 70)}%)` }} />
    );
  }
  if (jenis === "p-belah") {
    // jalan membelah layar: dua daun jalan tanah bergeser keluar dari tengah
    return full([-1, 1].map((a) => (
      <g key={a} transform={`translate(${a * 640 * (1 - c)} 0)`}>
        <path d={a < 0 ? "M-40 -20 L 540 -20 C 620 420 460 760 550 1100 C 640 1460 480 1700 560 1940 L -40 1940 Z" : "M1120 -20 L 540 -20 C 620 420 460 760 550 1100 C 640 1460 480 1700 560 1940 L 1120 1940 Z"} fill={a < 0 ? "#8A5A36" : "#7A4C2C"} stroke="#FFD45A" strokeWidth="14" />
        {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={540 + a * (130 + acak(i + a + 3) * 330)} cy={80 + i * 140} rx={50 + acak(i) * 40} ry={30 + acak(i + 2) * 20} fill="#B98B5C" opacity=".6" />)}
      </g>
    )));
  }
  if (jenis === "p-emas") {
    return (
      <>
        {warna("#FFCB52", c * c)}
        {full(Array.from({ length: 22 }, (_, i) => {
          const u = jepit(((lf + T) / (T + B)) * 30 - i);
          return u > 0 ? kaki(540 + (i % 2 ? 90 : -90) + Math.sin(i * 0.4) * 260, 1980 - i * 98, Math.sin(i * 0.4) * 30, 1.7, "#FFE08A", i, c) : null;
        }))}
      </>
    );
  }
  if (jenis === "p-kompas") {
    const s = tutup ? 0.2 + 2.6 * p * p : 2.8 + p * 2;
    return (
      <>
        {warna("#10202E", c * c)}
        {full(
          <g transform={`translate(540 960) scale(${s}) rotate(${(lf + T) * 17})`} opacity={c}>
            <circle r="400" fill="#17334A" stroke="#FFD45A" strokeWidth="26" />
            <path d="M0 -370 L80 0 L0 370 L-80 0 Z" fill="#FFF4DC" />
            <path d="M0 -370 L80 0 L-80 0 Z" fill="#C9473B" />
            <circle r="46" fill="#FFD45A" />
          </g>,
        )}
      </>
    );
  }
  if (jenis === "p-gelap") return warna("#000000", c);
  if (jenis === "p-fajar") {
    const y = tutup ? 1920 - 2100 * p : -180;
    return (
      <AbsoluteFill style={{ pointerEvents: "none", opacity: tutup ? Math.min(1, p * 1.4) : 1 - p }}>
        <AbsoluteFill style={{ top: y, height: 2400, background: "linear-gradient(180deg, rgba(255,240,200,0) 0%, #FFD98A 18%, #F2A45C 55%, #7A4A6A 100%)" }} />
      </AbsoluteFill>
    );
  }
  return null;
};
