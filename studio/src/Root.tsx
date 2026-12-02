import React from "react";
import { Composition } from "remotion";
import { Sheet } from "./Sheet";
import { Animatic, ANIMATIC_FRAMES } from "./Animatic";
import { SetPreview } from "./SetPreview";
import { Thumbnail } from "./Thumbnail";
import { OBIThumb } from "./obiThumb";
import { AOTSheet } from "./AOTSheet";
import { OBIVideo, OBI_FRAMES } from "./OBI";
import { AOTVideo, AOT_FRAMES, AOTThumb } from "./AOT";
import { SBRVideo, SBR_FRAMES, SBRThumb } from "./SBR";
export const Root: React.FC = () => (
  <>
    <Composition id="CharacterSheet" component={Sheet} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="RubberLuffyAnimatic" component={Animatic} width={1080} height={1920} fps={30} durationInFrames={ANIMATIC_FRAMES} />
    <Composition id="SetPreview" component={SetPreview as any} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ set: "deck" }} />
    <Composition id="ThumbVertical" component={Thumbnail as any} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ format: "vertical" }} />
    <Composition id="ThumbLandscape" component={Thumbnail as any} width={1080} height={608} fps={30} durationInFrames={1} defaultProps={{ format: "landscape" }} />
    <Composition id="SBRThumbVertical" component={SBRThumb as any} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ format: "vertical" }} />
    <Composition id="SBRThumbLandscape" component={SBRThumb as any} width={1080} height={608} fps={30} durationInFrames={1} defaultProps={{ format: "landscape" }} />
    <Composition id="AOTVideo" component={AOTVideo} width={1080} height={1920} fps={30} durationInFrames={AOT_FRAMES} />
    <Composition id="OBIThumbVertical" component={OBIThumb as any} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ format: "vertical" }} />
    <Composition id="OBIThumbLandscape" component={OBIThumb as any} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ format: "landscape" }} />
    <Composition id="AOTThumb" component={AOTThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="OBIVideo" component={OBIVideo} width={1080} height={1920} fps={30} durationInFrames={OBI_FRAMES} />
    <Composition id="AOTSheet" component={AOTSheet} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="SBRVideo" component={SBRVideo} width={1080} height={1920} fps={30} durationInFrames={SBR_FRAMES} />
  </>
);
