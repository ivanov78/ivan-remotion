import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, lora } from "../theme";
import { TEMA } from "../palet";
import { useMotion, type Timing } from "./time";
export function EmotionalText({
  children,
  color = C.ink,
  size = 84,
  ...time
}: Timing & { children: ReactNode; color?: string; size?: number }) {
  const p = useMotion(time);
  return (
    <div
      style={{
        fontFamily: lora,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.12,
        color,
        opacity: p,
        transform: "translateY(" + (1 - p) * 24 + "px)",
      }}
    >
      {children}
    </div>
  );
}
export function SongkeTransition({
  children,
  ...time
}: Timing & { children: ReactNode }) {
  const p = useMotion(time);
  return (
    <AbsoluteFill
      style={{
        clipPath:
          "polygon(0 0," + p * 100 + "% 0," + p * 100 + "% 100%,0 100%)",
      }}
    >
      {children}
      <svg
        viewBox="0 0 60 1000"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: 106 * p - 6 + "%",
          width: "6%",
          height: "100%",
        }}
      >
        <rect width="60" height="1000" fill={TEMA.songke.latar} />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            transform={"translate(0 " + i * 84 + ")"}
            d="M30 4L55 42L30 80L5 42Z M30 26L40 42L30 58L20 42Z"
            stroke={TEMA.songke.motif}
            strokeWidth="3"
            fill={TEMA.songke.aksen}
            fillRule="evenodd"
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
}
export function LingkoReveal({
  children,
  ...time
}: Timing & { children: ReactNode }) {
  const p = useMotion(time);
  return (
    <AbsoluteFill style={{ clipPath: "circle(" + p * 71 + "% at 50% 50%)" }}>
      {children}
      {p > 0 && p < 1 ? (
        <svg
          viewBox="-500 -500 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          width="100%"
          height="100%"
          style={{
            position: "absolute",
            opacity: Math.sin(p * Math.PI) * 0.55,
          }}
          stroke={TEMA.lingko.rujukan}
          strokeWidth="2"
          fill="none"
        >
          {Array.from({ length: 20 }, (_, i) => (
            <path key={i} transform={"rotate(" + i * 18 + ")"} d="M0 0V-720" />
          ))}
          {[80, 160, 260, 380, 520].map((r) => (
            <circle key={r} r={r} />
          ))}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
}
export function AudioReactive({
  levels,
  children,
  amount = 0.04,
}: {
  levels: readonly number[];
  children: ReactNode;
  amount?: number;
}) {
  const level = Math.max(0, Math.min(1, levels[useCurrentFrame()] ?? 0));
  return (
    <div style={{ transform: "scale(" + (1 + amount * level) + ")" }}>
      {children}
    </div>
  );
}
