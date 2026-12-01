# Builds the full soundtrack: voice + Gear 5 laugh + every SFX (timed to SHOTS.md / words_locked.json) + score,
# with the music ducked under the voice. Writes stems and mix.wav (48 kHz stereo, -14 LUFS, true peak <= -1 dBTP).
# Run from this folder:  python build.py
import json, sys, os
import numpy as np
from engine.dsp import SR, ns, rng, place, pan, widen, lp, hp, read_wav, write_wav, integrated, true_peak, dbg, make_ir, convolve_st
import sfxlib as S
import score

ROOT = os.path.dirname(os.path.abspath(__file__))
CUES = json.load(open(os.path.join(ROOT, "cues_locked.json")))
DUR = CUES["video_end"]
N = ns(DUR)

def buf(): return np.zeros((2, N + ns(3.0)))

import subprocess
from engine.dsp import fades as _fades
_cache = {}
def real(name, a, b, rms_db=-20.0, fin=0.02, fout=0.15, low=None):
    """a trimmed, loudness-matched clip from sfx/real/<name>.mp3 (falls back to silence if the file is missing)"""
    path = os.path.join(ROOT, "sfx", "real", f"{name}.mp3")
    if not os.path.exists(path):
        print(f"NOTE: sfx/real/{name}.mp3 missing — slot left to the synth fallback"); return None
    if path not in _cache:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
        _cache[path] = np.frombuffer(raw, np.int16).astype(float) / 32768.0
    x = _cache[path][ns(a):ns(b)].copy()
    if low: x = lp(x, low, 2)
    x *= dbg(rms_db) / (np.sqrt(np.mean(x ** 2)) + 1e-12)
    return _fades(x, fin, fout)
def either(real_clip, synth):
    return real_clip if real_clip is not None else synth

