# Original score + foley + voice mix for "The Man Who Cut a Mountain". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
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
# drone: Pa Sa Sa Sa. It stops for her death, and again in the silence before the mountain opens (the turn).
quiet = [(T["lamp"] - .6, T["rise"] + .6), (M(3, 3) + 2.2, T["open"]), (T["m1"] - .5, DUR)]
t = .6
while t < DUR - 3:
    if not any(a < t < b for a, b in quiet):
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", p, 2.6, .32, -.25 + k * .15, .8)
    t += 2.6
# the hook: a question on the koto, then one firm note for the hammer
phrase(.5, ["C3", None, "Eb3", None, "G3", "Ab3"], .55, "koto", .6, -.2); n(T["hook"] + .5, "koto", "C3", None, .7, -.1); drum(T["hook"] + .5, .5, 60, .7)
# the village: a slow line
phrase(S[1] + .6, ["Eb4", "G4", "Ab4", None, "G4", "Eb4", "D4", None, "Eb4", None, "D4", "C4", None, "D4", "Eb4", None, "G4"], .62, "harp", .44, .2)
# she walks up the ridge: a low doubt. Then one small note for the lamp, alone.
phrase(T["wife1"] + 1.2, ["Ab3", "G3", "Db3"], .6, "koto", .6, -.2)
n(T["lamp"], "kalimba", "G5", None, .34, .3); n(T["lamp"] + .1, "guqin", "C2", None, .5, 0)
# he stands up: three rising steps
phrase(T["rise"] + .7, ["C3", "G3", "C4"], .36, "koto", .6, -.2)
# the years: each count climbs a step
for j, p in enumerate(["C4", "Eb4", "G4"]): n(M(3, j), "harp", p, None, .5, .2); n(M(3, j), "guqin", "C2", None, .4, 0)
gliss(M(3, 3), ["C3", "Eb3", "G3", "C4", "Eb4"], .16, "koto", .55, -.1)
# the mountain opens: a rising run in the major, then the morning
gliss(T["open"] + .1, ["C2", "G2", "C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5"], .1, "harp", .72, 0); drum(T["open"], .9, 46, 1.1); drum(T["open"] + .5, .6, 52, .9)
t = T["open"] + 1.6; i = 0
while t < T["m1"] - .6: gliss(t, [["C4", "E4", "G4", "C5"], ["A3", "C4", "E4", "A4"], ["F3", "A3", "C4", "F4"], ["G3", "B3", "D4", "G4"]][i % 4], .16, "harp", .46, (-1) ** i * .25); n(t, "kalimba", ["E5", "C5", "A4", "D5"][i % 4], None, .28, .3); t += 1.5; i += 1
# the moral: one quiet note, then one last chord
n(T["m1"], "harp", "G4", None, .4, .2); gliss(T["m2"], ["C3", "G3", "C4", "E4", "G4", "C5"], .07, "harp", .7, 0); n(T["m2"], "guqin", "C2", None, .6, 0)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x), a, g)
day0, open_ = T["cut0"], T["open"]
bed("sfx/wind.wav", 0, DUR, .7); bed("sfx/crickets.wav", 0, day0 + .5, .7); bed("sfx/crickets.wav", M(3, 3) + 2.6, open_ + .8, .6)
shim, rocks = load("sfx/shimmer.wav"), load("sfx/low.wav")
# paper slide: synthesized, a short band of noise that opens and closes
_n = int(.5 * SR); _e = np.sin(np.linspace(0, np.pi, _n)) ** 1.5; slide = (sosfilt(butter(2, [1800, 7000], 'band', fs=SR, output='sos'), np.random.default_rng(8).standard_normal(_n)) * _e * .25).astype(np.float32)
# hammer on chisel on rock: synthesized (earshot offered a hammer on a nail). A click, a short steel ring, a dull knock of stone under it.
def clang(seed):
    r = np.random.default_rng(seed); L = int(.5 * SR); tt = np.arange(L) / SR; x = np.zeros(L)
    for f, a_, d in [(2150, .5, .05), (3370, .4, .04), (5230, .3, .03), (7410, .18, .02)]: x += a_ * np.sin(2 * np.pi * f * (1 + r.uniform(-.03, .03)) * tt) * np.exp(-tt / d)
    x += sosfilt(butter(2, [2500, 9000], 'band', fs=SR, output='sos'), r.standard_normal(L)) * np.exp(-tt / .006) * .9
    x += np.sin(2 * np.pi * 150 * tt) * np.exp(-tt / .04) * .7
    return (x * .5).astype(np.float32)
ci = 0
for e in ev["ev"]:
    g = e.get("g", 1)
    if e["type"] == "clang": put(fx, clang(ci), e["t"], .5 * g, .15); ci += 1
    if e["type"] == "rumble": put(fx, X.thump(.9, 40).astype(np.float32), e["t"], 1.0); put(fx, fade(rocks, .02, 1.2), e["t"], .8)
    if e["type"] in ("shimmer", "chime"): put(fx, fade(shim, .05, .3), e["t"], .9 if e["type"] == "shimmer" else .5, .3)
    if e["type"] == "strip": put(fx, slide, e["t"], .5, -.3)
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
sf.write("mix.wav", mix[: int(DUR * SR)], SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)], "rms", [round(20 * np.log10(rms(b)), 1) for b in (vo, mus, amb, fx)])
