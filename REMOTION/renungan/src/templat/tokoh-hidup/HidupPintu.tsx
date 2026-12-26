// Tambahan untuk "Datang Waktu Masih Hidup": daun pintu, peralihan piring, teks besar, ayat, gerak SVG.
// Hanya aktif lewat nama "h-..." (hiasan, transisi) atau mode "h-..." pada benda; episode lain tidak berubah.
import { AbsoluteFill, Img, staticFile } from "remotion";

const W = 1080;
const H = 1920;
const jepit = (x: number) => Math.min(1, Math.max(0, x));
const halus = (x: number) => x * x * (3 - 2 * x);
const HURUF = "LoraLocal, serif";

export const cssHidup = (n: string, k: string, t: number, durT: number, mode = "") => {
  const ada = (m: string) => mode.split(" ").includes("h-" + m);
  if (!mode.startsWith("h-")) return "";
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  const fb = "transform-box:fill-box;transform-origin:center;";
  if (n === "piring") {
    if (ada("kosong")) for (const x of ["#nasi", "#lauk"]) s(x, "display:none;");
    if (ada("getar")) {
      // sendok bergetar lalu diam
      const g = Math.max(0, 1 - t / 0.9);
      s("#sendok", `${fb}transform:translate(${(Math.sin(t * 55) * 16 * g).toFixed(1)}px,0) rotate(${(Math.sin(t * 47) * 7 * g).toFixed(1)}deg);`);
    }
  }
  if (n === "tampah") {
    ["beras1", "beras2", "beras3", "jagung", "ubi", "telur"].forEach((id, i) => {
      const q = jepit((t - 0.15 - i * 0.28) / 0.3);
      s("#" + id, `${fb}opacity:${q > 0 ? 1 : 0};transform:translateY(${(-420 * (1 - q * q)).toFixed(0)}px);`);
    });
  }
  if (n === "matahari-bulan") {
    // hari berganti: bulan naik, lalu matahari, berulang
    const u = (t / 1.3) % 2;
    const busur = (q: number) => `translate(${(-260 + 520 * q).toFixed(0)}px,${(-Math.sin(Math.PI * q) * 120).toFixed(0)}px)`;
    s("#bulan", `${fb}opacity:${u < 1 ? Math.sin(Math.PI * u).toFixed(2) : 0};transform:translate(-205px,-190px) ${busur(u % 1)};`);
    s("#matahari", `${fb}opacity:${u >= 1 ? Math.sin(Math.PI * (u - 1)).toFixed(2) : 0};transform:translate(210px,190px) ${busur(u % 1)};`);
    s("#bintang", `opacity:${u < 1 ? Math.sin(Math.PI * u).toFixed(2) : 0};`);
  }
  if (n === "motif-songke") {
    const masuk = halus(jepit(t / 0.7));
    s("#cincin-luar", `${fb}transform:rotate(${(t * 9).toFixed(1)}deg) scale(${(1.5 - 0.5 * masuk).toFixed(3)});`);
    s("#cincin-dalam", `${fb}transform:rotate(${(-t * 14).toFixed(1)}deg) scale(${(0.4 + 0.6 * masuk).toFixed(3)});`);
  }
  if (n === "kampung") {
    const kedip = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.1) * Math.sin(t * 1.3 + 0.4));
    s("#jendela-sakit", `opacity:${kedip.toFixed(2)};filter:drop-shadow(0 0 28px #FFC95A) brightness(1.3);`);
  }
  void durT;
  return r.join("");
};

export type KataHidup = { t: string; startMs: number };
type BendaSvg = { file: string; svg: string };

