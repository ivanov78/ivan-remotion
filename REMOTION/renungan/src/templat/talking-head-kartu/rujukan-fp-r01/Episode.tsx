// "FB Pro" • fp-r01 • Romo tetap besar di depan kamera, bergantian dengan kartu carousel (dirancang di sini)
// dan ilustrasi PNG/SVG (cues.json, hanya yang berkasnya sudah ada). Caption bawah Impact, kata kunci kotak kuning.
// 1080x1920, 30 fps. Suara = suara Romo di video (tanpa SFX pada draf pertama).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import kata from "./kata.json";
import cues from "./cues.json";

const { fontFamily: POP } = loadFont("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] });
export const FPS = 30;
const DUR_MS = 199867;
export const durasi = () => Math.round((DUR_MS * FPS) / 1000);
const pub = (p: string) => staticFile("produksi/fb-pro/" + p);
const OFF = 1200; // video asli dipotong 1,2 detik di awal

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const prog = (ms: number, a: number, b: number) => c01((ms - a) / (b - a));
const fade = (ms: number, a: number, b: number, f = 280) => Math.min(prog(ms, a, a + f), 1 - prog(ms, b - f, b));
const pop = (ms: number, at: number, damping = 13, stiffness = 150) => (ms < at ? 0 : spring({ frame: ((ms - at) * FPS) / 1000, fps: FPS, config: { damping, stiffness, mass: 0.8 } }));
const t = (sec: number) => sec * 1000 - OFF; // detik video asli -> ms video potong

const INK = "#2F3A4C";
const SOFT = "#5B6678";

// ---------- latar pastel untuk sisipan ----------
const BG = [
  ["#FDE8C8", "#F6C48A", "#FFD6A0"],
  ["#D5E4F6", "#9DBDE2", "#8FB0DC"],
  ["#E8DEF6", "#C4AEE4", "#B08ED6"],
  ["#D7F0E2", "#9ED4BC", "#8CCDB0"],
  ["#FBDADA", "#F2A9A0", "#F7B7A8"],
];
const Backdrop = ({ i, o }: { i: number; o: number }) => {
  const [a, b, c] = BG[i % BG.length];
  return (
    <AbsoluteFill style={{ opacity: o, background: `linear-gradient(180deg, ${a} 0%, ${b} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 800px 800px at 180px 380px, ${c} 0%, rgba(255,255,255,0) 70%)`, opacity: 0.85 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 700px 900px at 50% 48%, rgba(255,255,255,0.55), rgba(255,255,255,0) 72%)" }} />
    </AbsoluteFill>
  );
};

// ---------- kartu carousel ----------
const Kartu: React.FC<{ ms: number; a: number; children: React.ReactNode; tinggi?: number }> = ({ ms, a, children, tinggi = 1090 }) => {
  const p = pop(ms, a + 80);
  return (
    <div style={{ position: "absolute", left: 70, width: 940, top: 260, height: tinggi, borderRadius: 64, background: "#FFFFFF", boxShadow: "0 40px 90px rgba(47,58,76,0.22), 0 6px 18px rgba(47,58,76,0.10)", padding: "76px 72px", boxSizing: "border-box", fontFamily: POP, color: INK, transform: `translateY(${(1 - p) * 90}px) scale(${0.94 + 0.06 * p})`, overflow: "hidden" }}>
      {children}
    </div>
  );
};
const Pill: React.FC<{ s: string; warna?: string }> = ({ s, warna = "#1877F2" }) => (
  <div style={{ display: "inline-block", background: warna, color: "#fff", fontWeight: 700, fontSize: 34, letterSpacing: 3, padding: "10px 28px", borderRadius: 999 }}>{s}</div>
);
const Muncul: React.FC<{ ms: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ ms, at, children, style }) => {
  const p = pop(ms, at, 14, 170);
  return <div style={{ opacity: c01(p * 1.4), transform: `translateY(${(1 - p) * 34}px)`, ...style }}>{children}</div>;
};

// 1: Apa itu Facebook Pro? (isi dari fb pro-01.png)
const K1 = ({ ms, a }: { ms: number; a: number }) => (
  <Kartu ms={ms} a={a}>
    <Pill s="FB PRO" />
    <div style={{ fontWeight: 800, fontSize: 100, lineHeight: 1.04, marginTop: 36 }}>Apa itu Facebook Pro?</div>
    <div style={{ fontWeight: 500, fontSize: 44, lineHeight: 1.4, color: SOFT, marginTop: 34 }}>Fitur untuk kamu yang ingin serius jadi kreator konten di Facebook.</div>
    <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 20 }}>
      {["Identitas profesional", "Komunitas lebih luas", "Lebih banyak pengikut"].map((s, i) => (
        <Muncul key={s} ms={ms} at={a + 900 + i * 700} style={{ display: "flex", alignItems: "center", gap: 22, fontWeight: 700, fontSize: 48 }}>
          <span style={{ width: 20, height: 20, borderRadius: 20, background: "#1877F2", flex: "none" }} />
          {s}
        </Muncul>
      ))}
    </div>
  </Kartu>
);

