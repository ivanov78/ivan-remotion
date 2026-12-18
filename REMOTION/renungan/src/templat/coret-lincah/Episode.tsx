// Templat baku "Coret Lincah": stickman Ceko lincah + teks kinetik per kata + sapuan peralihan.
// Isi episode dari data.json (dibuat oleh coret-lincah.mjs). SFX dicampur terpisah lewat ffmpeg.
import { loadFont } from "@remotion/google-fonts/Anton";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ceko, type Emosi, type Pose } from "./Ceko";
import { Benda, Beton, Kartu, Rumput, type BendaT } from "./Benda";

const anton = loadFont("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

export type Kata = { t: string; startMs: number; endMs: number; tekan?: boolean };
export type Potong = { startMs: number; endMs: number; kata: Kata[] };
export type Aktor = { pose: Pose; emosi: Emosi; x0: number; x1: number; y: number; skala: number; balik?: boolean };
export type Adegan = {
  id: string;
  startMs: number;
  endMs: number;
  bg: { a: string; b: string; pola: "titik" | "garis" | "polos"; gambar?: string };
  lantai?: number;
  warnaLantai?: string;
  warnaTeks: string;
  aksen: string;
  syal: string;
  sapuan: string;
  aktor: Aktor[];
  potong: Potong[];
  lantaiJenis?: "beton" | "rumput";
  benda?: BendaT[];
  karusel?: { benda: BendaT; startMs: number }[];
  props?: { file: string; x: number; y: number; skala?: number; goyang?: number }[];
  overlay?: { file: string; mulaiMs?: number; mode?: string; opacity?: number }[];
};
export type Data = { id: string; rev: string; durationMs: number; closingFrames: number; adegan: Adegan[] };

export const FPS = 30;
const F = (ms: number) => Math.round((ms * FPS) / 1000);
export const durasi = (d: Data) => F(d.durationMs) + d.closingFrames;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Latar = ({ a, frame }: { a: Adegan; frame: number }) => {
  const b = a.bg;
  const geser = frame * 0.6;
  const pola =
    b.pola === "titik"
      ? `radial-gradient(rgba(255,255,255,0.18) 3px, transparent 3.5px)`
      : b.pola === "garis"
        ? `repeating-linear-gradient(115deg, rgba(255,255,255,0.1) 0 26px, transparent 26px 70px)`
        : "none";
  return (
    <AbsoluteFill>
      {b.gambar ? (
        <Img src={staticFile("coret-lincah/" + b.gambar)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${b.a}, ${b.b})` }} />
          <AbsoluteFill style={{ backgroundImage: pola, backgroundSize: b.pola === "titik" ? "54px 54px" : undefined, backgroundPosition: `${geser}px ${geser * 0.4}px`, opacity: 1 }} />
        </>
      )}
      {a.lantai && !b.gambar ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: a.lantai, bottom: 0, background: a.warnaLantai ?? "rgba(0,0,0,0.22)", borderTop: "10px solid rgba(23,20,31,0.85)" }} />
      ) : null}
    </AbsoluteFill>
  );
};

const Kinetik = ({ a, ms, frame }: { a: Adegan; ms: number; frame: number }) => {
  const { fps } = useVideoConfig();
  const p = a.potong.find((c) => ms >= c.startMs - 40 && ms < c.endMs + 120);
  if (!p) return null;
  const tampil = p.kata.filter((k) => ms >= k.startMs - 60);
  const keluar = interpolate(ms, [p.endMs - 120, p.endMs + 120], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 170, opacity: keluar, transform: `scale(${0.96 + 0.04 * keluar})` }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "10px 26px", width: 940 }}>
        {tampil.map((k, i) => {
          const lf = Math.max(0, frame - F(k.startMs - 60 - a.startMs));
          const pop = spring({ frame: lf, fps, config: { damping: 9, stiffness: 190, mass: 0.7 } });
          const rot = (rnd(i + k.startMs) - 0.5) * 8;
          const gede = k.tekan ? 1.32 : 1;
          const gempa = k.tekan ? Math.sin(lf * 1.9) * Math.max(0, 6 - lf * 0.4) : 0;
          return (
            <span
              key={k.startMs + k.t}
              style={{
                fontFamily: anton,
                fontSize: Math.min(138 * gede, 860 / (Math.max(4, k.t.replace(/[^A-Za-z0-9]/g, "").length) * 0.5)),
                lineHeight: 1.02,
                textTransform: "uppercase",
                color: k.tekan ? a.aksen : a.warnaTeks,
                transform: `translate(${gempa}px, ${(1 - pop) * 60}px) rotate(${rot * pop}deg) scale(${0.45 + 0.55 * pop})`,
                opacity: Math.min(1, pop * 1.6),
                textShadow: `7px 7px 0 rgba(23,20,31,0.9)`,
                WebkitTextStroke: "3px rgba(23,20,31,0.9)",
                paintOrder: "stroke fill",
                position: "relative",
              }}
            >
              {k.tekan ? (
                <Img
                  src={staticFile(`coret-lincah/motion/coretan-kuas/f${String(Math.min(12, lf + 1)).padStart(2, "0")}.svg`)}
                  style={{ position: "absolute", left: "-6%", width: "112%", bottom: "-0.2em", height: "0.42em", zIndex: -1, pointerEvents: "none" }}
                />
              ) : null}
              {k.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Motion graphics Antigravity: urutan SVG per bingkai (public/coret-lincah/motion/<nama>/fNN.svg).
const Gerak = ({ nama, n, frame, ulang = false, dx = 0, skala = 1, opacity = 1 }: { nama: string; n: number; frame: number; ulang?: boolean; dx?: number; skala?: number; opacity?: number }) => {
  if (!ulang && frame >= n) return null;
  const i = (ulang ? frame % n : frame) + 1;
  return (
    <Img
      src={staticFile(`coret-lincah/motion/${nama}/f${String(i).padStart(2, "0")}.svg`)}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `translateX(${dx}px) scale(${skala})`, transformOrigin: "50% 50%", opacity, pointerEvents: "none" }}
    />
  );
};

const Shot = ({ a, first }: { a: Adegan; first: boolean }) => {
  const frame = useCurrentFrame();
  const ms = a.startMs + (frame * 1000) / FPS;
  const masuk = interpolate(frame, [0, 9], [1.09, 1], { extrapolateRight: "clamp" });
  let denyut = 0;
  let loncat = 0;
  for (const p of a.potong) for (const k of p.kata) if (k.tekan) {
    const dt = frame - F(k.startMs - a.startMs);
    if (dt >= 0) {
      denyut += 0.05 * Math.exp(-dt / 6);
      loncat += 70 * Math.exp(-dt / 9) * Math.abs(Math.cos(dt / 3));
    }
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${masuk + denyut})` }}>
        <Latar a={a} frame={frame} />
        {(a.props ?? []).map((p, i) => (
          <Img key={i} src={staticFile("coret-lincah/" + p.file)} style={{ position: "absolute", left: p.x, top: p.y, width: 300 * (p.skala ?? 1), transform: `rotate(${Math.sin(frame / 12 + i) * (p.goyang ?? 3)}deg)` }} />
        ))}
        {(() => {
          const c0 = a.aktor[0];
          const jl = c0.pose === "jalan" || c0.pose === "lari";
          const tk = a.potong.flatMap((p) => p.kata).find((k) => k.tekan);
          const dtk = tk ? frame - F(tk.startMs - a.startMs) : -1;
          return (
            <>
              {jl ? <Gerak nama="kecepatan-kanan" n={12} frame={frame} ulang opacity={0.8} /> : null}
              {c0.emosi === "kaget" ? <Gerak nama="kecepatan-pusat" n={12} frame={frame} ulang opacity={0.7} /> : null}
              {tk && dtk >= 0 ? <Gerak nama="ledakan-hantaman" n={12} frame={dtk} dx={c0.x0 - 540} skala={0.8} opacity={0.9} /> : null}
            </>
          );
        })()}
        <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
          {a.lantai && a.lantaiJenis === "beton" ? <Beton lantai={a.lantai} cx={(a.benda ?? []).find((q) => q.t === "bunga")?.x ?? 760} f={frame} /> : null}
          {a.lantai && a.lantaiJenis === "rumput" ? <Rumput lantai={a.lantai} /> : null}
          {(a.benda ?? []).map((q, i) => (
            <Benda key={i} b={q} f={frame} lantai={a.lantai ?? 1600} />
          ))}
          {(a.karusel ?? []).map((k, i, all) => (
            <Kartu key={i} cx={540 + (i - (all.length - 1) / 2) * 350} cy={860} benda={k.benda} f={Math.max(0, frame - F(k.startMs - a.startMs))} lantai={a.lantai ?? 1600} />
          ))}
          {a.aktor.map((c, i) => {
            const t = Math.min(1, frame / Math.max(1, F(a.endMs - a.startMs)));
            const jalan = c.pose === "jalan" || c.pose === "lari";
            const x = c.x0 + (c.x1 - c.x0) * t + (jalan ? 0 : Math.sin(frame / 17 + i) * 34);
            return <Ceko key={i} loncat={loncat} x={x} y={c.y} skala={c.skala} balik={c.balik} pose={c.pose} emosi={c.emosi} frame={frame} aksen={a.syal} />;
          })}
        </svg>
        {(a.overlay ?? []).map((o, i) => (
          <Img key={i} src={staticFile("coret-lincah/" + o.file)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: o.opacity ?? 1, mixBlendMode: (o.mode as React.CSSProperties["mixBlendMode"]) ?? "normal" }} />
        ))}
        <Gerak nama="debu-mendarat" n={12} frame={frame} dx={a.aktor[0].x0 - 540} />
        {a.aktor[0].pose === "gembira" || a.aktor[0].pose === "lompat" ? <Gerak nama="konfeti-kilau" n={24} frame={frame} /> : null}
      </AbsoluteFill>
      <Kinetik a={a} ms={ms} frame={frame} />
      {!first ? <Gerak nama="sapuan-tiga-warna" n={15} frame={frame} /> : null}
    </AbsoluteFill>
  );
};

export const CoretLincah = ({ data: d }: { data: Data }) => {
  const frame = useCurrentFrame();
  const total = durasi(d);
  const out = interpolate(frame, [total - 45, total - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("produksi/" + d.id + "/narasi.wav")} />
      <AbsoluteFill style={{ opacity: out }}>
        {d.adegan.map((a, i) => {
          const from = F(a.startMs);
          const end = i === d.adegan.length - 1 ? total : F(d.adegan[i + 1].startMs);
          return (
            <Sequence key={a.id} from={from} durationInFrames={Math.max(1, end - from)}>
              <Shot a={a} first={i === 0} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
