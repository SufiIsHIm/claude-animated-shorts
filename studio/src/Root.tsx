import React from "react";
import { Composition } from "remotion";
import { Sheet } from "./Sheet";
export const Root: React.FC = () => (
  <>
    <Composition id="CharacterSheet" component={Sheet} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
