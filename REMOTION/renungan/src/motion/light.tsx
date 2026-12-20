import { AbsoluteFill, random } from "remotion";
import { C } from "../theme";
import { useLocalMs, useMotion, type Timing } from "./time";
export function DivineLight({
  x = 50,
  y = 50,
  color = C.marker,
  strength = 0.6,
  ...time
}: Timing & { x?: number; y?: number; color?: string; strength?: number }) {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: strength * useMotion(time),
        background:
          "radial-gradient(ellipse at " +
          x +
          "% " +
          y +
          "%, " +
          color +
          ", transparent 54%)",
        mixBlendMode: "screen",
      }}
    />
  );
}
export function FloatingDust({
  count = 28,
  seed = "debu",
  color = C.white,
}: {
  count?: number;
  seed?: string;
  color?: string;
}) {
  const t = useLocalMs() / 1000;
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => random(seed + "-" + i + "-" + k);
        const y = (r(1) * 100 + t * (1 + r(2) * 3)) % 100;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r(0) * 100 + 2 * Math.sin(t + r(4) * 6) + "%",
              bottom: y + "%",
              width: 2 + r(3) * 6,
              aspectRatio: "1",
              borderRadius: "50%",
              background: color,
              opacity: 0.68 * Math.sin((y * Math.PI) / 100) ** 2,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}
export function CandleFlame({
  x,
  y,
  size = 1,
}: {
  x: number;
  y: number;
  size?: number;
}) {
  const t = useLocalMs() / 1000;
  const wind = 4 * Math.sin(6 * t) + 2 * Math.sin(13 * t);
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
      {[120, 85, 55].map((r) => (
        <circle key={r} cy="-36" r={r + wind} fill={C.yellow} opacity=".12" />
      ))}
      <g
        transform={
          "rotate(" + wind + ") scale(1 " + (1 + 0.04 * Math.sin(t * 11)) + ")"
        }
      >
        <path d="M0 0C-46 -9 -11 -55 3 -97 C9 -58 46 -14 0 0" fill={C.yellow} />
        <path d="M0 -3Q-19 -9 2 -57Q21 -10 0 -3" fill={C.white} />
      </g>
    </g>
  );
}
export function PaperTexture({ opacity = 0.16 }: { opacity?: number }) {
  const grain =
    '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>';
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        mixBlendMode: "multiply",
        backgroundImage:
          'url("data:image/svg+xml,' + encodeURIComponent(grain) + '")',
      }}
    />
  );
}
