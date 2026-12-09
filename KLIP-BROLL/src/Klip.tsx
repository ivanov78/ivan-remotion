// Video utama (dengan cut), B-roll, PiP, dan teks kata demi kata.
import { Img } from "remotion";
import { Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { PROYEK } from "./proyek";
import type { BRoll, Potongan } from "./proyek";
import { Teks } from "./Teks";
import { AMAN, msToFrame, susunSegmen } from "./waktu";
import type { Segmen } from "./waktu";

/** Kotak kecil pembicara saat PiP. */
const PIP = { x: AMAN.left, y: AMAN.top, w: 300, h: 533, radius: 36 };
const MASUK = 10;

export const potonganAktif = (durasiMs: number): Potongan[] =>
  PROYEK.potongan.length > 0 ? PROYEK.potongan : [[0, durasiMs]];

const adaVideo = (berkas: string) => /\.(mp4|mov|webm|m4v)$/i.test(berkas);

const Pendukung: React.FC<{ item: BRoll }> = ({ item }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const gaya: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    opacity,
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {adaVideo(item.berkas) ? (
        <Video
          src={staticFile(item.berkas)}
          muted
          loop
          objectFit="cover"
          style={gaya}
        />
      ) : (
        <Img src={staticFile(item.berkas)} style={gaya} />
      )}
    </AbsoluteFill>
  );
};

const Utama: React.FC<{ segmen: Segmen }> = ({ segmen }) => {
  const frame = useCurrentFrame() + segmen.awalFrame;
  // 0 = layar penuh, 1 = kotak kecil. Berubah halus di awal dan akhir PiP.
  const pip = PROYEK.broll
    .filter((b) => b.pip)
    .reduce((nilai, b) => {
      const dari = msToFrame(b.dariMs);
      const sampai = msToFrame(b.sampaiMs);
      const p = interpolate(
        frame,
        [dari, dari + MASUK, sampai - MASUK, sampai],
        [0, 1, 1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        },
      );
      return Math.max(nilai, p);
    }, 0);

  return (
    <Video
      src={staticFile(PROYEK.video as string)}
      trimBefore={msToFrame(segmen.dariMs)}
      style={{
        position: "absolute",
        left: interpolate(pip, [0, 1], [0, PIP.x]),
        top: interpolate(pip, [0, 1], [0, PIP.y]),
        width: interpolate(pip, [0, 1], [1080, PIP.w]),
        height: interpolate(pip, [0, 1], [1920, PIP.h]),
        borderRadius: interpolate(pip, [0, 1], [0, PIP.radius]),
      }}
      objectFit={PROYEK.muat}
    />
  );
};

export const Klip: React.FC<{ durasiMs: number }> = ({ durasiMs }) => {
  if (!PROYEK.video)
    return <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  const segmen = susunSegmen(potonganAktif(durasiMs));
  const item = (b: BRoll, i: number) => (
    <Sequence
      key={`${b.berkas}-${i}`}
      from={msToFrame(b.dariMs)}
      durationInFrames={Math.max(1, msToFrame(b.sampaiMs - b.dariMs))}
      name={`b-roll ${b.berkas}`}
    >
      <Pendukung item={b} />
    </Sequence>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* PiP: B-roll di belakang, pembicara mengecil di depannya. */}
      {PROYEK.broll.map((b, i) => (b.pip ? item(b, i) : null))}
      {segmen.map((s, i) => (
        <Sequence
          key={i}
          from={s.awalFrame}
          durationInFrames={s.panjangFrame}
          name={`potongan ${i + 1}`}
        >
          <Utama segmen={s} />
        </Sequence>
      ))}
      {/* B-roll biasa: menutup layar, suara pembicara tetap jalan. */}
      {PROYEK.broll.map((b, i) => (b.pip ? null : item(b, i)))}
      {PROYEK.teks ? <Teks segmen={segmen} /> : null}
    </AbsoluteFill>
  );
};
