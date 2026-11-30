// Arm motion library: every function returns [left, right] arm poses for a moment in time (seconds).
// Angles: sh 0 = hanging, 90 = straight out to the side, 180 = straight up; el bends further the same way.
import type { Arm, Arms, Hand } from "./chars";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** overshoot ease (a little past the target, then settles) — snappy anime timing */
export const back = (x: number, k = 1.6) => { x = clamp(x); const y = x - 1; return 1 + (k + 1) * y * y * y + k * y * y; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const A = (sh: number, el: number, hand: Hand = "open", reach = 0): Arm => ({ sh, el, hand, reach });
export const mixArm = (a: Arm, b: Arm, t: number): Arm => ({
  sh: lerp(a.sh, b.sh, t), el: lerp(a.el, b.el, t), reach: lerp(a.reach ?? 0, b.reach ?? 0, t), hand: t < 0.5 ? a.hand : b.hand,
});
export const mixArms = (a: Arms, b: Arms, t: number): Arms => [mixArm(a[0], b[0], t), mixArm(a[1], b[1], t)];
/** blend from pose a to pose b starting at t0 over dur seconds (with overshoot) */
export const to = (t: number, t0: number, dur: number, a: Arms, b: Arms, overshoot = true): Arms =>
  mixArms(a, b, overshoot ? back((t - t0) / dur) : ease((t - t0) / dur));

// ---------------- poses / motions ----------------
/** relaxed breathing sway; seed de-syncs characters */
export const idle = (t: number, seed = 0): Arms => [
  A(12 + 4 * Math.sin(1.5 * t + seed), 10 + 6 * Math.sin(1.5 * t + seed + 0.8)),
  A(12 + 4 * Math.sin(1.5 * t + seed + 2.1), 10 + 6 * Math.sin(1.5 * t + seed + 2.9)),
];

/** Gatling: arms alternate punching at the camera ~9 punches/s each, fists grow on extension */
export const gatling = (t: number, rate = 9): Arms => {
  // retracted: fist cocked by the shoulder; extended: arm drives inward to the body's centre line toward the lens
  const cocked = A(48, 112, "fist", 0), hit = A(-30, -80, "fist", 1);
  const arm = (ph: number): Arm => {
    const c = ((t * rate + ph) % 1 + 1) % 1;
    const ext = c < 0.3 ? Math.sin((c / 0.3) * Math.PI / 2) : Math.cos(((c - 0.3) / 0.7) * Math.PI / 2); // fast out, slower back
    const a = mixArm(cocked, hit, ext);
    return { ...a, sh: a.sh + 5 * Math.sin(t * 23 + ph * 5), hand: "fist", reach: ext };
  };
  return [arm(0), arm(0.5)];
};

/** a single punch with the right arm, launched at t0 (wind-up 0.08 s, out 0.07 s, hold, back) */
export const punchOnce = (t: number, t0: number, base: Arms, lazy = false): Arms => {
  const u = t - t0;
  if (u < -0.12 || u > 0.7) return base;
  const wind = A(55, 120, "fist"), out = A(-30, -80, "fist", lazy ? 0.75 : 1);
  let r: Arm;
  if (u < 0) r = mixArm(base[1], wind, ease((u + 0.12) / 0.12));
  else if (u < 0.07) r = mixArm(wind, out, ease(u / 0.07));
  else if (u < 0.35) r = out;
  else r = mixArm(out, base[1], ease((u - 0.35) / 0.35));
  return [base[0], r];
};

/** "meh" shrug: both forearms up, palms open, k 0..1 */
export const shrug = (k: number, t = 0): Arms => {
  const up: Arms = [A(38, 105 + 4 * Math.sin(t * 6)), A(38, 105 + 4 * Math.sin(t * 6 + 1))];
  return mixArms(idle(t), up, k);
};

export const wave = (t: number, k = 1): Arms => mixArms(idle(t), [idle(t)[0], A(125, 40 + 28 * Math.sin(t * 11), "open")], k);

/** talking: one arm makes small beats in front of the chest */
export const talk = (t: number, seed = 0): Arms => {
  const b = Math.sin(t * 5.3 + seed) * 0.5 + Math.sin(t * 3.1 + seed * 2) * 0.5;
  return [idle(t, seed)[0], A(45 + 12 * b, 85 + 15 * b, "open")];
};

export const thumbsUp = (k: number, t = 0): Arms => mixArms(idle(t), [idle(t)[0], A(55, 88 + 3 * Math.sin(t * 7), "thumb")], k);
export const thumbsUpBoth = (k: number, t = 0): Arms => mixArms(idle(t), [A(55, 88, "thumb"), A(55, 88 + 3 * Math.sin(t * 7), "thumb")], k);

/** hand raised to point at the sky (Enel), small tremble with energy e */
export const pointUp = (k: number, t = 0, e = 0, base?: Arms): Arms => {
  const b = base ?? idle(t);
  return [b[0], mixArm(b[1], A(152 + e * 2 * Math.sin(t * 60), 8, "point"), k)];
};

/** blowing on hot knuckles: right fist to the mouth, wobbling; then shaking the hand out (shake 0..1) */
export const blowKnuckles = (t: number, shake = 0): Arms => {
  const blow = A(28, 150 + 6 * Math.sin(t * 9), "fist");
  const out = A(70 + 25 * Math.sin(t * 30), 30 + 30 * Math.sin(t * 30 + 1), "open");
  return [A(20, 60, "fist"), mixArm(blow, out, shake)];
};

/** bored T-pose for measuring */
export const tpose = (k: number, t = 0): Arms => mixArms(idle(t), [A(90 + Math.sin(t * 2), 2, "open"), A(90 + Math.sin(t * 2 + 1), 2, "open")], k);

/** right arm straight out (stretched punch), trembling with strain 0..1; left arm flails nervously */
export const strain = (t: number, s: number): Arms => [
  A(40 + 30 * s * Math.sin(t * 13), 60 + 40 * s * Math.sin(t * 17), "open"),
  A(88 + s * 3 * Math.sin(t * 70), 2, "fist"),
];

/** windmilling arms while spinning dizzy */
export const flail = (t: number): Arms => [A(100 + 60 * Math.sin(t * 16), 40 * Math.sin(t * 13), "open"), A(100 + 60 * Math.sin(t * 16 + 2), 40 * Math.sin(t * 11), "open")];

/** wiping the brow with relief */
export const wipeBrow = (u: number, t = 0): Arms => [idle(t)[0], A(70, 120 + 25 * Math.sin(u * Math.PI * 2), "open")];

/** gripping a steering wheel, steering gently */
export const steer = (t: number): Arms => [A(40 + 6 * Math.sin(t * 2), 55, "grip"), A(40 - 6 * Math.sin(t * 2), 55, "grip")];

/** holding a clipboard with the left arm, right arm swinging */
export const clipboard = (t: number, walking = 0): Arms => [A(25, 95, "grip"), A(15 + walking * 18 * Math.sin(t * 9), 12, "open")];

/** reaching out to hold a tape measure toward the side */
export const reachOut = (t: number): Arms => [A(86 + 3 * Math.sin(t * 3), 4, "grip"), A(30, 70, "grip")];

/** limp KO arms, flopped out */
export const limp = (): Arms => [A(95, 12, "open"), A(100, -18, "open")];

/** Gear 5 rising: arms float up and out, bouncing with the laugh */
export const gear5Rise = (t: number, k: number): Arms => {
  const bounce = Math.sin(t * 2 * Math.PI * 2.85);
  return [A(lerp(12, 115, k) + 10 * bounce * k, lerp(8, 55, k) + 15 * bounce * k, k > 0.5 ? "fist" : "open"),
    A(lerp(12, 115, k) + 10 * bounce * k, lerp(8, 55, k) - 15 * bounce * k, k > 0.5 ? "fist" : "open")];
};

/** Enel's resting pose: left hand grips the staff, right arm relaxed */
export const enelIdle = (t: number): Arms => [A(32, -22, "grip"), A(14 + 3 * Math.sin(t * 1.3), 12 + 4 * Math.sin(t * 1.3 + 1))];
