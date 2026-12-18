import { Html5Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import registry from "./registry.json";
export { registry };
export type Asset = keyof typeof registry;
export type VoiceMap = {
  source: string;
  stepMs: number;
  durationMs: number;
  curve: number[];
};
export type Track = {
  id: Asset;
  startMs?: number;
  durationMs?: number;
  trimMs?: number;
  gainDb?: number;
  fadeInMs?: number;
  fadeOutMs?: number;
  duckDb?: number;
};
export type Voice = {
  map: VoiceMap;
  startMs?: number;
  trimMs?: number;
  durationMs?: number;
  gainDb?: number;
};
const db = (gain: number) => 10 ** (gain / 20);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export function reduction(ms: number, voice?: Voice) {
  if (!voice) return 0;
  const {
    map,
    startMs = 0,
    trimMs = 0,
    durationMs = map.durationMs - trimMs,
  } = voice;
  const t = ms - startMs;
  if (t >= durationMs)
    return (
      (clamp(1 - (t - durationMs) / 900) *
        (map.curve[
          Math.max(0, Math.ceil((trimMs + durationMs) / map.stepMs) - 1)
        ] ?? 0)) /
      100
    );
  if (t < 0)
    return (
      (clamp(1 + t / 160) * (map.curve[Math.floor(trimMs / map.stepMs)] ?? 0)) /
      100
    );
  return (map.curve[Math.floor((t + trimMs) / map.stepMs)] ?? 0) / 100;
}
export function gainAt(
  t: number,
  duration: number,
  track: Track,
  voice?: Voice,
) {
  const a = registry[track.id],
    fadeIn = track.fadeInMs ?? (a.music ? 900 : 0),
    fadeOut = track.fadeOutMs ?? (a.music ? 1800 : 45);
  const fade = Math.min(
    fadeIn ? clamp(t / fadeIn) : 1,
    fadeOut ? clamp((duration - t) / fadeOut) : 1,
  );
  const attenuate =
    (track.duckDb ?? (a.music ? 9 : 0)) *
    reduction(t + (track.startMs ?? 0), voice);
  return clamp(db((track.gainDb ?? a.gain) - attenuate) * fade);
}
export function AudioLayer({ track, voice }: { track: Track; voice?: Voice }) {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = (v: number) => Math.round((v * fps) / 1000);
  const { id, startMs = 0, trimMs = 0 } = track;
  const a = registry[id],
    from = frame(startMs);
  const frames = Math.min(
    durationInFrames - from,
    frame(a.seconds * 1000 - trimMs),
    frame(track.durationMs ?? a.seconds * 1000),
  );
  if (frames <= 0) return null;
  return (
    <Sequence
      name={a.title}
      from={from}
      durationInFrames={frames}
      layout="none"
    >
      <Html5Audio
        src={staticFile("audio-v1/" + a.file)}
        trimBefore={frame(trimMs)}
        volume={(f) =>
          gainAt((1000 * f) / fps, (1000 * frames) / fps, track, voice)
        }
      />
    </Sequence>
  );
}
export function AudioMix({
  voice,
  tracks,
}: {
  voice?: Voice;
  tracks: readonly Track[];
}) {
  const { fps } = useVideoConfig();
  const frame = (v: number) => Math.round((v * fps) / 1000);
  const length = voice
    ? Math.min(
        voice.durationMs ?? voice.map.durationMs,
        voice.map.durationMs - (voice.trimMs ?? 0),
      )
    : 0;
  return (
    <>
      {voice && frame(length) > 0 ? (
        <Sequence
          layout="none"
          name="Narasi"
          from={frame(voice.startMs ?? 0)}
          durationInFrames={frame(length)}
        >
          <Html5Audio
            src={staticFile(voice.map.source)}
            trimBefore={frame(voice.trimMs ?? 0)}
            volume={clamp(db(voice.gainDb ?? 0))}
          />
        </Sequence>
      ) : null}
      {tracks.map((track, i) => (
        <AudioLayer key={i} track={track} voice={voice} />
      ))}
    </>
  );
}
