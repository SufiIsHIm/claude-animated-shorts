import React from "react";
import { Composition } from "remotion";
import { Sheet } from "./Sheet";
import { Animatic, ANIMATIC_FRAMES } from "./Animatic";
export const Root: React.FC = () => (
  <>
    <Composition id="CharacterSheet" component={Sheet} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="RubberLuffyAnimatic" component={Animatic} width={1080} height={1920} fps={30} durationInFrames={ANIMATIC_FRAMES} />
  </>
);
