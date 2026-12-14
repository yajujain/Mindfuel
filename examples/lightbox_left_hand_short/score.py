# Original score + foley + voice mix for "The Other Hand". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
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
# drone: Pa Sa Sa Sa. It stops after the grenade and through the silence before he begins again (the turn), and for the ending.
ID = T["ids"]; tm = lambda i: ID[i][0]; te = lambda i: ID[i][1]; E = lambda ty: [e for e in ev["ev"] if e["type"] == ty]
FLS = [e["t"] for e in E("flash")]
quiet = [(FLS[0] - .1, tm("h2") - .2), (FLS[1] - .2, tm("b1") + .3), (T["m1"] - .6, DUR)]
t = .1
while t < DUR - 3:
    if not any(a < t < b for a, b in quiet):
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", p, 2.6, .32, -.25 + k * .15, .8)
    t += 2.6
# the hook: a question on the koto, cut off by the flash
phrase(.05, ["C3", "Eb3", "G3"], .26, "koto", .6, -.2)
# every flash: a low thud and a low string left hanging
for f in FLS: drum(f, .9, 42, 1.0); n(f + .05, "guqin", "C2", 3.0, .7, 0, 1.0); n(f + .08, "guqin", "Db2", 2.4, .5, -.2, .8)
# gold: a rising run in the major and a drum; the medal: one bright note
for e in E("gold"): gliss(e["t"], ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .07, "harp", .68, 0); drum(e["t"], .7, 46, .9)
for e in E("medal"): n(e["t"], "kalimba", "G5", None, .42, .3); n(e["t"] + .12, "kalimba", "C6", None, .36, -.2); n(e["t"], "harp", "C4", None, .5, 0)
# 1938: an easy walking line under the champion; each hit is a note
phrase(S[1] + .2, ["C3", "E3", "G3", "A3", "G3", "E3", "C3", "E3", "G3"], .46, "koto", .5, -.2)
SC = ["E4", "G4", "A4", "C5", "D5", "E5", "G5"]
hits = E("hit")
for i, e in enumerate(hits[:4]): n(e["t"], "kalimba", SC[i], None, .34, .3)
# the grenade: a falling line as the light goes
for e in E("dark"): phrase(e["t"], ["Ab3", "G3", "Eb3", "Db3"], .42, "koto", .58, -.2)
# in secret: three slow rising notes, alone; the left hand: one firm note; then a climbing scale, one step for every shot
for e in E("rise"): phrase(e["t"] + .2, ["C3", "G3", "C4"], .5, "koto", .5, -.2)
for e in E("left"): n(e["t"] + .1, "harp", "E4", None, .55, .1); n(e["t"] + .1, "guqin", "C2", 2.4, .5, 0)
for i, e in enumerate(hits[4:8]): n(e["t"], "harp", ["C4", "E4", "G4", "C5"][i], None, .55, (-1) ** i * .25); n(e["t"], "kalimba", ["E5", "G5", "C6", "E6"][i], None, .3, .3)
# London: the morning turns over until the hush before his shot
L0 = E("london")[0]["t"]; H0 = E("hush")[0]["t"]; t = L0 + .1; i = 0
while t < H0 - .3: gliss(t, [["C4", "E4", "G4", "C5"], ["A3", "C4", "E4", "A4"], ["F3", "A3", "C4", "F4"]][i % 3], .15, "harp", .46, (-1) ** i * .25); t += 1.0; i += 1
# the moral: one quiet note, then one last full chord that rings through the hold
n(T["m1"] + .1, "harp", "G4", None, .4, .2); n(T["m1b"] + .1, "harp", "C5", None, .4, -.2); gliss(T["m2"] + .05, ["C3", "G3", "C4", "E4", "G4", "C5"], .07, "harp", .72, 0); n(T["m2"] + .05, "guqin", "C2", 3.4, .6, 0); n(T["end"] + .15, "kalimba", "E5", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x), a, g)
bed("sfx/wind.wav", 0, DUR, .6)
for e in E("crowd"): bed("sfx/crowd.wav", e["t"], min(DUR, e["t"] + e["d"]), 1.0)
bed("sfx/crowd.wav", tm("h2"), tm("h2") + 2.2, .8); bed("sfx/crowd.wav", tm("c3"), S[4] + .8, 1.0)
shim, rum, wh, crk = load("sfx/shimmer.wav"), load("sfx/rumble.wav"), load("sfx/whoosh.wav"), load("sfx/crack.wav")
_n = int(.5 * SR); _e = np.sin(np.linspace(0, np.pi, _n)) ** 1.5; slide = (sosfilt(butter(2, [1800, 7000], 'band', fs=SR, output='sos'), np.random.default_rng(8).standard_normal(_n)) * _e * .25).astype(np.float32)
for e in ev["ev"]:
    ty = e["type"]
    if ty == "flash": put(fx, fade(rum, .02, 1.2), e["t"], 1.0); put(fx, X.thump(.9, 40).astype(np.float32), e["t"], .9); put(fx, wh, e["t"] - .08, .4)
    if ty == "shot": put(fx, fade(crk, .0, .3), e["t"], .32, .1)
    if ty == "gold": put(fx, fade(shim[: int(1.8 * SR)], .05, 1.0), e["t"], .8, 0)
    if ty == "medal": put(fx, fade(shim[: int(1.0 * SR)], .05, .6), e["t"], .5, .3)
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
