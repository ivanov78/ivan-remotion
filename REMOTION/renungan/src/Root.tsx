import { Composition } from "remotion";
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
    </>
  );
};
