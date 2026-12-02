import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawWB, drawKaido, kaidoScaleFor } from "./wbk";
import { drawWallTitan, drawFounding, drawFoundingFace, drawDragon, dragonHeadFront } from "./rumbling";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, "#9a8aa8"); bg.addColorStop(1, "#d8d0dc"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    drawFounding(g, 540, 330, 1.25, { t: 0.5 });
    drawFoundingFace(g, 270, 900, 0.85, { t: 0.5 });
    drawWallTitan(g, 840, 1180, 0.48, { t: 0.5, walk: 0.6, jaw: 0.4 });
    g.fillStyle = "#14161e"; g.fillRect(0, 1200, 1080, 360); dragonHeadFront(g, 300, 1400, 0.65, 0.5, { mouth: 0.7, breath: 0.8 });
    drawDragon(g, [[1000, 1330], [880, 1380], [760, 1320], [640, 1420], [520, 1380]], 90, 0.5, { mouth: 0.7 });
    drawWB(g, 290, 1910, 0.34, { t: 0.4 }); drawKaido(g, 700, 1910, kaidoScaleFor(0.34), { t: 0.4 });
    g.save(); g.beginPath(); g.rect(820, 1580, 260, 340); g.clip(); drawWB(g, 950, 2600, 1.6, { t: 0.4 }); g.restore();
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
