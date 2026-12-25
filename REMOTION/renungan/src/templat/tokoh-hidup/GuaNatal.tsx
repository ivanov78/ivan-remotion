// Tambahan untuk "Gua Natal Kita Tidak Bocor": gerak SVG, transisi bertema cerita (nama "g-..."), hujan, dan kartu berita.
import { AbsoluteFill, interpolate } from "remotion";

const W = 1080;
const H = 1920;
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};
const jepit = (x: number) => Math.min(1, Math.max(0, x));

export const cssGua = (n: string, k: string, t: number, durT: number, mode?: string) => {
  const fb = "transform-box:fill-box;transform-origin:center;";
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const sin = Math.sin;
  if (n === "lampu-gua") {
    for (let i = 1; i <= 6; i++) {
      const urut = [1, 6, 2, 5, 3, 4].indexOf(i);
      const mati = mode === "padam" ? jepit((t - 0.35 - urut * 0.33) * 6) : 0;
      s("#l" + i, `opacity:${((0.6 + 0.4 * Math.abs(sin(t * 2.6 + i * 1.3))) * (1 - 0.88 * mati)).toFixed(2)};${mati > 0.9 ? "filter:grayscale(1);" : ""}`);
    }
    s("#bintang", "display:none;"); // gambar gua sudah berbintang
  }
  if (n === "bintang-colokan") {
    const nyala = jepit((t - 2.0) * 5); // steker ditekan lalu bintang menyala terang
    s("#kabel", `stroke:#F0B73E;stroke-width:22px;filter:drop-shadow(0 0 14px #FFD777);stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - jepit(t / 1.5))).toFixed(1)};`);
    s("#steker", `transform:translateY(${(-34 * (1 - jepit((t - 1.6) / 0.35))).toFixed(1)}px);`);
    s("#pijar", `${fb}opacity:${(0.35 + 0.65 * nyala * (0.85 + 0.15 * sin(t * 9))).toFixed(2)};transform:scale(${(0.8 + 0.35 * nyala + 0.05 * sin(t * 4)).toFixed(3)});`);
    s("#bintang", `${fb}transform:rotate(${(5 * sin(t * 2.4)).toFixed(2)}deg);`);
  }
  if (n === "tetes-riak") {
    const ph = (t * 0.8) % 1;
    s("#tetes", `transform:translateY(${(-240 + 240 * Math.min(1, ph / 0.55) ** 2).toFixed(0)}px);opacity:${ph < 0.55 ? 1 : 0};`);
    for (let i = 1; i <= 3; i++) {
      const q = jepit((ph - 0.55 - (i - 1) * 0.08) / 0.4);
      s("#r" + i, `${fb}transform:scale(${(0.3 + q).toFixed(3)});opacity:${q > 0 ? (1 - q).toFixed(2) : 0};`);
    }
    s("#percik", `${fb}opacity:${ph > 0.55 && ph < 0.72 ? 1 : 0};`);
  }
  if (n === "hiasan-palungan") {
    ["pita", "bola1", "bola2", "lonceng", "bintang", "rumbai"].forEach((id, i) => {
      if (mode === "jatuh") {
        const q = Math.max(0, t - 0.25 - i * 0.3);
        s("#" + id, `${fb}transform:translate(${((i % 2 ? 1 : -1) * 60 * q).toFixed(0)}px,${(900 * q * q).toFixed(0)}px) rotate(${((i % 2 ? 1 : -1) * 160 * q).toFixed(0)}deg);`);
      } else s("#" + id, `${fb}transform:rotate(${(3 * sin(t * 2 + i)).toFixed(2)}deg) scale(${(1 + 0.04 * sin(t * 2.6 + i)).toFixed(3)});`);
    });
  }
  if (n === "terpal-hujan") {
    for (let i = 1; i <= 5; i++) {
      const ph = (t * 1.5 + i * 0.37) % 1;
      s("#t" + i, `transform:translateY(${(-520 * (1 - ph)).toFixed(0)}px);opacity:${ph < 0.95 ? 1 : 0};`);
    }
    for (let i = 1; i <= 3; i++) {
      const ph = (t * 1.5 + i * 0.37) % 1;
      s("#c" + i, `${fb}transform:scale(${(0.5 + ph * 1.2).toFixed(3)});opacity:${ph < 0.4 ? (1 - ph / 0.4).toFixed(2) : 0};`);
    }
    s("#terpal", `${fb}transform:translateY(${(5 * Math.abs(sin(t * 9))).toFixed(1)}px);`);
  }
  if (n === "hujan-kaca") {
    for (let i = 1; i <= 5; i++) {
      const ph = (t * (0.22 + 0.04 * i) + i * 0.19) % 1;
      s("#b" + i, `transform:translateY(${(-120 + 320 * ph).toFixed(0)}px);opacity:${(Math.min(1, ph * 6) * (1 - ph * 0.6)).toFixed(2)};`);
    }
    for (let i = 1; i <= 2; i++) s("#alir" + i, `stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - ((t * 0.3 + i * 0.4) % 1))).toFixed(1)};`);
  }
  if (n === "jalan-cahaya") {
    const q = jepit(t / Math.max(1, durT * 0.85));
    s("#jejak", `stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - q)).toFixed(1)};`);
    s("#cahaya", `${fb}opacity:${(0.8 + 0.2 * sin(t * 5)).toFixed(2)};transform:scale(${(1 + 0.18 * sin(t * 3.4)).toFixed(3)});`);
  }
  return r.join("");
};

