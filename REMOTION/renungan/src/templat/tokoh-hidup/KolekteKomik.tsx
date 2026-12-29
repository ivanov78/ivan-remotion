// Tambahan untuk video humor "Salah Masuk Kolekte": profil dermawan, meter, angka mesin slot, kartu Koster,
// formulir retur, notifikasi surga, kalkulator cicilan, uang bersayap. Hanya aktif lewat nama "q-...".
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

export const cssKolekte = (n: string, k: string, t: number, mode = "") => {
  if (!mode.startsWith("q-")) return "";
  const [nama, a] = mode.split(":");
  const saat = Number(a ?? 0);
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const root = (tr: string, extra = "") => s("svg", `overflow:visible;transform-origin:50% 50%;transform:${tr};${extra}`);
  const kepak = () => {
    const d = Math.sin(t * 14) * 22;
    s("#sayap-kiri", `transform-box:view-box;transform-origin:270px 500px;transform:rotate(${d.toFixed(1)}deg);`);
    s("#sayap-kanan", `transform-box:view-box;transform-origin:730px 500px;transform:rotate(${(-d).toFixed(1)}deg);`);
    s("#halo", `${fb}transform:translateY(${(Math.sin(t * 5) * 18).toFixed(0)}px);`);
  };
  if (nama === "q-jatuh") {
    // bayangan uang jatuh sangat pelan ke celah kotak (identitasnya belum kelihatan), q-jatuh:lama
    const q = jepit(t / saat);
    root(`translate(${(Math.sin(t * 5) * 60 * (1 - q)).toFixed(0)}px,${(-230 + 380 * q).toFixed(0)}px) rotate(${(Math.sin(t * 4) * 20 * (1 - q) + 90 * q).toFixed(1)}deg) scale(${(1 - 0.45 * q).toFixed(3)})`, `filter:brightness(0.25);opacity:${q >= 0.98 ? 0 : 1};`);
    s("#sayap-kiri,.x", "opacity:0;");
    s("#sayap-kanan", "opacity:0;");
    s("#halo", "opacity:0;");
  }
  if (nama === "q-naik") {
    // uang merah naik ke surga: q-naik:saat
    const q = halus(jepit((t - saat) / 1.4));
    root(`translate(${(Math.sin(t * 3) * 40).toFixed(0)}px,${(-430 * q).toFixed(0)}px) rotate(${(Math.sin(t * 4) * 9).toFixed(1)}deg) scale(${(lenting(t / 0.4) * (1 - 0.35 * q)).toFixed(3)})`);
    kepak();
  }
  if (nama === "q-abu") {
    root(`scale(${lenting((t - saat) / 0.35).toFixed(3)}) rotate(${(Math.sin(t * 6) * 9).toFixed(1)}deg)`, `opacity:${t >= saat ? 1 : 0};`);
  }
  if (nama === "q-detak") {
    const d = (t * 2.6) % 1;
    root(`scale(${lenting(t / 0.35).toFixed(3)})`);
    s("#hati", `${fb}transform:scale(${(1 + 0.22 * Math.exp(-d * 8)).toFixed(3)});`);
    s("#garis", `opacity:${d < 0.7 ? 1 : 0.35};`);
  }
  if (nama === "q-jam") {
    // jam merayap: jarum maju sedikit lalu mundur lagi
    root(`scale(${lenting(t / 0.35).toFixed(3)}) rotate(${(Math.sin(t * 2) * 5).toFixed(1)}deg)`);
    const tik = Math.floor(t * 2) % 2 ? 6 : 0;
    s("#jarum-panjang", `transform-box:view-box;transform-origin:500px 500px;transform:rotate(${tik}deg);`);
  }
  if (nama === "q-kaca") {
    root(`translate(${(Math.sin(t * 3.2) * 170).toFixed(0)}px,${(Math.sin(t * 6.4) * 40).toFixed(0)}px) rotate(${(Math.sin(t * 3.2) * 12).toFixed(1)}deg) scale(${lenting(t / 0.35).toFixed(3)})`);
  }
  if (nama === "q-awan") {
    s("#sinar", `${fb}opacity:${(0.7 + 0.3 * Math.sin(t * 4)).toFixed(2)};transform:scale(${(1 + 0.05 * Math.sin(t * 2.5)).toFixed(3)});`);
    [1, 2, 3].forEach((i) => s("#awan" + i, `${fb}transform:translate(${(Math.sin(t * 1.3 + i * 2) * 26).toFixed(0)}px,${(Math.sin(t * 1.7 + i) * 12).toFixed(0)}px);`));
  }
  if (nama === "q-lampu") {
    const q = lenting((t - saat) / 0.35);
    root(`scale(${q.toFixed(3)}) rotate(${(Math.sin(t * 7) * 6).toFixed(1)}deg)`, `opacity:${t >= saat ? 1 : 0};`);
    s("#sinar", `transform-box:view-box;transform-origin:500px 450px;transform:rotate(${(t * 60).toFixed(0)}deg);`);
  }
  if (nama === "q-gembok") {
    const q = lenting((t - saat) / 0.4);
    root(`scale(${q.toFixed(3)}) rotate(${(Math.sin(t * 9) * 5 * Math.exp(-Math.max(0, t - saat))).toFixed(1)}deg)`, `opacity:${t >= saat ? 1 : 0};`);
    s("#gembok", `${fb}transform-origin:50% 0%;transform:rotate(${(Math.sin(t * 7) * 8).toFixed(1)}deg);`);
  }
  return r.join("");
};

