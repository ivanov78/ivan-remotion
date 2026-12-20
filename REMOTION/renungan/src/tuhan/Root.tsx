import React from "react";
import { Composition } from "remotion";
import { TOTAL_FRAMES } from "./data";
import { TuhanVideo } from "./Video";
import { FPS } from "../percikan/util";

export const TuhanRoot: React.FC = () => (
  <Composition id="TuhanTanpaNotifikasi" component={TuhanVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