export const Hujan = ({ frame, kuat = 1 }: { frame: number; kuat?: number }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox="0 0 1080 1920" width={W} height={H}>
      {Array.from({ length: Math.round(90 * kuat) }, (_, i) => {
        const v = 34 + acak(i) * 30;
        const y = ((acak(i + 500) * 2100 + frame * v) % 2100) - 100;
        const x = acak(i + 900) * 1200 - 60 - y * 0.08;
        return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 46 + acak(i + 7) * 30} stroke="#CFE4F7" strokeWidth={2 + acak(i + 3) * 2} strokeLinecap="round" opacity={0.16 + acak(i + 11) * 0.34} />;
      })}
    </svg>
  </AbsoluteFill>
);

const DUR: Record<string, [number, number]> = {
  "g-arus": [8, 12], "g-jerami": [9, 13], "g-tetes": [10, 14], "g-selimut": [8, 12], "g-kartu": [8, 12], "g-hias": [9, 15],
  "g-redup": [10, 14], "g-tetesbesar": [10, 12], "g-robek": [8, 13], "g-lipat": [8, 13], "g-cahaya": [10, 14], "g-jejak": [9, 14],
};

export const PeralihanGua = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [TUT, BUK] = DUR[jenis] ?? [8, 12];
  if (lf < -TUT || lf > BUK) return null;
  const tutup = lf <= 0;
  const p = tutup ? (lf + TUT) / TUT : lf / BUK; // 0..1
  const c = tutup ? p * p : (1 - p) * (1 - p); // tingkat tutup 0..1
  const svg = (anak: React.ReactNode) => (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" width={W} height={H}>{anak}</svg>
    </AbsoluteFill>
  );
  if (jenis === "g-arus") {
    const d = "M 540 -60 C 900 300, 180 560, 540 900 S 900 1500, 540 1980";
    const q = tutup ? p : 1;
    return svg(
      <>
        <rect width={W} height={H} fill="#FFF2B8" opacity={c * 0.95} />
        {[["#F0B73E", 70, 0.55], ["#FFF8EA", 22, 1]].map(([w, t, o], i) => (
          <path key={i} d={d} fill="none" stroke={w as string} strokeWidth={t as number} strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset={tutup ? 100 * (1 - q) : -100 * p} opacity={o as number} />
        ))}
      </>,
    );
  }
  if (jenis === "g-jerami") {
    return svg(
      <>
        {Array.from({ length: 150 }, (_, i) => {
          const y = acak(i) * 2000 - 40;
          const x = (tutup ? -1500 + 1500 * p : 1500 * p) + acak(i + 40) * 1200 - 100;
          return <line key={i} x1={x - 260} y1={y + (acak(i + 2) - 0.5) * 90} x2={x + 260} y2={y} stroke={["#E3B452", "#F4D37A", "#B98532"][i % 3]} strokeWidth={14 + acak(i + 5) * 20} strokeLinecap="round" />;
        })}
      </>,
    );
  }
  if (jenis === "g-tetes") {
    // layar menyempit ke satu titik gelap, lalu titik itu jatuh sebagai tetes dan membuka adegan baru
    const R = 1400;
    const r = tutup ? R * (1 - p) : R * p * p;
    return svg(
      <>
        <defs>
          <mask id="gtetes">
            <rect width={W} height={H} fill="#fff" />
            <circle cx="540" cy="820" r={Math.max(0.1, r)} fill="#000" />
          </mask>
        </defs>
        <rect width={W} height={H} fill="#0D1830" mask="url(#gtetes)" />
        {(tutup && p > 0.55) || (!tutup && p < 0.6) ? <path transform={`translate(0 ${tutup ? 0 : 900 * p * p}) translate(540 830) scale(2.2) translate(-540 -830)`} d="M540 770 C 565 815, 575 835, 575 850 a 35 35 0 1 1 -70 0 C 505 835, 515 815, 540 770 Z" fill="#9CC9EE" /> : null}
      </>,
    );
  }
  if (jenis === "g-selimut") {
    const y = tutup ? H + 40 - (H + 80) * p : -40 - (H + 80) * p;
    return svg(
      <g transform={`translate(0 ${y})`}>
        <path d={`M -20 40 Q 270 -40 540 30 T 1100 20 L 1100 ${H + 40} Q 810 ${H - 40} 540 ${H + 30} T -20 ${H + 20} Z`} fill="#1E2A44" />
        {Array.from({ length: 16 }, (_, i) => (
          <g key={i} transform={`translate(0 ${90 + i * 118})`}>
            <rect x="-20" width="1120" height="16" fill={i % 2 ? "#C9573B" : "#F0B73E"} opacity="0.85" />
            {Array.from({ length: 12 }, (_, j) => <path key={j} d={`M ${j * 96 + 20} 62 l 24 -26 l 24 26 l -24 26 z`} fill={i % 2 ? "#F0B73E" : "#7FA9C9"} opacity="0.8" />)}
          </g>
        ))}
      </g>,
    );
  }
  if (jenis === "g-kartu") {
    const sx = tutup ? p : 1 - p;
    return svg(
      <g transform={`translate(540 960) scale(${Math.max(0.001, sx * 1.25)} ${0.6 + 0.65 * sx}) translate(-540 -960)`}>
        <rect x="0" y="0" width={W} height={H} rx="40" fill="#FFF3DC" />
        <rect x="70" y="90" width="940" height="1740" rx="24" fill="none" stroke="#C9A24B" strokeWidth="12" />
        <path d="M540 700 l 62 190 h 200 l -162 118 l 62 190 l -162 -118 l -162 118 l 62 -190 l -162 -118 h 200 z" fill="#F0B73E" />
      </g>,
    );
  }
  if (jenis === "g-hias") {
    const geser = (1 - c) * 640;
    return svg(
      <>
        {[-1, 1].map((sisi) => (
          <g key={sisi} transform={`translate(${sisi * geser} 0)`}>
            <path d={sisi < 0 ? "M -40 -40 H 560 Q 500 480 570 960 T 540 1960 H -40 Z" : "M 1120 -40 H 520 Q 580 480 510 960 T 540 1960 H 1120 Z"} fill="#8E2F3A" />
            {[120, 260, 400].map((x) => <path key={x} d={`M ${540 + sisi * x} -40 Q ${540 + sisi * (x + 60)} 960 ${540 + sisi * x} 1960`} fill="none" stroke="#6E2130" strokeWidth="38" />)}
            <path d="M 540 -40 Q 520 960 540 1960" fill="none" stroke="#F0B73E" strokeWidth="22" transform={`translate(${sisi * 26} 0)`} />
          </g>
        ))}
      </>,
    );
  }
  if (jenis === "g-redup") return <AbsoluteFill style={{ pointerEvents: "none", background: "#070B16", opacity: c }} />;
  if (jenis === "g-tetesbesar") {
    const skala = tutup ? 0.2 + 26 * p * p * p : 26;
    return svg(
      <>
        <g transform={`translate(540 ${tutup ? 200 + 700 * p : 900}) scale(${skala})`} opacity={tutup ? 1 : 1 - p}>
          <path d="M0 -90 C 45 -20, 70 10, 70 40 a 70 70 0 1 1 -140 0 C -70 10, -45 -20, 0 -90 Z" fill="#3E6A94" />
          <ellipse cx="-28" cy="30" rx="11" ry="24" fill="#CFE4F7" opacity="0.6" />
        </g>
        {!tutup ? [0, 1, 2].map((i) => <circle key={i} cx="540" cy="900" r={(p + i * 0.18) * 900} fill="none" stroke="#CFE4F7" strokeWidth={22 * (1 - p)} opacity={1 - p} />) : null}
      </>,
    );
  }
  if (jenis === "g-robek") {
    const geser = (1 - c) * 700;
    const tepi = Array.from({ length: 25 }, (_, i) => `${540 + (i % 2 ? 46 : -30) + (acak(i) - 0.5) * 30} ${i * 82}`);
    return svg(
      <>
        {[-1, 1].map((sisi) => (
          <g key={sisi} transform={`translate(${sisi * geser} 0) rotate(${sisi * (1 - c) * 5} 540 960)`}>
            <path d={`M ${sisi < 0 ? -200 : 1280} -40 L ${tepi.join(" L ")} L ${sisi < 0 ? -200 : 1280} 1960 Z`} fill="#24497A" />
            {[300, 900, 1500].map((y) => <path key={y} d={`M ${540 + sisi * 60} ${y} Q ${540 + sisi * 300} ${y + 90} ${540 + sisi * 640} ${y - 40}`} fill="none" stroke="#3E6A9E" strokeWidth="26" strokeLinecap="round" />)}
            <path d={`M ${tepi.join(" L ")}`} fill="none" stroke="#9CC9EE" strokeWidth="9" />
          </g>
        ))}
      </>,
    );
  }
  if (jenis === "g-lipat") {
    return svg(
      <>
        {[0, 1, 2, 3].map((i) => {
          const q = jepit((c - i * 0.08) / 0.76);
          return (
            <g key={i}>
              <rect x="0" y={i * 480} width={W} height={484 * q} fill={i % 2 ? "#E9DCC3" : "#F6ECD8"} />
              <rect x="0" y={i * 480 + 484 * q - 14} width={W} height={q > 0.02 ? 14 : 0} fill="#9C8A6B" opacity="0.6" />
            </g>
          );
        })}
      </>,
    );
  }
  if (jenis === "g-cahaya") {
    const x = tutup ? 540 + 120 * Math.sin(p * 3) : 540;
    const r = tutup ? 20 + 1500 * p * p * p : 1500 * (1 - p) + 10;
    return svg(
      <>
        <defs>
          <radialGradient id="gcah">
            <stop offset="0" stopColor="#FFF8EA" />
            <stop offset="0.55" stopColor="#FFD777" />
            <stop offset="1" stopColor="#F0B73E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={x} cy={900} r={r * 1.35} fill="url(#gcah)" opacity={tutup ? 1 : 1 - p * p} />
      </>,
    );
  }
  // g-jejak: deretan jejak kaki bercahaya naik melintasi layar
  return svg(
    <>
      <rect width={W} height={H} fill="#0D1830" opacity={c * 0.96} />
      {Array.from({ length: 9 }, (_, i) => {
        const muncul = tutup ? jepit((p * 11 - i) / 2) : 1 - p;
        return <ellipse key={i} cx={540 + (i % 2 ? 78 : -78)} cy={1780 - i * 205} rx="46" ry="84" fill="#FFD777" opacity={muncul} transform={`rotate(${i % 2 ? 9 : -9} ${540 + (i % 2 ? 78 : -78)} ${1780 - i * 205})`} />;
      })}
    </>,
  );
};

