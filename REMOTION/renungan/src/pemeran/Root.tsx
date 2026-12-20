import React from "react";
import { Composition, Still } from "remotion";
import { Sheet } from "./Sheet";
import { SheetManusia } from "./Manusia";

export const PemeranRoot: React.FC = () => (
  <>
    <Still id="LembarPemeran" component={Sheet} width={1920} height={1080} />
    <Still id="LembarManusia" component={SheetManusia} width={1920} height={1200} />
    <Composition id="LembarPemeranVid" component={Sheet} durationInFrames={30} fps={30} width={1920} height={1080} />
  </>
);
