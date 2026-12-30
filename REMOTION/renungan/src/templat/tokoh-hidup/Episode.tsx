// Templat baku "Tokoh Hidup": tokoh kartun PNG transparan, tanpa latar bergambar, dengan animasi halus.
// Isi episode dari data.json (dibuat oleh tokoh-hidup.mjs). SFX dicampur terpisah lewat ffmpeg.
import { cssKomik, HiasanKomik, PeralihanKomik } from "./DomiKomik";
import { cssPangkat, HiasanPangkat } from "./PangkatKomik";
import { cssKolekte, HiasanKolekte } from "./KolekteKomik";
import { cssNovena, HiasanNovena } from "./NovenaKomik";
import { cssLupa, HiasanLupa, PeralihanLupa } from "./LupaKomik";
import { cssRamal, HiasanRamal, PeralihanRamal } from "./RamalKomik";
import { cssMisa, HiasanMisa, PeralihanMisa } from "./MisaKomik";
import { cssPanen, HiasanPanen, PeralihanPanen } from "./PanenKomik";
import { cssJendela, HiasanJendela, PeralihanJendela } from "./JendelaKomik";
import { cssDengar, HiasanDengar, PeralihanDengar } from "./DengarKomik";
import { cssGosip, HiasanGosip, PeralihanGosip } from "./GosipKomik";
import { cssEmber, HiasanEmber, PeralihanEmber } from "./KepitingEmber";
import { useEffect, useState } from "react";
import { Mark } from "../../shapes";
import { Berita, Hujan, PeralihanGua, cssGua } from "./GuaNatal";
import { Hiasan, LatarLukis, Para, PeralihanPulang, Tirai, cssPulang, kamera, type Kam, type Pelaku } from "./PulangJalan";
import { HiasanPisang, PeralihanPisang, cssPisang } from "./PisangKarbitan";
import { HiasanDapur, PeralihanDapur, cssDapur } from "./DapurPeriksa";
import { HiasanHidup, PeralihanHidup, cssHidup } from "./HidupPintu";
import { AbsoluteFill, Audio, Img, Sequence, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Kata = { t: string; startMs: number; endMs: number; tekan?: boolean };
export type Potong = { startMs: number; endMs: number; kata: Kata[] };
// jenis "tokoh": satu badan penuh, berdiri di lantai dengan bayangan, bernapas dari kaki.
// jenis "separuh": setengah badan (terpotong di tepi bawah gambar), di tengah area, bernapas dari dasar, tanpa bayangan lantai.
// jenis "benda": benda, grafik atau banyak elemen; melayang pelan dan miring sedikit.
export type Klip = { dir: string; sekali?: boolean; bolak?: boolean; n: number; x: number; y: number; w: number; h: number };
export type Gambar = { file: string; w: number; h: number; jenis: "tokoh" | "separuh" | "benda"; klip?: Klip };
export type Efek = "motes" | "rays" | "hati" | "bulu";
export type Transisi = "tirai" | "lingkar" | "pita" | "hati" | "payung" | "tetes" | "sobek" | "hapus" | "serut" | "koran" | "pintu" | "bulu" | "cahaya" | "piring" | "taplak" | "tuang" | "pesan" | "beku" | "uap" | "angin" | "daun" | "tunas" | "film" | "glitch" | "buku" | "bola" | "kabut" | "riak" | "tabrak" | "lensa" | "geser" | "piksel" | "nada" | "polaroid" | "tembus" | "ketuk" | "aduk" | "jahit" | "label" | "rem" | "pecah" | "kintsugi" | "serutkayu" | "lampu" | "mobil" | "cat" | "kursigeser" | "senja" | "bantal" | "bintang" | "turun" | "g-arus" | "g-jerami" | "g-tetes" | "g-selimut" | "g-kartu" | "g-hias" | "g-redup" | "g-tetesbesar" | "g-robek" | "g-lipat" | "g-cahaya" | "g-jejak" | `p-${string}` | `k-${string}` | `d-${string}` | `h-${string}` | `e-${string}` | `j-${string}` | "tanpa";
// Benda SVG bergerak (payung, hujan, genangan, lampu...). svg = teks berkas; x,y = titik tengah di kanvas 1080x1920; w = lebar.
export type Benda = { file: string; svg: string; x: number; y: number; w: number; h: number; lapisan?: "belakang" | "depan"; opa?: [number, number]; zoom?: [number, number]; geser?: [number, number]; rot?: number; tulis?: [number, number]; gosok?: number; getar?: number; buram?: number };
// Foto asli sebagai adegan. mode "kartu": kartu berbingkai di atas latar foto yang sama (buram, dilunakkan krem). mode "penuh": memenuhi layar.
// fokus = titik minat (0..1) untuk potongan dan arah zoom; fokus2 = titik tujuan, kamera menyapu dari fokus ke fokus2 selama adegan; zoom = [awal, akhir]; geser = [x, y] persen ukuran kartu; miring = derajat awal kartu saat masuk.
// Tangkapan layar: penanda kuning menyapu persegi (x,y,w,h pecahan 0..1 dari gambar) mulai detik ke-`mulai` selama `lama` detik.
export type Sorot = { x: number; y: number; w: number; h: number; mulai: number; lama?: number };
export type Foto = { file: string; w: number; h: number; mode?: "kartu" | "penuh" | "tangkapan"; sorot?: Sorot[]; rasio?: number; fokus?: [number, number]; fokus2?: [number, number]; zoom?: [number, number]; geser?: [number, number]; miring?: number };
export type Adegan = { latar?: string; tint?: string; kam?: Kam; pelaku?: Pelaku[]; hiasan?: string[]; warnaTeks?: string; berita?: boolean; hujan?: number; gelap?: number; skala?: number; dy?: number; id: string; startMs: number; endMs: number; foto?: Foto; gambar?: Gambar; palet?: number; benda?: Benda[]; balik?: boolean; efek?: Efek[]; transisi?: Transisi; koran?: string; titik?: [number, number]; potong: Potong[] };
// efek teks sesuai arti kata; hanya dipakai bila data.efekKata ada (sekaligus membuat teks selalu di tengah)
export type EfekKata = "retak" | "ketuk" | "dobrak" | "buka" | "napas" | "gema" | "lunglai" | "cahaya";
export type Penutup = { nama: string; sub?: string; palet?: number };
export type Data = { id: string; rev: string; durationMs: number; closingFrames: number; penutup?: Penutup; kertas?: boolean; teks?: "caption" | "kinetik"; kotakMs?: number[]; efekKata?: Record<string, EfekKata>; paralaks?: boolean; warna: { latar: string; latar2: string; teks: string; aksen: string }; adegan: Adegan[] };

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
          const kot = !!d.kotakMs?.some((m) => Math.abs(m - k.startMs) <= 40); // kotak kuning pada kata kunci (hanya bila data.kotakMs ada)
          return (
            <span key={i} style={kot ? { color: "#161616", background: "#FFD600", fontWeight: 800, padding: "0 14px", margin: "0 3px", borderRadius: 14, display: "inline-block", boxShadow: "0 6px 16px rgba(60,40,0,0.25)", opacity: ms >= k.startMs - 40 ? 1 : 0.45 } : { color: aktif ? d.warna.aksen : d.warna.teks, opacity: ms >= k.startMs - 40 ? 1 : 0.38, transition: "none" }}>
              {k.t}{kot ? "" : " "}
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
  // semua kata ditata sejak awal (kata belum muncul transparan) agar kata lain tidak bergeser dan saling menimpa
  const tampil = p.kata;
  // mode tengah: semua kata sudah terlihat samar lalu menyala, jadi baris selalu tampak seimbang di tengah
  const tengah = !!d.efekKata;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: (d as { teksBawah?: number }).teksBawah ?? 250, opacity: keluar }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: "6px 20px", width: 940, transform: `scale(${0.97 + 0.03 * keluar})` }}>
        {tampil.map((k, i) => {
          const sudah = ms >= k.startMs - 50;
          const lf = Math.max(0, frame - F(k.startMs - 50 - a.startMs));
          const pop = sudah ? spring({ frame: lf, fps, config: { damping: 14, stiffness: 190, mass: 0.7 } }) : 0;
          const rot = (rnd(i + k.startMs) - 0.5) * 6;
          const ukuran = Math.min((k.tekan ? 100 : 74), 900 / Math.max(3.4, k.t.replace(/[^A-Za-z0-9]/g, "").length * 0.52));
          const garis = interpolate(lf, [3, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const ef = d.efekKata?.[k.t.toLowerCase().replace(/[^a-z-]/g, "")];
          const tu = sudah ? (ms - k.startMs) / 1000 : -1; // detik sejak kata diucapkan
          const kot = !!d.kotakMs?.some((m) => Math.abs(m - k.startMs) <= 40); // kotak kuning pada kata kunci (hanya bila data.kotakMs ada)
          const red = (x: number) => (tu < 0 ? 0 : Math.exp(-tu * x));
          let tx = 0, ty = 0, sk = 1, ls = 0, sh = (d.warna as { bayang?: string }).bayang ?? "0 3px 0 rgba(255,248,234,0.9)", putar = 0;
          if (ef === "ketuk") tx = tu >= 0 && tu < 0.75 ? Math.sin(tu * 34) * 12 * red(3) : 0;
          if (ef === "dobrak") sk = 1 + 0.55 * red(9);
          if (ef === "buka") ls = tu < 0 ? 0 : 9 * Math.min(1, tu / 0.7);
          if (ef === "napas") sk = tu < 0 ? 1 : 1 + 0.05 * Math.sin(tu * 4);
          if (ef === "lunglai") {
            ty = tu < 0 ? 0 : 14 * Math.min(1, tu / 0.8);
            putar = tu < 0 ? 0 : 4 * Math.min(1, tu / 0.8);
          }
          if (ef === "cahaya" && tu >= 0) sh = `0 0 ${18 + 10 * Math.sin(tu * 3)}px rgba(255,190,70,0.95), 0 3px 0 rgba(255,248,234,0.9)`;
          return (
            <span
              key={k.startMs + k.t}
              style={{
                position: "relative",
                fontFamily: "LoraLocal, serif",
                fontWeight: k.tekan || kot ? 800 : 600,
                fontStyle: k.tekan && !kot ? "italic" : "normal",
                fontSize: ukuran,
                lineHeight: 1.12,
                color: kot ? "#161616" : k.tekan ? d.warna.aksen : d.warna.teks,
                display: "inline-block",
                margin: "0 6px",
                transform: tengah
                  ? `translate(${tx}px, ${ty + (sudah ? (1 - pop) * 14 : 0)}px) rotate(${putar}deg) scale(${sk * (sudah ? 0.94 + 0.06 * pop : 0.94)})`
                  : `translateY(${(1 - pop) * 46}px) rotate(${rot * pop}deg) scale(${Math.min(1.03, 0.5 + 0.5 * pop)})`,
                letterSpacing: ls,
                opacity: sudah ? Math.min(1, (tengah ? 0.2 : 0) + pop * 1.7) : tengah ? 0.2 : 0,
                textShadow: kot ? "none" : sh,
                ...(kot ? { background: "#FFD600", padding: "0 16px", borderRadius: 14, boxShadow: "0 6px 16px rgba(60,40,0,0.25)" } : {}),
              }}
            >
              {ef === "gema" && tu >= 0 && tu < 0.9 ? (
                [1, 2].map((n) => (
                  <span key={n} style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: (1 - tu / 0.9) * (0.5 / n), transform: `translateY(${-tu * 46 * n}px) scale(${1 + tu * 0.12 * n})` }}>{k.t}</span>
                ))
              ) : null}
              {k.t}
              {ef === "retak" && sudah ? (
                <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ position: "absolute", left: 0, top: "12%", width: "100%", height: "78%", overflow: "visible" }}>
                  <path d="M50 -4 L44 10 L55 18 L47 28 L53 44" fill="none" stroke="#FFF8EA" strokeWidth="3.4" strokeDasharray="90" strokeDashoffset={90 * (1 - Math.min(1, tu / 0.4))} />
                </svg>
              ) : null}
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

const BuluJatuh = ({ frame }: { frame: number }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: 9 }, (_, i) => {
      const lambat = 0.6 + rnd(i + 5) * 0.7;
      const y = -140 + ((frame * lambat * 2.2 + rnd(i + 2) * 1900) % 1900);
      const x = 80 + rnd(i + 11) * 920 + Math.sin(frame / (22 + i * 3) + i) * 70;
      const sk = 0.55 + rnd(i + 30) * 0.7;
      return (
        <svg key={i} viewBox="-40 -80 80 160" width={80 * sk} height={160 * sk} style={{ position: "absolute", left: x, top: y, transform: `rotate(${Math.sin(frame / 26 + i) * 55 + i * 40}deg)`, opacity: 0.9 }}>
          <path d="M0 -70 C 30 -36 30 36 0 74 C -30 36 -30 -36 0 -70 Z" fill={["#F0B73E", "#5FA8D3", "#FFF1CF"][i % 3]} stroke="#2B1D18" strokeWidth="3" />
          <path d="M0 -62 L0 80" stroke="#2B1D18" strokeWidth="3" opacity=".6" />
        </svg>
      );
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
  { a: "#FCF1D8", b: "#EFD9A8", blob: "#E6C685", blob2: "#FFF8E6", halo: "#FFFBF0" }, // 11 kertas krem
  { a: "#FFE4D2", b: "#F6BFA0", blob: "#EE9A74", blob2: "#FFF1E8", halo: "#FFF8F3" }, // 12 persik kertas
  { a: "#E2F1E0", b: "#B4D6B6", blob: "#84BB8B", blob2: "#F2FAF1", halo: "#F8FDF7" }, // 13 mint kertas
  { a: "#EBE2F5", b: "#C4B0DD", blob: "#A58BCB", blob2: "#F6F1FB", halo: "#FAF7FD" }, // 14 lilac kertas
  { a: "#DFEDF9", b: "#A6C7E6", blob: "#78A8D4", blob2: "#F1F7FC", halo: "#F8FBFE" }, // 15 biru kertas
  { a: "#1B2C4D", b: "#0B1428", blob: "#2F4F6A", blob2: "#24406B", halo: "#35557F" }, // 16 malam
  { a: "#141B2B", b: "#07090F", blob: "#1F2A44", blob2: "#1A2338", halo: "#2A3A5C" }, // 17 gelap
  { a: "#3A2A22", b: "#171017", blob: "#8A5A36", blob2: "#5A3A2A", halo: "#8C6436" }, // 18 hangat malam
];
const Latar = ({ ix, frame, cy, halo, garis }: { ix: number; frame: number; cy: number; halo: boolean; garis?: boolean }) => {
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
      {garis ? (
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.55 }}>
          {Array.from({ length: 30 }, (_, i) => <line key={i} x1="0" x2="1080" y1={150 + i * 62} y2={150 + i * 62} stroke="#7FA8D4" strokeWidth="2.4" />)}
          <line x1="130" x2="130" y1="0" y2="1920" stroke="#D96B6B" strokeWidth="3.4" />
        </svg>
      ) : null}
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

// Halaman koran (1080x1920): kepala koran, tajuk besar melintasi lipatan, foto halftone, kolom teks abu-abu.
const SOBEK_KORAN = (() => {
  const n = 48;
  const off = (i: number) => (rnd(i + 200) - 0.5) * 28;
  const kiri = Array.from({ length: n + 1 }, (_, i) => `${540 + off(i)}px ${(i * 1920) / n}px`).join(", ");
  const kanan = Array.from({ length: n + 1 }, (_, i) => `${20 + off(i)}px ${(i * 1920) / n}px`).join(", ");
  return [`polygon(0px 0px, ${kiri}, 0px 1920px)`, `polygon(${kanan}, 560px 1920px, 560px 0px)`];
})();
const HalamanKoran = ({ judul }: { judul?: string }) => {
  const baris = (judul ?? "KABAR DARI HATI").split("|");
  const kolom = [70, 400, 730];
  return (
    <g>
      <rect width="1080" height="1920" fill="#E7DDC6" />
      <rect width="1080" height="1920" fill="#F4ECD8" opacity=".55" />
      <rect x="30" y="30" width="1020" height="1860" fill="none" stroke="#2B1D18" strokeWidth="3" opacity=".8" />
      <text x="540" y="168" textAnchor="middle" fontFamily="LoraLocal, Georgia, serif" fontWeight="800" fontSize="132" fill="#2B1D18" letterSpacing="4">HARIAN HATI</text>
      <rect x="60" y="196" width="960" height="5" fill="#2B1D18" />
      <rect x="60" y="208" width="960" height="2" fill="#2B1D18" />
      <text x="70" y="250" fontFamily="LoraLocal, Georgia, serif" fontStyle="italic" fontSize="30" fill="#2B1D18">Edisi Menjelang Tahun Baru</text>
      <text x="1010" y="250" textAnchor="end" fontFamily="LoraLocal, Georgia, serif" fontSize="30" fill="#2B1D18">Rp 0,- • Gratis untuk jiwa</text>
      <rect x="60" y="270" width="960" height="3" fill="#2B1D18" />
      {baris.map((b, i) => (
        <text key={i} x="540" y={470 + i * 190} textAnchor="middle" fontFamily="LoraLocal, Georgia, serif" fontWeight="800" fontSize={Math.min(190, 940 / (b.length * 0.7))} fill="#1C1410" letterSpacing="2">{b}</text>
      ))}
      <rect x="60" y={470 + baris.length * 190 - 120} width="960" height="4" fill="#2B1D18" />
      <defs>
        <pattern id="halftone" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="4.6" fill="#2B1D18" /></pattern>
        <linearGradient id="pudar" x1="0" x2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
        <mask id="mHalf"><rect x="70" y="900" width="560" height="420" fill="url(#pudar)" /></mask>
      </defs>
      <rect x="70" y="900" width="560" height="420" fill="url(#halftone)" mask="url(#mHalf)" opacity=".85" />
      <rect x="70" y="900" width="560" height="420" fill="none" stroke="#2B1D18" strokeWidth="3" />
      {kolom.map((x, c) =>
        Array.from({ length: c === 0 ? 0 : 24 }, (_, i) => (
          <rect key={c + "-" + i} x={x + (c === 1 ? 260 : 0)} y={940 + i * 36} width={(c === 1 ? 270 : 280) * (0.55 + rnd(i + c * 31) * 0.45)} height="10" fill="#6B5E4B" opacity=".55" />
        )),
      )}
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={"b" + i} x={660 + (i % 2) * 0} y={900 + i * 36} width={360 * (0.6 + rnd(i + 5) * 0.4)} height="10" fill="#6B5E4B" opacity=".55" />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={"c" + i} x={70 + (i % 3) * 330} y={1400 + Math.floor(i / 3) * 56} width={290 * (0.5 + rnd(i + 70) * 0.5)} height="10" fill="#6B5E4B" opacity=".5" />
      ))}
      <text x="70" y="1780" fontFamily="LoraLocal, Georgia, serif" fontWeight="800" fontSize="58" fill="#2B1D18">Memaafkan ≠ kembali seperti dulu</text>
      <rect x="60" y="1800" width="960" height="3" fill="#2B1D18" />
    </g>
  );
};

