# Original score for the Rubber Luffy short (own composition; no melodies or samples from any anime soundtrack).
# Anime-adventure feel: taiko + plucked bass + bright glock motif, battle brass for the Gatling, pizzicato tension,
# Enel drone with accelerating taiko, then silence -> heartbeat -> festival-drum build under the Gear 5 laugh.
import numpy as np
from engine.dsp import SR, ns, rng, lp, hp, place, pan, widen
from engine import instruments as I
import sfxlib as S

DUR = 55.30
BEAT = 0.4                    # 150 bpm
m = I.m2f

def stem():
    return np.zeros((2, ns(DUR) + ns(2.0)))

def build():
    r = rng(7)
    mus = stem()
    P = lambda x, t, g=1.0, p=0.0: place(mus, pan(x, p) if np.ndim(x) == 1 else x, t, g)

    # ---------- A: adventure, 0.00–12.08 (D major: D A Bm G) ----------
    prog_A = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]
    motif = [(0, 74), (0.5, 76), (1, 78), (1.5, 81), (2.5, 78), (3, 76)]       # beats within a bar
    t0, bar = 0.0, 4 * BEAT
    for b in range(8):
        tb = t0 + b * bar
        if tb >= 12.0: break
        root, chord = prog_A[b % 4]
        P(I.pad([m(n) for n in chord], bar, 0.10, r), tb, 1.0)
        for k in range(8):                                                     # pluck bass 8ths
            tk = tb + k * BEAT / 2
            if tk < 12.0: P(I.pluck(m(root - 12 + (7 if k % 4 == 3 else 0)), 0.55, r, 0.5), tk, 0.9, -0.1)
        for k in (0, 2):                                                       # taiko on 1 & 3
            if tb + k * BEAT < 12.0: P(S.taiko(r, 70, 0.6), tb + k * BEAT, 0.8)
        for k in (1, 3):
            if tb + k * BEAT < 12.0: P(I.snare(0.35, r, 0.25), tb + k * BEAT, 0.5, 0.15)
        if b % 2 == 0:
            for off, n in motif:
                if tb + off * BEAT < 12.0: P(I.glock(m(n), 0.5, r, 1.2), tb + off * BEAT, 0.55, 0.3)

    # ---------- B: comedy stop, "Fine." ----------
    P(I.brass(m(38), 0.5, 0.6, r, "tuba", fall=-3), 13.34, 0.8)

    # ---------- C: battle, 13.58–21.42 (Bm G D A), power stabs + 16th hats ----------
    prog_C = [(47, [59, 62, 66]), (43, [55, 59, 62]), (50, [57, 62, 66]), (45, [57, 61, 64])]
    P(I.cymbal(0.8, r, 2.0), 13.58, 0.6)
    tb = 13.58
    for b in range(5):
        root, chord = prog_C[b % 4]
        for k in range(16):
            tk = tb + k * BEAT / 4
            if tk >= 21.3: break
            hat = hp(r.standard_normal(ns(0.04)), 7000) * np.exp(-np.arange(ns(0.04)) / ns(0.01))
            P(hat, tk, 0.10 + (0.05 if k % 2 == 0 else 0), 0.25)
            if k % 2 == 0: P(I.pluck(m(root - 12), 0.65, r, 0.35), tk, 0.9)
            if k in (0, 6, 10): P(S.taiko(r, 75, 0.75), tk, 0.9)
            if k in (4, 12): P(I.snare(0.6, r, 0.3), tk, 0.6)
        for k, d in [(0, 0.35), (3, 0.25), (6, 0.5)]:
            tk = tb + k * BEAT / 2
            if tk < 21.3:
                for n in chord: P(I.brass(m(n), d, 0.75, r, "stab"), tk, 0.18, (n - 60) / 20)
        tb += 4 * BEAT
    P(I.cymbal(1.0, r, 2.4), 19.10, 0.7)

    # ---------- D: sudden quiet, 21.42–22.74 ----------
    P(I.brass(m(38), 1.2, 0.5, r, "soft"), 21.45, 0.7)

    # ---------- E: tension, 22.74–30.50 (D minor pizzicato ostinato + rising timpani) ----------
    osti = [62, 65, 69, 65]
    for k in range(int((30.5 - 22.74) / (BEAT / 2))):
        tk = 22.74 + k * BEAT / 2
        P(I.pluck(m(osti[k % 4]), 0.45 + 0.25 * (tk - 22.74) / 7.8, r, 0.3), tk, 0.6, 0.2)
    P(I.pad([m(50), m(53), m(57)], 7.6, 0.10, r, att=2.0), 22.74, 1.0)
    for k in range(24):                                                        # timpani roll crescendo into the trembling arm
        tk = 28.5 + k * 0.08
        if tk < 30.45: P(I.timpani(m(38), 0.2 + 0.6 * k / 24, r, 0.6), tk, 0.5)
    # silence 30.50–31.16 (the held breath before "snap")
    # ---------- F: cartoon slide-whistle fall after the snap ----------
    tw = np.arange(ns(0.55)) / SR
    slide = np.sin(2 * np.pi * np.cumsum(1500 * (0.2 ** (tw / 0.55))) / SR) * np.sin(np.pi * tw / 0.55) * 0.35
    P(slide, 31.25, 0.8, 0.2)

    # ---------- G: light & happy, 31.62–34.78 (doctor relieved), fades as the storm creeps in ----------
    happy = [(0, 74), (0.5, 78), (1, 81), (2, 78), (2.5, 76), (3, 74), (4, 76), (4.5, 78), (5, 74)]
    for off, n in happy:
        tk = 31.7 + off * BEAT
        if tk < 34.3: P(I.glock(m(n), 0.45, r, 1.0), tk, 0.5 * max(0.2, 1 - (tk - 31.7) / 3.5), -0.2)
    for k in range(6):
        P(I.pluck(m([50, 57, 54, 57][k % 4] - 12), 0.4, r, 0.4), 31.7 + k * BEAT, 0.6)

    # ---------- H: science tension, 34.78–45.86 (Dm Bb Gm A) ----------
    prog_H = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
    for b in range(7):
        tb = 34.78 + b * 4 * BEAT
        if tb >= 45.8: break
        ch = prog_H[b % 4]
        P(I.pad([m(n) for n in ch], min(4 * BEAT, 45.86 - tb), 0.12, r, att=0.3), tb, 1.0)
        for k in range(8):
            tk = tb + k * BEAT / 2
            if tk < 45.8 and not (40.26 < tk < 40.9):
                build = 1 + (1.0 if 38.3 <= tk < 40.26 else 0)
                P(I.pluck(m(ch[0] - 12), 0.45 * build, r, 0.3), tk, 0.7)
                hat = hp(r.standard_normal(ns(0.03)), 8000) * np.exp(-np.arange(ns(0.03)) / ns(0.008))
                P(hat, tk + BEAT / 4, 0.06 * build, -0.3)
    for k in range(20):                                                        # snare crescendo into the needle snapping
        tk = 38.3 + k * (40.26 - 38.3) / 20
        P(I.snare(0.2 + 0.7 * k / 20, r, 0.2), tk, 0.35)
    P(I.cymbal(1.0, r, 2.2), 40.26, 0.55)
    P(S.taiko(r, 55, 1.0), 40.26, 1.0)
    P(S.taiko(r, 50, 0.8), 43.70, 0.9)

    # ---------- I: Enel, 45.86–48.00 (D phrygian drone + choir-ish pad + accelerating drum lights) ----------
    P(widen(S.drone(r, 2.3, m(26)), r), 45.86, 0.9)
    P(I.pad([m(50), m(51), m(57)], 2.1, 0.14, r, att=0.4, warm=600), 45.86, 1.0)
    for k in range(6):                                                         # one drum per lit drum (47.64 + 0.06k)
        P(S.taiko(r, 90 + 6 * k, 0.6 + 0.08 * k), 47.64 + 0.06 * k, 0.9, -0.6 + 0.24 * k)
    # music cuts at 48.00 (white-out) — nothing until the heartbeat

    # ---------- K: Gear 5 build under the laugh (heartbeat -> festival drums), cut at 55.28 ----------
    groove = [53.20, 53.55, 53.90, 54.08, 54.25, 54.43, 54.60, 54.72, 54.84, 54.96, 55.06]
    for k, tk in enumerate(groove):
        P(S.taiko(r, 85 + (12 if k % 2 else 0), 0.45 + 0.05 * k), tk, 0.7, -0.3 if k % 2 else 0.3)
        P(I.snare(0.25 + 0.04 * k, r, 0.15), tk + 0.08, 0.25)
    P(S.taiko(r, 60, 1.0), 55.16, 1.1)
    P(I.cymbal(1.0, r, 1.0), 55.16, 0.6)
    P(I.pad([m(62), m(66), m(69), m(74)], 2.4, 0.10, r, att=1.6, warm=2500), 52.8, 1.0)
    return mus
