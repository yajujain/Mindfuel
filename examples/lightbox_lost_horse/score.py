# Original score + foley + voice mix for "The Old Man Who Lost His Horse". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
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
M = lambda i, j: S[i] + meta[i]["marks"][j]["start"]
ME = lambda i, j: S[i] + meta[i]["marks"][j]["end"]
# drone: Pa Sa Sa Sa; drops out before the turn (the ten lights) and comes back when father and son are safe
quiet = [(M(2, 2) - .3, M(2, 3) - .5), (T["fall"] + .2, T["fall"] + 4.5), (T["ten"] - 1.2, T["lived"] - .3)]
t = .9
while t < DUR - 3:
    if not any(a < t < b for a, b in quiet):
        dark = S[5] <= t < T["lived"] or S[2] + 1 < t < T["morn"] - 1
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", "Db2" if dark and k == 3 else p, 2.6, .32, -.25 + k * .15, .8)
    t += 2.6
def hooves(t0, d, g=1.0, many=False):
    t = t0; i = 0
    while t < t0 + d:
        fadeg = min(1, (t - t0) / .4 + .3) * min(1, (t0 + d - t) / .5 + .2)
        for k, (o, f) in enumerate([(0, 120), (.085, 105), (.17, 88)]): put(fx, X.thump(.5 + .2 * (k == 2), f).astype(np.float32), t + o, .8 * g * fadeg, -.5 + (t - t0) / d)
        if many: put(fx, X.thump(.4, 96).astype(np.float32), t + .21, .5 * g * fadeg, .3); put(fx, X.thump(.4, 132).astype(np.float32), t + .29, .45 * g * fadeg, -.2)
        t += .34; i += 1
# the hook: a question over almost nothing, then the horse goes
phrase(.6, ["A4", None, "G4", None, "E4", None, "D4"], .8, "koto", .5, -.2)
n(M(0, 1) + .2, "harp", "A5", None, .34, .3, harmonic=True)
phrase(T["hookRun"], ["C3", "Db3", "C3", "G2"], .5, "koto", .62, -.2)
n(M(0, 3) + .3, "harp", "E5", None, .34, .3, harmonic=True); n(M(0, 3) + 1.4, "harp", "A5", None, .3, .3, harmonic=True)
# the homestead: a walking pentatonic figure, a hand drum
t = S[1] + .5; i = 0
while t < S[2] - 1.2: drum(t, .34 if i % 2 else .46, 96, .7); n(t + .32, "harp", ["E4", "G4", "A4", "G4", "E4", "D4", "E4", "G4", "A4", "C5", "A4", "G4"][i % 12], None, .4, .3); t += .64; i += 1
gliss(M(1, 2), ["C4", "D4", "E4", "G4", "A4", "C5"], .1, "kalimba", .34, -.3)
# the night: sparse, a low string when the horse breaks loose
phrase(S[2] + .8, ["A4", None, None, "E4", None, None, "D4"], .9, "harp", .4, .2)
n(T["loose"], "guqin", "Db2", 4, .62, 0); phrase(T["run"], ["Ab3", "G3", "Db3", "C3"], .45, "koto", .62, -.2)
n(M(2, 2), "guqin", "C2", 4, .5, 0)
# morning, and each visit of the neighbours: a quick bright patter
gliss(T["morn"] - .6, ["C4", "E4", "G4", "A4", "C5"], .12, "harp", .46, .2)
for sc, (pj, a, b) in {2: (4, 6, 8), 3: (6, 8, 10), 4: (5, 7, 9)}.items():
    t = M(sc, pj - 1); i = 0
    while t < ME(sc, pj): n(t, "kalimba", (["E5", "G5", "A5", "G5"] if sc != 4 else ["E5", "D5", "C5", "D5"])[i % 4], None, .3, -.3 + .2 * (i % 3)); drum(t, .25, 150, .4); t += .26; i += 1
    # the old man's answer: the same three slow notes every time, and a still harmonic on "Who can say?"
    for j, p in zip(range(a, b + 1), ["A3", "G3", "E3"]): n(M(sc, j), "guqin", p, 3.5, .56, -.1)
    n(M(sc, a + 1) + .3, "harp", "E5", None, .36, .3, harmonic=True); n(M(sc, a + 1) + 1.0, "harp", "A5", None, .3, .35, harmonic=True)
    n(ME(sc, b) - .3, "guqin", ["C3", "Db2", "C3"][sc - 2], 4, .5, 0)
