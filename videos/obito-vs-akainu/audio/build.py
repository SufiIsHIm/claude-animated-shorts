# Obito vs Akainu soundtrack: the owner's ElevenLabs voice (pauses tightened, 1.12x) + the owner's music (ducked under the voice)
# + synthesized SFX placed on the animation's events. Run: python build.py  →  out/mix.wav
# Inputs (gitignored, not redistributed): src/voice_final.wav, src/music.wav.  Timing: studio/src/obi_timing.json.
import json, os
import numpy as np
from engine.dsp import SR, ns, tt, rng, place, pan, lp, hp, bp, read_wav, write_wav, integrated, true_peak, dbg, fades
import sfxlib as S

ROOT = os.path.dirname(os.path.abspath(__file__))
TM = json.load(open(os.path.join(ROOT, "..", "..", "..", "studio", "src", "obi_timing.json")))
DUR = TM["end"]; N = ns(DUR) + ns(1)
R = TM["remap"]
def new_t(old):  # animation time → final (voice) time
    for i in range(1, len(R)):
        if old <= R[i][1]: u = (old - R[i - 1][1]) / (R[i][1] - R[i - 1][1]); return R[i - 1][0] + u * (R[i][0] - R[i - 1][0])
    return R[-1][0]
buf = lambda: np.zeros((2, N))
r = rng(4)

def musket(r):  # black-powder shot: sharp crack + low boom + short stone-courtyard tail
    t = tt(0.9); n = r.standard_normal(len(t))
    crack = hp(n, 1800) * np.exp(-t / 0.012) * 1.2; body = lp(n, 900) * np.exp(-t / 0.06); boom = np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.12) * 0.8
    tail = bp(n, 400, 3000) * np.exp(-t / 0.35) * 0.18
    return np.tanh(1.5 * (crack + body + boom + tail)) * 0.8
def whiz(r, dur=0.35):  # bullet passing by
    t = tt(dur); f = 2600 - 1500 * t / dur; y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 2
    return (0.5 * y + 0.4 * bp(r.standard_normal(len(t)), 2000, 6000) * np.sin(np.pi * t / dur) ** 3) * 0.5
def magma_roar(r, dur=2.0, gain=1.0):  # deep rumble + bubbling + hiss
    t = tt(dur); n = r.standard_normal(len(t)); env = np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 0.5)
    rumble = lp(n, 160) * 3.0; bub = bp(n, 300, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t + np.sin(2 * np.pi * 3 * t))) ; hiss = hp(n, 4000) * 0.25
    return np.tanh((rumble + bub + hiss) * env) * 0.7 * gain
def fire_roar(r, dur=2.5, gain=1.0):  # huge flame blast: whoomp + crackling roar
    t = tt(dur); n = r.standard_normal(len(t)); env = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.6)
    whoomp = lp(n, 220) * 3 * np.exp(-t / 0.4); roar = bp(n, 200, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * t)); cr = (r.random(len(t)) > 0.997) * r.standard_normal(len(t)) * 4
    return np.tanh((whoomp + roar + hp(cr, 2000)) * env) * 0.75 * gain
def footstep(r, size=1.0):
    t = tt(0.5); y = np.sin(2 * np.pi * np.cumsum(55 + 50 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.12)
    return (np.tanh(1.8 * y) + 0.3 * lp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.04)) * size * 0.7
def rubble(r, dur=1.4):
    t = tt(dur); y = np.zeros(len(t))
    for k in range(26):
        t0 = r.uniform(0, dur * 0.8); i0 = int(t0 * SR); L = int(0.06 * SR); seg = bp(r.standard_normal(L), 300, 3000) * np.exp(-np.arange(L) / SR / 0.02) * r.uniform(0.3, 1.0)
        n = min(L, len(y) - i0); y[i0:i0 + n] += seg[:n]
    return y * 0.5
def swirl(r, dur=1.2, rise=True):  # Kamui space-time twist
    t = tt(dur); f = (200 + 900 * (t / dur if rise else 1 - t / dur)); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bp(r.standard_normal(len(t)), 300, 2400) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t))
    return y * np.sin(np.pi * t / dur) ** 1.5 * 0.6
def stab(r):  # steel into flesh + thud
    t = tt(0.6); n = r.standard_normal(len(t)); return (hp(n, 2500) * np.exp(-t / 0.02) * 0.6 + lp(n, 500) * np.exp(-t / 0.08) + np.sin(2 * np.pi * 60 * t) * np.exp(-t / 0.15)) * 0.7

