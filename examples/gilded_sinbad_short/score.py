# Original score + foley + voice mix for "Sinbad and the Island That Woke Up". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot.
# Hijaz colour on D: a winding line by the fire, silence and a low string when the island wakes, a hand drum for the captain, a falling run for the dive, D major for the rescue.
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
# by the fire: drone and a winding line from the first instant; it stops before the island wakes
for k, (p, o) in enumerate([("D2", 0), ("A2", .5), ("D3", 1.0)]): n(.02 + o, "guqin", p, 2.8, .34, -.2 + k * .2, .8)
phrase(.05, ["D4", "F#4", "G4", "A4", "G4", "F#4", "Eb4", "D4", None, "A3", "D4"], .25, "koto", .52, .2)
# the island wakes: one low dark chord out of silence
drum(T["wake"], 1.0, 46, 1.2); gliss(T["wake"], ["D2", "A2", "Eb3", "A3", "Eb4"], .05, "koto", .75, -.1)
t = S[1] + .2
while t < T["rise"] - .3: drum(t, .7, 52, .9); n(t + .4, "koto", ["D3", "Eb3"][int(t * 2) % 2], None, .5, -.2); t += .8
# the whale rises: the scale climbs
up = ["D3", "Eb3", "F#3", "G3", "A3", "Bb3", "C4", "D4", "Eb4", "F#4", "G4", "A4", "Bb4", "C5", "D5"]; d = 1.9 / len(up)
drum(T["rise"], .9, 50, 1.1)
for i, p in enumerate(up): n(T["rise"] + .1 + i * d, "koto", p, None, .42 + i * .02, -.3 + i * .04); (i % 2 == 0) and n(T["rise"] + .1 + i * d, "harp", p, None, .3, .3)
drum(T["rise"] + 2.0, 1.0, 44, 1.2); gliss(T["rise"] + 2.0, ["D2", "A2", "D3", "F#3", "A3", "Eb4"], .05, "koto", .7, 0)
t = T["trees"]
while t < S[2] - .4: n(t, "koto", "D3", None, .5, -.2); n(t + .35, "koto", "Eb4", None, .4, .2); n(t + .7, "koto", "D4", None, .4, .2); t += 1.05
# the captain: a quick hand drum, an urgent line
beat(T["capt"] + .05, T["late"] - .25, .2, .8); phrase(T["capt"] + .1, ["A4", "Bb4", "A4", None, "A4", "Bb4", "C5", "Bb4"], .2, "koto", .55, .25)
# too late: silence, one low string
n(T["late"] + .15, "guqin", "Eb2", 3, .65, 0)
# it feels the fire: a trembling low string, then the run falls into the sea
t = T["feel"]
while t < T["dive"] - .5: n(t, "koto", "D3", None, .45, -.2); n(t + .11, "koto", "Eb3", None, .4, .2); t += .22
dn = up[::-1]; d = 1.3 / len(dn)
for i, p in enumerate(dn): n(T["dive"] - .45 + i * d, "koto", p, None, .62 - i * .015, .3 - i * .04)
drum(T["dive"] + .3, 1.0, 44, 1.3); drum(T["dive"] + .9, .8, 40, 1.1)
# the sea swallows everything: almost nothing
n(S[3] + .3, "guqin", "D2", 3.2, .5, 0); n(S[3] + 1.5, "guqin", "A2", 2.5, .35, .1)
# the rescue: a rising run, then D major, warm
gliss(T["tub"] - .1, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"], .08, "harp", .66, 0)
t = T["tub"] + 1.0; i = 0
while t < END - 1.2: gliss(t, [["D4", "F#4", "A4", "D5"], ["B3", "D4", "F#4", "B4"], ["G3", "B3", "D4", "G4"], ["A3", "C#4", "E4", "A4"]][i % 4], .15, "harp", .46, (-1) ** i * .25); n(t, "kalimba", ["F#5", "D5", "B4", "E5"][i % 4], None, .28, .3); t += 1.45; i += 1
# the landing: one full chord after the last word, left to ring
gliss(END + .3, ["D3", "A3", "D4", "F#4", "A4", "D5"], .06, "harp", .72, 0); n(END + .3, "guqin", "D2", None, .6, 0)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = min(len(a), int(fi * SR)), min(len(a), int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g, fi=.8):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, fi), a, g)
bed("sfx/sea.wav", 0, DUR, 1.0, .05); bed("sfx/fire.wav", 0, T["dive"] + .6, .8, .05); bed("sfx/wind.wav", T["rise"], T["tub"], .5)
whoosh, shim, rum, splash = [load(f"sfx/{f}.wav") for f in ("whoosh", "shimmer", "rumble", "splash")]
rumL = np.tile(rum, 4)
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "fire": put(fx, fade(load("sfx/crack.wav"), .01, .5), tt, .5, .2)
    if ty == "wake": put(fx, fade(rumL[: int(1.8 * SR)], .02, .9), tt, .8); put(fx, whoosh, tt - .2, .5)
    if ty == "rise": put(fx, fade(rumL[: int(3.0 * SR)], .1, 1.2), tt, .8); put(fx, fade(splash, .01, .6), tt + .3, .7, -.3); put(fx, fade(splash, .01, .6), tt + .9, .6, .3)
    if ty == "spout": put(fx, fade(np.tile(X.whoosh(1.6, .5).astype(np.float32), 2)[: int(1.6 * SR)], .2, .8), tt, .5, -.2)
    if ty == "shudder": put(fx, fade(rumL[: int(1.6 * SR)], .1, .5), tt, .6)
    if ty == "dive": put(fx, whoosh, tt - .1, .6); put(fx, fade(splash, .005, .7), tt + .3, 1.0); put(fx, fade(splash, .005, .7), tt + .85, .8, .3); put(fx, fade(rumL[: int(2.6 * SR)], .02, 1.4), tt + .2, .8)
    if ty == "under": put(fx, fade(splash, .01, .8), tt, .5, .3)
    if ty == "shimmer": put(fx, fade(shim, .01, .5), tt, .5)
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
