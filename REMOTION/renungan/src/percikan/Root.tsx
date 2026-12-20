import React from "react";
import { Composition } from "remotion";
import { TOTAL_FRAMES } from "./data";
import { Video } from "./Video";
import { FPS } from "./util";

export const PercikanRoot: React.FC = () => (
  <Composition id="PercikanBaru" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
