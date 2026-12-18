// Templat baku "Tokoh Hidup": tokoh kartun PNG transparan, tanpa latar bergambar, dengan animasi halus.
// Isi episode dari data.json (dibuat oleh tokoh-hidup.mjs). SFX dicampur terpisah lewat ffmpeg.
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, Sequence, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Kata = { t: string; startMs: number; endMs: number };
export type Potong = { startMs: number; endMs: number; kata: Kata[] };
// jenis "tokoh": satu badan penuh, berdiri di lantai dengan bayangan, bernapas dari kaki.
// jenis "separuh": setengah badan (terpotong di tepi bawah gambar), di tengah area, bernapas dari dasar, tanpa bayangan lantai.
// jenis "benda": benda, grafik atau banyak elemen; melayang pelan dan miring sedikit.
export type Gambar = { file: string; w: number; h: number; jenis: "tokoh" | "separuh" | "benda" };
export type Adegan = { id: string; startMs: number; endMs: number; gambar: Gambar; balik?: boolean; potong: Potong[] };
export type Data = { id: string; rev: string; durationMs: number; closingFrames: number; warna: { latar: string; latar2: string; teks: string; aksen: string }; adegan: Adegan[] };

export const FPS = 30;
const F = (ms: number) => Math.round((ms * FPS) / 1000);
export const durasi = (d: Data) => F(d.durationMs) + d.closingFrames;
const AREA = { cx: 540, top: 230, bottom: 1380, lebar: 960 }; // area aman tokoh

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

const Tokoh = ({ a, frame, durF, d }: { a: Adegan; frame: number; durF: number; d: Data }) => {
  const { fps } = useVideoConfig();
  const g = a.gambar;
  const skala0 = Math.min(AREA.lebar / g.w, (AREA.bottom - AREA.top) / g.h);
  const w = g.w * skala0;
  const h = g.h * skala0;
  const tokoh = g.jenis === "tokoh";
  const bernapas = g.jenis !== "benda";
  const lantai = AREA.bottom;
  const top = tokoh ? lantai - h : (AREA.top + AREA.bottom) / 2 - h / 2;
  // masuk: pantulan pegas kecil
  const pop = spring({ frame, fps, config: { damping: 11, stiffness: 120, mass: 0.8 } });
  const masuk = 0.86 + 0.14 * pop;
  const naik = (1 - pop) * 50;
  // keluar: pudar halus di akhir adegan
  const keluar = Math.min(interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" }), interpolate(frame, [durF - 8, durF], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const t = frame / FPS;
  // napas dan goyang halus (amplitudo kecil sengaja)
  const napas = bernapas ? 1 + 0.012 * Math.sin(t * 2.2) : 1;
  const goyang = (bernapas ? 0.9 : 1.6) * Math.sin(t * 1.3);
  const melayang = tokoh ? 0 : g.jenis === "separuh" ? 5 * Math.sin(t * 1.1) : 16 * Math.sin(t * 1.6);
  const dorong = 1 + 0.035 * (frame / Math.max(1, durF)); // dorongan kamera sangat pelan
  const bayang = tokoh ? 1 - 0.04 * Math.sin(t * 2.2) : 0.82 + 0.1 * Math.sin(t * 1.6 + Math.PI);
  return (
    <AbsoluteFill style={{ transform: `scale(${dorong})`, transformOrigin: "50% 60%", opacity: keluar }}>
      <div style={{ position: "absolute", left: AREA.cx - w * 0.38, top: lantai - 18, width: w * 0.76, height: 40, borderRadius: "50%", background: "rgba(43,25,20,0.20)", filter: "blur(12px)", transform: `scale(${bayang * masuk})`, opacity: tokoh ? 1 : 0.8 }} />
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
        }}
      />
    </AbsoluteFill>
  );
};

const Shot = ({ a, d }: { a: Adegan; d: Data }) => {
  const frame = useCurrentFrame();
  const ms = a.startMs + (frame * 1000) / FPS;
  const durF = Math.max(1, F(a.endMs - a.startMs));
  return (
    <AbsoluteFill>
      <Tokoh a={a} frame={frame} durF={durF} d={d} />
      <Caption a={a} ms={ms} d={d} />
    </AbsoluteFill>
  );
};

export const TokohHidup = ({ data: d }: { data: Data }) => {
  const frame = useCurrentFrame();
  const total = durasi(d);
  useFont(staticFile("produksi/" + d.id + "/" + d.rev + "/Lora.woff2"));
  const out = interpolate(frame, [total - 45, total - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: d.warna.latar }}>
      {/* latar polos dengan cahaya lembut, bukan gambar */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${d.warna.latar2} 0%, ${d.warna.latar} 70%)` }} />
      <Audio src={staticFile("produksi/" + d.id + "/narasi.wav")} />
      <AbsoluteFill style={{ opacity: out }}>
        {d.adegan.map((a, i) => {
          const from = F(a.startMs);
          const end = i === d.adegan.length - 1 ? total : F(d.adegan[i + 1].startMs);
          return (
            <Sequence key={a.id} from={from} durationInFrames={Math.max(1, end - from)}>
              <Shot a={a} d={d} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