// Transisi: lapisan penutup yang menyapu layar tepat di batas adegan (menutup 7 bingkai, membuka 9 bingkai).
const KUNCI = ["#C9573B", "#F0B73E", "#7A2F3E"];
const TUTUP = 7;
const BUKA = 9;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const HATI = "M12 21 C 4 14, 2 9.5, 5.5 6.5 C 8 4.5, 11 5.5, 12 8 C 13 5.5, 16 4.5, 18.5 6.5 C 22 9.5, 20 14, 12 21 Z";
const Peralihan = ({ jenis, lf, warnaLega, judul, idEp = "" }: { jenis: Transisi; lf: number; warnaLega: string; judul?: string; idEp?: string }) => {
  // lf: bingkai relatif terhadap batas adegan (negatif sebelum, positif sesudah)
  const DUR: Record<string, [number, number]> = { koran: [6, 15], pintu: [8, 17], bulu: [9, 15], cahaya: [7, 15], piring: [9, 17], taplak: [8, 15], tuang: [10, 18], pesan: [9, 15], beku: [10, 18], uap: [9, 17], angin: [9, 16], daun: [10, 19], tunas: [10, 18], film: [8, 15], glitch: [7, 13], buku: [10, 16], bola: [10, 17], kabut: [10, 18], riak: [9, 17], tabrak: [5, 12], lensa: [9, 14], geser: [8, 13], piksel: [8, 13], nada: [9, 15], polaroid: [10, 16], tembus: [6, 10], ketuk: [8, 14], aduk: [10, 16], jahit: [12, 15], label: [10, 14], rem: [9, 13], pecah: [8, 16], kintsugi: [12, 16], serutkayu: [10, 16], lampu: [9, 16], mobil: [8, 14], cat: [9, 15], kursigeser: [8, 14], senja: [9, 16], bantal: [8, 14], bintang: [9, 16], turun: [10, 16] };
  const TUT = DUR[jenis]?.[0] ?? TUTUP;
  const BUK = DUR[jenis]?.[1] ?? BUKA;
  if (jenis.startsWith("a-")) return <PeralihanMisa jenis={jenis} lf={lf} />;
  if (jenis.startsWith("s-")) return <PeralihanJendela jenis={jenis} lf={lf} />;
  if (jenis.startsWith("u-")) return <PeralihanDengar jenis={jenis} lf={lf} />;
  if (jenis.startsWith("b-")) return <PeralihanPanen jenis={jenis} lf={lf} />;
  if (jenis.startsWith("r-")) return <PeralihanRamal jenis={jenis} lf={lf} />;
  if (jenis.startsWith("t-")) return <PeralihanLupa jenis={jenis} lf={lf} />;
  if (jenis.startsWith("o-")) return <PeralihanGosip jenis={jenis} lf={lf} />;
  if (jenis.startsWith("j-")) return <PeralihanKomik jenis={jenis} lf={lf} />;
  if (jenis.startsWith("e-")) return <PeralihanEmber jenis={jenis} lf={lf} />;
  if (jenis.startsWith("h-")) return <PeralihanHidup jenis={jenis} lf={lf} id={idEp} />;
  if (jenis.startsWith("d-")) return <PeralihanDapur jenis={jenis} lf={lf} />;
  if (jenis.startsWith("k-")) return <PeralihanPisang jenis={jenis} lf={lf} />;
  if (jenis.startsWith("p-")) return <PeralihanPulang jenis={jenis} lf={lf} />;
  if (jenis.startsWith("g-")) return <PeralihanGua jenis={jenis} lf={lf} />;
  if (jenis === "tanpa" || lf < -TUT || lf > BUK) return null;
  const tutup = lf <= 0;
  const p = ease(tutup ? (lf + TUT) / TUT : (lf) / BUK); // 0..1 pada fase masing-masing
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
  if (jenis === "koran") {
    // selembar koran penuh menutup layar dari dua sisi, lalu terbelah di tengah dan kedua belahan menyingkir
    const x = tutup ? 100 - 100 * p : 100 * p;
    const rot = tutup ? 0 : p * 5;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {tutup ? null : <div style={{ position: "absolute", left: 520, top: 0, width: 40 * (1 - p), height: 1920, background: "linear-gradient(90deg, transparent, rgba(40,25,10,0.55), transparent)", opacity: 1 - p }} />}
        {[0, 1].map((sisi) => (
          <svg
            key={sisi}
            viewBox={sisi === 0 ? "0 0 560 1920" : "520 0 560 1920"}
            width={560}
            height={1920}
            style={{
              position: "absolute",
              left: sisi === 0 ? 0 : 520,
              top: 0,
              clipPath: SOBEK_KORAN[sisi],
              transformOrigin: sisi === 0 ? "0% 100%" : "100% 100%",
              transform: `translateX(${(sisi === 0 ? -1 : 1) * x * 1.0}%) rotate(${(sisi === 0 ? -1 : 1) * rot}deg)`,
              filter: "drop-shadow(0 0 26px rgba(40,25,10,0.45))",
            }}
          >
            <HalamanKoran judul={judul} />
          </svg>
        ))}
      </AbsoluteFill>
    );
  }
  if (jenis === "pintu") {
    // dua daun pintu kayu berayun menutup dari tepi luar; saat terbuka cahaya hangat membanjir lewat celah
    const lebarDaun = tutup ? p : 1 - p;
    const daun = (sisi: 0 | 1) => (
      <div
        key={sisi}
        style={{
          position: "absolute",
          top: 0,
          [sisi === 0 ? "left" : "right"]: 0,
          width: 540,
          height: 1920,
          transformOrigin: sisi === 0 ? "0% 50%" : "100% 50%",
          transform: `scaleX(${Math.max(0.001, lebarDaun)})`,
          background: "linear-gradient(90deg, #A8693F 0%, #8C5230 55%, #6F3F23 100%)",
          boxShadow: `${sisi === 0 ? "" : "-"}30px 0 60px rgba(40,20,5,0.5)`,
          borderRight: sisi === 0 ? "10px solid #2B1D18" : "none",
          borderLeft: sisi === 1 ? "10px solid #2B1D18" : "none",
          boxSizing: "border-box",
        }}
      >
        {[[150, 420], [650, 420], [150, 1000], [650, 560]].slice(0, 3).map(([y, h], i) => (
          <div key={i} style={{ position: "absolute", left: 90, right: 90, top: i === 2 ? 1000 : y, height: i === 2 ? 700 : h, border: "8px solid rgba(60,30,12,0.55)", borderRadius: 18, boxShadow: "inset 0 0 40px rgba(255,210,150,0.18)" }} />
        ))}
        <div style={{ position: "absolute", [sisi === 0 ? "right" : "left"]: 36, top: 930, width: 28, height: 28, borderRadius: "50%", background: "#FFE08A", border: "5px solid #2B1D18" }} />
      </div>
    );
    const celah = (1 - lebarDaun) * 1080;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {!tutup ? <div style={{ position: "absolute", left: 540 - celah / 2 - 60, top: 0, width: celah + 120, height: 1920, background: `radial-gradient(ellipse at 50% 50%, rgba(255,248,214,${0.95 * (1 - p)}) 0%, rgba(255,214,120,${0.7 * (1 - p)}) 45%, rgba(255,214,120,0) 100%)` }} /> : null}
        {daun(0)}
        {daun(1)}
      </AbsoluteFill>
    );
  }
  if (jenis === "bulu") {
    // pusaran bulu biru, emas dan krem menyapu layar dari kiri bawah ke kanan atas di atas kabut krem hangat
    const kabut = tutup ? p : 1 - p;
    const waktu = lf + TUT;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, rgba(255,246,220,${0.98 * kabut}) 0%, rgba(255,226,160,${0.9 * kabut}) 100%)` }} />
        {Array.from({ length: 34 }, (_, i) => {
          const dasar = rnd(i + 1);
          const t = (waktu * (0.9 + dasar * 0.7)) / (TUT + BUK) + rnd(i + 50) * 0.25 - 0.18;
          const x = -200 + t * 1500 + Math.sin(t * 9 + i) * 90;
          const y = 2000 - t * 2200 + Math.cos(t * 7 + i) * 80 + (rnd(i + 8) - 0.5) * 500;
          const sk = 0.8 + rnd(i + 20) * 1.5;
          const warna = ["#5FA8D3", "#F0B73E", "#FFF1CF", "#E98F8A"][i % 4];
          return (
            <svg key={i} viewBox="-40 -80 80 160" width={80 * sk} height={160 * sk} style={{ position: "absolute", left: x, top: y, transform: `rotate(${-40 + Math.sin(t * 8 + i) * 50 + dasar * 80}deg)`, opacity: Math.min(1, Math.max(0, t * 5)) * Math.min(1, Math.max(0, (1.05 - t) * 5)) }}>
              <path d="M0 -70 C 30 -36 30 36 0 74 C -30 36 -30 -36 0 -70 Z" fill={warna} stroke="#2B1D18" strokeWidth="3" />
              <path d="M0 -62 L0 80" stroke="#2B1D18" strokeWidth="3" opacity=".6" />
              <path d="M0 -30 L18 -48 M0 -6 L22 -26 M0 18 L20 0 M0 -30 L-18 -48 M0 -6 L-22 -26 M0 18 L-20 0" stroke="#FFFFFF" strokeWidth="2" opacity=".55" />
            </svg>
          );
        })}
      </AbsoluteFill>
    );
  }
  if (jenis === "cahaya") {
    // gelembung cahaya emas dari tengah membesar menutup layar, lalu memudar dengan berkas sinar berputar dan kilau
    const ukuran = tutup ? p : 1;
    const op = tutup ? 1 : 1 - p;
    const R = ukuran * 1900;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none", opacity: op }}>
        <div style={{ position: "absolute", left: 540 - R, top: 960 - R, width: R * 2, height: R * 2, borderRadius: "50%", background: "radial-gradient(circle, #FFFDF0 0%, #FFEBB0 35%, #F7C766 70%, rgba(247,199,102,0.0) 100%)" }} />
        <svg viewBox="-540 -960 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${lf * 3}deg)`, opacity: 0.55 * (tutup ? p : 1) }}>
          {Array.from({ length: 12 }, (_, i) => <polygon key={i} points={`0,0 ${Math.cos((i * Math.PI) / 6 - 0.07) * 1500},${Math.sin((i * Math.PI) / 6 - 0.07) * 1500} ${Math.cos((i * Math.PI) / 6 + 0.07) * 1500},${Math.sin((i * Math.PI) / 6 + 0.07) * 1500}`} fill="#FFF4C8" />)}
        </svg>
        {Array.from({ length: 16 }, (_, i) => {
          const a = rnd(i + 3) * Math.PI * 2, d = 160 + rnd(i + 9) * 600 * (0.4 + p);
          const sz = 18 + rnd(i + 14) * 34;
          return <svg key={i} viewBox="-20 -20 40 40" width={sz} height={sz} style={{ position: "absolute", left: 540 + Math.cos(a) * d - sz / 2, top: 960 + Math.sin(a) * d - sz / 2, transform: `rotate(${lf * 6 + i * 20}deg) scale(${0.6 + 0.6 * Math.abs(Math.sin(lf / 4 + i))})` }}><path d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4Z" fill="#FFFFFF" stroke="#E0A526" strokeWidth="2" /></svg>;
        })}
      </AbsoluteFill>
    );
  }
  if (jenis === "piring") {
    // sebuah piring keramik berputar dari titik kecil membesar menutup layar (sendok dan garpu menyertai),
    // lalu dari tengahnya terbuka lubang yang melebar; bibir piring bercincin emas dan terakota menyapu keluar
    const R = tutup ? 60 + p * 1500 : 80 + p * 1700;
    const spin = lf * 9;
    const lubang = tutup ? 0 : R;
    const bunga = Array.from({ length: 12 }, (_, i) => i);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="-540 -960 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <mask id="lubangPiring"><rect x="-540" y="-960" width="1080" height="1920" fill="#fff" /><circle r={lubang} fill="#000" /></mask>
            <radialGradient id="sumurPiring" cx="50%" cy="42%" r="65%"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#FFF3DC" /><stop offset="1" stopColor="#EBD7B2" /></radialGradient>
          </defs>
          {tutup ? (
            <g>
              <circle r={R + 18} fill="#2B1D18" opacity=".18" transform="translate(0 22)" />
              <circle r={R} fill="#FFF8EA" stroke="#2B1D18" strokeWidth="6" />
              <circle r={R * 0.93} fill="none" stroke="#C9573B" strokeWidth={Math.max(4, R * 0.045)} />
              <circle r={R * 0.84} fill="none" stroke="#F0B73E" strokeWidth={Math.max(2, R * 0.012)} />
              <circle r={R * 0.74} fill="url(#sumurPiring)" stroke="#D8BE92" strokeWidth="3" />
              <g transform={`rotate(${spin})`}>
                {bunga.map((i) => <path key={i} transform={`rotate(${i * 30}) translate(0 ${-R * 0.885})`} d={`M0 ${-R * 0.03} L${R * 0.014} 0 L0 ${R * 0.03} L${-R * 0.014} 0Z`} fill="#F0B73E" />)}
                <path d={`M ${-R * 0.6} ${-R * 0.28} A ${R * 0.66} ${R * 0.66} 0 0 1 ${-R * 0.18} ${-R * 0.62}`} fill="none" stroke="#FFFFFF" strokeWidth={Math.max(3, R * 0.02)} strokeLinecap="round" opacity=".85" />
              </g>
              <g opacity={Math.min(1, p * 2) * (1 - p) * 1.6} transform={`translate(${-(1 - p) * 420 - 210} 0) rotate(${-16 + p * 10})`}>
                <path d="M0 -150 C 18 -150 22 -120 18 -92 L 12 -60 L 12 140 C 12 156 -12 156 -12 140 L -12 -60 L -18 -92 C -22 -120 -18 -150 0 -150Z" fill="#E9E2D3" stroke="#2B1D18" strokeWidth="5" />
              </g>
              <g opacity={Math.min(1, p * 2) * (1 - p) * 1.6} transform={`translate(${(1 - p) * 420 + 210} 0) rotate(${16 - p * 10})`}>
                <path d="M-18 -150 L-18 -70 C -18 -40 -10 -30 -10 -14 L -10 140 C -10 156 10 156 10 140 L 10 -14 C 10 -30 18 -40 18 -70 L 18 -150 M0 -150 L0 -60" fill="#E9E2D3" stroke="#2B1D18" strokeWidth="5" strokeLinejoin="round" />
              </g>
            </g>
          ) : (
            <g mask="url(#lubangPiring)">
              <rect x="-540" y="-960" width="1080" height="1920" fill="#FFF8EA" />
              <circle r="3000" fill="url(#sumurPiring)" />
            </g>
          )}
          {!tutup ? (
            <g>
              <circle r={lubang + 26} fill="none" stroke="#2B1D18" strokeWidth="6" opacity={1 - p} />
              <circle r={lubang + 14} fill="none" stroke="#C9573B" strokeWidth="22" opacity={1 - p * 0.9} />
              <circle r={lubang + 38} fill="none" stroke="#F0B73E" strokeWidth="7" opacity={1 - p} />
              <g transform={`rotate(${spin})`}>{bunga.map((i) => <circle key={i} cx={Math.cos((i * Math.PI) / 6) * (lubang + 64)} cy={Math.sin((i * Math.PI) / 6) * (lubang + 64)} r={7} fill="#FFFFFF" stroke="#E0A526" strokeWidth="3" opacity={1 - p} />)}</g>
            </g>
          ) : null}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "taplak") {
    // taplak meja kotak-kotak merah-krem ditarik melintang layar dari kanan ke kiri; tepinya bergelombang berumbai
    const maju = tutup ? 1 - p : -p; // 1 = di luar kanan, 0 = menutup, -1 = di luar kiri
    const x = maju * 1500;
    const gel = Array.from({ length: 21 }, (_, i) => {
      const yy = (i * 1920) / 20;
      const dx = Math.sin(i * 0.9 + lf * 0.55) * 46 + Math.sin(i * 2.1 - lf * 0.3) * 18;
      return `${-dx},${yy}`;
    });
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${x}px)` }}>
          <defs>
            <pattern id="kotakTaplak" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#FFF8EA" /><rect width="60" height="120" fill="#D9604A" opacity=".55" /><rect width="120" height="60" fill="#D9604A" opacity=".55" /></pattern>
            <linearGradient id="lipatTaplak" x1="0" x2="1"><stop offset="0" stopColor="#2B1D18" stopOpacity=".28" /><stop offset=".12" stopColor="#2B1D18" stopOpacity="0" /><stop offset=".55" stopColor="#FFFFFF" stopOpacity=".18" /><stop offset="1" stopColor="#2B1D18" stopOpacity=".25" /></linearGradient>
          </defs>
          <path d={`M ${gel.join(" L ")} L -1,1920 L 1700,1920 L 1700,0 Z`} fill="#2B1D18" opacity=".2" transform="translate(-30 0)" />
          <path d={`M ${gel.join(" L ")} L -1,1920 L 1700,1920 L 1700,0 Z`} fill="url(#kotakTaplak)" stroke="#2B1D18" strokeWidth="5" />
          <path d={`M ${gel.join(" L ")} L -1,1920 L 1700,1920 L 1700,0 Z`} fill="url(#lipatTaplak)" />
          {gel.map((g, i) => { const [gx, gy] = g.split(",").map(Number); return <circle key={i} cx={gx + 22} cy={gy} r={9} fill="#F0B73E" stroke="#2B1D18" strokeWidth="3" />; })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "tuang") {
    // kopi dituang dari bawah naik menutup layar (busa krema di permukaan), lalu menyurut ke bawah meneteskan tetes-tetes
    const lvl = tutup ? 1920 - p * 2150 : -230 + p * 2200; // y permukaan
    const gel = (x: number, ph: number) => Math.sin(x / 95 + lf * 0.55 + ph) * 26 + Math.sin(x / 41 - lf * 0.4) * 9;
    const pts = Array.from({ length: 28 }, (_, i) => `${(i * 1180) / 27 - 50},${lvl + gel((i * 1180) / 27, 0)}`).join(" L ");
    const tetes = tutup ? [] : Array.from({ length: 9 }, (_, i) => ({ x: 70 + i * 120 + (rnd(i + 3) - 0.5) * 60, pj: 40 + rnd(i + 9) * 260 * Math.min(1, p * 2.2) }));
    const hatiOp = Math.max(0, 1 - Math.abs(lf) / 6);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="kopiTuang" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6B3F22" /><stop offset=".25" stopColor="#4A2B18" /><stop offset="1" stopColor="#2A150B" /></linearGradient>
          </defs>
          <path d={`M -50,2300 L ${pts} L 1130,2300 Z`} fill="url(#kopiTuang)" />
          <path d={`M ${pts}`} fill="none" stroke="#F4DDB8" strokeWidth="34" strokeLinecap="round" opacity=".95" />
          <path d={`M ${pts}`} fill="none" stroke="#D9A66B" strokeWidth="14" strokeLinecap="round" transform="translate(0 30)" opacity=".8" />
          {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={40 + rnd(i + 1) * 1000} cy={lvl + 50 + rnd(i + 20) * 420} r={8 + rnd(i + 30) * 22} fill="none" stroke="#D9A66B" strokeWidth="4" opacity=".5" />)}
          {tetes.map((t, i) => <path key={i} d={`M ${t.x - 18},${lvl + 14} L ${t.x - 11},${lvl + t.pj} A 11 11 0 0 0 ${t.x + 11},${lvl + t.pj} L ${t.x + 18},${lvl + 14} Z`} fill="#4A2B18" />)}
          <g transform="translate(540 960)" opacity={hatiOp} >
            <circle r="230" fill="#E9CFA0" stroke="#F4DDB8" strokeWidth="10" opacity=".9" />
            <path d="M0 150 C -170 20 -140 -120 -60 -120 C -20 -120 0 -85 0 -55 C 0 -85 20 -120 60 -120 C 140 -120 170 20 0 150Z" fill="#FFF3DC" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "pesan") {
    // gelembung obrolan beraneka warna menyerbu dan bertumpuk menutup layar seperti notifikasi, lalu satu per satu meletus
    const q = tutup ? p : 1 - p;
    const N = 30;
    const warna = ["#FFFFFF", "#E98F6A", "#F0B73E", "#9CC3E6", "#FCE2C6", "#BFD9A4"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: "#F1E6D2", opacity: Math.min(1, Math.max(0, (q - 0.72) / 0.18)) }} />
        {Array.from({ length: N }, (_, i) => {
          const baris = Math.floor(i / 3), kol = i % 3;
          const x = 60 + kol * 330 + (rnd(i + 2) - 0.5) * 120, y = -20 + baris * 205 + (rnd(i + 12) - 0.5) * 60;
          const w = 400 + rnd(i + 5) * 120, h = 190 + rnd(i + 7) * 50;
          const delay = rnd(i + 31) * 0.5;
          const e = Math.min(1, Math.max(0, (q - delay * 0.55) / 0.42));
          const sk = e < 1 ? 1.12 - 0.12 * Math.cos(e * Math.PI) - (1 - e) * 1.0 : 1;
          const kanan = i % 2 === 0;
          return (
            <svg key={i} viewBox="0 0 520 260" width={w} height={h * 1.3} style={{ position: "absolute", left: x, top: y, transform: `scale(${Math.max(0, sk)}) rotate(${(rnd(i + 40) - 0.5) * 8}deg)`, transformOrigin: kanan ? "100% 100%" : "0% 100%", opacity: e > 0 ? 1 : 0 }}>
              <path d={kanan ? "M40 10 H 480 Q 510 10 510 40 V 170 Q 510 200 480 200 H 470 L 500 250 L 420 200 H 40 Q 10 200 10 170 V 40 Q 10 10 40 10Z" : "M40 10 H 480 Q 510 10 510 40 V 170 Q 510 200 480 200 H 100 L 20 250 L 50 200 H 40 Q 10 200 10 170 V 40 Q 10 10 40 10Z"} fill={warna[i % warna.length]} stroke="#2B1D18" strokeWidth="7" strokeLinejoin="round" />
              {i % 3 === 0 ? [0, 1, 2].map((k) => <circle key={k} cx={210 + k * 50} cy="105" r="14" fill="#2B1D18" opacity=".75" />) : <><rect x="50" y="62" width="320" height="18" rx="9" fill="#2B1D18" opacity=".28" /><rect x="50" y="102" width="250" height="18" rx="9" fill="#2B1D18" opacity=".2" /></>}
            </svg>
          );
        })}
        <svg viewBox="-60 -60 120 120" width={220} height={220} style={{ position: "absolute", left: 800, top: 70, transform: `scale(${0.2 + q * 1.1})`, opacity: Math.min(1, q * 3) * (1 - Math.max(0, q - 0.85) * 6) }}>
          <circle r="46" fill="#D9453B" stroke="#2B1D18" strokeWidth="6" />
          <circle r="12" fill="#fff" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "beku") {
    // embun beku merambat dari tepi ke tengah layar (kopi dingin); saat membuka, lubang hangat meleleh melebar dari tengah
    const r = tutup ? 1750 * (1 - p) : 1750 * p;
    const puncak = Array.from({ length: 64 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2;
      const rr = r * (i % 2 ? 1 + 0.10 * rnd(i + 3) : 1 - 0.04 * rnd(i + 9));
      return `${540 + Math.cos(a) * rr * 0.95},${960 + Math.sin(a) * rr * 1.25}`;
    }).join(" L ");
    const kristal = Array.from({ length: 18 }, (_, i) => {
      const a = rnd(i + 4) * Math.PI * 2, d = r * (0.9 + rnd(i + 6) * 0.25);
      return { x: 540 + Math.cos(a) * d * 0.95, y: 960 + Math.sin(a) * d * 1.25, s: 20 + rnd(i + 8) * 34, rot: rnd(i + 2) * 60 };
    });
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <mask id="lubangBeku"><rect width="1080" height="1920" fill="#fff" /><path d={`M ${puncak} Z`} fill="#000" /></mask>
            <linearGradient id="esBeku" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#EAF4FB" /><stop offset=".5" stopColor="#CFE4F3" /><stop offset="1" stopColor="#A9CBE4" /></linearGradient>
          </defs>
          <g mask="url(#lubangBeku)">
            <rect width="1080" height="1920" fill="url(#esBeku)" />
            {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M ${rnd(i + 1) * 1080},${rnd(i + 50) * 1920} l ${(rnd(i + 70) - 0.5) * 260},${(rnd(i + 90) - 0.5) * 260}`} stroke="#fff" strokeWidth="4" opacity=".6" />)}
          </g>
          <path d={`M ${puncak} Z`} fill="none" stroke={tutup ? "#FFFFFF" : "#FFD7A0"} strokeWidth={tutup ? 10 : 18} strokeLinejoin="round" opacity=".95" />
          {kristal.map((k, i) => (
            <g key={i} transform={`translate(${k.x} ${k.y}) rotate(${k.rot})`} opacity={0.9}>
              <path d={`M0 ${-k.s} V ${k.s} M${-k.s * 0.87} ${-k.s * 0.5} L ${k.s * 0.87} ${k.s * 0.5} M${-k.s * 0.87} ${k.s * 0.5} L ${k.s * 0.87} ${-k.s * 0.5}`} stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
              <circle r="6" fill="#fff" />
            </g>
          ))}
          {!tutup ? <circle cx="540" cy="960" r={r * 0.5} fill="#FFE9B0" opacity={0.35 * (1 - p)} /> : null}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "uap") {
    // gumpalan uap hangat menggulung dari bawah naik menutup layar, lalu terus naik dan menipis membuka adegan baru
    const y0 = tutup ? 2300 * (1 - p) : -2300 * p;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(255,248,234,${tutup ? p * 0.95 : (1 - p) * 0.95}), rgba(255,236,205,${tutup ? p * 0.95 : (1 - p) * 0.95}))` }} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${y0}px)`, filter: "blur(10px)" }}>
          <defs><radialGradient id="uapG"><stop offset="0" stopColor="#FFFFFF" stopOpacity="1" /><stop offset=".7" stopColor="#FFF4DD" stopOpacity=".85" /><stop offset="1" stopColor="#FFF4DD" stopOpacity="0" /></radialGradient></defs>
          {Array.from({ length: 22 }, (_, i) => {
            const cx = (i % 4) * 330 - 30 + (rnd(i + 3) - 0.5) * 160, cy = 700 + Math.floor(i / 4) * 330 + (rnd(i + 8) - 0.5) * 140 + Math.sin(lf * 0.3 + i) * 24;
            return <circle key={i} cx={cx} cy={cy} r={230 + rnd(i + 15) * 120} fill="url(#uapG)" />;
          })}
        </svg>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${y0 * 1.25}px)`, opacity: 0.8 }}>
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${120 + i * 170},2000 C ${60 + i * 170},1700 ${200 + i * 170},1500 ${120 + i * 170},1250 S ${60 + i * 170},850 ${130 + i * 170},650`} fill="none" stroke="#FFFFFF" strokeWidth="26" strokeLinecap="round" opacity=".7" />)}
        </svg>
      </AbsoluteFill>
    );
  }
  const DAUN_P = "M0,-46 C 30,-28 32,24 0,50 C -32,24 -30,-28 0,-46 Z";
  const WDAUN = ["#7FB069", "#5E9A4F", "#E0A526", "#C9573B", "#A8C67A", "#D98A3D"];
  if (jenis === "angin") {
    // hembusan angin membawa daun menyapu layar dari kanan ke kiri; tirai hijau-krem bertepi bergelombang menutup lalu terus menyapu keluar
    const x0 = tutup ? 1500 * (1 - p) : -1500 * p;
    const tepi = Array.from({ length: 25 }, (_, i) => `${-60 + Math.sin(i * 0.9 + lf * 0.25) * 60 + rnd(i + 2) * 40},${(i * 1920) / 24}`).join(" L ");
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs><linearGradient id="angG" x1="0" x2="1"><stop offset="0" stopColor="#DDEBC8" /><stop offset="1" stopColor="#F4EBC9" /></linearGradient></defs>
          <g transform={`translate(${x0} 0)`}>
            <path d={`M ${tepi} L -60,1920 L 1400,1920 L 1400,0 Z`} fill="url(#angG)" />
            {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-40 + i * 5},${150 + i * 200} q 160 -40 340 -6 t 380 10`} fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity=".75" transform={`translate(${-lf * 9} 0)`} />)}
          </g>
          {Array.from({ length: 30 }, (_, i) => {
            const lx = x0 - 30 - rnd(i + 7) * 420 + Math.sin(lf * 0.3 + i) * 30, ly = 40 + rnd(i + 3) * 1840 + Math.sin(lf * 0.35 + i * 2) * 50;
            return <g key={i} transform={`translate(${lx} ${ly}) rotate(${lf * (14 + rnd(i) * 22) + i * 40}) scale(${0.7 + rnd(i + 9) * 0.9})`}><path d={DAUN_P} fill={WDAUN[i % 6]} stroke="#2B1D18" strokeWidth="3" /><path d="M0,-40 V44" stroke="#2B1D18" strokeWidth="2.4" opacity=".6" /></g>;
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "daun") {
    // hujan daun berwarna berputar turun dari atas menutup layar; saat membuka daun terus jatuh dan tirai krem-keemasan memudar
    const alfa = tutup ? Math.min(1, p * 1.5) : Math.max(0, 1 - p * 1.4);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#F8EBC8,#F1DDA4)", opacity: alfa }} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {Array.from({ length: 64 }, (_, i) => {
            const tunda = rnd(i + 1) * 0.35, laju = 2500 + rnd(i + 5) * 900;
            const q = tutup ? p * 1.35 - tunda : p * 1.35 + 0.35 - tunda;
            const y = -200 + q * laju - (tutup ? 0 : 0);
            const x = rnd(i + 11) * 1080 + Math.sin(q * 7 + i) * 90;
            return <g key={i} transform={`translate(${x} ${y}) rotate(${q * 340 + i * 31}) scale(${0.9 + rnd(i + 13) * 1.5} ${(0.5 + 0.5 * Math.abs(Math.cos(q * 6 + i))) * (0.9 + rnd(i + 13) * 1.5)})`}><path d={DAUN_P} fill={WDAUN[i % 6]} stroke="#2B1D18" strokeWidth="3" /><path d="M0,-40 V44" stroke="#2B1D18" strokeWidth="2.4" opacity=".55" /></g>;
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "tunas") {
    // iris hijau menutup dari tepi ke tengah, di pusatnya tunas kecil tumbuh; saat membuka tunas menyusut dan lubang melebar
    const r = tutup ? 1750 * (1 - p) : 1750 * p;
    const g = tutup ? Math.min(1, p * 1.5) : Math.max(0, 1 - p * 1.5);
    const gs = g * g * (3 - 2 * g);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <mask id="lubangTunas"><rect width="1080" height="1920" fill="#fff" /><circle cx="540" cy="960" r={Math.max(0, r)} fill="#000" /></mask>
            <radialGradient id="hijauTunas" cx=".5" cy=".5" r=".75"><stop offset="0" stopColor="#A9D17E" /><stop offset="1" stopColor="#5E9A4F" /></radialGradient>
          </defs>
          <g mask="url(#lubangTunas)"><rect width="1080" height="1920" fill="url(#hijauTunas)" /></g>
          <circle cx="540" cy="960" r={Math.max(0, r)} fill="none" stroke="#F4EBC9" strokeWidth="14" opacity=".9" />
          <g transform={`translate(540 1080) scale(${gs.toFixed(3)})`} opacity={Math.min(1, g * 3)}>
            <path d="M0,0 C -6,-90 8,-170 0,-260" stroke="#2B5A2E" strokeWidth="16" strokeLinecap="round" fill="none" />
            <g transform={`translate(0 -250) rotate(${-38 + Math.sin(lf * 0.4) * 4})`}><path d="M0,0 C 70,-30 130,-8 150,40 C 90,60 20,40 0,0 Z" fill="#E7F5C9" stroke="#2B5A2E" strokeWidth="7" /></g>
            <g transform={`translate(0 -250) rotate(${38 + Math.sin(lf * 0.4) * -4}) scale(-1 1)`}><path d="M0,0 C 70,-30 130,-8 150,40 C 90,60 20,40 0,0 Z" fill="#CFE8A8" stroke="#2B5A2E" strokeWidth="7" /></g>
            <circle cx="0" cy="40" r="36" fill="#7A5A3A" opacity=".6" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "film") {
    // gulungan film bergerigi menyapu dari bawah ke atas dengan bingkai-bingkai berwarna, lalu terus naik membuka adegan
    const y = tutup ? 1920 * (1 - p) : -1920 * p;
    const frames = ["#F8EBC8", "#F0B73E", "#C9573B", "#7FB069", "#8FB7D8", "#F8EBC8", "#E98F8A", "#F0B73E"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${y}px)` }}>
          <rect width="1080" height="1940" fill="#1B1410" />
          {Array.from({ length: 22 }, (_, i) => <g key={i}><rect x="18" y={i * 90 + 16} width="38" height="54" rx="9" fill="#F3E7D0" /><rect x="1024" y={i * 90 + 16} width="38" height="54" rx="9" fill="#F3E7D0" /></g>)}
          {frames.map((c, i) => <g key={i}><rect x="96" y={i * 245 + 20} width="888" height="205" rx="12" fill={c} /><circle cx={540 + Math.sin(lf * 0.3 + i) * 80} cy={i * 245 + 122} r="48" fill="#fff" opacity=".35" /></g>)}
          <rect x="0" y="0" width="1080" height="1940" fill="none" stroke="#000" strokeOpacity=".4" strokeWidth="6" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "glitch") {
    // irisan layar bergeser dengan pecahan warna merah muda, hijau biru dan kuning (gaya glitch), lalu menutup penuh dan terlepas
    const n = 16, tinggi = 1920 / n;
    const warna = ["#FF4D6D", "#2EC4B6", "#FFD23F", "#2B1D18"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none", background: `rgba(27,20,16,${tutup ? Math.max(0, p - 0.7) / 0.3 : Math.max(0, 0.3 - p) / 0.3})` }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {Array.from({ length: n }, (_, i) => {
            const q = Math.min(1, Math.max(0, tutup ? (p * 1.5 - rnd(i + 1) * 0.5) : (1 - p * 1.5 + rnd(i + 1) * 0.5)));
            const arah = rnd(i + 5) > 0.5 ? 1 : -1;
            const off = (1 - q) * arah * 1300 + (q > 0 && q < 1 ? (rnd(i + lf) - 0.5) * 140 : 0);
            return (
              <g key={i} transform={`translate(${off} 0)`}>
                <rect x="-20" y={i * tinggi} width="1120" height={tinggi + 1} fill={warna[i % 3]} opacity=".9" transform={`translate(${(rnd(i + lf * 3) - 0.5) * 50} 0)`} />
                <rect x="-20" y={i * tinggi} width="1120" height={tinggi + 1} fill={warna[(i + 1) % 3]} opacity=".7" transform={`translate(${-(rnd(i + lf * 5) - 0.5) * 50} 0)`} />
                <rect x="-20" y={i * tinggi + tinggi * 0.35} width="1120" height={tinggi * 0.3} fill="#fff" opacity=".35" />
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "buku") {
    // selembar halaman buku berbentuk kertas bergaris dibalik dari kiri ke kanan dengan bayangan lipatan
    const sudut = tutup ? -180 + 180 * p : -180 * p;
    const teduh = Math.abs(Math.sin((sudut * Math.PI) / 180));
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none", perspective: 2600 }}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: tutup ? "0% 50%" : "100% 50%", transform: `rotateY(${tutup ? sudut : -sudut * -1}deg)`, background: "linear-gradient(90deg,#F3E7D0,#FFF8EA 60%,#EAD9B6)", boxShadow: "0 0 90px rgba(43,29,24,.35)" }}>
          {Array.from({ length: 28 }, (_, i) => <div key={i} style={{ position: "absolute", left: 120, right: 70, top: 170 + i * 58, height: 3, background: "#C9B48A", opacity: 0.55 }} />)}
          <div style={{ position: "absolute", left: 100, top: 0, bottom: 0, width: 3, background: "#D96B6B", opacity: 0.55 }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, rgba(43,29,24,${(0.45 * teduh).toFixed(2)}), rgba(43,29,24,0))` }} />
        </div>
      </AbsoluteFill>
    );
  }
  if (jenis === "bola") {
    // gelembung komentar warna-warni muncul bergantian menutup layar (kata orang), lalu pecah satu per satu membuka adegan
    const WB = ["#FF8FA3", "#FFD23F", "#8FD6C9", "#B7A5E8", "#FFB27A", "#9CC9F2"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: "#F8EBC8", opacity: tutup ? Math.max(0, p - 0.6) / 0.4 : Math.max(0, 0.4 - p) / 0.4 }} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {Array.from({ length: 38 }, (_, i) => {
            const mulai = rnd(i + 1) * 0.55, q = Math.min(1, Math.max(0, tutup ? (p - mulai) / 0.45 : 1 - (p - mulai * 0.8) / 0.45));
            const sk = q * (1 + 0.18 * Math.sin(q * Math.PI)), r = 130 + rnd(i + 4) * 150;
            const cx = rnd(i + 7) * 1080, cy = rnd(i + 11) * 1920;
            return <g key={i} transform={`translate(${cx} ${cy}) scale(${sk.toFixed(3)})`} opacity={Math.min(1, q * 4)}>
              <path d={`M ${-r * 0.5},${r * 0.8} L ${-r * 0.9},${r * 1.25} L ${-r * 0.1},${r * 0.95} Z`} fill={WB[i % 6]} stroke="#2B1D18" strokeWidth="6" />
              <ellipse cx="0" cy="0" rx={r} ry={r * 0.82} fill={WB[i % 6]} stroke="#2B1D18" strokeWidth="6" />
              <rect x={-r * 0.5} y={-r * 0.22} width={r * 0.9} height="12" rx="6" fill="#2B1D18" opacity=".55" />
              <rect x={-r * 0.5} y={r * 0.06} width={r * 0.62} height="12" rx="6" fill="#2B1D18" opacity=".55" />
            </g>;
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "kabut") {
    // kabut sungai tebal bergulung dari kiri ke kanan menutup layar, lalu menipis terseret ke kanan membuka adegan
    const x0 = tutup ? -1500 * (1 - p) : 1500 * p;
    const alfa = tutup ? Math.min(1, p * 1.4) : Math.max(0, 1 - p * 1.3);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#E6EEF0,#F3F1E6)", opacity: alfa }} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${x0}px)`, filter: "blur(18px)" }}>
          <defs><radialGradient id="kabutG"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".95" /><stop offset=".65" stopColor="#EAF1F2" stopOpacity=".8" /><stop offset="1" stopColor="#EAF1F2" stopOpacity="0" /></radialGradient></defs>
          {Array.from({ length: 26 }, (_, i) => {
            const cx = (i % 5) * 330 + (rnd(i + 2) - 0.5) * 220 + 540 + Math.sin(lf * 0.2 + i) * 40, cy = Math.floor(i / 5) * 400 + (rnd(i + 7) - 0.5) * 180 + 100;
            return <ellipse key={i} cx={cx} cy={cy} rx={300 + rnd(i + 9) * 180} ry={210 + rnd(i + 5) * 120} fill="url(#kabutG)" />;
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "riak") {
    // tetes air jatuh di tengah: cakram air biru muda melebar dengan cincin riak menutup layar; saat membuka lubang jernih melebar dengan cincin riak
    const R = 1750 * p;
    const rr = tutup ? R : R;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <mask id="lubangRiak"><rect width="1080" height="1920" fill="#fff" /><ellipse cx="540" cy="960" rx={Math.max(0, tutup ? 0 : rr)} ry={Math.max(0, tutup ? 0 : rr * 1.1)} fill="#000" /></mask>
            <radialGradient id="airRiak"><stop offset="0" stopColor="#E8F6F8" /><stop offset="1" stopColor="#A9D2DE" /></radialGradient>
          </defs>
          {tutup ? <ellipse cx="540" cy="960" rx={Math.max(1, rr)} ry={Math.max(1, rr * 1.1)} fill="url(#airRiak)" /> : <g mask="url(#lubangRiak)"><rect width="1080" height="1920" fill="url(#airRiak)" /></g>}
          {[0, 1, 2, 3].map((i) => {
            const r = Math.max(0, rr - i * 120);
            return <ellipse key={i} cx="540" cy="960" rx={r} ry={r * 1.1} fill="none" stroke="#FFFFFF" strokeWidth={14 - i * 2.5} opacity={Math.max(0, 0.9 - i * 0.2)} />;
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "tabrak") {
    // benturan: kilatan putih dengan bintang pecah bergaris radial dan getaran, lalu memudar
    const kilat = tutup ? p * p : (1 - p) * (1 - p);
    const ukuran = tutup ? 0.2 + p * 1.6 : 1.8 + p * 0.8;
    const geser = (tutup ? p : 1 - p) * 14;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: "#FFFDF4", opacity: kilat }} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${(rnd(lf + 3) - 0.5) * geser * 2}px,${(rnd(lf + 9) - 0.5) * geser * 2}px)`, opacity: Math.min(1, kilat * 1.6 + 0.2) }}>
          <g transform={`translate(540 960) scale(${ukuran})`}>
            {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2, l = 700 + rnd(i + 4) * 500; return <path key={i} d={`M ${Math.cos(a) * 80},${Math.sin(a) * 80} L ${Math.cos(a - 0.06) * l},${Math.sin(a - 0.06) * l} L ${Math.cos(a + 0.06) * l},${Math.sin(a + 0.06) * l} Z`} fill={i % 2 ? "#F0B73E" : "#C9573B"} opacity=".85" />; })}
            <circle r="140" fill="#FFFFFF" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "lensa") {
    // diafragma lensa sinematik: lubang segi enam menyempit menutup ke hitam hangat, lalu membuka melebar
    const r = tutup ? 1500 * (1 - p) : 1500 * p;
    const pts = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + lf * 0.03; return `${540 + Math.cos(a) * r},${960 + Math.sin(a) * r * 1.2}`; }).join(" ");
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs><mask id="lubangLensa"><rect width="1080" height="1920" fill="#fff" /><polygon points={pts} fill="#000" /></mask></defs>
          <rect width="1080" height="1920" fill="#1B1410" mask="url(#lubangLensa)" />
          <polygon points={pts} fill="none" stroke="#F0B73E" strokeWidth="6" opacity={r > 20 ? 0.85 : 0} />
          {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + lf * 0.03; return <line key={i} x1={540 + Math.cos(a) * r} y1={960 + Math.sin(a) * r * 1.2} x2={540 + Math.cos(a) * (r + 360)} y2={960 + Math.sin(a) * (r + 360) * 1.2} stroke="#3A2A20" strokeWidth="4" opacity={r > 20 ? 0.8 : 0} />; })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "tembus") {
    // gerak kamera menembus benda dikerjakan di lapisan adegan; di sini hanya kilau lembut di titik lintas
    const o = tutup ? p * p * p : (1 - p) * (1 - p);
    return <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(circle at 50% 40%, #FFFDF3 0%, #FFF3D2 55%, #F6E2B4 100%)", opacity: o }} />;
  }
  if (jenis === "ketuk") {
    // tiga ketukan: cincin kayu menyebar, pada ketukan ketiga layar tertutup sesaat lalu terbuka
    const tutupan = tutup ? p * p : (1 - p) * (1 - p);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: "#8A5A36", opacity: tutupan }} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {[0, 1, 2].map((i) => {
            const q = (lf + 8 - i * 5) / 12;
            return q <= 0 || q >= 1 ? null : <circle key={i} cx="540" cy="800" r={60 + q * 700} fill="none" stroke="#F0B73E" strokeWidth={26 * (1 - q)} opacity={1 - q} />;
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "aduk") {
    // adukan sendok: pusaran kopi melebar dari tengah dengan sendok berputar, lalu menyusut
    const k = tutup ? p : 1 - p;
    const putar = lf * 17;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <circle cx="540" cy="900" r={1160 * k} fill="#6B3F24" />
          <g transform={`translate(540 900) rotate(${putar}) scale(${0.25 + 0.95 * k})`} opacity={Math.min(1, k * 1.6)}>
            <path d="M0 0 C 60 -20 100 50 50 100 C -30 170 -170 80 -150 -50 C -125 -220 110 -270 250 -130 C 420 40 330 330 70 400 C -250 480 -520 230 -500 -90" fill="none" stroke="#E8C79A" strokeWidth="46" strokeLinecap="round" />
            <g transform="translate(330 -90) rotate(38)">
              <rect x="-20" y="-330" width="40" height="300" rx="20" fill="#D9DEE2" stroke="#2B1D18" strokeWidth="9" />
              <ellipse cx="0" cy="30" rx="66" ry="96" fill="#E8ECEF" stroke="#2B1D18" strokeWidth="9" />
            </g>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "jahit") {
    // dua helai kain merapat, dijahit silang benang merah dari atas ke bawah, lalu terbuka lagi
    const k = tutup ? p : 1 - p;
    const j = Math.min(1, Math.max(0, (lf + 7) / 12));
    const n = 14;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {[-1, 1].map((a) => (
            <g key={a} transform={`translate(${a * 545 * (1 - k)} 0)`}>
              <rect x={a < 0 ? 0 : 540} width="540" height="1920" fill="#2F4F6A" />
              {[90, 230, 370].map((x) => <rect key={x} x={a < 0 ? x : 1080 - x - 26} width="26" height="1920" fill="#C9573B" opacity=".75" />)}
              <line x1={540 + a * 44} x2={540 + a * 44} y1="0" y2="1920" stroke="#FFF8EA" strokeWidth="7" strokeDasharray="30 22" />
            </g>
          ))}
          {k > 0.98 && Array.from({ length: n }, (_, i) => (i / n < j ? <path key={i} d={`M498 ${40 + i * 138}l84 84M582 ${40 + i * 138}l-84 84`} stroke="#E4573D" strokeWidth="17" strokeLinecap="round" /> : null))}
          {k > 0.98 && j < 1 ? (
            <g transform={`translate(560 ${40 + j * 1900}) rotate(32)`}>
              <rect x="-11" y="-250" width="22" height="270" rx="11" fill="#E8ECEF" stroke="#2B1D18" strokeWidth="6" />
              <ellipse cx="0" cy="-212" rx="4" ry="24" fill="#2B1D18" />
            </g>
          ) : null}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "label") {
    // label harga raksasa berayun turun menutup layar, lalu disobek dua dan terlempar
    const turun = tutup ? (1 - p) * -2100 : 0;
    const sobek = tutup ? 0 : p;
    const ayun = tutup ? Math.sin(p * 5) * 9 * (1 - p) : 0;
    // garis sobekan bergerigi, dibaca dari bawah ke atas
    const gerigi = "L548 1990 L525 1760 L555 1580 L518 1380 L562 1180 L522 980 L560 790 L515 600 L555 420 L540 240";
    const separuh = [`M540 -40 L330 -40 L-40 330 L-40 1990 ${gerigi} Z`, `M540 -40 L750 -40 L1120 330 L1120 1990 ${gerigi} Z`];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ overflow: "visible" }}>
          {[-1, 1].map((a, i) => (
            <g key={a} transform={`translate(${a * 760 * sobek} ${turun + 260 * sobek * sobek}) rotate(${a * 16 * sobek + ayun} 540 0)`}>
              <path d={separuh[i]} fill="#F6E4C2" stroke="#2B1D18" strokeWidth="14" strokeLinejoin="round" />
              <path d={a < 0 ? "M300 40 L30 310 L30 1890 L470 1890" : "M780 40 L1050 310 L1050 1890 L610 1890"} fill="none" stroke="#B8432F" strokeWidth="9" strokeDasharray="34 24" />
            </g>
          ))}
          <g transform={`translate(0 ${turun}) rotate(${ayun} 540 0)`} opacity={sobek > 0 ? 0 : 1}>
            <circle cx="540" cy="190" r="70" fill="#F0B73E" stroke="#2B1D18" strokeWidth="14" />
            <circle cx="540" cy="190" r="30" fill="#2B1D18" />
            <path d="M540 190 C 470 40 620 -60 560 -260" fill="none" stroke="#8A5A36" strokeWidth="22" strokeLinecap="round" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "pecah" || jenis === "kintsugi") {
    // layar porselen: "pecah" menghamburkan keping dari titik benturan; "kintsugi" merapatkannya kembali bergaris emas
    const emas = jenis === "kintsugi";
    const C: [number, number] = [540, 860];
    const P: [number, number][] = [[-40, -40], [430, -40], [1120, -40], [1120, 610], [1120, 1340], [1120, 1960], [650, 1960], [-40, 1960], [-40, 1250], [-40, 540]];
    const sisa = tutup ? Math.pow(1 - p, 3) : p * p;
    const garis = tutup ? Math.min(1, Math.max(0, (p - 0.55) / 0.45)) : 1 - Math.min(1, Math.max(0, p / 0.45));
    // tepi retakan bergerigi, sama untuk dua keping yang bersebelahan supaya pas rapat
    const retakan = P.map((a, i) => {
      const dx = a[0] - C[0], dy = a[1] - C[1], len = Math.hypot(dx, dy);
      return [0.14, 0.29, 0.45, 0.62, 0.8].map((f, j) => {
        const o = ((j % 2 ? -1 : 1) * (26 + ((i * 17 + j * 31) % 38))) / len;
        return [C[0] + dx * f - dy * o, C[1] + dy * f + dx * o] as [number, number];
      });
    });
    const titik = (q: [number, number][]) => q.map((v) => `L${v[0].toFixed(0)} ${v[1].toFixed(0)}`).join(" ");
    const jalur = (i: number) => `M${C[0]} ${C[1]} ${titik(retakan[i])} L${P[i][0]} ${P[i][1]}`;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ overflow: "visible" }}>
          {P.map((a, i) => {
            const b = P[(i + 1) % P.length];
            const mx = (a[0] + b[0] + C[0]) / 3 - C[0], my = (a[1] + b[1] + C[1]) / 3 - C[1];
            const d = Math.hypot(mx, my) || 1;
            const jauh = (emas ? 1100 : 1500) * sisa;
            const putar = (i % 2 ? 1 : -1) * (emas ? 14 : 38) * sisa;
            const jatuh = !emas && !tutup ? 500 * p * p : 0;
            const n = (i + 1) % P.length;
            const keping = `M${C[0]} ${C[1]} ${titik(retakan[i])} L${a[0]} ${a[1]} L${b[0]} ${b[1]} ${titik([...retakan[n]].reverse())} Z`;
            return (
              <g key={i} transform={`translate(${(mx / d) * jauh} ${(my / d) * jauh + jatuh}) rotate(${putar} ${C[0] + mx} ${C[1] + my})`}>
                <clipPath id={`keping-${jenis}-${i}`}>
                  <path d={keping} />
                </clipPath>
                <path d={keping} fill={i % 2 ? "#F6ECD9" : "#F1E3CA"} />
                <g clipPath={`url(#keping-${jenis}-${i})`} fill="none" stroke="#5F82AB">
                  <circle cx={C[0]} cy={C[1]} r="500" strokeWidth="44" />
                  <circle cx={C[0]} cy={C[1]} r="452" strokeWidth="10" />
                  <circle cx={C[0]} cy={C[1]} r="300" strokeWidth="8" opacity=".6" />
                  {Array.from({ length: 16 }, (_, k) => (
                    <circle key={k} cx={C[0] + 500 * Math.cos((k * Math.PI) / 8)} cy={C[1] + 500 * Math.sin((k * Math.PI) / 8)} r="15" fill="#FFF8EA" stroke="none" />
                  ))}
                </g>
                <path d={keping} fill="none" stroke={emas ? "#C98A1B" : "#2B1D18"} strokeWidth="5" strokeLinejoin="round" />
              </g>
            );
          })}
          {emas
            ? P.map((_, i) => (
                <g key={"e" + i} fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d={jalur(i)} pathLength={1} stroke="#C98A1B" strokeWidth={20} strokeDasharray="1 1" strokeDashoffset={1 - garis} />
                  <path d={jalur(i)} pathLength={1} stroke="#FFE7A3" strokeWidth={7} strokeDasharray="1 1" strokeDashoffset={1 - garis} />
                </g>
              ))
            : null}
          {!emas ? <circle cx={C[0]} cy={C[1]} r={40 + 500 * p} fill="none" stroke="#FFF8EA" strokeWidth={26 * (1 - p)} opacity={tutup ? garis : 0} /> : null}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "rem") {
    // pengereman: aspal meluncur dari kiri, melambat mendadak meninggalkan jejak ban, lampu rem menyala, lalu lanjut ke kanan
    const x = tutup ? -1160 * Math.pow(1 - p, 3) : 1240 * p * p;
    const guncang = lf >= 0 && lf < 6 ? Math.sin(lf * 3) * (6 - lf) * 4 : 0;
    const nyala = Math.max(0, 1 - Math.abs(lf) / 9);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ transform: `translate(${x}px, ${guncang}px)`, overflow: "visible" }}>
          <rect x="-40" y="-40" width="1160" height="2000" fill="#2B2F3A" />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={60 + i * 190} y="945" width="110" height="30" fill="#F0B73E" opacity=".8" />)}
          {[560, 1330].map((y) => (
            <g key={y} stroke="#0E1016" fill="none" strokeLinecap="round">
              <path d={`M-40 ${y} C 340 ${y} 620 ${y - 46} 940 ${y + 8}`} strokeWidth="96" opacity=".85" />
              <path d={`M-40 ${y} C 340 ${y} 620 ${y - 46} 940 ${y + 8}`} strokeWidth="14" stroke="#2B2F3A" strokeDasharray="40 26" />
            </g>
          ))}
          {[560, 1330].map((y) => (
            <g key={"l" + y} opacity={nyala}>
              <circle cx="985" cy={y} r="150" fill="#FF3B2F" opacity=".28" />
              <circle cx="985" cy={y} r="62" fill="#FF5446" stroke="#FFF8EA" strokeWidth="10" />
            </g>
          ))}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "geser") {
    // geser-untuk-menghapus: panel merah berikon tempat sampah menyapu dari kanan, lalu terus ke kiri
    const x = tutup ? 1080 * (1 - p) : -1240 * p;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${x}px)` }}>
          <rect x="-24" width="24" height="1920" fill="#2B1D18" opacity=".18" />
          <rect width="1090" height="1920" fill="#C9473B" />
          <g transform={`translate(540 960) scale(${0.7 + 0.3 * (tutup ? p : 1 - p)})`} fill="none" stroke="#FFF8EA" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-100,-70 H100" />
            <path d="M-42,-70 V-108 H42 V-70" />
            <path d="M-76,-70 L-60,120 H60 L76,-70" />
            <path d="M-28,-30 V80 M28,-30 V80" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "piksel") {
    // petak-petak foto muncul dari bawah sampai menutup layar, lalu lenyap satu per satu (terhapus)
    const W = ["#F3E7D0", "#8FB7D8", "#FFF8EA", "#E9C98F", "#A9C7C2"];
    const s0 = 180;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {Array.from({ length: 66 }, (_, i) => {
            const kol = i % 6, brs = Math.floor(i / 6);
            const tunda = (1 - brs / 10) * 0.35 + rnd(i + 2) * 0.2;
            const q = Math.min(1, Math.max(0, tutup ? (p - tunda) / 0.45 : 1 - (p - tunda) / 0.45));
            const u = q >= 1 ? s0 + 1 : s0 * q;
            return q <= 0 ? null : <rect key={i} x={kol * s0 + (s0 - u) / 2} y={brs * s0 + (s0 - u) / 2} width={u} height={u} rx={(1 - q) * 40} fill={W[(i * 7 + brs) % 5]} />;
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "nada") {
    // pita-pita gelombang suara menyapu dari kiri (lagu yang memanggil kenangan), diiringi not
    const W = ["#2F6F6A", "#E0A526", "#C9573B", "#F0B73E", "#5F82AB"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {W.map((c, i) => {
            const q = Math.min(1, Math.max(0, (p - i * 0.07) / 0.68));
            const x = tutup ? -1280 + 1280 * q : 1280 * q;
            const y = i * 384;
            const atas = Array.from({ length: 28 }, (_, k) => `${-100 + k * 48},${y + Math.sin(k * 0.55 + lf * 0.5 + i) * 34}`).join(" L ");
            const bawah = Array.from({ length: 28 }, (_, k) => `${1196 - k * 48},${y + 440 + Math.sin((27 - k) * 0.55 + lf * 0.5 + i + 1) * 34}`).join(" L ");
            return (
              <g key={i} transform={`translate(${x} 0)`}>
                <path d={`M ${atas} L ${bawah} Z`} fill={c} />
                <g transform={`translate(${260 + (i % 3) * 270} ${y + 200 + Math.sin(lf * 0.6 + i) * 18})`} fill="#FFF8EA"><ellipse rx="30" ry="22" transform="rotate(-20)" /><rect x="22" y="-112" width="9" height="112" /><path d="M31,-112 C 70,-96 76,-70 62,-44 C 66,-72 52,-82 31,-86 Z" /></g>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "polaroid") {
    // lembar-lembar polaroid jatuh menumpuk menutup layar, lalu melayang turun keluar (kenangan)
    const W = ["#E9C98F", "#A9C7C2", "#E7A58B", "#C9D7E8"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: "#F3E7D0", opacity: tutup ? Math.max(0, p - 0.65) / 0.35 : Math.max(0, 0.3 - p) / 0.3 }} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {Array.from({ length: 20 }, (_, i) => {
            const kol = i % 4, brs = Math.floor(i / 4);
            const tunda = rnd(i + 3) * 0.3;
            const q = Math.min(1, Math.max(0, (p - tunda) / 0.7));
            const cx = 135 + kol * 270 + (rnd(i + 8) - 0.5) * 90;
            const cy = 190 + brs * 385 + (rnd(i + 14) - 0.5) * 90;
            const y = tutup ? cy - (1 - q) * 2200 : cy + q * q * 2300;
            const rot = (rnd(i + 21) - 0.5) * 26 + (tutup ? (1 - q) * 60 : q * 50) * (i % 2 ? 1 : -1);
            return (
              <g key={i} transform={`translate(${cx} ${y}) rotate(${rot})`}>
                <rect x="-170" y="-205" width="340" height="420" rx="10" fill="#2B1D18" opacity=".16" transform="translate(10 14)" />
                <rect x="-170" y="-210" width="340" height="420" rx="10" fill="#FFFDF6" />
                <rect x="-148" y="-188" width="296" height="300" fill={W[i % 4]} />
                <circle cx="60" cy="-110" r="34" fill="#FFF8EA" opacity=".85" />
                <path d="M-148,112 L -50,-10 L 30,70 L 80,30 L 148,112 Z" fill="#2B1D18" opacity=".22" />
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "sobek") {
    // selembar kertas bergaris bertepi sobek naik menutup layar, lalu terangkat terus ke atas
    const y = tutup ? 1960 - 2300 * p : -340 - 2400 * p;
    const tepi = Array.from({ length: 28 }, (_, i) => `${(i * 1080) / 27},${40 + rnd(i + 5) * 70}`).join(" L ");
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${y}px) rotate(${tutup ? -2 + p * 2 : -p * 3}deg)` }}>
          <path d={`M -20,2400 L -20,${60} L ${tepi} L 1100,60 L 1100,2400 Z`} fill="#CFC3AE" transform="translate(0 -14)" />
          <path d={`M -20,2400 L -20,${60} L ${tepi} L 1100,60 L 1100,2400 Z`} fill="#FFF9EC" stroke="#2B1D18" strokeWidth="5" />
          {Array.from({ length: 36 }, (_, i) => <line key={i} x1="0" x2="1080" y1={190 + i * 62} y2={190 + i * 62} stroke="#9CC3E6" strokeWidth="2.4" />)}
          <line x1="130" x2="130" y1="100" y2="2400" stroke="#D96B6B" strokeWidth="3.4" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "hapus") {
    // beberapa penghapus merah muda menyapu layar bergantian dari kiri dan kanan, ujungnya bermanset putih
    const n = 5;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {Array.from({ length: n }, (_, i) => {
          const dari = i % 2 === 0 ? -1 : 1;
          const q = Math.min(1, Math.max(0, (p - i * 0.06) / (1 - n * 0.06 + 0.06)));
          const x = tutup ? dari * (100 - 100 * q) : -dari * 100 * q;
          return (
            <div key={i} style={{ position: "absolute", left: 0, top: (i * 100) / n - 0.3 + "%", width: "100%", height: 100 / n + 0.8 + "%", transform: `translateX(${x}%)`, background: "#E58FA3", borderTop: "5px solid #2B1D18", borderBottom: "5px solid #2B1D18", boxSizing: "border-box" }}>
              <div style={{ position: "absolute", top: 0, bottom: 0, [dari < 0 ? "right" : "left"]: 0, width: 90, background: "#FFF6EA", borderLeft: dari < 0 ? "5px solid #2B1D18" : "none", borderRight: dari < 0 ? "none" : "5px solid #2B1D18" }} />
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }
  if (jenis === "lampu") {
    // lampu menyala: lingkaran cahaya hangat membesar dari titik jendela, beberapa bintik lampu menyala satu per satu
    const r = tutup ? p * 2300 : 2300 * (1 - p);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 270 - r, top: 1130 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle at 50% 50%, #FFF1BF 0 12%, #F8CE6B 30%, #E8A04A 60%, #8A5A36 100%)", boxShadow: "0 0 120px 40px rgba(248,206,107,0.55)" }} />
        {[[200, 1050], [330, 1100], [250, 1210], [420, 1000], [160, 1190]].map(([x, y], i) => {
          const on = Math.min(1, Math.max(0, (p - i * 0.1) * 6));
          return <div key={i} style={{ position: "absolute", left: x - 26, top: y - 34, width: 52, height: 68, borderRadius: 8, background: "#FFF1BF", border: "5px solid #2B1D18", opacity: tutup ? on : 1 - on, boxSizing: "border-box" }} />;
        })}
      </AbsoluteFill>
    );
  }
  if (jenis === "mobil") {
    // mobil lewat: mobil biru melintas dari kiri ke kanan dan menarik tirai warna di belakangnya
    const x = -460 + p * 1980;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, background: "#2F4F6A", left: tutup ? 0 : x + 360, width: tutup ? Math.max(0, x + 360) : 1080 }} />
        <svg viewBox="0 0 460 220" width={460} height={220} style={{ position: "absolute", left: x, top: 880 }}>
          <path d="M20,150 L40,100 Q60,70 110,66 L300,66 Q360,70 392,110 L440,128 Q452,134 452,150 L452,170 L20,170 Z" fill="#5F82AB" stroke="#2B1D18" strokeWidth="7" strokeLinejoin="round" />
          <path d="M120,76 L290,76 Q340,80 366,112 L110,112 Z" fill="#CFE3F2" stroke="#2B1D18" strokeWidth="5" strokeLinejoin="round" />
          <rect x="426" y="128" width="26" height="14" rx="4" fill="#FFF1BF" stroke="#2B1D18" strokeWidth="4" />
          {[110, 360].map((cx) => (
            <g key={cx} transform={`rotate(${x * 0.9} ${cx} 172)`}>
              <circle cx={cx} cy={172} r={38} fill="#2B1D18" />
              <circle cx={cx} cy={172} r={20} fill="#C9C2B5" stroke="#2B1D18" strokeWidth="4" />
              <path d={`M${cx - 20},172 H${cx + 20} M${cx},152 V192`} stroke="#2B1D18" strokeWidth="5" />
            </g>
          ))}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "cat") {
    // cat menyapu: pita cat hijau, krem, dan oker menyapu layar bergantian dengan ujung bulat seperti sapuan kuas lebar
    const n = 6;
    const warna = ["#7FA37A", "#F0E2C4", "#C98A4B", "#7FA37A", "#F0E2C4", "#C98A4B"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {Array.from({ length: n }, (_, i) => {
          const q = Math.min(1, Math.max(0, (p - i * 0.07) / (1 - n * 0.07 + 0.07)));
          const x = tutup ? -112 + 112 * q : 112 * q;
          return <div key={i} style={{ position: "absolute", left: 0, top: (i * 100) / n - 0.3 + "%", width: "100%", height: 100 / n + 0.8 + "%", transform: `translateX(${x}%)`, background: warna[i], borderTop: "5px solid #2B1D18", borderBottom: "5px solid #2B1D18", borderRight: "5px solid #2B1D18", borderRadius: "0 120px 120px 0", boxSizing: "border-box" }} />;
        })}
      </AbsoluteFill>
    );
  }
  if (jenis === "kursigeser") {
    // kursi kayu melintas dari kiri ke kanan dan menyeret bidang cokelat muda di belakangnya
    const x = -440 + p * 1950;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, background: "#C98A4B", left: tutup ? 0 : x + 330, width: tutup ? Math.max(0, x + 330) : 1080, borderRight: "6px solid #2B1D18", boxSizing: "border-box" }} />
        <svg viewBox="0 0 300 420" width={440} height={616} style={{ position: "absolute", left: x - 40, top: 640 }}>
          <g fill="#8A5A36" stroke="#2B1D18" strokeWidth="7" strokeLinejoin="round">
            <rect x="40" y="10" width="26" height="400" rx="6" />
            <rect x="234" y="10" width="26" height="400" rx="6" />
            <rect x="40" y="30" width="220" height="40" rx="8" fill="#C98A4B" />
            <rect x="90" y="80" width="18" height="110" rx="5" fill="#C98A4B" />
            <rect x="141" y="80" width="18" height="110" rx="5" fill="#C98A4B" />
            <rect x="192" y="80" width="18" height="110" rx="5" fill="#C98A4B" />
            <path d="M20,210 L280,210 L296,252 L4,252 Z" fill="#C98A4B" />
            <rect x="52" y="252" width="22" height="150" rx="5" />
            <rect x="226" y="252" width="22" height="150" rx="5" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "senja") {
    // cahaya senja: lingkaran jingga-emas membesar dari sisi jendela dengan berkas diagonal
    const r = tutup ? p * 2400 : 2400 * (1 - p);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 860 - r, top: 820 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle at 50% 50%, #FFF1BF 0 10%, #FFC978 28%, #F2995A 58%, #B8603A 100%)", boxShadow: "0 0 140px 50px rgba(255,190,110,0.5)" }} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.45 * (tutup ? p : 1 - p) }}>
          <polygon points="1080,640 1080,1000 0,1500 0,1100" fill="#FFF1BF" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "bantal") {
    // bantal empuk: bantal kuning persegi membesar dari tengah, ditekan dengan kancing dan jahitan
    const w = tutup ? p * 2000 : 2000 * (1 - p);
    const tekan = 1 + 0.04 * Math.sin(p * Math.PI * 2);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 540 - w / 2, top: 960 - (w * 1.1) / 2, width: w, height: w * 1.1, borderRadius: Math.min(220, w * 0.2), background: "radial-gradient(circle at 50% 45%, #F3D970 0%, #E8C54A 55%, #C99A22 100%)", border: "7px solid #2B1D18", boxSizing: "border-box", transform: `scale(${tekan})`, boxShadow: "inset 0 0 90px rgba(120,80,0,0.35)" }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: "50%", background: "#8A5A36", border: "5px solid #2B1D18", opacity: Math.min(1, w / 500) }} />
        </div>
      </AbsoluteFill>
    );
  }
  if (jenis === "bintang") {
    // bintang kilau: bintang emas delapan sudut membesar dan berputar, serpih kilau berhamburan
    const R = tutup ? p * 2300 : 2300 * (1 - p);
    const pts = Array.from({ length: 16 }, (_, i) => {
      const rr = i % 2 === 0 ? R : R * 0.36;
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
    }).join(" ");
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="-540 -960 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <polygon points={pts} fill="#FFE9A8" stroke="#F0B73E" strokeWidth="14" strokeLinejoin="round" transform={`rotate(${lf * 2.2})`} />
          {Array.from({ length: 14 }, (_, i) => {
            const a = rnd(i + 5) * Math.PI * 2;
            const d = 120 + rnd(i + 11) * 700 * (0.3 + p);
            return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={8 + rnd(i + 2) * 12} fill="#FFFDF0" opacity={0.9 * (tutup ? p : 1 - p)} />;
          })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (jenis === "turun") {
    // cahaya turun: tirai cahaya emas jatuh dari atas, tepinya miring seperti berkas jendela
    const h = tutup ? p * 2100 : 2100 * (1 - p);
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: -100, top: tutup ? -200 : 1920 - h - 200 + (1 - 1) * 0, width: 1280, height: h + 200, background: "linear-gradient(180deg, #FFF3C4 0%, #F8D983 65%, rgba(248,217,131,0.0) 100%)", clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 88%)", transform: "skewX(-8deg)" }} />
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 90 + rnd(i + 4) * 900, top: Math.min(1900, h * (0.2 + rnd(i + 8) * 0.8)), width: 10 + rnd(i) * 12, height: 10 + rnd(i) * 12, borderRadius: "50%", background: "#FFFDF0", opacity: 0.8 }} />
        ))}
      </AbsoluteFill>
    );
  }
  if (jenis === "serutkayu") {
    // serutan kayu: pita kayu melengkung menyapu diagonal, ujungnya menggulung seperti serutan ketam
    const n = 9;
    const kayu = ["#E8C28C", "#D9A55B", "#C98A4B", "#E8C28C", "#B9783E"];
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", inset: "-20%", transform: "rotate(-14deg)" }}>
          {Array.from({ length: n }, (_, i) => {
            const tunda = ((i * 4) % n) * 0.045;
            const q = Math.min(1, Math.max(0, (p - tunda) / (1 - 0.36)));
            const x = tutup ? -125 + 125 * q : 125 * q;
            const tinggi = 100 / n;
            return (
              <div key={i} style={{ position: "absolute", left: 0, top: i * tinggi + "%", width: "100%", height: tinggi + 1.2 + "%", transform: `translateX(${x}%)` }}>
                <div style={{ position: "absolute", inset: 0, background: kayu[i % kayu.length], borderTop: "5px solid #2B1D18", borderBottom: "5px solid #2B1D18", boxSizing: "border-box", backgroundImage: "repeating-linear-gradient(90deg, rgba(90,54,30,0.16) 0 3px, transparent 3px 46px)" }} />
                <div style={{ position: "absolute", right: -2, top: "50%", width: 230, height: 230, marginTop: -115, borderRadius: "50%", border: "9px solid #2B1D18", boxSizing: "border-box", background: `radial-gradient(circle at 50% 50%, #F6E0B4 0 14%, ${kayu[(i + 1) % kayu.length]} 14% 40%, #2B1D18 40% 44%, ${kayu[i % kayu.length]} 44% 72%, #2B1D18 72% 76%, ${kayu[(i + 2) % kayu.length]} 76% 100%)`, transform: `rotate(${(tutup ? q : -q) * 540 + i * 40}deg)` }} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }
  if (jenis === "serut") {
    // lingkaran serutan pensil: sektor kuning, kayu, dan grafit berputar saat membesar
    const r = tutup ? p * 1700 : 1700 * (1 - 0) + p * 900;
    const putar = (lf + 20) * 14;
    return (
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {tutup ? (
          <div style={{ position: "absolute", left: 540 - r, top: 960 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "conic-gradient(#F2B632 0 25%, #E8C28C 0 50%, #3A3238 0 58%, #F2B632 0 83%, #E8C28C 0 100%)", transform: `rotate(${putar}deg)`, border: "6px solid #2B1D18", boxSizing: "border-box" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, background: "conic-gradient(#F2B632 0 25%, #E8C28C 0 50%, #3A3238 0 58%, #F2B632 0 83%, #E8C28C 0 100%)", transform: `rotate(${putar}deg) scale(1.6)`, clipPath: `circle(${Math.max(0, 1700 - p * 1700)}px at 50% 50%)`, opacity: 1 }} />
        )}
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
const cssBenda = (n: string, k: string, t: number, durT: number, tulis: number, mode?: string) => {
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
  if (n === "kertas") {
    s("#tulisan", `stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - tulis)).toFixed(2)};`);
    s("#bekas-hapus", `opacity:${(0.6 + 0.2 * sinp(t)).toFixed(2)};`);
  }
  if (n === "serpihan") {
    for (let i = 1; i <= 10; i++) {
      const ph = (t * (0.32 + (i % 4) * 0.06) + i * 0.137) % 1;
      const ax = (rnd(i + 3) - 0.5) * 360;
      const ay = 60 + rnd(i + 9) * 260;
      const o = ph < 0.12 ? ph / 0.12 : 1 - Math.max(0, (ph - 0.55) / 0.45);
      s("#s" + i, `${fb}transform:translate(${(ax * ph).toFixed(1)}px,${(-60 * Math.sin(ph * 3.1) + ay * ph * ph).toFixed(1)}px) rotate(${(ph * 380 * (i % 2 ? 1 : -1)).toFixed(0)}deg);opacity:${o.toFixed(2)};`);
    }
  }
  const kl = (x: number) => Math.max(0, Math.min(1, x));
  const gambar = (id: string, p: number) => s("#" + id, `stroke-dasharray:100;stroke-dashoffset:${(100 * (1 - p)).toFixed(2)};`);
  if (n === "bingkai-foto") gambar("retak", kl((t - 1) / 1.2));
  if (n === "hati-retak") {
    gambar("retak", kl((t - 0.3) / 0.8));
    gambar("retak2", kl((t - 1) / 0.6));
    s("#hati", `${fb}transform:scale(${(1 + 0.03 * Math.max(0, sinp(t * 5))).toFixed(3)});`);
  }
  if (n === "hati-emas") {
    const e = kl((t - 0.4) / 1.2);
    gambar("emas", e);
    gambar("emas2", kl((t - 1.2) / 0.6));
    s("#cahaya", `${fb}opacity:${(e * (0.75 + 0.2 * sinp(t * 2.4))).toFixed(2)};`);
    s("#kilau1", `${fb}opacity:${(kl((t - 1.4) * 2) * (0.5 + 0.5 * sinp(t * 4))).toFixed(2)};transform:scale(${(0.7 + 0.35 * sinp(t * 4)).toFixed(2)}) rotate(${(t * 40).toFixed(0)}deg);`);
    s("#kilau2", `${fb}opacity:${(kl((t - 1.8) * 2) * (0.5 + 0.5 * sinp(t * 3.3 + 1))).toFixed(2)};transform:scale(${(0.7 + 0.35 * sinp(t * 3.3 + 1)).toFixed(2)});`);
  }
  if (n === "kalender") {
    [["h1", 0.5], ["h2", 1.5], ["h3", 2.5]].forEach(([id, t0]) => {
      const q = kl((t - +t0) / 0.9), e = q * q;
      s("#" + id, `transform-box:view-box;transform-origin:50% 14%;transform:translateY(${(e * 700).toFixed(0)}px) rotate(${(e * -28).toFixed(1)}deg);opacity:${(1 - e).toFixed(2)};`);
    });
  }
  if (n === "kunci") {
    s("#badan", `transform-box:view-box;transform-origin:50% 0%;transform:rotate(${(5 * sinp(t * 1.6)).toFixed(2)}deg);`);
    s("#kilau", `${fb}opacity:${(0.45 + 0.55 * Math.abs(sinp(t * 2.2))).toFixed(2)};transform:scale(${(0.6 + 0.5 * Math.abs(sinp(t * 2.2))).toFixed(2)}) rotate(${(t * 25).toFixed(0)}deg);`);
  }
  if (n === "rumah") {
    for (let i = 1; i <= 3; i++) {
      const ph = (t * 0.28 + i * 0.33) % 1;
      s("#asap" + i, `${fb}transform:translate(${(26 * ph * (i - 2)).toFixed(0)}px,${(-130 * ph).toFixed(0)}px) scale(${(0.8 + ph).toFixed(2)});opacity:${(Math.min(1, ph * 6) * (1 - ph)).toFixed(2)};`);
    }
    s("#cahaya", `opacity:${(0.82 + 0.18 * sinp(t * 3.1) * sinp(t * 1.3)).toFixed(2)};`);
    s("#halo", `${fb}opacity:${(0.45 + 0.2 * sinp(t * 1.8)).toFixed(2)};`);
  }
  if (n === "lilin") {
    s("#api", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(1 + 0.06 * sinp(t * 9) + 0.04 * sinp(t * 23)).toFixed(3)}) scaleX(${(1 - 0.03 * sinp(t * 9)).toFixed(3)}) rotate(${(2.2 * sinp(t * 5)).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.8 + 0.15 * sinp(t * 3 + 1)).toFixed(2)};transform:scale(${(1 + 0.04 * sinp(t * 2.6)).toFixed(3)});`);
  }
  if (n === "jalan") {
    const q = kl((t - 0.4) / 5), e = q * q * (3 - 2 * q);
    s("#orang1", `${fb}transform:translate(${(-250 * e).toFixed(0)}px,${(-430 * e).toFixed(0)}px) scale(${(1 - 0.55 * e).toFixed(2)});opacity:${(1 - 0.25 * e).toFixed(2)};`);
    s("#orang2", `${fb}transform:translate(${(250 * e).toFixed(0)}px,${(-440 * e).toFixed(0)}px) scale(${(1 - 0.55 * e).toFixed(2)});opacity:${(1 - 0.25 * e).toFixed(2)};`);
    s("#matahari", `${fb}transform:scale(${(1 + 0.07 * sinp(t * 1.7)).toFixed(3)});`);
  }
  // meja makan dan kawan-kawan: uap naik, ayunan lampu, jejak langkah, jarum jam, kartu keinginan terdorong ke belakang
  if (["meja-ramai", "bakul-nasi", "tudung-saji", "mondar-mandir", "cangkir-panas", "cangkir-hangat", "meja-dua-cangkir"].includes(n)) {
    const mulai = n === "tudung-saji" ? 1.1 : n === "cangkir-hangat" ? 2.0 : 0;
    for (let i = 1; i <= 3; i++) {
      const ph = (((t - mulai) * 0.42 + i * 0.31) % 1 + 1) % 1;
      const naik = t < mulai ? 0 : 1;
      s("#uap" + i, `transform-box:fill-box;transform-origin:50% 100%;transform:translateY(${(-ph * 70).toFixed(1)}px) scaleY(${(0.8 + ph * 0.5).toFixed(2)}) translateX(${(sinp(t * 1.6 + i) * 8).toFixed(1)}px);opacity:${(naik * Math.sin(ph * Math.PI)).toFixed(2)};`);
    }
  }
  if (n === "meja-ramai") {
    s("#ayun", `transform-box:view-box;transform-origin:50% 0%;transform:rotate(${(2.4 * sinp(t * 1.3)).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.8 + 0.2 * sinp(t * 2.6) * sinp(t * 0.8 + 1)).toFixed(2)};`);
  }
  if (n === "mondar-mandir") {
    for (let i = 1; i <= 6; i++) {
      const q = kl((t - 0.3 - i * 0.42) / 0.35);
      s("#jejak" + i, `${fb}opacity:${q.toFixed(2)};transform:scale(${(0.6 + 0.4 * q).toFixed(2)});`);
    }
  }
  if (n === "bakul-nasi") {
    s("#sendok", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(7 * sinp(t * 1.8)).toFixed(2)}deg) translateY(${(-5 * Math.abs(sinp(t * 1.8))).toFixed(1)}px);`);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}opacity:${(0.3 + 0.7 * Math.abs(sinp(t * 2.1 + i * 1.7))).toFixed(2)};transform:scale(${(0.5 + 0.7 * Math.abs(sinp(t * 2.1 + i * 1.7))).toFixed(2)}) rotate(${(t * 25 * i).toFixed(0)}deg);`);
  }
  if (n === "jam-dinding") {
    s("#jarum", `transform-box:view-box;transform-origin:50% 45.45%;transform:rotate(${(t * 150).toFixed(1)}deg);`);
    s("#jarumJam", `transform-box:view-box;transform-origin:50% 45.45%;transform:rotate(${(t * 150 / 12 + 280).toFixed(1)}deg);`);
    s("#bandul", `transform-box:view-box;transform-origin:50% 83.5%;transform:rotate(${(9 * sinp(t * 3.1)).toFixed(2)}deg);`);
  }
  if (n === "piring-dingin") {
    for (let i = 1; i <= 3; i++) {
      const ph = (((t * 0.35) + i * 0.3) % 1 + 1) % 1;
      s("#uap" + i, `${fb}transform:translateY(${(-ph * 36).toFixed(1)}px);opacity:${(Math.max(0, 1 - t / 3.2) * Math.sin(ph * Math.PI)).toFixed(2)};`);
    }
  }
  if (n === "hati-piring") {
    s("#hati", `${fb}transform:scale(${(1 + 0.07 * Math.max(0, sinp(t * 5))).toFixed(3)});`);
    s("#cincin", `${fb}opacity:${(0.55 + 0.4 * sinp(t * 2.2)).toFixed(2)};transform:scale(${(1 + 0.05 * sinp(t * 2.2)).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}opacity:${(0.3 + 0.7 * Math.abs(sinp(t * 2.4 + i * 1.5))).toFixed(2)};transform:scale(${(0.5 + 0.7 * Math.abs(sinp(t * 2.4 + i * 1.5))).toFixed(2)}) rotate(${(t * 30 * i).toFixed(0)}deg);`);
  }
  if (n === "urutan-akhir") {
    [4, 3, 2, 1].forEach((id, k) => {
      const q = kl((t - 0.5 - k * 0.45) / 0.9), e = q * q * (3 - 2 * q);
      s("#k" + id, `${fb}transform:translateX(${(e * (70 + k * 40)).toFixed(0)}px) scale(${(1 - 0.18 * e).toFixed(3)});opacity:${(1 - 0.55 * e).toFixed(2)};`);
    });
  }
  if (n === "tudung-saji") {
    const q = kl((t - 0.5) / 1.1), e = q * q * (3 - 2 * q);
    s("#tudung", `${fb}transform:translate(${(70 * e).toFixed(0)}px,${(-250 * e).toFixed(0)}px) rotate(${(14 * e).toFixed(1)}deg);opacity:${(1 - 0.85 * e).toFixed(2)};`);
  }
  if (n === "kursi-tarik") {
    const q = kl((t - 0.4) / 1.1), e = q * q * (3 - 2 * q);
    s("#kursi", `${fb}transform:translateX(${(-70 * e).toFixed(0)}px) rotate(${(-3 * e).toFixed(1)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.5 * e + 0.08 * sinp(t * 2.4)).toFixed(2)};transform:scale(${(0.85 + 0.2 * e).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}opacity:${(e * (0.3 + 0.7 * Math.abs(sinp(t * 2.2 + i * 1.4)))).toFixed(2)};transform:scale(${(0.5 + 0.7 * Math.abs(sinp(t * 2.2 + i * 1.4))).toFixed(2)}) rotate(${(t * 28 * i).toFixed(0)}deg);`);
  }
  // episode "Kopi yang terlanjur dingin"
  const kil = (id: string, i: number, spd = 2.2) => s("#" + id + i, `${fb}opacity:${(0.3 + 0.7 * Math.abs(sinp(t * spd + i * 1.6))).toFixed(2)};transform:scale(${(0.5 + 0.7 * Math.abs(sinp(t * spd + i * 1.6))).toFixed(2)}) rotate(${(t * 26 * i).toFixed(0)}deg);`);
  if (n === "cangkir-panas") {
    s("#cahaya", `${fb}opacity:${(0.7 + 0.25 * sinp(t * 2.2)).toFixed(2)};transform:scale(${(1 + 0.04 * sinp(t * 2.2)).toFixed(3)});`);
    s("#krema", `${fb}transform:scale(${(1 + 0.05 * sinp(t * 1.4)).toFixed(3)});`);
    [1, 2, 3].forEach((i) => kil("kilau", i));
  }
  if (n === "cangkir-dingin") {
    s("#aura", `${fb}opacity:${(0.6 + 0.3 * sinp(t * 1.3)).toFixed(2)};`);
    [1, 2, 3].forEach((i) => {
      const ph = (((t * 0.3) + i * 0.33) % 1 + 1) % 1;
      s("#tetes" + i, `${fb}transform:translateY(${(ph * 46).toFixed(1)}px);opacity:${(Math.sin(ph * Math.PI) * 1.2).toFixed(2)};`);
      s("#beku" + i, `${fb}transform:rotate(${(t * 10 * i).toFixed(0)}deg) scale(${(0.7 + 0.4 * Math.abs(sinp(t * 1.6 + i))).toFixed(2)});opacity:${(0.45 + 0.5 * Math.abs(sinp(t * 1.6 + i))).toFixed(2)};`);
    });
  }
  if (n === "ponsel-pesan") {
    [1, 2, 3, 4, 5].forEach((i) => {
      const q = kl((t - 0.2 - i * 0.28) / 0.3), e = q * q * (3 - 2 * q);
      s("#b" + i, `${fb}transform:scale(${(0.2 + 0.8 * e + 0.08 * Math.sin(e * Math.PI)).toFixed(3)});opacity:${Math.min(1, e * 2.5).toFixed(2)};transform-origin:${i % 2 ? "0% 50%" : "100% 50%"};`);
    });
    s("#notif", `${fb}transform:scale(${(1 + 0.18 * Math.max(0, sinp(t * 6))).toFixed(3)});`);
    s("#p1", `${fb}transform:translate(${(sinp(t * 1.4) * 10).toFixed(1)}px,${(sinp(t * 1.9) * 12).toFixed(1)}px);`);
    s("#p2", `${fb}transform:translate(${(sinp(t * 1.1 + 1) * 10).toFixed(1)}px,${(sinp(t * 1.7) * 12).toFixed(1)}px);`);
    s("#layar", `${fb}opacity:${(0.96 + 0.04 * sinp(t * 7)).toFixed(2)};`);
  }
  if (n === "telepon-berdering") {
    const burst = Math.max(0, sinp(t * 2.4));
    s("#gagang", `transform-box:fill-box;transform-origin:50% 100%;transform:translateY(${(-8 * burst).toFixed(1)}px) rotate(${(5 * sinp(t * 28) * burst).toFixed(2)}deg);`);
    [1, 2, 3].forEach((i) => s("#gel" + i, `${fb}opacity:${Math.max(0, Math.sin(t * 5 - i * 0.9) * burst * 1.2).toFixed(2)};transform:scale(${(0.9 + 0.12 * Math.sin(t * 5 - i * 0.9)).toFixed(3)});`));
  }
  if (n === "tumpukan-kerja") {
    [1, 2, 3].forEach((i) => s("#kertas" + i, `${fb}transform:translate(${(sinp(t * 1.3 + i) * 14).toFixed(1)}px,${(-Math.abs(sinp(t * 1.1 + i * 2)) * 40).toFixed(1)}px) rotate(${(sinp(t * 1.5 + i) * 7).toFixed(1)}deg);`));
    s("#layar", `${fb}opacity:${(0.92 + 0.08 * sinp(t * 6)).toFixed(2)};`);
    s("#uap1", `${fb}transform:translateY(${(-((t * 20) % 50)).toFixed(1)}px);opacity:${Math.max(0, 0.85 - t * 0.28).toFixed(2)};`);
  }
  if (n === "jam-pasir") {
    const q = kl((t - 0.3) / 7), a = 1 - 0.85 * q, bw = 0.3 + 0.7 * q;
    s("#atas", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${a.toFixed(3)});`);
    s("#bawah", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${bw.toFixed(3)});`);
    s("#aliran", `${fb}opacity:${(q < 0.97 ? 0.9 : 0).toFixed(2)};transform:scaleX(${(0.8 + 0.4 * sinp(t * 9)).toFixed(2)});`);
    s("#hati", `${fb}transform:translateY(${(q * 120).toFixed(1)}px) scale(${(1 - 0.6 * q).toFixed(2)});opacity:${(1 - 0.8 * q).toFixed(2)};`);
  }
  if (n === "gelembung-nanti") {
    [1, 2, 3].forEach((i) => {
      const ph = Math.min(1, Math.max(0, (t - (i - 1) * 0.8) / 5));
      s("#g" + i, `${fb}transform:translate(${(sinp(t * 1.2 + i) * 16).toFixed(1)}px,${(-ph * 130).toFixed(1)}px) scale(${(0.6 + 0.4 * Math.min(1, ph * 6)).toFixed(3)});opacity:${(Math.min(1, ph * 6) * (1 - Math.max(0, ph - 0.6) / 0.4)).toFixed(2)};`);
    });
  }
  if (n === "jam-lari") {
    const run = sinp(t * 11);
    s("#kaki1", `transform-box:fill-box;transform-origin:100% 0%;transform:rotate(${(20 * run).toFixed(1)}deg);`);
    s("#kaki2", `transform-box:fill-box;transform-origin:0% 0%;transform:rotate(${(-20 * run).toFixed(1)}deg);`);
    s("#badan", `${fb}transform:translateY(${(-Math.abs(run) * 12).toFixed(1)}px) rotate(${(3 * sinp(t * 5.5)).toFixed(2)}deg);`);
    [1, 2, 3].forEach((i) => s("#garis" + i, `${fb}transform:translateX(${(-((t * 90 + i * 20) % 50)).toFixed(0)}px);opacity:${(0.3 + 0.5 * Math.abs(sinp(t * 6 + i))).toFixed(2)};`));
    s("#debu", `${fb}transform:translateX(${(-((t * 60) % 40)).toFixed(0)}px);opacity:${(0.4 + 0.4 * Math.abs(sinp(t * 5))).toFixed(2)};`);
  }
  if (n === "kalender-minggu") {
    const q = kl((t - 0.6) / 1.2), e = q * q * (3 - 2 * q), q2 = kl((t - 2) / 1.6), e2 = q2 * q2 * (3 - 2 * q2);
    s("#penanda", `${fb}transform:translate(${(342 * e + 260 * e2).toFixed(0)}px,${(-4 * Math.sin(e * Math.PI) * 18).toFixed(0)}px) scale(${(1 - 0.25 * e2).toFixed(2)});opacity:${(1 - e2).toFixed(2)};`);
    s("#halaman", `${fb}opacity:${(0.5 + 0.4 * sinp(t * 1.8)).toFixed(2)};`);
  }
  if (n === "tumbuh-anak") {
    [1, 2, 3, 4, 5].forEach((i) => {
      const q = kl((t - 0.3 - (i - 1) * 0.55) / 0.35);
      s("#m" + i, `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${q.toFixed(2)});opacity:${Math.min(1, q * 2).toFixed(2)};`);
    });
    const q = kl((t - 0.2) / 3.4), e = q * q * (3 - 2 * q);
    s("#anak", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(0.6 + 0.4 * e).toFixed(3)}) scaleX(${(0.92 + 0.08 * e).toFixed(3)});`);
  }
  if (n === "foto-kenangan") {
    const q = kl((t - 0.4) / 4);
    [1, 2, 3].forEach((i) => {
      s("#pudar" + i, `opacity:${(0.55 * q).toFixed(2)};`);
      s("#f" + i, `${fb}transform:rotate(${(sinp(t * 0.9 + i) * 1.4).toFixed(2)}deg);`);
    });
    s("#cahaya", `${fb}opacity:${(0.95 - 0.55 * q + 0.08 * sinp(t * 1.6)).toFixed(2)};`);
    s("#bunga", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(sinp(t * 1.3) * 3).toFixed(2)}deg);`);
  }
  if (n === "cangkir-hangat") {
    const q = kl((t - 0.5) / 1.8), e = q * q * (3 - 2 * q);
    s("#dingin", `opacity:${(1 - e).toFixed(2)};`);
    s("#hangat", `opacity:${e.toFixed(2)};`);
    s("#api", `${fb}transform:scale(${(1 + 0.15 * sinp(t * 11) + 0.08 * sinp(t * 17)).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(0.25 + 0.7 * e + 0.05 * sinp(t * 2)).toFixed(2)};transform:scale(${(0.8 + 0.25 * e).toFixed(3)});`);
    [1, 2, 3].forEach((i) => {
      const ph = (((t * 0.9) + i * 0.3) % 1 + 1) % 1;
      s("#panas" + i, `${fb}transform:translateY(${(-ph * 60).toFixed(0)}px);opacity:${(Math.sin(ph * Math.PI) * (1 - 0.3 * e)).toFixed(2)};`);
    });
    [1, 2].forEach((i) => kil("kilau", i));
  }
  if (n === "pintu-celah") {
    const q = kl((t - 0.5) / 4.2), e = q * q * (3 - 2 * q);
    s("#daun", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${(0.42 + 0.58 * e).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(0.2 + 0.7 * (1 - e)).toFixed(2)};`);
    s("#berkas", `${fb}opacity:${(0.8 * (1 - e)).toFixed(2)};`);
  }
  if (n === "meja-dua-cangkir") {
    const q = kl((t - 0.8) / 1.4), e = q * q * (3 - 2 * q);
    s("#kursi", `transform-box:fill-box;transform-origin:50% 100%;transform:translateX(${(48 * e).toFixed(0)}px) rotate(${(5 * e).toFixed(1)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.6 + 0.3 * sinp(t * 2) + 0.2 * e).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
    s("#krema2", `${fb}transform:scale(${(1 + 0.06 * sinp(t * 1.5)).toFixed(3)});`);
  }
  // ===== Episode "Daun yang tahu kapan harus jatuh" =====
  const ayun = (id: string, orig: string, amp: number, spd: number, ph = 0) => s("#" + id, `transform-box:fill-box;transform-origin:${orig};transform:rotate(${(amp * sinp(t * spd + ph)).toFixed(2)}deg);`);
  if (n === "daun-hijau") {
    ayun("daun", "50% 100%", 3.2, 1.3);
    s("#cahaya", `${fb}opacity:${(0.55 + 0.35 * sinp(t * 1.7)).toFixed(2)};`);
    s("#urat", `${fb}opacity:${(0.65 + 0.3 * sinp(t * 2.3)).toFixed(2)};`);
    s("#embun", `${fb}transform:translateY(${(((t * 14) % 40)).toFixed(1)}px) scale(${(0.9 + 0.1 * sinp(t * 2)).toFixed(3)});opacity:${(0.9 - ((t * 14) % 40) / 50).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "musim-gugur") {
    ayun("pohon", "50% 100%", 0.8, 0.9);
    for (let i = 1; i <= 6; i++) {
      const per = 3.6 + (i % 3) * 0.7, ph = ((t + i * 0.9) % per) / per;
      s("#d" + i, `${fb}transform:translate(${(sinp(t * 1.4 + i * 2) * 70 - ph * 90).toFixed(1)}px,${(ph * 640).toFixed(1)}px) rotate(${(ph * 320 * (i % 2 ? 1 : -1) + sinp(t * 2 + i) * 30).toFixed(0)}deg);opacity:${(Math.min(1, ph * 8) * (1 - Math.max(0, ph - 0.85) / 0.15)).toFixed(2)};`);
    }
  }
  if (n === "pohon-teduh") {
    ayun("dedaunan", "50% 100%", 1.1, 0.9);
    [1, 2, 3].forEach((i) => ayun("d" + i, "50% 0%", 14, 2 + i * 0.5, i));
    s("#matahari", `${fb}transform:rotate(${(t * 8).toFixed(1)}deg) scale(${(1 + 0.04 * sinp(t * 1.5)).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.35 * sinp(t * 1.4)).toFixed(2)};`);
    s("#bayang", `${fb}transform:scaleX(${(1 + 0.04 * sinp(t * 0.9)).toFixed(3)});`);
  }
  if (n === "akar-tumbuh") {
    const q = kl((t - 0.2) / 3.2), e = q * q * (3 - 2 * q);
    s("#pohon", `transform-box:fill-box;transform-origin:50% 100%;transform:scale(${(0.55 + 0.45 * e).toFixed(3)}) rotate(${(0.8 * sinp(t * 1.1)).toFixed(2)}deg);`);
    [1, 2, 3].forEach((i) => s("#cincin" + i, `${fb}opacity:${kl((t - 0.8 - i * 0.7) / 0.6).toFixed(2)};transform:scale(${(0.8 + 0.2 * kl((t - 0.8 - i * 0.7) / 0.6)).toFixed(3)});`));
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "angin-daun") {
    [1, 2, 3].forEach((i) => s("#garis" + i, `${fb}transform:translateX(${(-((t * 260 + i * 120) % 700) + 350).toFixed(0)}px);opacity:${(0.4 + 0.5 * Math.abs(sinp(t * 2 + i))).toFixed(2)};`));
    for (let i = 1; i <= 4; i++) {
      const per = 2.6 + i * 0.35, ph = ((t + i * 0.7) % per) / per;
      s("#d" + i, `${fb}transform:translate(${(-ph * 900 + 300).toFixed(0)}px,${(sinp(ph * 9 + i) * 90).toFixed(0)}px) rotate(${(ph * 700 * (i % 2 ? 1 : -1)).toFixed(0)}deg);opacity:${Math.min(1, ph * 6, (1 - ph) * 6).toFixed(2)};`);
    }
  }
  if (n === "kalender-daun") {
    const q = kl((t - 1.0) / 1.4), e = q * q * (3 - 2 * q);
    s("#halaman", `transform-box:fill-box;transform-origin:50% 0%;transform:scaleY(${(1 - 0.92 * e).toFixed(3)});opacity:${(1 - 0.5 * e).toFixed(2)};`);
    s("#daun", `${fb}transform:translate(${(sinp(t * 1.2) * 10).toFixed(1)}px,${(e * 30 + sinp(t * 1.7) * 6).toFixed(1)}px) rotate(${(sinp(t * 1.5) * 6 + e * 18).toFixed(1)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.4 + 0.35 * sinp(t * 1.6)).toFixed(2)};`);
  }
  if (n === "ranting-rumah") {
    ayun("daun", "0% 100%", 4, 1.4);
    ayun("sarang", "50% 0%", 1.6, 1.1);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.4 * sinp(t * 1.5)).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "daun-lepas") {
    const q = kl((t - 0.9) / 4.2), e = q * q * (3 - 2 * q);
    s("#daun", `${fb}transform:translate(${(-330 * e + sinp(t * 2.2) * 60 * q).toFixed(1)}px,${(620 * e).toFixed(1)}px) rotate(${(-40 * e + sinp(t * 2.6) * 22 * q).toFixed(1)}deg);opacity:${(1 - 0.35 * kl((q - 0.75) / 0.25)).toFixed(2)};`);
    const rel = Math.max(0, t - 0.9);
    s("#ranting", `transform-box:fill-box;transform-origin:100% 50%;transform:rotate(${(-4 * Math.exp(-rel * 1.6) * sinp(rel * 9)).toFixed(2)}deg);`);
    [1, 2].forEach((i) => s("#angin" + i, `${fb}transform:translateX(${(-((t * 160 + i * 90) % 420) + 200).toFixed(0)}px);opacity:${(0.3 + 0.5 * Math.abs(sinp(t * 1.8 + i))).toFixed(2)};`));
  }
  if (n === "koper-ranting") {
    s("#koper", `${fb}transform:translateY(${(-Math.abs(sinp(t * 3.2)) * 8).toFixed(1)}px) rotate(${(1.2 * sinp(t * 3.2)).toFixed(2)}deg);`);
    ayun("ranting", "100% 50%", 3.5, 3.2, 1);
    s("#roda", `${fb}transform:rotate(${(t * 220).toFixed(0)}deg);`);
    s("#debu", `${fb}transform:translateX(${(-((t * 70) % 50)).toFixed(0)}px);opacity:${(0.35 + 0.35 * Math.abs(sinp(t * 3))).toFixed(2)};`);
  }
  if (n === "ranting-luka") {
    gambar("retak", kl((t - 0.5) / 1.4));
    s("#perban", `${fb}transform:rotate(${(1.5 * sinp(t * 1.3)).toFixed(2)}deg);`);
    const ph = ((t * 0.45) % 1);
    s("#tetes", `${fb}transform:translateY(${(ph * ph * 190).toFixed(1)}px) scale(${(0.8 + 0.3 * (1 - ph)).toFixed(2)});opacity:${(1 - kl((ph - 0.7) / 0.3)).toFixed(2)};`);
  }
  if (n === "ponsel-maaf") {
    s("#layar", `${fb}opacity:${(0.92 + 0.08 * sinp(t * 5)).toFixed(2)};`);
    [1, 2, 3].forEach((i) => s("#titik" + i, `${fb}transform:translateY(${(-Math.max(0, sinp(t * 5 - i * 0.9)) * 16).toFixed(1)}px);opacity:${(0.35 + 0.65 * Math.max(0, sinp(t * 5 - i * 0.9))).toFixed(2)};`));
    s("#notif", `${fb}transform:scale(${(1 + 0.16 * Math.max(0, sinp(t * 4))).toFixed(3)});`);
    s("#hati", `${fb}transform:scale(${(1 + 0.12 * Math.max(0, sinp(t * 3.2))).toFixed(3)});opacity:${(0.6 + 0.4 * Math.abs(sinp(t * 1.6))).toFixed(2)};`);
  }
  if (n === "vas-retak") {
    gambar("retak", kl((t - 0.4) / 1.6));
    s("#lem", `${fb}opacity:${(0.6 + 0.3 * sinp(t * 2)).toFixed(2)};transform:translateY(${(sinp(t * 1.2) * 4).toFixed(1)}px);`);
    [1, 2].forEach((i) => s("#serpih" + i, `${fb}transform:translate(${(sinp(t * 1.1 + i) * 12).toFixed(1)}px,${(sinp(t * 1.5 + i * 2) * 14).toFixed(1)}px) rotate(${(sinp(t * 1.3 + i) * 10).toFixed(1)}deg);`));
    ayun("pita", "0% 50%", 4, 1.7);
  }
  if (n === "buku-bab") {
    const ph = (t * 0.45) % 1;
    s("#halaman", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${Math.cos(ph * Math.PI).toFixed(3)});`);
    ayun("penanda", "50% 0%", 4, 1.6);
    s("#bab", `${fb}opacity:${(0.65 + 0.35 * Math.abs(sinp(t * 1.8))).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "tunas-ranting") {
    gambar("batang", kl(t / 1.6));
    [["d1", 1.0], ["d2", 1.8]].forEach(([id, t0]) => {
      const q = kl((t - +t0) / 0.8);
      s("#" + id, `transform-box:fill-box;transform-origin:${id === "d1" ? "100% 100%" : "0% 100%"};transform:scale(${(q * (1.1 - 0.1 * q)).toFixed(3)}) rotate(${(sinp(t * 1.4) * 2.5).toFixed(1)}deg);opacity:${Math.min(1, q * 3).toFixed(2)};`);
    });
    s("#cahaya", `${fb}opacity:${(kl((t - 0.8) / 1.5) * (0.75 + 0.25 * sinp(t * 2))).toFixed(2)};transform:scale(${(0.8 + 0.25 * kl(t / 3)).toFixed(3)});`);
    s("#embun", `${fb}opacity:${kl((t - 2.2) / 0.8).toFixed(2)};transform:translateY(${(sinp(t * 1.6) * 3).toFixed(1)}px);`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  // ===== Episode "Bodoh amat" =====
  const pulsa = (id: string, amp = 0.1, spd = 2, ph = 0) => s("#" + id, `${fb}transform:scale(${(1 + amp * sinp(t * spd + ph)).toFixed(3)});`);
  const kedip = (id: string, lo = 0.35, spd = 2, ph = 0) => s("#" + id, `${fb}opacity:${(lo + (1 - lo) * Math.abs(sinp(t * spd + ph))).toFixed(2)};`);
  const uapN = (pre: string, k: number) => { for (let i = 1; i <= k; i++) { const ph = ((t * 0.5 + i * 0.33) % 1); s("#" + pre + i, `${fb}transform:translateY(${(-ph * 50).toFixed(1)}px) scaleY(${(0.85 + ph * 0.4).toFixed(2)});opacity:${(Math.sin(ph * Math.PI) * 0.85).toFixed(2)};`); } };
  if (n === "papan-kedai") {
    ayun("papan", "50% 0%", 2.4, 1.2);
    kedip("lampu1", 0.5, 2.6); kedip("lampu2", 0.5, 2.6, 1.7);
    s("#cahaya", `${fb}opacity:${(0.55 + 0.3 * sinp(t * 1.5)).toFixed(2)};`);
    uapN("uap", 2); [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "buku-kopi") {
    uapN("uap", 3);
    const ph = (t * 0.4) % 1;
    s("#halaman", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${Math.cos(ph * Math.PI).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.3 * sinp(t * 1.6)).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "peta-vietnam") {
    gambar("jalur", kl((t - 0.1) / 0.9));
    const q = kl((t - 0.8) / 0.5);
    s("#pin", `${fb}transform:translateY(${(-(1 - q) * 160 - Math.max(0, sinp(t * 4)) * 14 * q).toFixed(1)}px);opacity:${Math.min(1, q * 3).toFixed(2)};`);
    [1, 2].forEach((i) => { const ph = ((t * 0.6 + i * 0.5) % 1); s("#riak" + i, `${fb}transform:scale(${(0.3 + ph * 2.2).toFixed(2)});opacity:${((1 - ph) * 0.7 * q).toFixed(2)};`); });
    s("#ombak", `${fb}transform:translateX(${(sinp(t * 0.9) * 30).toFixed(1)}px);`);
  }
  if (n === "kamus-terjemah") {
    const ph = (t * 0.4) % 1;
    s("#halaman", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${Math.cos(ph * Math.PI).toFixed(3)});`);
    s("#panah", `${fb}transform:translateX(${(Math.abs(sinp(t * 2.4)) * 36).toFixed(1)}px);`);
    [1, 2, 3].forEach((i) => { const ph2 = ((t * 0.5 + i * 0.3) % 1); s("#g" + i, `${fb}transform:translateY(${(-ph2 * 90).toFixed(1)}px) rotate(${(sinp(t * 2 + i) * 10).toFixed(1)}deg);opacity:${(Math.sin(ph2 * Math.PI)).toFixed(2)};`); });
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "bumi-cuek") {
    s("#bumi", `${fb}transform:rotate(${(t * 6).toFixed(1)}deg);`);
    ayun("tangan", "50% 100%", 18, 3.2);
    [1, 2].forEach((i) => s("#awan" + i, `${fb}transform:translateX(${(sinp(t * 0.7 + i * 2) * 50).toFixed(1)}px);`));
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "perahu-kertas") {
    s("#perahu", `${fb}transform:translate(${(sinp(t * 0.8) * 40).toFixed(1)}px,${(sinp(t * 1.8) * 12).toFixed(1)}px) rotate(${(sinp(t * 1.5) * 5).toFixed(2)}deg);`);
    s("#air", `${fb}transform:translateX(${(sinp(t * 0.9) * 40).toFixed(1)}px);`);
    [1, 2].forEach((i) => { const ph = ((t * 0.5 + i * 0.5) % 1); s("#riak" + i, `${fb}transform:scale(${(0.5 + ph * 1.6).toFixed(2)});opacity:${((1 - ph) * 0.6).toFixed(2)};`); });
    s("#cahaya", `${fb}opacity:${(0.5 + 0.3 * sinp(t * 1.4)).toFixed(2)};`);
  }
  if (n === "lampu-ide") {
    const q = kl((t - 0.8) / 0.6);
    s("#cahaya", `${fb}opacity:${(q * (0.7 + 0.25 * sinp(t * 3))).toFixed(2)};transform:scale(${(0.7 + 0.3 * q).toFixed(3)});`);
    s("#filamen", `${fb}opacity:${(0.3 + 0.7 * q).toFixed(2)};`);
    s("#sinar", `${fb}transform:rotate(${(t * 12).toFixed(1)}deg);opacity:${q.toFixed(2)};`);
    uapN("uap", 2); [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "baterai-energi") {
    const q = kl((t - 0.8) / 4.8);
    s("#isi", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${(1 - 0.88 * q).toFixed(3)});`);
    for (let i = 1; i <= 4; i++) { const ph = ((t * 0.45 + i * 0.25) % 1); s("#g" + i, `${fb}transform:translate(${(ph * 260 - 60).toFixed(0)}px,${(-ph * 120 + sinp(t * 2 + i) * 16).toFixed(0)}px) scale(${(0.7 + 0.4 * Math.sin(ph * Math.PI)).toFixed(2)});opacity:${Math.sin(ph * Math.PI).toFixed(2)};`); }
    s("#tanda", `${fb}opacity:${(q > 0.7 ? 0.4 + 0.6 * Math.abs(sinp(t * 6)) : 0).toFixed(2)};`);
  }
  if (n === "gelembung-nilai") {
    for (let i = 1; i <= 6; i++) { const q = kl((t - i * 0.1) / 0.35); s("#g" + i, `${fb}transform:translateY(${(sinp(t * 1.3 + i) * 12 + (1 - q) * 40).toFixed(1)}px) scale(${(q * (1 + 0.04 * sinp(t * 2 + i))).toFixed(3)});opacity:${Math.min(1, q * 3).toFixed(2)};`); }
    [1, 2].forEach((i) => s("#mata" + i, `${fb}transform:scaleY(${(Math.abs(sinp(t * 1.3 + i * 1.5)) > 0.96 ? 0.1 : 1).toFixed(2)});`));
  }
  if (n === "jalan-bercabang") {
    ayun("papan", "50% 100%", 1.4, 1.1);
    [1, 2, 3].forEach((i) => { const ph = ((t * 0.18 + i * 0.3) % 1); s("#orang" + i, `${fb}transform:translate(${(ph * 160 - 80).toFixed(0)}px,${(-ph * 160 + 80).toFixed(0)}px);opacity:${Math.sin(ph * Math.PI).toFixed(2)};`); });
    s("#kabut", `${fb}transform:translateX(${(sinp(t * 0.6) * 40).toFixed(1)}px);opacity:${(0.5 + 0.2 * sinp(t)).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "teh-kopi") {
    uapN("uap", 3); uapN("uapteh", 2);
    pulsa("hati", 0.14, 2.6);
    ayun("cangkirkopi", "50% 100%", 1.4, 1.6); ayun("cangkirteh", "50% 100%", 1.4, 1.6, 2);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "perisai-cuek") {
    s("#perisai", `${fb}transform:scale(${(1 + 0.03 * sinp(t * 2)).toFixed(3)}) rotate(${(sinp(t * 1.2) * 1.2).toFixed(2)}deg);`);
    for (let i = 1; i <= 4; i++) { const ph = ((t * 0.7 + i * 0.25) % 1); const masuk = ph < 0.5 ? ph * 2 : 1; const mantul = ph >= 0.5 ? (ph - 0.5) * 2 : 0; s("#b" + i, `${fb}transform:translate(${((i % 2 ? -1 : 1) * (360 * (1 - masuk) + 460 * mantul)).toFixed(0)}px,${(-140 * (1 - masuk) * (i - 2.5) * 0.4 - 80 * mantul * (i - 2.5)).toFixed(0)}px) rotate(${(ph * 540).toFixed(0)}deg);opacity:${(1 - mantul).toFixed(2)};`); }
    s("#cahaya", `${fb}opacity:${(0.45 + 0.35 * Math.abs(sinp(t * 2.6))).toFixed(2)};`);
    kil("kilau", 1, 2);
  }
  if (n === "air-mata-hati") {
    pulsa("hati", 0.08, 2.4);
    const ph = (t * 0.5) % 1;
    s("#tetes", `${fb}transform:translateY(${(ph * ph * 160).toFixed(1)}px) scale(${(0.9 + 0.2 * (1 - ph)).toFixed(2)});opacity:${(1 - kl((ph - 0.75) / 0.25)).toFixed(2)};`);
    s("#tangan", `${fb}transform:translateY(${(-4 - sinp(t * 1.6) * 6).toFixed(1)}px);`);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.3 * sinp(t * 1.8)).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "volume-turun") {
    const q = kl((t - 0.8) / 2.4), e = q * q * (3 - 2 * q);
    s("#knob", `${fb}transform:rotate(${(120 - 230 * e).toFixed(1)}deg);`);
    [1, 2, 3].forEach((i) => { const amp = 1 - 0.85 * e; s("#gelombang" + i, `${fb}transform:scale(${(0.4 + amp * (0.6 + 0.25 * Math.abs(sinp(t * 7 - i * 0.8)))).toFixed(3)});opacity:${(amp * (0.9 - i * 0.2)).toFixed(2)};`); });
    s("#speaker", `${fb}transform:translate(${(sinp(t * 40) * 6 * (1 - e)).toFixed(1)}px,0) scale(${(1 + 0.05 * (1 - e) * Math.abs(sinp(t * 13))).toFixed(3)});`);
  }
  if (n === "hati-menyala") {
    pulsa("hati", 0.1, 3);
    s("#cahaya", `${fb}opacity:${(0.6 + 0.3 * sinp(t * 3)).toFixed(2)};transform:scale(${(1 + 0.08 * sinp(t * 3)).toFixed(3)});`);
    [1, 2].forEach((i) => { const ph = ((t * 0.5 + i * 0.5) % 1); s("#cincin" + i, `${fb}transform:scale(${(0.6 + ph * 1.8).toFixed(2)});opacity:${((1 - ph) * 0.7).toFixed(2)};`); });
    [1, 2].forEach((i) => s("#kupu" + i, `${fb}transform:translate(${(Math.cos(t * 1.1 + i * 3) * 170).toFixed(0)}px,${(Math.sin(t * 1.7 + i * 3) * 110).toFixed(0)}px) rotate(${(sinp(t * 1.1 + i * 3) * 25).toFixed(0)}deg) scaleX(${(0.55 + 0.45 * Math.abs(sinp(t * 12 + i))).toFixed(2)});`));
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  // ===== Episode "Perahu kosong" =====
  const apung = (id: string, amp = 10, spd = 1.4, rot = 2.5, ph = 0) => s("#" + id, `${fb}transform:translate(${(sinp(t * spd * 0.6 + ph) * amp * 1.6).toFixed(1)}px,${(sinp(t * spd + ph) * amp).toFixed(1)}px) rotate(${(sinp(t * spd * 0.9 + ph) * rot).toFixed(2)}deg);`);
  const hanyut = (id: string, amp = 40, spd = 0.6, ph = 0) => s("#" + id, `${fb}transform:translateX(${(sinp(t * spd + ph) * amp).toFixed(1)}px);`);
  const riakN = (pre: string, k: number, laju = 0.5) => { for (let i = 1; i <= k; i++) { const ph = (t * laju + i / k) % 1; s("#" + pre + i, `${fb}transform:scale(${(0.4 + ph * 1.8).toFixed(2)});opacity:${((1 - ph) * 0.65).toFixed(2)};`); } };
  if (n === "gulungan-zhuangzi") {
    gambar("jalur", kl((t - 0.5) / 3));
    s("#gulungan", `${fb}transform:translateY(${(sinp(t * 1.1) * 8).toFixed(1)}px) rotate(${(sinp(t * 0.8) * 0.8).toFixed(2)}deg);`);
    s("#kuas", `${fb}transform:translate(${(kl((t - 0.5) / 3) * 220 - 110).toFixed(0)}px,${(sinp(t * 3) * 14).toFixed(0)}px) rotate(${(sinp(t * 2) * 4).toFixed(1)}deg);`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "perahu-kosong") {
    apung("perahu", 12, 1.3, 2.2); hanyut("air", 40, 0.8);
    riakN("riak", 2, 0.4);
    ayun("tali", "0% 0%", 5, 1.5);
    s("#kabut", `${fb}transform:translateX(${(sinp(t * 0.5) * 60).toFixed(1)}px);opacity:${(0.5 + 0.2 * sinp(t * 0.7)).toFixed(2)};`);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.3 * sinp(t * 1.2)).toFixed(2)};`);
  }
  if (n === "sungai-pagi") {
    s("#matahari", `${fb}transform:translateY(${(120 - 120 * kl(t / 5)).toFixed(1)}px);`);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.3 * sinp(t * 1.2)).toFixed(2)};`);
    s("#perahu", `${fb}transform:translate(${(-120 + t * 28).toFixed(1)}px,${(sinp(t * 1.4) * 8).toFixed(1)}px) rotate(${(sinp(t * 1.1) * 2).toFixed(2)}deg);`);
    riakN("riak", 2, 0.45);
    [1, 2].forEach((i) => hanyut("kabut" + i, 70, 0.4 + i * 0.1, i * 2));
    [1, 2].forEach((i) => s("#burung" + i, `${fb}transform:translate(${(((t * 90 + i * 300) % 1300) - 300).toFixed(0)}px,${(sinp(t * 2 + i) * 20).toFixed(0)}px) scaleY(${(0.6 + 0.4 * Math.abs(sinp(t * 7 + i))).toFixed(2)});`));
  }
  if (n === "perahu-menabrak") {
    apung("perahu1", 6, 1.3, 1.2);
    const q = kl((t - 0.6) / 0.35), e = q * q, rebound = Math.max(0, t - 0.95);
    s("#perahu2", `${fb}transform:translateX(${((1 - e) * 620 + Math.exp(-rebound * 3) * Math.sin(rebound * 14) * 18 * (q >= 1 ? 1 : 0)).toFixed(1)}px) rotate(${(-6 * (1 - e) + (q >= 1 ? 3 * Math.exp(-rebound * 3) * Math.sin(rebound * 14) : 0)).toFixed(2)}deg);`);
    s("#dampak", `${fb}transform:scale(${(q >= 1 ? 0.4 + Math.min(1, rebound * 6) * 1.1 : 0).toFixed(2)}) rotate(${(rebound * 40).toFixed(0)}deg);opacity:${(q >= 1 ? Math.max(0, 1 - rebound * 1.4) : 0).toFixed(2)};`);
    [1, 2, 3].forEach((i) => s("#percik" + i, `${fb}transform:translate(${((i - 2) * 90 * Math.min(1, rebound * 2)).toFixed(0)}px,${(-Math.sin(Math.min(1, rebound * 1.6) * Math.PI) * 150).toFixed(0)}px);opacity:${(q >= 1 ? Math.max(0, 1 - rebound * 1.2) : 0).toFixed(2)};`));
    riakN("riak", 1, 0.5);
  }
  if (n === "perahu-berpenumpang") {
    apung("perahu", 9, 1.3, 1.8);
    ayun("sosok", "50% 100%", 2.2, 1.1);
    s("#aura", `${fb}opacity:${(0.45 + 0.4 * Math.abs(sinp(t * 2.2))).toFixed(2)};transform:scale(${(1 + 0.07 * sinp(t * 2.2)).toFixed(3)});`);
    s("#mata", `${fb}opacity:${(0.5 + 0.5 * Math.abs(sinp(t * 3))).toFixed(2)};`);
    riakN("riak", 2, 0.4);
  }
  if (n === "timbangan-sama") {
    const redam = Math.exp(-t * 1.2);
    s("#batang", `transform-box:fill-box;transform-origin:50% 50%;transform:rotate(${(14 * redam * Math.cos(t * 5)).toFixed(2)}deg);`);
    [1, 2].forEach((i) => s("#beban" + i, `${fb}transform:translateY(${(Math.sin(t * 5 + i) * 8 * redam).toFixed(1)}px);`));
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "dua-api") {
    [1, 2].forEach((i) => s("#api" + i, `transform-box:fill-box;transform-origin:50% 100%;transform:scale(${(1 + 0.07 * sinp(t * (7 + i * 2)) + 0.04 * sinp(t * 13)).toFixed(3)},${(1 + 0.12 * sinp(t * (6 + i * 3) + i)).toFixed(3)}) rotate(${(sinp(t * 4 + i) * 2.5).toFixed(2)}deg);`));
    [1, 2, 3].forEach((i) => { const ph = ((t * 0.6 + i * 0.3) % 1); s("#bara" + i, `${fb}transform:translate(${(sinp(t * 2 + i * 2) * 26).toFixed(0)}px,${(-ph * 220).toFixed(0)}px);opacity:${Math.sin(ph * Math.PI).toFixed(2)};`); });
    s("#cahaya", `${fb}opacity:${(0.5 + 0.35 * Math.abs(sinp(t * 3))).toFixed(2)};`);
  }
  if (n === "pesan-centang") {
    s("#layar", `${fb}opacity:${(0.94 + 0.06 * sinp(t * 5)).toFixed(2)};`);
    [1, 2].forEach((i) => { const q = kl((t - 0.5 - i * 0.4) / 0.4); s("#centang" + i, `${fb}transform:scale(${(0.4 + 0.6 * q).toFixed(2)});opacity:${q.toFixed(2)};`); });
    s("#waktu", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(t * 60).toFixed(0)}deg);`);
    s("#notif", `${fb}transform:scale(${(1 + 0.14 * Math.max(0, sinp(t * 4))).toFixed(3)});`);
  }
  if (n === "lewat-tanpa-sapa") {
    s("#orang1", `${fb}transform:translateX(${(-300 + kl(t / 3.6) * 600).toFixed(0)}px) translateY(${(-Math.abs(sinp(t * 6)) * 10).toFixed(1)}px);`);
    s("#orang2", `${fb}transform:translateX(${(300 - kl(t / 3.6) * 600).toFixed(0)}px) translateY(${(-Math.abs(sinp(t * 6 + 1)) * 10).toFixed(1)}px);`);
    const q = kl((t - 1.8) / 0.5);
    s("#gelembung", `${fb}transform:scale(${(q * (1 + 0.05 * sinp(t * 3))).toFixed(3)});opacity:${q.toFixed(2)};`);
    s("#debu", `${fb}opacity:${(0.3 + 0.3 * Math.abs(sinp(t * 3))).toFixed(2)};`);
  }
  if (n === "kepala-karang") {
    s("#awan", `${fb}transform:scale(${(1 + 0.05 * sinp(t * 1.6)).toFixed(3)});`);
    s("#pena", `${fb}transform:translate(${(sinp(t * 3) * 18).toFixed(0)}px,${(sinp(t * 6) * 8).toFixed(0)}px) rotate(${(sinp(t * 3) * 6).toFixed(1)}deg);`);
    [1, 2, 3].forEach((i) => { const ph = ((t * 0.4 + i * 0.3) % 1); s("#g" + i, `${fb}transform:translate(${(sinp(t * 1.5 + i) * 14).toFixed(0)}px,${(-ph * 140).toFixed(0)}px) scale(${(0.6 + 0.5 * ph).toFixed(2)});opacity:${Math.sin(ph * Math.PI).toFixed(2)};`); });
    s("#kepala", `${fb}transform:rotate(${(sinp(t * 1.2) * 1.6).toFixed(2)}deg);`);
    kil("kilau", 1, 2);
  }
  if (n === "topeng-maksud") {
    ayun("topeng1", "50% 0%", 6, 1.4); ayun("topeng2", "50% 0%", 6, 1.4, 2);
    ayun("tali1", "50% 0%", 3, 1.4); ayun("tali2", "50% 0%", 3, 1.4, 2);
    s("#tangan", `${fb}transform:translateX(${(sinp(t * 1.4) * 30).toFixed(0)}px) rotate(${(sinp(t * 1.4) * 4).toFixed(1)}deg);`);
  }
  if (n === "hati-bertanya") {
    s("#hati", `${fb}transform:scale(${(1 + 0.08 * Math.max(0, sinp(t * 3))).toFixed(3)});`);
    s("#tanya", `${fb}transform:translateY(${(-6 - sinp(t * 1.6) * 10).toFixed(1)}px) rotate(${(sinp(t * 1.2) * 6).toFixed(1)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.55 + 0.35 * sinp(t * 2)).toFixed(2)};`);
    riakN("cincin", 2, 0.5);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  // ===== Episode "Tombol hapus" =====
  if (n === "jam-kenangan") {
    const q = kl((t - 0.3) / 6);
    s("#atas", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(1 - 0.5 * q).toFixed(3)});`);
    s("#bawah", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(0.4 + 0.6 * q).toFixed(3)});`);
    s("#aliran", `${fb}transform:scaleX(${(0.8 + 0.3 * sinp(t * 9)).toFixed(2)});`);
    apung("foto", 8, 1.2, 4);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.3 * sinp(t * 1.4)).toFixed(2)};`);
  }
  if (n === "galeri-hapus") {
    [5, 1, 9, 3, 7, 2, 8, 4, 6].forEach((id, k) => {
      const q = kl((t - 0.5 - k * 0.3) / 0.45), e = q * q;
      s("#f" + id, `${fb}transform:translateY(${(e * 260).toFixed(0)}px) scale(${(1 - 0.85 * e).toFixed(3)}) rotate(${(e * (id % 2 ? 40 : -40)).toFixed(0)}deg);opacity:${(1 - e).toFixed(2)};`);
    });
    s("#tutup", `transform-box:fill-box;transform-origin:0% 100%;transform:rotate(${(-22 * kl((t - 0.3) / 0.3) * (1 - kl((t - 3.4) / 0.3))).toFixed(1)}deg);`);
    s("#sampah", `${fb}transform:scale(${(1 + 0.02 * sinp(t * 20) * (t > 0.6 && t < 3.3 ? 1 : 0)).toFixed(3)});`);
  }
  if (n === "blokir-kontak") {
    const q = kl((t - 1.0) / 0.4);
    s("#larang", `${fb}transform:scale(${(q > 0 ? 1.6 - 0.6 * q : 0).toFixed(3)});opacity:${q.toFixed(2)};`);
    s("#avatar", `opacity:${(1 - 0.45 * q).toFixed(2)};`);
    s("#kartu", `${fb}transform:translateX(${(q >= 1 ? sinp(t * 30) * 8 * Math.exp(-(t - 1.4) * 5) : 0).toFixed(1)}px);`);
    s("#gembok", `${fb}transform:translateY(${(-60 * (1 - kl((t - 1.8) / 0.4))).toFixed(0)}px);opacity:${kl((t - 1.8) / 0.4).toFixed(2)};`);
  }
  if (n === "kedai-lagu") {
    for (let i = 1; i <= 4; i++) { const ph = (t * 0.35 + i * 0.25) % 1; s("#n" + i, `${fb}transform:translate(${(sinp(t * 1.8 + i * 2) * 30).toFixed(0)}px,${(-ph * 190).toFixed(0)}px) rotate(${(sinp(t * 2 + i) * 14).toFixed(0)}deg);opacity:${Math.sin(ph * Math.PI).toFixed(2)};`); }
    uapN("uap", 3);
    s("#radio", `${fb}transform:scale(${(1 + 0.012 * Math.abs(sinp(t * 6))).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(0.55 + 0.3 * sinp(t * 1.3)).toFixed(2)};`);
  }
  if (n === "kursi-kenangan") {
    const q = kl((t - 0.2) / 1.6);
    s("#sosok", `${fb}opacity:${(q * (0.82 + 0.12 * sinp(t * 2))).toFixed(2)};transform:translateY(${(18 * (1 - q)).toFixed(0)}px);`);
    s("#cahaya", `${fb}opacity:${(q * (0.6 + 0.25 * sinp(t * 1.5))).toFixed(2)};`);
    uapN("uap", 3); [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "ponsel-kosong") {
    for (let i = 1; i <= 6; i++) s("#k" + i, `opacity:${(kl((t - i * 0.12) / 0.3) * (0.7 + 0.2 * sinp(t * 1.6 + i))).toFixed(2)};`);
    pulsa("ikon", 0.04, 1.6);
    s("#layar", `${fb}opacity:${(0.96 + 0.04 * sinp(t * 4)).toFixed(2)};`);
  }
  if (n === "hati-simpan") {
    const q = kl((t - 0.5) / 1.2), e = q * q * (3 - 2 * q);
    s("#laci", `${fb}transform:translateY(${(40 * e).toFixed(0)}px);`);
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.9 - i * 0.35) / 0.8); s("#p" + i, `${fb}transform:translateY(${(60 * (1 - u) + sinp(t * 1.4 + i) * 7).toFixed(0)}px) rotate(${(sinp(t * 1.1 + i) * 3).toFixed(1)}deg);opacity:${u.toFixed(2)};`); });
    pulsa("hati", 0.025, 4);
    s("#cahaya", `${fb}opacity:${(e * (0.7 + 0.25 * sinp(t * 2))).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "sembuh-coret") {
    s("#penghapus", `${fb}transform:translate(${(sinp(t * 6.5) * 90).toFixed(0)}px,${(sinp(t * 13) * 14).toFixed(0)}px) rotate(${(sinp(t * 6.5) * 6).toFixed(1)}deg);`);
    s("#potret", `opacity:${(1 - 0.5 * kl(t / 2) + 0.35 * kl((t - 2.4) / 0.8)).toFixed(2)};`);
    [1, 2, 3].forEach((i) => { const ph = (t * 0.6 + i * 0.3) % 1; s("#s" + i, `${fb}transform:translate(${((i - 2) * 80 * ph).toFixed(0)}px,${(ph * ph * 170).toFixed(0)}px) rotate(${(ph * 280).toFixed(0)}deg);opacity:${(1 - ph).toFixed(2)};`); });
  }
  if (n === "jam-maju") {
    s("#jarum", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(t * 90).toFixed(0)}deg);`);
    s("#jarumJam", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(t * 8 + 60).toFixed(1)}deg);`);
    s("#matahari", `${fb}transform:translateY(${(90 * (1 - kl(t / 3))).toFixed(0)}px);`);
    s("#cahaya", `${fb}opacity:${(0.4 + 0.45 * kl(t / 3) + 0.1 * sinp(t * 2)).toFixed(2)};`);
    s("#panah", `${fb}opacity:${(0.6 + 0.4 * Math.abs(sinp(t * 2))).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  // ===== Episode "Pintu yang dibuka dari dalam" =====
  if (n === "hati-terluka") {
    gambar("retak", kl((t - 0.4) / 1.0));
    pulsa("hati", 0.04, 4);
    const ph = (t * 0.5) % 1;
    s("#tetes", `${fb}transform:translateY(${(ph * ph * 150).toFixed(0)}px);opacity:${(1 - kl((ph - 0.7) / 0.3)).toFixed(2)};`);
    s("#perban", `${fb}transform:rotate(${(sinp(t * 1.5) * 2).toFixed(1)}deg);opacity:${kl((t - 1.4) / 0.5).toFixed(2)};`);
  }
  if (n === "beban-malam") {
    gambar("benang", kl((t - 0.3) / 4));
    s("#jarum", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(t * 110).toFixed(0)}deg);`);
    apung("bulan", 8, 1, 2);
    [1, 2].forEach((i) => kil("bintang", i, 2));
  }
  if (n === "rumah-diperbaiki") {
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.2 - i * 0.3) / 0.6), e = 1 - (1 - u) * (1 - u); s("#keping" + i, `${fb}transform:translate(${((i - 2) * 150 * (1 - e)).toFixed(0)}px,${(-160 * (1 - e)).toFixed(0)}px) rotate(${((i - 2) * 30 * (1 - e)).toFixed(0)}deg);opacity:${u.toFixed(2)};`); });
    ayun("alat", "50% 100%", 14, 7);
    pulsa("rumah", 0.012, 7);
  }
  if (n === "lukisan-bingkai") {
    s("#bingkai", `${fb}transform:rotate(${(sinp(t * 0.9) * 0.6).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.6 + 0.3 * sinp(t * 2)).toFixed(2)};`);
    [1, 2].forEach((i) => kil("kilau", i, 2));
  }
  if (n === "pintu-tanpa-gagang") {
    const q = kl((t - 0.6) / 2), e = q * q * (3 - 2 * q);
    s("#kaca", `${fb}transform:translate(${(-260 + 260 * e + sinp(t * 2) * 10).toFixed(0)}px,${(-180 + 180 * e).toFixed(0)}px);`);
    gambar("lingkar", kl((t - 2.8) / 0.9));
    ayun("sulur", "50% 0%", 2, 1.2);
  }
  if (n === "pintu-terbuka") {
    const q = kl((t - 0.3) / 1.8), e = q * q * (3 - 2 * q);
    s("#daun", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${(1 - 0.62 * e).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(0.25 + 0.75 * e).toFixed(2)};`);
    s("#berkas", `${fb}opacity:${(e * (0.75 + 0.2 * sinp(t * 2))).toFixed(2)};`);
  }
  if (n === "kunci-paksa") {
    const dorong = Math.max(0, sinp(t * 4.2));
    s("#kunci1", `${fb}transform:translate(${(dorong * 42).toFixed(0)}px,0) rotate(${(dorong * sinp(t * 30) * 5).toFixed(1)}deg);`);
    ayun("kunci2", "50% 0%", 9, 2.2);
    const q = kl((t - 1.3) / 0.35);
    s("#silang", `${fb}transform:scale(${(q > 0 ? 1.6 - 0.6 * q : 0).toFixed(2)});opacity:${q.toFixed(2)};`);
  }
  if (n === "pintu-tertutup") {
    s("#cahaya", `${fb}opacity:${(0.55 + 0.35 * sinp(t * 1.8)).toFixed(2)};`);
    s("#celah", `opacity:${(0.6 + 0.4 * sinp(t * 1.8)).toFixed(2)};`);
  }
  if (n === "sulur-depan") {
    [1, 2, 3].forEach((i) => ayun("daun" + i, "50% 0%", 5, 1.1 + i * 0.3, i));
  }
  if (n === "gelembung-ucapan") {
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.1 - (i - 1) * 0.35) / 0.3); s("#g" + i, `${fb}transform:translateY(${(sinp(t * 1.8 + i * 2) * 9).toFixed(1)}px) scale(${(u < 1 ? 1.15 * u : 1).toFixed(3)});opacity:${u.toFixed(2)};`); });
    pulsa("tetes", 0.04, 4);
  }
  if (n === "topeng-senyum") {
    [1, 2, 3].forEach((i) => s("#t" + i, `${fb}transform:translateY(${(sinp(t * 1.4 + i * 2.1) * 18).toFixed(1)}px) rotate(${(sinp(t * 1.1 + i) * 7).toFixed(1)}deg);opacity:${kl((t - i * 0.25) / 0.4).toFixed(2)};`));
  }
  if (n === "benang-kusut") {
    gambar("benang", kl((t - 0.3) / 2.6));
    s("#gulung", `${fb}transform:rotate(${(sinp(t * 1.3) * 5).toFixed(1)}deg);`);
    s("#ujung", `${fb}opacity:${kl((t - 2.6) / 0.4).toFixed(2)};transform:scale(${(1 + 0.12 * sinp(t * 5)).toFixed(3)});`);
  }
  if (n === "laci-rahasia") {
    const q = kl((t - 2.2) / 1.1), e = q * q * (3 - 2 * q);
    s("#laci", `${fb}transform:translateY(${(-128 * e).toFixed(0)}px);`);
    s("#tetes", `${fb}opacity:${(1 - kl((e - 0.55) / 0.45)).toFixed(2)};`);
    ayun("kunci", "50% 0%", 8, 2.4);
  }
  if (n === "jempol") {
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.2 - (i - 1) * 0.6) / 0.3); s("#j" + i, `${fb}transform:translateY(${(sinp(t * 2.2 + i * 2) * 14).toFixed(1)}px) scale(${(u < 1 ? 1.2 * u : 1).toFixed(3)});opacity:${u.toFixed(2)};`); });
  }
  if (n === "perisai-kuat") {
    pulsa("perisai", 0.015, 3);
    gambar("retak", kl((t - 1.2) / 0.9));
    s("#tetes", `${fb}opacity:${kl((t - 2.0) / 0.4).toFixed(2)};transform:translateY(${(kl((t - 2.4) / 1.4) * 40).toFixed(0)}px);`);
    s("#kilau", `${fb}opacity:${(1 - kl((t - 1.2) / 0.5)).toFixed(2)};transform:rotate(${(t * 40).toFixed(0)}deg);`);
  }
  if (n === "jam-pasir-teduh") {
    const ph = (t * 1.3) % 1;
    s("#butir", `${fb}transform:translateY(${(ph * 26).toFixed(1)}px);opacity:${(1 - 0.6 * ph).toFixed(2)};`);
    s("#jam", `${fb}transform:rotate(${(sinp(t * 0.8) * 1.5).toFixed(2)}deg);`);
  }
  if (n === "dua-cangkir") {
    const e = 1 - Math.pow(1 - kl(t / 0.8), 3);
    s("#cangkir1", `transform:translateX(${(-90 * (1 - e)).toFixed(0)}px);`);
    s("#cangkir2", `transform:translateX(${(90 * (1 - e)).toFixed(0)}px);`);
    gambar("uap1", kl((t - 0.7) / 1.1));
    gambar("uap2", kl((t - 0.9) / 1.1));
    s("#hangat", `${fb}opacity:${(kl((t - 1.4) / 0.6) * (0.8 + 0.2 * sinp(t * 2.4))).toFixed(2)};`);
  }
  if (n === "aduk-kopi") {
    gambar("pusaran", kl(t / 1.4));
    s("#pusaran", `opacity:${(0.65 + 0.35 * sinp(t * 6)).toFixed(2)};`);
    s("#sendok", `transform:translate(${(Math.cos(t * 5.2) * 58 - 30).toFixed(1)}px,${(Math.sin(t * 5.2) * 30).toFixed(1)}px);`);
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.8 - i * 0.8) / 1.2); s("#gula" + i, `${fb}transform:translate(${(sinp(t * 4 + i * 2) * 14).toFixed(1)}px,${(sinp(t * 5 + i) * 9).toFixed(1)}px) scale(${(1 - 0.85 * u).toFixed(2)});opacity:${(1 - u).toFixed(2)};`); });
  }
  if (n === "sendok-diangkat") {
    const q = kl((t - 0.7) / 1.8), e = q * q * (3 - 2 * q);
    s("#sendok", `${fb}transform:translate(${(-230 * (1 - e)).toFixed(0)}px,${(-420 * (1 - e) - 140 * Math.sin(Math.PI * e)).toFixed(0)}px) rotate(${(-68 * (1 - e)).toFixed(1)}deg);`);
    s("#tetes", `opacity:${kl((t - 2.6) / 0.5).toFixed(2)};`);
  }
  if (n === "sendok-terlupa") {
    s("#sorot", `opacity:${(1 - 0.75 * kl((t - 0.8) / 2.2)).toFixed(2)};`);
    s("#sendok", `${fb}transform:rotate(${(sinp(t * 1.1) * 1.2).toFixed(2)}deg);`);
  }
  if (n === "pujian" || n === "amplop-kesempatan") {
    const pre = n === "pujian" ? "p" : "a";
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.2 - (i - 1) * 0.45) / 0.3); s("#" + pre + i, `${fb}transform:translateY(${(sinp(t * 2 + i * 2) * 16).toFixed(1)}px) scale(${(u < 1 ? 1.2 * u : 1).toFixed(3)});opacity:${u.toFixed(2)};`); });
  }
  if (n === "jembatan-damai") {
    const e = 1 - Math.pow(1 - kl(t / 0.9), 3);
    s("#kiri", `transform:translateX(${(-190 * (1 - e)).toFixed(0)}px);`);
    s("#kanan", `transform:translateX(${(190 * (1 - e)).toFixed(0)}px);`);
    const u = kl((t - 0.9) / 0.35);
    s("#hati", `${fb}transform:scale(${(u < 1 ? 1.3 * u : 1 + 0.05 * sinp(t * 5)).toFixed(3)});opacity:${u.toFixed(2)};`);
  }
  if (n === "daftar-kontak") {
    [1, 2, 4, 5].forEach((i) => { const u = kl((t - i * 0.12) / 0.35); s("#baris" + i, `transform:translateX(${(60 * (1 - u)).toFixed(0)}px);opacity:${u.toFixed(2)};`); });
    const q = kl((t - 2.0) / 2.2);
    s("#baris3", `transform:translateX(${(150 * q * q).toFixed(0)}px);opacity:${(1 - 0.94 * q).toFixed(2)};`);
  }
  if (n === "gelombang-telepon") {
    [1, 2, 3].forEach((i) => s("#g" + i, `opacity:${(0.15 + 0.85 * Math.max(0, sinp(t * 6 - i * 1.3))).toFixed(2)};`));
  }
  if (n === "kain-balik") {
    const q = kl((t - 1.4) / 1.0);
    s("#depan", `${fb}transform:scaleX(${Math.max(0, 1 - q * 2).toFixed(3)});`);
    s("#dalam", `${fb}transform:scaleX(${Math.max(0, q * 2 - 1).toFixed(3)});opacity:${q > 0.5 ? 1 : 0};`);
    gambar("jahitan", kl((t - 2.5) / 2.2));
  }
  if (n === "jahitan-jarum") {
    const q = kl((t - 0.1) / 1.5), e = q * q * (3 - 2 * q);
    gambar("benang", e);
    s("#jarum", `transform:translate(${(-430 * (1 - e)).toFixed(0)}px,${(120 * (1 - e) + sinp(t * 14) * 16 * (1 - e)).toFixed(0)}px);`);
  }
  if (n === "pujian-kain") {
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.5 - (i - 1) * 1.4) / 0.35); s("#s" + i, `${fb}transform:translateY(${(sinp(t * 1.8 + i * 2) * 16).toFixed(1)}px) scale(${(u < 1 ? 1.25 * u : 1).toFixed(3)});opacity:${u.toFixed(2)};`); });
  }
  if (n === "panggung-sorot") {
    [1, 2].forEach((i) => s("#sorot" + i, `transform-box:fill-box;transform-origin:${i === 1 ? "0% 0%" : "100% 0%"};transform:rotate(${(sinp(t * 1.2 + i * 3) * 7).toFixed(2)}deg);`));
    s("#konfeti", `transform:translateY(${(-60 + Math.min(t, 6) * 22).toFixed(0)}px);opacity:${kl(t / 0.6).toFixed(2)};`);
  }
  if (n === "etalase-tunda") {
    s("#gaun", `${fb}transform:scale(${(1 + 0.015 * sinp(t * 2)).toFixed(3)});`);
    s("#label", `transform-box:fill-box;transform-origin:50% 0%;transform:rotate(${(sinp(t * 2.4) * 9).toFixed(1)}deg);`);
    s("#kilau", `${fb}opacity:${(0.3 + 0.7 * Math.abs(sinp(t * 2.6))).toFixed(2)};`);
  }
  if (n === "kepingan-hidup") {
    const q = kl((t - 1.6) / 3), e = q * q * (3 - 2 * q);
    [1, 2, 3, 4, 5].forEach((i) => s("#k" + i, `${fb}transform:translate(${((i % 2 ? 1 : -1) * 60 * e).toFixed(0)}px,${(sinp(t * 2 + i) * 12 - 70 * e).toFixed(0)}px) rotate(${(sinp(t * 1.5 + i * 2) * 14 * (1 - e)).toFixed(1)}deg);`));
  }
  if (n === "benang-menyambung" || n === "sulaman-hati") {
    gambar("benang", kl((t - 0.2) / 2.2));
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.2 - (i - 1) * 0.4) / 0.35); s("#h" + i, `${fb}transform:scale(${(u < 1 ? 1.25 * u : 1 + 0.045 * Math.max(0, sinp(t * 4.5 - i))).toFixed(3)});opacity:${u.toFixed(2)};`); });
    s("#cahaya", `${fb}opacity:${(0.6 + 0.4 * sinp(t * 2.2)).toFixed(2)};`);
  }
  if (n === "cabut-label") {
    const q = kl((t - 1.2) / 1.2);
    s("#kado", `${fb}transform:scale(${(1 + 0.04 * Math.sin(Math.PI * kl((t - 1.1) / 0.5))).toFixed(3)});`);
    const jatuh = `translate(${(120 * q).toFixed(0)}px,${(560 * q * q - 90 * Math.sin(Math.PI * kl(q * 2))).toFixed(0)}px) rotate(${(70 * q).toFixed(1)}deg)`;
    ["label", "tali"].forEach((x) => s("#" + x, `transform-origin:620px 280px;transform:${jatuh};opacity:${(1 - kl((q - 0.6) / 0.4)).toFixed(2)};`));
  }
  if (n === "kado-balik") {
    const q = kl((t - 1.6) / 1.0);
    s("#depan", `${fb}transform:scaleX(${Math.max(0, 1 - q * 2).toFixed(3)});`);
    s("#belakang", `${fb}transform:scaleX(${Math.max(0, q * 2 - 1).toFixed(3)});opacity:${q > 0.5 ? 1 : 0};`);
    s("#label", `transform-box:fill-box;transform-origin:0% 0%;transform:rotate(${(sinp(t * 3.4) * 10 * kl((t - 2.6) / 0.3)).toFixed(1)}deg);opacity:${q > 0.95 ? 1 : 0};`);
  }
  if (n === "label-bertumpuk") {
    [1, 2, 3, 4, 5, 6].forEach((i) => { const u = kl((t - (i - 1) * 0.32) / 0.3), e = u * u; s("#l" + i, `${fb}transform:translateY(${(-520 * (1 - e)).toFixed(0)}px) rotate(${(sinp(t * 2.6) * (i > 3 ? i - 3 : 0) * 0.9 * u).toFixed(2)}deg);opacity:${u > 0 ? 1 : 0};`); });
  }
  if (n === "kado-tagihan") {
    const q = kl((t - 1.6) / 0.9);
    s("#kado", `${fb}transform:scaleX(${Math.max(0, 1 - q * 2).toFixed(3)});opacity:${q < 0.5 ? 1 : 0};`);
    s("#tagihan", `${fb}transform:scaleX(${Math.max(0, q * 2 - 1).toFixed(3)});opacity:${q > 0.5 ? 1 : 0};`);
    const c = kl((t - 3.4) / 0.3);
    s("#cap", `${fb}transform:scale(${(c > 0 ? 2.2 - 1.2 * c : 0).toFixed(2)});opacity:${c.toFixed(2)};`);
  }
  if (n === "pita-bungkus") {
    gambar("pita", kl((t - 0.2) / 2.2));
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.2 - (i - 1) * 0.5) / 0.35); s("#s" + i, `${fb}transform:translateY(${(sinp(t * 1.8 + i * 2) * 14).toFixed(1)}px) scale(${(u < 1 ? 1.25 * u : 1).toFixed(3)});opacity:${u.toFixed(2)};`); });
  }
  if (n === "spidometer") {
    const q = kl((t - 0.2) / 3.2), e = q * q * (3 - 2 * q);
    s("#jarum", `transform-origin:500px 520px;transform:rotate(${(-125 + 225 * e + sinp(t * 22) * 2.5 * q).toFixed(1)}deg);`);
    gambar("busur", e);
    s("#lampu", `${fb}opacity:${(t < 3.4 ? 0.2 : 0.55 + 0.45 * Math.abs(sinp(t * 7))).toFixed(2)};`);
  }
  if (n === "mobil-sport") {
    const e = 1 - Math.pow(1 - kl(t / 1.4), 3);
    const x = (-1100 * (1 - e)).toFixed(0);
    s("#mobil,." + k + " #pita", `transform:translateX(${x}px);`);
    ["roda1", "roda2"].forEach((r2) => s("#" + r2, `${fb}transform:translateX(${x}px) rotate(${(720 * e).toFixed(0)}deg);`));
    s("#kilau", `${fb}opacity:${(kl((t - 1.4) / 0.4) * (0.4 + 0.6 * Math.abs(sinp(t * 3)))).toFixed(2)};`);
  }
  if (n === "pedal-kosong") {
    s("#gas", `${fb}transform-origin:50% 0%;transform:translateY(${(Math.max(0, sinp(t * 4)) * 14).toFixed(1)}px);`);
    s("#kosong", `stroke-dashoffset:${(-t * 60).toFixed(0)};`);
    const u = kl((t - 0.9) / 0.3);
    s("#silang", `${fb}transform:scale(${(u > 0 ? 1.8 - 0.8 * u + 0.05 * sinp(t * 6) : 0).toFixed(3)});opacity:${u.toFixed(2)};`);
  }
  if (n === "jalan-hidup") {
    const e = 1 - Math.pow(1 - kl(t / 2.6), 2);
    s("#mobil", `transform:translate(${(-150 * (1 - e)).toFixed(0)}px,${(70 * (1 - e)).toFixed(0)}px);`);
    s("#lampu", `${fb}transform:scale(${(1 + 0.04 * Math.max(0, sinp(t * 4.5))).toFixed(3)});`);
  }
  if (n === "sorak-laju") {
    [1, 2, 3].forEach((i) => { const u = kl((t - 0.2 - (i - 1) * 0.45) / 0.3); s("#s" + i, `${fb}transform:translateY(${(sinp(t * 3 + i * 2) * 18).toFixed(1)}px) scale(${(u < 1 ? 1.3 * u : 1 + 0.06 * sinp(t * 6 + i)).toFixed(3)});opacity:${u.toFixed(2)};`); });
    s("#angin", `transform:translateX(${(sinp(t * 7) * 26).toFixed(0)}px);`);
  }
  if (n === "rumah-tiba") {
    const e = 1 - Math.pow(1 - kl(t / 2.4), 3);
    s("#mobil", `transform:translateX(${(-260 * (1 - e)).toFixed(0)}px);opacity:${kl(t / 0.4).toFixed(2)};`);
    s("#cahaya", `${fb}opacity:${(0.65 + 0.35 * sinp(t * 1.8)).toFixed(2)};`); s("#cahaya>circle:first-of-type", "r:300px;");
  }
  if (n === "piring-jatuh") {
    // jatuh berputar, membentur, lalu lima keping terhambur dan berhenti
    const q = kl(t / 0.95), pecah = t >= 0.95;
    const h = 1 - Math.pow(1 - kl((t - 0.95) / 0.8), 3);
    s("#piring", `${fb}opacity:${pecah ? 0 : 1};transform:translateY(${(-300 * (1 - q * q)).toFixed(0)}px) rotate(${(-160 * (1 - q)).toFixed(1)}deg);`);
    [[-210, 40, -38], [-105, -95, 24], [10, 75, -16], [125, -80, 34], [225, 35, 46]].forEach(([dx, dy, r], i) =>
      s("#k" + (i + 1), `${fb}opacity:${pecah ? 1 : 0};transform:translate(${(dx * h).toFixed(0)}px,${(dy * h - 90 * Math.sin(Math.PI * h) * (i % 2 ? 1 : 0.6)).toFixed(0)}px) rotate(${(r * h).toFixed(1)}deg);`));
    s("#debu", `${fb}opacity:${(pecah ? 1 - kl((t - 1.3) / 1.2) : 0).toFixed(2)};transform:scale(${(0.6 + 0.7 * h).toFixed(3)});`);
  }
  if (n === "dua-piring") {
    ["kiri", "kanan"].forEach((id, i) => { const u = 1 - Math.pow(1 - kl((t - i * 0.7) / 0.6), 3); s("#" + id, `${fb}opacity:${kl((t - i * 0.7) / 0.25).toFixed(2)};transform:translateX(${((i ? 1 : -1) * 260 * (1 - u)).toFixed(0)}px) rotate(${(sinp(t * 1.6 + i) * 1.5).toFixed(2)}deg);`); });
    const u = kl((t - 2.2) / 0.35);
    s("#sama", `${fb}opacity:${u.toFixed(2)};transform:scale(${(u < 1 ? 1.7 - 0.7 * u : 1 + 0.06 * sinp(t * 5)).toFixed(3)});`);
  }
  if (n === "timbangan") {
    const e = kl((t - 0.8) / 1.6), sdt = 11 * e * e * (3 - 2 * e) + sinp(t * 3) * 1.2 * (1 - e * 0.6);
    s("#lengan", `transform-origin:500px 330px;transform:rotate(${sdt.toFixed(2)}deg);`);
    s("#hati", `${fb}transform:scale(${(1 + 0.07 * Math.max(0, sinp(t * 4.6))).toFixed(3)});`);
    s("#petir", `${fb}opacity:${(0.72 + 0.28 * Math.abs(sinp(t * 9))).toFixed(2)};`);
  }
  if (n === "cermin-rumah") {
    s("#pantulan", `${fb}opacity:${kl((t - 0.3) / 1.2).toFixed(2)};transform:scale(${(1.08 - 0.08 * kl(t / 3)).toFixed(3)});`);
    s("#kilau", `${fb}transform:translateX(${(sinp(t * 1.4) * 40).toFixed(0)}px);opacity:${(0.4 + 0.5 * Math.abs(sinp(t * 2))).toFixed(2)};`);
  }
  if (n === "sumbu-sabar") {
    const api = (id: string, dari: number) => { const u = kl((t - dari) / 0.25); s("#" + id, `transform-origin:50% 100%;transform-box:fill-box;opacity:${u.toFixed(2)};transform:scale(${(u * (1 + 0.14 * sinp(t * 17 + dari) + (dari > 1 ? 0.45 * kl((t - 2.4) / 0.5) : 0))).toFixed(3)});`); };
    api("api1", 0.4);
    api("api2", 1.9);
  }
  if (n === "jendela-senja") {
    s("#matahari", `transform:translateY(${(70 * kl(t / 4)).toFixed(0)}px);`);
    s("#lampu", `${fb}opacity:${(kl((t - 1.2) / 1.5) * (0.85 + 0.15 * sinp(t * 2.2))).toFixed(2)};`);
  }
  if (n === "kintsugi-hati") {
    // lima keping pulang ke tempatnya, lalu garis emas menyambung
    const h = 1 - Math.pow(1 - kl((t - 0.3) / 2.4), 3), sisa = 1 - h;
    [[-200, -90, -30], [190, -120, 26], [-230, 150, 22], [220, 130, -24], [10, 260, 16]].forEach(([dx, dy, r], i) =>
      s("#k" + (i + 1), `${fb}transform:translate(${(dx * sisa).toFixed(0)}px,${(dy * sisa).toFixed(0)}px) rotate(${(r * sisa).toFixed(1)}deg);`));
    gambar("emas", kl((t - 2.6) / 1.8));
    s("#cahaya", `${fb}opacity:${(kl((t - 3) / 1.5) * (0.8 + 0.2 * sinp(t * 2.5))).toFixed(2)};`);
  }
  if (n === "balon") s("#tali", `${fb}transform:rotate(${(5 * sinp(t * 2.1)).toFixed(2)}deg);`);
  if (n === "tunas") {
    gambar("batang", kl(t / 1.6));
    [["d1", 1.0], ["d2", 1.8], ["d3", 2.6]].forEach(([id, t0]) => {
      const q = kl((t - +t0) / 0.7);
      s("#" + id, `transform-box:fill-box;transform-origin:${id === "d2" ? "0% 100%" : id === "d1" ? "100% 100%" : "50% 100%"};transform:scale(${(q * (1.1 - 0.1 * q)).toFixed(3)}) rotate(${(sinp(t * 1.4) * 2).toFixed(1)}deg);opacity:${Math.min(1, q * 3).toFixed(2)};`);
    });
    s("#jarum", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(t * 70).toFixed(0)}deg);`);
  }
  if (n === "buku") {
    const ph = (t * 0.5) % 1;
    s("#halaman", `transform-box:view-box;transform-origin:50% 50%;transform:translateX(0) scaleX(${Math.cos(ph * Math.PI).toFixed(3)});`);
  }
  if (n === "sangkar") {
    const q = kl((t - 0.5) / 1.2), e = q * q * (3 - 2 * q);
    s("#ayun", `transform-box:view-box;transform-origin:50% 0%;transform:rotate(${(2.2 * sinp(t * 1.5)).toFixed(2)}deg);`);
    s("#pintu", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${(1 - 0.86 * e).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(e * (0.8 + 0.2 * sinp(t * 2.4))).toFixed(2)};`);
  }
  if (n === "sangkar-tutup") {
    s("#ayun", `transform-box:view-box;transform-origin:50% 0%;transform:rotate(${(1.2 * sinp(t * 1.1)).toFixed(2)}deg);`);
    s("#lampu", `${fb}opacity:${(0.78 + 0.18 * sinp(t * 2.1)).toFixed(2)};`);
  }
  if (n === "tanda-tanya") {
    [["q1", 0.1], ["q2", 0.7], ["q3", 1.3]].forEach(([id, t0], i) => {
      const q = kl((t - +t0) / 0.5);
      s("#" + id, `${fb}transform:translateY(${(sinp(t * 2 + i) * 8).toFixed(1)}px) scale(${(q * (1.15 - 0.15 * q)).toFixed(3)});opacity:${Math.min(1, q * 3).toFixed(2)};`);
    });
  }
  if (n === "langit-gelap" || n === "langit-luas") {
    for (let i = 1; i <= 4; i++) s("#awan" + i, `${fb}transform:translateX(${(sinp(t * 0.35 + i * 1.7) * 55 + t * (8 + i * 4)).toFixed(1)}px);`);
    s("#matahari", `${fb}transform:scale(${(1 + 0.06 * sinp(t * 1.4)).toFixed(3)});`);
    s("#burung", `${fb}transform:translate(${(t * 24).toFixed(0)}px,${(-t * 8 + sinp(t * 3) * 5).toFixed(1)}px);`);
    for (let i = 1; i <= 3; i++) s("#burung" + i, `${fb}transform:translate(${(t * (46 + i * 12)).toFixed(0)}px,${(-t * (16 + i * 5) + sinp(t * 4 + i) * 8).toFixed(1)}px) scaleY(${(0.8 + 0.3 * sinp(t * 7 + i)).toFixed(2)});`);
  }
  if (n === "rantai-hati") {
    s("#hati", `${fb}transform:scale(${(1 + 0.035 * Math.max(0, sinp(t * 4))).toFixed(3)});`);
    s("#gembok", `transform-box:fill-box;transform-origin:50% 0%;transform:rotate(${(6 * sinp(t * 2.2)).toFixed(2)}deg);`);
    s("#rantai", `${fb}transform:translate(${(1.8 * sinp(t * 9)).toFixed(1)}px,${(1.2 * sinp(t * 7)).toFixed(1)}px);`);
  }
  if (n === "bintang-redup") {
    s("#bintang", `${fb}opacity:${(0.55 + 0.35 * Math.abs(sinp(t * 2.8) * sinp(t * 1.1 + 1))).toFixed(2)};transform:scale(${(0.98 + 0.02 * sinp(t * 3)).toFixed(3)});`);
    gambar("retak", kl(t / 1.1));
  }
  if (n === "pintu-akrab") {
    s("#lampu", `${fb}opacity:${(0.5 + 0.3 * Math.abs(sinp(t * 5.3) * sinp(t * 1.7))).toFixed(2)};`);
    s("#debu", `${fb}transform:translate(${(sinp(t * 0.8) * 14).toFixed(1)}px,${(-((t * 18) % 80)).toFixed(1)}px);`);
  }
  if (n === "pintu-asing") {
    s("#cahaya", `${fb}opacity:${(0.65 + 0.3 * sinp(t * 1.6)).toFixed(2)};transform:scale(${(1 + 0.03 * sinp(t * 1.6)).toFixed(3)});`);
    for (let i = 1; i <= 4; i++) s("#bintang" + i, `${fb}opacity:${(0.4 + 0.6 * Math.abs(sinp(t * 2.3 + i * 1.3))).toFixed(2)};transform:scale(${(0.6 + 0.6 * Math.abs(sinp(t * 2.3 + i * 1.3))).toFixed(2)}) rotate(${(t * 30 * i).toFixed(0)}deg);`);
  }
  if (n === "pintu-cahaya") {
    const q = kl((t - 0.3) / 1.6), e = q * q * (3 - 2 * q);
    s("#daunKiri", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${(1 - 0.88 * e).toFixed(3)});`);
    s("#daunKanan", `transform-box:fill-box;transform-origin:100% 50%;transform:scaleX(${(1 - 0.88 * e).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(0.5 + 0.5 * e).toFixed(2)};transform:scale(${(0.7 + 0.35 * e + 0.03 * sinp(t * 2)).toFixed(3)});`);
    s("#berkas", `transform-box:fill-box;transform-origin:50% 100%;opacity:${(e * 0.9).toFixed(2)};transform:rotate(${(sinp(t * 0.5) * 4).toFixed(2)}deg) scale(${(0.6 + 0.5 * e).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}opacity:${(e * (0.4 + 0.6 * Math.abs(sinp(t * 3 + i * 1.7)))).toFixed(2)};transform:scale(${(0.5 + 0.7 * Math.abs(sinp(t * 3 + i * 1.7))).toFixed(2)}) rotate(${(t * 40).toFixed(0)}deg);`);
  }
  // Santo Yosef (22 Des 2026): bengkel, perapian, ruang tamu, pintu, motor, kamar, palungan, cahaya hangat
  if (n === "bengkel-kilau") {
    s("#kilau", `${fb}opacity:${(0.8 + 0.2 * sinp(t * 1.6)).toFixed(2)};`);
    for (let i = 1; i <= 3; i++) {
      const ph = (t * 0.32 + i * 0.33) % 1;
      s("#cincin" + i, `${fb}transform:scale(${(0.7 + 0.9 * ph).toFixed(3)});opacity:${((1 - ph) * 0.9).toFixed(2)};`);
    }
    s("#lentera", `transform-box:fill-box;transform-origin:50% 0%;transform:rotate(${(1.8 * sinp(t * 1.2)).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.8 + 0.15 * sinp(t * 2.7) * sinp(t * 0.9 + 1)).toFixed(2)};transform:scale(${(1 + 0.03 * sinp(t * 1.9)).toFixed(3)});`);
    for (let i = 1; i <= 4; i++) {
      const ph = (t * (0.2 + 0.03 * i) + i * 0.23) % 1;
      s("#s" + i, `${fb}transform:translate(${(14 * sinp(t + i)).toFixed(0)}px,${(70 * ph).toFixed(0)}px) rotate(${(30 * ph * (i % 2 ? 1 : -1)).toFixed(0)}deg);opacity:${(Math.min(1, ph * 5) * (1 - ph * 0.6)).toFixed(2)};`);
    }
  }
  if (n === "relief-batu") {
    s("#cahaya", `${fb}opacity:${(0.65 + 0.2 * sinp(t * 0.9)).toFixed(2)};`);
    s("#debu", `${fb}transform:translate(${(18 * sinp(t * 0.7)).toFixed(0)}px,${(-26 * ((t * 0.12) % 1)).toFixed(0)}px);opacity:${(0.6 + 0.3 * sinp(t * 1.3)).toFixed(2)};`);
  }
  if (n === "perapian-kain") {
    s("#api", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(1 + 0.08 * sinp(t * 8) + 0.05 * sinp(t * 21)).toFixed(3)}) scaleX(${(1 - 0.04 * sinp(t * 8)).toFixed(3)}) rotate(${(2.6 * sinp(t * 4.6)).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.78 + 0.18 * sinp(t * 3.2 + 1)).toFixed(2)};transform:scale(${(1 + 0.05 * sinp(t * 2.4)).toFixed(3)});`);
    s("#bara", `${fb}opacity:${(0.75 + 0.25 * sinp(t * 5.3) * sinp(t * 1.7)).toFixed(2)};`);
    for (let i = 1; i <= 3; i++) {
      const ph = (t * 0.3 + i * 0.33) % 1;
      s("#uap" + i, `${fb}transform:translate(${(18 * (i - 2) * ph).toFixed(0)}px,${(-150 * ph).toFixed(0)}px);opacity:${(Math.min(1, ph * 5) * (1 - ph)).toFixed(2)};`);
    }
  }
  if (n === "ruang-tamu") {
    const piv = (x: number, y: number) => `transform-box:view-box;transform-origin:${x}px ${y}px;`;
    s("#jarum-menit", `${piv(776, 264)}transform:rotate(${(t * 36).toFixed(1)}deg);`);
    s("#jarum-jam", `${piv(776, 264)}transform:rotate(${(t * 3).toFixed(1)}deg);`);
    s("#lampu", `transform-box:fill-box;transform-origin:50% 0%;transform:rotate(${(1.2 * sinp(t * 1.1)).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.82 + 0.14 * sinp(t * 2.1) * sinp(t * 0.8 + 1)).toFixed(2)};`);
    s("#bingkai", `${fb}opacity:${(0.88 + 0.12 * sinp(t * 1.5)).toFixed(2)};`);
    for (let i = 1; i <= 4; i++) s("#f" + i, `${fb}opacity:${(0.82 + 0.18 * sinp(t * 1.2 + i * 1.3)).toFixed(2)};`);
    s("#tuas", `${fb}transform:rotate(${(8 * kl((t - 0.9) / 0.3)).toFixed(1)}deg);`);
  }
  if (n === "pintu-kunci") {
    const q = kl((t - 0.5) / 1.0), e = q * q * (3 - 2 * q);
    const q2 = kl((t - 1.5) / 0.8), e2 = q2 * q2 * (3 - 2 * q2);
    s("#kunci", `transform-box:view-box;transform-origin:616px 642px;transform:rotate(${(90 * e).toFixed(1)}deg);`);
    s("#palang", `${fb}transform:translateX(${(-48 * e2).toFixed(0)}px);`);
    s("#celah", `${fb}opacity:${(0.8 + 0.2 * sinp(t * 2.2) - 0.45 * e2).toFixed(2)};`);
  }
  if (n === "halaman-motor") {
    s("#bulan", `${fb}transform:scale(${(1 + 0.03 * sinp(t * 1.1)).toFixed(3)});opacity:${(0.9 + 0.1 * sinp(t * 0.8)).toFixed(2)};`);
    s("#senter", `transform-box:fill-box;transform-origin:0% 50%;transform:rotate(${(4 * sinp(t * 0.9)).toFixed(2)}deg);opacity:${(0.85 + 0.1 * sinp(t * 3)).toFixed(2)};`);
    s("#lampu", `${fb}opacity:${(0.82 + 0.15 * sinp(t * 2.3)).toFixed(2)};`);
  }
  if (n === "kamar-dompet") {
    s("#cahaya", `${fb}opacity:${(0.8 + 0.16 * sinp(t * 2.4 + 1)).toFixed(2)};transform:scale(${(1 + 0.04 * sinp(t * 1.8)).toFixed(3)});`);
    s("#selimut", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(1 + 0.012 * sinp(t * 1.3)).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) s("#uang" + i, `${fb}transform:translate(${(5 * sinp(t * 1.4 + i)).toFixed(1)}px,${(-9 * Math.max(0, sinp(t * 1.1 + i * 1.7))).toFixed(1)}px) rotate(${(2.5 * sinp(t * 1.2 + i)).toFixed(2)}deg);`);
  }
  if (n === "palungan-lilin") {
    s("#api", `transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(${(1 + 0.06 * sinp(t * 9) + 0.04 * sinp(t * 23)).toFixed(3)}) scaleX(${(1 - 0.03 * sinp(t * 9)).toFixed(3)}) rotate(${(2.2 * sinp(t * 5)).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.8 + 0.15 * sinp(t * 3 + 1)).toFixed(2)};transform:scale(${(1 + 0.04 * sinp(t * 2.6)).toFixed(3)});`);
    s("#jerami", `${fb}opacity:${(0.92 + 0.08 * sinp(t * 1.4)).toFixed(2)};`);
  }
  if (n === "cahaya-hangat") {
    s("#cahaya", `${fb}opacity:${(0.82 + 0.15 * sinp(t * 1.1)).toFixed(2)};transform:scale(${(1 + 0.05 * sinp(t * 0.9)).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}opacity:${(0.45 + 0.5 * Math.max(0, sinp(t * 1.5 + i * 2.1))).toFixed(2)};transform:scale(${(0.85 + 0.3 * Math.max(0, sinp(t * 1.5 + i * 2.1))).toFixed(3)});`);
  }
  if (n === "rumah-berganti") {
    const on = Math.min(1, Math.max(0, (t - 0.3) / 1.1));
    s("#jendela1", `opacity:${(0.25 + 0.75 * on * (0.94 + 0.06 * sinp(t * 7))).toFixed(2)};`);
    s("#jendela2", `opacity:${(0.2 + 0.8 * Math.min(1, Math.max(0, (t - 0.7) / 1.1)) * (0.94 + 0.06 * sinp(t * 6 + 1))).toFixed(2)};`);
    s("#lampu-teras", `${fb}opacity:${(0.6 + 0.4 * Math.min(1, Math.max(0, (t - 1.1) / 0.9))).toFixed(2)};`);
    s("#cahaya", `${fb}opacity:${(0.3 + 0.55 * on + 0.08 * sinp(t * 2.3)).toFixed(2)};transform:scale(${(1 + 0.04 * sinp(t * 1.7)).toFixed(3)});`);
    const sw = Math.min(1, Math.max(0, (t - 0.3) / 1.9));
    s("#cat", `transform:translateX(${(sw * sw * (3 - 2 * sw) * 640).toFixed(0)}px);`);
  }
  if (n === "mobil-lewat") {
    s("#badan", `transform:translateY(${(3 * sinp(t * 9)).toFixed(1)}px);`);
    s("#roda1", `${fb}transform:rotate(${(t * 420).toFixed(0)}deg);`);
    s("#roda2", `${fb}transform:rotate(${(t * 420).toFixed(0)}deg);`);
    s("#lampu-depan", `${fb}opacity:${(0.85 + 0.15 * sinp(t * 3)).toFixed(2)};`);
    s("#cahaya-lampu", `${fb}opacity:${(0.6 + 0.2 * sinp(t * 2.2)).toFixed(2)};`);
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.7 + i * 0.33) % 1;
      s("#debu", `${fb}transform:translateX(${(-60 * ph).toFixed(0)}px);opacity:${(0.8 * (1 - ph)).toFixed(2)};`);
    }
  }
  if (n === "lemari-baju") {
    const buka = Math.min(1, Math.max(0, t / 0.9));
    s("#pintu-kiri", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${(1 - 0.12 * (1 - buka) + 0.02 * sinp(t * 1.4)).toFixed(3)});`);
    s("#pintu-kanan", `transform-box:fill-box;transform-origin:100% 50%;transform:scaleX(${(1 - 0.12 * (1 - buka) + 0.02 * sinp(t * 1.4 + 1)).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) {
      const lepas = Math.min(1, Math.max(0, (t - 0.7 - i * 0.35) / 0.9));
      s("#baju" + i, `transform-box:fill-box;transform-origin:50% 0%;transform:rotate(${((5 + 2 * i) * sinp(t * (1.5 + 0.3 * i) + i) * (1 - lepas)).toFixed(1)}deg) translate(${(60 * lepas * (i % 2 ? 1 : -1)).toFixed(0)}px,${(-170 * lepas * lepas).toFixed(0)}px);opacity:${(1 - lepas * 0.85).toFixed(2)};`);
    }
    s("#tumpukan", `${fb}opacity:${(1 - Math.min(1, Math.max(0, (t - 1.9) / 1.2)) * 0.5).toFixed(2)};`);
  }
  if (n === "kursi-jabatan") {
    s("#kursi", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(3 * sinp(t * 0.9)).toFixed(2)}deg);`);
    s("#plakat", `${fb}transform:scale(${(1 + 0.025 * sinp(t * 1.4)).toFixed(3)});`);
    s("#cahaya", `${fb}opacity:${(0.7 + 0.15 * sinp(t * 2)).toFixed(2)};`);
    s("#lampu-meja", `${fb}opacity:${(0.9 + 0.08 * sinp(t * 11) * sinp(t * 2.3)).toFixed(2)};`);
    for (let i = 1; i <= 2; i++) s("#kertas" + i, `${fb}transform:translate(${(10 * sinp(t * 0.8 + i)).toFixed(0)}px,${(-6 * sinp(t * 1.1 + i * 2)).toFixed(0)}px) rotate(${(3 * sinp(t * 0.7 + i)).toFixed(1)}deg);`);
  }
  if (n === "amplop") {
    const bk = Math.min(1, Math.max(0, (t - 0.2) / 0.9));
    s("#tutup", `transform-box:fill-box;transform-origin:50% 0%;transform:scaleY(${(1 - 1.7 * bk).toFixed(3)});`);
    s("#uang1", `${fb}transform:translate(${(8 * sinp(t * 1.2)).toFixed(0)}px,${(-40 * bk).toFixed(0)}px) rotate(${(-4 * bk).toFixed(1)}deg);`);
    s("#uang2", `${fb}transform:translate(${(-8 * sinp(t * 1.1 + 1)).toFixed(0)}px,${(-70 * bk).toFixed(0)}px) rotate(${(5 * bk).toFixed(1)}deg);`);
    s("#kilau", `${fb}opacity:${(0.5 + 0.5 * Math.abs(sinp(t * 2.6))).toFixed(2)};transform:scale(${(0.9 + 0.2 * sinp(t * 3)).toFixed(3)});`);
  }
  if (n === "meja-makan") {
    s("#lampu", `transform-box:fill-box;transform-origin:50% 0%;transform:rotate(${(1.4 * sinp(t * 1.1)).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.8 + 0.15 * sinp(t * 2.3) * sinp(t * 0.8 + 1)).toFixed(2)};transform:scale(${(1 + 0.03 * sinp(t * 1.5)).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) {
      const ph = (t * 0.3 + i * 0.33) % 1;
      s("#uap" + i, `${fb}transform:translate(${(16 * (i - 2) * ph).toFixed(0)}px,${(-130 * ph).toFixed(0)}px);opacity:${(Math.min(1, ph * 5) * (1 - ph)).toFixed(2)};`);
    }
  }
  if (n === "pintu-kunjungan") {
    const bk = Math.min(1, Math.max(0, (t - 0.3) / 1.2));
    s("#pintu", `transform-box:fill-box;transform-origin:0% 50%;transform:scaleX(${(1 - 0.55 * bk * bk * (3 - 2 * bk)).toFixed(3)});`);
    s("#cahaya-dalam", `${fb}opacity:${(0.4 + 0.5 * bk + 0.06 * sinp(t * 2.4)).toFixed(2)};transform:scale(${(1 + 0.05 * sinp(t * 1.6)).toFixed(3)});`);
    s("#lampu-teras", `${fb}opacity:${(0.85 + 0.1 * sinp(t * 6) * sinp(t * 1.9)).toFixed(2)};`);
    s("#keset", `${fb}transform:translateX(${(4 * sinp(t * 0.8)).toFixed(1)}px);`);
  }
  if (n === "tumpukan-kardus") {
    s("#kardus1", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(1.2 * sinp(t * 1.3)).toFixed(2)}deg);`);
    s("#kardus2", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(2 * sinp(t * 1.5 + 1)).toFixed(2)}deg);`);
    s("#kardus3", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(3 * sinp(t * 1.7 + 2)).toFixed(2)}deg) translateX(${(6 * sinp(t * 1.1)).toFixed(0)}px);`);
    s("#kunci", `${fb}transform:translateY(${(10 * Math.abs(sinp(t * 2.1))).toFixed(0)}px) rotate(${(12 * sinp(t * 2.1)).toFixed(0)}deg);`);
    s("#debu", `${fb}transform:translate(${(14 * sinp(t * 0.7)).toFixed(0)}px,${(-30 * ((t * 0.15) % 1)).toFixed(0)}px);opacity:${(0.5 + 0.3 * sinp(t * 1.3)).toFixed(2)};`);
  }
  if (n === "kursi-tas") {
    s("#tas", `${fb}transform:translateY(${(4 * Math.abs(sinp(t * 1.2))).toFixed(1)}px) rotate(${(1.2 * sinp(t * 1.1)).toFixed(2)}deg);`);
    s("#tali", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(2.5 * sinp(t * 1.6 + 1)).toFixed(2)}deg);`);
    s("#bayangan", `${fb}opacity:${(0.8 + 0.1 * sinp(t * 1.2)).toFixed(2)};`);
  }
  if (n === "kursi-kosong") {
    s("#kursi", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(0.7 * sinp(t * 0.8)).toFixed(2)}deg);`);
    s("#bayangan", `${fb}opacity:${(0.8 + 0.1 * sinp(t * 0.8)).toFixed(2)};transform:scaleX(${(1 + 0.02 * sinp(t * 0.8)).toFixed(3)});`);
  }
  if (n === "ambang-pintu") {
    const bk = Math.min(1, Math.max(0, (t - 0.2) / 1.4));
    s("#pintu", `transform-box:fill-box;transform-origin:100% 50%;transform:scaleX(${(1 - 0.1 * bk * bk * (3 - 2 * bk) + 0.012 * sinp(t * 1.3)).toFixed(3)});`);
    s("#cahaya-luar", `${fb}opacity:${(0.75 + 0.2 * bk + 0.05 * sinp(t * 1.9)).toFixed(2)};transform:scale(${(1 + 0.03 * sinp(t * 1.2)).toFixed(3)});`);
    const ph = (t * 0.16) % 1;
    s("#daun", `${fb}transform:translate(${(40 * sinp(t * 1.3)).toFixed(0)}px,${(170 * ph).toFixed(0)}px) rotate(${(40 * sinp(t * 1.7)).toFixed(0)}deg);opacity:${(Math.min(1, ph * 6) * (1 - Math.max(0, (ph - 0.8) / 0.2))).toFixed(2)};`);
  }
  if (n === "jendela-senja") {
    s("#sinar", `${fb}opacity:${(0.72 + 0.2 * sinp(t * 0.9)).toFixed(2)};transform:translate(${(26 * sinp(t * 0.45)).toFixed(1)}px,${(10 * sinp(t * 0.45)).toFixed(1)}px);`);
    s("#tirai", `transform-box:fill-box;transform-origin:50% 0%;transform:scaleX(${(1 + 0.012 * sinp(t * 1.1)).toFixed(3)});`);
    s("#debu", `${fb}transform:translate(${(14 * sinp(t * 0.7)).toFixed(0)}px,${(-34 * ((t * 0.12) % 1)).toFixed(0)}px);opacity:${(0.5 + 0.35 * sinp(t * 1.3)).toFixed(2)};`);
  }
  if (n === "meja-ditata") {
    s("#lampu", `transform-box:fill-box;transform-origin:50% 100%;transform:rotate(${(0.8 * sinp(t * 1.1)).toFixed(2)}deg);`);
    s("#cahaya", `${fb}opacity:${(0.78 + 0.17 * sinp(t * 2.1) * sinp(t * 0.7 + 1)).toFixed(2)};transform:scale(${(1 + 0.04 * sinp(t * 1.4)).toFixed(3)});`);
    for (let i = 1; i <= 2; i++) {
      const ph = (t * 0.32 + i * 0.5) % 1;
      s("#uap" + i, `${fb}transform:translate(${(14 * (i - 1.5) * ph).toFixed(0)}px,${(-120 * ph).toFixed(0)}px);opacity:${(Math.min(1, ph * 5) * (1 - ph)).toFixed(2)};`);
    }
  }
  if (n === "bintang-natal") {
    s("#bintang", `${fb}transform:scale(${(1 + 0.05 * sinp(t * 1.8)).toFixed(3)}) rotate(${(2.5 * sinp(t * 0.9)).toFixed(2)}deg);`);
    s("#sinar", `${fb}opacity:${(0.65 + 0.3 * sinp(t * 1.5)).toFixed(2)};transform:scale(${(1 + 0.08 * sinp(t * 1.2)).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}opacity:${(0.3 + 0.7 * Math.max(0, sinp(t * 2.2 + i * 2.1))).toFixed(2)};transform:scale(${(0.8 + 0.4 * Math.max(0, sinp(t * 2.2 + i * 2.1))).toFixed(3)});`);
    s("#lampu-hias", `${fb}opacity:${(0.7 + 0.3 * sinp(t * 3.1)).toFixed(2)};`);
  }
  if (n === "kursi-cahaya") {
    s("#berkas", `${fb}opacity:${(0.78 + 0.17 * sinp(t * 1.2)).toFixed(2)};`);
    s("#cincin", `${fb}opacity:${(0.55 + 0.35 * sinp(t * 1.4)).toFixed(2)};transform:scale(${(1 + 0.07 * sinp(t * 1.4)).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) {
      const ph = (t * 0.18 + i * 0.31) % 1;
      s("#debu" + i, `${fb}transform:translate(${(18 * sinp(t * 0.8 + i)).toFixed(0)}px,${(-60 * ph).toFixed(0)}px);opacity:${(Math.min(1, ph * 4) * (1 - ph) * 0.95).toFixed(2)};`);
    }
  }
  if (n === "cahaya-nama") {
    s("#cahaya", `${fb}opacity:${(0.75 + 0.2 * sinp(t * 1.7)).toFixed(2)};transform:scale(${(1 + 0.06 * sinp(t * 1.2)).toFixed(3)});`);
    s("#cincin", `${fb}opacity:${(0.5 + 0.35 * sinp(t * 1.4)).toFixed(2)};transform:scale(${(1 + 0.08 * sinp(t * 1.4)).toFixed(3)});`);
    for (let i = 1; i <= 3; i++) s("#kilau" + i, `${fb}opacity:${(0.4 + 0.6 * Math.abs(sinp(t * (1.6 + 0.4 * i) + i))).toFixed(2)};transform:scale(${(0.8 + 0.3 * sinp(t * 2 + i)).toFixed(3)}) translateY(${(-20 * ((t * 0.2 + i * 0.3) % 1)).toFixed(0)}px);`);
  }
  r.push(cssGua(n, k, t, durT, mode));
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
  const goyang = payung ? 2.2 * sinp(t * 1.5) : b.getar ? b.getar * sinp(t * 13) : n === "pensil" ? 1.2 * sinp(t * 1.3) : 0;
  const gosokX = b.gosok ? b.gosok * sinp(t * 6.5) : 0;
  const gosokR = b.gosok ? 4 * sinp(t * 6.5 + 1) : 0;
  const naik = payung || n === "lampu-teras" || n === "bangku-teras" || n === "kertas" ? (1 - pop) * 40 : 0;
  const masuk = payung ? 0.9 + 0.1 * pop : 1;
  const kecil = n === "hujan";
  const kidal = (sel: string) => `.${k} ${sel}`;
  const tulisP = b.tulis ? Math.min(1, Math.max(0, (b.tulis[0] + (b.tulis[1] - b.tulis[0]) * prog - 0.04) / 0.92)) : 1;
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
        left: b.x - b.w / 2 + gs[0] + gosokX,
        top: b.y - b.h / 2 + naik + gs[1],
        width: b.w,
        height: b.h,
        opacity: opa * Math.min(1, pop * 1.6),
        transformOrigin: payung ? "50% 92%" : b.rot !== undefined || b.gosok || b.getar ? "50% 50%" : "50% 100%",
        transform: `scale(${masuk * zoom}) rotate(${goyang + (b.rot ?? 0) + gosokR}deg)`,
        filter: b.buram ? `blur(${b.buram}px)` : "drop-shadow(0 12px 16px rgba(30,20,20,0.18))",
      }}
      dangerouslySetInnerHTML={{ __html: `<style>${kidal("svg")}{width:100%;height:100%;display:block}${cssBenda(n, k, t, durF / FPS, tulisP, (b as { mode?: string }).mode)}${cssPulang(n, k, t, durF / FPS, (b as { mode?: string }).mode)}${cssPisang(n, k, t, durF / FPS, (b as { mode?: string }).mode, (b as { mulai?: number }).mulai)}${cssDapur(n, k, t, durF / FPS, (b as { mode?: string }).mode)}${cssHidup(n, k, t, durF / FPS, (b as { mode?: string }).mode)}${cssEmber(n, k, t, (b as { mode?: string }).mode)}${cssKomik(n, k, t, (b as { mode?: string }).mode)}${cssPangkat(n, k, t, (b as { mode?: string }).mode)}${cssKolekte(n, k, t, (b as { mode?: string }).mode)}${cssNovena(n, k, t, (b as { mode?: string }).mode)}${cssLupa(n, k, t, (b as { mode?: string }).mode)}${cssRamal(n, k, t, (b as { mode?: string }).mode)}${cssGosip(n, k, t, (b as { mode?: string }).mode)}${cssMisa(n, k, t, (b as { mode?: string }).mode)}${cssPanen(n, k, t, (b as { mode?: string }).mode)}${cssJendela(n, k, t, (b as { mode?: string }).mode)}${cssDengar(n, k, t, (b as { mode?: string }).mode)}</style>` + b.svg.replace(/id="(tulisan|retak|retak2|emas|emas2|batang|jalur|kabel|jejak|alir1|alir2|benang|lingkar|uap1|uap2|pusaran|jahitan|pita|istana|takhta|akar|garis1|garis2|retak1|retak3)"/g, 'id="$1" pathLength="100"') }}
    />
    </>
  );
};

const Tokoh = ({ a, frame, durF, d }: { a: Adegan; frame: number; durF: number; d: Data }) => {
  const { fps } = useVideoConfig();
  const g = a.gambar!;
  const skala0 = Math.min(AREA.lebar / g.w, (AREA.bottom - AREA.top) / g.h) * (a.skala ?? 1);
  const w = g.w * skala0;
  const h = g.h * skala0;
  const tokoh = g.jenis === "tokoh";
  const bernapas = g.jenis !== "benda";
  const lantai = AREA.bottom + (a.dy ?? 0);
  const top = tokoh ? lantai - h : (AREA.top + AREA.bottom) / 2 - h / 2;
  // masuk: pantulan pegas kecil
  // adegan pembuka langsung hadir sejak bingkai 0 (intro jelas, sampul tidak kosong)
  const pop = a.startMs === 0 ? 1 : spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 11, stiffness: 120, mass: 0.8 } });
  const masuk = 0.86 + 0.14 * pop;
  const naik = (1 - pop) * 50;
  // peralihan antaradegan ditangani lapisan Transisi; di sini hanya muncul halus
  const keluar = a.startMs === 0 ? 1 : interpolate(frame, [0, 4], [0, 1], { extrapolateRight: "clamp" });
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
      {g.klip ? (
        // klip animasi (latar hijau sudah dihapus): urutan PNG berulang, sudah berada di tempat tokoh di bingkai 1080x1920
        <Img
          src={staticFile("produksi/" + d.id + "/" + g.klip.dir + "/" + String((g.klip.sekali ? Math.min(frame, g.klip.n - 1) : g.klip.bolak ? g.klip.n - 1 - Math.abs((frame % (2 * g.klip.n - 2)) - (g.klip.n - 1)) : frame % g.klip.n) + 1).padStart(3, "0") + ".png")}
          style={{ position: "absolute", left: g.klip.x, top: g.klip.y + naik * 0.6, width: g.klip.w, height: g.klip.h, transform: `scale(${masuk})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 10px 14px rgba(40,20,15,0.18))" }}
        />
      ) : (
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
      )}
    </AbsoluteFill>
  );
};

