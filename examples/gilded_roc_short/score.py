# Original score + foley + voice mix for "Sinbad and the Roc". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot (sea, wind, whoosh, shimmer, rumble, wings).
# Hijaz colour on D: a flying line for the hook, a lonely line on the island, silence before the roc, heavy drums as it lands, a climbing scale at dawn, D major for the diamonds.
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
up = ["D3", "Eb3", "F#3", "G3", "A3", "Bb3", "C4", "D4", "Eb4", "F#4", "G4", "A4", "Bb4", "C5", "D5"]
# the hook, in flight: a drone and a quick climbing line from the first instant, a hand drum under the wings
for k, (p, o) in enumerate([("D2", 0), ("A2", .4), ("D3", .8)]): n(.02 + o, "guqin", p, 2.8, .36, -.2 + k * .2, .8)
phrase(.05, ["D4", "F#4", "A4", "Bb4", "A4", "F#4", "G4", "A4", "D5", None, "C5", "Bb4", "A4", None, "D5"], .26, "koto", .54, .2); beat(.1, S[1] - .5, .26, .55)
# left behind: a slow lonely line, the drone thins
n(S[1] + .1, "guqin", "D2", 3.5, .5, 0); phrase(S[1] + .3, ["A3", None, "G3", "F#3", None, "Eb3", "D3"], .42, "koto", .48, -.2)
phrase(T["alone"] + .2, ["D4", None, "Eb4", None, "D4", None, "A3", None], .38, "kalimba", .34, .25); n(T["alone"], "guqin", "A2", 3, .4, .1)
# no door? a questioning pluck; then the egg: one bright chord, and silence before the turn
phrase(T["egg"] + .1, ["F#4", "G4", None, "F#4", "A4"], .22, "koto", .45, .2)
gliss(T["shout"], ["D3", "A3", "D4", "F#4", "A4", "D5"], .04, "harp", .7, 0)
# the sky goes dark: nothing, then a low string and slow heavy drums as the roc comes down
n(T["dark"] + .1, "guqin", "Eb2", 3.5, .7, 0); n(T["dark"] + .9, "guqin", "D2", 3, .55, -.1)
t = T["look"]
while t < T["land"] - .2: drum(t, .8, 50, 1.0); n(t + .25, "koto", ["D3", "Eb3"][int(t * 3) % 2], None, .5, -.2); t += .5
drum(T["land"], 1.0, 44, 1.3); gliss(T["land"], ["D2", "A2", "Eb3", "A3", "Eb4"], .05, "koto", .75, -.1)
# the great eye: one held note
n(T["eye"] + .1, "kalimba", "Eb5", None, .3, .3)
# the turban: quick and quiet, a creeping line with a light drum
beat(T["turb"] + .1, T["fly"] - .5, .22, .5); phrase(T["turb"] + .15, ["D4", "Eb4", "F#4", "Eb4", "D4", "Eb4", "F#4", "G4", "A4", "G4", "F#4", "G4", "A4", "Bb4", "A4", None], .22, "koto", .46, .2)
# dawn, it flies: the scale climbs into D major
d = 1.5 / len(up); drum(T["fly"], .9, 50, 1.1)
for i, p in enumerate(up): n(T["fly"] + .05 + i * d, "koto", p, None, .44 + i * .02, -.3 + i * .04); (i % 2 == 0) and n(T["fly"] + .05 + i * d, "harp", p, None, .32, .3)
gliss(T["valley"] + .05, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"], .07, "harp", .68, 0)
t = T["gem"]; i = 0
while t < END - 1.0: gliss(t, [["D4", "F#4", "A4", "D5"], ["B3", "D4", "F#4", "B4"], ["G3", "B3", "D4", "G4"], ["A3", "C#4", "E4", "A4"]][i % 4], .15, "harp", .46, (-1) ** i * .25); n(t, "kalimba", ["F#5", "D5", "B4", "E5"][i % 4], None, .28, .3); t += 1.4; i += 1
# the landing: one full chord after the last word, left to ring
gliss(END + .3, ["D3", "A3", "D4", "F#4", "A4", "D5"], .06, "harp", .72, 0); n(END + .3, "guqin", "D2", None, .6, 0)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = min(len(a), int(fi * SR)), min(len(a), int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g, fi=.8):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, fi), a, g)
bed("sfx/sea.wav", 0, T["valley"], 1.0, .05); bed("sfx/wind.wav", 0, S[1], .8, .05); bed("sfx/wind.wav", T["dark"], DUR, .6, .5)
whoosh, shim, rum, wings = [load(f"sfx/{f}.wav") for f in ("whoosh", "shimmer", "rumble", "wings")]
rumL = np.tile(rum, 4)
def flaps(a, b, step, g):
    t = a
    while t < b: put(fx, fade(wings, .01, .4), t, g, np.sin(t * 3) * .3); t += step
flaps(.05, S[1] - .6, 1.1, .7); flaps(T["look"] - .3, T["land"], .8, .8); flaps(T["fly"], T["valley"] + .9, .75, .8); flaps(T["rel"], T["rel"] + 1.6, .8, .5)
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "whoosh": put(fx, whoosh, tt - .1, .5)
    if ty == "egg": put(fx, fade(shim, .01, .4), tt, .45)
    if ty == "dark": put(fx, fade(rumL[: int(2.2 * SR)], .5, 1.0), tt, .5); put(fx, whoosh, tt, .4)
    if ty == "land": put(fx, fade(rumL[: int(1.8 * SR)], .02, 1.0), tt, .9); put(mus, X.thump(1.0, 42).astype(np.float32), tt, 1.2)
    if ty == "tie": put(fx, whoosh, tt, .3, .2)
    if ty == "fly": put(fx, whoosh, tt - .1, .7); put(fx, fade(rumL[: int(1.2 * SR)], .05, .7), tt, .4)
    if ty == "set": put(mus, X.thump(.6, 60).astype(np.float32), tt, .8)
    if ty == "shimmer": put(fx, fade(shim, .01, .5), tt, .6); put(fx, fade(shim, .01, .5), tt + .35, .4, .4)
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
