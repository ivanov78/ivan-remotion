import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FACES, FaceName, POSE, Pose, Stickman, mixFace, mixPose, walkPose } from "./Stickman";
import { body, serif } from "./fonts";
import { E, FPS, kf, seg } from "../percikan/util";

/* uji gerak: berjalan masuk → kaget → takut → ragu → berani → berbagi api → syukur */
const BEATS: { t: number; face: FaceName; pose: Pose | "walk"; label: string }[] = [
  { t: 0, face: "netral", pose: "walk", label: "" },
  { t: 3000, face: "netral", pose: POSE.berdiri, label: "Netral" },
  { t: 3800, face: "kaget", pose: POSE.kaget, label: "Kaget" },
  { t: 5000, face: "takut", pose: POSE.takut, label: "Takut" },
  { t: 6700, face: "ragu", pose: POSE.ragu, label: "Ragu" },
  { t: 8000, face: "berani", pose: POSE.berani, label: "Berani" },
  { t: 9100, face: "lega", pose: POSE.berbagi, label: "Berbagi api" },
  { t: 10300, face: "syukur", pose: POSE.syukur, label: "Syukur" },
];
export const Uji: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  let i = BEATS.length - 1;
  while (i > 0 && ms < BEATS[i].t) i--;
  const cur = BEATS[i], prev = BEATS[Math.max(0, i - 1)];
  const T = E.out(seg(ms, cur.t, cur.t + 320));
  const poseOf = (b: (typeof BEATS)[number]) => (b.pose === "walk" ? walkPose(ms) : b.pose);
  const pose = i === 0 ? walkPose(ms) : mixPose(poseOf(prev), poseOf(cur), T);
  const face = mixFace(FACES[prev.face], FACES[cur.face], T);
  const x = kf(ms, [[0, -200], [3000, 540], [11000, 540]]);
  const hop = kf(ms, [[3800, 0], [3900, 26], [4100, 0]]) * 1;
  const wind = ms < 3000 ? 0.9 : 0.1;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#1A1C38,#0E1022)", fontFamily: body }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, bottom: 0, background: "linear-gradient(#232647,#10122A)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1478, height: 4, background: "#3A3F6B" }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Stickman x={x} y={1290 - hop} s={1.35} ms={ms} pose={pose} face={face} uid="u" wind={wind} />
      </svg>
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", color: "#F6EEDC", fontFamily: serif, fontSize: 110, fontWeight: 700 }}>
        {i >= 1 ? cur.label : ""}
      </div>
      <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center", color: C.f2, fontSize: 34, fontWeight: 800 }}>uji gerak Pelita</div>
    </AbsoluteFill>
  );
};
