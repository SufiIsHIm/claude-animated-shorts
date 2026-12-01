import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawLevi } from "./levi";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#f2efe8"; g.fillRect(0, 0, 1080, 1920);
    drawLevi(g, 260, 1180, 1.55, { t: 0.4, who: "you", cape: false });
    drawLevi(g, 800, 1180, 1.55, { t: 0.4, who: "you", cape: true });
    const faces = [{}, { shock: 1, mouth: 0.6, brow: 0.8 }, { brow: -1, mouth: 0.15 }];
    faces.forEach((f, i) => { const cx = 180 + i * 360, S = 3.6; g.save(); g.beginPath(); g.rect(cx - 175, 1220, 350, 680); g.clip(); drawLevi(g, cx + 3 * S, 1250 + (722 - 60) * S, S, { t: 0.4, who: "you", cape: false, ...f }); g.restore(); });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
