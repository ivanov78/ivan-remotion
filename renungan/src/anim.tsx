import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, msToFrame } from "./theme";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** 0 → 1 mulai dari waktu `at` (milidetik), selama `dur` bingkai. */
export const useProgress = (at: number, dur = 12, easing = Easing.out(Easing.cubic)) => {
  const frame = useCurrentFrame();
  const start = msToFrame(at);
  return interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing });
};

const center: React.CSSProperties = {
  transformBox: "fill-box",
  transformOrigin: "center",
};

type Props = { at: number; children: React.ReactNode };

/** Muncul memantul. */
export const Pop: React.FC<Props> = ({ at, children }) => {
  const s = useProgress(at, 13, Easing.out(Easing.back(1.9)));
  const o = useProgress(at, 3);
  return <g style={{ ...center, scale: String(Math.max(0.001, s)), opacity: o }}>{children}</g>;
};

export const Fade: React.FC<Props & { dur?: number }> = ({ at, dur = 10, children }) => (
  <g style={{ opacity: useProgress(at, dur) }}>{children}</g>
);

/** Bergeser sejauh (x, y). */
export const Move: React.FC<Props & { x?: number; y?: number; dur?: number }> = ({
  at,
  x = 0,
  y = 0,
  dur = 18,
  children,
}) => {
  const p = useProgress(at, dur, Easing.inOut(Easing.cubic));
  return <g style={{ translate: `${x * p}px ${y * p}px` }}>{children}</g>;
};

/** Jatuh dari atas. */
export const Drop: React.FC<Props> = ({ at, children }) => {
  const p = useProgress(at, 16, Easing.out(Easing.back(1.2)));
  const o = useProgress(at, 3);
  return <g style={{ translate: `0px ${(1 - p) * -360}px`, opacity: o }}>{children}</g>;
};

export const Shake: React.FC<Props> = ({ at, children }) => {
  const d = useCurrentFrame() - msToFrame(at);
  const x = d >= 0 && d < 18 ? Math.sin(d * 2.1) * 15 * (1 - d / 18) : 0;
  return <g style={{ translate: `${x}px 0px` }}>{children}</g>;
};

export const Pulse: React.FC<Props> = ({ at, children }) => {
  const d = useCurrentFrame() - msToFrame(at);
  const s = d >= 0 && d < 20 ? 1 + 0.14 * Math.sin((d / 20) * Math.PI) : 1;
  return <g style={{ ...center, scale: String(s) }}>{children}</g>;
};

/** Garis yang ditarik pelan-pelan. */
export const Draw: React.FC<{
  at: number;
  d: string;
  dur?: number;
  stroke?: string;
  width?: number;
}> = ({ at, d, dur = 16, stroke = C.ink, width = 8 }) => {
  const p = useProgress(at, dur);
  return (
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      opacity={p > 0 ? 1 : 0}
    />
  );
};
