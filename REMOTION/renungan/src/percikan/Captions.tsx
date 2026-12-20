import React from "react";
import { CHUNKS, GOOD, NEG, darkAt, norm, Chunk } from "./data";
import { body } from "./fonts";
import { E, PAL, clamp, seg } from "./util";

const CAP_Y = 1580;

export const Captions: React.FC<{ ms: number; chunks?: Chunk[]; neg?: Set<string>; good?: Set<string>; dark?: boolean }> = ({ ms, chunks = CHUNKS, neg: NEGS = NEG, good: GOODS = GOOD, dark: darkProp }) => {
  const chunk = chunks.find((c) => ms >= c.from && ms <= c.to);
  if (!chunk) return null;
  const dark = darkProp ?? darkAt(ms);
  const inT = E.back(seg(ms, chunk.from, chunk.from + 260));
  const outT = seg(ms, chunk.to - 140, chunk.to);
  const text = dark ? "#F6EEDC" : PAL.ink;
  const pill = dark ? "rgba(10,16,26,0.55)" : "rgba(250,244,230,0.86)";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: CAP_Y - 140, height: 280, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 940, padding: "22px 40px 26px", borderRadius: 46, background: pill, textAlign: "center",
          transform: `translateY(${(1 - inT) * 46}px) scale(${0.9 + 0.1 * inT})`, opacity: clamp(inT * 1.4) * (1 - outT),
          boxShadow: dark ? "none" : "0 10px 30px rgba(80,55,20,0.14)", fontFamily: body, fontWeight: 900, fontSize: 68, lineHeight: 1.22, letterSpacing: -0.5,
        }}
      >
        {chunk.words.map((w, i) => {
          const spoken = ms >= w.s;
          const active = ms >= w.s - 30 && ms < w.e + 90;
          const key = norm(w.t).replace(/[.?!]$/, "");
          const neg = NEGS.has(norm(w.t)) || NEGS.has(key);
          const good = GOODS.has(norm(w.t)) || GOODS.has(key);
          const sw = neg ? "#F2A488" : good ? "#8ED7E6" : PAL.gold;
          const grow = E.out(seg(ms, w.s - 30, w.s + 160));
          const pop = active ? 1 + 0.07 * Math.sin(Math.PI * clamp(seg(ms, w.s, w.s + 280))) : 1;
          return (
            <span key={i} style={{ position: "relative", display: "inline-block", margin: "0 9px", opacity: spoken ? 1 : 0.32, transform: `scale(${pop})`, color: active ? PAL.ink : text }}>
              <span style={{ position: "absolute", left: -8, right: -8, top: "18%", bottom: "-2%", borderRadius: 16, background: sw, transformOrigin: "left center", transform: `scaleX(${active ? grow : 0}) rotate(-1.2deg)`, zIndex: -1 }} />
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};
