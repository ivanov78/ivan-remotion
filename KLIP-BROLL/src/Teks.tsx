// Teks kata demi kata dari src/transkrip.json (hasil node transkrip.mjs).
import { createTikTokStyleCaptions } from "@remotion/captions";
import type { Caption } from "@remotion/captions";
import { dmSans } from "./huruf";
import React from "react";
import { Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import transkrip from "./transkrip.json";
import { AMAN, msToFrame, petakan } from "./waktu";
import type { Segmen } from "./waktu";

const GABUNG_MS = 1100;
const TEKS = "#FFFFFF";
const AKSEN = "#E3A63A";

// Whisper kadang menulis keterangan dalam kurung siku. Itu bukan ucapan.
const bersihkan = (captions: Caption[]): Caption[] => {
  let dalamKurung = false;
  return captions.filter((c) => {
    if (c.text.includes("[")) dalamKurung = true;
    const buang = dalamKurung;
    if (c.text.includes("]")) dalamKurung = false;
    return !buang;
  });
};

/** Hanya kata yang ada di bagian terpakai, dengan waktu hasil potong. */
const sesuaikan = (captions: Caption[], segmen: Segmen[]): Caption[] =>
  captions.flatMap((c) => {
    const dari = petakan(segmen, c.startMs);
    if (dari === null) return [];
    const sampai = petakan(segmen, Math.max(c.startMs, c.endMs - 1));
    return [
      {
        ...c,
        startMs: dari,
        endMs: sampai === null ? dari + (c.endMs - c.startMs) : sampai + 1,
      },
    ];
  });

const Halaman: React.FC<{
  startMs: number;
  tokens: { text: string; fromMs: number; toMs: number }[];
}> = ({ startMs, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sekarangMs = startMs + (frame / fps) * 1000;
  return (
    <div
      style={{
        position: "absolute",
        left: AMAN.left,
        width: AMAN.width,
        bottom: 1920 - AMAN.bottom,
        textAlign: "center",
        fontFamily: dmSans,
        fontWeight: 700,
        fontSize: 64,
        lineHeight: 1.25,
        whiteSpace: "pre-wrap",
        textShadow: "0 3px 14px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.9)",
      }}
    >
      {tokens.map((t) => (
        <span
          key={t.fromMs}
          style={{
            color: sekarangMs >= t.fromMs && sekarangMs < t.toMs ? AKSEN : TEKS,
          }}
        >
          {t.text}
        </span>
      ))}
    </div>
  );
};

export const Teks: React.FC<{ segmen: Segmen[] }> = ({ segmen }) => {
  const { pages } = React.useMemo(
    () =>
      createTikTokStyleCaptions({
        captions: sesuaikan(bersihkan(transkrip as Caption[]), segmen),
        combineTokensWithinMilliseconds: GABUNG_MS,
      }),
    [segmen],
  );
  return (
    <>
      {pages.map((page, i) => {
        const dari = msToFrame(page.startMs);
        const sampai = pages[i + 1]
          ? msToFrame(pages[i + 1].startMs)
          : msToFrame(page.startMs + GABUNG_MS);
        return (
          <Sequence
            key={page.startMs}
            from={dari}
            durationInFrames={Math.max(1, sampai - dari)}
            layout="none"
            name={`teks ${i + 1}`}
          >
            <Halaman startMs={page.startMs} tokens={page.tokens} />
          </Sequence>
        );
      })}
    </>
  );
};
