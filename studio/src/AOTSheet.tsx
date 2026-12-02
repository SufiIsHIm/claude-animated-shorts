import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { acePunch, luffyAce, wbFace, punkHazard } from "./flashback";
import { drawObito, drawObitoBack } from "./obito";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#222"; g.fillRect(0, 0, 1080, 1920);
    const P = (x: number, y: number, s: number, w: number, h: number, fn: (g: CanvasRenderingContext2D, t: number) => void) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.rect(0, 0, w, h); g.clip(); fn(g, 0.8); g.restore(); };
    P(0, 0, 1080 / 825, 825, 413, acePunch); P(0, 545, 1080 / 500, 500, 250, luffyAce);
    P(0, 1090, 540 / 640, 640, 568, wbFace); P(540, 1090, 540 / 140, 140, 138, punkHazard);
    drawObito(g, 270, 1910, 0.33, { t: 0.4 }); drawObitoBack(g, 800, 1910, 0.33, { t: 0.4 });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
