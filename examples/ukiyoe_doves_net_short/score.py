# Original score + foley + voice mix for "The Doves and the Net". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot.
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
# G pentatonic: a tense little tune over the trapped flock, a skipping tune for the rice, a low string when the net falls,
# an anxious figure while they pull, silence before the king's word, drums and a rising run as the net lifts, one full chord to land on.
phrase(0.0, ["E4", "G4", "E4", None, "D4", "E4", "G4", None, "A4", "G4", "E4"], .24, "kalimba", .5, .2); drum(0.0, .5, 80, .7)
for k, (p, o) in enumerate([("E2", 0), ("B2", 1.0), ("E3", 2.0), ("E2", 3.2)]): n(.1 + o, "guqin", p, 2.2, .32, -.2 + k * .12, .8)
n(T["word"], "harp", "B5", None, .5, .3); n(T["word"] + .14, "harp", "E6", None, .45, .3)
phrase(T["rice"], ["G4", "B4", "D5", "B4", "E5", "D5", "B4", "D5"], .2, "koto", .5, .2); n(T["rice"], "guqin", "G2", 1.8, .36, 0)
n(T["fall"], "guqin", "E2", 2.6, .5, 0); drum(T["fall"], .6, 60, .8)
phrase(T["pull"], ["E3", "G3", "E3", "A3", "E3", "G3", "B3", "E3"], .2, "guqin", .46, -.2)
t = T["pull"]
while t < T["held"] - .1: drum(t, .3, 110, .5); t += .4
n(T["held"], "guqin", "E2", 2.4, .44, 0); n(T["king"] + .2, "guqin", "B2", 1.6, .3, -.1)
drum(T["cry"], .7, 70, .9); gliss(T["cry"] + .05, ["G3", "D4", "G4", "B4", "D5"], .05, "harp", .62, 0)
t, k = T["beat"], 0
while t < T["rose"] + .9: drum(t, .34 + min(.3, k * .03), 95, .6); t += max(.16, .34 - k * .02); k += 1
phrase(T["beat"], ["G3", "B3", "D4", "G3", "B3", "D4", "E4", "G4"], .2, "koto", .5, .1); n(T["beat"], "guqin", "G2", 2.2, .4, 0)
gliss(T["rose"] - .2, ["G3", "B3", "D4", "E4", "G4", "B4", "D5", "E5", "G5", "B5", "D6"], .06, "harp", .66, 0)
phrase(T["rose"] + .6, ["D5", "E5", "G5", "E5", "G5", "A5"], .2, "kalimba", .46, .25)
phrase(T["hunter"], ["E4", "D4", "B3", "D4", "B3", "A3"], .17, "koto", .44, -.2)
n(T["gave"], "guqin", "D3", None, .44, 0); n(T["gave"] + .35, "guqin", "G2", None, .44, 0)
phrase(T["mouse"], ["B4", "D5", None, "B4", "E5", None, "D5", "G5", None, "E5", "D5"], .17, "kalimba", .42, .25); n(T["mouse"], "guqin", "G2", 2.4, .36, 0)
gliss(T["free"], ["G4", "B4", "D5", "E5", "G5", "B5"], .06, "harp", .56, .1)
gliss(T["moral"] + .1, ["G3", "D4", "G4", "B4"], .1, "harp", .5, -.2); gliss(T["question"], ["E3", "B3", "E4", "G4"], .1, "harp", .5, .2)
gliss(T["end"] + .2, ["G2", "D3", "G3", "B3", "D4", "G4", "B4", "D5"], .07, "harp", .72, 0); n(T["end"] + .2, "guqin", "G2", None, .62, 0); n(T["end"] + .95, "kalimba", "D5", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g, fi=.8):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, fi), a, g)
bed("sfx/birds.wav", 0, S[3], .9, .15); bed("sfx/wind.wav", S[3] - .3, S[4] + .3, .8); bed("sfx/birds.wav", S[4] - .3, DUR, .9)
whoosh, shim, wings = load("sfx/whoosh.wav"), load("sfx/shimmer.wav"), load("sfx/wings.wav")
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "flutter": put(fx, wings, tt, .35, -.2)
    if ty == "word": put(fx, shim, tt, .5, .2)
    if ty == "wings": put(fx, wings, tt, .6, 0)
    if ty == "land": put(fx, X.thump(.3, 160).astype(np.float32), tt, .4, -.1); put(fx, X.thump(.3, 170).astype(np.float32), tt + .15, .35, .2)
    if ty == "netfall": put(fx, X.whoosh(.5, .6).astype(np.float32), tt, .6, 0); put(fx, X.thump(.6, 80).astype(np.float32), tt + .32, .7, 0)
    if ty == "strain": put(fx, X.creak(.5).astype(np.float32), tt, .4, -.2); put(fx, wings, tt + .1, .4, .2)
    if ty == "held": put(fx, X.thump(.5, 90).astype(np.float32), tt, .5, 0)
    if ty == "cry": put(fx, shim, tt + .1, .5, .2)
    if ty == "rise": put(fx, X.whoosh(1.2, .5).astype(np.float32), tt, .6, 0); put(fx, whoosh, tt + .5, .4, .2)
    if ty == "run":
        for q in range(5): put(fx, X.thump(.25, 130).astype(np.float32), tt + q * .19, .4, .3)
    if ty == "slump": put(fx, X.thump(.5, 75).astype(np.float32), tt, .5, .3)
    if ty == "chew":
        for q in range(9): put(fx, X.creak(.08).astype(np.float32), tt + q * .18, .3, .25)
    if ty == "free": put(fx, wings, tt + .2, .6, -.1); put(fx, shim, tt, .5, 0); put(fx, wings, tt + .8, .45, .2)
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
