import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawWB, drawKaido, kaidoScaleFor, quakeBubble } from "./wbk";
import { drawWallTitan, drawFounding, drawDragon, boloBreath } from "./rumbling";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, "#6a7686"); bg.addColorStop(1, "#d8dcde"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    drawFounding(g, 760, 640, 0.7, { t: 0.5 });
    drawWallTitan(g, 210, 900, 0.8, { t: 0.5, walk: 0.6, jaw: 0.4 });
    drawDragon(g, [[1010, 860], [880, 900], [760, 820], [620, 930], [480, 880], [360, 960]], 110, 0.5, { mouth: 0.9, breath: 0.9 });
    boloBreath(g, 1060, 850, -0.1, 80, 70, 1, 0.5);
    drawWB(g, 290, 1880, 0.8, { t: 0.4 }); drawKaido(g, 800, 1880, kaidoScaleFor(0.8), { t: 0.4 });
    g.font = "900 34px Arial"; g.fillStyle = "#fff"; g.strokeStyle = "#000"; g.lineWidth = 6;
    for (const [s, x, y] of [["Founding Titan", 600, 60], ["Wall Titan", 120, 160], ["Azure Dragon", 640, 1010], ["Prime Whitebeard", 140, 1060], ["Kaido", 760, 1060]] as [string, number, number][]) { g.strokeText(s, x, y); g.fillText(s, x, y); }
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
