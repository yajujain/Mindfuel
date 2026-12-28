# Original score + foley + voice mix for "The Farmer Who Kept Shuffling". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
import sys, json, numpy as np, soundfile as sf, soxr
import os
sys.path.insert(0, os.path.join(os.environ.get("LEMO", os.path.expanduser("~/tools/lemo-opuscar")), "core/audio"))
import pluck as P, sfx as X
from scipy.signal import fftconvolve, butter, sosfilt
SR = 48000; ev = json.load(open("events.json")); S, T, DUR = ev["S"], ev["T"], ev["dur"]; meta = json.load(open("meta.json"))
M = lambda i, j: S[i] + meta[i]["marks"][j]["start"]
N = int((DUR + .1) * SR); mus, fx, amb, vo = [np.zeros((N, 2), np.float32) for _ in range(4)]
def put(buf, x, t, g=1.0, pan=0.0):
    a = int(t * SR)
    if a >= N or a < 0: return
    x = x[: N - a]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); buf[a:a + len(x), 0] += x * g * l * 1.414; buf[a:a + len(x), 1] += x * g * r * 1.414
def n(t, pre, pitch, dur=None, vel=.6, pan=0.0, g=1.0, **kw): put(mus, P.pluck(pre, pitch, dur, vel, **kw), t, g, pan)
def drum(t, v=.6, f=70, g=.9): put(mus, X.thump(v, f).astype(np.float32), t, g)
def phrase(t0, notes, step, pre="harp", vel=.5, pan=.15):
    for i, p in enumerate(notes):
        if p: n(t0 + i * step, pre, p, None, vel, pan)
def gliss(t0, notes, gap=.07, pre="harp", vel=.5, pan=.2):
    for i, p in enumerate(notes): n(t0 + i * gap, pre, p, None, vel * (1 - .03 * i), pan)
# drone: Pa Sa Sa Sa. It drops out when he is left behind (the trouble) and through the sleeping camp, comes back as he shuffles on, and stops for the ending.
ID = T["ids"]; tm = lambda i: ID[i][0]; te = lambda i: ID[i][1]; E = lambda ty: [e for e in ev["ev"] if e["type"] == ty]
quiet = [(tm("a2") - .3, tm("b2") - .2), (T["m1"] - .6, DUR)]
t = .1
while t < DUR - 3:
    if not any(a < t < b for a, b in quiet):
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", p, 2.6, .32, -.25 + k * .15, .8)
    t += 2.6
# the hook: a bright run, then a steady shuffling figure on the koto (his pace: even, never hurried)
gliss(.05, ["C3", "G3", "C4", "E4", "G4", "C5"], .07, "harp", .6, 0)
SH = ["C3", "G3", "E3", "G3"]
def shuffle(t0, t1, vel=.42, step=.3):
    i = 0; t = t0
    while t < t1: n(t, "koto", SH[i % 4], None, vel, -.2 + .1 * (i % 2)); t += step; i += 1
shuffle(.6, tm("h2") - .2)
for e in E("sign"): n(e["t"], "guqin", "C2", 2.4, .6, 0, .9); drum(e["t"], .55, 50, .8); n(e["t"] + .1, "harp", "G4", None, .45, .3)
for e in E("name"): phrase(e["t"] + .1, ["E4", "G4", "A4", "G4", "E4", "D4", "C4"], .46, "harp", .46, .2)
# the sprint: a fast run up and away; left behind: a low string, a falling line, then silence
for e in E("sprint"): gliss(e["t"], ["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5", "A5", "C6"], .075, "koto", .6, .3); drum(e["t"], .6, 60, .8); drum(e["t"] + .45, .5, 60, .7); drum(e["t"] + .9, .45, 60, .6)
for e in E("behind"): n(e["t"], "guqin", "C2", 3.0, .65, 0, 1.0); phrase(e["t"] + .2, ["Ab3", "G3", "Eb3", "C3"], .55, "koto", .5, -.2)
# night: two soft high notes over the sleepers
for e in E("night"): n(e["t"] + .2, "kalimba", "G5", None, .26, .3); n(e["t"] + 1.3, "kalimba", "Eb5", None, .24, -.3); n(e["t"] + .1, "guqin", "C2", 3.0, .4, 0, .7)
# he keeps shuffling: the steady figure returns, climbing (the rescue is his own pace)
K0 = E("keeps")[0]["t"]; W0 = E("win")[0]["t"]
shuffle(K0, W0 - .1, .5, .28)
for i, p in enumerate(["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5", "C6"]): n(K0 + .4 + i * (W0 - K0 - .5) / 10, "harp", p, None, .36 + .02 * i, .25)
# the win: a full rising run and a drum; the prize: bright coins
gliss(W0, ["C2", "G2", "C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5"], .08, "harp", .74, 0); drum(W0, .75, 46, .95)
for e in E("coins"):
    for i, p in enumerate(["G5", "E5", "A5", "C6", "G5", "E5", "A5"]): n(e["t"] + .15 + i * .32, "kalimba", p, None, .3, (-1) ** i * .3)
    for i, ch in enumerate([["F3", "A3", "C4", "F4"], ["G3", "B3", "D4", "G4"]]): gliss(e["t"] + .1 + i * 1.3, ch, .15, "harp", .46, (-1) ** i * .25)
