import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { streetSet, proj } from "./aotSets";
import { drawColossal2, drawColossalHand } from "./colossal";

export const AOTSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    // left: close-up portrait
    const a = new OffscreenCanvas(1080, 1920), ag = a.getContext("2d")! as unknown as CanvasRenderingContext2D; ag.fillStyle = "#e8dcc8"; ag.fillRect(0, 0, 1080, 1920);
    drawColossal2(ag, 540, 900, 2.2, { T: 0.5 });
    g.drawImage(a, 0, 0, 540, 960);
    // right: rising over the wall, seen from the street
    const b = new OffscreenCanvas(1080, 1920), bg = b.getContext("2d")! as unknown as CanvasRenderingContext2D;
    let top: [number, number] = [540, 700], sc = 1;
    const cam = streetSet(bg, 1080, 1920, { light: "dawn", camY: 1.7, pitch: -0.2, camZ: -2, wallZ: 170, behindWall: (gg, c) => { const p = proj(c, [0, 64, 170 + 6]), q = proj(c, [0, 0, 176]); if (!p || !q) return; top = p; sc = (q[1] - p[1]) / 64 * 0.22; drawColossal2(gg, p[0], p[1] - 60 * sc, sc, { T: 0.5, shoulders: false }); } });
    void cam; drawColossalHand(bg, top[0] - 300 * sc, top[1] - 150 * sc * 0.6, sc * 0.6, 1); drawColossalHand(bg, top[0] + 300 * sc, top[1] - 150 * sc * 0.6, sc * 0.6, -1);
    g.drawImage(b, 540, 0, 540, 960);
    // bottom: full-size face crop for detail check
    g.save(); g.beginPath(); g.rect(0, 960, 1080, 960); g.clip(); drawColossal2(g, 540, 1500, 2.6, { T: 0.5, steam: 0 }); g.restore();
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
