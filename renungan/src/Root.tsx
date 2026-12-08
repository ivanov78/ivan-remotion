import { Composition } from "remotion";
import { Renungan } from "./Renungan";
import { TOTAL_MS } from "./scenes";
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
