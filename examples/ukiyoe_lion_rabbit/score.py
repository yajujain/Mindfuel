# Original score + foley + voice mix for "The Lion and the Rabbit". Plucked strings are physical models (lemo-opuscar core/audio/pluck.py); effects from earshot.
import sys, json, numpy as np, soundfile as sf, soxr
import os
sys.path.insert(0, os.path.join(os.environ.get("LEMO", os.path.expanduser("~/tools/lemo-opuscar")), "core/audio"))
import pluck as P, sfx as X
from scipy.signal import fftconvolve, butter, sosfilt
SR = 48000; ev = json.load(open("events.json")); S, T, DUR = ev["S"], ev["T"], ev["dur"]; meta = json.load(open("meta.json"))
N = int((DUR + .1) * SR); mus = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32); amb = np.zeros((N, 2), np.float32); vo = np.zeros((N, 2), np.float32)
def put(buf, x, t, g=1.0, pan=0.0):
    a = int(t * SR)
    if a >= N or a < 0: return
    x = x[: N - a]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); buf[a:a + len(x), 0] += x * g * l * 1.414; buf[a:a + len(x), 1] += x * g * r * 1.414
def n(t, pre, pitch, dur=None, vel=.6, pan=0.0, g=1.0, **kw): put(mus, P.pluck(pre, pitch, dur, vel, **kw), t, g, pan)
def drum(t, v=.6, f=70): put(mus, X.thump(v, f).astype(np.float32), t, .9)
# drone: Pa Sa Sa Sa, like a tanpura cycle; silent around the leap
t = .7
while t < DUR - 2:
    if not (33.4 < t < 37.6):
        for k, (p, o) in enumerate([("G2", 0), ("C3", .55), ("C3", 1.1), ("C2", 1.65)]): n(t + o, "guqin", p, 2.4, .34, pan=-.25 + k * .15, g=.8)
    t += 2.4
def gliss(t0, notes, gap=.075, pre="harp", vel=.5, pan=.2):
    for i, p in enumerate(notes): n(t0 + i * gap, pre, p, None, vel * (1 - .04 * i), pan)
def phrase(t0, notes, step, pre="harp", vel=.55, pan=.15, dur=None):
    for i, p in enumerate(notes):
        if p: n(t0 + i * step, pre, p, dur, vel, pan)
