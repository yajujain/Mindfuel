# Original score + foley + voice mix for "The Tortoise and the Geese". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot.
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
# G pentatonic, light: a floating tune in the sky, a dry low string at the lake, a climbing run for the take-off,
# the tune stops before the tortoise speaks, one falling line for the fall, one full chord to land on.
phrase(0.0, ["D5", "B4", "G4", None, "A4", "B4", "D5", None, "E5", "D5", "B4"], .26, "koto", .52, .2); drum(0.0, .5, 80, .7)
for k, (p, o) in enumerate([("G2", 0), ("D3", .9), ("G3", 1.8), ("D3", 2.7)]): n(.1 + o, "guqin", p, 2.4, .3, -.2 + k * .15, .8)
gliss(T["pull"], ["G3", "B3", "D4", "G4", "B4", "D5"], .07, "harp", .5, 0)
# the dry lake: slow, low, minor colour
phrase(S[1] + .1, ["E3", None, "G3", "E3", None, "D3"], .42, "guqin", .5, -.2); n(S[1] + .2, "guqin", "E2", 2.6, .45, 0)
phrase(T["geese"], ["G4", "A4", "B4", "D5", "B4", "D5", "E5"], .22, "koto", .48, .25); drum(T["geese"] + .9, .45, 110, .6)
n(T["say"], "guqin", "G2", 2.4, .45, 0); n(T["say"] + 1.3, "guqin", "D3", 2.0, .42, .1); drum(T["bite"], .5, 180, .6); n(T["bite"], "kalimba", "D5", None, .4, .2)
# up they fly: rising run and a skipping tune over a soft pulse
gliss(T["up"] - .15, ["G3", "B3", "D4", "E4", "G4", "B4", "D5", "E5", "G5"], .06, "harp", .62, 0)
phrase(T["up"] + .5, ["D5", "E5", "G5", "E5", "D5", "B4"], .22, "koto", .5, .2)
t = T["up"] + .3
while t < T["look"] + 1.6: drum(t, .34, 95, .6); t += .44
phrase(T["look"], ["B4", "D5", "B4", "D5", "E5", "D5"], .2, "kalimba", .4, -.25)
# "could not stay quiet": the tune thins to single low notes, then nothing
n(T["quiet"], "guqin", "E2", 2.6, .5, 0); n(T["quiet"] + 1.0, "guqin", "Eb3", 2.0, .4, .1)
# the fall: one descending line, a soft low end
gliss(T["drop"] + .05, ["E5", "D5", "B4", "A4", "G4", "E4", "D4", "B3", "A3", "G3"], .11, "koto", .5, .1)
n(T["drop"] + 1.2, "guqin", "E2", 3.0, .6, 0); drum(T["drop"] + 1.2, .6, 58, .9)
# moral and question, then the landing chord
gliss(T["moral"] + .1, ["G3", "D4", "G4", "B4"], .1, "harp", .5, -.2); gliss(T["question"], ["E3", "B3", "E4", "G4"], .1, "harp", .5, .2); gliss(T["question"] + 1.0, ["C3", "G3", "C4", "E4"], .1, "harp", .46, -.2)
gliss(T["end"] + .2, ["G2", "D3", "G3", "B3", "D4", "G4", "B4", "D5"], .07, "harp", .72, 0); n(T["end"] + .2, "guqin", "G2", None, .62, 0); n(T["end"] + .95, "kalimba", "D5", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g, fi=.8):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, fi), a, g)
bed("sfx/wind.wav", 0, S[1] + .3, 1.0, .15); bed("sfx/wind.wav", S[1] - .2, S[2] + .3, .45); bed("sfx/wind.wav", S[2] - .3, S[3] + .3, .8); bed("sfx/birds.wav", S[2] + 1.0, T["quiet"] + .5, .7); bed("sfx/birds.wav", S[3] - .3, DUR, 1.0)
whoosh, shim = load("sfx/whoosh.wav"), load("sfx/shimmer.wav")
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "flap":
        for k in range(3): put(fx, whoosh, tt + k * .24, .5 - k * .1, (-1) ** k * .3)
    if ty == "land": put(fx, whoosh, tt - .2, .4, .3); put(fx, X.thump(.4, 120).astype(np.float32), tt, .5, .3)
    if ty == "slide": put(fx, X.whoosh(.5, .5).astype(np.float32), tt + .05, .4)
    if ty == "fall": put(fx, X.whoosh(1.1, .7).astype(np.float32), tt + .05, .6)
    if ty == "stamp": put(fx, X.thump(.5, 140).astype(np.float32), tt + .2, .5)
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
vr, mr = rms(vo[np.abs(vo[:, 0]) > .01]), rms(mus * gm[:, None]); print("voice over ducked music dB", round(20 * np.log10(vr / mr), 1))
