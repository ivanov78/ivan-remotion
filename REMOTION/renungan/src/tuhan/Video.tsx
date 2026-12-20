import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cap, Nanti, Title } from "./Cap";
import { SFX, TOTAL_MS, VOICE_MS, duckAt } from "./data";
import { World } from "./World";
import { E, FPS, seg } from "../percikan/util";

/** Pengaturan volume: musik dan SFX sedikit lebih pelan daripada video Lilin (0,55 dan 0,8). */
export const MUSIK_PUNCAK = 0.4;
export const SFX_GAIN = 0.56;
const ID = "tuhan-datang-tanpa-notifikasi-174662b3";

export const TuhanVideo: React.FC<{ teks?: boolean }> = ({ teks = true }) => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const fade = E.io(seg(ms, VOICE_MS + 600, TOTAL_MS - 100));
  return (
    <AbsoluteFill style={{ background: "#05060A" }}>
      <World ms={ms} frame={frame} />
      {teks && <Title ms={ms} />}
      {teks && <Nanti ms={ms} />}
      {teks && <Cap ms={ms} />}
      <AbsoluteFill style={{ background: "#000", opacity: fade, pointerEvents: "none" }} />
      <Audio src={staticFile(`produksi/${ID}/narasi.wav`)} volume={1} />
      <Audio
        src={staticFile("audio-v1/musik/tuts-hening.mp3")}
        volume={(f) => {
          const m = (f / FPS) * 1000;
          const fin = Math.min(1, m / 2500);
          const fout = Math.min(1, Math.max(0, (TOTAL_MS - m) / 2200));
          return MUSIK_PUNCAK * (1 - 0.72 * duckAt(m)) * fin * fout;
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
