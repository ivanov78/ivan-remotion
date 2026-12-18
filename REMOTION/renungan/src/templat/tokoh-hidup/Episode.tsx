// Templat baku "Tokoh Hidup": tokoh kartun PNG transparan, tanpa latar bergambar, dengan animasi halus.
// Isi episode dari data.json (dibuat oleh tokoh-hidup.mjs). SFX dicampur terpisah lewat ffmpeg.
import { useEffect, useState } from "react";
import { Mark } from "../../shapes";
import { AbsoluteFill, Audio, Img, Sequence, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Kata = { t: string; startMs: number; endMs: number; tekan?: boolean };
export type Potong = { startMs: number; endMs: number; kata: Kata[] };
// jenis "tokoh": satu badan penuh, berdiri di lantai dengan bayangan, bernapas dari kaki.
// jenis "separuh": setengah badan (terpotong di tepi bawah gambar), di tengah area, bernapas dari dasar, tanpa bayangan lantai.
// jenis "benda": benda, grafik atau banyak elemen; melayang pelan dan miring sedikit.
export type Gambar = { file: string; w: number; h: number; jenis: "tokoh" | "separuh" | "benda" };
export type Efek = "motes" | "rays" | "hati";
export type Transisi = "tirai" | "lingkar" | "pita" | "hati" | "payung" | "tetes" | "tanpa";
// Benda SVG bergerak (payung, hujan, genangan, lampu...). svg = teks berkas; x,y = titik tengah di kanvas 1080x1920; w = lebar.
export type Benda = { file: string; svg: string; x: number; y: number; w: number; h: number; lapisan?: "belakang" | "depan"; opa?: [number, number]; zoom?: [number, number]; geser?: [number, number] };
export type Adegan = { id: string; startMs: number; endMs: number; gambar?: Gambar; palet?: number; benda?: Benda[]; balik?: boolean; efek?: Efek[]; transisi?: Transisi; potong: Potong[] };
export type Penutup = { nama: string; sub?: string; palet?: number };
export type Data = { id: string; rev: string; durationMs: number; closingFrames: number; penutup?: Penutup; teks?: "caption" | "kinetik"; warna: { latar: string; latar2: string; teks: string; aksen: string }; adegan: Adegan[] };

export const FPS = 30;
const F = (ms: number) => Math.round((ms * FPS) / 1000);
export const durasi = (d: Data) => F(d.durationMs) + d.closingFrames;
const AREA = { cx: 540, top: 200, bottom: 1320, lebar: 960 }; // area aman tokoh

const useFont = (url: string) => {
  const [h] = useState(() => delayRender("font"));
  useEffect(() => {
    new FontFace("LoraLocal", "url(" + url + ")", { weight: "200 900" })
      .load()
      .then((f) => {
        document.fonts.add(f);
        continueRender(h);
      })
      .catch(cancelRender);
  }, [h, url]);
};

const Caption = ({ a, ms, d }: { a: Adegan; ms: number; d: Data }) => {
  const p = a.potong.find((c) => ms >= c.startMs - 40 && ms < c.endMs + 120);
  if (!p) return null;
  const masuk = interpolate(ms, [p.startMs - 40, p.startMs + 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const keluar = interpolate(ms, [p.endMs - 100, p.endMs + 120], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300, opacity: masuk * keluar }}>
      <div style={{ width: 900, textAlign: "center", fontFamily: "LoraLocal, serif", fontWeight: 600, fontSize: 70, lineHeight: 1.25, color: d.warna.teks, transform: `translateY(${(1 - masuk) * 14}px)` }}>
        {p.kata.map((k, i) => {
          const aktif = ms >= k.startMs - 40 && ms < k.endMs + 60;
          return (
            <span key={i} style={{ color: aktif ? d.warna.aksen : d.warna.teks, opacity: ms >= k.startMs - 40 ? 1 : 0.38, transition: "none" }}>
              {k.t}{" "}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};


const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Teks kinetik: kata muncul satu per satu dengan pantulan pegas; kata penting lebih besar, beraksen, bergaris kuas.
const Kinetik = ({ a, ms, frame, d }: { a: Adegan; ms: number; frame: number; d: Data }) => {
  const { fps } = useVideoConfig();
  const p = a.potong.find((c) => ms >= c.startMs - 40 && ms < c.endMs + 140);
  if (!p) return null;
  const keluar = interpolate(ms, [p.endMs - 100, p.endMs + 140], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tampil = p.kata.filter((k) => ms >= k.startMs - 50);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 250, opacity: keluar }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: "6px 22px", width: 940, transform: `scale(${0.97 + 0.03 * keluar})` }}>
        {tampil.map((k, i) => {
          const lf = Math.max(0, frame - F(k.startMs - 50 - a.startMs));
          const pop = spring({ frame: lf, fps, config: { damping: 10, stiffness: 190, mass: 0.7 } });
          const rot = (rnd(i + k.startMs) - 0.5) * 6;
          const ukuran = Math.min((k.tekan ? 100 : 74), 900 / Math.max(3.4, k.t.replace(/[^A-Za-z0-9]/g, "").length * 0.52));
          const garis = interpolate(lf, [3, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span
              key={k.startMs + k.t}
              style={{
                position: "relative",
                fontFamily: "LoraLocal, serif",
                fontWeight: k.tekan ? 800 : 600,
                fontStyle: k.tekan ? "italic" : "normal",
                fontSize: ukuran,
                lineHeight: 1.12,
                color: k.tekan ? d.warna.aksen : d.warna.teks,
                transform: `translateY(${(1 - pop) * 46}px) rotate(${rot * pop}deg) scale(${0.5 + 0.5 * pop})`,
                opacity: Math.min(1, pop * 1.7),
                textShadow: "0 3px 0 rgba(255,248,234,0.9)",
              }}
            >
              {k.t}
              {k.tekan ? (
                <svg viewBox="0 0 100 12" preserveAspectRatio="none" style={{ position: "absolute", left: "-4%", bottom: "-0.12em", width: "108%", height: "0.22em", overflow: "visible" }}>
                  <path d="M2 7 C 20 1, 38 12, 56 6 S 88 2, 98 7" fill="none" stroke={d.warna.aksen} strokeWidth="5" strokeLinecap="round" strokeDasharray="110" strokeDashoffset={110 * (1 - garis)} opacity={0.75} />
                </svg>
              ) : null}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Motion graphics ringan dari kode (tanpa berkas): kilau melayang, berkas cahaya, hati naik.
const Motes = ({ frame }: { frame: number }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: 22 }, (_, i) => {
      const x = rnd(i + 1) * 1080;
      const lambat = 0.5 + rnd(i + 40) * 0.9;
      const y = 1500 - ((frame * lambat * 1.4 + rnd(i + 9) * 1500) % 1500);
      const r = 3 + rnd(i + 70) * 6;
      const kedip = 0.35 + 0.65 * Math.abs(Math.sin(frame / (14 + rnd(i) * 14) + i));
      return <div key={i} style={{ position: "absolute", left: x + Math.sin(frame / 30 + i) * 22, top: y + 140, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,232,160,0.95), rgba(255,210,110,0))", opacity: kedip * 0.8 }} />;
    })}
  </AbsoluteFill>
);

const Rays = ({ frame }: { frame: number }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: -120 + i * 130,
          top: -240,
          width: 150,
          height: 2000,
          transformOrigin: "50% 0%",
          transform: `rotate(${-24 + i * 6 + Math.sin(frame / 70 + i) * 3}deg)`,
          background: "linear-gradient(180deg, rgba(255,205,110,0.9), rgba(255,205,110,0))",
          opacity: 0.42 + 0.2 * Math.sin(frame / 40 + i * 1.7),
          filter: "blur(18px)",
        }}
      />
    ))}
  </AbsoluteFill>
);

const Hati = ({ frame }: { frame: number }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: 7 }, (_, i) => {
      const lf = (frame + i * 17) % 120;
      const naik = lf * 6.5;
      const x = 180 + rnd(i + 3) * 720 + Math.sin(lf / 9 + i) * 26;
      const o = Math.min(1, lf / 12) * Math.max(0, 1 - lf / 120);
      const sz = 34 + rnd(i + 11) * 30;
      return (
        <svg key={i} viewBox="0 0 24 24" width={sz} height={sz} style={{ position: "absolute", left: x, top: 1250 - naik, opacity: o * 0.85, transform: `rotate(${Math.sin(lf / 11 + i) * 14}deg)` }}>
          <path d="M12 21 C 4 14, 2 9.5, 5.5 6.5 C 8 4.5, 11 5.5, 12 8 C 13 5.5, 16 4.5, 18.5 6.5 C 22 9.5, 20 14, 12 21 Z" fill="#E4573D" stroke="#9E2F23" strokeWidth="1" />
        </svg>
      );
    })}
  </AbsoluteFill>
);

