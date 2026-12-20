import { AbsoluteFill } from "remotion";
import { progress, useLocalMs } from "../time";
import { Camera3D, Plane3D, JointedCharacter, type Fingers } from "./index";
import { PaperTexture, FloatingDust } from "../light";
const ink = "#34283d",
  sun = "#ffe6a5";
function Butterfly({ time, fly }: { time: number; fly: number }) {
  const beat = 0.68 + 0.3 * Math.sin(time * 0.025);
  return (
    <g
      transform={`translate(${53 - 138 * fly + 50 * Math.sin(fly * 6.28)} ${-40 - 367 * fly}) rotate(${15 - 36 * fly})`}
    >
      <circle r="65" fill="#fff0ae" opacity=".14" />
      <circle r="39" fill="#fff4af" opacity=".32" />
      {[-1, 1].map((i) => (
        <g key={i} transform={`scale(${beat * i} 1)`}>
          <path
            d="M0 0Q10 -36 42 -37Q61 -13 27 1Q42 25 17 26Q2 19 0 0"
            fill="#ffbd33"
            stroke={ink}
            strokeWidth="3"
          />
          <path
            d="M3 0L32 -26M3 0L17 16"
            fill="none"
            stroke={ink}
            strokeWidth="2"
          />
          <circle cx="37" cy="-23" r="6" fill="white" />
          <path
            d="M0 -6Q3 -17 10 -17"
            stroke={ink}
            fill="none"
            strokeWidth="2"
          />
        </g>
      ))}
      <ellipse rx="3" ry="13" fill={ink} />
    </g>
  );
}
function Landscape() {
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <defs>
        <linearGradient id="v2-sky" x2="0" y2="1">
          <stop stopColor="#614264" />
          <stop offset=".35" stopColor="#ed8761" />
          <stop offset=".55" stopColor="#ffda90" />
          <stop offset="1" stopColor="#de6443" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#v2-sky)" />
      {[204, 157, 113].map((r, i) => (
        <circle
          key={r}
          cx="736"
          cy="745"
          r={r}
          fill={sun}
          opacity={i === 2 ? 1 : 0.15}
        />
      ))}
      <g fill={sun} opacity=".54">
        <path d="M0 770Q68 725 127 741Q180 666 262 735Q337 720 420 770Z" />
        <path d="M680 593Q721 583 783 580Q825 538 882 579Q943 567 1002 593Z" />
      </g>
      <path
        fill="#c96051"
        d="M0 865L129 773L236 834L290 821L545 941L775 819L829 840L998 741L1080 791V1920H0Z"
      />
      <path
        fill="#9e4951"
        d="M0 824Q210 840 514 1040L733 939L844 984L1080 875V1920H0Z"
      />
    </svg>
  );
}
function Meadow() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 1080 1920">
      <path d="M0 1072Q148 952 395 1077T1080 978V1920H0Z" fill="#75405a" />
      <path d="M0 1030Q200 1110 420 1160T1080 1070V1920H0Z" fill="#b85743" />
      {Array.from({ length: 15 }, (_, i) => (
        <path
          key={i}
          transform={`translate(0 ${i * 18})`}
          d="M0 1050Q200 1130 420 1180T1080 1090"
          fill="none"
          stroke="#f2a35f"
          strokeWidth="5"
        />
      ))}
      <path d="M0 1360 Q470 1280 1080 1420V1920H0Z" fill={ink} />
    </svg>
  );
}
export function MotionDemoV2() {
  const t = useLocalMs(),
    lift = progress(t, 800, 2750),
    fly = progress(t, 5520, 3500),
    rest = progress(t, 9100, 2500);
  const close = progress(t, 400, 3700) - progress(t, 6750, 4700);
  const smile = progress(t, 4200, 1900),
    s = lift - 0.65 * rest;
  const shoulder = 79 - 56 * s,
    fore = -26 - 18 * s;
  const curl = [0, 1, 2, 3, 4].map(
    (i) => 0.84 * (1 - progress(t, 3460 + i * 135, 1180)),
  ) as Fingers;
  const blink = Math.max(
    ...[1180, 3890, 7320, 10360].map((at) =>
      Math.max(0, 1 - Math.abs(t - at) / 110),
    ),
  );
  const sway = Math.sin(t / 1900);
  return (
    <AbsoluteFill style={{ backgroundColor: ink }}>
      <Camera3D
        x={36 * close + 15 * sway}
        y={-226 * close - 25 * fly}
        z={1660 - 679 * close}
        yaw={0.95 * sway}
        pitch={0.45 * close}
        roll={-0.6 * close}
      >
        <Plane3D z={-1050} scale={1.97}>
          <Landscape />
        </Plane3D>
        <Plane3D z={-270} scale={1.38}>
          <Meadow />
        </Plane3D>
        <Plane3D z={0}>
          <svg viewBox="0 0 1080 1920" width="100%" height="100%">
            <ellipse
              cx="456"
              cy="1473"
              rx="237"
              ry="24"
              fill="#1d182f"
              opacity=".67"
            />
            <g transform="translate(412 1080)">
              <JointedCharacter
                torso={2 * s}
                head={10 - 11 * lift - 16 * fly}
                wind={0.9}
                nearLeg={{ hip: 6, knee: -9, ankle: 3 }}
                farLeg={{ hip: -6, knee: 7, ankle: -1 }}
                face={{
                  blink,
                  smile: -0.36 + 1.35 * smile,
                  brow: smile * 0.8,
                  gazeX: 0.9 - 0.25 * fly,
                  gazeY: 0.9 - 1.8 * fly,
                  open: smile * 0.82,
                }}
                back={{
                  shoulder: 102 + 5 * sway,
                  elbow: -16,
                  wrist: 4,
                  curl: [0.36, 0.33, 0.45, 0.52, 0.6],
                }}
                front={{
                  shoulder,
                  elbow: fore - shoulder,
                  wrist: -fore - 4 * s,
                  curl,
                }}
              />
              {/* Pose telapak saat lepas. Sayap tetap di ruang dunia ketika lengan turun. */}
              <g
                transform="rotate(2) translate(76 -221) rotate(23) translate(153 0) rotate(-67) translate(143 0) rotate(40)"
                opacity={progress(t, 3950, 870)}
              >
                <Butterfly time={t} fly={fly} />
              </g>
            </g>
          </svg>
        </Plane3D>
        <Plane3D z={185} yaw={-5}>
          <svg viewBox="0 0 1080 1920" width="100%" height="100%">
            {Array.from({ length: 32 }, (_, i) => {
              const x = i % 2 ? 940 + i * 5 : 171 - i * 6;
              return (
                <g
                  key={i}
                  transform={`translate(${x} 1620) rotate(${(i % 2 ? 1 : -1) * (10 + 24 * Math.sin(i * 5)) + 4 * Math.sin(t / 600 + i)})`}
                >
                  <path
                    d="M0 400Q32 -172 0 -331"
                    stroke="#a55749"
                    fill="none"
                    strokeWidth="5"
                  />
                  <ellipse
                    cy="-313"
                    rx="11"
                    ry="50"
                    fill={i % 3 ? "#e09650" : "#b55140"}
                    transform="rotate(-6 0 -313)"
                  />
                </g>
              );
            })}
          </svg>
        </Plane3D>
      </Camera3D>
      <FloatingDust count={42} color={sun} />
      <PaperTexture opacity={0.18} />
    </AbsoluteFill>
  );
}
