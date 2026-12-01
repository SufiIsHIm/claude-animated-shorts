import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawLevi } from "./levi";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#f2efe8"; g.fillRect(0, 0, 1080, 1920);
    drawLevi(g, 280, 1240, 1.6, { t: 0.4 });                                   // full body
    g.save(); g.beginPath(); g.rect(560, 40, 500, 1160); g.clip(); drawLevi(g, 810 + 3 * 5.6, 620 + (722 - 112) * 5.6, 5.6, { t: 0.4 }); g.restore();   // head close-up
    g.save(); g.beginPath(); g.rect(40, 1280, 1000, 600); g.clip(); drawLevi(g, 540, 1280 + (722 - 250) * 2.6, 2.6, { t: 0.4 }); g.restore(); // upper body
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
