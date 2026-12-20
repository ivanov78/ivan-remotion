import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { SFX, TOTAL_MS, duckAt } from "./data";
import { body } from "./fonts";
import { SceneBuku, SceneDoa, SceneOrang, SceneTitle } from "./scenes1";
import { SceneLaundry } from "./scenes2";
import { SceneBasin, SceneCards, SceneCalendar, SceneKudus, ScenePray } from "./scenes3";
import { E, FPS, seg } from "./util";
import { Wave } from "./Wave";

type Reveal = { kind: "circle"; x: number; y: number } | { kind: "fade" } | { kind: "up" };
const SCENES: { id: string; from: number; to: number; reveal: Reveal; C: React.FC<{ ms: number }> }[] = [
  { id: "judul", from: 0, to: 4800, reveal: { kind: "fade" }, C: SceneTitle },
  { id: "doa", from: 4800, to: 9600, reveal: { kind: "circle", x: 540, y: 1100 }, C: SceneDoa },
  { id: "orang", from: 9600, to: 16000, reveal: { kind: "circle", x: 810, y: 520 }, C: SceneOrang },
  { id: "buku", from: 16000, to: 21200, reveal: { kind: "up" }, C: SceneBuku },
  { id: "cuci", from: 21200, to: 55900, reveal: { kind: "circle", x: 540, y: 1250 }, C: SceneLaundry },
  { id: "kudus", from: 55900, to: 62600, reveal: { kind: "circle", x: 200, y: 1100 }, C: SceneKudus },
  { id: "kalender", from: 62600, to: 67900, reveal: { kind: "up" }, C: SceneCalendar },
  { id: "kartu", from: 67900, to: 75000, reveal: { kind: "circle", x: 540, y: 960 }, C: SceneCards },
  { id: "doa2", from: 75000, to: 80500, reveal: { kind: "up" }, C: ScenePray },
  { id: "cermin", from: 80500, to: TOTAL_MS + 100, reveal: { kind: "circle", x: 540, y: 820 }, C: SceneBasin },
];
const REV_MS = 650;

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const live = SCENES.filter((s) => ms >= s.from && ms < s.to + REV_MS);
  return (
    <AbsoluteFill style={{ background: "#F6EEDC", fontFamily: body }}>
      {live.map((s, i) => {
        const p = E.io(seg(ms, s.from, s.from + REV_MS));
        let style: React.CSSProperties = {};
        const r = s.reveal;
        if (p < 1 && s.from > 0) {
          if (r.kind === "circle") style = { clipPath: `circle(${p * 2300}px at ${r.x}px ${r.y}px)` };
          else if (r.kind === "fade") style = { opacity: p };
          else style = { transform: `translateY(${(1 - p) * 1920}px)` };
        }
        return (
          <AbsoluteFill key={s.id} style={{ zIndex: i, ...style }}>
            <s.C ms={ms} />
          </AbsoluteFill>
        );
      })}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none" }}>
        <Wave ms={ms} splash={0} />
      </svg>
      <div style={{ position: "absolute", inset: 0, zIndex: 60 }}><Captions ms={ms} /></div>
      {/* audio */}
      <Audio src={staticFile("produksi/percikan-air-kotor-41093fd1/narasi.wav")} volume={1} />
      <Audio
        src={staticFile("audio-v1/musik/petik-fajar.mp3")}
        volume={(f) => {
          const m = (f / FPS) * 1000;
          const base = 0.5 * (1 - 0.72 * duckAt(m));
          const fade = Math.min(1, Math.max(0, 1 - (m - (TOTAL_MS - 2800)) / 2800)) * Math.min(1, m / 600 + 0.2);
          return base * fade;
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
