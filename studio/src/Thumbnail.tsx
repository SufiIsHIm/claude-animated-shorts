import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { put, bigBolt } from "./Animatic";
import { deckSet, skyIslandSet, stormSkySet } from "./sets";
import { glow, rays, vignette, layer, rgba } from "./paint";
import * as M from "./motion";
type G = CanvasRenderingContext2D;

const bigText = (g: G, txt: string, x: number, y: number, size: number, fill: [string, string], rot = -0.05, stroke = 30) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px 'Arial Black', Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.fillStyle = "rgba(20,8,30,0.55)"; g.fillText(txt, 10, 14);
  g.lineWidth = stroke * 1.9; g.strokeStyle = "#ffffff"; g.strokeText(txt, 0, 0);
  g.lineWidth = stroke; g.strokeStyle = "#1a0f24"; g.strokeText(txt, 0, 0);
  const gr = g.createLinearGradient(0, -size / 2, 0, size / 2); gr.addColorStop(0, fill[0]); gr.addColorStop(1, fill[1]); g.fillStyle = gr; g.fillText(txt, 0, 0);
  g.restore();
};
const chip = (g: G, txt: string, x: number, y: number, size: number, bg: string, rot = 0.04) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px 'Arial Black', sans-serif`; const w = g.measureText(txt).width + size * 1.1;
  g.fillStyle = bg; g.strokeStyle = "#1a0f24"; g.lineWidth = size * 0.16; g.beginPath(); g.roundRect(-w / 2, -size * 0.85, w, size * 1.7, size * 0.4); g.fill(); g.stroke();
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = size * 0.18; g.strokeText(txt, 0, 4); g.fillText(txt, 0, 4); g.restore();
};
/** glowing white Gear 5 silhouette tease */
const gear5Tease = (g: G, x: number, y: number, s: number) => {
  glow(g, x, y - 560 * s, 520 * s, "#ffffff", 0.9);
  const { c, g: lg } = layer("g5tease"); put(lg, "gear5", x, y, s, "g5", M.gear5Rise(1, 1), { flat: true });
  lg.globalCompositeOperation = "source-in"; lg.fillStyle = "#1c1230"; lg.fillRect(0, 0, c.width, c.height); lg.globalCompositeOperation = "source-over";
  g.drawImage(c, 0, 0);
  for (const sd of [-1, 1]) glow(g, x + sd * 30 * s, y - 545 * s, 40 * s, "#ff3a4a", 1);
};
const shockLuffy = (g: G, x: number, y: number, s: number) => {
  glow(g, x, y - 480 * s, 560 * s, "#8fe6ff", 0.55);
  put(g, "hero", x, y, s, "shock", M.flail(0.35));
};

export const Thumbnail: React.FC<{ format: "vertical" | "landscape" }> = ({ format }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const Wd = 1080, Hd = format === "vertical" ? 1920 : 608;
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; g.clearRect(0, 0, Wd, Hd);
    if (format === "vertical") {
      deckSet(g, 2, { storm: 1, noBag: true });
      g.save(); g.globalAlpha = 0.85; const gr = g.createLinearGradient(0, 0, 0, 1100); gr.addColorStop(0, "#14082a"); gr.addColorStop(1, "rgba(20,8,42,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1100); g.restore();
      rays(g, 860, 640, Math.PI * 0.75, 1.0, 1500, "#9fd8ff", 0.14, 11, 1);
      put(g, "enel", 860, 1180, 0.6, "grin", M.pointUp(1, 0.3, 1, M.enelIdle(0.3)));
      shockLuffy(g, 470, 1830, 1.35);
      bigBolt(g, 950, 780, 500, 800, 1, 3.3, 1); bigBolt(g, 945, 790, 400, 860, 1, 7.1, 0.35);
      put(g, "enel", 860, 1180, 0.6, "grin", M.pointUp(1, 0.3, 1, M.enelIdle(0.3)));
      // Gear 5 peeking up from the corner, glowing (colour, not a silhouette)
      glow(g, 900, 1720, 420, "#ffffff", 0.75);
      put(g, "gear5", 900, 2330, 0.85, "g5", M.gear5Rise(1, 1));
      bigText(g, "LUFFY", 540, 270, 210, ["#fff7c8", "#ffd23a"], -0.05);
      bigText(g, "LOSES?!", 540, 470, 210, ["#ffb0a0", "#ff3a3a"], -0.05);
      chip(g, "REAL SCIENCE", 540, 95, 52, "#3a8dff", -0.03);
      chip(g, "300,000,000 V", 760, 1255, 50, "#d8343a", 0.08);
      chip(g, "UNLESS…", 880, 1440, 50, "#6a3a9c", -0.06);
      vignette(g, 0.45, "#0c0418");
    } else {
      // landscape (designed at 1080x608, exported 1280x720)
      const { c: bc, g: bg } = layer("bgland", 1080, 1920); deckSet(bg, 2, { storm: 1, noBag: true });
      g.drawImage(bc, 0, 860, 1080, 608, 0, 0, 1080, 608);
      g.save(); const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, "#14082a"); gr.addColorStop(1, "rgba(20,8,42,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 360); g.restore();
      put(g, "enel", 930, 640, 0.55, "grin", M.pointUp(1, 0.3, 1, M.enelIdle(0.3)));
      glow(g, 250, 330, 290, "#8fe6ff", 0.55); put(g, "hero", 250, 700, 0.7, "shock", M.flail(0.35));
      bigBolt(g, 1010, 300, 250, 150, 1, 3.3, 1);
      put(g, "enel", 930, 640, 0.55, "grin", M.pointUp(1, 0.3, 1, M.enelIdle(0.3)));
      bigText(g, "LUFFY", 590, 150, 124, ["#fff7c8", "#ffd23a"], -0.05, 18);
      bigText(g, "LOSES?!", 600, 290, 124, ["#ffb0a0", "#ff3a3a"], -0.05, 18);
      chip(g, "REAL SCIENCE", 590, 42, 28, "#3a8dff", -0.03);
      chip(g, "300,000,000 V", 600, 430, 32, "#d8343a", 0.06);
      vignette(g, 0.5, "#0c0418");
    }
  }, [format]);
  return <AbsoluteFill><canvas ref={ref} width={Wd} height={Hd} /></AbsoluteFill>;
};
