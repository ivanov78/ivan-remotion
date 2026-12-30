// Tambahan untuk iklan "Dengar Dulu": satu garis suara, teks serentak, label afiliasi, riak barang, dan transisi.
// Aktif lewat nama "u-...". Waktu dalam parameter = detik sejak awal adegan.
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#2B1D18";
const KERTAS = "#FFF8EA";
const EMAS = "#FFD045";
const MERAH = "#E0262F";
const BIRU = "#7FC4FF";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};

export const cssDengar = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("u-")) return "";
  const [nama, p] = mode.split(":");
  const d = t - Number(p ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const muncul = lenting(d / 0.45);
  s("svg", `overflow:visible;opacity:${d >= 0 ? 1 : 0};transform-origin:50% 50%;transform:scale(${nama === "u-halo" ? 1 : muncul.toFixed(3)});`);
  if (nama === "u-rec") {
    s("#tombol", `${fb}transform:scale(${(1 - 0.16 * Math.max(0, 1 - Math.abs(d - 0.12) / 0.14) + 0.04 * Math.sin(t * 6)).toFixed(3)});`);
    s("#cincin", `${fb}transform:scale(${(1 + 0.07 * Math.abs(Math.sin(t * 3))).toFixed(3)});`);
    s("#kilau", `opacity:${(0.6 + 0.4 * Math.sin(t * 4)).toFixed(2)};`);
  }
  if (nama === "u-kejut")
    for (let i = 1; i <= 8; i++) {
      const q = lenting((d - i * 0.02) / 0.3);
      s("#k" + i, `transform-box:view-box;transform-origin:500px 500px;transform:scale(${(q * (1 + 0.09 * Math.sin(t * 17 + i * 2))).toFixed(3)});`);
    }
  if (nama === "u-telinga" || nama === "u-mulut") {
    [1, 2, 3].forEach((i) => {
      const u = (t * 1.3 - i * 0.22 + 2) % 1;
      s("#b" + i, `opacity:${(0.35 + 0.65 * Math.sin(u * Math.PI)).toFixed(2)};`);
      s("#t" + i, `opacity:${(Math.floor(d * 1.2) % 4 >= i ? 1 : 0.15).toFixed(2)};`);
    });
    s("#telinga", `${fb}transform:scale(${(1 + 0.05 * Math.sin(t * 7)).toFixed(3)});`);
  }
  if (nama === "u-panah") {
    s("#panah", `transform:translateY(${(Math.abs(Math.sin(t * 4)) * 46).toFixed(0)}px);`);
    s("#kilau", `opacity:${(0.5 + 0.5 * Math.sin(t * 6)).toFixed(2)};`);
  }
  return r.join("");
};

type KataT = { t: string; startMs: number; endMs: number };
type PotongT = { startMs: number; endMs: number; kata: KataT[] };
const bersih = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");
const EMASKAN = /^(sabar|penting|saya|sendiri|dengar|soundcore|r50i|cepat|mendengar|lambat|caption|romo|ternyata|dulu)$/;
const MERAHKAN = /^(aduh|ribut|siapa)$/;

const lapis = (anak: React.ReactNode) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>
  </AbsoluteFill>
);

// garis suara antara dua titik; amp = tinggi gelombang, frek = jumlah puncak
const alur = (x1: number, y1: number, x2: number, y2: number, amp: number, frek: number, t: number, tajam = false) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [nx, ny] = [-(y2 - y1) / L, (x2 - x1) / L];
  return Array.from({ length: 121 }, (_, i) => {
    const u = i / 120;
    let s = Math.sin(u * frek * Math.PI * 2 - t * 9);
    if (tajam) s = (i % 2 ? 1 : -1) * (0.35 + 0.65 * acak(i + Math.floor(t * 15) * 7));
    const a = amp * Math.sin(u * Math.PI) * s * (tajam ? 1 : 0.65 + 0.35 * Math.sin(u * 13 + t * 4));
    return `${i ? "L" : "M"}${(x1 + (x2 - x1) * u + nx * a).toFixed(0)} ${(y1 + (y2 - y1) * u + ny * a).toFixed(0)}`;
  }).join(" ");
};

const Goresan = ({ d, warna, lebar, q, op = 1 }: { d: string; warna: string; lebar: number; q: number; op?: number }) =>
  q <= 0 ? null : (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={op}>
      <path d={d} pathLength={1} stroke={GARIS} strokeWidth={lebar + 12} strokeDasharray="1 1" strokeDashoffset={1 - q} />
      <path d={d} pathLength={1} stroke={warna} strokeWidth={lebar} strokeDasharray="1 1" strokeDashoffset={1 - q} />
    </g>
  );

