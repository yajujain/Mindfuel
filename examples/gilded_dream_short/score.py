# Original score + foley + voice mix for "The Dream of Cairo". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot.
# Hijaz colour on D: a walking drum on the road, bells for the dream, a low chord for the cell, a mocking pizzicato for the Wali, silence before the turn, D major for the gold.
import sys, json, os, numpy as np, soundfile as sf, soxr
sys.path.insert(0, os.path.join(os.environ.get("LEMO", os.path.expanduser("~/tools/lemo-opuscar")), "core/audio"))
import pluck as P, sfx as X
from scipy.signal import fftconvolve, butter, sosfilt
SR = 48000; ev = json.load(open("events.json")); S, T, DUR = ev["S"], ev["T"], ev["dur"]; meta = json.load(open("meta.json"))
N = int((DUR + .1) * SR); mus, fx, amb, vo = [np.zeros((N, 2), np.float32) for _ in range(4)]
def put(buf, x, t, g=1.0, pan=0.0):
    a = int(t * SR)
    if a >= N or a < 0: return
    x = x[: N - a]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); buf[a:a + len(x), 0] += x * g * l * 1.414; buf[a:a + len(x), 1] += x * g * r * 1.414
def n(t, pre, pitch, dur=None, vel=.6, pan=0.0, g=1.0, **kw): put(mus, P.pluck(pre, pitch, dur, vel, **kw), t, g, pan)
def drum(t, v=.6, f=70, g=.9): put(mus, X.thump(v, f).astype(np.float32), t, g)
def phrase(t0, notes, step, pre="koto", vel=.5, pan=.15):
    for i, p in enumerate(notes):
        if p: n(t0 + i * step, pre, p, None, vel, pan)
def gliss(t0, notes, gap=.07, pre="harp", vel=.5, pan=.2):
    for i, p in enumerate(notes): n(t0 + i * gap, pre, p, None, vel * (1 - .03 * i), pan)
def beat(t0, t1, step=.3, g=.7):
    t, i = t0, 0
    while t < t1:
        k = "DT.TD.T."[i % 8]
        if k == "D": drum(t, .55, 78, g)
        if k == "T": drum(t, .3, 190, g * .7)
        t += step; i += 1
END = S[4] + meta[4]["marks"][1]["end"]
# the road: a drone, a walking drum and a winding line from the first instant
for k, (p, o) in enumerate([("D2", 0), ("A2", .4), ("D3", .8)]): n(.02 + o, "guqin", p, 2.8, .34, -.2 + k * .2, .8)
beat(.05, T["sleep"] - .1, .33, .55); phrase(.05, ["D4", "F#4", "G4", "A4", "G4", "F#4", "Eb4", "D4", None, "A3"], .33, "koto", .52, .2)
# the dream: the drum stops, a harp opens, high bells turn
gliss(T["sleep"], ["D4", "F#4", "A4", "D5", "F#5", "A5"], .09, "harp", .5, 0); n(T["sleep"], "guqin", "D2", 3.5, .4, 0)
t = T["sleep"] + .8; i = 0
while t < T["go"] - .2: n(t, "kalimba", ["A5", "F#5", "D5", "Eb5", "D5", "A4"][i % 6], None, .36, (-1) ** i * .3); t += .42; i += 1
drum(T["go"], .9, 50, 1.1); gliss(T["go"], ["D3", "A3", "D4", "F#4", "A4", "D5"], .04, "koto", .7, 0)
# Cairo: a quick hand drum, an urgent line, then the bars: one low dark chord
beat(S[1] + .05, T["jail"], .2, .8); phrase(S[1] + .1, ["A4", "Bb4", "A4", None, "A4", "Bb4", "C5", "Bb4", "A4"], .2, "koto", .55, .25)
drum(T["jail"] + .2, 1.0, 46, 1.2); gliss(T["jail"] + .25, ["D2", "A2", "Eb3", "A3", "Eb4"], .05, "koto", .7, -.1)
# the Wali laughs: a light, mocking pizzicato
def mock(t0, t1):
    t, i = t0, 0
    while t < t1: n(t, "koto", ["D4", "F#4", "Eb4", "D4", "A3", "D4", "Eb4", "F#4"][i % 8], .18, .44, (-1) ** i * .25); (i % 4 == 0) and drum(t, .3, 180, .5); t += .24; i += 1
