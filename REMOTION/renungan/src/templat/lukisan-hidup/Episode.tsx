// Templat baku "Lukisan Hidup": gambar diam bergaya lukisan + lapisan gerak + caption.
// Semua isi episode datang dari data.json (dibuat oleh lukisan-hidup.mjs). SFX dicampur terpisah lewat ffmpeg.
import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

export type Efek =
  | { t: "motes"; n: number; wind?: number; fall?: boolean; size?: number; seed?: number }
  | { t: "rays"; a?: number; left?: number }
  | { t: "steam"; x: number; y: number }
  | { t: "burst"; x: number; y: number }
  | { t: "crack"; x: number; y: number }
  | { t: "seed"; file: string; x0: number; y0: number; x1: number; y1: number };

// Opsi per episode (PROJECTS/ID/lukisan-hidup/gerak.json -> "opsi"). Semua boleh kosong.
export type Lapis = { latar: string; lapis: string; geser: number; debu: [number, number]; zoom?: { s: number; cx: number; cy: number; sy: number } };
export type Opsi = {
  captionTop?: number;
  captionSize?: number;
  fadeAkhir?: number;
  fade?: Record<string, number>;
  origin?: Record<string, [number, number]>;
  lapis?: Record<string, Lapis>;
  jejak?: Record<string, number[][]>;
};

export type Data = {
  opsi?: Opsi;
  id: string;
  rev: string;
  durationMs: number;
  closingFrames: number;
  scenes: { id: string; startMs: number; endMs: number; teks: string[] }[];
  captions: { text: string; startMs: number; endMs: number }[];
  cam: Record<string, number[]>;
  sway: Record<string, { cx: number; top: number; base: number }[]>;
  efek: Record<string, Efek[]>;
};

export const FPS = 30;
const F = (ms: number) => Math.round((ms * FPS) / 1000);
const FADE = 15;
export const durasi = (d: Data) => F(d.durationMs) + d.closingFrames;

const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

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

const SwayLayer = ({ list, src }: { list?: Data["sway"][string]; src: string }) => {
  const frame = useCurrentFrame();
  if (!list) return null;
  return (
    <>
      {list.map((p, i) => {
        const deg = 2.6 * Math.sin(frame / 14 + i * 1.7) + 1.1 * Math.sin(frame / 5.3 + i);
        const midY = (p.top + p.base) / 2;
        const ry = (p.base - p.top) / 2 + 30;
        const mask = `radial-gradient(ellipse 150px ${ry}px at ${p.cx}px ${midY}px, #000 55%, transparent 100%)`;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: `${p.cx}px ${p.base}px`,
              transform: `rotate(${deg}deg)`,
              WebkitMaskImage: mask,
              maskImage: mask,
            }}
          >
            <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      })}
    </>
  );
};

const Motes = ({ n, wind = 0, fall = false, size = 1, seed = 1 }: { n: number; wind?: number; fall?: boolean; size?: number; seed?: number }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const r1 = rnd(i + seed * 100);
        const r2 = rnd(i * 3 + seed * 17);
        const r3 = rnd(i * 7 + seed * 5);
        const speed = 0.35 + r3 * 0.9;
        const dir = fall ? 1 : -1;
        const y = (((r2 * 1920 + dir * frame * speed * 1.4) % 2040) + 2040) % 2040 - 60;
        const x = ((r1 * 1180 + wind * frame * (0.6 + r3) + Math.sin(frame / (24 + r3 * 30) + i) * 28) % 1180 + 1180) % 1180 - 50;
        const d = (3 + r3 * 7) * size;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(frame / (10 + r1 * 14) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: d,
              height: d,
              borderRadius: "50%",
              background: "rgba(255,238,190,0.95)",
              boxShadow: `0 0 ${d * 2.4}px rgba(255,226,150,0.9)`,
              opacity: 0.75 * tw,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Rays = ({ a = 0.35, left = 38 }: { a?: number; left?: number }) => {
  const frame = useCurrentFrame();
  const k = a * (0.7 + 0.3 * Math.sin(frame / 18));
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: "screen",
        background: `linear-gradient(112deg, rgba(255,232,170,0) ${left - 22}%, rgba(255,232,170,${k}) ${left}%, rgba(255,232,170,0) ${left + 14}%, rgba(255,232,170,${k * 0.6}) ${left + 24}%, rgba(255,232,170,0) ${left + 38}%)`,
      }}
    />
  );
};

