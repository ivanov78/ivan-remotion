import { Composition, registerRoot } from "remotion";
import { Episode, FPS, durasi } from "./Episode";

registerRoot(() => <Composition id="Episode" component={Episode} width={1080} height={1920} fps={FPS} durationInFrames={durasi()} />);
