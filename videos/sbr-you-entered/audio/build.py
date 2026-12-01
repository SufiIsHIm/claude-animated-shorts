# Video 2 soundtrack: voice + music (best section of the uploaded track) + real SFX + synth accents. Run: python build.py
import json, os, subprocess
import numpy as np
from engine.dsp import SR, ns, rng, place, pan, widen, lp, hp, read_wav, write_wav, integrated, true_peak, dbg, fades
import sfxlib as S

ROOT = os.path.dirname(os.path.abspath(__file__))
CUES = json.load(open(os.path.join(ROOT, "..", "cues_locked.json")))
DUR = CUES["video_end"]; N = ns(DUR)
buf = lambda: np.zeros((2, N + ns(3)))
_c = {}
def real(name, a, b, rms_db=-20, fin=0.05, fout=0.2, low=None, high=None, stereo=False):
    p = os.path.join(ROOT, "sfx", "real", name + ".wav")
    if not os.path.exists(p): return None
    if p not in _c: x, _ = read_wav(p); _c[p] = np.atleast_2d(x)
    x = _c[p][:, ns(a):ns(b)].copy()
    if not stereo: x = x.mean(0)
    if low: x = lp(x, low, 2)
    if high: x = hp(x, high, 2)
    x *= dbg(rms_db) / (np.sqrt(np.mean(x ** 2)) + 1e-12)
    return fades(x, fin, fout)

def sfx():
    r = rng(5); B = buf()
    P = lambda x, t, g=1.0, p=0.0: x is not None and place(B, pan(x, p) if np.ndim(x) == 1 else x, t, g)
    # start line: crowd + horses snorting + a neigh
    P(real("extra", 1.5, 11.0, -24, 0.4, 1.0, stereo=True), 0.0, 0.8)
    P(real("horse", 0.25, 1.1, -18), 0.6, 0.6, -0.4)
    P(real("horse", 0.25, 1.1, -18), 3.1, 0.5, 0.5)
    # prize: ding + sparkle
    P(S.ding(r, 2093), 6.34, 0.5); P(S.sparkle(r), 6.4, 0.4); P(S.whoosh(r, 0.35, 2000, 500, 0.3), 6.15, 0.5)
    # crowd reveal: bigger crowd swell + stamp hits
    P(real("extra", 2.0, 9.5, -22, 0.6, 1.0, stereo=True), 10.6, 0.9); P(S.stamp(r), 9.2, 0.7); P(S.slam(r), 11.0, 0.8)
    # map: pen scratch line + stamp
    P(S.tape_zip(r, 2.4), 14.6, 0.3); P(S.stamp(r), 16.4, 0.7)
    # sprint: pistol crack (impact) + stampede gallop + whoosh
    P(S.impact_boom(r, 0.5), 19.58, 0.6); P(hp(S.thud(r, 200, 0.12, 1.0), 800), 19.58, 1.0)
    for k in range(3): P(real("horse", 1.6, 9.8, -19), 19.6 + k * 0.03, 0.6, (k - 1) * 0.5)
    P(S.whoosh(r, 0.5, 300, 2500), 19.6, 0.5)
    # desert: wind ambience, drip
    P(real("desert", 0.5, 7.5, -24, 0.6, 0.8, stereo=True), 21.9, 1.0); P(real("desert", 0.5, 7.5, -24, 0.6, 0.8, stereo=True), 28.0, 0.9)
    P(S.ping(r, 1800), 24.95, 0.4)
    # endurance: slower trot + odometer ticks, snore on rest
    P(real("horse", 2.4, 6.6, -22), 25.5, 0.5); P(S.odometer(r, 2.4), 26.6, 0.4)
    P(S.boing(r, 0.4, 300, 120), 30.0, 0.4); P(S.stamp(r), 28.8, 0.5)
    # betrayal: shake + unimpressed neigh
    P(real("horse", 0.25, 1.1, -20, low=1500), 31.25, 0.5)
    # 1893: camera shutter-ish stamp hits
    P(S.stamp(r), 35.1, 0.7); P(S.stamp(r), 36.0, 0.6)
    # x6: calendar flips
    for k in range(10): P(S.whoosh(r, 0.12, 1500, 4000, 0.4), 37.1 + k * 0.17, 0.25, 0.4 * (-1) ** k)
    P(S.slam(r), 37.6, 0.6)
    # campfire night: fire + crickets (until the crickets stop at 48.27)
    camp = real("campfire", 0.0, 9.8, -22, 0.8, 0.05, stereo=True)
    if camp is not None:
        for k in range(2): P(camp, 39.6 + k * 9.6, 1.0)
    # rivals: menacing rumble
    P(S.drone(r, 2.5, 55.0), 42.8, 0.5)
    # steel ball: whirr + throw whoosh + spark crack
    P(S.spin_whirr(r, 1.5), 45.15, 0.6); P(S.whoosh(r, 0.5, 400, 3000, 0.6), 46.6, 0.7, -0.6); P(S.glass_crack(r), 47.05, 0.3, -0.8); P(S.zap(r, 0.3), 47.05, 0.4, -0.8)
    # "And one of them…": low heartbeat, then the eyes
    P(S.heartbeat(r, 0.9), 48.9, 0.8); P(S.heartbeat(r, 1.0), 49.7, 0.9); P(S.shimmer(r, 0.4), 49.45, 0.15)
    # JUMPSCARE: T-rex roar + impact + reverse swell into it
    P(S.reverse_swell(r, 0.25), CUES["jumpscare"] - 0.25, 0.5)
    roar = real("trex", 3.2, 4.9, -10, 0.002, 0.25, stereo=True)
    P(roar, CUES["jumpscare"], 1.6); P(S.impact_boom(r, 1.0), CUES["jumpscare"], 0.9)
    P(S.tinnitus(r, 0.6, 4200), CUES["black"], 0.6)
    return B

