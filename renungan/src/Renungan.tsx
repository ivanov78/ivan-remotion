import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  getStaticFiles,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { useProgress } from "./anim";
import { AUDIO, END_MS, PENUTUP, Scene, SCENES, Word } from "./scenes";
import { Band, Mark } from "./shapes";
import { AMAN, C, dmSans, lora, msToFrame } from "./theme";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const out = { ...clamp, easing: Easing.out(Easing.cubic) };

const textSize = (words: Word[]) => {
  const n = words.map((w) => w[0]).join(" ").length;
  return n < 36 ? 84 : n < 60 ? 72 : n < 80 ? 64 : n < 100 ? 58 : 52;
};

/** Judul mengecil bila ada kata panjang, supaya tidak keluar area aman. */
const titleSize = (words: Word[]) => {
  const terpanjang = Math.max(...words.map((w) => w[0].length));
  return Math.min(136, Math.floor(AMAN.width / (terpanjang * 0.62)));
};

const verseSize = (ayat: string) =>
  ayat.length < 60 ? 64 : ayat.length < 110 ? 54 : 46;

/** Satu kata: naik dan menajam tepat saat diucapkan. */
const SpokenWord: React.FC<{ word: Word }> = ({ word: [text, ms, key] }) => {
  const frame = useCurrentFrame();
  const at = msToFrame(ms);
  const p = interpolate(frame, [at - 2, at + 8], [0, 1], out);
  const bar = interpolate(frame, [at + 5, at + 17], [0, 1], out);
  return (
    <span
      style={{
        display: "inline-block",
        position: "relative",
        marginRight: "0.24em",
        opacity: p,
        translate: `0px ${(1 - p) * 34}px`,
        filter: p < 0.98 ? `blur(${(1 - p) * 7}px)` : undefined,
        ...(key ? { color: C.red, fontStyle: "italic", fontWeight: 700 } : {}),
      }}
    >
      {key ? (
        <span
          style={{
            position: "absolute",
            left: -5,
            right: -5,
            bottom: "0.08em",
            height: "0.36em",
            borderRadius: 6,
            background: C.marker,
            transformOrigin: "left center",
            transform: `scaleX(${bar})`,
          }}
        />
      ) : null}
      <span style={{ position: "relative" }}>{text}</span>
    </span>
  );
};

/** Kartun PNG nomor `nomor` dari public/kartun, atau null bila belum ada. */
const cariKartun = (nomor: number) => {
  const nama = `kartun/${String(nomor).padStart(2, "0")}.png`;
  return getStaticFiles().some((f) => f.name === nama)
    ? staticFile(nama)
    : null;
};

const Kartun: React.FC<{
  src: string;
  at: number;
  drift: number;
  float: number;
}> = ({ src, at, drift, float }) => {
  const pop = useProgress(at, 16, Easing.out(Easing.back(1.5)));
  return (
    <Img
      src={src}
      style={{
        position: "absolute",
        left: 250,
        top: 250,
        width: 580,
        height: 580,
        objectFit: "contain",
        scale: String((0.9 + 0.1 * pop) * drift),
        translate: `0px ${float}px`,
      }}
    />
  );
};

/** Lama peralihan antaradegan (bingkai). */
const TRANSISI = 10;

const peralihan = {
  pudar: () => fade(),
  geser: () => slide({ direction: "from-right" }),
  usap: () => wipe({ direction: "from-left" }),
};

/**
 * Adegan i mulai tepat pada scene.start dan menimpa adegan sebelumnya selama
 * TRANSISI bingkai. <Sequence from={-from}> menjaga hitungan waktu tetap
 * mengikuti audio.
 */
const Adegan: React.FC<{ kartun: boolean }> = ({ kartun }) => (
  <TransitionSeries>
    {SCENES.map((scene, i) => {
      const end = SCENES[i + 1]?.start ?? END_MS;
      const from = msToFrame(scene.start);
      const tambahan = i < SCENES.length - 1 ? TRANSISI : 0;
      const jenis = peralihan[scene.transisi ?? "pudar"]() as ReturnType<
        typeof fade
      >;
      return (
        <React.Fragment key={scene.start}>
          {i > 0 ? (
            <TransitionSeries.Transition
              presentation={jenis}
              timing={linearTiming({ durationInFrames: TRANSISI })}
            />
          ) : null}
          <TransitionSeries.Sequence
            durationInFrames={msToFrame(end) - from + tambahan}
          >
            <Sequence from={-from} layout="none">
              <SceneView
                scene={scene}
                end={end}
                kartun={kartun ? cariKartun(i + 1) : null}
              />
            </Sequence>
          </TransitionSeries.Sequence>
        </React.Fragment>
      );
    })}
  </TransitionSeries>
);

