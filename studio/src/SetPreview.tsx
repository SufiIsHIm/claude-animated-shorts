import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { deckSet, desertSet, clinicSet, skyIslandSet, stormSkySet } from "./sets";
import { sticker } from "./paint";
import { Pen, drawChar, FACES } from "./chars";
import * as M from "./motion";
export const SetPreview: React.FC<{ set: string }> = ({ set }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, t = f / 30; g.clearRect(0, 0, 1080, 1920);
    if (set === "desert") { desertSet(g, t); return; } if (set === "clinic") { clinicSet(g, t); return; } if (set === "clinicDark") { clinicSet(g, t, 1, 0.5); return; }
    if (set === "island") { skyIslandSet(g, t); return; } if (set === "islandP") { skyIslandSet(g, t, 1); return; } if (set === "stormsky") { stormSkySet(g, t); return; }
    deckSet(g, t, { storm: set === "storm" ? 1 : 0 });
    const put = (lg: CanvasRenderingContext2D, who: any, x: number, y: number, s: number, face: string, arms: any) => { lg.save(); lg.translate(x, y); lg.scale(s, s); lg.translate(-300, -975); drawChar(new Pen(lg), who, { face: (FACES as any)[face], arms, t }); lg.restore(); };
    if (set === "g5") { g.clearRect(0, 0, 1080, 1920); skyIslandSet(g, t); sticker(g, (lg) => put(lg, "gear5", 540, 1750, 1.6, "g5", M.gear5Rise(t, 1)), 9); return; }
    sticker(g, (lg) => put(lg, "hero", 470, 1640, 1.15, "confident", M.idle(t)), 9, 1640, 470, 190);
    sticker(g, (lg) => put(lg, "doctor", 860, 1560, 0.85, "worried", M.idle(t, 2)), 7, 1560, 860, 140);
  }, [f, set]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
