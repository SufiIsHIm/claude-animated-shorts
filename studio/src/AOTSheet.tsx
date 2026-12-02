import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawPure, Kind } from "./pure";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#9ccbe0"); gr.addColorStop(1, "#7aa860"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    const ks: Kind[] = ["smile", "bearded", "old", "bugeye", "tall"];
    ks.forEach((k, i) => drawPure(g, k, 120 + i * 210, 940, 0.62, { T: 0.3 + i, walk: 0.8 }));
    drawPure(g, "smile", 300, 1900 + 760 * 2.2 - 1500, 2.2, { T: 0.5, grin: 0.4, reach: 0 });
    drawPure(g, "bugeye", 820, 1880, 1.2, { T: 0.8, walk: 0.6 });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
