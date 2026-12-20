import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cap } from "./Cap";
import { SFX, TOTAL_MS, duckAt } from "./data";
import { Title, World } from "./World";
import { E, FPS, seg } from "../percikan/util";

export const LilinVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const fade = E.io(seg(ms, 81500, TOTAL_MS - 100));
  return (
    <AbsoluteFill style={{ background: "#05060A" }}>
      <World ms={ms} frame={frame} />
      <Title ms={ms} />
      <Cap ms={ms} />
      <AbsoluteFill style={{ background: "#000", opacity: fade, pointerEvents: "none" }} />
      <Audio src={staticFile("produksi/lilin-yang-takut-habis-f6b20074/narasi.wav")} volume={1} />
      <Audio
        src={staticFile("audio-v1/musik/pelita-malam.mp3")}
        volume={(f) => {
          const m = (f / FPS) * 1000;
          const fin = Math.min(1, m / 2500);
          const fout = Math.min(1, Math.max(0, (TOTAL_MS - m) / 2200));
          return 0.55 * (1 - 0.72 * duckAt(m)) * fin * fout;
        }}
      />
      {SFX.map((e, i) => (
        <Sequence key={i} from={Math.round((e.ms / 1000) * FPS)} durationInFrames={110} layout="none">
          <Audio src={staticFile(`${e.d === "percikan" ? "percikan-sfx" : "lilin-sfx"}/${e.n}.wav`)} volume={(e.v ?? 0.6) * 0.8} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