gliss(.55, ["C4", "D4", "E4", "G4", "A4", "C5"]); n(T["roar0"], "koto", "Db3", None, .7, -.2); drum(T["roar0"], .8)
phrase(3.1, ["A4", "G4", "E4", "D4"], .42)
# the tyrant: low koto in a darker mode, heavy steps
phrase(S[1] + .3, ["C3", "Db3", "C3", None, "Ab3", "G3"], .62, "koto", .7, -.2)
for k in range(4): drum(S[1] + .5 + k * 1.2, .7)
# the bargain: a walking pulse and a small ostinato
t = T["deal"] + .1; i = 0
while t < S[2] - .5: drum(t, .32 if i % 2 else .45, 95); n(t + .3, "harp", ["E4", "G4", "A4", "G4"][i % 4], None, .38, .3); t += .6; i += 1
# the rabbit dawdles: a light hopping figure
phrase(S[2] + .35, ["G4", "A4", "C5", "A4", "G4", "E4", "D4", "E4", "G4", None, "A4"], .3, "harp", .52, .25)
phrase(S[2] + .35, ["G5", None, "C6", None, "G5", None, "D5", None, "G5"], .3, "kalimba", .3, -.3)
# before the lion: low koto, then the lie hangs in the air
phrase(S[3] + .2, ["C3", None, "Db3"], .55, "koto", .68, -.2); n(T["point"] + .1, "harp", "E4", None, .4, .2); n(T["point"] + .7, "harp", "F4", None, .4, .2); n(T["point"] + 1.3, "harp", "E4", None, .4, .2)
drum(T["point"] + 1.3, .7); phrase(S[3] + 4.3, ["Ab3", "G3", "C3"], .6, "koto", .7, -.2)
# to the well: a heartbeat that tightens
t = S[4] + .4; gap = .62
while t < T["look"]: drum(t, .5 + (t - S[4]) * .05, 80); t += gap; gap = max(.3, gap * .95)
phrase(S[4] + .5, ["C3", "Db3", "C3", "Db3", "E3", "F3", "Ab3"], .72, "koto", .68, -.2)
for k, tt in enumerate([T["look"] + .2, T["look"] + .95, T["glare"] - .1, T["glare"] + .6]): n(tt, "harp", "A5", None, .34, .35, harmonic=True)
drum(T["roar"], .9); put(mus, X.thump(1.0, 48).astype(np.float32), T["splash"], 1.2)
# morning: the pentatonic opens up
gliss(S[5] + .15, ["C4", "E4", "G4", "A4", "C5", "E5"]); phrase(S[5] + 1.0, ["E4", "G4", "A4", "C5", None, "D5", "C5", "A4", "G4"], .36, "harp", .5, .2)
gliss(T["moral"] + .1, ["C3", "G3", "C4", "E4", "G4"], .05, "harp", .6, 0); gliss(S[5] + 5.67, ["C3", "G3", "C4", "E4", "G4", "C5"], .06, "harp", .7, 0); n(S[5] + 5.67, "guqin", "C2", None, .6, 0)
# a small room on the music
ir = (np.random.default_rng(3).standard_normal(int(1.4 * SR)) * np.exp(-np.arange(int(1.4 * SR)) / (.32 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .55
# foley and ambience (earshot)
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.8): a = a.copy(); i, o = int(fi * SR), int(fo * SR); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
roar, splash, slide, stamp, rub = [load(f"sfx/{k}.wav") for k in ["roar", "splash", "slide", "stamp", "rub"]]
for e in ev["ev"]:
    if e["type"] == "roar": put(fx, roar, e["t"], .55 * e.get("g", 1), .3 if e["t"] < 5 else 0)
    if e["type"] == "splash": put(fx, splash, e["t"], 1.0)
    if e["type"] == "slide": put(fx, slide, e["t"], .5, -.3); put(fx, X.whoosh(.5, .5).astype(np.float32), e["t"] + .05, .35)
    if e["type"] == "stamp": put(fx, stamp, e["t"], .5)
    if e["type"] == "print": put(fx, rub, e["t"], .45, (hash(e["t"]) % 3 - 1) * .3)
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, .8, 1.0), a, g)
bed("sfx/wind.wav", 0, S[4] + .3, .5); bed("sfx/crickets.wav", S[4] - .3, S[5] + .4, .8); bed("sfx/birds.wav", S[5] - .3, DUR, .8)
# voice: the cloned narration, cleaned and levelled
for i, m in enumerate(meta):
    a = load(f"audio/s{i}.wav"); a = sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), a).astype(np.float32); put(vo, a, S[i], 1.0)
v = vo[:, 0]; v = X.compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0); vo[:, 0] = vo[:, 1] = v.astype(np.float32)
# duck music 8 dB and ambience 4 dB under the voice
envl = np.sqrt(np.convolve(v ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), "same")); act = (envl > .02).astype(np.float32); k = int(.35 * SR); sm = np.convolve(act, np.ones(k) / k, "same"); sm = np.maximum(sm, np.convolve(sm, np.ones(k) / k, "same"))
duck = 1 - np.clip(sm * 1.6, 0, 1); gm = 10 ** ((-8 * (1 - duck)) / 20); ga = 10 ** ((-4 * (1 - duck)) / 20)
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
mus *= (.055 / rms(mus)); amb *= (.012 / rms(amb)); vo *= (.11 / rms(vo[np.abs(vo[:, 0]) > .01]))
mix = vo + mus * gm[:, None] + amb * ga[:, None] + fx * .5
mix = np.stack([X.limit(mix[:, 0], .89), X.limit(mix[:, 1], .89)], 1)
sf.write("mix.wav", mix[: int(DUR * SR)], SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)])
