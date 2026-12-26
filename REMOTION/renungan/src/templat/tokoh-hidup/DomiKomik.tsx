// Tambahan untuk video humor "Jangan Kubur di Sini": teks komik, garis kejut, balon ocehan, kendaraan, papan harga, bayangan.
// Hanya aktif lewat nama "j-..." (hiasan, transisi) atau mode "j-..." pada benda; episode lain tidak berubah.
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
// pegas komik: 0 -> lewat sedikit -> 1
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));
// jatuhnya papan gantung: dari atas layar, memantul
const jatuhPapan = (t: number, saat: number) => {
  const q = jepit((t - saat) / 0.28);
  const sisa = Math.max(0, t - saat - 0.28);
  return { y: -1600 * (1 - q * q) - Math.abs(Math.sin(sisa * 16)) * 70 * Math.exp(-sisa * 6), ayun: q < 1 ? 0 : Math.sin(sisa * 12) * 5 * Math.exp(-sisa * 3), tampak: t >= saat };
};

export const cssKomik = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("j-")) return "";
  const [nama, a] = mode.split(":");
  const saat = Number(a ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  if (nama === "j-pop") {
    const q = lenting((t - saat) / 0.35);
    root(`scale(${q.toFixed(3)}) rotate(${(Math.sin(t * 17 + saat * 9) * 4).toFixed(1)}deg)`, `opacity:${t >= saat ? 1 : 0};`);
    s("#coret", `${fb}transform:rotate(${(Math.sin(t * 29) * 5).toFixed(1)}deg) scale(${(1 + 0.06 * Math.sin(t * 23)).toFixed(3)});`);
  }
  if (nama === "j-terbang") {
    root(`translate(${(-900 + 620 * Math.min(t, 3)).toFixed(0)}px,${(Math.sin(t * 5) * 22).toFixed(0)}px) rotate(${(Math.sin(t * 5 + 1) * 3).toFixed(1)}deg)`);
    s("#awan", `transform:translateX(${(-t * 160).toFixed(0)}px);`);
  }
  if (nama === "j-bus") {
    root(`translate(${(-500 + 620 * halus(jepit(t / 1.7))).toFixed(0)}px,${(-Math.abs(Math.sin(t * 13)) * 26).toFixed(0)}px) rotate(${(Math.sin(t * 13) * 1.6).toFixed(1)}deg)`);
    for (const x of ["#roda1", "#roda2"]) s(x, `${fb}transform:rotate(${(t * 620).toFixed(0)}deg);`);
    s("#asap", `${fb}transform:scale(${(1 + 0.25 * Math.sin(t * 11)).toFixed(3)});opacity:${(0.6 + 0.4 * Math.sin(t * 9)).toFixed(2)};`);
  }
  if (nama === "j-kalender") {
    // lembar-lembar tersobek cepat, lalu berhenti mendadak dengan lingkaran
    const sobek = t < saat ? (t * 5) % 1 : 0;
    s("#lembar", `${fb}transform-origin:50% 0%;transform:rotate(${(sobek * 26).toFixed(1)}deg) translateY(${(sobek * sobek * 240).toFixed(0)}px);opacity:${(1 - sobek * sobek).toFixed(2)};`);
    s("#lingkar", `${fb}opacity:${t >= saat ? 1 : 0};transform:scale(${(t >= saat ? lenting((t - saat) / 0.4) : 0).toFixed(3)});`);
  }
  if (nama === "j-papan") {
    const p = jatuhPapan(t, saat);
    root(`translateY(${p.y.toFixed(0)}px) rotate(${p.ayun.toFixed(1)}deg)`, `opacity:${p.tampak ? 1 : 0};`);
  }
  if (nama === "j-uang") {
    [1, 2, 3, 4].forEach((i) => {
      const q = jepit((t - saat - i * 0.22) / 2.4);
      s("#uang" + i, `${fb}transform:translate(${(Math.sin(q * 6 + i * 2) * 110 * q).toFixed(0)}px,${(-900 * q * q).toFixed(0)}px) rotate(${(Math.sin(t * 9 + i) * 18).toFixed(1)}deg) scaleX(${(0.75 + 0.25 * Math.abs(Math.sin(t * 14 + i))).toFixed(3)});`);
    });
    root(`scale(${lenting(t / 0.4).toFixed(3)})`);
  }
  if (nama === "j-bayang") {
    const q = lenting((t - saat) / 0.22);
    root(`scale(${(0.6 + 0.4 * q).toFixed(3)})`, `opacity:${t >= saat ? 1 : 0};filter:brightness(0.12);`);
    s("#tutup", `${fb}transform-origin:0% 100%;transform:rotate(${(20 * (1 - q)).toFixed(1)}deg);`);
    const tusuk = t > saat && t < saat + 0.7 ? Math.sin((t - saat) * 26) * 16 : 0;
    s("#telunjuk", `${fb}transform:translate(${tusuk.toFixed(0)}px,0) scale(${(1 + 0.25 * Math.max(0, 1 - (t - saat) / 0.6)).toFixed(3)});`);
  }
  if (nama === "j-jangkrik") {
    const q = lenting((t - saat) / 0.3);
    root(`scale(${q.toFixed(3)})`, `opacity:${t >= saat ? 1 : 0};`);
    const derik = (t * 2.2) % 1 < 0.5 ? Math.sin(t * 70) * 7 : 0;
    s("#sayap", `${fb}transform:rotate(${derik.toFixed(1)}deg);`);
    s("#antena", `${fb}transform-origin:50% 100%;transform:rotate(${(Math.sin(t * 4) * 8).toFixed(1)}deg);`);
  }
  return r.join("");
};

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const svg = (anak: React.ReactNode) => penuh(<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>);

