import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  getStaticFiles,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { useProgress } from "./anim";
import { END_MS, Scene, SCENES, Word } from "./scenes";
import { Band, Mark } from "./shapes";
import { C, dmSans, lora, msToFrame } from "./theme";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) };
const easeInOut = { ...clamp, easing: Easing.inOut(Easing.cubic) };

type MoodType =
  | "pembuka"
  | "bisik"
  | "manis"
  | "tegas"
  | "sendu"
  | "hangat"
  | "teduh"
  | "utuh";

type ArtFraming = {
  mood: MoodType;
  /** Letak gambar di panggung: menempel bawah (setengah badan) atau di tengah. */
  anchor: "bottom" | "center" | "top-crop";
  scale: number;
  offsetY?: number;
  /** Warna lembut panggung kartu sesuai suasana emosi. */
  stageBg: string;
  /** Warna pendaran latar di belakang kartu. */
  glow: string;
};

/** Pengaturan komposisi dan rasa tiap adegan (1–15). */
const FRAMING: ArtFraming[] = [
  // 01: Jaga Rahasia (utuh -> zoom ke badan atas agar wajah & gembok besar)
  {
    mood: "pembuka",
    anchor: "top-crop",
    scale: 1.32,
    offsetY: 16,
    stageBg: "#EFE5D2",
    glow: "rgba(227, 166, 58, 0.22)",
  },
  // 02: Dua orang berbisik + 1 di kanan (utuh, 3 orang)
  {
    mood: "bisik",
    anchor: "bottom",
    scale: 0.94,
    offsetY: -12,
    stageBg: "#EFE6D5",
    glow: "rgba(201, 138, 78, 0.16)",
  },
  // 03: Menyapa senyum manis (utuh -> zoom ke badan atas agar senyum & hati besar)
  {
    mood: "manis",
    anchor: "top-crop",
    scale: 1.34,
    offsetY: 14,
    stageBg: "#F3E7D2",
    glow: "rgba(241, 207, 138, 0.28)",
  },
  // 04: Menurunkan topeng — munafik
  {
    mood: "tegas",
    anchor: "bottom",
    scale: 1.03,
    offsetY: 22,
    stageBg: "#E9DFCF",
    glow: "rgba(184, 56, 42, 0.14)",
  },
  // 05: Timbangan — akibatnya mahal
  {
    mood: "tegas",
    anchor: "center",
    scale: 0.9,
    offsetY: 0,
    stageBg: "#EAE0CE",
    glow: "rgba(184, 56, 42, 0.14)",
  },
  // 06: Bisikan ke satu telinga menyebar ke tiga orang
  {
    mood: "bisik",
    anchor: "center",
    scale: 0.9,
    offsetY: 0,
    stageBg: "#EEE4D2",
    glow: "rgba(227, 166, 58, 0.18)",
  },
  // 07: Memandang sedih pesawat kertas
  {
    mood: "sendu",
    anchor: "bottom",
    scale: 1.04,
    offsetY: 20,
    stageBg: "#E8E0D2",
    glow: "rgba(107, 99, 87, 0.14)",
  },
  // 08: Senyum di depan, kata kusut di belakang
  {
    mood: "tegas",
    anchor: "bottom",
    scale: 1.04,
    offsetY: 24,
    stageBg: "#E9DFCF",
    glow: "rgba(184, 56, 42, 0.15)",
  },
  // 09: Tidak mendengar tapi merasakan (pegang dada)
  {
    mood: "sendu",
    anchor: "bottom",
    scale: 1.04,
    offsetY: 20,
    stageBg: "#ECE3D3",
    glow: "rgba(201, 138, 78, 0.18)",
  },
  // 10: Dua tangan menjaga peti bergembok
  {
    mood: "hangat",
    anchor: "center",
    scale: 0.96,
    offsetY: 12,
    stageBg: "#F1E7D3",
    glow: "rgba(227, 166, 58, 0.24)",
  },
  // 11: Dua orang berbicara santun berhadapan
  {
    mood: "hangat",
    anchor: "bottom",
    scale: 1.05,
    offsetY: 36,
    stageBg: "#F1E8D6",
    glow: "rgba(227, 166, 58, 0.2)",
  },
  // 12: Memilih diam dengan tenang
  {
    mood: "teduh",
    anchor: "bottom",
    scale: 1.03,
    offsetY: 24,
    stageBg: "#EDE5D6",
    glow: "rgba(201, 138, 78, 0.14)",
  },
  // 13: Tetes air bening di samping topeng retak
  {
    mood: "hangat",
    anchor: "center",
    scale: 0.88,
    offsetY: 0,
    stageBg: "#EFE6D5",
    glow: "rgba(184, 56, 42, 0.1)",
  },
  // 14: Orang dan pantulan di cermin
  {
    mood: "hangat",
    anchor: "bottom",
    scale: 0.96,
    offsetY: 2,
    stageBg: "#F2E9D6",
    glow: "rgba(227, 166, 58, 0.22)",
  },
  // 15: Wajah utuh disinari matahari
  {
    mood: "utuh",
    anchor: "bottom",
    scale: 1.04,
    offsetY: 24,
    stageBg: "#F5E9CE",
    glow: "rgba(227, 166, 58, 0.36)",
  },
];

