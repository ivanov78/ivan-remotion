import { Composition, registerRoot } from "remotion";
import { TokohHidup, FPS, durasi, type Data } from "../../../templat/tokoh-hidup/Episode";
import raw from "./data.json";

const data = raw as unknown as Data;

registerRoot(() => (
  <Composition
    id="Episode"
    component={TokohHidup}
    defaultProps={{ data }}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={durasi(data)}
  />
));
