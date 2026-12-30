// Tambahan untuk video "Jangkauan Kasih": teks Komik Songke dan gelembung notifikasi, lingkaran jangkauan
// yang melompati rumah sebelah, jendela menyala, ikon penjelas, dan transisi. Aktif lewat nama "s-...".
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#2B1D18";
const KERTAS = "#FFF8EA";
const EMAS = "#FFD045";
const MERAH = "#E0452F";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));

export const cssJendela = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("s-")) return "";
  const [nama, ...p] = mode.split(":");
  const d = t - Number(p[0] ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  const muncul = lenting(d / 0.45);
  const ada = `opacity:${d >= 0 ? 1 : 0};`;
  const satuSatu = (id: string, i: number, jeda: number, geser = 14) => {
    const q = lenting((d - (i - 1) * jeda) / 0.4);
    s("#" + id + i, `${fb}opacity:${q > 0 ? 1 : 0};transform:translateY(${(Math.sin(t * 3 + i * 1.7) * geser).toFixed(0)}px) scale(${q.toFixed(3)});`);
  };
  if (nama === "s-lingkaran") {
    root("none", ada);
    for (let i = 1; i <= 4; i++) {
      const q = lenting((d - (4 - i) * 0.3) / 0.5);
      s("#c" + i, `transform-box:view-box;transform-origin:500px 500px;opacity:${q > 0 ? 1 : 0};transform:scale(${(q * (1 + 0.025 * Math.sin(t * 4 - i))).toFixed(3)}) rotate(${(t * 6 * (i % 2 ? 1 : -1)).toFixed(0)}deg);`);
    }
    s("#titik", `opacity:${jepit((d - 1.1) / 0.3).toFixed(2)};`);
  }
  if (nama === "s-grafik") {
    root(`scale(${muncul.toFixed(3)}) rotate(${(Math.sin(t * 2) * 2).toFixed(1)}deg)`, ada);
    for (let i = 1; i <= 4; i++) {
      const q = halus(jepit((d - 0.3 - i * 0.25) / 0.4));
      s("#batang" + i, `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(q * (1 + 0.12 * Math.sin(t * 5 + i * 2))).toFixed(3)});`);
    }
    s("#panah", `${fb}opacity:${jepit((d - 1.4) / 0.2).toFixed(2)};transform:translate(${(Math.sin(t * 6) * 8).toFixed(0)}px,${(-Math.abs(Math.sin(t * 6)) * 14).toFixed(0)}px);`);
  }
  if (nama === "s-gelembung") {
    root("none", ada);
    for (let i = 1; i <= 4; i++) satuSatu("g", i, 0.45);
  }
  if (nama === "s-reaksi") {
    root("none", ada);
    for (let i = 1; i <= 8; i++) {
      const q = lenting((d - i * 0.09) / 0.4);
      s("#r" + i, `${fb}opacity:${q > 0 ? 1 : 0};transform:translate(${(Math.sin(t * 2.6 + i) * 18).toFixed(0)}px,${(Math.cos(t * 3.1 + i * 2) * 22 - d * 14).toFixed(0)}px) scale(${q.toFixed(3)}) rotate(${(Math.sin(t * 4 + i) * 12).toFixed(0)}deg);`);
    }
  }
  if (nama === "s-tanya") {
    root(`scale(${halus(jepit(d / 0.9)).toFixed(3)})`, ada);
    s("#sinar", `transform-box:view-box;transform-origin:500px 500px;transform:rotate(${(t * 22).toFixed(0)}deg);`);
    s("#tanya", `${fb}transform:translateY(${(Math.sin(t * 2.4) * 18).toFixed(0)}px);`);
  }
  if (nama === "s-ikon") {
    // piring, gelas, termometer: muncul memantul, isinya bergerak
    root(`scale(${muncul.toFixed(3)}) rotate(${((1 - halus(jepit(d / 0.7))) * -120).toFixed(0)}deg)`, ada);
    [1, 2, 3].forEach((i) => {
      const u = (t * 0.8 + i * 0.33) % 1;
      s("#uap" + i, `opacity:${Math.sin(u * Math.PI).toFixed(2)};transform:translateY(${(-u * 55).toFixed(0)}px);`);
      s("#tetes" + i, `opacity:${(1 - u * u).toFixed(2)};transform:translateY(${(u * 90).toFixed(0)}px);`);
    });
    s("#raksa", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(0.35 + 0.65 * halus(jepit((d - 0.4) / 1.4))).toFixed(3)});`);
    s("#hati", `${fb}transform:scale(${(1 + 0.18 * Math.pow(Math.abs(Math.sin(t * 4)), 6)).toFixed(3)});`);
  }
  return r.join("");
};

type KataT = { t: string; startMs: number; endMs: number };
type PotongT = { startMs: number; endMs: number; kata: KataT[] };
const bersih = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "");
const PENTING = /^(algoritma|bestie|tuhan|lapar|haus|sakit|sebelah|jangkauan|kasih)$/;
const tebal: React.CSSProperties = { fontFamily: HURUF, fontWeight: 800, color: KERTAS, WebkitTextStroke: `14px ${GARIS}`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(43,29,24,0.55)" };
const WARNA_PIL: Record<string, string> = { algoritma: "#2B57C7", bestie: "#D6306E", tuhan: "#2B57C7", jangkauan: "#B7790B", sebelah: "#C0311F" };

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const svgPenuh = (anak: React.ReactNode) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>
  </AbsoluteFill>
);

const Kata = ({ kini, ms, gelembung }: { kini: PotongT; ms: number; gelembung: boolean }) => {
  const raksasa = kini.kata.some((w) => bersih(w.t) === "bestie");
  // "algoritma Tuhan?" muncul pelan
  const pelan = kini.kata.some((w) => bersih(w.t) === "tuhan") && kini.kata.some((w) => bersih(w.t) === "algoritma");
  const pop = gelembung ? lenting((ms - kini.startMs + 90) / 300) : 1;
  // di gelembung, kata yang belum diucapkan tidak memakan tempat: gelembung tumbuh bersama suara
  const tampil = gelembung ? kini.kata.filter((w, i) => i === 0 || w.startMs <= ms + 90) : kini.kata;
  const isi = tampil.map((w, i) => {
    const b = bersih(w.t);
    const lama = pelan ? 800 : 280;
    const q0 = i === 0 && w.startMs < 200 ? 1 : jepit((ms - w.startMs + 90) / lama);
    const q = pelan ? halus(q0) : Math.min(1.05, lenting(q0));
    const kuat = PENTING.test(b);
    const garis = halus(jepit((ms - w.startMs - 80) / 320));
    const loncat = b === "bestie" ? -Math.abs(Math.sin(Math.max(0, ms - w.startMs) / 130)) * (gelembung ? 22 : 70) * Math.exp(-Math.max(0, ms - w.startMs) / 700) : 0;
    const besar = b === "bestie" ? 1.9 : /^(lapar|haus|sakit)$/.test(b) ? 1.6 : kuat ? 1.2 : 1;
    const lebar = /^(jangkauan|kasih)$/.test(b) ? halus(jepit((ms - w.startMs) / 1200)) * 5 : 0;
    const gaya: React.CSSProperties = gelembung
      ? { color: kuat ? "#fff" : GARIS, background: kuat ? (WARNA_PIL[b] ?? "#B7790B") : "transparent", borderRadius: 22, padding: kuat ? "0 16px 6px" : "0 2px" }
      : { ...tebal, color: kuat ? EMAS : KERTAS };
    return (
      <span key={w.startMs}>
      {b === "bestie" ? <span style={{ display: "block", height: gelembung ? 22 : 34 }} /> : null}
      <span style={{ ...gaya, position: "relative", display: "inline-block", verticalAlign: "baseline", margin: kuat ? `4px ${0.12 + (besar - 1) * 0.12}em` : "0 0.17em", fontSize: `${besar}em`, letterSpacing: lebar, transform: `translateY(${(1 - q) * (pelan ? 14 : 40) + loncat}px) scale(${pelan ? 1 : q})${b === "bestie" ? " rotate(-6deg)" : ""}`, opacity: pelan ? q : q > 0 ? 1 : 0 }}>
        {w.t}
        {kuat && !gelembung ? (
          <svg viewBox="0 0 100 14" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -14, width: "100%", height: 24, overflow: "visible" }}>
            <path d="M2 8 C 22 2, 40 13, 58 7 S 88 3, 98 8" fill="none" stroke={MERAH} strokeWidth="11" strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - garis} opacity={garis > 0 ? 1 : 0} />
          </svg>
        ) : null}
      </span>
      </span>
    );
  });
  if (gelembung)
    return penuh(
      <div style={{ position: "absolute", left: 65, width: 950, top: 280, textAlign: "center" }}>
        <div style={{ display: "inline-block", maxWidth: 900, background: KERTAS, border: `8px solid ${GARIS}`, borderRadius: 54, padding: "18px 34px 28px", fontFamily: HURUF, fontWeight: 800, fontSize: raksasa ? 58 : 66, lineHeight: 1.3, boxShadow: "0 16px 36px rgba(0,0,0,0.4)", transform: `scale(${pop}) rotate(${(kini.startMs % 3) - 1}deg)`, transformOrigin: "20% 100%" }}>{isi}</div>
      </div>,
    );
  return penuh(<div style={{ position: "absolute", left: 65, width: 950, top: 280, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: 78, lineHeight: 1.28 }}>{isi}</div>);
};

export const HiasanJendela = ({ jenis, frame, ms, potong }: { jenis: string; frame: number; ms: number; potong: PotongT[] }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  if (nama === "s-kata") {
    // "akhir": seluruh kalimat penutup menumpuk dan bertahan di layar
    const semua = potong.flatMap((x) => x.kata);
    const kini = p[0] === "akhir" && semua.length ? { startMs: semua[0].startMs, endMs: semua[semua.length - 1].endMs, kata: semua } : [...potong].reverse().find((x) => x.kata[0] && x.kata[0].startMs <= ms + 90);
    return kini ? <Kata kini={kini} ms={ms} gelembung={p[0] === "gelembung"} /> : null;
  }
  const a = Number(p[0] ?? 0);
  const d = t - a;
  if (d < 0) return null;
  if (nama === "s-jangkauan") {
    // s-jangkauan:saat:x:y:hx:hy:mode  mode "lompat" = melewati rumah di (hx,hy); "sampai" = mencapainya
    const [x, y, hx, hy] = p.slice(1, 5).map(Number);
    const lompat = p[5] === "lompat";
    const id = "lubang" + Math.round(hx) + Math.round(hy);
    return svgPenuh(
      <g>
        <mask id={id}>
          <rect width={W} height={H} fill="#fff" />
          {lompat ? <circle cx={hx} cy={hy} r="230" fill="#000" /> : null}
        </mask>
        <g mask={`url(#${id})`}>
          {Array.from({ length: 5 }, (_, i) => {
            const u = d * 0.42 - i * 0.2;
            if (u < 0) return null;
            const v = u % 1;
            return <circle key={i} cx={x} cy={y} r={50 + v * 1300} fill="none" stroke={lompat ? "#7FB2FF" : "#FFD77A"} strokeWidth={22 * (1 - v) + 5} opacity={(1 - v) * 0.95} />;
          })}
        </g>
        {lompat && d > 0.8 ? <circle cx={hx} cy={hy} r={230 + Math.sin(t * 5) * 8} fill="none" stroke="#FF8A70" strokeWidth="12" strokeDasharray="34 24" strokeDashoffset={-t * 40} opacity={jepit((d - 0.8) / 0.4)} /> : null}
      </g>,
    );
  }
  if (nama === "s-jendela") {
    // s-jendela:saat:x:y:ukuran  cahaya hangat jendela menyala
    const [x, y, u, kuat] = [Number(p[1]), Number(p[2]), Number(p[3] ?? 420), Number(p[4] ?? 1)];
    const q = halus(jepit(d / 0.9)) * (0.92 + 0.08 * Math.sin(t * 7));
    return (
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
        <div style={{ position: "absolute", left: x - u, top: y - u, width: u * 2, height: u * 2, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,120,0.95) 0%, rgba(255,170,60,0.45) 35%, rgba(255,150,40,0) 70%)", opacity: q * kuat, transform: `scale(${0.4 + 0.6 * q})` }} />
      </AbsoluteFill>
    );
  }
  if (nama === "s-batuk") {
    // tiga garis batuk  s-batuk:saat:x:y
    const [x, y] = [Number(p[1]), Number(p[2])];
    const u = (d % 1.1) / 1.1;
    return svgPenuh(
      <g transform={`translate(${x} ${y})`} stroke={KERTAS} strokeWidth="14" strokeLinecap="round" opacity={u < 0.6 ? 1 - u : 0}>
        {[-34, 0, 34].map((s) => <line key={s} x1={-30 - u * 60} y1={s + s * u} x2={-90 - u * 110} y2={s * 1.7 + s * u} />)}
      </g>,
    );
  }
  if (nama === "s-debu") {
    // butir cahaya keemasan naik  s-debu:saat:jumlah
    const n = Number(p[1] ?? 24);
    return svgPenuh(
      Array.from({ length: n }, (_, i) => {
        const v = (d * (0.08 + acak(i + 3) * 0.1) + acak(i)) % 1;
        return <circle key={i} cx={60 + acak(i + 7) * 960 + Math.sin(t * 1.4 + i) * 30} cy={1750 - v * 1250} r={4 + acak(i + 9) * 8} fill="#FFF0B8" opacity={Math.sin(v * Math.PI) * 0.85 * jepit(d / 0.6)} />;
      }),
    );
  }
  return null;
};

