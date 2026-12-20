import React from "react";
import { Composition } from "remotion";
import { TOTAL_FRAMES } from "./data";
import { LilinVideo } from "./Video";
import { FPS } from "../percikan/util";

export const LilinRoot: React.FC = () => (
  <Composition id="LilinTakut" component={LilinVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