mock(T["w1"], T["w1e"] + .2); mock(T["three"], T["fount"] - .1)
# his dream: a fountain in Baghdad, and gold under it
gliss(T["fount"], ["D4", "F#4", "A4", "D5", "F#5"], .1, "harp", .5, 0); n(T["fount"] + .9, "kalimba", "A5", None, .34, .3); n(T["fount"] + 1.3, "kalimba", "F#5", None, .3, -.3)
mock(T["never"], T["w2e"] + .1)
# silence, then the man freezes: one low string
n(S[2] + .15, "guqin", "D2", 3.2, .6, 0); n(S[2] + .2, "koto", "Eb3", None, .4, -.2)
# HIS fountain: hope rises out of the quiet
gliss(T["his"] + .2, ["D3", "A3", "D4", "F#4", "A4"], .12, "harp", .5, 0); n(T["his"] + 1.2, "kalimba", "D5", None, .32, .2)
# he runs home: the drum races, the scale climbs
beat(S[3], T["dig"], .15, .8); up = ["D3", "E3", "F#3", "G3", "A3", "B3", "C#4", "D4", "E4", "F#4", "G4", "A4"]; dd = (T["dig"] - S[3]) / len(up)
for i, p in enumerate(up): n(S[3] + i * dd, "koto", p, None, .44 + i * .02, -.3 + i * .05)
t = T["dig"]
while t < T["gold"] - .15: n(t + .1, "koto", "D3", None, .5, -.2); n(t + .43, "koto", "A3", None, .42, .2); t += .66
# gold: D major, wide and warm
drum(T["gold"], 1.0, 48, 1.2); gliss(T["gold"], ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5"], .06, "harp", .72, 0)
t = max(T["gold"] + 1.1, S[4] + .1); i = 0
while t < END - 1.0: gliss(t, [["D4", "F#4", "A4", "D5"], ["B3", "D4", "F#4", "B4"], ["G3", "B3", "D4", "G4"], ["A3", "C#4", "E4", "A4"]][i % 4], .15, "harp", .46, (-1) ** i * .25); n(t, "kalimba", ["F#5", "D5", "B4", "E5"][i % 4], None, .28, .3); t += 1.4; i += 1
# the landing: one full chord after the last word, left to ring
gliss(END + .3, ["D3", "A3", "D4", "F#4", "A4", "D5"], .06, "harp", .72, 0); n(END + .3, "guqin", "D2", None, .6, 0)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = min(len(a), int(fi * SR)), min(len(a), int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g, fi=.8):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, fi), a, g)
bed("sfx/wind.wav", 0, DUR, 1.0, .05); bed("sfx/water.wav", T["sleep"], S[1], .9, .3); bed("sfx/water.wav", T["fount"], T["never"], .9, .2); bed("sfx/water.wav", T["his"], S[3], .9, .3); bed("sfx/water.wav", T["dig"], DUR, .8, .3)
whoosh, shim, rum, clang, coin = [load(f"sfx/{f}.wav") for f in ("whoosh", "shimmer", "rumble", "clang", "coins")]
t = .15
while t < T["sleep"] - .2: put(fx, X.thump(.25, 120).astype(np.float32), t, .35, .1); t += .47   # footsteps on sand
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "dream": put(fx, fade(shim[: int(3.0 * SR)], .4, 1.0), tt, .6)
    if ty == "go": put(fx, whoosh, tt - .1, .6)
    if ty == "seize": put(fx, X.thump(.6, 90).astype(np.float32), tt, .7); put(fx, whoosh, tt - .15, .4, .3)
    if ty == "clang": put(fx, fade(clang, .002, .3), tt - .18, .9); put(fx, fade(clang, .002, .3), tt, .6, -.3); put(fx, fade(rum[: int(1.0 * SR)], .02, .6), tt, .5)
    if ty == "three":
        for i in range(3): put(fx, fade(coin, .002, .2), tt + i * .32, .3, -.3 + i * .3)
    if ty == "reveal": put(fx, fade(shim[: int(2.2 * SR)], .3, .9), tt, .6)
    if ty == "his": put(fx, fade(shim[: int(2.0 * SR)], .5, .9), tt + .3, .45)
    if ty == "run":
        put(fx, whoosh, tt, .6); k = 0
        while tt + k * .24 < T["dig"] - .1: put(fx, X.thump(.3, 130).astype(np.float32), tt + k * .24, .4, (-1) ** k * .3); k += 1
    if ty == "dig":
        k = 0
        while tt + .15 + k * .66 < T["gold"] - .1: put(fx, X.thump(.5, 80).astype(np.float32), tt + .15 + k * .66, .8); put(fx, fade(np.tile(X.whoosh(.25, .5).astype(np.float32), 2)[: int(.25 * SR)], .02, .1), tt + .3 + k * .66, .3); k += 1
    if ty == "gold":
        put(fx, fade(clang, .002, .4), tt, .5); put(fx, fade(shim[: int(3.2 * SR)], .05, 1.4), tt, .8)
        for i in range(8): put(fx, fade(coin, .002, .2), tt + .1 + i * .13, .5 - i * .04, (-1) ** i * .4)
for i, m in enumerate(meta):
    a = load(f"audio/s{i}.wav"); put(vo, sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), a).astype(np.float32), S[i], 1.0)
v = vo[:, 0]; v = X.compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0); vo[:, 0] = vo[:, 1] = v.astype(np.float32)
envl = np.sqrt(np.convolve(v ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), "same")); act = (envl > .02).astype(np.float32); k = int(.35 * SR); sm = np.convolve(act, np.ones(k) / k, "same"); sm = np.maximum(sm, np.convolve(sm, np.ones(k) / k, "same"))
duck = 1 - np.clip(sm * 1.6, 0, 1); gm = 10 ** ((-8 * (1 - duck)) / 20); ga = 10 ** ((-4 * (1 - duck)) / 20)
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
mus *= (.05 / rms(mus)); amb *= (.011 / rms(amb)); vo *= (.11 / rms(vo[np.abs(vo[:, 0]) > .01]))
mix = vo + mus * gm[:, None] + amb * ga[:, None] + fx * .45
mix = np.stack([X.limit(mix[:, 0], .89), X.limit(mix[:, 1], .89)], 1)[: int(DUR * SR)]
fo = int(.7 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5   # the sound fades over the last .7 s
sf.write("mix.wav", mix, SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)], "voice/music dB", round(20 * np.log10(rms(vo[np.abs(vo[:, 0]) > .01]) / rms(mus)), 1))
