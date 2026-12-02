import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawDragon, dragonHeadFront } from "./rumbling";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, "#141a34"); bg.addColorStop(1, "#3a4466"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    dragonHeadFront(g, 540, 520, 1.3, 0.5, { mouth: 0.6 });
    drawDragon(g, [[300, 1080], [520, 1000], [760, 1060], [900, 1240], [760, 1420], [480, 1440], [260, 1560], [200, 1760], [420, 1880], [760, 1860], [1000, 1760]], 170, 0.5, { mouth: 0.6 });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