type Chapter = {
  index: number;
  label?: string;
  start: number;
  end: number;
  sceneIndices: number[];
};

/** Kelompokkan adegan menjadi babak berdasarkan penanda `curtain`. */
const buildChapters = (): Chapter[] => {
  const chapters: Chapter[] = [];
  SCENES.forEach((scene, idx) => {
    const end = SCENES[idx + 1]?.start ?? END_MS;
    if (idx === 0 || scene.curtain) {
      chapters.push({
        index: chapters.length,
        label: scene.label,
        start: scene.start,
        end,
        sceneIndices: [idx],
      });
    } else {
      const cur = chapters[chapters.length - 1];
      cur.sceneIndices.push(idx);
      cur.end = end;
    }
  });
  return chapters;
};

const CHAPTERS = buildChapters();

const cariKartun = (nomor: number) => {
  const nama = `kartun/${String(nomor).padStart(2, "0")}.png`;
  return getStaticFiles().some((f) => f.name === nama)
    ? staticFile(nama)
    : null;
};

const firstKeywordMs = (words: Word[]): number | null => {
  const found = words.find((w) => w[2] === 1);
  return found ? found[1] : null;
};

const textSize = (words: Word[], compact = false) => {
  const n = words.map((w) => w[0]).join(" ").length;
  if (compact) {
    return n < 36 ? 68 : n < 60 ? 58 : n < 80 ? 52 : 46;
  }
  return n < 36 ? 90 : n < 60 ? 78 : n < 80 ? 70 : n < 100 ? 62 : 56;
};