// daun pintu dua belah dari latar/pintu.png. g = lebar celah; isi = yang terlihat di celah
const DaunPintu = ({ id, g, isi }: { id: string; g: number; isi?: React.ReactNode }) => {
  const src = staticFile("produksi/" + id + "/latar/pintu.png");
  const belah = (kiri: boolean) => (
    <div style={{ position: "absolute", top: 0, left: kiri ? -g / 2 : 540 + g / 2, width: 540, height: H, overflow: "hidden", boxShadow: "0 0 60px rgba(0,0,0,0.8)" }}>
      <Img src={src} style={{ position: "absolute", top: 0, left: kiri ? 0 : -540, width: W, height: H, objectFit: "cover", filter: "brightness(0.55)" }} />
    </div>
  );
  return (
    <>
      {isi ? <div style={{ position: "absolute", left: 540 - g / 2, top: 0, width: g, height: H, overflow: "hidden" }}>{isi}</div> : null}
      {belah(true)}
      {belah(false)}
    </>
  );
};

const cahayaCelah = (lebar: number, o: number) => (
  <div style={{ position: "absolute", left: 540 - lebar / 2, top: 0, width: lebar, height: H, background: "#FFE9B0", boxShadow: "0 0 90px 40px rgba(255,205,110,0.75)", opacity: o, borderRadius: lebar / 2 }} />
);