SFX = buf()
def P(x, old, g=1.0, p=0.0):
    if x is None: return
    place(SFX, pan(x, p) if np.ndim(x) == 1 else x, new_t(old), g)

# 1 arrival + VS
P(swirl(r, 1.2, False), 1.35, 0.8); P(S.reverse_swell(r, 0.6), 2.0, 0.5)
P(magma_roar(r, 1.6, 0.6), 3.2, 0.7, 0.2); P(S.taiko(r, 60, 1.0), 4.6, 0.9); P(S.impact_boom(r, 1.0), 4.6, 0.6)
# 3 eye push-in → Kamui dimension, then the firing line
P(S.riser(r, 1.5), 6.1, 0.45); P(swirl(r, 0.9, True), 7.3, 0.7); P(S.wind(r, 2.8, 0.5), 7.6, 0.35)
for i in range(5):
    for v in range(3):
        to = 6.0 + 4.4 + 0.5 + i * 0.18 + v * 0.75; P(musket(r), to, 0.55, (i - 2) * 0.35); P(whiz(r), to + 0.12, 0.35, (2 - i) * 0.3)
P(S.shimmer(r, 1.0), 12.2, 0.3)
# 4 Akainu feats
P(magma_roar(r, 2.2, 0.8), 14.2, 0.7); P(S.slam(r), 15.5, 0.5); P(S.sizzle(r, 1.4), 15.6, 0.35); P(S.impact_boom(r, 0.8), 17.7, 0.5); P(S.sizzle(r, 1.5), 17.8, 0.4)
P(S.glass_crack(r), 19.5, 0.35, -0.4); P(magma_roar(r, 1.6, 0.6), 19.6, 0.5, 0.4)
# 5 FIGHT
P(S.taiko(r, 70, 1.0), 21.5, 1.0); P(S.impact_boom(r, 1.2), 21.5, 0.6)
# 6 Great Eruption
P(magma_roar(r, 1.8, 1.0), 22.7, 0.7); P(S.whoosh(r, 0.6, 200, 1800), 23.7, 0.6); P(magma_roar(r, 2.2, 1.2), 24.2, 0.8, -0.3)
P(swirl(r, 0.7, True), 24.8, 0.5); P(S.impact_boom(r, 1.4), 25.6, 0.8, -0.6); P(rubble(r, 1.4), 25.7, 0.6, -0.5)
# 7 fire jutsu → wipe → walk
for k in range(3): P(S.pop(r, 1400 + 200 * k, 0.5), 27.75 + k * 0.18, 0.45)
P(fire_roar(r, 3.2, 1.2), 28.5, 0.9); P(S.whoosh(r, 0.5, 250, 2200, gain=1.2), 30.5, 0.8, 0.4); P(S.sizzle(r, 1.2), 30.6, 0.45)
for k in range(5): P(footstep(r, 1.0), 31.2 + k * 0.72, 0.7)
P(fire_roar(r, 1.8, 0.5), 31.4, 0.35)
# 8 Meteor Volcano
P(magma_roar(r, 1.4, 1.1), 32.7, 0.7); P(S.riser(r, 1.0), 32.9, 0.3)
for k in range(10): P(S.impact_boom(r, 0.8 + 0.4 * (k % 2)), 33.9 + k * 0.24, 0.45, (k % 3 - 1) * 0.5)
for k in range(5): P(swirl(r, 0.35, k % 2 == 0), 33.7 + 0.48 * k + 0.32, 0.35)
P(rubble(r, 2.0), 34.2, 0.45); P(S.thunder(r, 2.0, 0.6), 35.0, 0.3)
P(S.impact_boom(r, 1.3), 37.1, 0.75); P(S.punch(r, 0.9), 37.1, 0.6)
# 9 solid moment → the punch → flight → wall
P(S.whoosh(r, 0.6, 300, 1200), 38.3, 0.4); P(S.shimmer(r, 1.0), 39.8, 0.35); P(S.charge_whine(r, 0.5), 40.4, 0.4)
P(S.punch(r, 1.3), 41.0, 1.0); P(S.impact_boom(r, 1.6), 41.0, 0.9); P(magma_roar(r, 0.8, 0.8), 41.0, 0.5)
P(S.wind_rush(r, 1.3), 41.2, 0.5); P(S.slam(r), 42.3, 1.0); P(S.impact_boom(r, 1.2), 42.3, 0.6); P(rubble(r, 1.6), 42.4, 0.7)
# 10 mask shatters, slow stand
P(S.glass_crack(r), 44.35, 0.8); P(rubble(r, 0.6), 44.6, 0.25); P(S.drone(r, 2.0, 41.2), 45.4, 0.35)
# 11 Kamui flare → impact frames → Six Paths
P(S.shing(r), 46.2, 0.5); P(swirl(r, 0.6, True), 46.6, 0.6)
for k in range(7): P(S.taiko(r, 60 + 12 * (k % 3), 0.9), 48.2 + k * 0.17, 0.7); P(S.zap(r, 0.12), 48.2 + k * 0.17, 0.25)
P(S.impact_boom(r, 1.8), 49.4, 0.9); P(S.shimmer(r, 1.6), 49.45, 0.45); P(S.drone(r, 2.5, 36.7), 49.4, 0.45)
# 12 Kamui drag
P(S.shing(r), 51.1, 0.45); P(swirl(r, 2.1, True), 51.9, 0.9); P(S.reverse_swell(r, 0.6), 53.4, 0.5)
# 13 the fall + landing
P(S.wind_rush(r, 2.6), 54.0, 0.6); P(S.wind(r, 1.0, 0.8), 55.5, 0.4); P(S.impact_boom(r, 1.3), 56.8, 0.85); P(S.thud(r, 55, 0.4), 56.8, 0.7); P(rubble(r, 0.8), 56.85, 0.4)
# 14 the sky opens: shuriken rain, then he gives up
P(swirl(r, 1.0, False), 58.0, 0.5)
for k in range(14): P(S.spin_whirr(r, 0.6), 58.3 + k * 0.15, 0.22 + 0.02 * k, (k % 5 - 2) * 0.4)
P(S.drone(r, 2.2, 32.7), 60.4, 0.4); P(S.heartbeat(r, 0.8), 60.8, 0.5); P(S.heartbeat(r, 0.6), 61.7, 0.4)
# 15 aftermath
P(stab(r), 62.5, 0.6); P(S.sizzle(r, 2.0, 0.4), 62.7, 0.25); P(S.wind(r, 3.4, 0.4), 62.6, 0.3)

