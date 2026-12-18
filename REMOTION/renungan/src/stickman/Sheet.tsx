import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FACES, FaceName, POSE, Stickman, walkPose } from "./Stickman";
import { serif, body } from "./fonts";

const EXP: [FaceName, string][] = [["netral", "Netral"], ["takut", "Takut"], ["kaget", "Kaget"], ["lega", "Lega"], ["ragu", "Ragu"], ["berani", "Berani"], ["syukur", "Syukur"], ["bingung", "Bingung"]];
const FULL: [string, string, keyof typeof FACES, ReturnType<typeof walkPose> | (typeof POSE)[keyof typeof POSE]][] = [
  ["Berdiri", "netral", "netral", POSE.berdiri], ["Takut", "takut", "takut", POSE.takut], ["Berani", "berani", "berani", POSE.berani], ["Berbagi api", "berbagi", "lega", POSE.berbagi], ["Berjalan", "jalan", "netral", walkPose(120)],
];

export const Sheet: React.FC<{ frame?: number }> = () => {
  const ms = 640;
  return (
    <AbsoluteFill style={{ background: "#F3EADB", fontFamily: body }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 500, background: "#15172E" }} />
      <div style={{ position: "absolute", left: 0, top: 500, width: 1160, height: 580, background: "#15172E" }} />
      <div style={{ position: "absolute", left: 60, top: 36, color: "#F6EEDC", fontFamily: serif, fontSize: 84, fontWeight: 700, letterSpacing: 1 }}>Pelita</div>
      <div style={{ position: "absolute", left: 64, top: 128, color: "#B9BCD6", fontSize: 26, fontWeight: 700 }}>nama kerja • stickman orisinal untuk renungan</div>
      <div style={{ position: "absolute", right: 60, top: 50, color: C.ink, fontSize: 24, fontWeight: 800, textAlign: "right", lineHeight: 1.4 }}>
        Jambul api bereaksi pada emosi<br />Balutan songke • selendang teal ikut bergerak<br />Sendi bulat • sepatu koral • garis indigo
      </div>
      {/* ekspresi */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {EXP.map(([k, label], i) => {
          const cx = 125 + i * 230, dark = i < 4;
          return (
            <g key={k}>
              <svg x={cx - 105} y={190} width={210} height={250} viewBox="-135 -400 270 320" overflow="hidden">
                <Stickman x={0} y={0} ms={ms + i * 400} pose={POSE.berdiri} face={FACES[k]} uid={`e${i}`} />
              </svg>
              <text x={cx} y={470} textAnchor="middle" fontFamily={body} fontWeight={900} fontSize={26} fill={dark ? "#F6EEDC" : C.ink}>{label}</text>
            </g>
          );
        })}
        {/* tubuh penuh */}
        {FULL.map(([label, , face, pose], i) => {
          const cx = 190 + i * 385, dark = i < 3;
          return (
            <g key={label}>
              <svg x={cx - 170} y={500} width={340} height={470} viewBox="-170 -440 340 640" overflow="hidden">
                <Stickman x={0} y={0} s={0.95} ms={ms} pose={pose} face={FACES[face]} uid={`f${i}`} />
              </svg>
              <text x={cx} y={1000} textAnchor="middle" fontFamily={body} fontWeight={900} fontSize={28} fill={dark ? "#F6EEDC" : C.ink}>{label}</text>
            </g>
          );
        })}
        {/* palet */}
        {[[C.ink, "indigo tinta"], [C.skin, "pasir"], [C.f2, "api"], [C.scarf, "teal"], [C.shoe, "koral"], ["#F0B73E", "emas"], ["#C9443B", "merah"], ["#2B2147", "dasar songke"]].map(([c, n], i) => (
          <g key={n}><circle cx={96 + i * 150} cy={1048} r={14} fill={c} stroke={i === 0 ? "#fff" : C.ink} strokeWidth={2} opacity={1} /><text x={116 + i * 150} y={1054} fontFamily={body} fontWeight={700} fontSize={15} fill="#9FA3C0">{n}</text></g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