export const PeralihanJendela = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = [9, 11];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  const maju = lf <= 0 ? (lf + T) / T : 1 + lf / B; // 0..2
  if (jenis === "s-lingkar") {
    // cincin jangkauan melebar menutup lalu lewat
    return svgPenuh(
      <g>
        {["#14244F", "#2B57C7", "#7FB2FF", "#FFD77A"].map((w, i) => {
          const u = halus(jepit(maju - i * 0.09));
          const keluar = halus(jepit(maju - 1 - i * 0.09));
          const r = u * 1500;
          const dalam = keluar * 1500;
          return r > dalam ? <circle key={w} cx="540" cy="960" r={(r + dalam) / 2} fill="none" stroke={w} strokeWidth={r - dalam} /> : null;
        })}
      </g>,
    );
  }
  if (jenis === "s-gelembung") {
    // gelembung komentar berjejal menutup layar
    return svgPenuh(
      <g>
        {Array.from({ length: 40 }, (_, i) => {
          const x = (i % 4) * 300 + 60 + acak(i) * 80;
          const y = Math.floor(i / 4) * 215 - 20;
          const s = lenting(jepit(c * 1.5 - acak(i + 5) * 0.5));
          const w = ["#4C7FE0", "#F2B93E", "#D6306E", "#2F8A80"][(i * 7) % 4];
          return s > 0 ? (
            <g key={i} transform={`translate(${x} ${y}) scale(${s * 1.45}) rotate(${(acak(i + 2) - 0.5) * 16})`}>
              <path d="M-130 -80 H130 Q165 -80 165 -45 V45 Q165 80 130 80 H-40 L-105 130 L-90 80 H-130 Q-165 80 -165 45 V-45 Q-165 -80 -130 -80 Z" fill={w} stroke={GARIS} strokeWidth="10" />
              <path d="M-100 -30 H100 M-100 10 H70 M-100 46 H20" stroke={KERTAS} strokeWidth="20" strokeLinecap="round" />
            </g>
          ) : null;
        })}
      </g>,
    );
  }
  // s-air: gelombang air naik lalu surut
  const y = lf <= 0 ? H + 150 - c * (H + 300) : -150 + (1 - c) * -200;
  const bawah = lf <= 0 ? H + 200 : c * (H + 400) - 100;
  return svgPenuh(
    <g>
      <path d={`M-40 ${y} q135 -90 280 0 t280 0 t280 0 t300 0 V${bawah} q-150 90 -290 0 t-280 0 t-280 0 t-290 0 Z`} fill="#3F7FD6" stroke={KERTAS} strokeWidth="16" />
      {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={acak(i) * W} cy={y + 120 + acak(i + 4) * Math.max(0, bawah - y - 200)} r={12 + acak(i + 8) * 34} fill="none" stroke="#BFDcff" strokeWidth="8" />)}
    </g>,
  );
};