// Latar bersih per adegan: gradien lembut, tiga gumpalan cahaya yang hanyut pelan, cakram halo di belakang tokoh.
const PALET = [
  { a: "#FFE9D2", b: "#F7C9A4", blob: "#FFB88A", blob2: "#FFF3E0", halo: "#FFF8EE" }, // persik
  { a: "#FFF2CC", b: "#F5D88C", blob: "#F2B84B", blob2: "#FFFBEA", halo: "#FFFCF0" }, // emas
  { a: "#FBE0DC", b: "#EFB3B0", blob: "#E98F8A", blob2: "#FFF1EF", halo: "#FFF6F4" }, // mawar
  { a: "#E6EFD9", b: "#BFD6A3", blob: "#93BB76", blob2: "#F6FAEE", halo: "#FAFDF4" }, // sirih
  { a: "#E3EDF5", b: "#B7CFE3", blob: "#86AFD0", blob2: "#F3F8FC", halo: "#FAFCFE" }, // langit
  { a: "#F6E3D3", b: "#E0B596", blob: "#C98862", blob2: "#FDF3EA", halo: "#FFF9F3" }, // tanah
  { a: "#C4D4E6", b: "#7C9BBE", blob: "#5F82AB", blob2: "#E4EDF7", halo: "#EDF3FA" }, // 6 malam biru
  { a: "#D6DCE2", b: "#9AA7B5", blob: "#7C8CA0", blob2: "#EEF1F4", halo: "#F4F6F8" }, // 7 mendung
  { a: "#C9D9E0", b: "#86A9B8", blob: "#5E8EA3", blob2: "#EAF3F6", halo: "#F2F8FA" }, // 8 teduh
  { a: "#FFE3B8", b: "#F2B56B", blob: "#E8903C", blob2: "#FFF1D6", halo: "#FFF8E6" }, // 9 hangat awal
  { a: "#FFEBC2", b: "#F7C766", blob: "#F2A93B", blob2: "#FFF6DA", halo: "#FFFBEC" }, // 10 emas
];
const Latar = ({ ix, frame, cy, halo }: { ix: number; frame: number; cy: number; halo: boolean }) => {
  const c = PALET[ix % PALET.length];
  const t = frame / 30;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(170deg, ${c.a} 0%, ${c.b} 100%)` }} />
      {[
        { x: 120, y: 260, r: 520, c: c.blob, ph: 0 },
        { x: 960, y: 980, r: 620, c: c.blob2, ph: 2 },
        { x: 260, y: 1560, r: 560, c: c.blob, ph: 4 },
      ].map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x - b.r / 2 + Math.sin(t * 0.5 + b.ph) * 46, top: b.y - b.r / 2 + Math.cos(t * 0.42 + b.ph) * 40, width: b.r, height: b.r, borderRadius: "50%", background: b.c, filter: "blur(90px)", opacity: 0.55 }} />
      ))}
      {halo ? (
        <>
          <div style={{ position: "absolute", left: 540 - 430, top: cy - 430, width: 860, height: 860, borderRadius: "50%", background: `radial-gradient(circle, ${c.halo} 0%, ${c.halo}CC 48%, ${c.halo}00 72%)` }} />
          <svg viewBox="0 0 860 860" width={860} height={860} style={{ position: "absolute", left: 110, top: cy - 430, transform: `rotate(${frame * 0.12}deg)` }}>
            <circle cx="430" cy="430" r="372" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="3" strokeDasharray="2 18" strokeLinecap="round" />
          </svg>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// Transisi: lapisan penutup yang menyapu layar tepat di batas adegan (menutup 7 bingkai, membuka 9 bingkai).
const KUNCI = ["#C9573B", "#F0B73E", "#7A2F3E"];
const TUTUP = 7;
const BUKA = 9;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const HATI = "M12 21 C 4 14, 2 9.5, 5.5 6.5 C 8 4.5, 11 5.5, 12 8 C 13 5.5, 16 4.5, 18.5 6.5 C 22 9.5, 20 14, 12 21 Z";
const Peralihan = ({ jenis, lf, warnaLega }: { jenis: Transisi; lf: number; warnaLega: string }) => {
  // lf: bingkai relatif terhadap batas adegan (negatif sebelum, positif sesudah)
  if (jenis === "tanpa" || lf < -TUTUP || lf > BUKA) return null;
  const tutup = lf <= 0;
  const p = ease(tutup ? (lf + TUTUP) / TUTUP : (lf) / BUKA); // 0..1 pada fase masing-masing
  if (jenis === "tirai") {
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {KUNCI.map((k, i) => {
          const tunda = i * 0.14;
          const q = Math.min(1, Math.max(0, (p - (tutup ? tunda : tunda * 0.6)) / (1 - tunda)));
          const x = tutup ? -130 + 130 * q : 130 * q;
          return <div key={i} style={{ position: "absolute", left: "-25%", top: "-20%", width: "150%", height: "140%", background: k, transform: `translateX(${x}%) skewX(-14deg)`, ...(i === 0 ? {} : {}) }} />;
        })}
        <div style={{ position: "absolute", inset: 0, background: warnaLega, opacity: 0 }} />
      </AbsoluteFill>
    );
  }
  if (jenis === "pita") {
    const n = 8;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {Array.from({ length: n }, (_, i) => {
          const dari = i % 2 === 0 ? -1 : 1;
          const q = Math.min(1, Math.max(0, (p - i * 0.05) / (1 - n * 0.05 + 0.05)));
          const x = tutup ? dari * (100 - 100 * q) : -dari * 100 * q;
          return <div key={i} style={{ position: "absolute", left: 0, top: (i * 100) / n + "%", width: "100%", height: 100 / n + 0.4 + "%", background: KUNCI[i % 3], transform: `translateX(${x}%)` }} />;
        })}
      </AbsoluteFill>
    );
  }
  if (jenis === "payung") {
    // kubah payung bergaris panel naik dari bawah menutup layar, lalu terus naik membuka
    const y = tutup ? 1900 - 2350 * p : -450 - 2300 * p;
    const warna = ["#C4452D", "#F0D9B5", "#E0A526", "#C4452D", "#F0D9B5", "#E0A526"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${y}px)` }}>
          <defs>
            <clipPath id="kubah"><path d="M -120 2500 L -120 520 Q 540 -420 1200 520 L 1200 2500 Z" /></clipPath>
          </defs>
          <g clipPath="url(#kubah)">
            {warna.map((c, i) => <polygon key={i} points={`540,-60 ${-420 + i * 320},2600 ${-100 + i * 320},2600`} fill={c} />)}
          </g>
          <path d="M -120 520 Q 540 -420 1200 520" fill="none" stroke="#2B1D18" strokeWidth="7" />
          <rect x="534" y="-90" width="12" height="90" fill="#2B1D18" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "tetes") {
    // deretan tetes air jatuh dari atas menutup layar, lalu terus jatuh membuka
    const n = 7;
    const biru = ["#1F5F7A", "#3E7FA8", "#9CC3E6"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {Array.from({ length: n }, (_, i) => {
          const tunda = ((i * 3) % n) * 0.06;
          const q = Math.min(1, Math.max(0, (p - tunda) / (1 - 0.4)));
          const y = tutup ? -105 + 105 * q : 105 * q;
          return <div key={i} style={{ position: "absolute", left: (i * 100) / n - 1 + "%", top: 0, width: 100 / n + 2 + "%", height: "104%", background: biru[i % 3], borderRadius: "0 0 400px 400px", transform: `translateY(${y}%)` }} />;
        })}
      </AbsoluteFill>
    );
  }
  // lingkar dan hati: bentuk membesar menutup, lalu lubang bentuk membesar membuka
  const R = 1650;
  const lingkar = jenis === "lingkar";
  const ukuran = tutup ? p : p;
  const bentuk = (sc: number, fill: string, key: string) =>
    lingkar ? <circle key={key} cx={540} cy={1000} r={Math.max(0.01, sc * R)} fill={fill} /> : <g key={key} transform={`translate(540 1000) scale(${Math.max(0.01, sc * 150)}) translate(-12 -12.5)`}><path d={HATI} fill={fill} /></g>;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <mask id="lubang">
            <rect width="1080" height="1920" fill="#fff" />
            {bentuk(ukuran, "#000", "m")}
          </mask>
        </defs>
        {tutup ? (
          <>
            {bentuk(ukuran, jenis === "hati" ? "#C9573B" : "#7A2F3E", "a")}
            {bentuk(Math.max(0, ukuran - 0.12), jenis === "hati" ? "#E4573D" : "#C9573B", "b")}
          </>
        ) : (
          <>
            <rect width="1080" height="1920" fill={jenis === "hati" ? "#C9573B" : "#7A2F3E"} mask="url(#lubang)" />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};


// Benda SVG bergerak: berkas SVG dimasukkan sebagai teks, bagian bernama (id) digerakkan lewat CSS per bingkai.
const nama = (f: string) => f.replace(/\.svg$/, "");
const sinp = (x: number) => Math.sin(x);
const cssBenda = (n: string, k: string, t: number, durT: number) => {
  const fb = "transform-box:fill-box;transform-origin:center;";
  const r: string[] = [];
  const s = (sel: string, rules: string) => r.push(`.${k} ${sel}{${rules}}`);
  if (n === "payung-terbuka" || n === "payung-lelah") {
    for (let i = 1; i <= 3; i++) {
      const ph = (t * 0.85 + i * 0.31) % 1;
      const o = ph < 0.12 ? ph / 0.12 : 1 - Math.max(0, (ph - 0.72) / 0.28);
      s("#tetes" + i, `${fb}transform:translateY(${(ph * ph * 150).toFixed(1)}px);opacity:${o.toFixed(2)};`);
    }
    s("#kering", `${fb}opacity:${(0.3 + 0.1 * sinp(t * 2)).toFixed(2)};`);
  }
  if (n === "genangan") {
    for (let i = 1; i <= 3; i++) {
      const ph = (t * 0.7 + i * 0.33) % 1;
      s("#riak" + i, `${fb}transform:scale(${(0.35 + 1.0 * ph).toFixed(3)});opacity:${((1 - ph) * 0.95).toFixed(2)};`);
    }
  }
  if (n === "lampu-teras") {
    s("#cahaya", `transform-box:fill-box;transform-origin:50% 0%;opacity:${(0.82 + 0.18 * sinp(t * 2.3) * sinp(t * 0.7 + 1)).toFixed(3)};transform:scale(${(1 + 0.025 * sinp(t * 1.4)).toFixed(3)});`);
    s("#lampu", `transform-box:fill-box;transform-origin:50% 0%;transform:rotate(${(1.4 * sinp(t * 1.1)).toFixed(2)}deg);`);
  }
  if (n === "hujan") {
    r.push(`.${k} svg path,.${k} svg g{stroke:#F2F8FF;}`);
  }
  return r.join("");
};
const SvgBenda = ({ b, i, frame, durF, ix }: { b: Benda; i: number; frame: number; durF: number; ix: number }) => {
  const { fps } = useVideoConfig();
  const n = nama(b.file);
  const k = "bd" + ix + "x" + i;
  const t = frame / FPS;
  const prog = frame / Math.max(1, durF);
  const pop = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 12, stiffness: 110, mass: 0.9 } });
  const opa = b.opa ? b.opa[0] + (b.opa[1] - b.opa[0]) * prog : 1;
  const zoom = b.zoom ? b.zoom[0] + (b.zoom[1] - b.zoom[0]) * prog : 1;
  const gs = b.geser ? [b.geser[0] * prog, b.geser[1] * prog] : [0, 0];
  const payung = n.startsWith("payung");
  const goyang = payung ? 2.2 * sinp(t * 1.5) : 0;
  const naik = payung || n === "lampu-teras" || n === "bangku-teras" ? (1 - pop) * 40 : 0;
  const masuk = payung ? 0.9 + 0.1 * pop : 1;
  const kecil = n === "hujan";
  const kidal = (sel: string) => `.${k} ${sel}`;
  if (kecil) {
    // dua lapis ubin hujan: dekat cepat, jauh lambat; tiap lapis diulang vertikal tanpa sambungan
    const lapis = [
      { id: "lapis-jauh", v: 1050, sembunyi: "lapis-dekat", o: 0.8 },
      { id: "lapis-dekat", v: 1900, sembunyi: "lapis-jauh", o: 1 },
    ];
    return (
      <AbsoluteFill style={{ pointerEvents: "none", opacity: opa }}>
        {lapis.map((l, j) => {
          const off = (t * l.v) % 1920;
          return [0, -1920].map((dy, m) => (
            <div key={j + "-" + m} className={`${k}${j}${m}`} style={{ position: "absolute", left: 0, top: off + dy, width: 1080, height: 1920, opacity: l.o }} dangerouslySetInnerHTML={{ __html: `<style>.${k}${j}${m} svg{width:100%;height:100%;display:block}.${k}${j}${m} #${l.sembunyi}{display:none}.${k}${j}${m} #${l.id}{stroke:#F2F8FF}</style>` + b.svg }} />
          ));
        })}
      </AbsoluteFill>
    );
  }
  const berpijak = n === "lampu-teras" || n === "bangku-teras" || n === "payung-tertutup";
  return (
    <>
    {berpijak ? <div style={{ position: "absolute", left: b.x - b.w * 0.36, top: b.y + b.h / 2 - 22, width: b.w * 0.72, height: 34, borderRadius: "50%", background: "rgba(30,22,28,0.22)", filter: "blur(11px)", opacity: opa * Math.min(1, pop * 1.6) }} /> : null}
    <div
      className={k}
      style={{
        position: "absolute",
        left: b.x - b.w / 2 + gs[0],
        top: b.y - b.h / 2 + naik + gs[1],
        width: b.w,
        height: b.h,
        opacity: opa * Math.min(1, pop * 1.6),
        transformOrigin: payung ? "50% 92%" : "50% 100%",
        transform: `scale(${masuk * zoom}) rotate(${goyang}deg)`,
        filter: "drop-shadow(0 12px 16px rgba(30,20,20,0.18))",
      }}
      dangerouslySetInnerHTML={{ __html: `<style>${kidal("svg")}{width:100%;height:100%;display:block}${cssBenda(n, k, t, durF / FPS)}</style>` + b.svg }}
    />
    </>
  );
};