// teks besar: kata muncul satu per satu, kata terakhir kuning. "|" = ganti baris
const TeksBesar = ({ teks, t, y, size }: { teks: string; t: number; y: number; size: number }) => {
  const baris = teks.split("|");
  const total = teks.split(/[ |]/).length;
  let n = 0;
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: y, textAlign: "center", fontFamily: HURUF, fontWeight: 800, fontSize: size, lineHeight: 1.14, color: "#FFF8E4", textShadow: "0 6px 18px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.9)" }}>
      {baris.map((b, i) => (
        <div key={i}>
          {b.split(" ").map((w, j) => {
            const urut = n++;
            const q = jepit((t - urut * 0.13) / 0.22);
            const lewat = 1 + 0.35 * (1 - q) * (1 - q);
            return <span key={j} style={{ display: "inline-block", margin: "0 0.13em", opacity: q, transform: `translateY(${(1 - q) * 40}px) scale(${lewat})`, color: urut === total - 1 ? "#FFD45A" : undefined }}>{w}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

export const HiasanHidup = ({ jenis, frame, ms, kata, id, benda }: { jenis: string; frame: number; ms: number; kata: KataHidup[]; id: string; benda?: BendaSvg[] }) => {
  const t = frame / 30;
  const [nama, ...p] = jenis.split(":");
  const penuh = (anak: React.ReactNode) => <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>{anak}</AbsoluteFill>;
  const svg = (anak: React.ReactNode) => penuh(<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{anak}</svg>);

  if (nama === "h-teks") {
    // h-teks:mulai:akhir:y:ukuran:TEKS
    const [a, b, y, size] = p.slice(0, 4).map(Number);
    if (t < a || t > b + 0.2) return null;
    return penuh(<div style={{ opacity: 1 - jepit((t - b) / 0.2) }}><TeksBesar teks={p.slice(4).join(":")} t={t - a} y={y} size={size} /></div>);
  }
  if (nama === "h-balon") {
    // h-balon:mulai:x:y:TEKS
    const [a, x, y] = p.slice(0, 3).map(Number);
    const q = jepit((t - a) / 0.25);
    if (q <= 0) return null;
    const lenting = 1 + 0.25 * Math.sin(q * Math.PI);
    return penuh(
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${q * lenting}) rotate(${x < 540 ? -5 : 5}deg)`, background: "#FFF8EA", color: "#2B1D18", border: "8px solid #2B1D18", borderRadius: 60, padding: "24px 44px", fontFamily: HURUF, fontWeight: 800, fontSize: 82, whiteSpace: "nowrap", boxShadow: "0 16px 36px rgba(0,0,0,0.55)" }}>
        {p.slice(3).join(":")}
        <div style={{ position: "absolute", bottom: -28, left: "46%", width: 42, height: 42, background: "#FFF8EA", borderRight: "8px solid #2B1D18", borderBottom: "8px solid #2B1D18", transform: "rotate(45deg)" }} />
      </div>,
    );
  }
  if (nama === "h-intip") {
    // pembuka: pintu renggang, kaki orang lewat di celah, lalu pintu terbuka ke wajah bapak
    const buka = halus(jepit((t - 2.35) / 0.8));
    if (buka >= 1) return null;
    const g = 300 + 30 * jepit(t / 2.3) + 1100 * buka * buka;
    const kaki = benda?.find((b) => b.file === "bayangan-kaki.svg");
    const x = -760 + jepit((t - 0.05) / 2.3) * 1150;
    const ayun = Math.sin(t * 8.5) * 13;
    const gaya = `<style>.h-kaki svg{width:100%;height:100%;display:block}.h-kaki #kaki1a,.h-kaki #kaki2b{transform-box:fill-box;transform-origin:50% 0;transform:rotate(${ayun.toFixed(1)}deg)}.h-kaki #kaki1b,.h-kaki #kaki2a{transform-box:fill-box;transform-origin:50% 0;transform:rotate(${(-ayun).toFixed(1)}deg)}</style>`;
    return penuh(
      <DaunPintu
        id={id}
        g={g}
        isi={
          <div style={{ position: "absolute", inset: 0, opacity: 1 - jepit(buka * 2.2) }}>
            <AbsoluteFill style={{ background: "linear-gradient(180deg,#F7C873 0%,#FFEBB8 55%,#FFF4D2 70%,#B9804A 74%,#7A4C2C 100%)" }} />
            {kaki ? <div className="h-kaki" style={{ position: "absolute", left: x + g / 2 - 150, top: 560, width: 1000, height: 1000 }} dangerouslySetInnerHTML={{ __html: gaya + kaki.svg }} /> : null}
          </div>
        }
      />,
    );
  }
  if (nama === "h-tutup") {
    // h-tutup:mulai:lama : daun pintu menutup sampai cahaya tinggal segaris
    const [a, lama] = p.map(Number);
    const q = halus(jepit((t - a) / lama));
    if (q <= 0) return null;
    const g = 1100 * (1 - q) + 16;
    return penuh(
      <>
        <DaunPintu id={id} g={g} />
        {cahayaCelah(14, jepit((q - 0.75) * 4))}
      </>,
    );
  }
  if (nama === "h-celah") {
    // garis cahaya di daun pintu tertutup, bernapas
    const lebar = 20 + 10 * Math.sin(t * 2.4) + 10 * jepit(t / 4);
    return penuh(
      <>
        <div style={{ position: "absolute", left: 540 - 420, top: 1300, width: 840, height: 620, background: "linear-gradient(180deg, rgba(255,214,130,0.55), rgba(255,214,130,0))", clipPath: "polygon(48% 0, 52% 0, 100% 100%, 0 100%)" }} />
        {cahayaCelah(lebar, 0.95)}
      </>,
    );
  }
  if (nama === "h-padam") {
    // cahaya di lantai padam, layar meredup saat "meninggal"
    const q = halus(jepit((t - 1.9) / 1.2));
    return penuh(
      <>
        <div style={{ position: "absolute", left: 120, top: 820, width: 840, height: 900, background: "radial-gradient(ellipse at 50% 55%, rgba(255,226,160,0.5), rgba(255,226,160,0) 68%)", opacity: 1 - q }} />
        <AbsoluteFill style={{ background: "#05060C", opacity: 0.62 * q }} />
      </>,
    );
  }
  if (nama === "h-ayat") {
    const mulai = kata.findIndex((w) => w.t.replace(/[^a-z]/gi, "").toLowerCase() === "kamu");
    const sisa = kata.slice(Math.max(0, mulai)).map((w) => ({ ...w, t: w.t.replace(/["“”]/g, "") }));
    const akhir = sisa.findIndex((w) => /^makan/i.test(w.t));
    const ayat = akhir < 0 ? sisa : sisa.slice(0, akhir + 1);
    return penuh(
      <>
        <div style={{ position: "absolute", top: 160, width: W, textAlign: "center", fontFamily: HURUF, fontStyle: "italic", fontWeight: 600, fontSize: 62, color: "#FFD45A", textShadow: "0 4px 12px #000", opacity: jepit(t * 3) }}>Yesus bilang:</div>
        <div style={{ position: "absolute", left: 220, top: 610, width: 640, height: 440, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: "6px 20px", fontFamily: HURUF, fontWeight: 800, fontSize: 92, lineHeight: 1.14, color: "#FFF8E4", textShadow: "0 5px 16px #000, 0 0 8px #000" }}>
          {ayat.map((w, i) => {
            const q = jepit((ms - w.startMs + 80) / 240);
            const teks = (i === 0 ? "\u201C" : "") + (i === ayat.length - 1 ? w.t.replace(/[.]+$/g, "") + "!\u201D" : w.t);
            return <span key={i} style={{ opacity: 0.1 + 0.9 * q, transform: `scale(${1 + 0.3 * (1 - q)})`, color: i === ayat.length - 1 ? "#FFD45A" : undefined }}>{teks}</span>;
          })}
        </div>
        <div style={{ position: "absolute", top: 1390, width: W, textAlign: "center", fontFamily: HURUF, fontStyle: "italic", fontWeight: 600, fontSize: 58, color: "#FFD45A", textShadow: "0 4px 12px #000", opacity: jepit(t - 1) }}>Mrk 6:37</div>
      </>,
    );
  }
  if (nama === "h-ketuk") {
    // h-ketuk:x:y : dua ketukan, lingkaran gema
    const [x, y] = p.map(Number);
    return svg(
      [0.05, 0.4, 0.75].map((a) => {
        const q = jepit((t - a) / 0.55);
        return q > 0 && q < 1 ? <circle key={a} cx={x} cy={y} r={30 + 210 * q} fill="none" stroke="#FFD45A" strokeWidth={18 * (1 - q)} /> : null;
      }),
    );
  }
  if (nama === "h-sinar") {
    // cahaya dari pintu yang terbuka
    const q = halus(jepit(t / 1.6));
    return penuh(
      <>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(255,244,200,0.75) 0%, rgba(255,205,110,0.35) 30%, rgba(255,180,90,0) 66%)", opacity: q, mixBlendMode: "screen" }} />
        <AbsoluteFill style={{ background: "#FFF6DA", opacity: 0.85 * (1 - jepit(t / 0.45)) }} />
      </>,
    );
  }
  return null;
};

const DUR: Record<string, [number, number]> = { "h-daun": [9, 15], "h-piring": [10, 13], "h-gelap": [8, 14] };

export const PeralihanHidup = ({ jenis, lf, id }: { jenis: string; lf: number; id: string }) => {
  const [T, B] = DUR[jenis] ?? [8, 12];
  if (lf < -T || lf > B) return null;
  const c = halus(jepit(lf <= 0 ? (lf + T) / T : 1 - lf / B));
  if (jenis === "h-gelap") return <AbsoluteFill style={{ pointerEvents: "none", background: "#030308", opacity: c }} />;
  if (jenis === "h-daun")
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <DaunPintu id={id} g={1100 * (1 - c)} />
        {lf > 0 ? cahayaCelah(8 + 60 * (1 - c), c) : null}
      </AbsoluteFill>
    );
  // h-piring: piring seng membesar menutup layar lalu menyusut
  const r = 1180 * c;
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <g transform={`translate(540 960) rotate(${(lf + T) * 4})`}>
          <circle r={r} fill="#EFE7C8" />
          <circle r={r * 0.96} fill="none" stroke="#2F6B66" strokeWidth={r * 0.08} />
          <circle r={r * 0.68} fill="none" stroke="#DCC9A0" strokeWidth={r * 0.035} />
          <ellipse cx={-r * 0.3} cy={-r * 0.34} rx={r * 0.2} ry={r * 0.08} fill="#FFF8EA" opacity="0.8" transform="rotate(-38)" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
