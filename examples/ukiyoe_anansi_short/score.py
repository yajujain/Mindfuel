# Original score + foley + voice mix for "Anansi and the Pot of Wisdom". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot.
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
# G pentatonic on kalimba and harp: a bright skipping tune while the wisdom pours in, a sly low line while he hides it,
# a climbing run that trips twice, silence around the son's call, a low string for the rage, a crash, then a wide rising run.
phrase(0.0, ["D5", "E5", "G5", None, "E5", "D5", "B4", None, "D5", "G5", "A5"], .24, "kalimba", .5, .2); drum(0.0, .5, 80, .7)
for k, (p, o) in enumerate([("G2", 0), ("D3", .9), ("G3", 1.8)]): n(.1 + o, "guqin", p, 2.2, .3, -.2 + k * .15, .8)
gliss(T["pull"], ["G3", "B3", "D4", "G4", "B4", "D5"], .07, "harp", .5, 0); drum(T["pull"] + .45, .5, 150, .6)
phrase(T["want"], ["E3", "G3", None, "E3", "A3", None, "G3", "E3"], .26, "kalimba", .48, -.2); n(T["want"], "guqin", "E2", 2.4, .42, 0)
gliss(T["climb"], ["G3", "A3", "B3", "D4", "E4", "G4", "A4", "B4", "D5"], .19, "kalimba", .5, .1)
t = T["climb"]
while t < T["slip"] - .2: drum(t, .32, 100, .55); t += .38
gliss(T["slip"], ["D5", "B4", "G4", "E4", "D4"], .05, "koto", .55, .1); drum(T["slip"] + .28, .5, 90, .7)
gliss(T["slip2"], ["B4", "G4", "E4", "D4", "B3"], .05, "koto", .55, -.1); drum(T["slip2"] + .3, .55, 80, .8); n(T["slip2"] + .35, "guqin", "E2", 1.6, .4, 0)
# the son's call stands alone; one small answer when he is proved right
n(T["right"], "kalimba", "B4", None, .4, .2); n(T["right"] + .5, "kalimba", "G4", None, .36, .2); n(T["right"], "guqin", "G2", 2.2, .36, 0)
for k in range(6): n(T["fury"] + k * .36, "guqin", ["E2", "E2", "F2", "E2", "F2", "Gb2"][k], 1.2, .44 + k * .04, 0); drum(T["fury"] + k * .36, .3 + k * .05, 70, .6)
gliss(T["throw"] + .1, ["E5", "D5", "B4", "A4", "G4", "E4", "D4", "B3", "A3", "G3"], .12, "koto", .5, .1)
drum(T["smash"], .9, 55, 1.0); n(T["smash"], "guqin", "E2", 2.4, .6, 0)
gliss(T["blow"] - .1, ["G3", "B3", "D4", "E4", "G4", "B4", "D5", "E5", "G5", "B5"], .09, "harp", .6, 0); phrase(T["blow"] + .9, ["D5", "E5", "G5", "E5", "D5"], .2, "kalimba", .42, .25)
gliss(T["moral"] + .1, ["G3", "D4", "G4", "B4"], .1, "harp", .5, -.2); gliss(T["question"], ["E3", "B3", "E4", "G4"], .1, "harp", .5, .2); gliss(T["question"] + 1.0, ["C3", "G3", "C4", "E4"], .1, "harp", .46, -.2)
gliss(T["end"] + .2, ["G2", "D3", "G3", "B3", "D4", "G4", "B4", "D5"], .07, "harp", .72, 0); n(T["end"] + .2, "guqin", "G2", None, .62, 0); n(T["end"] + .95, "kalimba", "D5", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g, fi=.8):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, fi), a, g)
bed("sfx/birds.wav", 0, S[1] + .3, .9, .15); bed("sfx/wind.wav", S[1] - .2, S[2] + .3, .5); bed("sfx/birds.wav", S[2] - .3, T["fury"], .6); bed("sfx/wind.wav", T["blow"] - .2, S[3] + 1.5, 1.0, .5); bed("sfx/birds.wav", S[3] - .3, DUR, 1.0)
whoosh, shim, crack = load("sfx/whoosh.wav"), load("sfx/shimmer.wav"), load("sfx/crack.wav")
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "sparkle":
        for k in range(4): put(fx, shim, tt + k * .3, .5 - k * .06, (-1) ** k * .4)
    if ty == "lid": put(fx, X.thump(.4, 160).astype(np.float32), tt + .45, .5, -.3)
    if ty == "tie": put(fx, whoosh, tt, .35, .1)
    if ty == "slip": put(fx, X.whoosh(.35, .7).astype(np.float32), tt, .6, .2); put(fx, X.thump(.5, 110).astype(np.float32), tt + .29, .5, .2)
    if ty == "lift": put(fx, whoosh, tt, .4, .3)
    if ty == "throw": put(fx, X.whoosh(1.3, .7).astype(np.float32), tt + .05, .6, .3)
    if ty == "smash": put(fx, crack, tt, 1.0, .3); put(fx, X.crash(.8).astype(np.float32), tt, .7, .3); put(fx, X.clack(.7, .8).astype(np.float32), tt + .12, .5, .1); put(fx, X.clack(1.2, .6).astype(np.float32), tt + .3, .4, .5)
    if ty == "blow":
        put(fx, X.whoosh(1.6, .6).astype(np.float32), tt, .5, 0)
        for k in range(6): put(fx, shim, tt + .2 + k * .28, .5 - k * .05, -.5 + k * .2)
    if ty == "slide": put(fx, X.whoosh(.5, .5).astype(np.float32), tt + .05, .4)
    if ty == "stamp": put(fx, X.thump(.5, 140).astype(np.float32), tt + .2, .5)
for i, m in enumerate(meta):
    a = load(f"audio/s{i}.wav"); put(vo, sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), a).astype(np.float32), S[i], 1.0)
v = vo[:, 0]; v = X.compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0); vo[:, 0] = vo[:, 1] = v.astype(np.float32)
envl = np.sqrt(np.convolve(v ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), "same")); act = (envl > .02).astype(np.float32); k = int(.35 * SR); sm = np.convolve(act, np.ones(k) / k, "same"); sm = np.maximum(sm, np.convolve(sm, np.ones(k) / k, "same"))
duck = 1 - np.clip(sm * 1.6, 0, 1); gm = 10 ** ((-8 * (1 - duck)) / 20); ga = 10 ** ((-4 * (1 - duck)) / 20)
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
mus *= (.034 / rms(mus)); amb *= (.011 / rms(amb)); vo *= (.11 / rms(vo[np.abs(vo[:, 0]) > .01]))
mix = vo + mus * gm[:, None] + amb * ga[:, None] + fx * .45
mix = np.stack([X.limit(mix[:, 0], .89), X.limit(mix[:, 1], .89)], 1)
mix = mix[: int(DUR * SR)]; k = int(.7 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
sf.write("mix.wav", mix, SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)])
vr, mr = rms(vo[np.abs(vo[:, 0]) > .01]), rms(mus * gm[:, None]); print("voice over ducked music dB", round(20 * np.log10(vr / mr), 1))
