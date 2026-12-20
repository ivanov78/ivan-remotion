import { useCurrentFrame, useVideoConfig, Easing } from "remotion";
export type Timing = { startMs?: number; durationMs?: number };
export function useLocalMs() {
  return (useCurrentFrame() * 1000) / useVideoConfig().fps;
}
export const progress = (ms: number, startMs: number, durationMs: number) =>
  durationMs <= 0
    ? Number(ms >= startMs)
    : Easing.inOut(Easing.cubic)(
        Math.min(1, Math.max(0, (ms - startMs) / durationMs)),
      );
export function useMotion({ startMs = 0, durationMs = 800 }: Timing) {
  return progress(useLocalMs(), startMs, durationMs);
}
