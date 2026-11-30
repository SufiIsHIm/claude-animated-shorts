# Sound-effect library for the Rubber Luffy short. All synthesised (numpy/scipy), mono at 48 kHz unless noted.
# Each function returns a float array; place() puts it on the timeline. Cartoon/anime-flavoured on purpose.
import numpy as np
from engine.dsp import SR, TAU, ns, tt, dbg, rng, lp, hp, bp, peq, fades, curve, phase, modal, colored, smooth_noise, ramp, resbank

def _n(r, n): return r.standard_normal(n)
def _add(*xs):
    """sum arrays of different lengths (zero-padded to the longest)"""
    n = max(len(x) for x in xs); out = np.zeros(n)
    for x in xs: out[: len(x)] += x
    return out
def _norm(x, peak=0.9): return x / (np.max(np.abs(x)) + 1e-12) * peak
def _sweep_bp(x, f0, f1, q_oct=0.8, chunks=40):
    """band-pass whose centre glides f0 -> f1 (log), crossfaded in chunks"""
    n = len(x); out = np.zeros(n); edges = np.linspace(0, n, chunks + 1).astype(int); w = ns(0.01)
    for i in range(chunks):
        fc = f0 * (f1 / f0) ** ((i + 0.5) / chunks); lo, hi = fc / 2 ** (q_oct / 2), min(fc * 2 ** (q_oct / 2), SR * 0.45)
        a, b = max(0, edges[i] - w), min(n, edges[i + 1] + w)
        seg = bp(x[a:b], lo, hi, 2); env = np.ones(b - a)
        if edges[i] - w > 0: env[: w] = ramp(w)
        if edges[i + 1] + w < n: env[-w:] = ramp(w)[::-1]
        out[a:b] += seg * env
    return out

# ---------------- hits & impacts ----------------
def thud(r, f=70, dur=0.22, click=0.4):
    t = tt(dur); y = np.sin(phase(f * (1 + 1.2 * np.exp(-t / 0.012)))) * np.exp(-t / (dur * 0.35))
    y += click * hp(_n(r, len(t)), 1500) * np.exp(-t / 0.004)
    return fades(y, 0.0005, 0.02)

def punch(r, v=1.0):
    t = tt(0.16); slap = bp(_n(r, len(t)), 900, 4500) * np.exp(-t / 0.012)
    body = thud(r, 85 + 25 * r.random(), 0.16, 0.2)
    return v * _add(0.9 * body, 0.5 * slap)

def impact_boom(r, size=1.0):
    """anime impact: sub drop + crunchy burst + tail"""
    dur = 1.6 * size; t = tt(dur)
    sub = np.sin(phase(32 + 90 * np.exp(-t / 0.05))) * np.exp(-t / (0.45 * size))
    burst = lp(_n(r, len(t)), 2500) * np.exp(-t / 0.06)
    crack = hp(_n(r, len(t)), 3000) * np.exp(-t / 0.008)
    tail = lp(colored(len(t), r, 2.0), 300) * np.exp(-t / (0.5 * size)) * 0.4
    y = 1.2 * sub + 0.7 * burst + 0.6 * crack + tail
    return fades(np.tanh(1.6 * y) * 0.9, 0.0005, 0.2)

def reverse_swell(r, dur=0.5):
    t = tt(dur); y = hp(_n(r, len(t)), 2500) * (t / dur) ** 3
    return y * 0.6

def stamp(r):
    return _add(0.9 * thud(r, 110, 0.18, 0.6), 0.4 * modal(0.12, [(620, 1, 0.03), (1340, 0.5, 0.02)], r))

def slam(r):
    return _add(0.8 * impact_boom(r, 0.6), 0.5 * modal(0.3, [(180, 1, 0.08), (410, 0.6, 0.05), (900, 0.3, 0.03)], r))

# ---------------- motion ----------------
def whoosh(r, dur=0.45, f0=300, f1=2400, peak=0.45, gain=1.0):
    n = ns(dur); x = _sweep_bp(colored(n, r, 0.5), f0, f1, 1.0)
    env = np.interp(np.arange(n) / n, [0, peak, 1], [0, 1, 0]) ** 1.5
    return gain * _norm(x * env, 0.8)

def whip(r):  # fast whip-pan
    return whoosh(r, 0.22, 600, 5000, 0.6)

