# Original score + foley + voice mix for "The Blue Jackal". Plucked strings: lemo-opuscar core/audio/pluck.py. Effects: earshot.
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
# G pentatonic: a proud little court tune for the hook, a scurrying run for the chase, a low string and a splash for the vat,
# a sly tune for the lie, drums for the court, then everything drops out for the night; the howl sounds alone; a low string for the lion, one full chord to land on.
phrase(0.0, ["G4", "B4", "D5", None, "E5", "D5", "B4", None, "D5", "E5", "G5"], .24, "koto", .5, .2); drum(0.0, .5, 80, .7)
for k, (p, o) in enumerate([("G2", 0), ("D3", 1.0), ("G3", 2.0), ("G2", 3.0)]): n(.1 + o, "guqin", p, 2.2, .32, -.2 + k * .12, .8)
n(T["howlword"], "guqin", "E2", 2.0, .46, 0); n(T["howlword"] + .5, "harp", "B5", None, .4, .3)
phrase(T["chase"], ["E4", "G4", "A4", "B4", "D5", "E5", "G5", "A5"], .15, "koto", .52, .2); n(T["chase"], "guqin", "E2", 1.6, .4, 0)
t = T["chase"]
while t < T["fall"] - .3: drum(t, .34, 110, .55); t += .22
n(T["fall"], "guqin", "E2", 2.2, .5, 0); drum(T["fall"], .6, 60, .8)
gliss(T["blue"], ["E4", "G4", "B4", "D5", "G5"], .06, "harp", .56, .1)
phrase(T["stare"], ["B3", None, "B3", None, "D4"], .22, "guqin", .4, -.2)
phrase(T["speak"], ["G4", "A4", "B4", "D5", "B4", "D5", "E5", "G5"], .2, "kalimba", .46, .25); n(T["speak"], "guqin", "G2", 1.8, .36, 0)
drum(T["bow"], .6, 70, .8); n(T["bow"], "guqin", "G2", 1.6, .42, 0); phrase(T["bow"] + .1, ["G3", "B3", "D4"], .2, "koto", .46, -.1)
drum(T["serve"] + .8, .6, 70, .8); n(T["serve"] + .8, "guqin", "D3", 1.4, .4, 0); phrase(T["serve"], ["D4", "E4", "G4", "B4"], .2, "koto", .46, .2)
gliss(T["smug"], ["G4", "B4", "D5", "G5"], .07, "harp", .5, .2)
n(T["night"] + .1, "guqin", "E2", 3.0, .34, 0); n(T["far"], "kalimba", "B5", None, .26, .4); n(T["far"] + 1.1, "kalimba", "E5", None, .22, .4)
n(T["hears"], "guqin", "B2", 2.0, .3, -.1)
n(T["wake"], "guqin", "E2", 2.2, .55, 0); drum(T["wake"], .6, 60, .8)
phrase(T["flee"], ["E5", "D5", "B4", "A4", "G4", "E4", "D4", "B3"], .14, "koto", .5, .2); n(T["over"], "guqin", "E2", 2.4, .46, 0)
gliss(T["moral"] + .1, ["G3", "D4", "G4", "B4"], .1, "harp", .5, -.2); gliss(T["question"], ["E3", "B3", "E4", "G4"], .1, "harp", .5, .2)
gliss(T["end"] + .2, ["G2", "D3", "G3", "B3", "D4", "G4", "B4", "D5"], .07, "harp", .72, 0); n(T["end"] + .2, "guqin", "G2", None, .62, 0); n(T["end"] + .95, "kalimba", "D5", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.8, fo=1.0): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g, fi=.8):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, fi), a, g)
bed("sfx/birds.wav", 0, S[4], .9, .15); bed("sfx/crickets_at_night.wav", S[4] - .3, S[5] + .2, 1.1); bed("sfx/birds.wav", S[5] - .2, DUR, .9)
whoosh, shim, splash, bark, howl, roar, steps = [load(f"sfx/{f}.wav") for f in ("whoosh", "shimmer", "splash", "dog_bark", "wolf_howl", "lion_roar", "footsteps_on_gravel")]
near = fade(howl[: int(min(len(howl) / SR, S[5] + .05 - T["howl"]) * SR)], .05, .5)      # the howl ends before the next line starts
farh = soxr.resample(howl, SR, int(SR / 1.3)); farh = fade(sosfilt(butter(2, [500, 2600], 'band', fs=SR, output='sos'), farh)[: int(1.7 * SR)].astype(np.float32), .1, .6)
for e in ev["ev"]:
    tt, ty = e["t"], e["type"]
    if ty == "word": put(fx, shim, tt, .5, .2)
    if ty == "run": put(fx, fade(steps[: int(1.3 * SR)], .02, .2), tt, .5, -.3)
    if ty == "bark": put(fx, bark, tt, .45, -.5)
    if ty == "leap": put(fx, X.whoosh(.45, .6).astype(np.float32), tt, .6, -.1)
    if ty == "splash": put(fx, splash, tt, 1.0, 0); put(fx, X.thump(.5, 80).astype(np.float32), tt, .5, 0)
    if ty == "climb": put(fx, fade(splash[: int(.4 * SR)], .02, .2), tt + .3, .4, .1)
    if ty == "blue": put(fx, shim, tt, .6, .2)
    if ty == "gasp": put(fx, X.thump(.4, 150).astype(np.float32), tt + .15, .5, .2)
    if ty == "bow": put(fx, X.thump(.5, 75).astype(np.float32), tt + .2, .5, 0)
    if ty == "steps":
        for q in range(4): put(fx, X.thump(.25, 120).astype(np.float32), tt + q * .19, .4, .3)
    if ty == "farhowl": put(fx, farh, tt, .22, .6)
    if ty == "farhowl2": put(fx, farh, tt, .16, .75)
    if ty == "howl": put(fx, near, tt, 1.15, .1)
    if ty == "wake": put(fx, X.thump(.5, 90).astype(np.float32), tt, .5, -.3)
    if ty == "roar": put(fx, fade(roar[: int(1.4 * SR)], .02, .4), tt - .05, .5, -.3)
    if ty == "flee": put(fx, X.whoosh(.4, .6).astype(np.float32), tt, .5, .2); put(fx, fade(steps[: int(1.2 * SR)], .02, .4), tt + .5, .5, .4)
    if ty == "crown": put(fx, X.thump(.3, 300).astype(np.float32), tt + .2, .5, .1); put(fx, shim, tt + .2, .35, .1)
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
