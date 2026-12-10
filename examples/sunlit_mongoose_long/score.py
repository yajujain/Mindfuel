# Original score + foley + voice mix for "The Half-Golden Mongoose". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot (birds, wind, shimmer, whoosh, rumble).
import sys, json, os, numpy as np, soundfile as sf, soxr
sys.path.insert(0, os.path.join(os.environ.get("LEMO", os.path.expanduser("~/tools/lemo-opuscar")), "core/audio"))
import pluck as P, sfx as X
from scipy.signal import fftconvolve, butter, sosfilt
SR = 48000; ev = json.load(open("events.json")); S, DUR = ev["S"], ev["dur"]; meta = json.load(open("meta.json"))
ID = {k["id"]: (S[i] + k["start"], S[i] + k["end"]) for i, m in enumerate(meta) for k in m["marks"]}
tm = lambda i: ID[i][0]; te = lambda i: ID[i][1]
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
def beat(t0, t1, step=.3, g=.6):   # hand drum: dum tek . tek dum . tek .
    t, i = t0, 0
    while t < t1:
        k = "DT.TD.T."[i % 8]
        if k == "D": drum(t, .5, 78, g)
        if k == "T": drum(t, .28, 190, g * .7)
        t += step; i += 1
def tune(t0, t1, mel, step, pre="koto", vel=.46, pan=.2):
    t, i = t0, 0
    while t < t1:
        if mel[i % len(mel)]: n(t, pre, mel[i % len(mel)], None, vel, pan * (-1) ** (i // 4))
        t += step; i += 1
def arps(t0, t1, chords, step=1.6, vel=.4, top=None):
    t, i = t0, 0
    while t < t1:
        gliss(t, chords[i % len(chords)], .16, "harp", vel, (-1) ** i * .25)
        if top: n(t + .1, "kalimba", top[i % len(top)], None, .24, .3)
        t += step; i += 1
DMAJ = (("D3", "A3", "D4", "F#4"), ("B2", "F#3", "B3", "D4"), ("G2", "D3", "G3", "B3"), ("A2", "E3", "A3", "C#4"))
DMIN = (("D3", "A3", "D4", "F4"), ("Bb2", "F3", "Bb3", "D4"), ("G2", "D3", "G3", "Bb3"), ("A2", "E3", "A3", "C#4"))
# ---- the hook: bright D major from the first frame, a hand drum, a run when the mongoose walks in, one low string and a held breath for the gold
tune(0.0, tm("h2") - .2, ["D4", "F#4", "A4", None, "B4", "A4", "F#4", None, "D4", "E4", "F#4", "A4", None, "F#4", "E4", None], .2, "koto", .52); beat(0.0, tm("h2") - .2, .2, .6); n(0.0, "guqin", "D2", 3, .5, 0)
tune(tm("h2"), te("h2") - .2, ["A4", "B4", "D5", "B4", "A4", "F#4", "E4", "F#4"], .24, "kalimba", .4); beat(tm("h2"), te("h2") - .3, .24, .4); n(tm("h2"), "guqin", "G2", 3, .45, 0)
n(tm("h3") + .05, "guqin", "D2", 4, .6, 0); gliss(tm("h3") + 1.3, ["D4", "F#4", "A4", "D5", "F#5", "A5"], .07, "harp", .55, .2)
# ---- the sacrifice: a festive round while the king gives
tune(S[1] + .2, te("a4") - .2, ["D4", "F#4", "A4", "F#4", "B4", "A4", "F#4", "E4", "D4", "E4", "F#4", "A4", "B4", "D5", "B4", "A4"], .27, "koto", .44); beat(S[1] + .2, te("a4") - .2, .27, .5)
arps(tm("a2"), te("a4") - .5, DMAJ, 2.16, .34)
for k, p in enumerate(["A4", "D5", "F#5"]): n(tm("a3") + .05 + k * .72, "kalimba", p, None, .42, (-1 + k) * .3)
# ---- the mongoose: the round stops; a low string, two curious notes, then silence before the voice
n(tm("a5") + .1, "guqin", "D2", 4, .5, 0); phrase(tm("a5") + .9, ["F4", None, "E4", None, "D4"], .34, "koto", .42, -.2)
phrase(tm("a6") + .1, ["A5", None, "D6", None, None, "A5"], .3, "kalimba", .36, .3); gliss(tm("a6") + 1.6, ["D4", "F#4", "A4", "D5", "F#5"], .08, "harp", .5, .2)
n(tm("a7") + .1, "guqin", "D2", 3, .55, 0); drum(te("a7") - .25, .9, 48, 1.1); n(te("a7") - .25, "guqin", "A1", 4, .7, 0)
n(tm("a8") + 2.6, "guqin", "D2", 4, .5, 0); n(te("a8") + .15, "koto", "D3", None, .6, 0); drum(te("a8") + .15, .7, 60, .9)
n(tm("a9") + .5, "harp", "A5", None, .3, .3, harmonic=True)
tune(tm("a10") + .1, te("a10") - .3, ["D4", "F4", "D4", "A4", "D4", "F4", "E4", "C#4"], .2, "koto", .42); beat(tm("a10") + .1, te("a10") - .3, .2, .35)
n(tm("a11") + .1, "guqin", "D2", 5, .5, 0); phrase(tm("a11") + 1.9, ["A4", None, None, "F#4", None, None, "D4"], .36, "harp", .38, .2)
# ---- long ago: a gentle pastoral over birdsong
gliss(tm("b1") - .5, ["D3", "A3", "D4", "F#4", "A4", "D5"], .09, "harp", .5, .1)
arps(tm("b1") + .4, te("b2") - .3, DMAJ, 1.7, .4, top=("F#5", "D5", "B4", "E5")); tune(tm("b2") + .2, te("b2") - .2, ["A4", None, "B4", "A4", None, "F#4", None, "D4"], .32, "kalimba", .3)
# ---- the famine: D minor, slow and low, wind
n(tm("b3") + .05, "guqin", "D2", 6, .62, 0); drum(tm("b3") + .05, .6, 54, .8); phrase(tm("b3") + .5, ["F4", None, None, "E4", None, None, "D4"], .38, "koto", .44, -.2)
phrase(tm("b4") + .2, ["A3", None, None, "Bb3", None, None, "A3", None, None, "F3"], .28, "koto", .4, .2); n(tm("b4") + .2, "guqin", "Bb1", 5, .5, 0)
phrase(tm("b5") + .1, ["D4", None, None, None, "C#4", None, None, None, "D4"], .3, "harp", .36, -.2); n(tm("b5") + .1, "guqin", "D2", 5, .5, 0)
# ---- barley: hope returns; the grinding stone ticks; four notes for four shares
gliss(tm("b6") + 1.9, ["D4", "F#4", "A4", "D5", "F#5", "A5"], .07, "harp", .56, .2); phrase(tm("b6") + .1, ["A3", None, "D4", None, "F#4"], .4, "harp", .4, .1)
tune(tm("b7"), tm("b7") + (te("b7") - tm("b7")) * .42, ["D4", "A4", "F#4", "A4"], .22, "kalimba", .32); n(tm("b7"), "guqin", "G2", 4, .45, 0)
t4 = tm("b7") + (te("b7") - tm("b7")) * .42 - .1
for k, p in enumerate(["D5", "F#5", "A5", "D6"]): n(t4 + .25 + k * .55, "kalimba", p, None, .44, (-1.5 + k) * .25)
gliss(tm("b8") + .1, ["D3", "A3", "D4", "F#4"], .12, "harp", .44, .1)
n(tm("b9") + 1.3, "guqin", "A1", 5, .6, 0); n(tm("b9") + 1.3, "harp", "E5", None, .3, .3, harmonic=True)
# ---- the guest: his two falling notes ("still hungry") come back after every share
n(tm("c1") + .05, "guqin", "D2", 4, .5, 0)
hungry = lambda t: (n(t, "koto", "A3", None, .5, -.2), n(t + .5, "koto", "F3", None, .5, .2), n(t + .5, "guqin", "D2", 3, .45, 0))
tune(tm("c2") + .1, te("c2") - .3, ["D4", None, "F#4", "A4", None, "F#4", "E4", None, "D4", None, "E4", "F#4", None, "A4", "B4", None], .27, "harp", .42); n(tm("c2"), "guqin", "D2", 4, .4, 0); n(tm("c2") + 3.4, "guqin", "G2", 4, .4, 0)
hungry(tm("c3") + 1.2)
n(tm("c4") + .1, "harp", "A5", None, .32, .3, harmonic=True); gliss(tm("c5") + .1, ["D4", "F#4", "A4"], .14, "harp", .44, .2)
phrase(tm("c6") + .2, ["B3", None, None, "D4", None, None, "F#4", None, None, "E4", None, None, "D4"], .32, "harp", .36, -.2); n(tm("c6") + .2, "guqin", "B1", 5, .45, 0)
gliss(tm("c7") + .1, ["G3", "B3", "D4", "G4"], .14, "harp", .46, .2); hungry(tm("c8") + 1.1)
gliss(tm("c9") + .1, ["A3", "C#4", "E4", "A4"], .12, "harp", .46, -.2); gliss(tm("c10") + .1, ["B3", "D4", "F#4", "B4"], .12, "harp", .48, .2)
for k, p in enumerate(["D5", "A4", "F#4", "D4"]): n(tm("c11") + .05 + k * .34, "kalimba", p, None, .4, (-1.5 + k) * .25)
n(tm("c11") + 1.6, "guqin", "D2", 5, .5, 0); n(tm("c12") + .05, "koto", "D3", None, .5, 0)
# ---- silence, then the light: a rising run, warm slow chords under Dharma, sprinkles for the flowers, a climb for the chariot
gliss(tm("d1") + .9, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .08, "harp", .7, 0); drum(tm("d1") + .9, .7, 60, .9); n(tm("d1") + .9, "guqin", "D2", 6, .6, 0)
arps(tm("d2"), te("d3") - .3, DMAJ, 1.9, .38, top=("A5", "F#5", "D5", "E5"))
tune(tm("d4"), te("d4") + .3, ["A5", "F#5", "D6", "A5", "B5", "F#5"], .16, "kalimba", .36)
up = ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6"]
t = tm("d5"); i = 0
while t < te("d5") - .5: n(t, "kalimba", up[min(len(up) - 1, i // 2)], None, .36, -.3 + .2 * (i % 3)); (i % 2 == 0) and n(t, "pipa", up[min(len(up) - 1, i // 2)], None, .3, .2); drum(t, .3 if i % 2 else .42, 120, .4); t += .16; i += 1
gliss(te("d5") - .45, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5"], .07, "harp", .66, 0); n(te("d5") - .45, "guqin", "D2", 5, .55, 0)
# ---- and the mongoose: small quick steps, the change, the road, the hope, and then the music stops with it
phrase(tm("e1"), ["A4", "D5"], .3, "kalimba", .4, .2)
tune(tm("e2") + .1, te("e2") - .2, ["D4", None, "E4", None, "F#4", None, "E4", None], .22, "koto", .36); n(tm("e2"), "guqin", "D2", 4, .4, 0)
tune(tm("e3") + .1, tm("e3") + (te("e3") - tm("e3")) * .36 + .3, ["A4", "B4", "A4", "D5"], .2, "kalimba", .32)
tT = tm("e3") - .1 + (te("e3") - tm("e3")) * .36 + .55
drum(tT, .9, 100, 1.0); gliss(tT + .02, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .05, "harp", .74, 0); gliss(tT + .8, ["A5", "F#5", "D5", "A4"], .1, "kalimba", .4, .3)
tune(tm("e4") + .1, te("e4") - .3, ["D4", "F#4", "A4", "F#4", "B4", "A4", "F#4", "E4", "D4", "E4", "F#4", "A4", "B4", "D5", "B4", "A4"], .25, "koto", .44); beat(tm("e4") + .1, te("e4") - .3, .25, .45)
phrase(tm("e5") + .1, ["D4", None, "F#4", None, "A4", None, "D5", None, None, "E5"], .3, "harp", .44, .2); n(tm("e5") + .1, "guqin", "D2", 4, .45, 0)
n(tm("e6") + .6, "guqin", "D2", 5, .55, 0); phrase(tm("e6") + 1.7, ["F4", None, None, "E4", None, None, "D4"], .42, "koto", .42, -.2)
gliss(tm("e7") + .4, ["A5", "F#5", "D5", "A4", "F#4"], .1, "kalimba", .4, .3)
n(tm("e8") + 1.6, "harp", "A5", None, .3, .3, harmonic=True); n(te("e8") + .1, "guqin", "D2", 5, .45, 0)
# ---- the moral: a calm line, then one full chord that rings out under the question
phrase(tm("m1") + .1, ["D4", "F#4", "A4", None, "B4", "A4", "F#4", None, "E4", "F#4", "A4", None, "F#4", "E4", "D4", None, "G4", "F#4", "E4", None, "A4", None, "D5"], .3, "harp", .44, .2)
arps(tm("m1"), tm("m3") + 1.6, DMAJ, 2.2, .36)
tc = te("m3") + .25; gliss(tc, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"], .06, "harp", .72, 0); n(tc, "guqin", "D2", None, .62, 0); n(tc + .1, "kalimba", "D6", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g)
bed("sfx/birds.wav", tm("b1") - .3, tm("b3"), 1.0); bed("sfx/birds.wav", tm("d4") - .2, te("d5") + .5, .8); bed("sfx/birds.wav", tm("e4"), te("e4"), .8); bed("sfx/birds.wav", tm("m1"), DUR, .5)
bed("sfx/wind.wav", tm("b3"), tm("b6"), 1.0); bed("sfx/wind.wav", tm("e1") - .2, tm("e3"), .7); bed("sfx/wind.wav", 0, DUR, .15)
L = lambda f: load(f"sfx/{f}.wav"); whoosh, shim, rumble = L("whoosh"), L("shimmer"), L("rumble")
sh = lambda t, g=.55, pan=.2: put(fx, fade(shim, .03, .25), t, g, pan)
sh(.15, .4); sh(tm("h3") + .2, .5, -.2); sh(tm("a3"), .4); sh(tm("a6") + 1.5, .5); put(fx, fade(np.tile(rumble, 2)[: int(2.6 * SR)], .15, 1.2), te("a7") - .5, .8, 0); put(fx, fade(rumble, .1, .9), tm("a8") + .1, .35, 0)
put(fx, whoosh, tm("h2") - .1, .4, .3); sh(tm("b6") + 1.6, .45); put(fx, whoosh, tm("b9") + 1.1, .35, .3)
sh(tm("d1") + .9, .7, 0); sh(tm("d1") + 1.5, .5, .3); sh(tm("d2") + .1, .35, -.2); put(fx, whoosh, tm("d5") + .05, .5, 0); sh(tm("d5") + 1.7, .5, .2); sh(te("d5") - .4, .5, -.2)
sh(tm("e3") + .9, .35, -.3); sh(tT + .05, .8, 0); sh(tT + .5, .5, .3); sh(tm("e5") + 1.9, .4, .2); put(fx, whoosh, tm("e7") + .2, .5, 0); sh(tm("e7") + .35, .7, 0); sh(tm("e7") + .9, .45, .3); sh(tc + .1, .4, .2)
for i, m in enumerate(meta):
    a = load(f"audio/s{i}.wav"); put(vo, sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), a).astype(np.float32), S[i], 1.0)
v = vo[:, 0]; v = X.compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0); vo[:, 0] = vo[:, 1] = v.astype(np.float32)
envl = np.sqrt(np.convolve(v ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), "same")); act = (envl > .02).astype(np.float32); k = int(.35 * SR); sm = np.convolve(act, np.ones(k) / k, "same"); sm = np.maximum(sm, np.convolve(sm, np.ones(k) / k, "same"))
duck = 1 - np.clip(sm * 1.6, 0, 1); gm = 10 ** ((-8 * (1 - duck)) / 20); ga = 10 ** ((-4 * (1 - duck)) / 20)
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
mus *= (.05 / rms(mus)); amb *= (.011 / rms(amb)); vo *= (.11 / rms(vo[np.abs(vo[:, 0]) > .01]))
mix = vo + mus * gm[:, None] + amb * ga[:, None] + fx * .45
mix = np.stack([X.limit(mix[:, 0], .89), X.limit(mix[:, 1], .89)], 1)[: int(DUR * SR)]
o = int(.7 * SR); mix[-o:] *= np.linspace(1, 0, o)[:, None] ** 1.5          # the sound fades over the last .7 s
sf.write("mix.wav", mix, SR); print("mix ok", round(DUR, 2), "s; peaks", [round(float(np.abs(b).max()), 2) for b in (vo, mus, amb, fx)], "rms dB voice/music", round(20 * np.log10(rms(vo[np.abs(vo[:, 0]) > .01]) / rms(mus)), 1))