def boing(r, dur=0.6, f0=140, f1=420, wob=0.25):
    """rubber stretch twang: gliding tone with decaying wobble"""
    t = tt(dur); f = f0 * (f1 / f0) ** (t / dur) * (1 + wob * np.exp(-t / 0.25) * np.sin(TAU * 18 * t))
    ph = phase(f); y = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    return fades(y * np.exp(-t / (dur * 0.7)) * 0.7, 0.002, 0.05)

def thwip(r):  # snap back
    t = tt(0.16); f = 1800 * np.exp(-t / 0.05) + 200
    return fades(np.sin(phase(f)) * np.exp(-t / 0.05) * 0.7 + 0.3 * hp(_n(r, len(t)), 2000) * np.exp(-t / 0.01), 0.001, 0.02)

def stretch_creak(r, dur=2.0, rate0=30, rate1=140, f_modes=(320, 760, 1500, 2600), gain=1.0):
    """stick-slip creak of rubber under tension: an accelerating jittered pulse train through resonances"""
    t = tt(dur); rate = rate0 * (rate1 / rate0) ** (t / dur)
    ph = np.cumsum(rate / SR); idx = np.where(np.diff(np.floor(ph)) > 0)[0]
    x = np.zeros(len(t)); x[idx] = 1 + 0.5 * r.standard_normal(len(idx))
    y = resbank(x, [(f, 18, 1.0 / (k + 1)) for k, f in enumerate(f_modes)])
    y += 0.08 * bp(_n(r, len(t)), 600, 3000)
    env = np.minimum(1, t / 0.15) * (0.4 + 0.6 * t / dur)
    return gain * _norm(y * env, 0.7)

def rubber_snap(r):
    t = tt(0.9)
    crack = hp(_n(r, len(t)), 2500) * np.exp(-t / 0.006) * 1.4
    twang = np.sin(phase(700 * np.exp(-t / 0.08) + 90)) * np.exp(-t / 0.12) * 0.6
    flap = bp(_n(r, len(t)), 200, 1200) * (np.exp(-t / 0.05) + 0.3 * np.exp(-((t - 0.12) / 0.04) ** 2)) * 0.5
    return fades(crack + twang + flap, 0.0003, 0.1)

def spin_whirr(r, dur=0.6):
    t = tt(dur); x = bp(_n(r, len(t)), 400, 2500) * (0.5 + 0.5 * np.sin(TAU * (14 + 10 * t / dur) * t)) ** 2
    return _norm(x * np.exp(-t / dur), 0.6)

def tape_zip(r, dur=0.7):
    t = tt(dur); rate = 60 + 220 * t / dur; ph = np.cumsum(rate / SR); idx = np.where(np.diff(np.floor(ph)) > 0)[0]
    x = np.zeros(len(t)); x[idx] = 1; y = resbank(x, [(2200, 12, 1), (4100, 10, 0.6)])
    return _norm(y * np.minimum(1, t / 0.05), 0.5)

# ---------------- heat / electricity ----------------
def sizzle(r, dur=1.0, gain=1.0):
    t = tt(dur); crk = (r.random(len(t)) < 0.004) * r.standard_normal(len(t)) * 3
    x = hp(_n(r, len(t)) * (0.3 + 0.7 * np.abs(smooth_noise(len(t), r, 25))), 3500) + hp(crk, 2000)
    env = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.2)
    return gain * _norm(x * env, 0.5)

def kettle_hiss(r, dur=1.8):
    t = tt(dur); x = bp(_n(r, len(t)), 2500, 9000) * np.minimum(1, t / 0.4)
    whistle = np.sin(phase(1900 + 120 * smooth_noise(len(t), r, 3))) * np.clip((t - 0.6) / 0.8, 0, 1) * 0.12
    return _norm(x * 0.5 + whistle, 0.5) * np.minimum(1, (dur - t) / 0.2)

def warm_fwoom(r):
    t = tt(0.9); x = _sweep_bp(colored(len(t), r, 1.0), 200, 1400, 1.2) * np.exp(-t / 0.35) * np.minimum(1, t / 0.05)
    return _norm(x, 0.6)

def elec_hum(r, dur=3.0, rise=1.0):
    t = tt(dur); f0 = 60 * (1 + 0.6 * rise * t / dur); ph = phase(f0)
    y = sum(np.sin(k * ph) / k ** 0.7 for k in range(1, 18)) * (0.3 + 0.7 * t / dur)
    y = lp(y, 2500) + 0.05 * hp(_n(r, len(t)), 4000)
    return _norm(fades(y, 0.1, 0.05), 0.45)