// teks komik: kata meloncat satu per satu, garis luar hitam tebal, kata terakhir kuning
const TeksKomik = ({ teks, t, y, size, miring, dy = 0 }: { teks: string; t: number; y: number; size: number; miring: number; dy?: number }) => {
  const total = teks.split(/[ |]/).length;
  let n = 0;
  return (
    <div style={{ position: "absolute", left: 40, width: 1000, top: y + dy, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: size, lineHeight: 1.12, transform: `rotate(${miring}deg)` }}>
      {teks.split("|").map((b, i) => (
        <div key={i}>
          {b.split(" ").map((w, j) => {
            const urut = n++;
            const q = lenting((t - urut * 0.11) / 0.3);
            return (
              <span key={j} style={{ display: "inline-block", margin: "0 0.14em", opacity: q > 0 ? 1 : 0, transform: `scale(${q}) rotate(${(acak(urut) - 0.5) * 7}deg)`, color: urut === total - 1 ? "#FFD400" : "#FFFFFF", WebkitTextStroke: `${Math.round(size * 0.14)}px #17100C`, paintOrder: "stroke fill", filter: "drop-shadow(0 10px 0 rgba(23,16,12,0.45))" }}>
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const HiasanKomik = ({ jenis, frame }: { jenis: string; frame: number }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  if (nama === "j-teks") {
    // j-teks:mulai:akhir:y:ukuran:miring:TEKS
    const [a, b, y, size, miring] = p.slice(0, 5).map(Number);
    if (t < a || t > b) return null;
    return penuh(<TeksKomik teks={p.slice(5).join(":")} t={t - a} y={y} size={size} miring={miring} />);
  }
  if (nama === "j-tulis") {
    // j-tulis:saatPapan:y:ukuran:TEKS  tulisan hitam yang ikut jatuh bersama papan
    const [saat, y, size] = p.slice(0, 3).map(Number);
    const pp = jatuhPapan(t, saat);
    if (!pp.tampak) return null;
    return penuh(
      <div style={{ position: "absolute", left: 90, width: 900, top: y + pp.y, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: size, lineHeight: 1.08, color: "#2B1608", transform: `rotate(${pp.ayun}deg)` }}>
        {p.slice(3).join(":").split("|").map((b, i) => <div key={i} style={{ fontSize: i ? size : size * 0.6 }}>{b}</div>)}
      </div>,
    );
  }
  if (nama === "j-angka") {
    // j-angka:saat:y  "HARI KE-3" di lembar kalender
    const [saat, y] = p.map(Number);
    const q = lenting((t - saat) / 0.35);
    if (q <= 0) return null;
    return penuh(
      <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", fontFamily: HURUF, fontWeight: 800, color: "#B3201A", transform: `scale(${q})` }}>
        <div style={{ fontSize: 84 }}>HARI KE</div>
        <div style={{ fontSize: 300, lineHeight: 1 }}>3</div>
      </div>,
    );
  }
  if (nama === "j-garis") {
    // garis kejut memancar dari titik (x,y) mulai detik a
    const [a, x, y] = p.map(Number);
    if (t < a) return null;
    const denyut = Math.floor(t * 12);
    return svg(
      Array.from({ length: 26 }, (_, i) => {
        const s = (i / 26) * Math.PI * 2 + acak(i + denyut) * 0.12;
        const r0 = 640 + acak(i * 3 + denyut) * 200;
        return <polygon key={i} points={`${x + Math.cos(s) * r0},${y + Math.sin(s) * r0} ${x + Math.cos(s - 0.03) * 1700},${y + Math.sin(s - 0.03) * 1700} ${x + Math.cos(s + 0.03) * 1700},${y + Math.sin(s + 0.03) * 1700}`} fill="#17100C" opacity="0.55" />;
      }),
    );
  }
  if (nama === "j-ledak") {
    // bintang ledakan di belakang kata, j-ledak:a:b:x:y:r
    const [a, b, x, y, r] = p.map(Number);
    if (t < a || t > b) return null;
    const q = lenting((t - a) / 0.25);
    const titik = Array.from({ length: 28 }, (_, i) => {
      const s = (i / 28) * Math.PI * 2 + Math.sin(t * 3) * 0.05;
      const rr = (i % 2 ? r * 0.72 : r * (0.95 + acak(i) * 0.2)) * q;
      return `${x + Math.cos(s) * rr * 1.25},${y + Math.sin(s) * rr * 0.72}`;
    }).join(" ");
    return svg(<polygon points={titik} fill="#E8261C" stroke="#17100C" strokeWidth="14" strokeLinejoin="round" />);
  }
  if (nama === "j-kilat") {
    const q = (t - Number(p[0] ?? 0)) / 0.3;
    if (q < 0 || q >= 1) return null;
    return <AbsoluteFill style={{ background: "#FFFDF0", opacity: 1 - q, pointerEvents: "none" }} />;
  }
  if (nama === "j-sempit") {
    // bingkai gelap menyempit pelan (menahan napas), j-sempit:awal:akhir
    const [a, b] = p.map(Number);
    const q = jepit((t - a) / Math.max(0.1, b - a));
    return <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse ${78 - 30 * q}% ${62 - 24 * q}% at 50% 58%, rgba(8,6,20,0) 55%, rgba(8,6,20,0.94) 100%)` }} />;
  }
  if (nama === "j-keringat") {
    // tetes keringat jatuh sekali-sekali di (x,y) sejak detik a
    const [a, x, y] = p.map(Number);
    const q = ((t - a) % 1.3) / 1.0;
    if (t < a || q > 1) return null;
    return svg(<path d="M0 -40 C 22 -6 28 8 28 20 A28 28 0 0 1 -28 20 C -28 8 -22 -6 0 -40 Z" fill="#8FD8FF" stroke="#17100C" strokeWidth="7" transform={`translate(${x} ${y + 240 * q * q}) scale(${1.4 - 0.3 * q})`} opacity={1 - q * q * q} />);
  }
  return null;
};

const DUR: Record<string, [number, number]> = { "j-panel": [7, 9], "j-pudar": [8, 12] };

export const PeralihanKomik = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = DUR[jenis] ?? [7, 9];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  if (jenis === "j-pudar") return <AbsoluteFill style={{ pointerEvents: "none", background: "#FFF6DC", opacity: c }} />;
  // j-panel: tiga pita panel komik menyapu miring
  return svg(
    ["#FFD400", "#E8261C", "#1F6FB5"].map((w, i) => {
      const x = lf <= 0 ? -1500 + 1500 * c : 1500 * (1 - c);
      return <polygon key={w} points={`${-60},${i * 640 - 40} ${W + 200},${i * 640 - 40} ${W + 60},${(i + 1) * 640} ${-200},${(i + 1) * 640}`} fill={w} stroke="#17100C" strokeWidth="16" transform={`translate(${i % 2 ? -x : x} 0)`} />;
    }),
  );
};