# the moral: one quiet note, then one last full chord that rings through the hold
n(T["m1"] + .1, "harp", "G4", None, .4, .2); gliss(T["m2"] + .05, ["C3", "G3", "C4", "E4", "G4", "C5"], .07, "harp", .72, 0); n(T["m2"] + .05, "guqin", "C2", 3.4, .6, 0); n(T["end"] + .15, "kalimba", "E5", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x), a, g)
bed("sfx/wind.wav", 0, DUR, .6)
NT = E("night")[0]["t"]; C1 = S[3]
bed("sfx/birds.wav", 0, tm("a2"), .9); bed("sfx/crickets.wav", NT - .3, C1 + .2, 1.3); bed("sfx/birds.wav", C1 - .2, DUR, 1.1)
shim, wh, steps, cheer, coin = load("sfx/shimmer.wav"), load("sfx/whoosh.wav"), load("sfx/steps.wav"), load("sfx/cheer.wav"), load("sfx/coins.wav")
_n = int(.5 * SR); _e = np.sin(np.linspace(0, np.pi, _n)) ** 1.5; slide = (sosfilt(butter(2, [1800, 7000], 'band', fs=SR, output='sos'), np.random.default_rng(8).standard_normal(_n)) * _e * .25).astype(np.float32)
for e in ev["ev"]:
    ty = e["type"]
    if ty == "start": put(fx, shim, e["t"], .6, 0)
    if ty == "steps":
        L = int(e["d"] * SR); x = np.tile(steps, int(np.ceil(L / len(steps))))[:L]; put(fx, fade(x, .03, .3), e["t"], .42, -.1)
    if ty == "sign": put(fx, X.thump(.8, 44).astype(np.float32), e["t"], .7)
    if ty == "name": put(fx, shim, e["t"] + .3, .4, .2)
    if ty == "sprint":
        for k in range(3): put(fx, wh, e["t"] + .15 + k * .32, .5 - k * .1, -.3 + k * .4)
    if ty == "behind": put(fx, X.thump(.7, 40).astype(np.float32), e["t"] + .1, .7)
    if ty == "win": put(fx, fade(cheer, .05, 1.2), e["t"] - .1, .75, 0); put(fx, shim, e["t"], .6, .2); put(fx, X.thump(.9, 44).astype(np.float32), e["t"], .8)
    if ty == "coins":
        for k in range(5): put(fx, coin, e["t"] + .2 + k * .42, .38, (-1) ** k * .3)
    if ty == "strip": put(fx, slide, e["t"], .5, -.3)
for i, m in enumerate(meta):
    a = load(f"audio/s{i}.wav"); put(vo, sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), a).astype(np.float32), S[i], 1.0)
v = vo[:, 0]; v = X.compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0); vo[:, 0] = vo[:, 1] = v.astype(np.float32)
envl = np.sqrt(np.convolve(v ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), "same")); act = (envl > .02).astype(np.float32); k = int(.35 * SR); sm = np.convolve(act, np.ones(k) / k, "same"); sm = np.maximum(sm, np.convolve(sm, np.ones(k) / k, "same"))
duck = 1 - np.clip(sm * 1.6, 0, 1); gm = 10 ** ((-8 * (1 - duck)) / 20); ga = 10 ** ((-4 * (1 - duck)) / 20)
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
mus *= (.05 / rms(mus)); amb *= (.011 / rms(amb)); vo *= (.11 / rms(vo[np.abs(vo[:, 0]) > .01]))
mix = vo + mus * gm[:, None] + amb * ga[:, None] + fx * .45
mix = np.stack([X.limit(mix[:, 0], .89), X.limit(mix[:, 1], .89)], 1)
mix = mix[: int(DUR * SR)]; fo = int(.7 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5   # the sound fades over the last .7 s
sf.write("mix.wav", mix, SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)], "rms", [round(20 * np.log10(rms(b)), 1) for b in (vo, mus, amb, fx)])
