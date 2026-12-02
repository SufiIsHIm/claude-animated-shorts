# Video 3 soundtrack: voice + original score (own composition) + SFX. Run: python build.py
import json, os
import numpy as np
from engine.dsp import SR, ns, tt, rng, place, pan, lp, hp, bp, read_wav, write_wav, integrated, true_peak, dbg, fades, modal
from engine import instruments as I
import sfxlib as S

ROOT = os.path.dirname(os.path.abspath(__file__))
CUES = json.load(open(os.path.join(ROOT, "..", "cues_locked.json")))
DUR = CUES["video_end"]; N = ns(DUR)
FREEZE = CUES["freeze"]
buf = lambda: np.zeros((2, N + ns(4)))
m = I.m2f

def real(name, a, b, rms_db=-20, fin=0.05, fout=0.2, rate=1.0):
    p = os.path.join(ROOT, "sfx", "real", name + ".wav")
    if not os.path.exists(p): return None
    x, _ = read_wav(p); x = np.atleast_2d(x).mean(0)[ns(a):ns(b)]
    if rate != 1.0: idx = np.arange(0, len(x) - 1, rate); x = np.interp(idx, np.arange(len(x)), x)
    x = x * dbg(rms_db) / (np.sqrt(np.mean(x ** 2)) + 1e-12)
    return fades(x, fin, fout)

def footstep(r, size=1.0):  # giant footfall: sub thud + dirt
    t = tt(0.9); y = np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.25)
    return (np.tanh(1.6 * y) + 0.35 * lp(r.standard_normal(len(t)), 800) * np.exp(-t / 0.08)) * size

def strings_trem(freqs, dur, vel, r):
    t = tt(dur); y = np.zeros(len(t))
    for f in freqs: y += sum(np.sin(2 * np.pi * f * k * t + r.uniform(0, 6)) / k ** 1.4 for k in range(1, 8))
    y *= (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7.5 * t))) * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.3)
    return lp(y, 3500) * vel / len(freqs)

