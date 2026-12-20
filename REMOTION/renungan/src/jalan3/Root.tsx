import React from "react";
import { Composition, Still } from "remotion";
import { TOTAL_FRAMES } from "../jalan/data";
import { Video } from "./Video";
import { FPS } from "../percikan/util";

export const Jalan3Root: React.FC = () => (
  <>
    <Composition id="JalanKantorPos3" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="JalanTes3" component={Video} width={1080} height={1920} />
  </>
);