// Kartu berita dibuat dari teks (bukan tiruan halaman media), lalu angka yang menghitung naik.
export const Berita = ({ frame }: { frame: number }) => {
  const t = frame / 30;
  const masuk = interpolate(t, [0.15, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const angka = interpolate(t, [3.6, 5.0], [0, 648], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tampil = interpolate(t, [3.4, 3.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const font = "LoraLocal, serif";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: 300, width: 940, boxSizing: "border-box", padding: "44px 48px", background: "#FFF8EA", borderRadius: 26, borderTop: "14px solid #C9573B", boxShadow: "0 24px 50px rgba(0,0,0,0.45)", opacity: masuk, transform: `translateY(${(1 - masuk) * 60}px)` }}>
        <div style={{ fontFamily: font, fontWeight: 800, fontSize: 40, color: "#C9573B" }}>Floresa · 21 Desember 2026</div>
        <div style={{ fontFamily: font, fontWeight: 800, fontSize: 58, lineHeight: 1.22, color: "#1C1A18", marginTop: 18 }}>BNPB Targetkan Huntara Rampung Desember, Korban Gempa di Pantura Flores Masih Bertahan di Tenda Terpal</div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 1010, width: 940, textAlign: "center", opacity: tampil, transform: `scale(${0.85 + 0.15 * tampil})`, fontFamily: font, color: "#FFF8EA" }}>
        <div style={{ fontWeight: 800, fontSize: 210, lineHeight: 1, color: "#FFD600" }}>{Math.round(angka)}</div>
        <div style={{ fontWeight: 800, fontSize: 70, marginTop: 6 }}>dari 2.648 huntara selesai</div>
        <div style={{ fontWeight: 600, fontSize: 40, marginTop: 22, opacity: 0.88 }}>BNPB, per 15 Desember 2026, Manggarai Timur</div>
      </div>
    </AbsoluteFill>
  );
};
