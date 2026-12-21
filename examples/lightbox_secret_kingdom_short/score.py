# Original score + foley + voice mix for "The Secret Kingdom". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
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
# drone: Pa Sa Sa Sa. It stops for the law, drops out when the officials come (the turn) until the people arrive, and for the ending.
ID = T["ids"]; tm = lambda i: ID[i][0]; te = lambda i: ID[i][1]; E = lambda ty: [e for e in ev["ev"] if e["type"] == ty]
quiet = [(tm("a1") - .2, tm("a2") - .3), (S[2] - .4, S[3] - .2), (T["m1"] - .6, DUR)]
t = .1
while t < DUR - 3:
    if not any(a < t < b for a, b in quiet):
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", p, 2.6, .32, -.25 + k * .15, .8)
    t += 2.6
# the hook: a bright run for the kingdom, a question on the koto, then a quick climb while the days go by
gliss(.05, ["C3", "G3", "C4", "E4", "G4", "C5"], .07, "harp", .6, 0); phrase(.7, ["C3", "Eb3", "G3", "Ab3"], .42, "koto", .58, -.2)
for e in E("days"): gliss(e["t"], ["C3", "Eb3", "G3", "C4", "Eb4", "G4", "C5", "Eb5"], e["d"] / 9, "harp", .5, .1)
# against the law: two low strings and a soft drum, alone
for e in E("law"): n(e["t"], "guqin", "C2", 2.6, .65, 0, 1.0); n(e["t"] + .05, "guqin", "Db2", 2.2, .45, -.2, .8); drum(e["t"], .55, 50, .8)
# the bicycle: an easy rolling line; the bangles: a handful of high notes
for e in E("bike"): phrase(e["t"] + .1, ["C3", "E3", "G3", "A3", "G3", "E3", "G3", "C4"], .26, "koto", .5, -.2)
for e in E("bangles"):
    for i, p in enumerate(["G5", "E5", "A5", "C6", "G5"]): n(e["t"] + .1 + i * .17, "kalimba", p, None, .3, (-1) ** i * .3)
# every statue that rises: a step up the scale
SC = ["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5"]
for i, e in enumerate(E("pop")): n(e["t"], "harp", SC[e.get("n", i) % len(SC)], None, .5, (-1) ** i * .25); n(e["t"], "kalimba", SC[(e.get("n", i) + 2) % len(SC)], None, .26, .3)
# the officials: a low string and a drum; the threat: a falling line, then nothing
for e in E("found"): n(e["t"], "guqin", "C2", 3.0, .7, 0, 1.0); n(e["t"] + .04, "guqin", "Db2", 2.4, .5, -.2, .8); drum(e["t"], .7, 46, .9); n(e["t"] + 1.6, "koto", "G2", None, .5, .2)
for e in E("threat"): phrase(e["t"] + .1, ["Ab3", "G3", "Eb3", "Db3", "C3"], .42, "koto", .6, -.2); drum(e["t"] + 2.2, .8, 42, 1.0)
# the people: a rising run in the major (the rescue); the garden: the morning turns over
P0 = E("people")[0]["t"]; gliss(P0, ["C2", "G2", "C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5"], .09, "harp", .72, 0); drum(P0, .7, 46, .9)
t = P0 + 1.2; i = 0
while t < T["m1"] - .7: gliss(t, [["C4", "E4", "G4", "C5"], ["A3", "C4", "E4", "A4"], ["F3", "A3", "C4", "F4"], ["G3", "B3", "D4", "G4"]][i % 4], .15, "harp", .46, (-1) ** i * .25); n(t, "kalimba", ["E5", "C5", "A4", "D5"][i % 4], None, .28, .3); t += 1.3; i += 1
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
bed("sfx/birds.wav", 0, tm("a1") - .2, .9); bed("sfx/birds.wav", tm("a2"), S[2] - .3, .6); bed("sfx/birds.wav", P0, DUR, 1.1)
shim, rum, wh, bell, steps = load("sfx/shimmer.wav"), load("sfx/rumble.wav"), load("sfx/whoosh.wav"), load("sfx/bell.wav"), load("sfx/steps.wav")
_n = int(.5 * SR); _e = np.sin(np.linspace(0, np.pi, _n)) ** 1.5; slide = (sosfilt(butter(2, [1800, 7000], 'band', fs=SR, output='sos'), np.random.default_rng(8).standard_normal(_n)) * _e * .25).astype(np.float32)
for e in ev["ev"]:
    ty = e["type"]
    if ty == "kingdom": put(fx, fade(shim[: int(1.8 * SR)], .05, .9), e["t"], .7, 0)
    if ty == "days": put(fx, fade(shim[: int((e["d"] + .3) * SR)], .1, .5), e["t"], .5, .2)
    if ty == "law": put(fx, X.thump(.8, 44).astype(np.float32), e["t"], .8)
    if ty == "bike": put(fx, fade(bell[: int(1.6 * SR)], .01, .6), e["t"] + .25, .55, -.3); put(fx, wh, e["t"], .3)
    if ty == "bangles": put(fx, fade(shim[: int(1.2 * SR)], .05, .6), e["t"], .5, .3)
    if ty == "pop": put(fx, fade(shim[: int(.7 * SR)], .03, .4), e["t"], .35, .2)
    if ty == "found": put(fx, fade(rum, .05, 1.0), e["t"], .7); put(fx, X.thump(.9, 40).astype(np.float32), e["t"], .9)
    if ty == "steps": put(fx, fade(steps[: int(min(e["d"], len(steps) / SR - .01) * SR)], .02, .3), e["t"], .5)
    if ty == "threat": put(fx, X.thump(.8, 40).astype(np.float32), e["t"] + .1, .8)
    if ty == "garden": put(fx, fade(shim[: int(2.2 * SR)], .05, 1.0), e["t"], .8, 0)
    if ty == "sprout": put(fx, fade(shim[: int(1.1 * SR)], .05, .6), e["t"], .5, .3)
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
