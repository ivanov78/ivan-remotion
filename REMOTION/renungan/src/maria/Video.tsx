import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "../percikan/Captions";
import { body } from "./fonts";
import { CHUNKS, GOOD, NEG, SFX, TOTAL_MS, duckAt } from "./data";
import { SceneJudul, ScenePeta } from "./scenesA";
import { SceneMaria } from "./scenesB";
import { SceneAdven, SceneJalan, SceneJalanMaria, SceneKepastian, SceneLangkah, SceneTanya } from "./scenesC";
import { FootBar } from "./world";
import { E, FPS, seg } from "../percikan/util";

type Reveal = { kind: "circle"; x: number; y: number } | { kind: "fade" } | { kind: "up" };
const SCENES: { id: string; from: number; to: number; reveal: Reveal; C: React.FC<{ ms: number }> }[] = [
  { id: "judul", from: 0, to: 3060, reveal: { kind: "fade" }, C: SceneJudul },
  { id: "peta", from: 3060, to: 13100, reveal: { kind: "circle", x: 540, y: 700 }, C: ScenePeta },
  { id: "maria", from: 13100, to: 43200, reveal: { kind: "circle", x: 540, y: 1000 }, C: SceneMaria },
  { id: "jalan", from: 43200, to: 52200, reveal: { kind: "circle", x: 540, y: 800 }, C: SceneJalan },
  { id: "pasti", from: 52200, to: 64000, reveal: { kind: "up" }, C: SceneKepastian },
  { id: "adven", from: 64000, to: 66900, reveal: { kind: "circle", x: 540, y: 980 }, C: SceneAdven },
  { id: "jalanmaria", from: 66900, to: 75000, reveal: { kind: "fade" }, C: SceneJalanMaria },
  { id: "tanya", from: 75000, to: 88000, reveal: { kind: "circle", x: 540, y: 900 }, C: SceneTanya },
  { id: "langkah", from: 88000, to: TOTAL_MS + 100, reveal: { kind: "fade" }, C: SceneLangkah },
];
const REV_MS = 650;

export const MariaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const live = SCENES.filter((s) => ms >= s.from && ms < s.to + REV_MS);
  const final = ms > 90500 ? Math.max(0, Math.sin(Math.min(1, (ms - 90500) / 600) * Math.PI)) : 0;
  return (
    <AbsoluteFill style={{ background: "#14122E", fontFamily: body }}>
      {live.map((s, i) => {
        const p = E.io(seg(ms, s.from, s.from + REV_MS));
        let style: React.CSSProperties = {};
        const r = s.reveal;
        if (p < 1 && s.from > 0) {
          if (r.kind === "circle") style = { clipPath: `circle(${p * 2300}px at ${r.x}px ${r.y}px)` };
          else if (r.kind === "fade") style = { opacity: p };
          else style = { transform: `translateY(${(1 - p) * 1920}px)` };
        }
        return <AbsoluteFill key={s.id} style={{ zIndex: i, ...style }}><s.C ms={ms} /></AbsoluteFill>;
      })}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none" }}>
        <defs><radialGradient id="ld-stone" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.95} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient></defs>
        <FootBar ms={ms} final={final} />
      </svg>
      <div style={{ position: "absolute", inset: 0, zIndex: 60 }}><Captions ms={ms} chunks={CHUNKS} neg={NEG} good={GOOD} dark /></div>
      <Audio src={staticFile("produksi/maria-tidak-memegang-peta-06b19dce/narasi.wav")} volume={1} />
      <Audio
        src={staticFile("audio-v1/musik/tuts-hening.mp3")}
        volume={(f) => {
          const m = (f / FPS) * 1000;
          const fade = Math.min(1, Math.max(0, 1 - (m - (TOTAL_MS - 2800)) / 2800)) * Math.min(1, m / 600 + 0.2);
          return 0.6 * (1 - 0.72 * duckAt(m)) * fade;
        }}
      />
      {SFX.map((e, i) => (
        <Sequence key={i} from={Math.round((e.ms / 1000) * FPS)} durationInFrames={90} layout="none">
          <Audio src={staticFile(`percikan-sfx/${e.n}.wav`)} volume={(e.v ?? 0.6) * 0.8} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
