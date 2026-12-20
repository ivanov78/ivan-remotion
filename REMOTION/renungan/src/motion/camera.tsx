import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { useMotion, type Timing } from "./time";
type Layer = Timing & { children: ReactNode };
export function CinematicCamera({
  children,
  zoom = 1.08,
  x = 0,
  y = 0,
  origin = "50% 50%",
  ...time
}: Layer & { zoom?: number; x?: number; y?: number; origin?: string }) {
  const p = useMotion(time);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: origin,
          transform:
            "translate(" +
            x * p +
            "px," +
            y * p +
            "px) scale(" +
            (1 + (zoom - 1) * p) +
            ")",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
export function ParallaxScene({
  layers,
  travel = 48,
  ...time
}: Timing & {
  layers: ReadonlyArray<{ id: string; depth: number; content: ReactNode }>;
  travel?: number;
}) {
  const p = useMotion(time);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {layers.map((l) => (
        <AbsoluteFill
          key={l.id}
          style={{
            transform: "translateX(" + travel * l.depth * (p - 0.5) + "px)",
          }}
        >
          {l.content}
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
}
export function FocusPull({
  children,
  from = 10,
  to = 0,
  ...time
}: Layer & { from?: number; to?: number }) {
  const blur = from + (to - from) * useMotion(time);
  return (
    <AbsoluteFill
      style={{ filter: blur > 0 ? "blur(" + blur + "px)" : "none" }}
    >
      {children}
    </AbsoluteFill>
  );
}
