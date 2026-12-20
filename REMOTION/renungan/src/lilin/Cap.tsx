import React from "react";
import { CHUNKS, GOOD, NEG } from "./data";
import { serif } from "./fonts";
import { E, clamp, seg } from "../percikan/util";

const key = (t: string) => t.toLowerCase().replace(/[^a-z-]/g, "");
export const Cap: React.FC<{ ms: number }> = ({ ms }) => {
  const chunk = CHUNKS.find((c) => ms >= c.from && ms <= c.to);
  if (!chunk) return null;
  const inT = E.out(seg(ms, chunk.from, chunk.from + 280));
  const outT = seg(ms, chunk.to - 160, chunk.to);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 260, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 960, textAlign: "center", fontFamily: serif, fontWeight: 700, fontSize: 90, lineHeight: 1.12, opacity: clamp(inT * 1.5) * (1 - outT), transform: `translateY(${(1 - inT) * 26}px)`, textShadow: "0 0 22px rgba(0,0,0,.95), 0 3px 3px rgba(0,0,0,.9)" }}>
        {chunk.words.map((w, i) => {
          const k = key(w.t);
          const spoken = ms >= w.s;
          const active = ms >= w.s - 30 && ms < w.e + 120;
          const neg = NEG.has(k), good = GOOD.has(k);
          const pop = active ? 1 + 0.08 * Math.sin(Math.PI * clamp(seg(ms, w.s, w.s + 320))) : 1;
          const base = neg ? "#B5BFD3" : good ? "#FFC25C" : "#F1ECE1";
          const col = active ? (neg ? "#E6ECFA" : good ? "#FFD98A" : "#FFFFFF") : base;
          const glow = active && good ? "0 0 28px rgba(255,170,60,.85)," : "";
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 12px", opacity: spoken ? 1 : 0.28, transform: `scale(${pop})`, color: col, textShadow: `${glow}0 0 22px rgba(0,0,0,.95), 0 3px 3px rgba(0,0,0,.9)`, fontStyle: neg ? "italic" : "normal", letterSpacing: neg ? 1 : 0 }}>
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};
