import React from "react";
import { Composition, Still } from "remotion";
import { Sheet } from "./Sheet";
import { Uji } from "./Uji";

export const StickRoot: React.FC = () => (
  <>
    <Still id="LembarPelita" component={Sheet} width={1920} height={1080} />
    <Composition id="UjiPelita" component={Uji} durationInFrames={330} fps={30} width={1080} height={1920} />
  </>
);
