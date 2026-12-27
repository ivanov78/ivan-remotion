// "Dashboard merah" • dm-r01 • templat Talking Head Kartu. 1080x1920, 30 fps.
// Suara = suara Romo yang sudah dibersihkan (sudah menyatu di romo.mp4).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import kata from "./kata.json";
import cues from "./cues.json";
import { Mark } from "../../../shapes";
import { loadFont as muatLora } from "@remotion/google-fonts/Lora";

const { fontFamily: POP } = loadFont("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] });
const { fontFamily: LORA } = muatLora("normal", { weights: ["600", "700"], subsets: ["latin"] });
export const FPS = 30;
const TUTUP_MS = 3500;
const DUR_MS = 129667;
export const durasi = () => Math.round(((DUR_MS + TUTUP_MS) * FPS) / 1000);
const pub = (p: string) => staticFile("produksi/dashboard-merah/" + p);
const OFF = 550; // video asli dipotong 0,55 detik di awal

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

// 1: dashboard merah (grafik gambaran, tanpa angka)
const K1 = ({ ms, a }: { ms: number; a: number }) => (
  <Kartu ms={ms} a={a}>
    <Pill s="DASHBOARD" warna="#D9362F" />
    <div style={{ fontWeight: 800, fontSize: 112, lineHeight: 1.02, marginTop: 30, color: "#D9362F" }}>Semua merah?</div>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 26, height: 200, marginTop: 30, borderBottom: "6px solid #E8EDF4" }}>
      {[192, 166, 140, 108, 80, 52].map((h, i) => (
        <div key={i} style={{ flex: 1, height: h * c01(pop(ms, a + 300 + i * 220)), background: "linear-gradient(180deg,#F0685F,#C62A23)", borderRadius: "18px 18px 0 0" }} />
      ))}
    </div>
    <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 18 }}>
      {["Jangkauan", "Interaksi", "Penghasilan"].map((s, i) => (
        <Muncul key={s} ms={ms} at={a + 1700 + i * 600} style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 50 }}>
          <span>{s}</span>
          <span style={{ color: "#D9362F" }}>▼</span>
        </Muncul>
      ))}
    </div>
    <Muncul ms={ms} at={t(13.7)} style={{ marginTop: 28, fontWeight: 800, fontSize: 54, textAlign: "center" }}>Jadi enggan upload?</Muncul>
  </Kartu>
);

// 2: monetisasi itu bonus
const K2 = ({ ms, a }: { ms: number; a: number }) => (
  <Kartu ms={ms} a={a} tinggi={1010}>
    <Pill s="CARA PANDANG" warna="#2FA66A" />
    <Muncul ms={ms} at={t(22.5)} style={{ marginTop: 60, fontWeight: 800, fontSize: 108, lineHeight: 1.05 }}>Monetisasi itu</Muncul>
    <Muncul ms={ms} at={t(24.9)} style={{ marginTop: 26, textAlign: "center" }}>
      <span style={{ display: "inline-block", background: "#FFD600", fontWeight: 800, fontSize: 170, lineHeight: 1.1, padding: "0 44px", borderRadius: 40, transform: "rotate(-3deg)" }}>BONUS</span>
    </Muncul>
    <Muncul ms={ms} at={t(25.9)} style={{ marginTop: 56, fontWeight: 600, fontSize: 58, lineHeight: 1.3, textAlign: "center", color: SOFT }}>dari kualitas konten yang kita tampilkan</Muncul>
  </Kartu>
);

// 3: urutan yang benar
const Jalur = ({ tanda, warna, latar, judul, isi }: { tanda: string; warna: string; latar: string; judul: string; isi: string }) => (
  <div style={{ background: latar, borderRadius: 40, padding: "34px 40px", display: "flex", gap: 28, alignItems: "center" }}>
    <span style={{ width: 96, height: 96, borderRadius: 96, background: warna, color: "#fff", fontWeight: 800, fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{tanda}</span>
    <div>
      <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.15 }}>{judul}</div>
      <div style={{ fontWeight: 500, fontSize: 40, color: SOFT, marginTop: 8 }}>{isi}</div>
    </div>
  </div>
);
const K3 = ({ ms, a }: { ms: number; a: number }) => (
  <Kartu ms={ms} a={a}>
    <div style={{ fontWeight: 800, fontSize: 104, lineHeight: 1.04 }}>Jangan dibalik</div>
    <Muncul ms={ms} at={a + 700} style={{ marginTop: 54 }}>
      <Jalur tanda="✓" warna="#2FA66A" latar="#E5F6ED" judul="Kualitas dulu" isi="bonusnya menyusul" />
    </Muncul>
    <Muncul ms={ms} at={t(56.6)} style={{ marginTop: 34 }}>
      <Jalur tanda="✗" warna="#D9362F" latar="#FCE9E7" judul="Kejar monetisasi" isi="tanpa berjerih payah" />
    </Muncul>
    <Muncul ms={ms} at={t(64.6)} style={{ marginTop: 60, fontWeight: 800, fontSize: 70, textAlign: "center", color: "#D9362F" }}>Perjuangan sia-sia</Muncul>
  </Kartu>
);

