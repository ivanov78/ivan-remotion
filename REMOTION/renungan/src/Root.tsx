import { Composition } from "remotion";
import { DemoAudio } from "./audio/Demo";
import {
  KatalogTokoh,
  LembarTokoh,
  LembarSudut,
  LembarEmosi,
} from "./karakter/Katalog";
import { daftar } from "./karakter";
import { MotionDemo } from "./motion/Demo";
import { MotionDemoV2 } from "./motion/v2/Demo";
import { Renungan } from "./Renungan";
import { NAZARET_FRAME, SuratNazaret } from "./SuratNazaret";
import { PALET, PENUTUP, TOTAL_MS } from "./scenes";
import { TIRAI_MS } from "./TiraiPenutup";
import { FPS, msToFrame } from "./theme";

// RenunganKartun memakai public/kartun/01.png dan seterusnya bila ada.
const versi = [
  { id: "Renungan", kartun: false },
  { id: "RenunganKartun", kartun: true },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {versi.map(({ id, kartun }) => (
        <Composition
          key={id}
          id={id}
          component={Renungan}
          defaultProps={{ kartun, palet: PALET, tirai: PENUTUP.tirai }}
          durationInFrames={msToFrame(TOTAL_MS)}
          calculateMetadata={({ props }) => ({
            durationInFrames: msToFrame(
              TOTAL_MS + (props.tirai ? TIRAI_MS : 0),
            ),
          })}
          fps={FPS}
          width={1080}
          height={1920}
        />
      ))}
      <Composition
        id="SuratNazaret"
        component={SuratNazaret}
        durationInFrames={NAZARET_FRAME}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="MotionDemo"
        component={MotionDemo}
        durationInFrames={12 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="MotionDemoV2"
        component={MotionDemoV2}
        durationInFrames={12 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="KatalogTokoh"
        component={KatalogTokoh}
        durationInFrames={daftar.length * 90}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="LembarTokoh"
        component={LembarTokoh}
        durationInFrames={1}
        fps={FPS}
        width={1920}
        height={1240}
      />
      <Composition
        id="LembarSudut"
        component={LembarSudut}
        durationInFrames={1}
        fps={FPS}
        width={1920}
        height={1760}
      />
      <Composition
        id="LembarEmosi"
        component={LembarEmosi}
        durationInFrames={1}
        fps={FPS}
        width={1920}
        height={1760}
      />
      <Composition
        id="AudioLibraryV1"
        component={DemoAudio}
        defaultProps={{ music: "petik-fajar" as const, duckDb: 9 }}
        durationInFrames={21 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
