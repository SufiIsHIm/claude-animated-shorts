# Original score v2 (own composition): bright, bouncy adventure in the style of polished explainer-animation shorts.
# Light & mid-range: pizzicato, marimba, glockenspiel, claps, shaker, woodblock, light toms, bright brass stabs.
# No sub-bass booms (music stem is high-passed at 110 Hz). Tension only around Enel.
import numpy as np
from engine.dsp import SR, ns, tt, rng, lp, hp, bp, place, pan, widen, modal, fades, colored
from engine import instruments as I
import sfxlib as S

DUR = 55.30
m = I.m2f

def marimba(f, vel=0.7, r=None, dur=0.9):
    r = r or rng(0)
    y = modal(dur, [(f, 1.0, 0.32), (f * 3.93, 0.32, 0.08), (f * 9.2, 0.08, 0.025)], r)
    y += lp(r.standard_normal(len(y)), 3000) * np.exp(-tt(dur) / 0.003) * 0.25
    return fades(y * vel, 0.0005, 0.05)

def clap(r, vel=0.6):
    t = tt(0.25); x = np.zeros(len(t))
    for k, d in enumerate([0, 0.009, 0.018]): i = ns(d); x[i:] += np.exp(-np.arange(len(t) - i) / SR / (0.006 if k < 2 else 0.06))
    return bp(r.standard_normal(len(t)) * x, 900, 5000) * vel

def shaker(r, vel=0.25):
    t = tt(0.09); return hp(r.standard_normal(len(t)), 5000) * np.sin(np.pi * t / 0.09) ** 2 * vel

def woodblock(r, f=1250, vel=0.5):
    return modal(0.12, [(f, 1, 0.025), (f * 2.3, 0.4, 0.012)], r) * vel

