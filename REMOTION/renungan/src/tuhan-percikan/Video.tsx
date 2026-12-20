import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "../percikan/Captions";
import { body } from "../percikan/fonts";
import { CHUNKS, GOOD, NEG, SFX, TOTAL_MS, VOICE_MS, duckAt } from "../tuhan/data";
import { SceneJudul, SceneLayar, SceneMeja } from "./scenes";
import { E, FPS, seg } from "../percikan/util";

const ID = "tuhan-datang-tanpa-notifikasi-174662b3";
/** volume: sedikit lebih pelan daripada video Percikan (musik 0,5) dan SFX */
const MUSIK_PUNCAK = 0.38;
const SFX_GAIN = 0.56;
const SCENES: { id: string; from: number; to: number; x: number; y: number; C: React.FC<{ ms: number }> }[] = [
  { id: "judul", from: 0, to: 4400, x: 540, y: 1000, C: SceneJudul },
  { id: "layar", from: 4400, to: 13000, x: 540, y: 1000, C: SceneLayar },
  { id: "meja", from: 13000, to: TOTAL_MS + 100, x: 540, y: 1000, C: SceneMeja },
];
const REV = 650;
const negS = new Set([...NEG, "hp", "hpnya", "hpmu"]);

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const live = SCENES.filter((s) => ms >= s.from && ms < s.to + REV);
  const fade = E.io(seg(ms, VOICE_MS + 600, TOTAL_MS - 100));
  return (
    <AbsoluteFill style={{ background: "#F6EEDC", fontFamily: body }}>
      {live.map((s, i) => {
        const p = E.io(seg(ms, s.from, s.from + REV));
        const style: React.CSSProperties = p < 1 && s.from > 0 ? { clipPath: `circle(${p * 2300}px at ${s.x}px ${s.y}px)` } : {};
        return (
          <AbsoluteFill key={s.id} style={{ zIndex: i, ...style }}>
            <s.C ms={ms} />
          </AbsoluteFill>
        );
      })}
      <div style={{ position: "absolute", inset: 0, zIndex: 60 }}>
        <Captions ms={ms < 4400 ? -1e9 : ms} chunks={CHUNKS} neg={negS} good={GOOD} />
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: fade, zIndex: 80, pointerEvents: "none" }} />
      <Audio src={staticFile(`produksi/${ID}/narasi.wav`)} volume={1} />
      <Audio
        src={staticFile("audio-v1/musik/langit-pagi.mp3")}
        volume={(f) => {
          const m = (f / FPS) * 1000;
          return MUSIK_PUNCAK * (1 - 0.72 * duckAt(m)) * Math.min(1, m / 2500) * Math.min(1, Math.max(0, (TOTAL_MS - m) / 2200));
        }}
      />
      {SFX.map((e, i) => (
        <Sequence key={i} from={Math.round((e.ms / 1000) * FPS)} durationInFrames={110} layout="none">
          <Audio src={staticFile(`tuhan-sfx/${e.n}.wav`)} volume={(e.v ?? 0.6) * SFX_GAIN} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
