// Tambahan untuk "Periksa Dulu Dapurmu": gerak SVG (nama berkas episode), hiasan "d-..." dan transisi "d-...".
// Hanya aktif bila nama itu dipakai; episode lain tidak berubah.
import { AbsoluteFill } from "remotion";

const W = 1080;
const H = 1920;
const acak = (n: number) => {
  const x = Math.sin(n * 71.9 + 2.3) * 43758.5453;
  return x - Math.floor(x);
};
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const daftarSaat = (mode: string) => (mode.match(/saat:([\d.,]+)/)?.[1] ?? "0,0,0").split(",").map(Number);
// jatuhnya lembar tagihan: 0 = belum, 1 = sudah mendarat
const jatuh = (t: number, saat: number) => jepit((t - saat) / 0.32);

export const cssDapur = (n: string, k: string, t: number, durT: number, mode = "") => {
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  const ada = (m: string) => mode.split(" ").includes(m);
  if (n === "takaran-bawah") {
    if (ada("hantam")) {
      // meluncur dari mulut wadah ke kamera, menghantam, memantul lalu jatuh keluar bingkai
      const datang = jepit((t + 0.06) / 0.18);
      const pergi = jepit((t - 0.34) / 0.5);
      const sk = t < 0.34 ? 0.35 + 1.15 * datang * datang : 1.5 - 0.5 * pergi;
      const y = 1500 * pergi * pergi;
      const getar = t > 0.12 && t < 0.34 ? Math.sin(t * 160) * 22 : 0;
      s("#takaran", `${fb}transform:translate(${getar.toFixed(0)}px,${y.toFixed(0)}px) scale(${sk.toFixed(3)}) rotate(${(pergi * 70).toFixed(0)}deg);opacity:${(1 - jepit((t - 0.7) / 0.2)).toFixed(2)};`);
      for (let i = 1; i <= 8; i++) {
        const q = jepit((t - 0.12) / (0.7 + acak(i) * 0.3));
        const sudut = (i / 8) * Math.PI * 2;
        s("#b" + i, `${fb}transform:translate(${(Math.cos(sudut) * 520 * q).toFixed(0)}px,${(Math.sin(sudut) * 520 * q + 420 * q * q).toFixed(0)}px) rotate(${(q * 540 * (i % 2 ? 1 : -1)).toFixed(0)}deg) scale(${(1.4 + q).toFixed(2)});opacity:${(t < 0.12 ? 0 : 1 - q * q).toFixed(2)};`);
      }
    } else {
      // menakar pelan: turun dari mulut wadah, menyentuh beras, naik lagi
      const q = jepit((t - 0.9) / 2.2);
      const turun = Math.sin(Math.PI * q);
      s("#takaran", `${fb}transform:translate(${(300 - 300 * turun).toFixed(0)}px,${(760 * turun).toFixed(0)}px) scale(${(0.26 + 0.34 * turun).toFixed(3)}) rotate(${(-24 + 24 * turun).toFixed(0)}deg);opacity:${(jepit((t - 0.6) / 0.4) * (1 - jepit((t - 3) / 0.4))).toFixed(2)};`);
      for (let i = 1; i <= 8; i++) s("#b" + i, "display:none;");
    }
  }
  if (n === "tagihan") {
    const saat = daftarSaat(mode);
    ["sekolah", "listrik", "warung"].forEach((id, i) => {
      const q = ada("tumpuk") ? 1 : jatuh(t, saat[i]);
      const y = -1500 * (1 - q * q);
      const guncang = ada("tumpuk") ? Math.sin(t * 17 + i * 2) * (2 + 3 * jepit(t / Math.max(1, durT))) : q >= 1 ? Math.max(0, 1 - (t - saat[i] - 0.32) / 0.4) * Math.sin(t * 40) * 5 : 0;
      s("#" + id, `${fb}opacity:${q > 0 ? 1 : 0};transform:translateY(${y.toFixed(0)}px) rotate(${((i - 1) * 5 + guncang + (1 - q) * (i - 1) * 40).toFixed(1)}deg);filter:drop-shadow(0 18px 20px rgba(0,0,0,0.5));`);
      const k2 = ada("tumpuk") ? 1 : jatuh(t, saat[i] + 0.2);
      s("#k" + (i + 1), `${fb}opacity:${k2 > 0 ? 1 : 0};transform:translateY(${(-1300 * (1 - k2 * k2)).toFixed(0)}px) rotate(${(Math.sin(t * 5 + i) * 7).toFixed(1)}deg);`);
    });
  }
  if (n === "takaran-isi") {
    [0, 1].forEach((i) => {
      const q = halus(jepit((t - i * 0.45) / 0.5));
      s("#isi" + (i + 1), `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${Math.max(0.02, q).toFixed(3)});`);
      s("#curah" + (i + 1), `opacity:${q > 0.02 && q < 0.98 ? 1 : 0};transform:translateY(${((t * 260) % 40).toFixed(0)}px);`);
    });
  }
  if (n === "kerumunan") {
    s("svg", "-webkit-mask-image:radial-gradient(ellipse 58% 56% at 50% 56%,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 58% 56% at 50% 56%,#000 55%,transparent 100%);");
    [4, 3, 2, 1].forEach((b, i) => {
      const q = jepit((t - 0.5 - i * 0.42) / 0.5);
      s("#baris" + b, `${fb}opacity:${q.toFixed(2)};transform:translateY(${((1 - q) * 30 + Math.sin(t * 2 + b) * 3).toFixed(1)}px);`);
    });
    s("#cahaya", `${fb}transform:scale(${(1 + 0.1 * Math.sin(t * 2.2)).toFixed(3)});`);
    s("#sosok", `opacity:${jepit((t - 0.7) / 0.5).toFixed(2)};`);
  }
  if (n === "lumbung") {
    const pudar = jepit((t - durT * 0.55) / (durT * 0.4));
    s("#lumbung", `filter:grayscale(${pudar.toFixed(2)});opacity:${(1 - 0.75 * pudar).toFixed(2)};`);
    for (let i = 1; i <= 3; i++) {
      const q = jepit((t - 0.2 - i * 0.25) / 0.4);
      s("#karung" + i, `${fb}opacity:${(q * (1 - pudar)).toFixed(2)};transform:translateY(${(-200 * (1 - q)).toFixed(0)}px);`);
    }
    s("#bulir", `opacity:${(1 - pudar).toFixed(2)};`);
  }
  return r.join("");
};