/** Kata yang muncul halus tanpa filter blur berat (lebih ringan saat render). */
const CrispWord: React.FC<{ word: Word; instant?: boolean }> = ({
  word: [text, ms, key],
  instant = false,
}) => {
  const frame = useCurrentFrame();
  const at = msToFrame(ms);
  const p = instant ? 1 : interpolate(frame, [at - 2, at + 7], [0, 1], easeOut);
  const bar = instant
    ? 1
    : interpolate(frame, [at + 4, at + 15], [0, 1], easeOut);

  return (
    <span
      style={{
        display: "inline-block",
        position: "relative",
        marginRight: "0.24em",
        opacity: p,
        transform: `translate3d(0, ${(1 - p) * 26}px, 0) scale(${0.96 + 0.04 * p})`,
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

/** Isi visual satu kartu cerita (dipakai baik di video maupun slide 4:5). */
const StoryCardContent: React.FC<{
  sceneIdx: number;
  scene: Scene;
  stageWidth: number;
  stageHeight: number;
  animate: boolean;
}> = ({ sceneIdx, scene, stageWidth, stageHeight, animate }) => {
  const frame = useCurrentFrame();
  const cfg = FRAMING[sceneIdx] ?? FRAMING[0];
  const src = cariKartun(sceneIdx + 1);
  const startF = msToFrame(scene.start);
  const endMs = SCENES[sceneIdx + 1]?.start ?? END_MS;
  const endF = msToFrame(endMs);
  const keyMs = firstKeywordMs(scene.words);
  const keyF = keyMs !== null ? msToFrame(keyMs) : null;

  const popProgress = useProgress(scene.start, 16, Easing.out(Easing.back(1.3)));

  let tx = 0;
  let ty = 0;
  let rot = 0;
  let dynScale = 1;
  let haloScale = 1;
  let haloOpacity = 0.7;
  let rippleP = 0;

  if (animate) {
    const local = Math.max(0, frame - startF);
    const span = Math.max(1, endF - startF);
    const progress = interpolate(frame, [startF, endF], [0, 1], clamp);

    if (cfg.mood === "pembuka") {
      dynScale = (0.94 + 0.06 * popProgress) * (1 + 0.025 * progress);
      ty = Math.sin(local / 26) * 4;
    } else if (cfg.mood === "bisik") {
      dynScale = 1 + 0.045 * progress;
      tx = interpolate(progress, [0, 1], [-8, 8], clamp);
    } else if (cfg.mood === "manis") {
      dynScale = 1 + 0.03 * progress;
      ty = Math.sin(local / 18) * 5;
      rot = Math.sin(local / 28) * 0.8;
    } else if (cfg.mood === "tegas") {
      // Tenang dulu, lalu getar halus + fokus mendekat tepat di kata kunci.
      if (keyF !== null) {
        const d = frame - keyF;
        const punch = interpolate(frame, [keyF, keyF + 14], [0, 1], easeOut);
        dynScale = 1 + 0.015 * progress + 0.035 * punch;
        if (d >= 0 && d < 16) {
          tx = Math.sin(d * 2.2) * 8 * (1 - d / 16);
        }
        haloScale = 1 + 0.18 * punch;
      } else {
        dynScale = 1 + 0.03 * progress;
      }
    } else if (cfg.mood === "sendu") {
      dynScale = 1 + 0.02 * progress;
      ty = Math.sin(local / 34) * 3;
      if (keyF !== null) {
        rippleP = interpolate(frame, [keyF, keyF + 30], [0, 1], easeOut);
      }
    } else if (cfg.mood === "teduh") {
      // Hampir diam — tenang dan jujur.
      dynScale = 1 + 0.012 * progress;
    } else if (cfg.mood === "utuh") {
      const bloom =
        keyF !== null
          ? interpolate(frame, [keyF - 4, keyF + 24], [0, 1], easeOut)
          : progress;
      dynScale = 1 + 0.03 * progress + 0.02 * bloom;
      haloScale = 0.88 + 0.34 * bloom;
      haloOpacity = 0.55 + 0.4 * bloom;
    } else {
      // hangat
      dynScale = 1 + 0.03 * (local / span);
      ty = Math.sin(local / 28) * 3.5;
    }
  }

  // Hitung ukuran & posisi gambar agar potongan pinggang rapi di dasar panggung.
  const imgSize = Math.round(Math.min(stageWidth, stageHeight) * cfg.scale);
  let baseTop = (stageHeight - imgSize) / 2 + (cfg.offsetY ?? 0);
  if (cfg.anchor === "bottom") {
    baseTop = stageHeight - imgSize + (cfg.offsetY ?? 0);
  } else if (cfg.anchor === "top-crop") {
    baseTop = cfg.offsetY ?? 14;
  }

  return (
    <div
      style={{
        position: "relative",
        width: stageWidth,
        height: stageHeight,
        borderRadius: 34,
        background: cfg.stageBg,
        overflow: "hidden",
      }}
    >
      {/* Lengkungan cahaya hangat di belakang tokoh (sangat ringan, tanpa filter blur). */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: cfg.mood === "utuh" ? "44%" : "52%",
          width: stageWidth * 0.86,
          height: stageWidth * 0.86,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${cfg.glow} 0%, rgba(244, 238, 226, 0) 70%)`,
          opacity: haloOpacity,
          transform: `translate(-50%, -50%) scale(${haloScale})`,
        }}
      />

      {/* Lingkaran panggung lembut bergaya buku cerita. */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -stageHeight * 0.22,
          width: stageWidth * 0.84,
          height: stageWidth * 0.84,
          borderRadius: "50%",
          background:
            cfg.mood === "utuh"
              ? "rgba(241, 207, 138, 0.42)"
              : "rgba(255, 253, 248, 0.48)",
          transform: `translateX(-50%) scale(${cfg.mood === "utuh" ? haloScale * 0.96 : 1})`,
        }}
      />

      {/* Riak lembut saat adegan "merasakan" (index 8). */}
      {sceneIdx === 8 && rippleP > 0 && rippleP < 1 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "58%",
            width: 240,
            height: 240,
            borderRadius: "50%",
            border: `4px solid ${C.red}`,
            opacity: (1 - rippleP) * 0.45,
            transform: `translate(-50%, -50%) scale(${0.5 + rippleP * 1.7})`,
          }}
        />
      ) : null}

      {/* Gambar kartun utama */}
      {src ? (
        <Img
          src={src}
          style={{
            position: "absolute",
            left: (stageWidth - imgSize) / 2,
            top: baseTop,
            width: imgSize,
            height: imgSize,
            objectFit: "contain",
            transformOrigin:
              cfg.anchor === "bottom" ? "center bottom" : "center center",
            transform: `translate3d(${tx}px, ${ty}px, 0) scale(${dynScale}) rotate(${rot}deg)`,
          }}
        />
      ) : null}

      {/* Garis bingkai tipis di dalam panggung agar terasa seperti cetak ilustrasi. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 34,
          border: "2px solid rgba(22, 19, 15, 0.06)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

/** Rel Carousel horizontal untuk satu babak (hanya merender kartu yang tampak). */
const ChapterCarouselView: React.FC<{ chapter: Chapter }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const chStart = msToFrame(chapter.start);
  const chEnd = msToFrame(chapter.end);
  const tail = 10;

  if (frame < chStart - 8 || frame >= chEnd + tail) return null;

  // Hitung posisi geser carousel secara mulus antar adegan di dalam babak ini.
  let activePos = 0;
  for (let i = 1; i < chapter.sceneIndices.length; i++) {
    const s = SCENES[chapter.sceneIndices[i]];
    const cut = msToFrame(s.start);
    activePos += interpolate(frame, [cut - 5, cut + 13], [0, 1], easeInOut);
  }

  const cardW = 876;
  const cardH = 800;
  const stride = 928; // jarak antar kartu: kartu sebelah mengintip ~48px di tepi layar
  const cardTop = 196;
  const innerPad = 20;

  // Masuk & keluar lembut di batas babak (tertutup tirai songke).
  const chapterEnter =
    chapter.index === 0
      ? 1
      : interpolate(frame, [chStart, chStart + 10], [0, 1], easeOut);

  return (
    <AbsoluteFill style={{ opacity: chapterEnter }}>
      {/* Label babak di kanan atas (sejajar logo Mark, tanpa nomor halaman). */}
      {chapter.label ? (
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 84,
            fontFamily: dmSans,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: 4,
            textTransform: "uppercase",
            background: C.ink,
            color: C.cream,
            borderRadius: 40,
            padding: "11px 28px",
          }}
        >
          {chapter.label}
        </div>
      ) : null}

      {/* Kartu-kartu carousel (hanya merender kartu dengan jarak <= 1.35 agar ringan). */}
      {chapter.sceneIndices.map((sceneIdx, localIdx) => {
        const dist = localIdx - activePos;
        if (Math.abs(dist) > 1.35) return null;

        const absDist = Math.abs(dist);
        const cardScale = interpolate(absDist, [0, 1], [1, 0.9], clamp);
        const cardOpacity = interpolate(absDist, [0, 1], [1, 0.48], clamp);
        const x = dist * stride;
        const yLift = interpolate(absDist, [0, 1], [0, 18], clamp);

        return (
          <div
            key={sceneIdx}
            style={{
              position: "absolute",
              left: (1080 - cardW) / 2,
              top: cardTop,
              width: cardW,
              height: cardH,
              padding: innerPad,
              boxSizing: "border-box",
              background: C.white,
              borderRadius: 48,
              border: "3px solid #E1D4BD",
              boxShadow: "0 20px 44px rgba(22, 19, 15, 0.08)",
              opacity: cardOpacity,
              transform: `translate3d(${x}px, ${yLift}px, 0) scale(${cardScale})`,
            }}
          >
            <StoryCardContent
              sceneIdx={sceneIdx}
              scene={SCENES[sceneIdx]}
              stageWidth={cardW - innerPad * 2 - 6}
              stageHeight={cardH - innerPad * 2 - 6}
              animate={absDist < 0.85}
            />
          </div>
        );
      })}

      {/* Titik indikator carousel (hanya muncul bila babak punya > 1 kartu, tanpa angka). */}
      {chapter.sceneIndices.length > 1 ? (
        <div
          style={{
            position: "absolute",
            top: cardTop + cardH + 34,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 14,
          }}
        >
          {chapter.sceneIndices.map((sceneIdx, localIdx) => {
            const closeness = 1 - Math.min(1, Math.abs(localIdx - activePos));
            return (
              <div
                key={sceneIdx}
                style={{
                  width: 12 + closeness * 30,
                  height: 12,
                  borderRadius: 99,
                  background: closeness > 0.5 ? C.red : "#D4C6AE",
                }}
              />
            );
          })}
        </div>
      ) : null}

      {/* Teks per kata yang bergerak serasi dengan kartu yang sedang aktif. */}
      {chapter.sceneIndices.map((sceneIdx, localIdx) => {
        const scene = SCENES[sceneIdx];
        const sStart = msToFrame(scene.start);
        const sEnd = msToFrame(SCENES[sceneIdx + 1]?.start ?? END_MS);
        if (frame < sStart - 4 || frame >= sEnd + 8) return null;

        const leave = interpolate(frame, [sEnd - 2, sEnd + 8], [0, 1], easeOut);
        const slideIn =
          localIdx === 0
            ? 1
            : interpolate(frame, [sStart - 2, sStart + 10], [0, 1], easeOut);
        const shiftX = (1 - slideIn) * 44 - leave * 44;

        return (
          <div
            key={`text-${sceneIdx}`}
            style={{
              position: "absolute",
              left: 102,
              top: scene.title ? 1090 : 1096,
              width: 876,
              fontFamily: lora,
              fontWeight: scene.title ? 700 : 500,
              fontSize: scene.title ? 148 : textSize(scene.words),
              lineHeight: scene.title ? 1.06 : 1.2,
              textAlign: scene.title ? "center" : "left",
              color: C.ink,
              opacity: slideIn * (1 - leave),
              transform: `translate3d(${shiftX}px, 0, 0)`,
            }}
          >
            {scene.words.map((word, wIdx) => (
              <CrispWord key={wIdx} word={word} />
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const FadeUp: React.FC<{
  at: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  instant?: boolean;
}> = ({ at, children, style, instant = false }) => {
  const animP = useProgress(at, 14);
  const p = instant ? 1 : animP;
  return (
    <div
      style={{
        ...style,
        opacity: p,
        transform: `translate3d(0, ${(1 - p) * 34}px, 0)`,
      }}
    >
      {children}
    </div>
  );
};

/** Kartu penutup hijau (dipakai di video maupun slide terakhir 4:5). */
const EndCardCarousel: React.FC<{ compact?: boolean; instant?: boolean }> = ({
  compact = false,
  instant = false,
}) => {
  const frame = useCurrentFrame();
  const animLineP = useProgress(END_MS + 750, 18, Easing.out(Easing.cubic));
  if (!instant && frame < msToFrame(END_MS)) return null;

  const lineP = instant ? 1 : animLineP;

  return (
    <AbsoluteFill style={{ background: C.green, overflow: "hidden" }}>
      {/* Motif songke sangat samar di latar hijau (ringan, SVG pola tetap). */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.06,
          pointerEvents: "none",
        }}
      >
        <Band
          id={compact ? "latar-slide-end" : "latar-video-end"}
          width={1080}
          height={compact ? 1350 : 1920}
          tile={140}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 96,
          width: 888,
          top: compact ? 110 : 240,
          display: "flex",
          flexDirection: "column",
          gap: compact ? 26 : 38,
        }}
      >
        <FadeUp
          at={END_MS + 150}
          instant={instant}
          style={{
            fontFamily: dmSans,
            fontWeight: 700,
            fontSize: compact ? 28 : 32,
            letterSpacing: 6,
            color: C.marker,
          }}
        >
          JAGA RAHASIA
        </FadeUp>
        <FadeUp
          at={END_MS + 300}
          instant={instant}
          style={{
            fontFamily: lora,
            fontWeight: 500,
            fontSize: compact ? 44 : 52,
            lineHeight: 1.3,
            color: C.cream,
          }}
        >
          Jadilah orang yang sama, di depan maupun di belakang.
        </FadeUp>

        {/* Garis emas yang tergambar halus dari kiri ke kanan. */}
        <div
          style={{
            marginTop: compact ? 14 : 30,
            height: 4,
            width: "100%",
            background: C.yellow,
            transformOrigin: "left center",
            transform: `scaleX(${lineP})`,
          }}
        />

        <FadeUp
          at={END_MS + 900}
          instant={instant}
          style={{
            paddingTop: compact ? 12 : 24,
            fontFamily: dmSans,
            fontWeight: 700,
            fontSize: compact ? 26 : 30,
            letterSpacing: 5,
            color: "#CFE3D7",
          }}
        >
          SABDA HARI INI
        </FadeUp>
        <FadeUp
          at={END_MS + 1100}
          instant={instant}
          style={{
            fontFamily: lora,
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: compact ? 64 : 82,
            lineHeight: 1.18,
            color: C.white,
          }}
        >
          &ldquo;Siapa mengumpat, membuka rahasia, tetapi siapa yang setia,
          menutupi perkara.&rdquo;
        </FadeUp>
        <FadeUp
          at={END_MS + 1400}
          instant={instant}
          style={{
            fontFamily: dmSans,
            fontWeight: 700,
            fontSize: compact ? 38 : 44,
            color: C.marker,
          }}
        >
          Amsal 11:13
        </FadeUp>
        <FadeUp
          at={END_MS + 2000}
          instant={instant}
          style={{
            marginTop: compact ? 24 : 44,
            display: "flex",
            alignItems: "center",
            gap: 28,
            background: C.cream,
            borderRadius: 34,
            padding: compact ? "24px 32px" : "30px 36px",
          }}
        >
          <Mark size={compact ? 96 : 116} />
          <span
            style={{
              fontFamily: lora,
              fontWeight: 700,
              fontSize: compact ? 40 : 46,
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

/** Tirai songke yang bergerak lebih luwes (eased) saat pergantian babak besar. */
const SmoothCurtain: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const cut = msToFrame(at);
  const half = 8;
  if (frame < cut - half || frame > cut + half) return null;

  const y =
    frame <= cut
      ? interpolate(frame, [cut - half, cut], [1920, 0], easeInOut)
      : interpolate(frame, [cut, cut + half], [0, -1920], easeInOut);

  return (
    <AbsoluteFill style={{ transform: `translate3d(0, ${y}px, 0)` }}>
      <Band id={`tirai-c-${at}`} width={1080} height={1920} tile={96} />
    </AbsoluteFill>
  );
};

/** Video versi Carousel Kartu Cerita (1080 x 1920, 30 fps). */
export const RenunganCarousel: React.FC = () => {
  const frame = useCurrentFrame();
  const endF = msToFrame(END_MS);
  const progressRatio = interpolate(frame, [0, endF], [0, 1], clamp);
  const curtains = [
    ...SCENES.filter((s) => s.curtain).map((s) => s.start),
    END_MS,
  ];

  // Suasana warna latar krem berubah halus: hangat -> sedikit teduh -> cerah keemasan di akhir.
  const isUtuh = frame >= msToFrame(SCENES[14].start);
  const bgGradient = isUtuh
    ? "radial-gradient(circle at 50% 34%, #FBF3DF 0%, #F4EEE2 68%)"
    : "radial-gradient(circle at 50% 32%, #F8F2E7 0%, #F2EBDD 72%)";

  return (
    <AbsoluteFill style={{ background: bgGradient }}>
      <Audio src={staticFile("jaga-rahasia.mp4")} />

      {/* Pita songke atas + benang progres tipis (tanpa nomor halaman). */}
      <div style={{ position: "absolute", top: 0 }}>
        <Band id="pita-atas-c" width={1080} height={22} />
        <div
          style={{
            width: 1080,
            height: 5,
            background: "rgba(22, 19, 15, 0.08)",
          }}
        >
          <div
            style={{
              width: `${progressRatio * 100}%`,
              height: "100%",
              background: C.red,
            }}
          />
        </div>
      </div>

      <div style={{ position: "absolute", top: 76, left: 90 }}>
        <Mark size={64} />
      </div>

      {CHAPTERS.map((chapter) => (
        <ChapterCarouselView key={chapter.index} chapter={chapter} />
      ))}

      <EndCardCarousel />

      <div style={{ position: "absolute", bottom: 0 }}>
        <Band id="pita-bawah-c" width={1080} height={44} />
      </div>

      {curtains.map((at) => (
        <SmoothCurtain key={at} at={at} />
      ))}
    </AbsoluteFill>
  );
};

/**
 * Komposisi Slide Carousel Statis 4:5 (1080 x 1350) untuk IG / FB / WhatsApp.
 * Bingkai 0–14 = 15 adegan kartun, bingkai 15 = kartu penutup Sabda Hari Ini.
 */
export const CarouselSlide: React.FC = () => {
  const frame = useCurrentFrame();

  if (frame >= SCENES.length) {
    return (
      <AbsoluteFill style={{ background: C.green }}>
        <EndCardCarousel compact instant />
        <div style={{ position: "absolute", top: 0 }}>
          <Band id="slide-end-top" width={1080} height={18} />
        </div>
        <div style={{ position: "absolute", bottom: 0 }}>
          <Band id="slide-end-bot" width={1080} height={34} />
        </div>
      </AbsoluteFill>
    );
  }

  const sceneIdx = Math.max(0, Math.min(SCENES.length - 1, frame));
  const scene = SCENES[sceneIdx];
  const cardW = 916;
  const cardH = 668;
  const innerPad = 18;

  return (
    <AbsoluteFill
      style={{
        background:
          sceneIdx === 14
            ? "radial-gradient(circle at 50% 35%, #FBF3DF 0%, #F4EEE2 70%)"
            : C.cream,
      }}
    >
      <div style={{ position: "absolute", top: 0 }}>
        <Band id="slide-top" width={1080} height={18} />
      </div>

      {/* Header sederhana: logo Mark + label babak (tanpa nomor halaman). */}
      <div style={{ position: "absolute", top: 58, left: 82 }}>
        <Mark size={56} />
      </div>
      {scene.label ? (
        <div
          style={{
            position: "absolute",
            top: 64,
            right: 82,
            fontFamily: dmSans,
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
            background: C.ink,
            color: C.cream,
            borderRadius: 40,
            padding: "9px 24px",
          }}
        >
          {scene.label}
        </div>
      ) : null}

      {/* Kartu ilustrasi utama */}
      <div
        style={{
          position: "absolute",
          left: (1080 - cardW) / 2,
          top: 150,
          width: cardW,
          height: cardH,
          padding: innerPad,
          boxSizing: "border-box",
          background: C.white,
          borderRadius: 44,
          border: "3px solid #E1D4BD",
          boxShadow: "0 18px 36px rgba(22, 19, 15, 0.08)",
        }}
      >
        <StoryCardContent
          sceneIdx={sceneIdx}
          scene={scene}
          stageWidth={cardW - innerPad * 2 - 6}
          stageHeight={cardH - innerPad * 2 - 6}
          animate={false}
        />
      </div>

      {/* Kalimat renungan lengkap dengan sorotan kata kunci */}
      <div
        style={{
          position: "absolute",
          left: 88,
          top: scene.title ? 900 : 876,
          width: 904,
          fontFamily: lora,
          fontWeight: scene.title ? 700 : 500,
          fontSize: scene.title ? 128 : textSize(scene.words, true),
          lineHeight: scene.title ? 1.06 : 1.24,
          textAlign: scene.title ? "center" : "left",
          color: C.ink,
        }}
      >
        {scene.words.map((word, wIdx) => (
          <CrispWord key={wIdx} word={word} instant />
        ))}
      </div>

      <div style={{ position: "absolute", bottom: 0 }}>
        <Band id="slide-bot" width={1080} height={36} />
      </div>
    </AbsoluteFill>
  );
};
