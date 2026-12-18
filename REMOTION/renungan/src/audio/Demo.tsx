import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioMix, registry, reduction, type Track, type Voice } from "./index";
import map from "./nazaret.json";
import { C, lora, dmSans } from "../theme";
const voice: Voice = { map, startMs: 1400, durationMs: 15800, gainDb: -2 };
export function DemoAudio({
  music = "petik-fajar",
  duckDb = 9,
}: {
  music?: "petik-fajar" | "tuts-hening" | "pelita-malam" | "langit-pagi";
  duckDb?: number;
}) {
  const frame = useCurrentFrame(),
    { fps, durationInFrames } = useVideoConfig();
  const ms = (1000 * frame) / fps,
    drop = reduction(ms, voice) * duckDb;
  const tracks: Track[] = [
    { id: music, duckDb, fadeOutMs: 1650 },
    { id: "halaman", startMs: 4480, gainDb: -17 },
  ];
  return (
    <AbsoluteFill
      style={{
        background: C.cream,
        fontFamily: dmSans,
        color: C.ink,
        padding: 115,
        justifyContent: "center",
      }}
    >
      <AudioMix tracks={tracks} voice={voice} />
      <div
        style={{
          fontSize: 28,
          color: C.red,
          letterSpacing: 6,
          fontWeight: 700,
        }}
      >
        PUSTAKA SUARA
      </div>
      <div
        style={{
          fontSize: 96,
          fontFamily: lora,
          fontWeight: 700,
          margin: "24px 0",
        }}
      >
        {registry[music].title}
      </div>
      <div style={{ fontSize: 37, color: C.muted }}>Surat dari Nazaret</div>
      <svg
        viewBox="0 0 850 280"
        style={{ width: "100%", margin: "64px 0 24px" }}
      >
        {Array.from({ length: 106 }, (_, i) => {
          const h =
            26 +
            178 *
              (1 -
                (reduction(((i / 106) * durationInFrames * 1000) / fps, voice) *
                  duckDb) /
                  14);
          return (
            <rect
              key={i}
              x={i * 8}
              y={220 - h}
              width={5}
              rx={2}
              height={h}
              fill={i / 106 <= frame / durationInFrames ? C.red : C.wood}
            />
          );
        })}
        <path
          d={`M${(frame / durationInFrames) * 850} 0v245`}
          stroke={C.ink}
          strokeWidth={3}
        />
      </svg>
      <div style={{ fontSize: 34 }}>Reduksi musik saat narasi</div>
      <div
        style={{
          fontSize: 70,
          fontWeight: 700,
          color: C.red,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {(-drop).toFixed(1).replace(".", ",")} dB
      </div>
    </AbsoluteFill>
  );
}