def dial_ticks(r, times, dur):
    x = np.zeros(ns(dur) + ns(0.05))
    for tm in times:
        k = ns(tm); c = modal(0.03, [(3200, 1, 0.005), (5100, 0.5, 0.003)], r)
        x[k:k + len(c)] += c[: len(x) - k]
    return x * 0.4

def crackle(r, dur=1.5, density=40, grow=True):
    t = tt(dur); p = density / SR * (t / dur if grow else 1); spikes = (r.random(len(t)) < p) * r.standard_normal(len(t))
    y = hp(spikes, 1500) * 6 + 0.15 * hp(_n(r, len(t)), 5000) * (t / dur if grow else 1)
    return _norm(y, 0.6)

def zap(r, dur=0.5):
    t = tt(dur); buzz = np.sign(np.sin(phase(120 + 40 * np.sin(TAU * 30 * t)))) * 0.4
    y = hp(buzz + crackle(r, dur, 300, False) * 1.2, 300) * np.exp(-t / (dur * 0.5))
    return _norm(y, 0.8)

def charge_whine(r, dur=0.4):
    t = tt(dur); y = np.sin(phase(300 * (8 ** (t / dur)))) * (t / dur) ** 1.5
    return _norm(y + 0.3 * hp(_n(r, len(t)), 5000) * (t / dur) ** 2, 0.5)

def glass_crack(r):
    t = tt(1.2); modes = [(f, r.uniform(0.3, 1), r.uniform(0.05, 0.4)) for f in np.exp(r.uniform(np.log(1500), np.log(9000), 40))]
    y = modal(1.2, modes, r) * 0.25 + hp(_n(r, len(t)), 2000) * np.exp(-t / 0.02)
    return _norm(y, 0.8)

def ping(r, f=2400):
    return 0.5 * modal(1.0, [(f, 1, 0.35), (f * 2.76, 0.4, 0.12), (f * 5.4, 0.2, 0.05)], r)

def shing(r):  # eye glint
    t = tt(0.7); y = sum(np.sin(phase(f * (1 + 0.15 * t))) * a for f, a in [(2600, 1), (3900, 0.6), (5300, 0.35)])
    return _norm(y * np.exp(-t / 0.25) * np.minimum(1, t / 0.005), 0.4) + 0.2 * hp(_n(r, len(t)), 6000) * np.exp(-t / 0.05)

def sparkle(r):
    out = np.zeros(ns(0.8))
    for k, f in enumerate([2093, 2637, 3136, 4186]):
        p = ping(r, f) * 0.6; i = ns(0.05 * k); out[i:] += p[: len(out) - i]
    return out

# ---------------- weather & world ----------------
def thunder(r, dur=4.0, near=1.0):
    """near=1: sharp crack + roll; near=0: distant low rumble"""
    t = tt(dur); rumble = lp(colored(len(t), r, 2.0), 180 + 400 * near)
    env = np.exp(-t / (1.2 + 0.6 * (1 - near))) * (0.6 + 0.4 * np.abs(smooth_noise(len(t), r, 3)))
    y = rumble * env * (1 if near else np.minimum(1, t / 0.4))
    if near > 0:
        crack = hp(_n(r, len(t)), 1200) * np.exp(-t / 0.03) * 2.5 * near
        mid = bp(_n(r, len(t)), 300, 3000) * np.exp(-t / 0.25) * near
        y = y + crack + mid
    return _norm(np.tanh(1.5 * y), 0.95)

def wind(r, dur=3.0, level=1.0, bright=900, gust=0.4):
    t = tt(dur); y = lp(colored(len(t), r, 1.0), bright) * (1 - gust + gust * np.abs(smooth_noise(len(t), r, 0.8)))
    return level * _norm(fades(y, 0.3, 0.3), 0.5)

def wind_rush(r, dur=2.8):
    t = tt(dur); x = _sweep_bp(colored(len(t), r, 0.5), 300, 1800, 1.2) * (0.3 + 0.7 * np.sin(np.pi * t / dur))
    return _norm(x, 0.7)

def tinnitus(r, dur=1.4, f=3800):
    t = tt(dur); return np.sin(TAU * f * t) * np.sin(np.pi * t / dur) ** 2 * 0.18

