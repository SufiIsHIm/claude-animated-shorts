import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { deckSet, desertSet, clinicSet, skyIslandSet, stormSkySet } from "./sets";
import { sticker } from "./paint";
import { Pen, drawChar, FACES } from "./chars";
import * as M from "./motion";
import { CHIBI } from "./chibi";
export const SetPreview: React.FC<{ set: string }> = ({ set }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, t = f / 30; g.clearRect(0, 0, 1080, 1920);
    if (set === "desert") { desertSet(g, t); return; } if (set === "clinic") { clinicSet(g, t); return; } if (set === "clinicDark") { clinicSet(g, t, 1, 0.5); return; }
    if (set === "island") { skyIslandSet(g, t); return; } if (set === "islandP") { skyIslandSet(g, t, 1); return; } if (set === "stormsky") { stormSkySet(g, t); return; }
    deckSet(g, t, { storm: set === "storm" ? 1 : 0 });
    const put = (lg: CanvasRenderingContext2D, who: any, x: number, y: number, s: number, face: string, arms: any, fp?: any) => { lg.save(); lg.translate(x, y); lg.scale(s, s); lg.translate(-300, -975); drawChar(new Pen(lg), who, { face: (FACES as any)[face], arms, t, fp }); lg.restore(); };
    if (set === "chopper") { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, 1080, 1920);
      put(g, "chopper", 540, 1100, 1.5, "grin", M.wave(t), (CHIBI as any).grin);
      ["neutral", "worried", "shock", "talk", "confident", "happyTalk"].forEach((n, i) => put(g, "chopper", 100 + i * 176, 1800, 0.55, "neutral", M.idle(t), (CHIBI as any)[n]));
      return; }
    if (set === "faces") { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, 1080, 1920);
      ["neutral", "grin", "confident", "smug", "wink", "shock", "worried", "angry", "talk", "ko", "dazed", "happyTalk"].forEach((n, i) => {
        const x = (i % 3) * 360 + 180, y = Math.floor(i / 3) * 480 + 470;
        put(g, "hero", x, y + 520, 0.95, "neutral", M.idle(t), (CHIBI as any)[n]); g.fillStyle = "#1a0f24"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText(n, x, y + 30);
      }); return; }
    if (set === "g5") { g.clearRect(0, 0, 1080, 1920); skyIslandSet(g, t); sticker(g, (lg) => put(lg, "gear5", 540, 1750, 1.6, "g5", M.gear5Rise(t, 1)), 9); return; }
    sticker(g, (lg) => put(lg, "hero", 470, 1640, 1.15, "confident", M.idle(t)), 9, 1640, 470, 190);
    sticker(g, (lg) => put(lg, "doctor", 860, 1560, 0.85, "worried", M.idle(t, 2)), 7, 1560, 860, 140);
  }, [f, set]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
