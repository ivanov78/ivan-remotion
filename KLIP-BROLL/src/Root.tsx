import { getVideoMetadata } from "@remotion/media-utils";
import React from "react";
import { Composition, staticFile } from "remotion";
import { Foto } from "./Foto";
import { Klip, potonganAktif } from "./Klip";
import { PROYEK } from "./proyek";
import { FPS, msToFrame, susunSegmen } from "./waktu";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Foto"
        component={Foto}
        durationInFrames={150}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Klip"
        component={Klip}
        defaultProps={{ durasiMs: 0 }}
        durationInFrames={FPS}
        fps={FPS}
        width={1080}
        height={1920}
        calculateMetadata={async () => {
          if (!PROYEK.video) return { durationInFrames: FPS };
          const meta = await getVideoMetadata(staticFile(PROYEK.video));
          const durasiMs = Math.floor(meta.durationInSeconds * 1000);
          const total = susunSegmen(potonganAktif(durasiMs)).reduce(
            (jumlah, s) => jumlah + s.panjangFrame,
            0,
          );
          return {
            durationInFrames: Math.max(1, total || msToFrame(durasiMs)),
            props: { durasiMs },
          };
        }}
      />
    </>
  );
};
