# Original score + foley + voice mix for "The Coat That Was Invited". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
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
# drone in D: it stops for the snub (the turn), holds its breath before "Eat, my coat", and leaves the ending to one chord
ID = T["ids"]; tm = lambda i: ID[i][0]; te = lambda i: ID[i][1]; E = lambda ty: [e for e in ev["ev"] if e["type"] == ty]; E1 = lambda ty: E(ty)[0]["t"]
quiet = [(E1("cold") - .2, E1("leave") + .2), (E1("eat") - 1.0, E1("gasp") + 1.4), (T["m1"] - .6, DUR)]
t = .1
while t < DUR - 3:
    if not any(a < t < b for a, b in quiet):
        for k, (p, o) in enumerate([("A2", 0), ("D3", .6), ("D3", 1.2), ("D2", 1.8)]): n(t + o, "guqin", p, 2.6, .32, -.25 + k * .15, .8)
    t += 2.6
# the hook: a quick curling question
phrase(.05, ["D4", "F4", "A4", "G4", "Bb4"], .2, "koto", .58, -.2)
# he walks in: an easy dance figure
phrase(E1("walk") + .15, ["D3", "A3", "D4", "F4", "E4", "D4", "A3", "D4", "F4", "A4"], .33, "koto", .5, -.2)
# the snub: a falling line, then one low string left hanging
phrase(E1("cold"), ["A3", "G3", "F3", "D3"], .42, "koto", .55, -.2); n(E1("turn"), "guqin", "D2", 3.0, .65, 0, 1.0); n(E1("turn") + .08, "guqin", "Eb2", 2.4, .45, -.2, .8)
# he goes home: quick steps down; the coat: a rising run and a bright bell
phrase(E1("leave") + .1, ["D4", "C4", "A3", "G3", "F3", "D3"], .22, "koto", .5, -.2)
for e in E("shimmer"): gliss(e["t"], ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"], .07, "harp", .68, 0); drum(e["t"], .6, 50, .8); n(e["t"] + .5, "kalimba", "A5", None, .4, .3)
# the bow: a grand, slow pair of chords; the welcome: a low answer
for e in E("bow"): gliss(e["t"], ["D3", "A3", "D4", "F#4"], .09, "harp", .6, -.1); gliss(e["t"] + .9, ["G3", "B3", "D4", "G4"], .09, "harp", .55, .1)
for e in E("welcome"): n(e["t"], "guqin", "D2", 2.4, .5, 0)
# the soup: three light notes; the dip: one plucked drop; then silence for his words
for e in E("soup"): phrase(e["t"], ["A4", "D5", "F#5"], .16, "kalimba", .4, .3)
for e in E("dip")[1:]: n(e["t"], "kalimba", "D5", None, .45, .2); n(e["t"] + .1, "kalimba", "A4", None, .35, -.2)
for e in E("gasp"): drum(e["t"], .7, 46, .9); n(e["t"] + .05, "guqin", "D2", 2.6, .6, 0)
for e in E("notme"): n(e["t"], "harp", "A4", None, .5, .1)
# the moral: one quiet note, another, then one last full chord that rings through the hold
n(T["m1"] + .1, "harp", "A4", None, .4, .2); n(T["m1b"] + .1, "harp", "D5", None, .4, -.2); gliss(T["m2"] + .05, ["D3", "A3", "D4", "F#4", "A4", "D5"], .07, "harp", .72, 0); n(T["m2"] + .05, "guqin", "D2", 3.4, .6, 0); n(T["end"] + .15, "kalimba", "F#5", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x), a, g)
bed("sfx/wind.wav", 0, DUR, .25)
bed("sfx/crowd.wav", 0, E1("cold") + .4, 1.0); bed("sfx/crowd.wav", E1("bow") - .3, E1("eat") - .6, 1.0); bed("sfx/crowd.wav", S[4], DUR, .5)
shim, wh, plop, gasp = load("sfx/shimmer.wav"), load("sfx/whoosh.wav"), load("sfx/plop.wav"), load("sfx/gasp.wav")
_n = int(.5 * SR); _e = np.sin(np.linspace(0, np.pi, _n)) ** 1.5; slide = (sosfilt(butter(2, [1800, 7000], 'band', fs=SR, output='sos'), np.random.default_rng(8).standard_normal(_n)) * _e * .25).astype(np.float32)
for e in ev["ev"]:
    ty = e["type"]
    if ty == "shimmer": put(fx, fade(shim[: int(2.0 * SR)], .05, 1.0), e["t"], .8, 0); put(fx, wh, e["t"] - .08, .5)
    if ty in ("leave", "turn"): put(fx, wh, e["t"], .35, -.2)
    if ty == "dip": put(fx, plop, e["t"], .6, .1)
    if ty == "gasp": put(fx, gasp, e["t"], .55, .4); put(fx, gasp, e["t"] + .07, .45, -.4)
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