def kick(r, vel=0.6):  # light, punchy (no sub tail)
    t = tt(0.18); y = np.sin(2 * np.pi * np.cumsum(95 + 140 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.06)
    return hp(y + 0.3 * hp(r.standard_normal(len(t)), 2000) * np.exp(-t / 0.004), 70) * vel

def tom(r, f=150, vel=0.6):
    return modal(0.35, [(f, 1, 0.12), (f * 1.5, 0.4, 0.07)], r, glide=0.15, glide_tau=0.03) * vel

def build(ending_only=False):
    r = rng(21)
    mus = np.zeros((2, ns(DUR) + ns(2.0)))
    P = lambda x, t, g=1.0, p=0.0: place(mus, pan(x, p) if np.ndim(x) == 1 else x, t, g)
    if ending_only: return hp(_ending(r, mus, P), 110, 2)

    # ---------- A: adventure 0.00–12.08 (D major, 132 bpm, bouncy) ----------
    B = 60 / 132
    prog = [(50, [62, 66, 69]), (55, [62, 67, 71]), (57, [61, 64, 69]), (50, [62, 66, 69])]
    mel = [(0, 74), (0.5, 76), (1, 78), (1.5, 76), (2, 74), (3, 81), (3.5, 78),
           (4, 79), (4.5, 78), (5, 76), (5.5, 74), (6, 76), (7, 69)]
    for b in range(int(12.0 / (4 * B)) + 1):
        tb = b * 4 * B
        root, ch = prog[b % 4]
        for k in range(8):
            tk = tb + k * B / 2
            if tk >= 12.0: break
            P(I.pluck(m(root + (12 if k % 2 else 0)), 0.5, r, 0.35, bright=0.7), tk, 0.7, -0.25)          # bouncy pizz bass
            if k % 2 == 1: P(marimba(m(ch[(k // 2) % 3]), 0.45, r), tk, 0.55, 0.3)                          # offbeat marimba chords
            P(shaker(r, 0.18 + 0.08 * (k % 2)), tk, 1, 0.4)
        for k in (0, 2):
            if tb + k * B < 12: P(kick(r, 0.5), tb + k * B, 1)
        for k in (1, 3):
            if tb + k * B < 12: P(clap(r, 0.45), tb + k * B, 1, 0.1)
        if b % 2 == 0:
            for off, n in mel:
                tk = tb + off * B
                if tk < 12: P(I.glock(m(n), 0.5, r, 0.9), tk, 0.45, 0.2); P(marimba(m(n - 12), 0.4, r), tk, 0.35, -0.1)

    # ---------- B: comedy stop on "Fine." ----------
    P(marimba(m(62), 0.6, r), 13.30, 0.7); P(marimba(m(61), 0.6, r), 13.44, 0.7)
    P(I.brass(m(50), 0.45, 0.55, r, "soft", fall=-2), 13.58, 0.5)

    # ---------- C: battle 13.58–21.42 (B minor, 150 bpm, driving but bright) ----------
    B2 = 60 / 150
    progC = [(47, [59, 62, 66]), (43, [55, 59, 62]), (45, [57, 61, 64]), (42, [54, 57, 61])]
    P(I.cymbal(0.6, r, 1.6, bright=1.2), 13.58, 0.45)
    tb = 13.58
    while tb < 21.3:
        root, ch = progC[int((tb - 13.58) / (4 * B2)) % 4]
        for k in range(16):
            tk = tb + k * B2 / 4
            if tk >= 21.3: break
            P(shaker(r, 0.14 + (0.1 if k % 4 == 2 else 0)), tk, 1, 0.35)
            if k % 2 == 0: P(I.pluck(m(root + 12), 0.55, r, 0.25, bright=0.8), tk, 0.7, -0.2)
            if k in (0, 8): P(kick(r, 0.6), tk, 1)
            if k in (4, 12): P(clap(r, 0.55), tk, 1)
            if k in (6, 14): P(tom(r, 170 if k == 6 else 140, 0.45), tk, 0.8, 0.3 if k == 6 else -0.3)
            if k % 4 == 0: P(marimba(m(ch[(k // 4) % 3] + 12), 0.4, r), tk, 0.45, 0.25)
        for k, d in [(0, 0.22), (6, 0.18), (10, 0.3)]:
            tk = tb + k * B2 / 4
            if tk < 21.3:
                for n in ch: P(I.brass(m(n + 12), d, 0.7, r, "stab"), tk, 0.11, (n - 60) / 25)
        tb += 4 * B2
    P(I.cymbal(0.8, r, 1.8, bright=1.2), 19.10, 0.5)

    # ---------- D: quiet beat ----------
    P(marimba(m(62), 0.5, r, 1.4), 21.45, 0.6)

    # ---------- E: playful tension 22.74–30.50 (D minor pizz ostinato + woodblock ticks, rising) ----------
    osti = [62, 65, 69, 65, 62, 65, 70, 65]
    k = 0; tk = 22.74
    while tk < 30.45:
        g = 0.4 + 0.45 * (tk - 22.74) / 7.7
        P(I.pluck(m(osti[k % 8] + (12 if tk > 27.3 else 0)), g, r, 0.25, bright=0.7), tk, 0.6, 0.15)
        if k % 2 == 0: P(woodblock(r, 1300 if k % 4 == 0 else 1000, 0.35 + 0.2 * g), tk, 0.8, -0.3)
        k += 1; tk += 0.2 if tk < 27.3 else 0.15
    for k in range(18):  # light snare roll into the trembling arm
        P(I.snare(0.15 + 0.5 * k / 18, r, 0.15, tune=1.3), 29.45 + k * 0.055, 0.35)
    # silence 30.50–31.16, then slide-whistle fall after the snap
    tw = np.arange(ns(0.55)) / SR
    P(np.sin(2 * np.pi * np.cumsum(1500 * (0.2 ** (tw / 0.55))) / SR) * np.sin(np.pi * tw / 0.55) * 0.35, 31.25, 0.7, 0.2)

    # ---------- G: happy relief 31.62–34.40 ----------
    happy = [(0, 74), (0.5, 78), (1, 81), (2, 78), (2.5, 76), (3, 74), (4, 76), (4.5, 78), (5, 74)]
    for off, n in happy:
        tk = 31.7 + off * 0.42
        if tk < 34.2: P(marimba(m(n), 0.55, r), tk, 0.6 * max(0.3, 1 - (tk - 31.7) / 3.2), -0.2); P(I.glock(m(n + 12), 0.3, r, 0.8), tk, 0.25)
    for k in range(6): P(I.pluck(m([50, 57, 54, 57][k % 4]), 0.45, r, 0.35), 31.7 + k * 0.42, 0.6)

    # ---------- H: curious → tense 34.78–45.86 (Dm Bb Gm A, ticking clock pulse, builds to the needle snap) ----------
    progH = [[62, 65, 69], [58, 62, 65], [55, 58, 62], [57, 61, 64]]
    tb = 34.78
    while tb < 45.8:
        ch = progH[int((tb - 34.78) / 1.6) % 4]
        for k in range(8):
            tk = tb + k * 0.2
            if tk >= 45.8 or 40.26 < tk < 40.9: continue
            build = 1.6 if 38.3 <= tk < 40.26 else 1.0
            P(I.pluck(m(ch[k % 3]), 0.35 * build, r, 0.25, bright=0.6), tk, 0.6, 0.25 * (-1) ** k)
            P(woodblock(r, 1600 if k % 2 else 1200, 0.18 * build), tk, 0.7, -0.35)
        P(marimba(m(ch[0] - 12), 0.45, r, 1.2), tb, 0.6)
        tb += 1.6
    for k in range(16): P(I.snare(0.15 + 0.6 * k / 16, r, 0.15, tune=1.25), 38.3 + k * (40.2 - 38.3) / 16, 0.35)
    P(I.cymbal(0.8, r, 1.6, bright=1.2), 40.26, 0.45); P(tom(r, 110, 0.9), 40.26, 0.9)
    P(tom(r, 100, 0.8), 43.70, 0.8)

    # ---------- I: Enel 45.86–48.00 (mid-register drone + choir-ish pad + 6 rising toms) ----------
    P(I.pad([m(50), m(51), m(57), m(62)], 2.1, 0.13, r, att=0.4, warm=1400), 45.86, 1.0)
    for k in range(6): P(tom(r, 140 + 18 * k, 0.55 + 0.07 * k), 47.64 + 0.06 * k, 0.9, -0.6 + 0.24 * k)
    # cut at 48.00 (white-out)

    return hp(_ending(r, mus, P), 110, 2)

def _ending(r, mus, P):
    # ---------- K: Gear 5 festival-drum build under the laugh ----------
    groove = [53.20, 53.55, 53.90, 54.08, 54.25, 54.43, 54.60, 54.72, 54.84, 54.96, 55.06]
    for k, tk in enumerate(groove):
        P(tom(r, 190 + (40 if k % 2 else 0), 0.5 + 0.04 * k), tk, 0.9, -0.3 if k % 2 else 0.3)
        P(clap(r, 0.3 + 0.03 * k), tk + 0.08, 1)
    P(kick(r, 1.0), 55.16, 1); P(I.cymbal(1.0, r, 1.0, bright=1.3), 55.16, 0.5)
    P(I.pad([m(62), m(66), m(69), m(74)], 2.4, 0.10, r, att=1.6, warm=2500), 52.8, 1.0)
    return mus