// Adegan foto: kartu berbingkai (atau layar penuh) dengan gerak kamera zoom dan geser menuju titik minat.
const FotoAdegan = ({ a, frame, durF, d }: { a: Adegan; frame: number; durF: number; d: Data }) => {
  const { fps } = useVideoConfig();
  const f = a.foto!;
  const src = staticFile("produksi/" + d.id + "/foto/" + f.file);
  const penuh = f.mode === "penuh";
  const [z0, z1] = f.zoom ?? [1.0, 1.1];
  const prog = Math.min(1, frame / Math.max(1, durF));
  const fk0 = f.fokus ?? [0.5, 0.5];
  const pe = prog * prog * (3 - 2 * prog);
  const fokus: [number, number] = f.fokus2 ? [fk0[0] + (f.fokus2[0] - fk0[0]) * pe, fk0[1] + (f.fokus2[1] - fk0[1]) * pe] : fk0;
  const zoom = z0 + (z1 - z0) * prog;
  const t = frame / FPS;
  const pop = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 13, stiffness: 95, mass: 0.9 } });
  const rasio = f.rasio ?? f.w / f.h;
  const lebar = penuh ? 1080 : rasio >= 1.2 ? 1000 : 920;
  const tinggi = penuh ? 1920 : lebar / rasio;
  const cy = penuh ? 960 : rasio >= 1.2 ? 760 : 720;
  const batas = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const [gx, gy] = f.geser ?? [0, 0];
  const tx = batas(gx * prog, -(zoom - 1) * (1 - fokus[0]) * 100, (zoom - 1) * fokus[0] * 100);
  const ty = batas(gy * prog, -(zoom - 1) * (1 - fokus[1]) * 100, (zoom - 1) * fokus[1] * 100);
  const miring = (f.miring ?? 0) * (1 - pop) + 0.35 * Math.sin(t * 0.8);
  const awal = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: awal }}>
      {penuh ? null : (
        <>
          <Img src={src} style={{ position: "absolute", inset: -120, width: 1080 + 240, height: 1920 + 240, objectFit: "cover", objectPosition: `${fokus[0] * 100}% ${fokus[1] * 100}%`, filter: "blur(46px) saturate(1.1)", transform: `scale(${1.04 + 0.04 * prog})` }} />
          <AbsoluteFill style={{ background: "rgba(255,246,228,0.74)" }} />
        </>
      )}
      <div
        style={{
          position: "absolute",
          left: 540 - lebar / 2,
          top: cy - tinggi / 2 + (1 - pop) * 60,
          width: lebar,
          height: tinggi,
          transform: `scale(${0.9 + 0.1 * pop}) rotate(${miring}deg)`,
          boxSizing: "border-box",
          border: penuh ? "none" : "14px solid #FFF8EA",
          borderRadius: penuh ? 0 : 20,
          boxShadow: penuh ? "none" : "0 26px 50px rgba(50,28,16,0.32)",
          overflow: "hidden",
          background: "#FFF8EA",
        }}
      >
        <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${fokus[0] * 100}% ${fokus[1] * 100}%`, transformOrigin: `${fokus[0] * 100}% ${fokus[1] * 100}%`, transform: `translate(${tx}%, ${ty}%) scale(${zoom})` }} />
        {penuh ? null : <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 60px rgba(255,200,120,0.18)", pointerEvents: "none" }} />}
      </div>
      {penuh ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 920, background: "linear-gradient(180deg, rgba(255,246,228,0) 0%, rgba(255,246,228,0.9) 48%, rgba(255,246,228,0.97) 100%)" }} /> : null}
    </AbsoluteFill>
  );
};

// Tangkapan layar: latar koran, kartu terbelah dua yang bertemu di tengah, penanda kuning menyapu teks penting, zoom pelan.
const TangkapanAdegan = ({ a, frame, durF, d }: { a: Adegan; frame: number; durF: number; d: Data }) => {
  const { fps } = useVideoConfig();
  const f = a.foto!;
  const src = staticFile("produksi/" + d.id + "/foto/" + f.file);
  const rasio = f.rasio ?? f.w / f.h;
  const lebar = 1000;
  const tinggi = lebar / rasio;
  const cy = 640;
  const t = frame / FPS;
  const prog = Math.min(1, frame / Math.max(1, durF));
  const pop = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 14, stiffness: 90, mass: 0.9 } });
  const [z0, z1] = f.zoom ?? [1.0, 1.08];
  const zoom = z0 + (z1 - z0) * prog;
  const [fx, fy] = f.fokus ?? [0.5, 0.5];
  const miring = (f.miring ?? -1.5) * (0.6 + 0.4 * pop) + 0.4 * Math.sin(t * 0.8);
  const garis = interpolate(frame, [14, 22], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const isi = (
    <div style={{ position: "relative", width: lebar, height: tinggi, boxSizing: "border-box", border: "14px solid #FFFDF6", background: "#FFFDF6", borderRadius: 14 }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "fill", display: "block" }} />
      {(f.sorot ?? []).map((r, i) => {
        const w = interpolate(t, [r.mulai, r.mulai + (r.lama ?? 0.8)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ position: "absolute", left: r.x * 100 + "%", top: r.y * 100 + "%", width: r.w * 100 * w + "%", height: r.h * 100 + "%", background: "rgba(255,206,40,0.55)", mixBlendMode: "multiply", borderRadius: 6 }} />
        );
      })}
    </div>
  );
  const geser = (1 - pop) * 56;
  const bagian = (sisi: 0 | 1) => (
    <div
      style={{
        position: "absolute",
        left: 540 - lebar / 2,
        top: cy - tinggi / 2,
        width: lebar,
        height: tinggi,
        clipPath: sisi === 0 ? "inset(-30px 50% -30px -30px)" : "inset(-30px -30px -30px 50%)",
        transform: `translateX(${(sisi === 0 ? -1 : 1) * geser}%) rotate(${(sisi === 0 ? -1 : 1) * (1 - pop) * 6}deg)`,
        transformOrigin: sisi === 0 ? "0% 100%" : "100% 100%",
        filter: "drop-shadow(0 22px 30px rgba(50,28,16,0.35))",
      }}
    >
      {isi}
    </div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `scale(${1.06 + 0.03 * prog}) translateY(${-prog * 30}px)`, transformOrigin: "50% 40%" }}><HalamanKoran judul={a.koran ?? "BERDAMAI|DENGAN MASA LALU"} /></svg>
        <AbsoluteFill style={{ background: "rgba(255,244,222,0.66)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom}) rotate(${miring}deg)`, transformOrigin: `${fx * 100}% ${(cy / 1920) * 100 + (fy - 0.5) * 8}%` }}>
        {bagian(0)}
        {bagian(1)}
        <div style={{ position: "absolute", left: 540 - 2, top: cy - tinggi / 2 + 10, width: 4, height: tinggi - 20, background: "linear-gradient(180deg, transparent, rgba(60,40,20,0.35), transparent)", opacity: garis * pop }} />
        <div style={{ position: "absolute", left: 540 - lebar / 2 - 36, top: cy - tinggi / 2 - 20, width: 120, height: 38, background: "rgba(240,200,120,0.85)", transform: "rotate(-34deg)", boxShadow: "0 3px 6px rgba(0,0,0,0.2)", opacity: pop }} />
        <div style={{ position: "absolute", left: 540 + lebar / 2 - 86, top: cy + tinggi / 2 - 14, width: 120, height: 38, background: "rgba(240,200,120,0.85)", transform: "rotate(-34deg)", boxShadow: "0 3px 6px rgba(0,0,0,0.2)", opacity: pop }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// guncangan singkat saat benturan pada detik `saat`
const guncang = (saat: number | undefined, t: number) => {
  if (saat === undefined || t < saat || t > saat + 0.4) return "";
  const r = 1 - (t - saat) / 0.4;
  return ` translate(${Math.sin(t * 90) * 26 * r}px, ${Math.cos(t * 77) * 30 * r}px)`;
};

const Shot = ({ a, d, ix, keluarTembus }: { a: Adegan; d: Data; ix: number; keluarTembus?: boolean }) => {
  const frame = useCurrentFrame();
  const ms = a.startMs + (frame * 1000) / FPS;
  const durF = Math.max(1, F(a.endMs - a.startMs));
  const g = a.gambar;
  const skala0 = g ? Math.min(AREA.lebar / g.w, (AREA.bottom - AREA.top) / g.h) : 1;
  const h = g ? g.h * skala0 : 0;
  const cy = !g ? 760 : g.jenis === "tokoh" ? AREA.bottom - h / 2 : (AREA.top + AREA.bottom) / 2;
  const lapisBenda = (l: "belakang" | "depan") => (a.benda ?? []).map((b, i) => ((b.lapisan ?? "belakang") === l ? <SvgBenda key={i} b={b} i={i} frame={frame} durF={durF} ix={ix} /> : null));
  // menembus: kamera masuk ke titik benda di akhir adegan; adegan sesudahnya mundur pelan dari dekat
  const masukTembus = a.transisi === "tembus" ? 1 + 0.35 * Math.pow(1 - Math.min(1, frame / 16), 3) : 1;
  const q = keluarTembus ? Math.max(0, (frame - (durF - 16)) / 16) : 0;
  const zoomTembus = masukTembus * (1 + 4.2 * q * q * q);
  const [tx, ty] = a.titik ?? [540, 720];
  // kedalaman: tiap lapisan bergeser dengan jarak berbeda, arah berganti tiap adegan
  const geser = d.paralaks ? Math.sin((Math.min(1, frame / durF) - 0.5) * Math.PI) * (ix % 2 ? 1 : -1) : 0;
  const lapis = (jarak: number, anak: React.ReactNode) => (d.paralaks ? <AbsoluteFill style={{ transform: `translateX(${geser * jarak}px) scale(${1 + jarak / 1400})` }}>{anak}</AbsoluteFill> : anak);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={zoomTembus === 1 ? undefined : { transform: `scale(${zoomTembus})`, transformOrigin: `${tx}px ${ty}px` }}>
      {a.latar ? (
        // lukisan penuh: latar, SVG belakang dan pelaku berada dalam satu gerak kamera
        <AbsoluteFill style={{ transform: kamera(a.kam, frame / durF) + guncang((a as { guncang?: number }).guncang, frame / FPS) }}>
          <LatarLukis id={d.id} file={a.latar} tint={a.tint} />
          {lapisBenda("belakang")}
          {a.pelaku ? <Para id={d.id} daftar={a.pelaku} frame={frame} durF={durF} awal={a.startMs === 0} /> : null}
        </AbsoluteFill>
      ) : a.foto ? null : <Latar ix={a.palet ?? ix} frame={frame} cy={cy} halo={!!g} garis={d.kertas} />}
      {a.efek?.includes("rays") ? <Rays frame={frame} /> : null}
      {a.latar ? null : lapis(12, lapisBenda("belakang"))}
      {a.foto ? (a.foto.mode === "tangkapan" ? <TangkapanAdegan a={a} frame={frame} durF={durF} d={d} /> : <FotoAdegan a={a} frame={frame} durF={durF} d={d} />) : null}
      {g ? lapis(28, <Tokoh a={a} frame={frame} durF={durF} d={d} />) : null}
      {lapis(70, lapisBenda("depan"))}
      {a.efek?.includes("motes") ? <Motes frame={frame} /> : null}
      {a.efek?.includes("hati") ? <Hati frame={frame} /> : null}
      {a.efek?.includes("bulu") ? <BuluJatuh frame={frame} /> : null}
      {a.gelap ? <AbsoluteFill style={{ background: "#03040A", opacity: a.gelap * Math.min(1, frame / Math.max(1, durF * 0.8)) }} /> : null}
      {a.hujan ? <Hujan frame={frame} kuat={a.hujan} /> : null}
      {a.hiasan?.map((h) => (h.startsWith("u-") ? <HiasanDengar key={h} jenis={h} frame={frame} ms={ms} potong={a.potong} /> : h.startsWith("s-") ? <HiasanJendela key={h} jenis={h} frame={frame} ms={ms} potong={a.potong} /> : h.startsWith("b-") ? <HiasanPanen key={h} jenis={h} frame={frame} ms={ms} potong={a.potong} /> : h.startsWith("a-") ? <HiasanMisa key={h} jenis={h} frame={frame} ms={ms} potong={a.potong} /> : h.startsWith("r-") ? <HiasanRamal key={h} jenis={h} frame={frame} ms={ms} potong={a.potong} /> : h.startsWith("t-") ? <HiasanLupa key={h} jenis={h} frame={frame} ms={ms} potong={a.potong} /> : h.startsWith("o-") ? <HiasanGosip key={h} jenis={h} frame={frame} ms={ms} kata={a.potong.flatMap((p) => p.kata)} /> : h.startsWith("n-") ? <HiasanNovena key={h} jenis={h} frame={frame} /> : h.startsWith("q-") ? <HiasanKolekte key={h} jenis={h} frame={frame} /> : h.startsWith("m-") ? <HiasanPangkat key={h} jenis={h} frame={frame} /> : h.startsWith("j-") ? <HiasanKomik key={h} jenis={h} frame={frame} /> : h.startsWith("e-") ? <HiasanEmber key={h} jenis={h} frame={frame} /> : h.startsWith("h-") ? <HiasanHidup key={h} jenis={h} frame={frame} ms={ms} id={d.id} benda={a.benda} kata={a.potong.flatMap((p) => p.kata)} /> : h.startsWith("d-") ? <HiasanDapur key={h} jenis={h} frame={frame} ms={ms} kata={a.potong.flatMap((p) => p.kata)} /> : h.startsWith("k-") ? <HiasanPisang key={h} jenis={h} frame={frame} ms={ms} kata={a.potong.flatMap((p) => p.kata)} /> : <Hiasan key={h} jenis={h} frame={frame} durF={durF} />))}
      {a.latar && !a.hiasan?.includes("m-terang") ? <Tirai /> : null}
      {a.berita ? <Berita frame={frame} /> : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: (a as { tanpaTeks?: boolean }).tanpaTeks ? 0 : Math.max(0, 1 - q * 2.5) }}>{d.teks === "kinetik" ? <Kinetik a={a} ms={ms} frame={frame} d={a.warnaTeks ? { ...d, warna: { ...d.warna, teks: a.warnaTeks, aksen: "#A3321F", bayang: "0 3px 0 rgba(255,248,234,0.9)" } as Data["warna"] } : d} /> : <Caption a={a} ms={ms} d={d} />}</AbsoluteFill>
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
              <Shot a={a} d={d} ix={i} keluarTembus={d.adegan[i + 1]?.transisi === "tembus"} />
            </Sequence>
          );
        })}
        {d.adegan[0].transisi && d.adegan[0].transisi !== "tanpa" ? <Peralihan key="pembuka" jenis={d.adegan[0].transisi} lf={Math.round(frame * 0.55) + 2} warnaLega={d.warna.latar} /> : null}
        {d.adegan.slice(1).map((a, k) => {
          const batas = F(a.startMs);
          return <Peralihan idEp={d.id} key={a.id} jenis={a.transisi ?? (["hati", "tirai", "lingkar", "pita"] as Transisi[])[k % 4]} lf={frame - batas} warnaLega={d.warna.latar} judul={a.koran} />;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