const Tokoh = ({ a, frame, durF, d }: { a: Adegan; frame: number; durF: number; d: Data }) => {
  const { fps } = useVideoConfig();
  const g = a.gambar!;
  const skala0 = Math.min(AREA.lebar / g.w, (AREA.bottom - AREA.top) / g.h);
  const w = g.w * skala0;
  const h = g.h * skala0;
  const tokoh = g.jenis === "tokoh";
  const bernapas = g.jenis !== "benda";
  const lantai = AREA.bottom;
  const top = tokoh ? lantai - h : (AREA.top + AREA.bottom) / 2 - h / 2;
  // masuk: pantulan pegas kecil
  const pop = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 11, stiffness: 120, mass: 0.8 } });
  const masuk = 0.86 + 0.14 * pop;
  const naik = (1 - pop) * 50;
  // peralihan antaradegan ditangani lapisan Transisi; di sini hanya muncul halus
  const keluar = interpolate(frame, [0, 4], [0, 1], { extrapolateRight: "clamp" });
  const t = frame / FPS;
  // napas dan goyang halus (amplitudo kecil sengaja)
  const napas = bernapas ? 1 + 0.012 * Math.sin(t * 2.2) : 1;
  const goyang = (bernapas ? 0.9 : 1.6) * Math.sin(t * 1.3);
  const melayang = tokoh ? 0 : g.jenis === "separuh" ? 5 * Math.sin(t * 1.1) : 16 * Math.sin(t * 1.6);
  const dorong = 1 + 0.035 * (frame / Math.max(1, durF)); // dorongan kamera sangat pelan
  const bayang = tokoh ? 1 - 0.04 * Math.sin(t * 2.2) : 0.82 + 0.1 * Math.sin(t * 1.6 + Math.PI);
  return (
    <AbsoluteFill style={{ transform: `scale(${dorong})`, transformOrigin: "50% 60%", opacity: keluar }}>
      <div style={{ position: "absolute", left: AREA.cx - w * 0.38, top: lantai - 18, width: w * 0.76, height: 40, borderRadius: "50%", background: "rgba(43,25,20,0.20)", filter: "blur(12px)", transform: `scale(${bayang * masuk})`, opacity: tokoh ? 1 : g.jenis === "separuh" ? 0 : 0.8 }} />
      <Img
        src={staticFile("produksi/" + d.id + "/kartun/" + g.file)}
        style={{
          position: "absolute",
          left: AREA.cx - w / 2,
          top: top + naik + melayang,
          width: w,
          height: h,
          transformOrigin: tokoh ? "50% 100%" : "50% 55%",
          transform: `${a.balik ? "scaleX(-1) " : ""}scale(${masuk}) scaleY(${napas}) rotate(${goyang}deg)`,
          filter: "drop-shadow(0 10px 14px rgba(40,20,15,0.18))",
          ...(g.jenis === "separuh" ? { WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 74%, transparent 100%)", maskImage: "linear-gradient(180deg, #000 0%, #000 74%, transparent 100%)" } : {}),
        }}
      />
    </AbsoluteFill>
  );
};

const Shot = ({ a, d, ix }: { a: Adegan; d: Data; ix: number }) => {
  const frame = useCurrentFrame();
  const ms = a.startMs + (frame * 1000) / FPS;
  const durF = Math.max(1, F(a.endMs - a.startMs));
  const g = a.gambar;
  const skala0 = g ? Math.min(AREA.lebar / g.w, (AREA.bottom - AREA.top) / g.h) : 1;
  const h = g ? g.h * skala0 : 0;
  const cy = !g ? 760 : g.jenis === "tokoh" ? AREA.bottom - h / 2 : (AREA.top + AREA.bottom) / 2;
  const lapisBenda = (l: "belakang" | "depan") => (a.benda ?? []).map((b, i) => ((b.lapisan ?? "belakang") === l ? <SvgBenda key={i} b={b} i={i} frame={frame} durF={durF} ix={ix} /> : null));
  return (
    <AbsoluteFill>
      <Latar ix={a.palet ?? ix} frame={frame} cy={cy} halo={!!g} />
      {a.efek?.includes("rays") ? <Rays frame={frame} /> : null}
      {lapisBenda("belakang")}
      {g ? <Tokoh a={a} frame={frame} durF={durF} d={d} /> : null}
      {lapisBenda("depan")}
      {a.efek?.includes("motes") ? <Motes frame={frame} /> : null}
      {a.efek?.includes("hati") ? <Hati frame={frame} /> : null}
      {d.teks === "kinetik" ? <Kinetik a={a} ms={ms} frame={frame} d={d} /> : <Caption a={a} ms={ms} d={d} />}
    </AbsoluteFill>
  );
};

// Kartu penutup: tanda songke, nama, dan baris kecil di bawahnya, muncul sesudah adegan terakhir memudar.
const KartuPenutup = ({ d, lf }: { d: Data; lf: number }) => {
  const { fps } = useVideoConfig();
  const pn = d.penutup!;
  const masuk = (tunda: number) => spring({ frame: Math.max(0, lf - tunda), fps, config: { damping: 13, stiffness: 100, mass: 0.9 } });
  const a = masuk(0);
  const b = masuk(10);
  const c = masuk(22);
  const fade = interpolate(lf, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Latar ix={pn.palet ?? 10} frame={lf} cy={900} halo />
      <Motes frame={lf} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 34, paddingBottom: 60 }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * a}) rotate(${(1 - a) * -12}deg)`, opacity: a, filter: "drop-shadow(0 14px 18px rgba(60,30,20,0.25))" }}>
          <Mark size={210} />
        </div>
        <div style={{ fontFamily: "LoraLocal, serif", fontWeight: 800, fontSize: 118, color: d.warna.teks, opacity: b, transform: `translateY(${(1 - b) * 30}px)`, letterSpacing: 1 }}>{pn.nama}</div>
        {pn.sub ? (
          <div style={{ fontFamily: "LoraLocal, serif", fontWeight: 600, fontStyle: "italic", fontSize: 46, color: d.warna.aksen, opacity: c, transform: `translateY(${(1 - c) * 20}px)` }}>{pn.sub}</div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const TokohHidup = ({ data: d }: { data: Data }) => {
  const frame = useCurrentFrame();
  const total = durasi(d);
  useFont(staticFile("produksi/" + d.id + "/" + d.rev + "/Lora.woff2"));
  const out = interpolate(frame, [total - 45, total - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const habis = F(d.durationMs);
  const adegOut = d.penutup ? interpolate(frame, [habis + 6, habis + 34], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const kartuOut = d.penutup ? interpolate(frame, [total - 16, total - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return (
    <AbsoluteFill style={{ background: d.warna.latar }}>
      <Audio src={staticFile("produksi/" + d.id + "/narasi.wav")} />
      {d.penutup && frame >= habis + 30 ? (
        <AbsoluteFill style={{ opacity: kartuOut }}>
          <KartuPenutup d={d} lf={frame - habis - 30} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ opacity: d.penutup ? adegOut : out }}>
        {d.adegan.map((a, i) => {
          const from = F(a.startMs);
          const end = i === d.adegan.length - 1 ? total : F(d.adegan[i + 1].startMs);
          return (
            <Sequence key={a.id} from={from} durationInFrames={Math.max(1, end - from)}>
              <Shot a={a} d={d} ix={i} />
            </Sequence>
          );
        })}
        {d.adegan.slice(1).map((a, k) => {
          const batas = F(a.startMs);
          return <Peralihan key={a.id} jenis={a.transisi ?? (["hati", "tirai", "lingkar", "pita"] as Transisi[])[k % 4]} lf={frame - batas} warnaLega={d.warna.latar} />;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
