import { useCurrentFrame, useVideoConfig } from "remotion";
import { lora, dmSans } from "../theme";

export const modes = [
  "NONE",
  "KEYWORDS",
  "KINETIC",
  "CINEMATIC",
  "SUBTITLE",
  "HYBRID",
  "CUSTOM",
] as const;
export type Cue = {
  from: number;
  to: number;
  accentAt: number;
  line: string;
  word: string;
  effect?: "reach" | "split" | "glow" | "wax" | "rise";
  reverse?: number;
  size?: number;
  top?: number;
  hold?: boolean;
};
export function Tipografi({
  mode,
  cues,
}: {
  mode: (typeof modes)[number];
  cues: readonly Cue[];
}) {
  const { fps, width, height } = useVideoConfig();
  const t = (useCurrentFrame() * 1000) / fps;
  const c = cues.find((q) => t >= q.from && t < q.to);
  if (!c || mode === "NONE") return null;
  const smooth = (a: number, d: number) => {
    const v = Math.max(0, Math.min(1, (t - a) / d));
    return v * v * (3 - 2 * v);
  };
  const enter = smooth(c.from, 260),
    show = smooth(c.accentAt, 310),
    back = c.reverse ? smooth(c.reverse, 680) : 0;
  const out = c.hold ? 1 : 1 - smooth(c.to - 320, 320);
  const kinetic = ["KINETIC", "HYBRID", "CUSTOM"].includes(mode);
  const fx = kinetic ? c.effect : undefined;
  const size = c.size ?? 76;
  const color = "#EAC477";
  const scale = Math.min(width / 1080, height / 1080);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: (c.top ?? 17) + "%",
        width: 660,
        transformOrigin: "top center",
        transform: "translateX(-50%) scale(" + scale + ")",
        textAlign: "center",
        opacity: enter * out,
        color: "#FFF5DF",
        textShadow: "0 4px 16px #120902,0 1px 3px #120902",
        fontFamily: lora,
        fontWeight: 700,
      }}
    >
      {mode !== "KEYWORDS" && (
        <div
          style={{
            whiteSpace: "pre-line",
            fontFamily: dmSans,
            fontSize: 47,
            lineHeight: 1.19,
            fontWeight: 500,
            transform: "translateY(" + (1 - enter) * 12 + "px)",
          }}
        >
          {c.line}
        </div>
      )}
      <div
        style={{
          fontSize: size,
          marginTop: 6,
          lineHeight: 1.15,
          whiteSpace: "nowrap",
          color: mode === "SUBTITLE" ? "inherit" : color,
          opacity: show * (fx === "glow" ? 1 - 0.82 * back : 1),
          transform:
            "translateX(" +
            (fx === "reach" ? 36 * (show - back) - 18 : 0) +
            "px) translateY(" +
            (fx === "rise" ? 18 * (1 - show) : 0) +
            "px)",
          textShadow:
            fx === "glow"
              ? "0 0 " + (8 + 23 * show) + "px #FFB34799"
              : undefined,
        }}
      >
        {fx === "split"
          ? [
              c.word.slice(0, Math.floor(c.word.length / 2)),
              c.word.slice(Math.floor(c.word.length / 2)),
            ].map((w, i) => (
              <span
                key={w}
                style={{
                  display: "inline-block",
                  transform:
                    "translateX(" + (i ? 1 : -1) * 24 * (show - back) + "px)",
                }}
              >
                {w}
              </span>
            ))
          : fx === "wax"
            ? [...c.word].map((letter, i) => (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    transform:
                      "translateY(" +
                      (Math.sin(i * 0.9) * 6 + 16) *
                        (smooth(c.accentAt + i * 38, 350) - back) +
                      "px)",
                  }}
                >
                  {letter}
                </span>
              ))
            : c.word}
      </div>
    </div>
  );
}