const SceneView: React.FC<{
  scene: Scene;
  end: number;
  kartun: string | null;
}> = ({ scene, end, kartun }) => {
  const frame = useCurrentFrame();
  const from = msToFrame(scene.start);
  const to = msToFrame(end);
  // Gambar terus bergerak halus supaya tidak terasa diam.
  const drift = interpolate(frame, [from, to + TRANSISI], [1, 1.045], clamp);
  const float = Math.sin(frame / 22) * 6;

  return (
    <AbsoluteFill style={{ background: C.cream }}>
      {kartun ? (
        <Kartun src={kartun} at={scene.start} drift={drift} float={float} />
      ) : (
        <svg
          viewBox="0 0 900 780"
          width={630}
          height={546}
          style={{
            position: "absolute",
            // Adegan judul sejajar dengan tengah judulnya.
            left: scene.title ? AMAN.left + AMAN.width / 2 - 315 : 225,
            top: 260,
            overflow: "visible",
            fontFamily: lora,
            scale: String(drift),
            translate: `0px ${float}px`,
          }}
        >
          {scene.art}
        </svg>
      )}
      <div
        style={{
          position: "absolute",
          left: AMAN.left,
          width: AMAN.width,
          bottom: 1920 - AMAN.bottom,
          display: "flex",
          flexDirection: "column",
          gap: 30,
        }}
      >
        {scene.label ? (
          <div
            style={{
              alignSelf: "flex-start",
              fontFamily: dmSans,
              fontWeight: 700,
              fontSize: 30,
              letterSpacing: 4,
              textTransform: "uppercase",
              background: C.ink,
              color: C.cream,
              borderRadius: 40,
              padding: "10px 26px",
            }}
          >
            {scene.label}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: lora,
            fontWeight: scene.title ? 700 : 500,
            fontSize: scene.title
              ? titleSize(scene.words)
              : textSize(scene.words),
            lineHeight: scene.title ? 1.05 : 1.18,
            textAlign: scene.title ? "center" : "left",
            color: C.ink,
          }}
        >
          {scene.words.map((word, i) => (
            <SpokenWord key={i} word={word} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const FadeUp: React.FC<{
  at: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, children, style }) => {
  const p = useProgress(at, 14);
  return (
    <div style={{ ...style, opacity: p, translate: `0px ${(1 - p) * 40}px` }}>
      {children}
    </div>
  );
};

/** Kartu penutup. Nama hanya muncul di sini. */
const EndCard: React.FC = () => {
  if (useCurrentFrame() < msToFrame(END_MS)) return null;
  return (
    <AbsoluteFill style={{ background: C.green }}>
      <div
        style={{
          position: "absolute",
          left: AMAN.left,
          width: AMAN.width,
          top: AMAN.top,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <FadeUp
          at={END_MS + 150}
          style={{
            fontFamily: dmSans,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: 6,
            color: C.marker,
          }}
        >
          {PENUTUP.judul}
        </FadeUp>
        <FadeUp
          at={END_MS + 300}
          style={{
            fontFamily: lora,
            fontWeight: 500,
            fontSize: 46,
            lineHeight: 1.3,
            color: C.cream,
          }}
        >
          {PENUTUP.pesan}
        </FadeUp>
        {PENUTUP.ayat ? (
          <>
            <FadeUp
              at={END_MS + 900}
              style={{
                marginTop: 20,
                borderTop: `4px solid ${C.yellow}`,
                paddingTop: 36,
                fontFamily: dmSans,
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: 5,
                color: "#CFE3D7",
              }}
            >
              SABDA HARI INI
            </FadeUp>
            <FadeUp
              at={END_MS + 1100}
              style={{
                fontFamily: lora,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: verseSize(PENUTUP.ayat),
                lineHeight: 1.18,
                color: C.white,
              }}
            >
              &ldquo;{PENUTUP.ayat}&rdquo;
            </FadeUp>
            <FadeUp
              at={END_MS + 1400}
              style={{
                fontFamily: dmSans,
                fontWeight: 700,
                fontSize: 40,
                color: C.marker,
              }}
            >
              {PENUTUP.rujukan}
            </FadeUp>
          </>
        ) : null}
        <FadeUp
          at={END_MS + 2000}
          style={{
            marginTop: 10,
            display: "flex",
            alignItems: "center",
            gap: 24,
            background: C.cream,
            borderRadius: 34,
            padding: "26px 28px",
          }}
        >
          <Mark size={90} />
          <span
            style={{
              fontFamily: lora,
              fontWeight: 700,
              fontSize: 38,
              color: C.ink,
            }}
          >
            RD Frederik Ivan Haryanto
          </span>
        </FadeUp>
      </div>
    </AbsoluteFill>
  );
};

/** Tirai songke: menutup penuh tepat di titik pergantian babak. */
const Curtain: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const cut = msToFrame(at);
  if (frame < cut - 6 || frame > cut + 6) return null;
  const y = interpolate(
    frame,
    [cut - 6, cut, cut + 6],
    [1920, 0, -1920],
    clamp,
  );
  return (
    <AbsoluteFill style={{ translate: `0px ${y}px` }}>
      <Band id={`tirai-${at}`} width={1080} height={1920} tile={96} />
    </AbsoluteFill>
  );
};

export const Renungan: React.FC<{ kartun: boolean }> = ({ kartun }) => {
  const curtains = [
    ...SCENES.filter((s) => s.curtain).map((s) => s.start),
    END_MS,
  ];
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      {AUDIO ? <Audio src={staticFile(AUDIO)} /> : null}

      <Adegan kartun={kartun} />

      <div style={{ position: "absolute", top: 0 }}>
        <Band id="pita-atas" width={1080} height={22} />
      </div>
      <div style={{ position: "absolute", top: 80, left: 90 }}>
        <Mark size={64} />
      </div>

      <EndCard />

      <div style={{ position: "absolute", bottom: 0 }}>
        <Band id="pita-bawah" width={1080} height={44} />
      </div>

      {curtains.map((at) => (
        <Curtain key={at} at={at} />
      ))}
    </AbsoluteFill>
  );
};