const Steam = ({ x, y }: { x: number; y: number }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const p = ((frame + i * 24) % 72) / 72;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(p * 6 + i) * 14 - 14,
              top: y - p * 130,
              width: 28 + p * 30,
              height: 46 + p * 40,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.55)",
              filter: "blur(10px)",
              opacity: Math.sin(p * Math.PI) * 0.7,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const SeedFly = ({ e, len, id, rev }: { e: Extract<Efek, { t: "seed" }>; len: number; id: string; rev: string }) => {
  const frame = useCurrentFrame();
  const t = Math.min(1, frame / (len * 0.78));
  const k = t * t * (3 - 2 * t);
  const x = e.x0 + (e.x1 - e.x0) * k + Math.sin(t * 9) * 70 * (1 - t);
  const y = e.y0 + (e.y1 - e.y0) * k + Math.cos(t * 7) * 30 * (1 - t);
  const rot = Math.sin(t * 8) * 35 + t * 20;
  const o = interpolate(frame, [0, 8, len * 0.74, len * 0.82], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Img
      src={staticFile("produksi/" + id + "/" + rev + "/" + e.file)}
      style={{
        position: "absolute",
        left: x - 540,
        top: y - 960,
        width: 1080,
        height: 1920,
        transform: `rotate(${rot}deg)`,
        opacity: o,
        filter: "drop-shadow(0 0 14px rgba(255,240,200,0.9))",
      }}
    />
  );
};

const Burst = ({ x, y }: { x: number; y: number }) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / 45);
  const glow = interpolate(frame, [0, 10, 70], [0, 0.9, 0.25], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          left: x - 260,
          top: y - 260,
          width: 520,
          height: 520,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,236,160,0.9) 0%, rgba(255,220,120,0) 65%)",
          opacity: glow,
          transform: `scale(${0.4 + p * 1.1})`,
        }}
      />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + rnd(i) * 0.4;
        const dist = (60 + rnd(i + 9) * 200) * p;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(a) * dist - 5,
              top: y + Math.sin(a) * dist - 5,
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#fff3c4",
              boxShadow: "0 0 16px #ffe18a",
              opacity: (1 - p) * 0.95,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const CrackGlow = ({ x, y }: { x: number; y: number }) => {
  const frame = useCurrentFrame();
  const o = 0.28 + 0.22 * Math.sin(frame / 9);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          left: x - 330,
          top: y - 480,
          width: 660,
          height: 960,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(255,190,130,0.9) 0%, rgba(255,160,100,0) 60%)",
          opacity: o,
        }}
      />
    </AbsoluteFill>
  );
};

const Effects = ({ list, len, id, rev }: { list?: Efek[]; len: number; id: string; rev: string }) => (
  <>
    {(list ?? []).map((e, i) => {
      switch (e.t) {
        case "motes":
          return <Motes key={i} n={e.n} wind={e.wind} fall={e.fall} size={e.size} seed={e.seed} />;
        case "rays":
          return <Rays key={i} a={e.a} left={e.left} />;
        case "steam":
          return <Steam key={i} x={e.x} y={e.y} />;
        case "burst":
          return <Burst key={i} x={e.x} y={e.y} />;
        case "crack":
          return <CrackGlow key={i} x={e.x} y={e.y} />;
        case "seed":
          return <SeedFly key={i} e={e} len={len} id={id} rev={rev} />;
      }
    })}
  </>
);