def sfx_track():
    r = rng(11); B = buf()
    P = lambda x, t, g=1.0, p=0.0: place(B, pan(x, p) if np.ndim(x) == 1 else x, t, g)
    # S1 hook: impact on frame 1, Gatling punches, a whoosh per fist, sizzle on "hotter"
    P(S.impact_boom(r, 0.8), 0.0, 0.9)
    for k, tk in enumerate(np.arange(0.12, 2.85, 0.105)):
        P(S.punch(r, 0.55 + 0.1 * r.random()), tk + 0.01 * r.standard_normal(), 0.55, (-1) ** k * 0.35)
        if k % 2 == 0: P(S.whoosh(r, 0.12, 900, 3500, 0.5), tk - 0.05, 0.12, (-1) ** k * 0.4)
    P(S.sizzle(r, 0.9), 2.42, 0.5)
    # S2 stretch + whip in, S3 snap back, sparkle on the wink, whip out
    P(S.whip(r), 2.80, 0.6); P(S.boing(r, 0.7, 120, 480), 2.92, 0.7)
    P(S.thwip(r), 4.28, 0.7); P(S.sparkle(r), 5.72, 0.5, 0.4); P(S.whip(r), 5.95, 0.6)
    # S4 car pass, tyre sizzle on "hot" / "bending"
    P(either(real("car_pass", 6.05, 9.45, -20, 0.3, 0.4), S.car_by(r, 3.4)), 6.06, 0.75); P(S.car_by(r, 3.4), 6.06, 0.25); P(S.sizzle(r, 0.6), 7.34, 0.35, 0.2); P(S.sizzle(r, 0.6), 8.58, 0.35, 0.2)
    # S5 rubber band creak, warm fwoom on "heat"
    P(S.stretch_creak(r, 2.3, 20, 90), 9.5, 0.45); P(S.warm_fwoom(r), 11.74, 0.6)
    # S6 single punch, bag creak, seagull
    P(S.punch(r, 0.8), 12.58, 0.7); P(S.bag_creak(r), 12.65, 0.6, 0.3); P(either(real("seagulls", 4.35, 5.45, -22, 0.05, 0.25), S.seagull(r)), 12.95, 0.55, 0.6)
    # S7 crash-zoom whoosh, machine-gun Gatling, counter stamps, impact on "hundreds"
    P(S.whoosh(r, 0.35, 400, 4000, 0.8), 13.30, 0.6)
    for k, tk in enumerate(np.arange(13.62, 16.55, 0.07)):
        P(S.punch(r, 0.5 + 0.15 * r.random()), tk + 0.008 * r.standard_normal(), 0.45, (-1) ** k * 0.4)
    for tk in (13.60, 14.92, 15.60): P(S.stamp(r), tk, 0.8)
    P(S.reverse_swell(r, 0.35), 14.57, 0.5); P(S.impact_boom(r, 0.7), 14.92, 0.8)
    # S8 panel slam-in, tyre whirr + odometer + fists, final slam on "one fight"
    P(S.slam(r), 16.58, 0.6); P(S.odometer(r, 2.5), 16.6, 0.5, -0.2)
    P(S.whoosh(r, 2.5, 200, 600, 0.5), 16.6, 0.25, 0.3)
    for k, tk in enumerate(np.arange(16.6, 19.05, 0.09)): P(S.punch(r, 0.4), tk, 0.25, 0.3 * (-1) ** k)
    P(S.reverse_swell(r, 0.4), 18.70, 0.5); P(S.slam(r), 19.10, 0.9)
    # S9 steam
    P(S.kettle_hiss(r, 1.8), 19.62, 0.55); P(S.sizzle(r, 1.6), 19.66, 0.4)
    # S10 fast pull-back
    P(S.whoosh(r, 0.4, 2500, 300, 0.3), 21.40, 0.5)
    # S11 creak building -> SNAP on "length"
    P(S.stretch_creak(r, 2.35, 25, 160), 22.80, 0.6); P(S.reverse_swell(r, 0.3), 24.84, 0.4)
    P(S.rubber_snap(r), 25.14, 0.9); P(S.impact_boom(r, 0.5), 25.14, 0.5)
    P(S.whoosh(r, 0.3, 800, 4000), 25.20, 0.4, -0.5); P(S.whoosh(r, 0.3, 800, 4000), 25.22, 0.4, 0.5)
    # S12 tape measure
    P(S.tape_zip(r, 0.75), 25.40, 0.6, 0.3)
    # S13 long stretch rising
    P(S.boing(r, 2.1, 90, 700, 0.1), 27.34, 0.55); P(S.whoosh(r, 2.0, 300, 1500, 0.6), 27.40, 0.4)
    # S14 tight creak, silence, SNAP, dizzy spin
    P(S.stretch_creak(r, 0.95, 120, 260, (900, 1800, 3100)), 29.55, 0.55)
    P(S.whoosh(r, 0.18, 1500, 6000), 30.12, 0.4)  # crash zoom on the eyes
    P(S.rubber_snap(r), 31.16, 1.0); P(S.impact_boom(r, 0.6), 31.16, 0.6); P(S.spin_whirr(r, 0.5), 31.22, 0.6)
    # S15 distant thunder as the storm creeps in, wind starts
    P(either(real("storm", 0.0, 3.2, -24, 0.4, 0.8, low=900), S.thunder(r, 3.0, 0.0)), 34.40, 0.7); P(either(real("wind", 0.0, 6.0, -26, 0.8, 0.6), S.wind(r, 6.0, 1.0, 600)), 33.5, 0.6)
    # S16 electric hum rising + dial ticks as the needle climbs
    P(S.elec_hum(r, 3.0, 1.0), 35.30, 0.35); P(S.dial_ticks(r, np.arange(0, 2.0, 0.18), 2.0), 35.40, 1.0, 0.3)
    # storm bed from the sky dive through Enel (rain + wind), cut by the white-out
    P(either(real("storm", 4.0, 11.4, -30, 1.0, 0.05), np.zeros(1)), 40.6, 0.8)
    P(either(real("seagulls", 1.0, 3.0, -34, 0.3, 0.6), np.zeros(1)), 0.4, 0.6, -0.5)
    # S17 crackle building, glass crack + ping on "million", impact
    P(S.crackle(r, 1.9, 60), 38.30, 0.5); P(S.reverse_swell(r, 0.4), 39.86, 0.5)
    P(either(real("glass", 15.98, 17.40, -16, 0.002, 0.3), S.glass_crack(r)), 40.24, 0.9); P(S.ping(r, 2900), 40.30, 0.6, 0.6); P(S.impact_boom(r, 0.8), 40.26, 0.7)
    # S18 dive: wind rush + crackle trail
    P(S.wind_rush(r, 2.8), 40.90, 0.7); P(S.crackle(r, 2.7, 25, False), 40.95, 0.25)
    # S19 sizzling rubber + gulp
    P(S.sizzle(r, 2.1), 43.72, 0.45); P(S.zap(r, 0.4), 43.72, 0.5); P(S.gulp(r), 44.9, 0.7, 0.5)
    # S20 Enel: glint
    P(S.shing(r), 46.48, 0.6, 0.2)
    # S21 charge whine, BZZT crackle, white-out zap
    P(S.charge_whine(r, 0.4), 47.62, 0.6); P(S.crackle(r, 0.4, 200), 47.65, 0.5); P(S.zap(r, 0.6), 48.0, 0.8)
    # S22 THE thunderclap + 3 impact frames, smoke sizzle, hat flutter
    P(S.reverse_swell(r, 0.25), 48.99, 0.6); P(widen(S.thunder(r, 4.0, 1.0), r), 49.24, 1.1); P(either(real("storm", 0.0, 4.0, -16, 0.005, 1.2), None if False else np.zeros(1)), 49.24, 0.9)
    P(S.impact_boom(r, 1.2), 49.24, 0.9)
    P(S.sizzle(r, 1.5), 49.5, 0.35); P(S.whoosh(r, 1.2, 400, 900, 0.3), 49.4, 0.2, -0.4)
    # S23 KO: ringing + wind
    P(S.tinnitus(r, 1.6), 50.75, 0.8); P(either(real("wind", 3.0, 5.6, -28, 0.4, 0.5), S.wind(r, 2.5, 1.0, 500, 0.2)), 50.8, 0.5)
    # S24 "Unless…": heartbeat on the hat twitch, light-leak shimmer
    P(S.heartbeat(r, 0.9), 52.00, 1.0); P(S.shimmer(r, 1.2), 52.2, 0.35, 0.2)
    # S25 teaser: second heartbeat, riser into the cut
    P(S.heartbeat(r, 1.1), 52.62, 1.0); P(S.riser(r, 2.4), 52.80, 0.45)
    # ---- bright cartoon layer: swish on every shot change, pop on pop-in moments, dings on reveals ----
    shots = [2.92, 4.26, 6.06, 9.46, 12.08, 13.58, 16.58, 19.64, 21.42, 22.74, 25.36, 27.32, 29.54, 31.62, 34.78, 38.30, 40.90, 43.70, 45.86, 47.64]
    for k, ts in enumerate(shots): P(S.swish(r, 0.22, k % 2 == 0), ts - 0.12, 0.45, 0.4 * (-1) ** k)
    for tp in [5.72, 13.36, 25.86, 26.40, 33.80, 35.60, 36.90, 37.18, 46.52]: P(S.pop(r, 700 + 500 * r.random(), 0.7), tp, 0.5, 0.3 * r.standard_normal())
    for tp in [0.05, 12.62, 22.06, 34.42, 40.30]: P(S.ding(r, 1568 + 500 * r.random()), tp, 0.25, 0.3)
    for tp in np.arange(27.45, 29.3, 0.37): P(S.pop(r, 500 + 700 * (tp - 27.4) / 2, 0.5), tp, 0.35)   # metre marks popping on the ruler
    return hp(B, 70, 2)

