import React from "react";
import { CHUNKS, GOOD, NEG } from "./data";
import { serif, serifItalic } from "./fonts";
import { E, clamp, seg } from "../percikan/util";

const key = (t: string) => t.toLowerCase().replace(/[^a-z-]/g, "");

/** judul tersingkap oleh cahaya biru (0 sampai 4,3 detik) */
export const Title: React.FC<{ ms: number }> = ({ ms }) => {
  if (ms > 4500) return null;
  const out = 1 - E.io(seg(ms, 3700, 4400));
  const lines: [string, number][] = [["Tuhan datang", 700], ["tanpa notifikasi", 1700]];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: out, pointerEvents: "none" }}>
      {lines.map(([t, t0], i) => {
        const p = E.out(seg(ms, t0, t0 + 900));
        return (
          <div key={i} style={{ fontFamily: i ? serifItalic : serif, fontWeight: 700, fontSize: i ? 118 : 132, lineHeight: 1.12, letterSpacing: (1 - p) * 14 + 1, color: i ? "#BFD9FF" : "#F4F1E8", opacity: p, transform: `translateY(${(1 - p) * 24}px)`, textShadow: i ? "0 0 36px rgba(95,170,255,.85), 0 3px 3px rgba(0,0,0,.9)" : "0 0 30px rgba(0,0,0,.9), 0 3px 3px rgba(0,0,0,.9)" }}>
            {t}
          </div>
        );
      })}
    </div>
  );
};

/** kata Nanti dicoret arang, penekanan */
export const Nanti: React.FC<{ ms: number }> = ({ ms }) => {
  const spans: [number, number, number][] = [[36000, 38300, 0], [42840, 44500, 1]];
  const s = spans.find(([a, b]) => ms >= a && ms <= b);
  if (!s) return null;
  const [a, b, n] = s;
  const inT = E.out(seg(ms, a, a + 260));
  const strike = E.io(seg(ms, a + 520, a + 900));
  const outT = seg(ms, b - 350, b);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", opacity: inT * (1 - outT), transform: `scale(${0.9 + 0.1 * inT}) rotate(${n ? 2 : -3}deg)`, pointerEvents: "none" }}>
      <div style={{ position: "relative", fontFamily: serifItalic, fontWeight: 700, fontSize: 220, color: "#B5C3E4", textShadow: "0 0 30px rgba(0,0,0,.9)", padding: "0 30px" }}>
        {n ? "Nanti." : "Nanti ya."}
        <svg width="100%" height="100%" viewBox="0 0 600 240" preserveAspectRatio="none" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M 10 150 Q 150 80 300 130 T 590 100" fill="none" stroke="#E8704F" strokeWidth={16} strokeLinecap="round" strokeDasharray={640} strokeDashoffset={640 * (1 - strike)} />
          <path d="M 20 175 Q 200 120 330 160 T 580 130" fill="none" stroke="#E8704F" strokeWidth={9} strokeLinecap="round" opacity={0.8} strokeDasharray={640} strokeDashoffset={640 * (1 - clamp(strike * 1.3 - 0.3))} />
        </svg>
      </div>
    </div>
  );
};

export const Cap: React.FC<{ ms: number }> = ({ ms }) => {
  if (ms < 4400) return null;
  const chunk = CHUNKS.find((c) => ms >= c.from && ms <= c.to);
  if (!chunk) return null;
  const inT = E.out(seg(ms, chunk.from, chunk.from + 280));
  const outT = seg(ms, chunk.to - 160, chunk.to);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 260, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 960, textAlign: "center", fontFamily: serif, fontWeight: 700, fontSize: 90, lineHeight: 1.12, opacity: clamp(inT * 1.5) * (1 - outT), transform: `translateY(${(1 - inT) * 26}px)` }}>
        {chunk.words.map((w, i) => {
          const k = key(w.t);
          const spoken = ms >= w.s;
          const active = ms >= w.s - 30 && ms < w.e + 120;
          const neg = NEG.has(k), good = GOOD.has(k);
          const pop = active ? 1 + 0.08 * Math.sin(Math.PI * clamp(seg(ms, w.s, w.s + 320))) : 1;
          const base = neg ? "#A9C4F2" : good ? "#FFC25C" : "#F1ECE1";
          const col = active ? (neg ? "#DDEBFF" : good ? "#FFD98A" : "#FFFFFF") : base;
          const glow = active ? (good ? "0 0 28px rgba(255,170,60,.85)," : neg ? "0 0 26px rgba(95,170,255,.8)," : "") : "";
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
