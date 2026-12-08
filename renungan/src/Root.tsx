import { Composition } from "remotion";
import { Renungan } from "./Renungan";
import { TOTAL_MS } from "./scenes";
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
    </>
  );
};