# --- voice + music
v, vsr = read_wav(os.path.join(ROOT, "src", "voice48.wav")); v = np.atleast_2d(v).mean(0)
V = buf(); place(V, pan(v, 0.0), 0.0, 1.0)
m, _ = read_wav(os.path.join(ROOT, "src", "music48.wav")); m = np.atleast_2d(m)
if m.shape[0] != 2: m = np.vstack([m[0], m[0]])
M = buf(); L = min(N, m.shape[1]); M[:, :L] = m[:, :L]
tm = np.arange(N) / SR; M *= np.minimum(1, tm / 0.6) * np.clip((DUR - tm) / 3.0, 0, 1)
# duck the music under the voice (smoothed voice envelope, ~-7 dB while speaking)
env = np.sqrt(np.convolve(V[0] ** 2, np.ones(ns(0.25)) / ns(0.25), mode="same")); act = np.clip(env / (np.percentile(env[env > 0], 60) + 1e-9), 0, 1)
act = np.convolve(act, np.ones(ns(0.3)) / ns(0.3), mode="same"); duck = 1 - 0.55 * act

vl = integrated(V); ml = integrated(M); sl = integrated(SFX)
V *= dbg(-16 - vl); M *= dbg(-26 - ml) * duck; SFX *= dbg(-24 - sl)
mix = V + M + SFX
mix *= dbg(-12.5 - integrated(mix))
for _ in range(6):  # soft limiter until the true peak is under -1 dBTP
    tp = true_peak(mix)
    if tp <= -1.0: break
    c = dbg(-1.2); mix = np.tanh(mix / c) * c; mix *= dbg(-12.5 - integrated(mix)) if integrated(mix) < -12.4 else 1.0
os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
write_wav(os.path.join(ROOT, "out", "mix.wav"), mix)
print("LUFS %.2f  TP %.2f  dur %.2f" % (integrated(mix), true_peak(mix), mix.shape[1] / SR))