// Lapisan bergerak: latar + tokoh transparan yang diseret, dengan debu di kaki kursi.
const Seret = ({ l, len, dir }: { l: Lapis; len: number; dir: string }) => {
  const frame = useCurrentFrame();
  const t = frame / Math.max(1, len);
  const dx = -l.geser + 2 * l.geser * t;
  const langkah = Math.abs(Math.sin((frame / FPS) * Math.PI * 1.7));
  const getar = Math.sin(frame * 2.3) * 1.6;
  const z = l.zoom;
  const penuh = { position: "absolute", width: "100%", height: "100%" } as const;
  return (
    <AbsoluteFill style={z ? { transformOrigin: `${z.cx}px ${z.cy}px`, transform: `translate(${540 - z.cx}px, ${z.sy - z.cy}px) scale(${z.s})` } : undefined}>
      <Img src={staticFile(dir + l.latar)} style={{ ...penuh, transform: `translateX(${-18 * t}px) scale(1.04)` }} />
      <Img src={staticFile(dir + l.lapis)} style={{ ...penuh, transform: `translate(${dx}px, ${-7 * langkah + getar}px)` }} />
      {Array.from({ length: 14 }).map((_, i) => {
        const p = ((frame + i * 3) % 22) / 22;
        const d = 10 + p * 34 + rnd(i) * 12;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: l.debu[0] + dx - p * (60 + rnd(i + 3) * 70) - d / 2,
              top: l.debu[1] - p * (18 + rnd(i + 7) * 40) - d / 2,
              width: d,
              height: d,
              borderRadius: "50%",
              background: "rgba(214,184,146,0.9)",
              filter: "blur(5px)",
              opacity: (1 - p) * 0.75,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Dua garis jejak seretan yang tergambar pelan. Tiap garis: [x1, y1, x2, y2].
const Jejak = ({ list }: { list: number[][] }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [12, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {list.map(([x1, y1, x2, y2], i) => (
        <g key={i} strokeLinecap="round" opacity={p > 0 ? 1 : 0}>
          <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke="rgba(70,45,30,0.7)" strokeWidth={9} />
          <line x1={x1 + 6} y1={y1} x2={x1 + 6 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke="rgba(255,236,200,0.75)" strokeWidth={3} />
        </g>
      ))}
    </svg>
  );
};

const Judul = ({ text }: { text: string }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [18, 48, 100, 130], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 280, opacity: o }}>
      <div
        style={{
          transform: `translateY(${interpolate(frame, [18, 60], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
          letterSpacing: `${interpolate(frame, [18, 130], [-2, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px`,
          fontFamily: "LoraLocal, serif",
          fontWeight: 600,
          fontSize: 88,
          lineHeight: 1.15,
          color: "#F6E7D0",
          textAlign: "center",
          width: 840,
          textShadow: "0 4px 24px rgba(0,0,0,0.6)",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

const Caption = ({ list, top, size = 58 }: { list: Data["captions"]; top?: number; size?: number }) => {
  const frame = useCurrentFrame();
  const ms = (frame * 1000) / FPS;
  const c = list.find((x) => ms >= x.startMs && ms < x.endMs);
  if (!c) return null;
  const local = (ms - c.startMs) / 1000;
  const o = interpolate(local, [0, 0.18], [0, 1], { extrapolateRight: "clamp" });
  const rise = interpolate(local, [0, 0.22], [28, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={top === undefined ? { justifyContent: "flex-end", alignItems: "center", paddingBottom: 150 } : { justifyContent: "flex-start", alignItems: "center", paddingTop: top }}>
      <div
        style={{
          opacity: o,
          transform: `translateY(${rise}px) scale(${0.96 + 0.04 * Math.min(1, local / 0.22)})`,
          fontFamily: "LoraLocal, serif",
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.25,
          color: "#FFF6E6",
          textAlign: "center",
          width: 900,
          whiteSpace: "pre-line",
          padding: "18px 30px",
          borderRadius: 24,
          background: "rgba(30,20,12,0.55)",
          textShadow: "0 2px 10px rgba(0,0,0,0.7)",
        }}
      >
        {c.text}
      </div>
    </AbsoluteFill>
  );
};

const Shot = ({ d, s, first }: { d: Data; s: Data["scenes"][number]; first: boolean }) => {
  const frame = useCurrentFrame();
  const fade = first ? 0 : (d.opsi?.fade?.[s.id] ?? FADE);
  const origin = d.opsi?.origin?.[s.id];
  const lapis = d.opsi?.lapis?.[s.id];
  const jejak = d.opsi?.jejak?.[s.id];
  const len = F(s.endMs) - F(s.startMs) + fade;
  const [s0, s1, x0, x1, y0, y1] = d.cam[s.id] ?? [1, 1.05, 0, 0, 0, 0];
  const t = frame / Math.max(1, len);
  const e = t * t * (3 - 2 * t);
  const scale = s0 + (s1 - s0) * e;
  const x = x0 + (x1 - x0) * e;
  const y = y0 + (y1 - y0) * e;
  const opacity = fade ? interpolate(frame, [0, fade], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const src = staticFile("produksi/" + d.id + "/" + d.rev + "/" + s.id + ".png");
  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${x}%, ${y}%) scale(${scale})`, transformOrigin: origin ? `${origin[0]}px ${origin[1]}px` : undefined }}>
        {lapis ? <Seret l={lapis} len={len} dir={"produksi/" + d.id + "/" + d.rev + "/"} /> : <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
        {jejak ? <Jejak list={jejak} /> : null}
        <SwayLayer list={d.sway[s.id]} src={src} />
        <Effects list={d.efek[s.id]} len={len} id={d.id} rev={d.rev} />
      </AbsoluteFill>
      {s.teks.map((t2) => (
        <Judul key={t2} text={t2} />
      ))}
    </AbsoluteFill>
  );
};

export const LukisanHidup = ({ data: d }: { data: Data }) => {
  useFont(staticFile("produksi/" + d.id + "/" + d.rev + "/Lora.woff2"));
  const frame = useCurrentFrame();
  const total = durasi(d);
  const out = interpolate(frame, d.opsi?.fadeAkhir ? [total - d.opsi.fadeAkhir, total - 1] : [total - 60, total - 15], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("produksi/" + d.id + "/narasi.wav")} />
      <AbsoluteFill style={{ opacity: out }}>
        {d.scenes.map((s, i) => {
          const from = Math.max(0, F(s.startMs) - (i ? (d.opsi?.fade?.[s.id] ?? FADE) : 0));
          const end = i === d.scenes.length - 1 ? total : F(s.endMs);
          return (
            <Sequence key={s.id} from={from} durationInFrames={end - from}>
              <Shot d={d} s={s} first={i === 0} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Sequence durationInFrames={d.opsi?.fadeAkhir ? total : total - 30}>
        <Caption list={d.captions} top={d.opsi?.captionTop} size={d.opsi?.captionSize} />
      </Sequence>
    </AbsoluteFill>
  );
};