def heartbeat(r, strength=1.0):
    out = np.zeros(ns(0.6))
    for off, a in [(0.0, 1.0), (0.17, 0.7)]:
        h = thud(r, 52, 0.25, 0.05) * a; i = ns(off); out[i:i + len(h)] += h[: len(out) - i]
    return lp(out, 220) * 1.6 * strength

def seagull(r):
    out = np.zeros(ns(0.9))
    for k, (off, d) in enumerate([(0, 0.22), (0.3, 0.18), (0.55, 0.28)]):
        t = tt(d); f = 1500 + 400 * np.sin(np.pi * t / d) - 300 * t / d
        y = np.sin(phase(f)) + 0.5 * np.sin(2 * phase(f)); y = bp(y + 0.2 * _n(r, len(t)), 900, 4000) * np.sin(np.pi * t / d) ** 0.7
        i = ns(off); out[i:i + len(y)] += y * (1 - 0.2 * k)
    return _norm(out, 0.35)

def car_by(r, dur=3.3):
    t = tt(dur); x = 2 * t / dur - 1                              # -1 .. 1 pass
    dop = 1 + 0.12 * (-np.tanh(3 * x)); f = 80 * dop * (1 + 0.04 * smooth_noise(len(t), r, 2))
    ph = phase(f); eng = sum(np.sin(k * ph + r.uniform(0, TAU)) / k for k in range(1, 12))
    eng = lp(eng, 1500) + 0.4 * lp(colored(len(t), r, 1), 600)
    tyre = bp(_n(r, len(t)), 300, 1500) * 0.4
    env = 1 / (1 + 6 * x ** 2)
    return _norm((eng + tyre) * env, 0.8)

def odometer(r, dur=3.0):
    return dial_ticks(r, np.arange(0, dur, 0.045), dur)

def bag_creak(r):
    return stretch_creak(r, 1.0, 8, 5, (180, 420, 900), 0.4)

def gulp(r):
    t = tt(0.3); f = 220 * np.exp(-t / 0.15) + 90
    return fades(bp(np.sin(phase(f)) + 0.3 * _n(r, len(t)), 80, 900) * np.sin(np.pi * t / 0.3), 0.005, 0.03) * 0.6

def drone(r, dur, f=55.0):
    t = tt(dur); ph = phase(f * (1 + 0.002 * np.sin(TAU * 0.2 * t)))
    y = sum(np.sin(k * ph) / k for k in range(1, 10)) + 0.3 * np.sin(phase(f * 1.498))
    return _norm(lp(y, 600) * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.3), 0.5)

def taiko(r, f=80, vel=1.0):
    t = tt(1.0); y = modal(1.0, [(f, 1, 0.35), (f * 1.6, 0.4, 0.15), (f * 2.3, 0.2, 0.08)], r, glide=0.3, glide_tau=0.03)
    y += lp(_n(r, len(t)), 900) * np.exp(-t / 0.015) * 0.8
    return fades(np.tanh(1.3 * y) * vel, 0.0005, 0.1)

def riser(r, dur=2.5):
    t = tt(dur); x = _sweep_bp(_n(r, len(t)), 400, 9000, 1.0) * (t / dur) ** 2
    tones = sum(np.sin(phase(f * (1 + 0.5 * t / dur))) for f in (880, 1320, 1760)) * (t / dur) ** 3 * 0.08
    return _norm(x + tones, 0.6)

def shimmer(r, dur=1.2):
    out = np.zeros(ns(dur))
    for k in range(10):
        p = ping(r, float(r.choice([1568, 1976, 2349, 2637, 3136]))) * 0.25
        i = ns(r.uniform(0, dur * 0.7)); out[i:i + len(p)] += p[: len(out) - i]
    return out


def pop(r, f=900, vel=0.6):
    """bright cartoon pop (bubble / pop-in)"""
    t = tt(0.12); fr = f * (1 + 1.5 * np.exp(-t / 0.01))
    return fades(np.sin(phase(fr)) * np.exp(-t / 0.03) * vel + 0.2 * hp(_n(r, len(t)), 3000) * np.exp(-t / 0.004), 0.0005, 0.02)

def swish(r, dur=0.25, up=True):
    return whoosh(r, dur, 1200 if up else 5000, 5000 if up else 1200, 0.6, 0.8)

def ding(r, f=2093):
    return 0.5 * modal(0.8, [(f, 1, 0.3), (f * 2.0, 0.3, 0.15), (f * 3.01, 0.15, 0.06)], r)
