import React from "react";
import { Composition, Still } from "remotion";
import { TOTAL_FRAMES } from "./data";
import { Video } from "./Video";
import { FPS } from "../percikan/util";

export const JalanRoot: React.FC = () => (
  <>
    <Composition id="JalanKantorPos" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="JalanTes" component={Video} width={1080} height={1920} />
  </>
);
