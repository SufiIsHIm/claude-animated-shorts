import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { hqScene } from "./marineHQ";
import { drawObito } from "./obito";
import { kamuiWarp, kamuiEyeGlow, kamuiDimension } from "./kamui";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    // 1: HQ wide  2: Obito phasing in with Kamui in the plaza  3: Kamui dimension
    const tile = (i: number, fn: (gg: CanvasRenderingContext2D) => void) => { const c = new OffscreenCanvas(1080, 1920), cg = c.getContext("2d")! as unknown as CanvasRenderingContext2D; fn(cg); g.drawImage(c, (i % 2) * 540, Math.floor(i / 2) * 960, 540, 960); };
    tile(0, (gg) => hqScene(gg, 1080, 1920, { t: 0.5, shot: "wide" }));
    tile(1, (gg) => { hqScene(gg, 1080, 1920, { t: 0.5, shot: "plaza" }); drawObito(gg, 540, 1800, 1.35, { t: 0.5, arms: "out" }); kamuiWarp(gg, 540, 620, 560, 0.75, 0.5); kamuiEyeGlow(gg, 540, 620, 18, 1); });
    tile(2, (gg) => kamuiDimension(gg, 1080, 1920, { t: 0.5 }));
    tile(3, (gg) => kamuiDimension(gg, 1080, 1920, { t: 0.5, camY: 6, pitch: 0.22, camZ: -4, yaw: 0.3 }));
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