def duck_env(voice, depth_db=-9.0, att=0.03, rel=0.35):
    """music gain: lowered while the narrator speaks (smooth attack/release)"""
    x = np.abs(voice); hop = ns(0.01)
    lev = np.array([x[i:i + hop].mean() for i in range(0, len(x), hop)])
    on = (lev > 0.02 * lev.max()).astype(float)
    g = np.ones_like(on); a, rl = np.exp(-0.01 / att), np.exp(-0.01 / rel); s = 0.0
    for i, v in enumerate(on):
        s = a * s + (1 - a) * v if v > s else rl * s + (1 - rl) * v
        g[i] = 1 - s * (1 - dbg(depth_db))
    return np.interp(np.arange(len(voice)), np.arange(len(g)) * hop, g)

def main():
    v, sr = read_wav(os.path.join(ROOT, "..", "voice", "voice_locked.wav")); assert sr == SR
    v = np.atleast_2d(v)[0] if np.ndim(v) > 1 else v
    voice = buf(); place(voice, v, 0.0)
    laugh = buf(); L = CUES["laugh"]
    lp_ = os.path.join(ROOT, "sfx", "gear5_laugh2_faded.wav")
    if os.path.exists(lp_):
        l, _ = read_wav(lp_); l = np.atleast_2d(l)[0] if np.ndim(l) > 1 else l; place(laugh, l, L["start"])
    else:
        print("NOTE: laugh file missing (kept out of the repo) — mixing without it")
    sfx = sfx_track()
    ost_path = os.path.join(ROOT, "sfx", "real", "ost_fierce_attack.wav")
    use_ost = os.path.exists(ost_path)
    m0 = score.build(ending_only=use_ost); mus = np.zeros_like(voice); k = min(m0.shape[1], mus.shape[1]); mus[:, :k] = m0[:, :k]
    if use_ost:
        o, osr = read_wav(ost_path); assert osr == SR
        o = np.atleast_2d(o); o = o if o.shape[0] == 2 else np.vstack([o, o])
        start, end = 0.55, 48.0                                    # skip the silent lead-in; hard stop on the white-out
        seg = o[:, ns(start): ns(start) + ns(end)]
        env = np.ones(seg.shape[1])
        def dip(t0, t1, db, ramp=0.06):
            a0, a1, r0 = ns(t0), ns(t1), ns(ramp)
            g2 = 10 ** (db / 20)
            env[a0:a1] = np.minimum(env[a0:a1], g2)
            env[max(0, a0 - r0):a0] = np.minimum(env[max(0, a0 - r0):a0], np.linspace(1, g2, a0 - max(0, a0 - r0)))
            env[a1:a1 + r0] = np.minimum(env[a1:a1 + r0], np.linspace(g2, 1, len(env[a1:a1 + r0])))
        dip(12.95, 13.60, -14)        # comedy stop on "Fine."
        dip(21.42, 22.70, -12)        # "And there's a limit."
        dip(30.45, 31.16, -30)        # held breath before SNAP
        env[:ns(0.25)] *= np.linspace(0, 1, ns(0.25))
        env[-ns(0.04):] *= np.linspace(1, 0, ns(0.04))
        seg = seg * env[None, :]
        ost = np.zeros_like(voice); ost[:, :seg.shape[1]] = seg[:, : ost.shape[1]]
        ost *= dbg(-14.0 - integrated(ost[:, :ns(47)]))           # level-match, then the stem gain below sets the balance
        mus = mus * dbg(-3) + ost * dbg(8)
        print("music: One Piece OST (kept out of the public repo) + original Gear 5 drum ending")
    # room/air: light reverb on music + sfx so they sit in one space
    ir = make_ir(1.1, 3, hf=1.4)
    for x, wet in ((sfx, 0.14), (mus, 0.18)):
        x += wet * convolve_st(x, ir)[:, : x.shape[1]]
    from engine.dsp import peq, shelf
    mus = shelf(peq(mus, 260, -4.5, 0.8), 3500, 2.5, 'high')
    g = duck_env(voice[0])
    mus *= g[None, :]
    stems = {"voice": voice * dbg(6), "laugh": laugh * dbg(8.5), "sfx": sfx * dbg(-9), "music": mus * dbg(-8)}
    mix = sum(stems.values())[:, :N]
    # final: gentle glue limiter -> -14 LUFS, true peak <= -1 dBTP
    lu = integrated(mix); mix *= dbg(-12.5 - lu)
    for _ in range(4):
        tp = true_peak(mix)
        if tp <= -1.0: break
        mix = np.tanh(mix / dbg(-1.2)) * dbg(-1.2)
        mix *= dbg(-12.5 - integrated(mix))
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    for k, s in stems.items(): write_wav(os.path.join(ROOT, "out", f"stem_{k}.wav"), s[:, :N])
    write_wav(os.path.join(ROOT, "out", "mix.wav"), mix)
    print("mix: %.2f s | %.1f LUFS | true peak %.1f dBTP" % (mix.shape[1] / SR, integrated(mix), true_peak(mix)))
    for k, s in stems.items(): print("  %-6s %.1f LUFS" % (k, integrated(s[:, :N]) if np.any(s) else -99))
    # voice vs background while the narrator is speaking (words_locked.json)
    W = json.load(open(os.path.join(ROOT, "..", "voice", "words_locked.json")))
    idx = np.concatenate([np.arange(ns(w["s"]), ns(w["e"])) for w in W])
    bg = (stems["music"] + stems["sfx"])[:, idx]; vo = stems["voice"][:, idx]
    print("  during speech: voice %.1f LUFS vs music+sfx %.1f LUFS" % (integrated(vo), integrated(bg)))
    gaps = np.setdiff1d(np.arange(N), idx)
    print("  between words: music+sfx %.1f LUFS" % integrated((stems["music"] + stems["sfx"])[:, gaps]))

if __name__ == "__main__":
    main()
