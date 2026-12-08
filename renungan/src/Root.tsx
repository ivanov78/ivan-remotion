import { Composition } from "remotion";
import { Renungan } from "./Renungan";
import { CarouselSlide, RenunganCarousel } from "./RenunganCarousel";
import { SCENES, TOTAL_MS } from "./scenes";
import { FPS, msToFrame } from "./theme";

const versi = [
  { id: "JagaRahasia", kartun: false },
  { id: "JagaRahasiaKartun", kartun: true },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {versi.map(({ id, kartun }) => (
        <Composition
          key={id}
          id={id}
          component={Renungan}
          defaultProps={{ kartun }}
          durationInFrames={msToFrame(TOTAL_MS)}
          fps={FPS}
          width={1080}
          height={1920}
        />
      ))}
      <Composition
        id="JagaRahasiaCarousel"
        component={RenunganCarousel}
        durationInFrames={msToFrame(TOTAL_MS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="JagaRahasiaSlide"
        component={CarouselSlide}
        durationInFrames={SCENES.length + 1}
        fps={1}
        width={1080}
        height={1350}
      />
    </>
  );
};