const Kata = ({ kini, ms }: { kini: PotongT; ms: number }) => {
  const utama = kini.kata.some((w) => /^(sabar|ribut|siapa|ternyata|sendiri|dulu|soundcore)$/.test(bersih(w.t)));
  const soundcore = kini.kata.some((w) => bersih(w.t) === "soundcore");
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 65, width: 950, top: 285, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: utama ? 92 : 76, lineHeight: 1.25, textTransform: utama && !soundcore ? "uppercase" : "none" }}>
        {kini.kata.map((w) => {
          const b = bersih(w.t);
          const q = w.startMs < 200 ? 1 : jepit((ms - w.startMs + 90) / 280);
          const s = Math.min(1.05, lenting(q));
          const warna = MERAHKAN.test(b) ? "#FF5A4A" : EMASKAN.test(b) ? EMAS : KERTAS;
          const getar = b === "ribut" ? Math.sin(ms / 22) * 8 * Math.exp(-Math.max(0, ms - w.startMs) / 900) : 0;
          return (
            <span key={w.startMs} style={{ display: "inline-block", margin: "0 0.16em", color: warna, WebkitTextStroke: `14px ${GARIS}`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(43,29,24,0.5)", transform: `translate(${getar}px, ${(1 - q) * 36}px) scale(${s})`, opacity: q > 0 ? 1 : 0 }}>
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const HiasanDengar = ({ jenis, frame, ms, potong }: { jenis: string; frame: number; ms: number; potong: PotongT[] }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  if (nama === "u-kata") {
    const kini = [...potong].reverse().find((x) => x.kata[0] && x.kata[0].startMs <= ms + 90);
    return kini ? <Kata kini={kini} ms={ms} /> : null;
  }
  if (nama === "u-afiliasi")
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 65, top: 150, fontFamily: HURUF, fontWeight: 700, fontSize: 34, color: KERTAS, background: "rgba(43,29,24,0.82)", borderRadius: 40, padding: "8px 24px 12px" }}>Konten afiliasi</div>
      </AbsoluteFill>
    );
  const d = t - Number(p[0] ?? 0);
  if (d < 0) return null;
  if (nama === "u-cap") {
    // u-cap:saat:y:teks
    const s = lenting(d / 0.45);
    return (
      <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
        <div style={{ position: "absolute", top: Number(p[1]), fontFamily: HURUF, fontWeight: 800, fontSize: 58, color: GARIS, background: EMAS, border: `8px solid ${GARIS}`, borderRadius: 30, padding: "10px 36px 18px", transform: `scale(${s}) rotate(-2deg)`, boxShadow: "0 12px 26px rgba(0,0,0,0.35)" }}>{p.slice(2).join(":")}</div>
      </AbsoluteFill>
    );
  }
  if (nama === "u-gel") {
    // u-gel:saat:mode:x1:y1:x2:y2
    const mode = p[1];
    const [x1, y1, x2, y2] = p.slice(2, 6).map(Number);
    const q = halus(jepit(d / 0.6));
    if (mode === "tenang") return lapis(<Goresan d={alur(x1, y1, x2, y2, 46, 4, t)} warna={EMAS} lebar={12} q={q} />);
    if (mode === "kecil") return lapis(<Goresan d={alur(x1, y1, x2, y2, 14 + 34 * jepit((d - 1.4) / 0.6), 6, t)} warna={EMAS} lebar={11} q={q} />);
    if (mode === "merah") {
      const goyang = Math.sin(t * 55) * 9 * Math.exp(-d * 1.2);
      return lapis(
        <g transform={`translate(${goyang} ${goyang * 0.6})`}>
          <Goresan d={alur(x1, y1, x2, y2, 95, 9, t, true)} warna={MERAH} lebar={15} q={halus(jepit(d / 0.3))} />
        </g>,
      );
    }
    if (mode === "cari") return lapis(<Goresan d={alur(x1, y1 + Math.sin(t * 3) * 60, x2, y2 - Math.sin(t * 3) * 60, 90, 3.5, t)} warna={MERAH} lebar={13} q={q} />);
    if (mode === "balik") {
      // garis merah berbelok dan menunjuk dada sendiri
      const jalur = `M${x1} ${y1} C ${x1 + 60} ${y1 - 190}, ${x2 + 420} ${y1 + 60}, ${x2 + 330} ${y2 - 100} S ${x2 + 190} ${y2 + 60}, ${x2} ${y2}`;
      const q2 = halus(jepit(d / 1.1));
      return lapis(
        <g>
          <Goresan d={jalur} warna={MERAH} lebar={14} q={q2} />
          {q2 > 0.97 ? <path d={`M${x2 + 70} ${y2 - 40} L${x2} ${y2} L${x2 + 74} ${y2 + 30}`} fill="none" stroke={MERAH} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </g>,
      );
    }
    if (mode === "lemah") return lapis(<Goresan d={alur(x1, y1, x2, y2, 70 * Math.exp(-d * 0.45) + 8, 4, t * 0.6)} warna={d > 2.5 ? EMAS : "#FF8A70"} lebar={11} q={q} />);
    if (mode === "biru")
      return lapis(
        <g>
          <Goresan d={alur(x1, y1, x2, y2, 40, 2.5, t * 0.55)} warna={BIRU} lebar={14} q={halus(jepit(d / 1.2))} />
          <Goresan d={alur(x1, y1 + 36, x2, y2 + 36, 26, 2.5, t * 0.55 + 1)} warna="#BFE2FF" lebar={6} q={halus(jepit((d - 0.3) / 1.2))} op={0.8} />
        </g>,
      );
    if (mode === "belit") {
      // tiga lilitan mengelilingi barang di (x1,y1), jari-jari x2 x y2
      const jalur = Array.from({ length: 181 }, (_, i) => {
        const u = i / 180;
        const s = u * Math.PI * 6;
        const rr = 1.25 - 0.25 * u;
        return `${i ? "L" : "M"}${(x1 + Math.cos(s) * x2 * rr).toFixed(0)} ${(y1 - 190 + u * 380 + Math.sin(s) * y2 * 0.4).toFixed(0)}`;
      }).join(" ");
      return lapis(<Goresan d={jalur} warna={BIRU} lebar={9} q={halus(jepit(d / 1.3))} op={1 - jepit((d - 1.5) / 0.5)} />);
    }
    if (mode === "pintu") return lapis(<Goresan d={`M${x1} ${y2} V${y1} H${x2} V${y2}`} warna={EMAS} lebar={14} q={halus(jepit(d / 0.7))} />);
  }
  if (nama === "u-riak") {
    // u-riak:saat:x:y  riak bundar lembut
    const [x, y] = [Number(p[1]), Number(p[2])];
    return lapis(
      [0, 1, 2].map((i) => {
        const u = d * 0.55 - i * 0.28;
        if (u < 0) return null;
        const v = u % 1;
        return <ellipse key={i} cx={x} cy={y} rx={120 + v * 620} ry={(120 + v * 620) * 0.34} fill="none" stroke="#FFFFFF" strokeWidth={14 * (1 - v) + 3} opacity={(1 - v) * 0.85} />;
      }),
    );
  }
  if (nama === "u-kilau") {
    const [x, y] = [Number(p[1]), Number(p[2])];
    return lapis(
      Array.from({ length: 9 }, (_, i) => {
        const v = (d * (0.5 + acak(i)) + acak(i + 3)) % 1;
        const r = 10 + acak(i + 5) * 18;
        const cx = x + (acak(i + 7) - 0.5) * 780;
        const cy = y + (acak(i + 9) - 0.5) * 780;
        return <path key={i} transform={`translate(${cx} ${cy}) scale(${Math.sin(v * Math.PI)})`} d={`M0 ${-r * 1.6} L${r * 0.35} ${-r * 0.35} L${r * 1.6} 0 L${r * 0.35} ${r * 0.35} L0 ${r * 1.6} L${-r * 0.35} ${r * 0.35} L${-r * 1.6} 0 L${-r * 0.35} ${-r * 0.35}Z`} fill="#FFFFFF" />;
      }),
    );
  }
  return null;
};

export const PeralihanDengar = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = [8, 10];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  const maju = lf <= 0 ? (lf + T) / T : 1 + lf / B; // 0..2
  if (jenis === "u-riak")
    return lapis(
      ["#1F5FA8", "#3F8FE0", "#7FC4FF", "#DDF0FF"].map((w, i) => {
        const r = halus(jepit(maju - i * 0.09)) * 1500;
        const dalam = halus(jepit(maju - 1 - i * 0.09)) * 1500;
        return r > dalam ? <circle key={w} cx="540" cy="1100" r={(r + dalam) / 2} fill="none" stroke={w} strokeWidth={r - dalam} /> : null;
      }),
    );
  // u-sapu (emas), u-merah, u-biru: pita bergelombang tebal menyapu dari kiri ke kanan
  const warna = jenis === "u-merah" ? ["#7A0F18", MERAH, "#FF8A70"] : jenis === "u-biru" ? ["#1F5FA8", "#3F8FE0", BIRU] : ["#7A2F3E", "#C9573B", EMAS];
  const geser = lf <= 0 ? -1700 + c * 1700 : (1 - c) * 1700;
  return lapis(
    <g>
      {warna.map((w, i) => {
        const x = geser + (lf <= 0 ? (2 - i) * 90 * (1 - c) : -i * 90 * (1 - c));
        const tepi = (x0: number, arah: number) => Array.from({ length: 33 }, (_, j) => `${x0 + Math.sin(j * 0.8 + lf * 0.7 + i) * (jenis === "u-merah" && j % 2 ? 90 : 45)} ${arah > 0 ? j * 60 : 1920 - j * 60}`);
        return <polygon key={w} points={[...tepi(x - 200 + i * 40, 1), ...tepi(x + W + 200 - i * 40, -1)].join(" ")} fill={w} />;
      })}
    </g>,
  );
};
