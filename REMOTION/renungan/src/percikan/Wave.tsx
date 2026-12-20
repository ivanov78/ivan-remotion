import React from "react";
import { E, PAL, mixC, seg } from "./util";

/** garis air di dasar layar: keruh → jernih mengikuti alur renungan */
export const Wave: React.FC<{ ms: number; splash?: number }> = ({ ms, splash = 0 }) => {
  const clean = E.io(seg(ms, 40000, 92000));
  const col = mixC(PAL.mud, PAL.water, clean);
  const col2 = mixC(PAL.mudDark, PAL.waterDeep, clean);
  const amp = 9 + splash * 10;
  const mk = (off: number, ph: number, k: number) => {
    let d = `M 0 1920 L 0 ${1838 + off}`;
    for (let x = 0; x <= 1080; x += 30) d += ` L ${x} ${1838 + off + Math.sin(x / 95 + ms / 480 * k + ph) * amp + Math.sin(x / 41 - ms / 700) * 3}`;
    return d + " L 1080 1920 Z";
  };
  return (
    <g>
      <path d={mk(14, 2, 1)} fill={col2} opacity={0.75} />
      <path d={mk(0, 0, 1.3)} fill={col} opacity={0.95} />
      <path d={mk(30, 4, 0.8)} fill={col2} opacity={0.5} />
    </g>
  );
};
