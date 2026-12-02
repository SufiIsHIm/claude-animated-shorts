import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawWB, drawKaido } from "./wbk";
import { drawWallTitan, drawFounding, drawFoundingFace, drawDragon, dragonHeadFront } from "./rumbling";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, "#9a8aa8"); bg.addColorStop(1, "#d8d0dc"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    drawFounding(g, 330, 300, 0.75, { t: 0.5 }); drawFoundingFace(g, 820, 220, 0.72, { t: 0.5 });
    drawWallTitan(g, 870, 900, 0.55, { t: 0.5, walk: 0.6 });
    g.fillStyle = "#14161e"; g.fillRect(0, 950, 1080, 420); dragonHeadFront(g, 210, 1150, 0.6, 0.5, { mouth: 0.7, breath: 0.8 });
    drawDragon(g, [[1020, 1060], [900, 1100], [780, 1040], [660, 1120], [540, 1080]], 70, 0.5, { mouth: 0.7 });
    drawDragon(g, [[1020, 1260], [900, 1300], [780, 1240], [660, 1320], [540, 1280]], 70, 0.5, { mouth: 0.7, fire: 1 });
    drawWB(g, 260, 1900, 0.5, { t: 0.4 }); drawKaido(g, 760, 1900, 1.04, { t: 0.4, club: 0.9, thunder: 1, roar: 0.8 });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
