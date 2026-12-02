import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawAkainu } from "./akainu";
import { drawObito, obitoScaleFor } from "./obito";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#3a3050"); gr.addColorStop(1, "#7a6a88"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    drawObito(g, 200, 1000, 0.92, { t: 0.4, arms: "out" });
    drawObito(g, 540, 1000, 0.92, { t: 0.4, arms: "down", crack: 1 });
    drawObito(g, 880, 1000, 0.92, { t: 0.4, arms: "down", masked: false });
    // canon height line-up: Akainu 306 cm vs Obito 182 cm
    const ak = 0.8; drawAkainu(g, 720, 1880, ak); drawObito(g, 300, 1880, obitoScaleFor(ak), { t: 0.4, masked: true });
    g.fillStyle = "#fff"; g.font = "900 34px sans-serif"; g.fillText("306 cm", 860, 1080); g.fillText("182 cm", 150, 1880 - 990 * obitoScaleFor(ak) - 20);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