export type KataAyat = { t: string; startMs: number };

export const HiasanDapur = ({ jenis, frame, ms, kata }: { jenis: string; frame: number; ms: number; kata: KataAyat[] }) => {
  const t = frame / 30;
  const svg = (anak: React.ReactNode) => (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ overflow: "visible" }}>{anak}</svg>
    </AbsoluteFill>
  );
  if (jenis === "d-hantam") {
    const q = jepit((t - 0.12) / 0.3);
    if (t < 0.12 || q >= 1) return null;
    return (
      <>
        <AbsoluteFill style={{ background: "#FFF3D0", opacity: 0.7 * (1 - jepit((t - 0.12) / 0.12)) }} />
        {svg(
          Array.from({ length: 16 }, (_, i) => {
            const s = (i / 16) * Math.PI * 2;
            return <line key={i} x1={540 + Math.cos(s) * (260 + 380 * q)} y1={900 + Math.sin(s) * (260 + 380 * q)} x2={540 + Math.cos(s) * (420 + 560 * q)} y2={900 + Math.sin(s) * (420 + 560 * q)} stroke="#FFE7A8" strokeWidth={16 * (1 - q)} strokeLinecap="round" />;
          }),
        )}
      </>
    );
  }
  if (jenis.startsWith("d-tagihan")) {
    // tulisan besar di atas tiap lembar; posisi mengikuti bidang kosong tagihan.svg (w 1060, pusat 540,760)
    const tumpuk = jenis.endsWith("tumpuk");
    const saat = [0.1, 1.74, 2.78];
    const lembar = [
      { x: 289, y: 537, baris: ["UANG", "SEKOLAH"], f: 66 },
      { x: 794, y: 537, baris: ["LISTRIK"], f: 76 },
      { x: 572, y: 1012, baris: ["UTANG DI", "WARUNG"], f: 82 },
    ];
    return svg(
      lembar.map((l, i) => {
        const q = tumpuk ? 1 : jatuh(t, saat[i]);
        if (q <= 0) return null;
        const g = tumpuk ? Math.sin(t * 17 + i * 2) * 3 : 0;
        return (
          <g key={i} transform={`translate(${l.x} ${l.y - 1590 * (1 - q * q)}) rotate(${(i - 1) * 5 + g})`}>
            {l.baris.map((b, j) => (
              <text key={j} textAnchor="middle" y={(j - (l.baris.length - 1) / 2) * l.f * 1.05 + l.f * 0.35} fontFamily="LoraLocal, serif" fontWeight="800" fontSize={l.f} fill="#8E2418">{b}</text>
            ))}
          </g>
        );
      }),
    );
  }
  if (jenis.startsWith("d-ajakan")) {
    // "Like & Share" sesudah narasi selesai; nama hiasan: d-ajakan:<ms mulai>
    const q = jepit((ms - Number(jenis.split(":")[1] ?? 0)) / 350);
    if (q <= 0) return null;
    return (
      <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center", paddingTop: 300 }}>
        <div style={{ fontFamily: "LoraLocal, serif", fontWeight: 800, fontSize: 92, color: "#161616", background: "#FFD600", padding: "14px 46px", borderRadius: 28, boxShadow: "0 10px 26px rgba(0,0,0,0.5)", opacity: q, transform: `scale(${0.8 + 0.2 * q + 0.025 * Math.sin(t * 6)})` }}>Like &amp; Share</div>
      </AbsoluteFill>
    );
  }
  if (jenis === "d-kilau")
    return svg(
      Array.from({ length: 9 }, (_, i) => {
        const q = (t * 0.8 + acak(i)) % 1;
        const x = 240 + acak(i + 3) * 600;
        const y = 620 + acak(i + 7) * 500 - q * 90;
        return <path key={i} d="M0 -34 L8 -8 L34 0 L8 8 L0 34 L-8 8 L-34 0 L-8 -8 Z" fill="#FFF0B0" transform={`translate(${x} ${y}) scale(${Math.sin(Math.PI * q)})`} />;
      }),
    );
  if (jenis === "d-uap" || jenis === "d-uap-tipis")
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {Array.from({ length: 16 }, (_, i) => {
          const q = (t * 0.2 + acak(i)) % 1;
          return <div key={i} style={{ position: "absolute", left: 540 - 120 + (acak(i + 3) - 0.5) * 320 * (0.4 + q) + Math.sin(t * 1.4 + i) * 36, top: 1100 - q * 850, width: 240, height: 240, borderRadius: "50%", background: "#F4EBDD", filter: "blur(36px)", opacity: (jenis === "d-uap-tipis" ? 0.14 : 0.34) * Math.sin(Math.PI * q) }} />;
        })}
      </AbsoluteFill>
    );
  if (jenis === "d-ayat") {
    // ayat Mrk 6:38, kata menyala mengikuti suara
    return (
      <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center", paddingTop: 340 }}>
        <div style={{ width: 900, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 22px", fontFamily: "LoraLocal, serif", fontWeight: 800, fontSize: 92, lineHeight: 1.16, color: "#FFF8E4", textShadow: "0 5px 16px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.9)" }}>
          {kata.map((w, i) => {
            const q = jepit((ms - w.startMs + 80) / 240);
            const teks = (i === 0 ? "\u201C" : "") + (i === kata.length - 1 ? w.t.replace(/[.!]+$/, "") + "!\u201D" : w.t);
            return <span key={i} style={{ opacity: 0.12 + 0.88 * q, transform: `translateY(${(1 - q) * 22}px)`, color: i >= kata.length - 2 ? "#FFD45A" : undefined }}>{teks}</span>;
          })}
        </div>
        <div style={{ marginTop: 34, fontFamily: "LoraLocal, serif", fontStyle: "italic", fontWeight: 600, fontSize: 56, color: "#FFD45A", textShadow: "0 4px 12px rgba(0,0,0,0.95)", opacity: jepit(t - 0.6) }}>Mrk 6:38</div>
      </AbsoluteFill>
    );
  }
  return null;
};

const DUR: Record<string, [number, number]> = { "d-beras": [12, 16] };

export const PeralihanDapur = ({ jenis, lf }: { jenis: string; lf: number }) => {
  const [T, B] = DUR[jenis] ?? [8, 12];
  if (lf < -T || lf > B) return null;
  const u = (lf + T) / (T + B);
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  // curahan beras menutup layar lalu luruh
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "#E9DDBB", opacity: jepit(c * 1.4 - 0.4) }} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {Array.from({ length: 260 }, (_, i) => {
          const y = -150 - acak(i + 1) * 1100 + u * (2100 + acak(i + 2) * 1400);
          return <ellipse key={i} cx={acak(i + 5) * W} cy={y} rx={24 + acak(i + 8) * 16} ry={54 + acak(i + 9) * 30} fill={["#FFF8EA", "#EFE7C8", "#DCC9A0"][i % 3]} stroke="#8A5A36" strokeWidth="4" transform={`rotate(${(acak(i + 4) - 0.5) * 80} ${acak(i + 5) * W} ${y})`} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