const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
const huruf: React.CSSProperties = { fontFamily: HURUF, fontWeight: 800, textAlign: "center", color: GARIS };
const kartu = (top: number, q: number, anak: React.ReactNode, miring = 0, lebar = 840) => (
  <div style={{ ...huruf, position: "absolute", left: (W - lebar) / 2, width: lebar, top, transform: `scale(${q}) rotate(${miring}deg)`, opacity: q > 0 ? 1 : 0, background: KERTAS, border: `11px solid ${GARIS}`, borderRadius: 36, overflow: "hidden", boxShadow: "0 18px 0 rgba(23,16,12,0.35)" }}>{anak}</div>
);
const kepala = (teks: string, warna = GARIS, size = 46) => <div style={{ background: warna, color: KERTAS, fontSize: size, padding: "10px 0 14px" }}>{teks}</div>;
const batang = (isi: number, warna: string) => (
  <div style={{ margin: "0 34px 22px", height: 54, borderRadius: 30, border: `8px solid ${GARIS}`, background: "#D9D2C4", overflow: "hidden" }}>
    <div style={{ width: `${isi}%`, height: "100%", background: warna }} />
  </div>
);

export const HiasanKolekte = ({ jenis, frame }: { jenis: string; frame: number }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  const a = Number(p[0] ?? 0);
  const d = t - a;
  if (nama === "q-profil") {
    if (d < 0) return null;
    return penuh(
      kartu(270, lenting(d / 0.35), <>
        {kepala("PROFIL BAPAK", "#1F6FB5")}
        <div style={{ fontSize: 112, lineHeight: 1.25, color: "#C8481C" }}>DERMAWAN*</div>
        <div style={{ fontSize: 42, paddingBottom: 18, opacity: d > 0.7 ? 1 : 0 }}>*menurut dirinya sendiri</div>
      </>, -2),
    );
  }
  if (nama === "q-meter") {
    // q-meter:saat  meter kedermawanan naik hanya 2 persen
    if (d < 0) return null;
    const isi = 2 * lenting((d - 0.3) / 0.8);
    return penuh(
      kartu(1450, lenting(d / 0.35), <>
        <div style={{ fontSize: 44, padding: "12px 0" }}>METER KEDERMAWANAN</div>
        {batang(Math.max(0, isi), "#E8261C")}
        <div style={{ fontSize: 92, lineHeight: 1, paddingBottom: 22, color: "#C8140C" }}>{Math.round(isi)}%</div>
      </>, 2, 700),
    );
  }
  if (nama === "q-suci") {
    const o = jepit(t / 0.6);
    return penuh(
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {Array.from({ length: 10 }, (_, i) => {
          const x = 90 + acak(i) * 900;
          const y = 620 + acak(i + 4) * 850;
          const k = o * Math.abs(Math.sin(t * 4 + i * 1.7)) * 1.5;
          return <path key={i} d="M0 -34 L8 -8 L34 0 L8 8 L0 34 L-8 8 L-34 0 L-8 -8 Z" fill="#FFF7C2" stroke={GARIS} strokeWidth="4" transform={`translate(${x} ${y}) scale(${k})`} />;
        })}
      </svg>,
    );
  }
  if (nama === "q-slot") {
    // q-slot:saat  angka berputar dari Rp2.000, berhenti di Rp100.000 pada detik saat
    const putar = t > 0.5 && t < a;
    const angka = t <= 0.5 ? "Rp2.000" : putar ? "Rp" + ["7.000", "48.000", "13.000", "91.000", "65.000", "29.000"][Math.floor(t * 18) % 6] : "Rp100.000";
    const jadi = t >= a;
    return penuh(
      kartu(280, lenting(t / 0.3) * (jadi ? 1 + 0.18 * Math.exp(-(t - a) * 6) : 1), <>
        {kepala(jadi ? "YANG MASUK TERNYATA:" : "UANG MASUK:", jadi ? "#C8140C" : GARIS)}
        <div style={{ fontSize: 150, lineHeight: 1.45, color: jadi ? "#C8140C" : GARIS, filter: putar ? "blur(3px)" : "none" }}>{angka}</div>
      </>, jadi ? Math.sin(t * 40) * 1.5 * Math.exp(-(t - a) * 2) : 0, 900),
    );
  }
  if (nama === "q-khusyuk") {
    const isi = 100 - 100 * halus(jepit((t - 0.3) / Math.max(0.2, a)));
    return penuh(
      kartu(280, lenting(t / 0.35), <>
        <div style={{ fontSize: 56, padding: "14px 0" }}>TINGKAT KHUSYUK</div>
        {batang(isi, isi > 40 ? "#1F6FB5" : "#E8261C")}
        <div style={{ fontSize: 110, lineHeight: 1, paddingBottom: 24, color: isi > 40 ? "#1F6FB5" : "#C8140C" }}>{Math.round(isi)}%</div>
      </>),
    );
  }
  if (nama === "q-nama") {
    if (d < 0) return null;
    return penuh(
      kartu(270, lenting(d / 0.3), <>
        {kepala("★  KOSTER  ★", GARIS, 92)}
        <div style={{ fontSize: 46, padding: "12px 0 4px" }}>Penjaga gereja (dan kotaknya)</div>
        <div style={{ fontSize: 58, padding: "4px 0 18px", color: "#C8140C", opacity: d > 0.8 ? 1 : 0 }}>TINGKAT KOMPROMI: 0%</div>
      </>, -1.5, 900),
    );
  }
  if (nama === "q-retur") {
    if (d < 0) return null;
    const baris = [["Salah", "Rp100.000"], ["Niat", "Rp2.000"], ["Alasan", "uang beras!"]];
    return penuh(
      kartu(260, lenting(d / 0.35), <>
        {kepala("FORMULIR RETUR KOLEKTE", "#1F6FB5")}
        <div style={{ padding: "12px 46px 20px" }}>
          {baris.map(([l, v], i) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 48, padding: "7px 0", borderBottom: `5px dashed ${GARIS}`, opacity: d > 0.35 + i * 0.3 ? 1 : 0 }}>
              <span>{l}</span>
              <span style={{ color: "#C8481C" }}>{v}</span>
            </div>
          ))}
        </div>
      </>, 1.5),
    );
  }
  if (nama === "q-notif") {
    // q-notif:saat  notifikasi transaksi surga; tombol BATALKAN ditekan berkali-kali dan tidak mau
    if (d < 0) return null;
    const tekan = d > 0.6 && (d * 4) % 1 < 0.45;
    return penuh(
      <>
        {kartu(230, lenting(d / 0.3), <>
          {kepala("✓  TRANSAKSI BERHASIL", "#1F6FB5")}
          <div style={{ fontSize: 118, lineHeight: 1.3 }}>Rp100.000</div>
          <div style={{ fontSize: 56 }}>Tujuan: <span style={{ color: "#C8860C" }}>SURGA ✨</span></div>
          <div style={{ margin: "18px 130px 24px", padding: "12px 0 16px", borderRadius: 24, fontSize: 54, background: tekan ? "#9A948A" : "#C9C3B8", color: "#6E685E", transform: `scale(${tekan ? 0.94 : 1})` }}>BATALKAN</div>
        </>, 0, 820)}
        {tekan ? <div style={{ position: "absolute", left: 540 - 60 + (Math.floor(d * 4) % 2 ? 70 : -70), top: 690, width: 120, height: 120, borderRadius: 60, border: "12px solid #E8261C", opacity: 1 - ((d * 4) % 1) }} /> : null}
      </>,
    );
  }
  if (nama === "q-hitung") {
    if (d < 0) return null;
    return penuh(
      kartu(250, lenting(d / 0.3), <>
        {kepala("HITUNGAN CICILAN", "#7A3A8C")}
        <div style={{ fontSize: 88, lineHeight: 1.35 }}>Rp100.000</div>
        <div style={{ fontSize: 88, lineHeight: 1.1 }}>÷ Rp2.000</div>
        <div style={{ fontSize: 116, lineHeight: 1.4, color: "#C8140C", borderTop: `9px solid ${GARIS}`, margin: "14px 60px 6px", opacity: d > 0.85 ? 1 : 0, transform: `scale(${lenting((d - 0.85) / 0.3)})` }}>50×</div>
      </>, -1.5, 780),
    );
  }
  if (nama === "q-minggu") {
    // q-minggu:saat  penghitung minggu berlari 1 sampai 50 lalu Natal
    if (d < 0) return null;
    const q = halus(jepit(d / 0.9));
    const n = Math.max(1, Math.round(50 * q));
    return penuh(
      kartu(260, lenting(d / 0.3), <>
        {kepala(q >= 1 ? "LUNAS PADA:" : "CICILAN MINGGU KE", "#C8140C")}
        <div style={{ fontSize: q >= 1 ? 128 : 250, lineHeight: q >= 1 ? 1.35 : 1.2, color: q >= 1 ? "#1F6FB5" : GARIS }}>{q >= 1 ? "NATAL! 🎄" : n}</div>
        {q >= 1 ? <div style={{ fontSize: 52, paddingBottom: 20 }}>50 Minggu lagi</div> : null}
      </>, 1.5),
    );
  }
  return null;
};