// 2: dulu dan sekarang
const Gelembung = ({ s, kanan, warna }: { s: string; kanan?: boolean; warna: string }) => (
  <div style={{ alignSelf: kanan ? "flex-end" : "flex-start", background: warna, color: kanan ? "#fff" : INK, fontWeight: 600, fontSize: 42, padding: "16px 34px", borderRadius: kanan ? "34px 34px 8px 34px" : "34px 34px 34px 8px" }}>{s}</div>
);
const K2 = ({ ms, a, sekarang }: { ms: number; a: number; sekarang: number }) => (
  <Kartu ms={ms} a={a}>
    <Muncul ms={ms} at={a + 300}>
      <div style={{ fontWeight: 800, fontSize: 124, lineHeight: 1, color: "#1877F2" }}>2009–2010</div>
      <div style={{ fontWeight: 600, fontSize: 46, color: SOFT, marginTop: 10 }}>Facebook baru mulai</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 34 }}>
        <Gelembung s="Apa kabar?" warna="#E8EDF4" />
        <Gelembung s="Baik, kamu?" kanan warna="#1877F2" />
      </div>
    </Muncul>
    <Muncul ms={ms} at={sekarang} style={{ marginTop: 56, borderTop: "4px dashed #D5DCE6", paddingTop: 44 }}>
      <div style={{ fontWeight: 800, fontSize: 124, lineHeight: 1, color: "#E0642E" }}>SEKARANG</div>
      <div style={{ fontWeight: 600, fontSize: 52, lineHeight: 1.3, marginTop: 18 }}>Jalan menuju penghasilan tambahan</div>
    </Muncul>
  </Kartu>
);

// 3: dolar dari Meta
const K3 = ({ ms, a }: { ms: number; a: number }) => {
  const koin = cues.ilus.find((x) => x.id === "koin-dolar");
  const spin = Math.cos(((ms - a) / 1000) * 2.4);
  return (
    <Kartu ms={ms} a={a} tinggi={1010}>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 10, perspective: 800 }}>
        {koin ? (
          <Img src={pub("ilus/" + koin.file)} style={{ width: 420, height: 420, objectFit: "contain", transform: `rotateY(${spin * 28}deg)` }} />
        ) : (
          <div style={{ width: 380, height: 380, borderRadius: 380, background: "radial-gradient(circle at 35% 30%, #FFE79A, #F3B72E 60%, #D9961A)", border: "18px solid #F7CE57", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 230, fontWeight: 800, color: "#B8780C", transform: `rotateY(${spin * 28}deg)`, boxShadow: "0 24px 50px rgba(217,150,26,0.35)" }}>$</div>
        )}
      </div>
      <Muncul ms={ms} at={a + 700} style={{ textAlign: "center", marginTop: 40 }}>
        <div style={{ fontWeight: 800, fontSize: 108, lineHeight: 1.05 }}>Dolar dari Meta</div>
        <div style={{ fontWeight: 500, fontSize: 46, color: SOFT, marginTop: 20 }}>Penghasilan tambahan, bahkan utama</div>
      </Muncul>
    </Kartu>
  );
};