// Pil di atas kepala Romo (Romo tetap penuh); dipakai untuk pembuka, kopi, dan pisang goreng.
const PIL: { a: number; b: number; s: string; bg: string; fg: string }[] = [
  { a: 0.55, b: 6.0, s: "DASHBOARD MERAH 📉", bg: "#D9362F", fg: "#fff" },
  { a: 79.6, b: 86.8, s: "KUNCINYA: KUALITAS", bg: "#FFD600", fg: "#161616" },
  { a: 87.4, b: 93.6, s: "Seruput kopi dulu ☕", bg: "#fff", fg: "#2F3A4C" },
  { a: 98.2, b: 105.2, s: "Pisang goreng, secukupnya 🍌", bg: "#fff", fg: "#2F3A4C" },
];
const Pil = ({ ms }: { ms: number }) => (
  <>
    {PIL.map((x) => {
      const a = Math.max(0, t(x.a));
      const b = t(x.b);
      if (ms < a || ms >= b) return null;
      // di bingkai pertama pil sudah tampak (hook), lalu berdenyut pelan
      const p = x.a < 1 ? 1 + 0.04 * Math.sin(ms / 160) : pop(ms, a, 11, 170);
      return (
        <div key={x.s} style={{ position: "absolute", left: 0, width: 1080, top: 120, textAlign: "center", fontFamily: POP, opacity: Math.min(c01(p * 2), 1 - prog(ms, b - 250, b)), transform: `scale(${0.7 + 0.3 * p})` }}>
          <span style={{ display: "inline-block", background: x.bg, color: x.fg, fontWeight: 800, fontSize: 60, padding: "14px 44px", borderRadius: 999, boxShadow: "0 14px 34px rgba(0,0,0,0.3)" }}>{x.s}</span>
        </div>
      );
    })}
  </>
);

// Kartu penutup baku: tanda songke, nama, baris kecil.
const Penutup = ({ ms }: { ms: number }) => {
  const a = pop(ms, DUR_MS, 13, 100);
  const b = pop(ms, DUR_MS + 330, 13, 100);
  const c = pop(ms, DUR_MS + 730, 13, 100);
  return (
    <AbsoluteFill style={{ opacity: prog(ms, DUR_MS, DUR_MS + 450), background: "radial-gradient(circle at 50% 46%, #FFF8EA, #EBD9B8)", justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 34 }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * a})`, opacity: a }}>
        <Mark size={210} />
      </div>
      <div style={{ fontFamily: LORA, fontWeight: 700, fontSize: 118, color: "#2A1D18", opacity: b }}>Ivanovich</div>
      <div style={{ fontFamily: LORA, fontWeight: 600, fontSize: 46, color: "#A3321F", opacity: c }}>RD Frederik Ivan Haryanto</div>
    </AbsoluteFill>
  );
};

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
  { id: "k1", a: t(6.2), b: t(17.8), bg: 4, node: (ms, a) => <K1 ms={ms} a={a} /> },
  { id: "k2", a: t(21.5), b: t(29.0), bg: 3, node: (ms, a) => <K2 ms={ms} a={a} /> },
  { id: "k3", a: t(53.0), b: t(66.2), bg: 1, node: (ms, a) => <K3 ms={ms} a={a} /> },
];
const ILUS: Sisip[] = cues.ilus
  .filter((x) => x.a !== undefined)
  .map((x, i) => ({ id: x.id, a: t(x.a), b: t(x.b), bg: i + 1, node: (ms: number, a: number) => <Ilus ms={ms} a={a} file={x.file} label={x.label} /> }));
const SISIP = [...KARTU, ...ILUS].sort((x, y) => x.a - y.a);

// ---------- caption ----------
type W = { t: string; a: number; b: number };
const KUNCI = /^(dashboard|merah|monetisasi|bonus|kualitas|berkualitas|algoritma|konten|audiens|pemirsa|berkarya|kopi|goreng|kolesterol|memikat|tuhan|sia)$/i;
const FIX: Record<string, string> = { senang: "senantiasa", memuatkan: "memberkati", ditahta: "ditata", berjeripaya: "berjerih payah", dimana: "di mana" };
const words: W[] = (kata as W[]).filter((w) => w.t !== "biasa").map((w) => {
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

// detik video asli tempat ukuran Romo berganti (awal kalimat); saat kopi dan pisang diangkat tetap lebar
const ZUM: [number, number][] = [[0, 1], [3.2, 1.12], [6.2, 1], [18, 1.12], [21.3, 1], [29, 1.1], [33, 1], [42, 1.12], [45, 1], [49, 1.1], [66, 1.12], [75.5, 1], [79, 1.12], [87, 1], [109, 1.1], [114, 1], [126, 1.1]];
const zum = (ms: number) => {
  const [mulai, z] = ZUM.reduce((p, x) => (ms >= t(x[0]) ? x : p), ZUM[0]);
  return z * (1 + 0.012 * c01((ms - t(mulai)) / 6000));
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  return (
    <AbsoluteFill style={{ background: "#202020" }}>
      <OffthreadVideo src={pub("romo.mp4")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover", transformOrigin: "50% 26%", transform: `scale(${zum(ms)})` }} />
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
      <Pil ms={ms} />
      {ms < DUR_MS && <Caption ms={ms} />}
      {ms >= DUR_MS && <Penutup ms={ms} />}
    </AbsoluteFill>
  );
};
