// Bentuk bergaya goresan tangan (Rough.js), dipakai di dalam <svg>.
// `seed` yang tetap membuat goresan tidak bergetar antarbingkai.
import React, { useMemo } from "react";
import rough from "roughjs";
import type { Drawable, Options } from "roughjs/bin/core";
import { C } from "./theme";

const generator = rough.generator();

const base: Options = {
  seed: 7,
  stroke: C.ink,
  strokeWidth: 6,
  roughness: 1.4,
  bowing: 1.2,
  fillStyle: "solid",
};

const Paths: React.FC<{ shape: Drawable }> = ({ shape }) => (
  <g>
    {generator.toPaths(shape).map((p, i) => (
      <path
        key={i}
        d={p.d}
        stroke={p.stroke}
        strokeWidth={p.strokeWidth}
        fill={p.fill ?? "none"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ))}
  </g>
);

export const RoughCircle: React.FC<
  { x: number; y: number; r: number } & Options
> = ({ x, y, r, ...options }) => {
  const key = JSON.stringify(options);
  const shape = useMemo(
    () => generator.circle(x, y, r * 2, { ...base, ...JSON.parse(key) }),
    [x, y, r, key],
  );
  return <Paths shape={shape} />;
};

export const RoughRect: React.FC<
  { x: number; y: number; width: number; height: number } & Options
> = ({ x, y, width, height, ...options }) => {
  const key = JSON.stringify(options);
  const shape = useMemo(
    () =>
      generator.rectangle(x, y, width, height, { ...base, ...JSON.parse(key) }),
    [x, y, width, height, key],
  );
  return <Paths shape={shape} />;
};

/** Bentuk bebas dari data path SVG. */
export const RoughPath: React.FC<{ d: string } & Options> = ({
  d,
  ...options
}) => {
  const key = JSON.stringify(options);
  const shape = useMemo(
    () => generator.path(d, { ...base, ...JSON.parse(key) }),
    [d, key],
  );
  return <Paths shape={shape} />;
};
