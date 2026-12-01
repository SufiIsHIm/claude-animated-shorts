import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen } from "./chars";
import { drawScout, drawSmilingTitan, drawColossal, Scout } from "./aot";
import { JOJO } from "./jojoface";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#e8e4da"; g.fillRect(0, 0, 1080, 1920);
    const row: [Scout, string, number][] = [["levi", "cool", 1], ["eren", "rage", 0], ["mikasa", "neutral", 0], ["armin", "worried", 0], ["you", "intense", 1], ["instructor", "rage", 0]];
    row.forEach(([who, face, cape], i) => { g.save(); g.translate((i % 3) * 360 + 5, Math.floor(i / 3) * 600 - 20); g.scale(0.58, 0.58); drawScout(new Pen(g), who, { fp: JOJO[face], cape, t: 0.5, blades: who === "you" ? 1 : 0, arms: who === "you" ? [{ sh: 40, el: 30, hand: "fist" }, { sh: 40, el: 30, hand: "fist" }] : undefined }); g.restore(); });
    g.save(); g.beginPath(); g.rect(0, 1200, 540, 720); g.clip(); drawSmilingTitan(g, 270, 1420, 0.85, 0.5, 0.3, 0, 1); g.restore();
    g.save(); g.beginPath(); g.rect(540, 1200, 540, 720); g.clip(); drawColossal(g, 810, 1460, 0.85, 0.5, 0.1, 0.6, 1); g.restore();
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