def score():
    r = rng(31); M = buf()
    P = lambda x, t, g=1.0, p=0.0: x is not None and place(M, pan(x, p) if np.ndim(x) == 1 else x, t, g)
    # 0–3.6 hook: riser into a hit
    P(S.riser(r, 1.2), 0.0, 0.5); P(S.taiko(r, 60, 1.0), 0.02, 0.9); P(I.timpani(m(38), 0.9, r), 0.02, 0.7)
    P(I.pad([m(50), m(57), m(62)], 3.3, 0.5, r, att=0.05), 0.0, 0.5)
    # 3.6–8.8 peaceful morning: music box + warm pad, D major
    for k, note in enumerate([74, 78, 81, 78, 76, 74, 69, 71, 74, 78, 76, 74]):
        P(I.musicbox(m(note), 0.5, r), 3.7 + k * 0.42, 0.55, 0.3 * ((-1) ** k))
    P(I.pad([m(50), m(54), m(57), m(62)], 5.0, 0.45, r, att=0.8), 3.62, 0.6)
    # 8.8–17.2 dread: low drone, timpani heartbeat, brass stab when the Colossal appears
    P(S.drone(r, 8.4, 36.7), 8.8, 0.8)
    for k in range(10): P(I.timpani(m(38), 0.5 + 0.05 * k, r, 1.4), 9.0 + k * 0.72, 0.5)
    P(strings_trem([m(62), m(65), m(69)], 3.0, 0.5, r), 11.2, 0.5)
    for f0 in (38, 45, 50): P(I.brass(m(f0), 1.6, 0.9, r, kind="tuba"), 12.3, 0.5)
    P(I.cymbal(0.8, r, 2.4), 14.32, 0.5)
    # 17.2–22.8 chase: 160 bpm low ostinato + taiko + snare
    B = 60 / 160
    for k in range(int((20.55 - 17.21) / (B / 2))):
        tk = 17.21 + k * B / 2; P(I.pluck(m([38, 38, 41, 38, 43, 41, 38, 36][k % 8]), 0.8, r, 0.3, bright=0.8), tk, 0.7, -0.2)
        if k % 2 == 0: P(S.taiko(r, 70, 0.7), tk, 0.45)
        if k % 4 == 2: P(I.snare(0.6, r), tk, 0.35, 0.2)
    for tr, vr in I.snare_roll(19.6, 20.55, 0.3, 0.9, r): P(I.snare(vr, r, 0.2), tr, 0.35)
    for f0 in (50, 57, 62, 66): P(I.brass(m(f0), 1.8, 0.8, r, kind="horn"), 20.6, 0.45)
    P(I.cymbal(0.9, r, 3.0), 20.6, 0.5)
    # 22.8–29.3 gear: heroic march Dm–Bb–F–C at 120 bpm
    B = 0.5; prog = [(38, [62, 65, 69]), (46, [62, 65, 70]), (41, [60, 65, 69]), (36, [60, 64, 67])]
    for bar in range(int((29.2 - 22.8) / (4 * B))):
        tb = 22.8 + bar * 4 * B; root, ch = prog[bar % 4]
        for f0 in ch: P(I.brass(m(f0), 1.8, 0.6, r, kind="horn"), tb, 0.28, 0.2)
        P(I.brass(m(root), 1.9, 0.8, r, kind="tuba"), tb, 0.45)
        for b in range(4): P(S.taiko(r, 75, 0.6 if b % 2 else 0.9), tb + b * B, 0.4); P(I.snare(0.4, r), tb + b * B + B / 2, 0.2, 0.3)
    # 29.3–33.7 creepy: everything drops; high tremolo + low drone
    P(strings_trem([m(81), m(82)], 4.4, 0.35, r), 29.33, 0.5, 0.2); P(S.drone(r, 4.4, 36.7), 29.33, 0.6)
    # 33.7–36.9 flight: heroic hit, cymbal on the cut
    for f0 in (50, 57, 62, 65, 69): P(I.brass(m(f0), 2.2, 0.9, r, kind="horn"), 33.78, 0.4)
    for k in range(8): P(S.taiko(r, 80, 0.8), 33.78 + k * 0.27, 0.45)
    P(I.cymbal(1.0, r, 3.0), 35.98, 0.6); P(I.timpani(m(38), 1.0, r), 35.98, 0.7)
    # 36.9–40.4 sunset calm
    P(I.pad([m(50), m(57), m(62), m(66)], 3.4, 0.5, r, att=0.6), 36.86, 0.6)
    for k, note in enumerate([74, 76, 78, 81]): P(I.glock(m(note), 0.35, r), 37.4 + k * 0.7, 0.4)
    # 40.4–44.7 rising tension
    P(S.drone(r, 4.4, 41.2), 40.35, 0.6); P(strings_trem([m(62), m(63)], 4.3, 0.4, r), 40.4, 0.5); P(S.riser(r, 4.3), 40.4, 0.4)
    # 44.7–57.6 battle: heavy taiko ostinato + brass riff, stops dead at the freeze
    B = 60 / 140
    for k in range(int((FREEZE - 46.2) / (B / 2))):
        tk = 46.2 + k * B / 2
        if k % 4 in (0, 3): P(S.taiko(r, 55, 1.0), tk, 0.55)
        if k % 2 == 1: P(S.taiko(r, 95, 0.6), tk, 0.3, 0.3 * ((-1) ** k))
        if k % 8 == 0: P(I.brass(m([38, 38, 41, 36][(k // 8) % 4]), B * 3.6, 0.9, r, kind="tuba"), tk, 0.5)
        if k % 8 == 4: [P(I.brass(m(f0 + [0, 0, 3, -2][(k // 8) % 4]), B * 1.8, 0.8, r, kind="horn"), tk, 0.25) for f0 in (62, 65, 69)]
    for t0 in (46.2, 52.93, 54.5): P(I.cymbal(1.0, r, 2.8), t0, 0.6); P(I.timpani(m(36), 1.0, r), t0, 0.7)
    # freeze sting
    P(I.glock(m(86), 0.5, r), FREEZE + 0.1, 0.4); P(I.pad([m(50), m(53), m(57)], 0.9, 0.4, r, att=0.05), FREEZE + 0.05, 0.4)
    M[:, ns(FREEZE):ns(FREEZE) + ns(0.04)] *= np.linspace(1, 0, ns(0.04))[None, :]
    tail = M[:, ns(FREEZE) + ns(0.04):].copy(); M[:, ns(FREEZE):] = 0
    # keep only the sting after the freeze
    sting = buf(); place(sting, pan(I.glock(m(86), 0.5, r), 0), FREEZE + 0.1, 0.4); place(sting, I.pad([m(50), m(53), m(57)], 0.9, 0.4, r, att=0.05), FREEZE + 0.05, 0.4)
    M += sting; del tail
    return hp(M, 35)

def sfx():
    r = rng(7); B = buf()
    P = lambda x, t, g=1.0, p=0.0: x is not None and place(B, pan(x, p) if np.ndim(x) == 1 else x, t, g)
    # hook
    P(S.impact_boom(r, 0.9), 0.0, 0.9); P(S.wind_rush(r, 2.5), 0.1, 0.4); P(footstep(r, 1.0), 0.6, 0.6)
    # morning birds-ish chirps
    for k in range(6): P(S.ping(r, 3200 + 400 * (k % 3)), 4.2 + k * 0.6, 0.12, 0.5 * ((-1) ** k))
    # lightning + Colossal
    P(S.thunder(r, 3.5, 1.0), 9.95, 1.0); P(S.zap(r, 0.4), 9.95, 0.6)
    P(S.kettle_hiss(r, 3.0), 11.6, 0.35, 0.2); P(S.drone(r, 2.5, 30.0), 11.6, 0.6)
    # gate kick
    P(S.impact_boom(r, 1.0), 14.32, 1.0); P(S.slam(r), 14.32, 0.9); P(S.thunder(r, 2.5, 0.7), 14.35, 0.6)
    for k in range(10): P(S.thud(r, 90, 0.2, 0.6), 14.5 + k * 0.17, 0.35, (k % 3 - 1) * 0.5)
    for k in range(6): P(footstep(r, 0.8), 15.4 + k * 0.55, 0.5, (k % 2 - 0.5) * 0.6)
    # chase: running feet, titan steps, Levi's ODM, the cut
    for k in range(int((20.6 - 17.3) / 0.22)): P(S.thud(r, 180, 0.06, 0.3), 17.3 + k * 0.22, 0.25)
    for k in range(5): P(footstep(r, 1.0), 17.4 + k * 0.7, 0.6)
    P(S.tape_zip(r, 0.5), 20.35, 0.5, 0.5); P(S.kettle_hiss(r, 0.6), 20.4, 0.4, 0.5); P(S.whip(r), 20.85, 0.7)
    P(S.shing(r), 20.98, 0.7); P(S.punch(r, 0.9), 21.02, 0.7); P(S.kettle_hiss(r, 1.8), 21.05, 0.55); P(footstep(r, 1.4), 21.9, 0.9); P(S.impact_boom(r, 0.7), 22.3, 0.6)
    # gear
    P(S.shing(r), 24.95, 0.8, -0.4); P(S.shing(r), 25.05, 0.7, 0.4); P(S.kettle_hiss(r, 1.0), 25.9, 0.45, -0.5); P(S.kettle_hiss(r, 1.0), 26.1, 0.45, 0.5)
    P(S.stamp(r), 27.05, 0.6); P(S.stamp(r), 28.68, 0.7)
    # smiling titan: low creak + giggle-less dread hit
    P(S.reverse_swell(r, 0.6), 31.3, 0.5); P(S.impact_boom(r, 0.5), 31.9, 0.5)
    # flight
    P(S.tape_zip(r, 0.5), 33.9, 0.6, 0.5); P(S.tape_zip(r, 0.5), 34.0, 0.6, -0.3); P(S.kettle_hiss(r, 1.2), 34.4, 0.5); P(S.wind_rush(r, 2.0), 34.3, 0.5)
    P(S.whip(r), 35.85, 0.8); P(S.shing(r), 35.98, 0.8); P(S.punch(r, 1.0), 36.0, 0.7); P(S.kettle_hiss(r, 1.6), 36.05, 0.5); P(footstep(r, 1.3), 36.6, 0.9)
    # airship + parachute
    P(S.drone(r, 4.0, 70.0), 40.4, 0.35, -0.3); P(S.whoosh(r, 0.6, 300, 2000, 0.5), 42.7, 0.5); P(S.whoosh(r, 0.4, 2500, 600, 0.6), 43.6, 0.6)
    # lightning + Armored landing
    P(S.thunder(r, 3.5, 1.0), 44.8, 1.0); P(S.zap(r, 0.5), 44.8, 0.7); P(S.impact_boom(r, 1.0), 46.2, 1.0); P(S.slam(r), 46.22, 0.8); P(S.kettle_hiss(r, 1.8), 46.4, 0.5)
    roar = real("trex", 3.2, 4.9, -14, 0.01, 0.3, rate=0.8)
    # Attack Titan steps + roar
    for k in range(5): P(footstep(r, 1.1), 48.0 + k * 0.62, 0.7, -0.2 + 0.1 * k)
    P(roar, 50.2, 1.0)
    # fight
    for k in range(4): P(footstep(r, 1.2), 51.4 + k * 0.33, 0.7)
    P(S.whoosh(r, 0.3, 400, 3000, 0.7), 52.7, 0.7); P(S.impact_boom(r, 1.0), 52.93, 1.2); P(S.glass_crack(r), 52.95, 0.7); P(S.punch(r, 1.0), 52.93, 1.0)
    P(roar, 53.3, 0.7); P(S.whoosh(r, 0.4, 300, 2500, 0.6), 54.2, 0.6); P(S.impact_boom(r, 1.0), 54.5, 1.1); P(S.slam(r), 54.52, 0.8); P(S.glass_crack(r), 54.55, 0.5)
    P(roar, 55.9, 0.9); P(S.whoosh(r, 0.6, 200, 3000, 0.8), 56.6, 0.7); P(S.riser(r, 1.0), 56.6, 0.4)
    B[:, ns(FREEZE):] *= 0
    P(S.stamp(r), FREEZE + 0.05, 0.6)
    return B

def main():
    v, sr = read_wav(os.path.join(ROOT, "..", "voice", "voice_locked.wav")); assert sr == SR
    v = np.atleast_2d(v)[0]; voice = buf(); place(voice, v, 0.0)
    mus = score(); fx = sfx()
    # duck music under the voice
    vv = np.abs(voice[0]); hop = ns(0.01); lev = np.array([vv[i:i + hop].mean() for i in range(0, len(vv), hop)])
    on = (lev > 0.02 * lev.max()).astype(float); g = np.ones_like(on); s = 0.0
    for i, o in enumerate(on): s = 0.7 * s + 0.3 * o if o > s else 0.97 * s + 0.03 * o; g[i] = 1 - s * (1 - dbg(-5))
    mus = mus * np.interp(np.arange(mus.shape[1]), np.arange(len(g)) * hop, g)[None, :]
    mus *= dbg(-17.5 - integrated(mus[:, :ns(FREEZE)])); fx *= dbg(-19 - integrated(fx[:, :ns(FREEZE)]))
    stems = {"voice": voice * dbg(5), "sfx": fx, "music": mus}
    mix = sum(stems.values())[:, :N]
    mix *= dbg(-12.5 - integrated(mix))
    for _ in range(6):
        if true_peak(mix) <= -1.0: break
        mix = np.tanh(mix / dbg(-1.2)) * dbg(-1.2); mix *= dbg(-12.5 - integrated(mix))
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    write_wav(os.path.join(ROOT, "out", "mix.wav"), mix)
    print("mix %.2fs | %.1f LUFS | TP %.1f dBTP" % (mix.shape[1] / SR, integrated(mix), true_peak(mix)))
    W = json.load(open(os.path.join(ROOT, "..", "voice", "words_locked.json")))
    idx = np.concatenate([np.arange(ns(w["s"]), ns(w["e"])) for w in W])
    print("during speech: voice %.1f vs bed %.1f LUFS" % (integrated(stems["voice"][:, idx]), integrated((stems["music"] + stems["sfx"])[:, idx])))

if __name__ == "__main__":
    main()
