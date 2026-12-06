# Original score + foley + voice mix for "Arjuna and the Bird's Eye". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot.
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
def beat(t0, t1, step=.3, g=.7):   # maqsum-like hand drum: dum tek . tek dum . tek .
    t, i = t0, 0
    while t < t1:
        k = "DT.TD.T."[i % 8]
        if k == "D": drum(t, .55, 78, g)
        if k == "T": drum(t, .3, 190, g * .7)
        t += step; i += 1
# bright D major: a skipping plucked tune for the test, a low string for the teacher, silence before Arjuna, a rising run for the shot
phrase(0.0, ["D4", "F#4", "A4", None, "B4", "A4", "F#4", None], .2, "koto", .55, .2); drum(0.0, .55, 80, .8)
gliss(T["aim"] - .1, ["D3", "A3", "D4", "F#4", "A4", "D5"], .07, "harp", .6, 0); n(T["aim"] + .9, "guqin", "D2", 2.0, .5, 0)
t = S[1]
while t < T["aside"] - .6:
    for k, (p, o) in enumerate([("D2", 0), ("A2", .8), ("D3", 1.6)]): n(t + o, "guqin", p, 2.4, .3, -.2 + k * .2, .8)
    t += 2.4
beat(S[1] + .1, T["ask"] - .2, .3, .5); phrase(S[1] + .2, ["A4", "B4", "D5", "B4", "A4", "F#4"], .3, "koto", .46, .2)
n(T["ask"], "guqin", "A2", 2.2, .5, -.1); n(T["ask"] + 1.0, "guqin", "D2", 2.0, .5, .1)                     # the teacher's question: low strings
for i, e in enumerate([e for e in ev["ev"] if e["type"] == "pop"]): n(e["t"], "kalimba", ["A4", "D5", "F#5"][i], None, .46, (-1 + i) * .3)
beat(S[2] + .1, T["aside"] - .3, .25, .45)
n(T["aside"], "guqin", "D2", 2.4, .7, 0); drum(T["aside"], .8, 60, 1.0)                                       # "Stand aside": one low string, then the tune droops
phrase(T["failed"], ["F4", None, "E4", None, "D4", None, "A3"], .3, "koto", .44, -.2)
# silence before Arjuna; then single clear notes, held breath, the release, the hit
n(T["came"] + .1, "harp", "A4", None, .45, .2, harmonic=True); n(T["came"] + .9, "harp", "D5", None, .45, -.2, harmonic=True)
n(T["eye"], "guqin", "D2", 2.6, .55, 0); n(T["eye"] + .6, "kalimba", "A5", None, .36, .3); n(T["eye"] + 1.2, "kalimba", "A5", None, .3, -.3)
n(T["release"], "guqin", "D3", .5, .9, 0); n(T["release"] + .02, "koto", "A2", .4, .8, .2)                    # the bowstring
drum(T["hit"], 1.0, 110, 1.2); drum(T["hit"], .9, 52, 1.2); gliss(T["hit"] + .03, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .05, "harp", .74, 0); gliss(T["hit"] + .7, ["A5", "F#5", "D5", "A4"], .1, "kalimba", .4, .3)
gliss(T["end"] + .25, ["D3", "A3", "D4", "F#4", "A4", "D5"], .08, "harp", .7, 0); n(T["end"] + .25, "guqin", "D2", None, .6, 0); n(T["end"] + 1.0, "kalimba", "A5", None, .3, .3)
for i, tt in enumerate([T["moral"], T["moral"] + 1.15, T["question"], T["question"] + .75]): gliss(tt, [["D4", "F#4", "A4", "D5"], ["B3", "D4", "F#4", "B4"], ["G3", "B3", "D4", "G4"], ["A3", "C#4", "E4", "A4"]][i], .12, "harp", .5, (-1) ** i * .25)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = int(fi * SR), int(fo * SR); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x), a, g)
bed("sfx/birds.wav", 0, DUR, 1.0)
whoosh, shim = load("sfx/whoosh.wav"), load("sfx/shimmer.wav")
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "gold": put(fx, fade(shim, .05, .2), tt + .1, .5, .2)
    if ty == "eye": put(fx, fade(shim, .05, .2), tt + .5, .5, 0)
    if ty == "release": put(fx, whoosh, tt - .05, .9, -.2)
    if ty == "hit": put(fx, fade(shim, .05, .2), tt + .05, .8, .2); put(fx, fade(shim, .05, .2), tt + .5, .5, -.2)
for i, m in enumerate(meta):
    a = load(f"audio/s{i}.wav"); put(vo, sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), a).astype(np.float32), S[i], 1.0)
v = vo[:, 0]; v = X.compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0); vo[:, 0] = vo[:, 1] = v.astype(np.float32)
envl = np.sqrt(np.convolve(v ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), "same")); act = (envl > .02).astype(np.float32); k = int(.35 * SR); sm = np.convolve(act, np.ones(k) / k, "same"); sm = np.maximum(sm, np.convolve(sm, np.ones(k) / k, "same"))
duck = 1 - np.clip(sm * 1.6, 0, 1); gm = 10 ** ((-8 * (1 - duck)) / 20); ga = 10 ** ((-4 * (1 - duck)) / 20)
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
mus *= (.05 / rms(mus)); amb *= (.011 / rms(amb)); vo *= (.11 / rms(vo[np.abs(vo[:, 0]) > .01]))
mix = vo + mus * gm[:, None] + amb * ga[:, None] + fx * .45
mix = np.stack([X.limit(mix[:, 0], .89), X.limit(mix[:, 1], .89)], 1)
mix = mix[: int(DUR * SR)]; k = int(.7 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
sf.write("mix.wav", mix, SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)])
