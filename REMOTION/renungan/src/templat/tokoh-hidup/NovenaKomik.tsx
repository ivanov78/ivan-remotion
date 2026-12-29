// Tambahan untuk video humor "Novena Jodoh": kartu absen novena, daftar syarat, pencarian jodoh, khayalan siluet,
// novena baru, lilin, cicak, gulungan. Hanya aktif lewat nama "n-...". Teks dijaga di antara y 250 dan 1520.
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const HURUF = "LoraLocal, serif";
const GARIS = "#17100C";
const KERTAS = "#FFFDF5";
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 1.9) * 43758.5453;
  return x - Math.floor(x);
};
const lenting = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 7.5) * (1 - q) * (1 - q));

export const cssNovena = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("n-")) return "";
  const [nama, a, b] = mode.split(":");
  const saat = Number(a ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  const api = () => s("#api", `transform-box:view-box;transform-origin:500px 330px;transform:scale(${(1 + 0.08 * Math.sin(t * 17)).toFixed(3)},${(1 + 0.16 * Math.sin(t * 23)).toFixed(3)}) rotate(${(Math.sin(t * 9) * 5).toFixed(1)}deg);`);
  if (nama === "n-lilin") {
    root(`scale(${lenting(t / 0.4).toFixed(3)})`);
    api();
    s("#asap", "opacity:0;");
  }
  if (nama === "n-habis") {
    // n-habis:lama  lilin memendek dari hari ke hari
    const q = jepit(t / saat);
    s("#batang", `${fb}transform-origin:50% 100%;transform:scaleY(${(1 - 0.45 * q).toFixed(3)});`);
    s("#api", `transform:translateY(${(230 * q).toFixed(0)}px) scale(1);opacity:${(t * 7) % 1 < 0.9 ? 1 : 0.6};`);
    s("#asap", "opacity:0;");
  }
  if (nama === "n-padam") {
    const d = t - saat;
    if (d < 0) api();
    else s("#api", "opacity:0;");
    s("#asap", `${fb}opacity:${d < 0 ? 0 : jepit(d / 0.2) * Math.max(0.25, 1 - d / 3)};transform:translate(${(Math.sin(t * 3) * 14).toFixed(0)}px,${(-Math.max(0, d) * 60).toFixed(0)}px) scale(${(1 + Math.max(0, d) * 0.25).toFixed(3)});`);
  }
  if (nama === "n-cahaya") {
    const q = halus(jepit((t - saat) / 0.35));
    root("none", `opacity:${q.toFixed(2)};`);
    s("#sinar", `transform-box:view-box;transform-origin:500px 0px;transform:scaleX(${(q * (1 + 0.07 * Math.sin(t * 4))).toFixed(3)});`);
    [1, 2, 3].forEach((i) => s("#k" + i, `${fb}transform:scale(${(0.6 + 0.6 * Math.abs(Math.sin(t * 4 + i * 2))).toFixed(3)});`));
  }
  if (nama === "n-cicak") {
    // n-cicak:geserX:saatKaget  cicak penonton: merayap, ekor bergoyang, lalu terlonjak
    const kaget = b === undefined ? -1 : Number(b);
    const d = t - kaget;
    const lompat = kaget >= 0 && d > 0 ? -Math.abs(Math.sin(Math.min(d, 0.5) * 6.3)) * 90 : 0;
    root(`translate(${(Number(a ?? 0) * halus(jepit(t / 1.4))).toFixed(0)}px,${lompat.toFixed(0)}px) rotate(${(Math.sin(t * 2.3) * 4).toFixed(1)}deg)`);
    s("#ekor", `${fb}transform-origin:50% 0%;transform:rotate(${(Math.sin(t * 7) * 16).toFixed(1)}deg);`);
    s("#mata", `${fb}transform:scale(${kaget >= 0 && d > 0 && d < 1 ? 1.45 : t % 2.2 < 0.12 ? 0.3 : 1});`);
  }
  if (nama === "n-gulung") {
    // n-gulung:saat  kertas syarat menggelinding turun
    const q = halus(jepit((t - saat) / 1.6));
    root("none", `opacity:${t >= saat ? 1 : 0};`);
    s("#kertas", `transform-box:view-box;transform-origin:500px 100px;transform:scaleY(${(0.06 + 0.94 * q).toFixed(3)});`);
    s("#gulung", `transform:translateY(${(-(1 - q) * 690).toFixed(0)}px);`);
  }
  if (nama === "n-hati") {
    [1, 2, 3].forEach((i) => {
      const q = ((t * 0.55 + i * 0.33) % 1);
      s("#hati" + i, `${fb}opacity:${(Math.min(1, q * 4) * (1 - q * q)).toFixed(2)};transform:translate(${(Math.sin(t * 3 + i) * 34).toFixed(0)}px,${(120 - 330 * q).toFixed(0)}px) scale(${(0.7 + 0.4 * q).toFixed(3)});`);
    });
  }
  if (nama === "n-retak") {
    const q = halus(jepit((t - saat) / 0.45));
    root(`scale(${lenting(t / 0.3).toFixed(3)}) translateX(${(t < saat ? Math.sin(t * 50) * 8 : 0).toFixed(0)}px)`);
    s("#kiri", `${fb}transform-origin:100% 100%;transform:translate(${(-70 * q).toFixed(0)}px,${(120 * q * q).toFixed(0)}px) rotate(${(-28 * q).toFixed(1)}deg);`);
    s("#kanan", `${fb}transform-origin:0% 100%;transform:translate(${(70 * q).toFixed(0)}px,${(120 * q * q).toFixed(0)}px) rotate(${(28 * q).toFixed(1)}deg);`);
  }
  if (nama === "n-kalender") {
    root(`scale(${lenting(t / 0.35).toFixed(3)})`);
    [1, 2, 3].forEach((i) => {
      const q = (t * 2.4 + i * 0.33) % 1;
      s("#lembar" + i, `${fb}transform:translate(${((i - 2) * 260 * q).toFixed(0)}px,${(-330 * q + 420 * q * q).toFixed(0)}px) rotate(${(q * 260 * (i - 2 || 1)).toFixed(0)}deg);opacity:${(1 - q * q).toFixed(2)};`);
    });
  }
  if (nama === "n-jangkrik") {
    const q = lenting((t - saat) / 0.3);
    root(`scale(${q.toFixed(3)})`, `opacity:${t >= saat ? 1 : 0};`);
    s("#sayap", `${fb}transform:rotate(${((t * 2.6) % 1 < 0.5 ? Math.sin(t * 70) * 8 : 0).toFixed(1)}deg);`);
    s("#antena", `${fb}transform-origin:50% 100%;transform:rotate(${(Math.sin(t * 4) * 9).toFixed(1)}deg);`);
  }
  return r.join("");
};

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const huruf: React.CSSProperties = { fontFamily: HURUF, fontWeight: 800, textAlign: "center", color: GARIS };
const kartu = (top: number, q: number, anak: React.ReactNode, miring = 0, lebar = 840) => (
  <div style={{ ...huruf, position: "absolute", left: (W - lebar) / 2, width: lebar, top, transform: `scale(${q}) rotate(${miring}deg)`, opacity: q > 0 ? 1 : 0, background: KERTAS, border: `11px solid ${GARIS}`, borderRadius: 36, overflow: "hidden", boxShadow: "0 18px 0 rgba(23,16,12,0.35)" }}>{anak}</div>
);
const kepala = (teks: string, warna: string, size = 48) => <div style={{ background: warna, color: KERTAS, fontSize: size, padding: "10px 0 14px" }}>{teks}</div>;

