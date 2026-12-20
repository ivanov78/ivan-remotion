import React from "react";
import { Composition } from "remotion";
import { TOTAL_FRAMES } from "../tuhan/data";
import { Video } from "./Video";
import { FPS } from "../percikan/util";

export const TuhanPercikanRoot: React.FC = () => (
  <Composition id="TuhanPercikan" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