# months go by; the horse comes home on a rising run
phrase(S[3] + .5, ["E4", None, "D4", None, "C4", None, "A3"], .62, "harp", .4, .2)
gliss(T["back"] + .4, ["C3", "G3", "C4", "E4", "G4", "A4", "C5", "E5"], .09, "harp", .6, .1)
t = T["herd"]; i = 0
while t < M(3, 5) - .3: gliss(t, [["C4", "E4", "G4", "C5"], ["A3", "C4", "E4", "A4"]][i % 2], .12, "harp", .44, (-1) ** i * .25); t += 1.3; i += 1
# the son rides: a pulse that speeds up, and stops dead
t = T["ride"]; i = 0; step = .5
while t < T["fall"] - .2: drum(t, .42, 90, .7); n(t + step / 2, "koto", ["E4", "G4", "A4", "C5", "A4", "G4"][i % 6], None, .5, .2); t += step; step = max(.24, step * .96); i += 1
n(T["fall"] + .55, "guqin", "Db2", 5, .7, 0); n(T["fall"] + .6, "koto", "Ab2", None, .6, -.2)
phrase(M(4, 3) + .3, ["Ab3", None, "G3", None, None, "Db3"], .7, "koto", .46, -.2)
# war: a gong, a marching drum, a roll under the battle
phrase(S[5] + .5, ["Db3", None, None, "C3"], .8, "koto", .5, -.2)
t = T["march"]
while t < T["battle"]: drum(t, .6, 62, .9); drum(t + .35, .35, 62, .6); t += .7
t = T["battle"]; i = 0
while t < T["ten"] - 1.2: drum(t, .7, 58, 1.0); n(t + .2, "koto", ["Db3", "C3", "Ab2", "C3"][i % 4], None, .62, -.2); t += .42; i += 1
# the ten lights: one small note each as they are lit, one lower as each goes out, then nothing
lit = [e["t"] for e in ev["ev"] if e["type"] == "light"]; out = [e["t"] for e in ev["ev"] if e["type"] == "out"]
for k, tt in enumerate(lit): n(tt, "kalimba", ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6", "A6"][k], None, .3, -.4 + k * .09)
for k, tt in enumerate(out): n(tt, "guqin", ["A3", "G3", "E3", "D3", "C3", "A2", "G2", "E2", "D2"][k], 2.5, .42, .4 - k * .09); put(fx, X.thump(.35, 70).astype(np.float32), tt, .5)
n(M(5, 8) + .4, "harp", "E5", None, .34, .3, harmonic=True)
# father and son lived: warmth comes back
gliss(T["lived"], ["C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5"], .1, "harp", .62, .1)
t = T["lived"] + 1.4; i = 0
while t < S[6] + 12: gliss(t, [["C4", "E4", "G4", "C5"], ["A3", "C4", "E4", "A4"], ["F3", "A3", "C4", "F4"], ["G3", "B3", "D4", "G4"]][i % 4], .16, "harp", .44, (-1) ** i * .25); n(t, "kalimba", ["E5", "C5", "A4", "D5"][i % 4], None, .26, .3); t += 1.6; i += 1
# the moral: a calm line and one last chord
phrase(T["pull"], ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4"], .62, "harp", .44, .2)
gliss(T["moral"], ["C3", "G3", "C4", "E4", "G4", "C5"], .07, "harp", .7, 0); n(T["moral"], "guqin", "C2", None, .6, 0)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = int(fi * SR), int(fo * SR); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x), a, g)
bed("sfx/crickets.wav", 0, S[1] + .4, .8); bed("sfx/wind.wav", 0, S[1] + .4, .45)
bed("sfx/birds.wav", S[1] - .3, S[2] + .6, .6); bed("sfx/wind.wav", S[1] - .3, S[2] + .6, .5)
bed("sfx/crickets.wav", S[2] - .4, T["morn"], .8); bed("sfx/wind.wav", S[2] - .4, T["morn"], .4)
bed("sfx/birds.wav", T["morn"] - 1.2, S[5] + .3, .6); bed("sfx/wind.wav", T["morn"] - 1.2, S[5] + .3, .45)
bed("sfx/wind.wav", S[5] - .3, T["lived"] + 1, .9); bed("sfx/birds.wav", T["lived"] - .3, DUR, .8)
whoosh, slide, shim, neigh, gong, roll, thud = [load(f"sfx/{f}.wav") for f in ("whoosh", "slide", "shimmer", "neigh", "gong", "roll", "thud")]
for e in ev["ev"]:
    ty, tt = e["type"], e["t"]
    if ty == "gallop": hooves(tt, e["d"], e.get("g", 1), bool(e.get("many")))
    if ty == "rear": put(fx, neigh, tt - .2, .55, -.2)
    if ty == "fall": put(fx, thud, tt - .6, .8); put(fx, X.thump(.9, 55).astype(np.float32), tt, 1.0)
    if ty == "war": put(fx, gong, tt - .1, .8); put(fx, whoosh, tt - .5, .4)
    if ty == "battle": put(fx, fade(roll[: int(3.0 * SR)], .3, .8), tt - .3, .6)
    if ty == "dawn": put(fx, fade(np.tile(shim, 3)[: int(3.5 * SR)], .5, 1.5), tt, .45)
    if ty == "strip": put(fx, slide, tt, .5, -.4)
    if ty == "pull": put(fx, X.whoosh(1.2, .5).astype(np.float32), tt, .3)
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