export const HiasanNovena = ({ jenis, frame }: { jenis: string; frame: number }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  const a = Number(p[0] ?? 0);
  const d = t - a;
  if (nama === "n-absen") {
    // n-absen:saat  sembilan kotak tercentang satu per satu
    if (d < 0) return null;
    const hari = Math.min(9, Math.floor(d / 0.14) + 1);
    return penuh(
      kartu(260, lenting(d / 0.3), <>
        {kepala("ABSEN NOVENA", "#1F6FB5")}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, padding: "20px 30px 10px" }}>
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} style={{ width: 130, height: 92, borderRadius: 18, border: `7px solid ${GARIS}`, background: i < hari ? "#FFD400" : "#E8E2D5", fontSize: 58, lineHeight: "88px" }}>{i < hari ? "✓" : i + 1}</div>
          ))}
        </div>
        <div style={{ fontSize: 56, paddingBottom: 18 }}>HARI KE-{hari}</div>
      </>, -1.5, 560),
    );
  }
  if (nama === "n-syarat") {
    // n-syarat:t1:t2:t3:t4:t5  syarat menempel satu per satu, lalu "dan 47 syarat lain"
    const ts = p.map(Number);
    const isi = ["SETIA", "MAPAN", "TAMPAN", "RAJIN KE GEREJA"];
    const warna = ["#C8481C", "#1F6FB5", "#B0307A", "#7A3A8C"];
    return penuh(
      <>
        {isi.map((x, i) => {
          const q = lenting((t - ts[i]) / 0.3);
          return (
            <div key={x} style={{ ...huruf, position: "absolute", left: i === 3 ? 140 : 45 + i * 335, width: i === 3 ? 800 : 310, top: i === 3 ? 400 : 270, transform: `scale(${q}) rotate(${(i % 2 ? 1 : -1) * 2.5}deg)`, opacity: q > 0 ? 1 : 0, background: warna[i], color: KERTAS, border: `9px solid ${GARIS}`, borderRadius: 26, fontSize: i === 3 ? 58 : 48, lineHeight: "100px", whiteSpace: "nowrap", boxShadow: "0 12px 0 rgba(23,16,12,0.35)" }}>✓ {x}</div>
          );
        })}
        {t >= ts[4] ? (
          <div style={{ ...huruf, position: "absolute", left: 100, width: 880, top: 1390, transform: `scale(${lenting((t - ts[4]) / 0.3)}) rotate(-3deg)`, background: KERTAS, border: `10px solid #C8140C`, borderRadius: 28, color: "#C8140C", fontSize: 64, lineHeight: "112px", whiteSpace: "nowrap" }}>...DAN 47 SYARAT LAIN</div>
        ) : null}
      </>,
    );
  }
  if (nama === "n-cari") {
    // n-cari:saat  pencarian jodoh surgawi, berhenti di 1 hasil
    const jadi = t >= a;
    const isi = 100 * halus(jepit(t / Math.max(0.3, a)));
    return penuh(
      kartu(270, lenting(t / 0.3) * (jadi ? 1 + 0.14 * Math.exp(-d * 6) : 1), <>
        {kepala("PENCARIAN JODOH SURGAWI", "#7A3A8C", 46)}
        {jadi ? (
          <>
            <div style={{ fontSize: 50, paddingTop: 12 }}>DITEMUKAN:</div>
            <div style={{ fontSize: 150, lineHeight: 1.2, color: "#C8140C", paddingBottom: 12 }}>1 HASIL</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 50, padding: "24px 0 16px" }}>mencari{".".repeat(1 + (Math.floor(t * 6) % 3))}</div>
            <div style={{ margin: "0 40px 30px", height: 64, borderRadius: 34, border: `8px solid ${GARIS}`, overflow: "hidden", background: "#E8E2D5" }}>
              <div style={{ width: `${isi}%`, height: "100%", background: "#FFC400" }} />
            </div>
          </>
        )}
      </>),
    );
  }
  if (nama === "n-khayal") {
    // n-khayal:saat:x:y  balon khayalan berisi siluet pria dengan tanda tanya
    if (d < 0) return null;
    const x = Number(p[1]);
    const y = Number(p[2]);
    const q = lenting(d / 0.35);
    return penuh(
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <g transform={`translate(${x} ${y + Math.sin(t * 4) * 12}) scale(${q})`}>
          {[[-150, 30, 130], [0, -80, 170], [150, 30, 130], [0, 80, 160]].map(([cx, cy, rr], i) => (
            <circle key={i} cx={cx} cy={cy} r={rr} fill={KERTAS} stroke={GARIS} strokeWidth="14" />
          ))}
          {[[-150, 30, 122], [0, -80, 162], [150, 30, 122], [0, 80, 152]].map(([cx, cy, rr], i) => (
            <circle key={i} cx={cx} cy={cy} r={rr} fill={KERTAS} />
          ))}
          <path d="M-130 200 C-130 90 -70 60 -34 52 C-90 20 -90 -150 8 -150 C100 -150 92 20 36 52 C74 60 130 90 130 200 Z" fill="#2B2233" />
          <text x="0" y="-30" textAnchor="middle" fontFamily={HURUF} fontWeight="800" fontSize="120" fill="#FFD400">?</text>
          {Array.from({ length: 6 }, (_, i) => {
            const k = Math.abs(Math.sin(t * 5 + i * 1.7));
            return <path key={i} d="M0 -30 L7 -7 L30 0 L7 7 L0 30 L-7 7 L-30 0 L-7 -7 Z" fill="#FFC400" stroke={GARIS} strokeWidth="5" transform={`translate(${(acak(i) - 0.5) * 520} ${(acak(i + 3) - 0.5) * 340}) scale(${k})`} />;
          })}
        </g>
      </svg>,
    );
  }
  if (nama === "n-baru") {
    if (d < 0) return null;
    return penuh(
      kartu(260, lenting(d / 0.35), <>
        {kepala("NOVENA BARU • HARI 1", "#C8140C")}
        <div style={{ fontSize: 46, paddingTop: 14 }}>Ujud doa:</div>
        <div style={{ fontSize: 76, lineHeight: 1.2, padding: "0 30px 22px", opacity: d > 0.6 ? 1 : 0 }}>
          “Yang <span style={{ color: "#C8140C" }}>BELUM</span> jadi pastor, ya.”
        </div>
      </>, -1.5, 860),
    );
  }
  return null;
};
