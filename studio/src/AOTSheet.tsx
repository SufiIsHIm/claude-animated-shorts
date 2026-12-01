import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { streetSet, StreetOpt } from "./aotSets";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const tiles: StreetOpt[] = [{ light: "dawn" }, { light: "sunset", camY: 40, pitch: 0.12 }, { light: "day", camY: 1.7, pitch: -0.12, camZ: -2, wallZ: 170 }, { light: "dawn", camY: 3, pitch: -0.25, camX: -3, camZ: 2, yaw: 0.15, wallZ: 150 }];
    tiles.forEach((o, i) => { const c = new OffscreenCanvas(1080, 1920), cg = c.getContext("2d")! as unknown as CanvasRenderingContext2D; streetSet(cg, 1080, 1920, o); g.drawImage(c, (i % 2) * 540, Math.floor(i / 2) * 960, 540, 960); });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
