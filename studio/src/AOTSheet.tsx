import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawWB } from "./wbk";
import { drawFoundingFace } from "./rumbling";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#8a8090"; g.fillRect(0, 0, 1080, 960); drawFoundingFace(g, 540, 480, 1.7, { t: 0.5 });
    g.save(); g.beginPath(); g.rect(0, 960, 1080, 960); g.clip(); g.fillStyle = "#9ac8ea"; g.fillRect(0, 960, 1080, 960); drawWB(g, 540, 960 + 1000 * 2.4 - 40, 2.4, { t: 0.4 }); g.restore();
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
