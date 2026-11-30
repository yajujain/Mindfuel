# Original score + foley + voice mix for "Yudhishthira and the Yaksha". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
import sys, json, numpy as np, soundfile as sf, soxr
import os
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
def phrase(t0, notes, step, pre="harp", vel=.5, pan=.15):
    for i, p in enumerate(notes):
        if p: n(t0 + i * step, pre, p, None, vel, pan)
def gliss(t0, notes, gap=.07, pre="harp", vel=.5, pan=.2):
    for i, p in enumerate(notes): n(t0 + i * gap, pre, p, None, vel * (1 - .03 * i), pan)
# drone: Pa Sa Sa Sa; drops out for the falls and the long questions
quiet = [(T["nFall"] - .2, T["nFall"] + 2.2), (T["stars"] - 6.5, T["stars"] + 7.5)]
t = .9
while t < DUR - 3:
    if not any(a < t < b for a, b in quiet):
        dark = S[5] <= t < T["reveal"]
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", "Db2" if dark and k == 3 and int(t) % 2 else p, 2.6, .32, -.25 + k * .15, .8)
    t += 2.6
# the hook: four falls, then a still note
phrase(.6, ["C3", None, "Db3", None, "C3"], .8, "koto", .66, -.2)
for e in ev["ev"]:
    if e["type"] == "fall": drum(e["t"], .85 * e.get("g", 1), 58, 1.0)
n(S[0] + meta[0]["marks"][3]["start"], "harp", "A5", None, .36, .3, harmonic=True); n(S[0] + meta[0]["marks"][3]["start"] + .9, "harp", "E5", None, .32, .3, harmonic=True)
# the forest: a walking figure, a hand drum
t = S[1] + .5; i = 0
while t < S[2] - .8: drum(t, .34 if i % 2 else .46, 96, .7); n(t + .32, "harp", ["E4", "G4", "A4", "G4", "E4", "D4", "E4", "G4"][i % 8], None, .4, .3); t += .64; i += 1
gliss(S[1] + meta[1]["marks"][2]["start"], ["C5", "D5", "E5", "G5", "A5", "C6"], .09, "kalimba", .34, -.3)
# Nakula at the lake: sparse, then the voice
phrase(S[2] + .6, ["G4", None, "A4", None, "E4", None, None, "D4"], .9, "harp", .44, .2)
for k in range(5): n(T["voice"] + k * .55, "harp", ["A5", "E5", "A5", "D5", "A5"][k], None, .3, .35 - k * .15, harmonic=True)
n(T["voice"], "guqin", "Db2", 4, .6, 0)
# the other three: a falling phrase before each fall
for tf in (T["sFall"], T["aFall"], T["bFall"]): phrase(tf - 1.5, ["Ab3", "G3", "Db3"], .45, "koto", .62, -.2)
phrase(S[3] + meta[3]["marks"][3]["start"] + .3, ["C3", None, None, "G2"], .9, "koto", .5, -.2)
# Yudhishthira: a slow pentatonic line that stops with him
phrase(S[4] + .6, ["E4", "G4", "A4", None, "G4", "E4", "D4", None, "E4", "G4"], .62, "harp", .46, .2)
# the Yaksha rises; each question a low string, each answer a bright one
gliss(T["rise"], ["C2", "G2", "Db3", "Ab3", "Db4"], .22, "koto", .7, -.1); drum(T["rise"], .9, 46, 1.1)
for k, ta in enumerate(T["ans"]):
    q = S[5] + meta[5]["marks"][2 + k * 2]["start"]; n(q, "koto", ["C3", "Db3", "C3", "Ab2"][k], None, .6, -.25)
    for d, p in enumerate([["C4", "G4"], ["E4", "A4"], ["G4", "C5"], ["C5", "E5"]][k]): n(ta + d * .12, "harp", p, None, .56, .25); n(ta + .12, "kalimba", ["C5", "E5", "G5", "C6"][k], None, .32, -.2)
