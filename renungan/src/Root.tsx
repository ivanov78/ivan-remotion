import { Composition } from "remotion";
import { Renungan } from "./Renungan";
import { TOTAL_MS } from "./scenes";
import { FPS, msToFrame } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="JagaRahasia"
      component={Renungan}
      durationInFrames={msToFrame(TOTAL_MS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