def music(voice):
    p = os.path.join(ROOT, "sfx", "real", "music.wav")
    M = buf()
    if not os.path.exists(p): return M
    x, _ = read_wav(p); x = np.atleast_2d(x)
    start = 224.0 - 39.74 + 36.0          # chosen so the music's peak lands under the race section and the fade lands at the campfire
    seg = x[:, ns(start): ns(start) + ns(48.3)]
    env = np.ones(seg.shape[1]); t = np.arange(seg.shape[1]) / SR
    env *= np.clip(t / 0.4, 0, 1)                                         # fade in
    env *= np.where(t > 39.6, np.clip(1 - (t - 39.6) / 0.8, 0.22, 1), 1)  # drop low & tense at the campfire
    env *= np.where(t > 47.3, np.clip(1 - (t - 47.3) / 0.9, 0, 1), 1)     # fade to silence before "And one of them…"
    for a, b in [(5.3, 5.62), (21.3, 21.5), (30.6, 31.0)]:                # tiny comedy dips
        env *= np.where((t > a) & (t < b), 0.45, 1)
    seg = seg * env[None, :]
    late = np.where(t > 39.6)[0]
    if len(late): seg[:, late] = lp(seg[:, late], 900, 2)                # muffled, distant under the campfire
    M[:, :seg.shape[1]] += seg
    M *= dbg(-16.0 - integrated(M[:, :ns(39)]))
    # duck under the voice
    v = np.abs(voice); hop = ns(0.01); lev = np.array([v[i:i + hop].mean() for i in range(0, len(v), hop)])
    on = (lev > 0.02 * lev.max()).astype(float); g = np.ones_like(on); s = 0.0
    for i, o in enumerate(on): s = 0.7 * s + 0.3 * o if o > s else 0.97 * s + 0.03 * o; g[i] = 1 - s * (1 - dbg(-6))
    return M * np.interp(np.arange(M.shape[1]), np.arange(len(g)) * hop, g)[None, :]

def main():
    v, sr = read_wav(os.path.join(ROOT, "..", "voice", "voice_locked.wav")); assert sr == SR
    v = np.atleast_2d(v)[0]; voice = buf(); place(voice, v, 0.0)
    stems = {"voice": voice * dbg(6), "sfx": sfx() * dbg(-4), "music": music(voice[0]) * dbg(-2)}
    mix = sum(stems.values())[:, :N]
    mix *= dbg(-12.5 - integrated(mix))
    for _ in range(5):
        if true_peak(mix) <= -1.0: break
        mix = np.tanh(mix / dbg(-1.2)) * dbg(-1.2); mix *= dbg(-12.5 - integrated(mix))
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    for k, s in stems.items(): write_wav(os.path.join(ROOT, "out", f"stem_{k}.wav"), s[:, :N])
    write_wav(os.path.join(ROOT, "out", "mix.wav"), mix)
    print("mix %.2fs | %.1f LUFS | TP %.1f dBTP" % (mix.shape[1] / SR, integrated(mix), true_peak(mix)))
    W = json.load(open(os.path.join(ROOT, "..", "voice", "words_locked.json")))
    idx = np.concatenate([np.arange(ns(w["s"]), ns(w["e"])) for w in W])
    print("during speech: voice %.1f vs bed %.1f LUFS" % (integrated(stems["voice"][:, idx]), integrated((stems["music"] + stems["sfx"])[:, idx])))
    js = ns(CUES["jumpscare"]); print("jumpscare 0.9s: %.1f LUFS (speech avg %.1f)" % (integrated(mix[:, js:js + ns(0.9)]), integrated(mix[:, :ns(39)])))

if __name__ == "__main__":
    main()
