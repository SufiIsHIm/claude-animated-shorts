import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawAkainu } from "./akainu";
import { drawObito } from "./obito";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#3a3a48"; g.fillRect(0, 0, 1080, 1920);
    drawAkainu(g, 300, 940, 0.85, { t: 0.4, punch: 0.5, punchSide: -1, magma: 1 });
    drawAkainu(g, 800, 940, 0.85, { t: 0.4, punch: 1, punchSide: -1, magma: 1 });
    drawObito(g, 300, 1900, 0.9, { t: 0.4, arms: "sign" });
    drawObito(g, 800, 1900, 0.9, { t: 0.4, arms: "out" });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
