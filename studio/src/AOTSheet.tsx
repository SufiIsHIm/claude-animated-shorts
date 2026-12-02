import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawAkainu, magmaBlob } from "./akainu";
import { drawObito, obitoScaleFor } from "./obito";
import { drawSixPaths } from "./sixpaths";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#2a2e36"); gr.addColorStop(1, "#4a4a5a"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    drawSixPaths(g, 300, 1080, 0.98, { t: 0.4, aura: 0.5 });
    drawObito(g, 800, 1080, 0.98, { t: 0.4, arms: "out" });
    const ak = 0.62; drawAkainu(g, 830, 1890, ak, { t: 0.4, magma: 1 }); drawObito(g, 240, 1890, obitoScaleFor(ak), { t: 0.4 }); drawSixPaths(g, 480, 1890, obitoScaleFor(ak), { t: 0.4 });
    g.fillStyle = "#fff"; g.font = "900 30px sans-serif"; g.fillText("306 cm", 900, 1210); g.fillText("182 cm", 190, 1890 - 990 * obitoScaleFor(ak) - 30);
    g.save(); g.translate(0, 0); const pts: [number, number][] = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push([960 + Math.cos(a) * 80, 200 + Math.sin(a) * 70]); } magmaBlob(g, pts, 0.4); g.restore();
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