// 4: memberi nilai
const K4 = ({ ms, a, at }: { ms: number; a: number; at: number[] }) => (
  <Kartu ms={ms} a={a}>
    <Pill s="NILAI LEBIH" warna="#2FA66A" />
    <div style={{ fontWeight: 800, fontSize: 104, lineHeight: 1.04, marginTop: 36 }}>Kreator memberi nilai</div>
    <div style={{ marginTop: 54, display: "flex", flexDirection: "column", gap: 34 }}>
      {["Menceritakan keseharian", "Membagikan edukasi", "Bermanfaat bagi orang lain"].map((s, i) => (
        <Muncul key={s} ms={ms} at={at[i]} style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <span style={{ width: 84, height: 84, borderRadius: 84, background: "#2FA66A", color: "#fff", fontWeight: 800, fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{i + 1}</span>
          <span style={{ fontWeight: 700, fontSize: 50, lineHeight: 1.15 }}>{s}</span>
        </Muncul>
      ))}
    </div>
  </Kartu>
);

// ---------- ilustrasi PNG/SVG ----------
const Ilus: React.FC<{ ms: number; a: number; file: string; label: string }> = ({ ms, a, file, label }) => {
  const p = pop(ms, a + 60, 12, 120);
  const fl = Math.sin(((ms - a) / 1000) * 1.6) * 14;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 170, width: 1080, height: 1080, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - p) * 70 + fl}px) scale(${0.8 + 0.2 * p})`, opacity: c01(p * 1.5), filter: "drop-shadow(0 30px 40px rgba(47,58,76,0.22))" }}>
        <Img src={pub("ilus/" + file)} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
      </div>
      <Muncul ms={ms} at={a + 450} style={{ position: "absolute", left: 90, width: 900, top: 1270, textAlign: "center", fontFamily: POP }}>
        <span style={{ display: "inline-block", background: "#fff", color: INK, fontWeight: 800, fontSize: 66, padding: "18px 52px", borderRadius: 999, boxShadow: "0 18px 40px rgba(47,58,76,0.2)" }}>{label}</span>
      </Muncul>
    </>
  );
};

// ---------- jadwal sisipan (detik video asli) ----------
type Sisip = { id: string; a: number; b: number; bg: number; node: (ms: number, a: number) => React.ReactNode };
const KARTU: Sisip[] = [
  { id: "k1", a: t(30.0), b: t(44.5), bg: 1, node: (ms, a) => <K1 ms={ms} a={a} /> },
  { id: "k2", a: t(48.6), b: t(62.5), bg: 0, node: (ms, a) => <K2 ms={ms} a={a} sekarang={t(59.4)} /> },
  { id: "k3", a: t(62.5), b: t(73.8), bg: 3, node: (ms, a) => <K3 ms={ms} a={a} /> },
  { id: "k4", a: t(103.0), b: t(116.8), bg: 2, node: (ms, a) => <K4 ms={ms} a={a} at={[t(104.6), t(109.0), t(110.7)]} /> },
];
const ILUS: Sisip[] = cues.ilus
  .filter((x) => x.a !== undefined)
  .map((x, i) => ({ id: x.id, a: t(x.a), b: t(x.b), bg: i + 1, node: (ms: number, a: number) => <Ilus ms={ms} a={a} file={x.file} label={x.label} /> }));
const SISIP = [...KARTU, ...ILUS].sort((x, y) => x.a - y.a);

// ---------- caption ----------
type W = { t: string; a: number; b: number };
const KUNCI = /^(facebook|fb|pro|kreator|creator|konten|dolar|meta|sahabat|keluarga|nilai|bobot|manfaat|didengarkan|mendengarkan|penghasilan|tuhan|yesus|selamat|semangat|peluang|monetisasi|pemula)$/i;
const FIX: Record<string, string> = { dollar: "dolar", tuan: "Tuhan", jesus: "Yesus", creator: "kreator", berlancar: "berselancar", ekstrim: "ekstrem", meta: "Meta" };
const words: W[] = (kata as W[]).map((w) => {
  const m = w.t.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
  return m && FIX[m[2].toLowerCase()] ? { ...w, t: m[1] + FIX[m[2].toLowerCase()] + m[3] } : w;
});
type Cap = { a: number; b: number; w: string[] };
const CAPS: Cap[] = (() => {
  const out: Cap[] = [];
  let cur: W[] = [];
  const flush = () => {
    if (cur.length) out.push({ a: cur[0].a, b: cur[cur.length - 1].b, w: cur.map((x) => x.t) });
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = cur[cur.length - 1];
    if (prev && (w.a - prev.b > 450 || cur.length >= 4 || cur.join(" ").length > 22)) flush();
    cur.push(w);
    if (/[.?!,:;]$/.test(w.t) && cur.length >= 2) flush();
    if (i === words.length - 1) flush();
  });
  return out;
})();

const Caption = ({ ms }: { ms: number }) => {
  const i = CAPS.findIndex((x, k) => ms >= x.a - 40 && ms < Math.min(x.b + 220, CAPS[k + 1]?.a ?? 1e9));
  if (i < 0) return null;
  const c = CAPS[i];
  const p = pop(ms, c.a - 40, 15, 240);
  return (
    <div style={{ position: "absolute", left: 50, width: 980, top: 1510, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 18px", opacity: c01(p * 2), transform: `translateY(${(1 - p) * 22}px)`, fontFamily: "Impact, 'Arial Black', sans-serif", fontSize: 80, lineHeight: 1.12, letterSpacing: 1 }}>
      {c.w.map((w0, j) => {
        const w = w0.toUpperCase();
        return KUNCI.test(w.replace(/[^A-Z]/g, "")) ? (
          <span key={j} style={{ background: "#FFD600", color: "#161616", padding: "0 16px", borderRadius: 14, boxShadow: "0 6px 16px rgba(0,0,0,0.25)" }}>{w}</span>
        ) : (
          <span key={j} style={{ color: "#fff", textShadow: "0 0 3px #000, 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 7px 16px rgba(0,0,0,0.45)" }}>{w}</span>
        );
      })}
    </div>
  );
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  return (
    <AbsoluteFill style={{ background: "#202020" }}>
      <OffthreadVideo src={pub("romo.mp4")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.38) 100%)" }} />
      {SISIP.map((s) => {
        const o = fade(ms, s.a, s.b, 300);
        return o <= 0 ? null : (
          <AbsoluteFill key={s.id} style={{ opacity: o }}>
            <Backdrop i={s.bg} o={1} />
            {s.node(ms, s.a)}
          </AbsoluteFill>
        );
      })}
      <Caption ms={ms} />
    </AbsoluteFill>
  );
};
