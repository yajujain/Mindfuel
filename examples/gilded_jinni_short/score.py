# Original score + foley + voice mix for "The Fisherman and the Jinni". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot.
# Hijaz colour on D (D Eb F# G A Bb C): a lone plucked line by the sea, a low string for the jinni, a hand drum for the trick.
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
# drone on D, darker (Eb) while the jinni rules the sky
t = .6
while t < DUR - 3:
    dark = T["form"] <= t < T["slam"]
    for k, (p, o) in enumerate([("D2", 0), ("A2", .7), ("D3", 1.4)]): n(t + o, "guqin", "Eb3" if dark and k == 2 else p, 2.8, .32, -.2 + k * .2, .8)
    t += 2.8
# the sea: a lone winding line
phrase(.5, ["D4", "Eb4", "F#4", "G4", "F#4", "Eb4", "D4", None, "A3", None, "D4", "Eb4", "F#4", None, "Eb4", "D4", None, "C4", "D4"], .36, "koto", .5, .2)
n(S[0] + meta[0]["marks"][1]["start"] + 1.4, "guqin", "Eb2", 3, .6, 0)
# he breaks the seal: silence, a crack, the smoke climbs the scale
drum(T["open"], .9, 60, 1.0)
up = ["D3", "Eb3", "F#3", "G3", "A3", "Bb3", "C4", "D4", "Eb4", "F#4", "G4", "A4", "Bb4", "C5", "D5"]; d = (T["form"] - T["open"] - .5) / len(up)
for i, p in enumerate(up): n(T["open"] + .5 + i * d, "koto", p, None, .4 + i * .02, -.3 + i * .04); (i % 2 == 0) and n(T["open"] + .5 + i * d, "harp", p, None, .3, .3)
# the jinni: a great low chord, slow heavy beats under his voice
for tt in (T["form"], T["jspeak"], S[4] + .35): drum(tt, 1.0, 44, 1.2); gliss(tt, ["D2", "A2", "Eb3", "A3", "Eb4"], .05, "koto", .75, -.1)
t = T["form"] + 1.2
while t < S[3] - .5: drum(t, .7, 52, .9); n(t + .45, "koto", ["D3", "Eb3"][int(t) % 2], None, .5, -.2); t += 1.5
# the trick: a quick hand drum and a sly line
beat(S[3] + .3, S[4] - .1, .27); phrase(S[3] + .4, ["D4", None, "F#4", "G4", None, "A4", "G4", "F#4", None, "Eb4", "D4", None, "F#4", "G4", "A4", None, "Bb4", "A4", None, "G4", "F#4", "Eb4", None, "D4", None, "A4", None, "D5"], .27, "koto", .5, .25)
# back into the jar: the scale runs down
dn = up[::-1]; d = (T["slam"] - 1.2 - T["back"]) / len(dn)
for i, p in enumerate(dn): n(T["back"] + .2 + i * d, "koto", p, None, .6 - i * .015, .3 - i * .04)
# the slam, then daylight: D major, warm
drum(T["slam"], 1.0, 50, 1.3); gliss(T["slam"] + .25, ["D3", "A3", "D4", "F#4", "A4", "D5"], .07, "harp", .66, 0)
t = S[5] + .4; i = 0
while t < DUR - 3.4: gliss(t, [["D4", "F#4", "A4", "D5"], ["B3", "D4", "F#4", "B4"], ["G3", "B3", "D4", "G4"], ["A3", "C#4", "E4", "A4"]][i % 4], .15, "harp", .46, (-1) ** i * .25); n(t, "kalimba", ["F#5", "D5", "B4", "E5"][i % 4], None, .28, .3); t += 1.45; i += 1
gliss(T["quick"], ["D3", "A3", "D4", "F#4", "A4", "D5"], .06, "harp", .7, 0); n(T["quick"], "guqin", "D2", None, .6, 0)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = int(fi * SR), int(fo * SR); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x), a, g)
bed("sfx/sea.wav", 0, DUR, 1.0); bed("sfx/wind.wav", T["form"] - 1, T["slam"], .6)
whoosh, shim, rum, clang, crack = [load(f"sfx/{f}.wav") for f in ("whoosh", "shimmer", "rumble", "clang", "crack")]
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "water": put(fx, X.whoosh(1.6, .5).astype(np.float32), tt, .35, .3)
    if ty == "crack": put(fx, fade(crack[: int(1.2 * SR)], .005, .4), tt, .8, .2)
    if ty == "smoke": put(fx, fade(np.tile(X.whoosh(2.0, .5).astype(np.float32), 3)[: int((T["form"] - tt) * SR)], .6, .8), tt, .4)
    if ty == "boom": put(fx, fade(rum[: int(4.5 * SR)], .02, 1.5), tt, .9); put(fx, whoosh, tt - .3, .5)
    if ty == "rumble": put(fx, fade(rum[: int(3.2 * SR)], .02, 1.2), tt, .55)
    if ty == "suck": put(fx, fade(np.tile(X.whoosh(1.4, .5).astype(np.float32), 3)[: int((T["slam"] - 1.0 - tt) * SR)], .3, .5), tt, .45); put(fx, whoosh[::-1].copy(), T["slam"] - 2.2, .4)
    if ty == "slam": put(fx, fade(clang, .003, .5), tt - .39, .9, .2)
    if ty == "shimmer": put(fx, fade(shim[: int(4 * SR)], .5, 1.5), tt, .5)
for i, m in enumerate(meta):
    a = load(f"audio/s{i}.wav"); put(vo, sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), a).astype(np.float32), S[i], 1.0)
# the jinni speaks from the sky: a short dark echo under his lines only
jm = np.zeros(N, np.float32)
for i, m in enumerate(meta):
    for mk in m["marks"]:
        if mk["who"] == "J": jm[int((S[i] + mk["start"] - .05) * SR): int((S[i] + mk["end"] + .1) * SR)] = 1
jv = vo[:, 0] * jm; ir2 = (np.random.default_rng(5).standard_normal(int(1.1 * SR)) * np.exp(-np.arange(int(1.1 * SR)) / (.28 * SR))).astype(np.float32); ir2 = sosfilt(butter(2, [120, 2500], 'band', fs=SR, output='sos'), ir2) * .03
echo = fftconvolve(jv, ir2)[:N].astype(np.float32) * .8; vo[:, 0] += echo; vo[:, 1] += echo
v = vo[:, 0]; v = X.compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0); vo[:, 0] = vo[:, 1] = v.astype(np.float32)
envl = np.sqrt(np.convolve(v ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), "same")); act = (envl > .02).astype(np.float32); k = int(.35 * SR); sm = np.convolve(act, np.ones(k) / k, "same"); sm = np.maximum(sm, np.convolve(sm, np.ones(k) / k, "same"))
duck = 1 - np.clip(sm * 1.6, 0, 1); gm = 10 ** ((-8 * (1 - duck)) / 20); ga = 10 ** ((-4 * (1 - duck)) / 20)
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
mus *= (.05 / rms(mus)); amb *= (.011 / rms(amb)); vo *= (.11 / rms(vo[np.abs(vo[:, 0]) > .01]))
mix = vo + mus * gm[:, None] + amb * ga[:, None] + fx * .45
mix = np.stack([X.limit(mix[:, 0], .89), X.limit(mix[:, 1], .89)], 1)
sf.write("mix.wav", mix[: int(DUR * SR)], SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)])