# the greatest wonder: almost nothing
for k, tt in enumerate([S[6] + .8, S[6] + 4.2, T["stars"], T["stars"] + 2.2, T["stars"] + 4.6]): n(tt, "harp", ["A5", "E5", "A5", "G5", "E5"][k], None, .32, (-1) ** k * .3, harmonic=True)
# the choice: a pulse, then warmth when he picks Nakula
t = T["choose"]; i = 0
while t < T["pick"] - .4: drum(t, .4, 84, .7); n(t + .35, "koto", ["C3", "Db3"][i % 2], None, .46, -.2); t += .7; i += 1
gliss(T["pick"], ["C3", "G3", "C4", "E4", "G4"], .06, "harp", .6, 0); phrase(T["pick"] + 1.6, ["E4", "G4", "A4", None, "G4", None, "E4"], .6, "harp", .44, .2)
# the reveal and the dawn
gliss(T["reveal"], ["C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5"], .09, "harp", .62, .1)
t = T["dawn0"]; i = 0
while t < S[9] - .6: gliss(t, [["C4", "E4", "G4", "C5"], ["A3", "C4", "E4", "A4"], ["F3", "A3", "C4", "F4"], ["G3", "B3", "D4", "G4"]][i % 4], .16, "harp", .46, (-1) ** i * .25); n(t, "kalimba", ["E5", "C5", "A4", "D5"][i % 4], None, .28, .3); t += 1.5; i += 1
# the moral: a calm line and one last chord
phrase(S[9] + .6, ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4"], .62, "harp", .44, .2)
gliss(T["moral"], ["C3", "G3", "C4", "E4", "G4", "C5"], .07, "harp", .7, 0); n(T["moral"], "guqin", "C2", None, .6, 0)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = int(fi * SR), int(fo * SR); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x), a, g)
bed("sfx/crickets.wav", 0, S[1] + .5, .8); bed("sfx/lake.wav", 0, S[1] + .5, .5); bed("sfx/wind.wav", S[1] - .5, S[2] + .5, .7); bed("sfx/birds.wav", S[1] - .5, S[2] + .5, .5)
bed("sfx/crickets.wav", S[2] - .5, T["dawn1"], .8); bed("sfx/lake.wav", S[2] - .5, T["pull"] + 2, .5); bed("sfx/birds.wav", T["dawn0"], DUR, .8)
whoosh, slide, shim = load("sfx/whoosh.wav"), load("sfx/slide.wav"), load("sfx/shimmer.wav")
for e in ev["ev"]:
    if e["type"] == "voice": put(fx, fade(shim[: int(3.2 * SR)], .3, 1.2), e["t"], .6 * e.get("g", 1), .3)
    if e["type"] == "rise": put(fx, whoosh, e["t"] - .3, .55); put(fx, fade(shim[: int(4 * SR)], .5, 1.5), e["t"], .5)
    if e["type"] == "strip": put(fx, slide, e["t"], .5, -.4)
    if e["type"] == "pull": put(fx, X.whoosh(1.2, .5).astype(np.float32), e["t"], .3)
for i, m in enumerate(meta):
    a = load(f"audio/s{i}.wav"); put(vo, sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), a).astype(np.float32), S[i], 1.0)
v = vo[:, 0]; v = X.compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0); vo[:, 0] = vo[:, 1] = v.astype(np.float32)
envl = np.sqrt(np.convolve(v ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), "same")); act = (envl > .02).astype(np.float32); k = int(.35 * SR); sm = np.convolve(act, np.ones(k) / k, "same"); sm = np.maximum(sm, np.convolve(sm, np.ones(k) / k, "same"))
duck = 1 - np.clip(sm * 1.6, 0, 1); gm = 10 ** ((-8 * (1 - duck)) / 20); ga = 10 ** ((-4 * (1 - duck)) / 20)
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
mus *= (.05 / rms(mus)); amb *= (.011 / rms(amb)); vo *= (.11 / rms(vo[np.abs(vo[:, 0]) > .01]))
mix = vo + mus * gm[:, None] + amb * ga[:, None] + fx * .45
mix = np.stack([X.limit(mix[:, 0], .89), X.limit(mix[:, 1], .89)], 1)
sf.write("mix.wav", mix[: int(DUR * SR)], SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)])
