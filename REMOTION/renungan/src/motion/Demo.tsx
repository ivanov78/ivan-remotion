import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { AMAN, C, dmSans } from "../theme";
import {
  AudioReactive,
  CandleFlame,
  CinematicCamera,
  DivineLight,
  EmotionalText,
  FloatingDust,
  FocusPull,
  HandGesture,
  Handwriting,
  InkReveal,
  LingkoReveal,
  LivingCharacter,
  PaperTexture,
  ParallaxScene,
  SongkeTransition,
  useMotion,
} from "./index";
const gold = "#eab259",
  night = "#262039",
  dusk = "#743649",
  clay = "#bf5541",
  rose = "#f5a580";
const Arch = ({
  last = false,
  portrait = false,
}: {
  last?: boolean;
  portrait?: boolean;
}) => (
  <svg width="100%" height="100%" viewBox="0 0 1080 1920">
    <defs>
      <linearGradient
        id={last ? "morning" : portrait ? "portrait" : "evening"}
        x2="0"
        y2="1"
      >
        <stop stopColor={last ? gold : night} />
        <stop offset="1" stopColor={last ? C.white : clay} />
      </linearGradient>
    </defs>
    <path
      d="M240 1050V650a300 300 0 0 1 600 0v400Z"
      fill={
        last ? "url(#morning)" : portrait ? "url(#portrait)" : "url(#evening)"
      }
    />
    <path
      d="M218 1050V650a322 322 0 0 1 644 0v400"
      stroke={C.wood}
      strokeWidth="3"
      fill="none"
    />
    {last ? (
      <circle cx="540" cy="622" r="144" fill={C.cream} />
    ) : (
      <path
        transform={
          portrait ? "translate(670 506) scale(.69)" : "translate(540 570)"
        }
        d="M15 -85 A86 86 0 1 0 85 13 A76 76 0 0 1 15 -85"
        fill={C.cream}
      />
    )}
    <path
      d="M240 760Q320 680 500 797T840 685V1050H240Z"
      fill={last ? rose : dusk}
    />
    <path
      d="M240 820Q400 900 620 790T840 786V1050H240Z"
      fill={last ? clay : night}
    />
    <path d="M240 905Q440 825 840 965V1050H240Z" fill={last ? dusk : C.ink} />
  </svg>
);
function Subject({ i }: { i: number }) {
  const open = useMotion({ startMs: 550, durationMs: 1900 });
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <ellipse cx="540" cy="1052" rx="360" ry="19" fill={C.ink} opacity=".11" />
      {i === 0 ? (
        <g>
          <rect x="470" y="794" width="140" height="228" rx="14" fill={C.oat} />
          <path d="M470 805H550V1022H470Z" fill={C.white} />
          <ellipse cx="540" cy="801" rx="70" ry="14" fill={C.marker} />
          <path d="M540 801v-34" stroke={night} strokeWidth="7" />
          <CandleFlame x={540} y={777} size={1.32} />
          <path d="M385 988H695Q677 1058 540 1058T385 988" fill={C.wood} />
          <path d="M385 988H695" stroke={gold} strokeWidth="12" />
        </g>
      ) : i === 1 ? (
        <LivingCharacter
          eyeY={664}
          eyes={
            <g fill={night}>
              <ellipse cx="435" cy="664" rx="7" ry="11" />
              <ellipse cx="510" cy="664" rx="7" ry="11" />
            </g>
          }
        >
          <path
            d="M295 1052V899Q295 775 435 775Q590 775 592 899V1052Z"
            fill={clay}
          />
          <path d="M395 734V804Q430 861 483 804V734" fill={C.wood} />
          <rect x="333" y="525" width="210" height="250" rx="98" fill={rose} />
          <path
            d="M337 687Q258 497 420 485Q562 469 567 578Q484 607 409 559Q407 635 337 687"
            fill={C.ink}
          />
          <circle cx="350" cy="678" r="28" fill={rose} />
          <path
            d="M449 715Q473 729 494 710"
            stroke={dusk}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <HandGesture
            x={459}
            y={947}
            from={12}
            to={-26}
            startMs={600}
            durationMs={1700}
          >
            <path
              d="M459 947H689"
              stroke={rose}
              strokeWidth="64"
              strokeLinecap="round"
            />
            <path
              d="M457 869V947H580"
              stroke={dusk}
              strokeWidth="103"
              strokeLinecap="round"
              fill="none"
            />
            <g
              transform="translate(673 895) rotate(-35)"
              stroke={gold}
              strokeWidth="16"
              fill="none"
            >
              <circle r="33" />
              <path d="M33 0H158M143 0V27M114 0V19" />
            </g>
          </HandGesture>
        </LivingCharacter>
      ) : (
        <g>
          <path
            d="M369 1050V570H711V1050"
            stroke={night}
            strokeWidth="23"
            fill="none"
          />
          <path
            d="M379 580H701V1050H379Z"
            fill={C.white}
            opacity={open * 0.82}
          />
          <g
            transform={
              "translate(379 580) matrix(" +
              (1 - 0.78 * open) +
              " " +
              0.13 * open +
              " 0 1 0 0)"
            }
          >
            <rect width="322" height="470" fill={dusk} />
            <rect
              x="24"
              y="24"
              width="274"
              height="422"
              fill={clay}
              stroke={gold}
              strokeWidth="3"
            />
            <circle cx="260" cy="254" r="17" fill={gold} />
          </g>
          <path
            d="M451 1050H701L886 1100H372Z"
            fill={gold}
            opacity={open * 0.55}
          />
        </g>
      )}
      <InkReveal
        at={700}
        dur={34}
        d="M122 345 Q196 337 295 345"
        width={6}
        stroke={C.red}
      />
    </svg>
  );
}
function Page({ i }: { i: number }) {
  return (
    <AbsoluteFill style={{ backgroundColor: C.cream }}>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        style={{ position: "absolute" }}
      >
        <path
          fill={C.oat}
          d="M0 1560 Q290 1660 622 1500 T1080 1450 V1920 H0Z"
        />
        <path
          fill={C.wood}
          opacity=".32"
          d="M0 1460 Q175 1450 542 1640 T1080 1730 V1920H0Z"
        />
        <path fill={dusk} d="M0 1830 Q440 1770 682 1650 T1080 1570 V1920H0Z" />
        {Array.from({ length: 9 }, (_, k) => (
          <path
            key={k}
            stroke={gold}
            strokeWidth="2"
            opacity=".5"
            fill="none"
            transform={"translate(0 " + k * 21 + ")"}
            d="M0 1850 Q440 1790 682 1670 T1080 1590"
          />
        ))}
      </svg>
      <CinematicCamera durationMs={4000} zoom={1.045} origin="50% 42%">
        <ParallaxScene
          durationMs={4000}
          travel={26}
          layers={[
            {
              id: "sky",
              depth: 0.2,
              content: (
                <FocusPull from={5} durationMs={1000}>
                  <Arch last={i === 2} portrait={i === 1} />
                </FocusPull>
              ),
            },
            { id: "front", depth: 1, content: <Subject i={i} /> },
          ]}
        />
        <DivineLight
          y={40}
          x={i === 2 ? 58 : 50}
          strength={i === 1 ? 0.12 : 0.45}
          durationMs={1800}
        />
        <FloatingDust count={48} />
      </CinematicCamera>
      <PaperTexture />
      <div
        style={{
          position: "absolute",
          left: AMAN.left,
          width: AMAN.width,
          top: 294,
          fontFamily: dmSans,
          fontSize: 24,
          letterSpacing: 4,
          fontWeight: 700,
          color: C.red,
        }}
      >
        RENUNGAN
      </div>
      <div
        style={{
          position: "absolute",
          left: AMAN.left,
          width: AMAN.width,
          top: 1128,
        }}
      >
        {i === 2 ? (
          <Handwriting
            seg={[{ t: "Membuka pintu." }]}
            mulai={460}
            durasi={2000}
            ukuran={91}
          />
        ) : (
          <AudioReactive
            levels={Array.from({ length: 120 }, (_, k) =>
              Math.max(0, 1 - Math.abs(k - 44) / 12),
            )}
            amount={0.014}
          >
            <EmotionalText startMs={380} size={79}>
              {i === 0 ? "Dalam hening." : "Sebuah kunci."}
            </EmotionalText>
          </AudioReactive>
        )}
      </div>
    </AbsoluteFill>
  );
}
export function MotionDemo() {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={fps * 4.6}>
        <Page i={0} />
      </Sequence>
      <Sequence from={fps * 4} durationInFrames={fps * 4.6}>
        <SongkeTransition durationMs={600}>
          <Page i={1} />
        </SongkeTransition>
      </Sequence>
      <Sequence from={fps * 8}>
        <LingkoReveal durationMs={600}>
          <Page i={2} />
        </LingkoReveal>
      </Sequence>
    </AbsoluteFill>
  );
}
