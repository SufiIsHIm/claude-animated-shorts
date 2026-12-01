import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawArmored, drawAttack } from "./titans";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#7ec0d8"); gr.addColorStop(1, "#f0d8a8"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    drawAttack(g, { x: 540, y: 960 + 820 * 3.6 - 300, s: 3.6, T: 0.5, jaw: 0 });
    drawAttack(g, { x: 280, y: 1880, s: 0.9, T: 0.5, jaw: 0.7 });
    drawArmored(g, { x: 800, y: 1880, s: 0.9, T: 0.5 });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
