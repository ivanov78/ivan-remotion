import type { ReactNode } from "react";
import { WovenCloth } from "./cloth";
const hair = "#251e32",
  skin = "#dd8657",
  warm = "#f6a969",
  ink = "#39253a",
  sleeve = "#394266",
  cream = "#ffedc8";
const unit = (v: number) => Math.min(1, Math.max(0, v));
export type Fingers = [number, number, number, number, number];
export function FingerHand({
  curl = [0, 0, 0, 0, 0],
  object,
}: {
  curl?: Fingers;
  object?: ReactNode;
}) {
  return (
    <g>
      {[3, 2, 1, 0].map((i) => {
        const c = unit(curl[i + 1]);
        const len = [24, 27, 24, 19][i];
        return (
          <g
            key={i}
            transform={`translate(${45 - i * 1.7} ${-10 + 7 * i}) rotate(${-14 + i * 9 - c * 67})`}
            stroke={[warm, "#ed985d", skin, "#c5734a"][i]}
            strokeLinecap="round"
            strokeWidth="13"
            fill="none"
          >
            <path d={`M0 0H${len}`} />
            <g transform={`translate(${len} 0) rotate(${-c * 97})`}>
              <path d={`M0 0H${len * 0.76}`} />
              <path
                transform={`translate(${len * 0.76} 0) rotate(${-c * 65})`}
                d={`M0 0H${len * 0.58}`}
              />
            </g>
          </g>
        );
      })}
      <path
        d="M-14 -15Q5 -14 21 -22Q54 -26 57 -7Q66 19 39 20L-12 15Z"
        fill={warm}
      />
      {object}
      <g
        transform={`translate(9 -10) rotate(${-58 + unit(curl[0]) * 27})`}
        stroke={warm}
        strokeLinecap="round"
        strokeWidth="17"
        fill="none"
      >
        <path d="M0 0H26" />
        <path
          transform={`translate(26 0) rotate(${23 + unit(curl[0]) * 51})`}
          d="M0 0H21"
        />
      </g>
    </g>
  );
}
export type Expression = {
  smile?: number;
  blink?: number;
  gazeX?: number;
  gazeY?: number;
  brow?: number;
  open?: number;
};
export function ExpressiveFace({
  smile = 0,
  blink = 0,
  gazeX = 0,
  gazeY = 0,
  brow = 0,
  open = 0,
}: Expression) {
  const s = Math.max(-1, Math.min(1, smile));
  return (
    <g>
      <path
        fill={hair}
        d="M-110 35Q-163 -94 -70 -126Q-18 -169 54 -131Q130 -126 116 -35L82 44Z"
      />
      <rect x="-95" y="-99" width="207" height="218" rx="94" fill={warm} />
      <path fill={skin} d="M-90 -39Q-47 90 50 116Q-75 137 -95 36Z" />
      <path
        fill={hair}
        d="M-106 30Q-136 -68 -86 -107Q-17 -146 60 -120Q119 -111 124 -58Q64 -33 7 -68Q-16 -21 -70 -14L-78 32Z"
      />
      <path
        d="M-94 -67Q-46 -120 28 -105M-55 -77Q-18 -100 27 -87"
        fill="none"
        stroke="#543046"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="-91" cy="29" r="25" fill={skin} />
      <path
        d="M-101 25q16 -12 19 7"
        fill="none"
        stroke="#aa5043"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {[-12, 72].map((x, i) => (
        <g key={x} transform={`translate(${x} 6)`}>
          <path
            d="M-18 -24 Q0 -32 16 -23"
            stroke={ink}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
            transform={`translate(0 ${-10 * brow}) rotate(${(i ? 1 : -1) * (1 - s) * 8})`}
          />
          <g transform={`scale(1 ${1 - unit(blink)})`}>
            <ellipse rx="17" ry="14" fill="#fff5dc" />
            <g transform={`translate(${7 * gazeX} ${4 * gazeY})`}>
              <ellipse rx="9" ry="12" fill={ink} />
              <circle cx="3" cy="-4" r="3.5" fill="white" />
            </g>
          </g>
          <path
            d="M-15 0 Q0 7 15 0"
            fill="none"
            stroke={ink}
            strokeWidth="5"
            opacity={unit(blink)}
          />
          <ellipse cy="29" rx="20" ry="9" fill="#dc6041" opacity=".42" />
        </g>
      ))}
      <path
        d="M35 14l10 24 -14 3"
        fill="none"
        stroke="#bc6043"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d={`M7 67 Q32 ${67 + 21 * s} 57 67 Q32 ${67 + 21 * s + 30 * unit(open)} 7 67`}
        stroke={ink}
        strokeWidth="5"
        strokeLinecap="round"
        fill={ink}
      />
    </g>
  );
}
export type ArmPose = {
  shoulder: number;
  elbow: number;
  wrist: number;
  curl?: Fingers;
};
export type LegPose = { hip: number; knee: number; ankle: number };
function Leg({ pose, shade }: { pose: LegPose; shade: string }) {
  return (
    <g transform={`rotate(${pose.hip})`}>
      <path
        d="M0 0V178"
        stroke={shade}
        strokeWidth="90"
        strokeLinecap="round"
      />
      <g transform={`translate(0 178) rotate(${pose.knee})`}>
        <path
          d="M0 0V168"
          stroke={shade}
          strokeWidth="78"
          strokeLinecap="round"
        />
        <path
          transform={`translate(0 168) rotate(${pose.ankle})`}
          d="M-39 -8H34Q44 10 80 14Q99 18 97 42H-41Z"
          fill={hair}
        />
      </g>
    </g>
  );
}
function Arm({ pose, object }: { pose: ArmPose; object?: ReactNode }) {
  return (
    <g transform={`rotate(${pose.shoulder})`}>
      <path
        d="M0 0H153"
        stroke={sleeve}
        strokeWidth="83"
        strokeLinecap="round"
      />
      <g transform={`translate(153 0) rotate(${pose.elbow})`}>
        <path
          d="M0 0H143"
          stroke={warm}
          strokeWidth="43"
          strokeLinecap="round"
        />
        <path
          d="M-2 0H93"
          stroke={sleeve}
          strokeWidth="71"
          strokeLinecap="round"
        />
        <path d="M93 -34V34M104 -32V32" stroke={cream} strokeWidth="5" />
        <g transform={`translate(143 0) rotate(${pose.wrist})`}>
          <FingerHand curl={pose.curl} object={object} />
        </g>
      </g>
    </g>
  );
}
const standing = { hip: 0, knee: 0, ankle: 0 };
export function JointedCharacter({
  front,
  back = { shoulder: 102, elbow: -17, wrist: 0 },
  nearLeg = standing,
  farLeg = standing,
  face,
  head = 0,
  torso = 0,
  wind = 1,
  object,
}: {
  front: ArmPose;
  back?: ArmPose;
  nearLeg?: LegPose;
  farLeg?: LegPose;
  face?: Expression;
  head?: number;
  torso?: number;
  wind?: number;
  object?: ReactNode;
}) {
  return (
    <g>
      <g transform="translate(57 0)">
        <Leg pose={farLeg} shade="#29263e" />
      </g>
      <g transform="translate(-55 0)">
        <Leg pose={nearLeg} shade="#413852" />
      </g>
      <g transform={`rotate(${torso})`}>
        <g transform="translate(-86 -236)">
          <Arm pose={back} />
        </g>
        <path
          d="M-113 18L-116 -204Q-116 -282 -43 -289L48 -289Q119 -276 110 -199L119 18Z"
          fill={sleeve}
        />
        <path d="M-34 -285Q0 -193 53 -285L32 -346H-34Z" fill={skin} />
        <path
          d="M-47 -286L7 -232L59 -283M-110 -12H115"
          fill="none"
          stroke={cream}
          strokeWidth="7"
        />
        <path d="M7 -232V-103" stroke="#666588" strokeWidth="4" />
        <g transform="translate(-112 -270)">
          <WovenCloth wind={wind} />
        </g>
        <g transform={`translate(0 -308) rotate(${head}) translate(0 -95)`}>
          <ExpressiveFace {...face} />
        </g>
        <g transform="translate(76 -221)">
          <Arm pose={front} object={object} />
        </g>
      </g>
    </g>
  );
}
