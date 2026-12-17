# Original score + foley + voice mix for "The King Who Would Not Leave His Dog". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot (birds, wind, shimmer, whoosh, rumble).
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
# ---- the hook: bright D major from the first frame; a shimmer for the chariot; small steps for the dog; one low string for the choice
tune(0.0, te("h1") + .2, ["D4", "F#4", "A4", None, "B4", "A4", "F#4", None], .2, "koto", .5); beat(0.0, te("h1") + .2, .2, .5); n(0.0, "guqin", "D2", 3, .5, 0)
gliss(tm("h2"), ["D4", "F#4", "A4", "D5", "F#5", "A5"], .07, "harp", .56, .2); arps(tm("h2") + .6, tm("h2") + 3.0, DMAJ, 1.4, .36)
tune(tm("h2") + (te("h2") - tm("h2")) * .7, te("h2") + .2, ["A4", None, "F#4", "A4", None, "D5"], .2, "kalimba", .42)
n(tm("h3") + .05, "guqin", "D2", 4, .6, 0); phrase(tm("h3") + .4, ["F#4", None, "E4", None, "D4", None, None, "A4"], .32, "koto", .44, -.2); gliss(te("h3") - .2, ["D4", "F#4", "A4", "D5"], .08, "harp", .5, .2)
# ---- the city: a stately round; slower when he gives the crown away; a walking tune for the road; the dog's little skip
tune(S[1] + .2, te("a2") - .2, ["D4", "F#4", "A4", "F#4", "B4", "A4", "F#4", "E4", "D4", "E4", "F#4", "A4", "B4", "D5", "B4", "A4"], .27, "koto", .42); arps(tm("a2"), te("a3"), DMAJ, 2.16, .34)
phrase(tm("a3") + .2, ["A4", None, None, "F#4", None, None, "D4"], .38, "harp", .4, .2)
tune(tm("a4") + .1, te("a4") - .2, ["D4", "E4", "F#4", "A4", "B4", "A4", "F#4", "E4"], .25, "koto", .44); beat(tm("a4") + .1, te("a4") - .2, .25, .45); n(tm("a4") + .1, "guqin", "D2", 4, .45, 0)
n(tm("a5") + .1, "guqin", "B1", 5, .55, 0); phrase(tm("a5") + .3, ["F#4", None, None, "E4", None, None, "D4"], .4, "koto", .4, -.2)
tune(tm("a6") + .1, te("a6") - .1, ["A4", "D5", None, "A4", "B4", "D5", None, "F#5", "D5", None, "B4", "A4"], .19, "kalimba", .42, .3); beat(tm("a6") + .1, te("a6") - .1, .19, .35)
phrase(tm("a7") + .2, ["A4", None, "B4", None, "D5"], .34, "kalimba", .36, .3); n(tm("a7") + .2, "guqin", "D2", 4, .4, 0)
# ---- the long walk: a steady walking round; it thins as the snow begins; the wind takes over on the steep path
tune(tm("b1") + .1, te("b1") - 1.6, ["D4", "E4", "F#4", "A4", "B4", "A4", "F#4", "E4", "D4", "F#4", "A4", "B4", "D5", "B4", "A4", "F#4"], .26, "koto", .44); beat(tm("b1") + .1, te("b1") - 1.6, .26, .45); arps(tm("b1") + .1, te("b1") - 1.0, DMAJ, 2.08, .32)
n(te("b1") - 1.3, "harp", "A5", None, .3, .3, harmonic=True); n(te("b1") - .6, "harp", "D6", None, .26, -.3, harmonic=True)
n(tm("b2") + .1, "guqin", "D2", 5, .6, 0); n(tm("b2") + .2, "guqin", "A1", 5, .5, 0); tune(tm("b2") + .4, te("b2"), ["D4", "F4", "D4", "A4", "D4", "F4", "E4", "C#4"], .24, "koto", .36)
# ---- the falls: the music stops; one low string and one falling note for each of them; then a single thin note
for id_, f_, p_ in (("b3", 0, "A4"), ("b4", 0, "G4"), ("b4", .5, "F4"), ("b5", 0, "E4"), ("b6", 0, "D4")):
    t_ = tm(id_) + (te(id_) - tm(id_)) * f_ + .25; n(t_, "guqin", "D2", 4, .5, 0); n(t_ + .1, "koto", p_, None, .46, -.2); n(t_ + .9, "harp", p_, None, .26, .3, harmonic=True)
n(tm("b7") + .2, "guqin", "Bb1", 6, .55, 0); phrase(tm("b7") + .6, ["F4", None, None, "E4", None, None, "D4"], .44, "koto", .4, -.2)
for k_, p_ in enumerate(["D4", "A4", "D5"]): n(te("b8") - 1.6 + k_ * .5, "koto", p_, None, .48, 0)
n(tm("b8") + .2, "guqin", "D2", 5, .45, 0)
tune(tm("b9") + .2, te("b9"), ["A4", None, "B4", None, "D5", None, "B4", None], .2, "kalimba", .38, .3)
n(tm("b10") + .1, "kalimba", "D5", None, .44, .2); n(tm("b10") + .5, "harp", "A5", None, .3, .3, harmonic=True)
# ---- thunder: drums and a low string; the big run as the chariot comes down; a broad, slow chord under Indra
tq = tm("c1")
for k_ in range(8): drum(tq + k_ * .2, .85 - k_ * .06, 50 + (k_ % 2) * 14, 1.0)
n(tq, "guqin", "D2", 5, .7, 0); n(tq + .1, "guqin", "A1", 5, .6, 0)
gliss(tm("c2") + .1, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .08, "harp", .7, 0); arps(tm("c2") + 1.2, te("c2"), DMAJ, 1.6, .4, top=("A5", "F#5", "D5", "E5"))
n(tm("c3") + .1, "guqin", "D2", 6, .55, 0); arps(tm("c3") + .3, te("c3"), (DMAJ[0], DMAJ[2]), 2.0, .36)
phrase(tm("c4") + .1, ["A4", "B4", "D5", None, "F#5"], .3, "kalimba", .36, .3)
phrase(tm("c5") + .3, ["F#4", None, None, "A4", None, None, "D5"], .42, "harp", .38, .2)
for k_, p_ in enumerate(["D4", "F#4", "A4"]): n(tm("c6") + .1 + k_ * .5, "koto", p_, None, .46, 0)
n(tm("c6") + .1, "guqin", "D2", 4, .45, 0)
# ---- the argument: a low string and a minor round under Indra; a bare line under the king's answer; the score drops out before the choice
n(tm("c7") + .1, "guqin", "Bb1", 6, .55, 0); tune(tm("c7") + .4, te("c7") - .4, ["D4", "F4", "D4", "A4", "D4", "F4", "E4", "C#4"], .26, "koto", .34)
n(tm("c8") + .1, "guqin", "A1", 6, .6, 0); drum(tm("c8") + .1, .6, 60, .8); phrase(tm("c8") + (te("c8") - tm("c8")) * .3, ["A4", None, "G4", None, "F4", None, "E4", None, "D4"], .3, "koto", .4, -.2)
arps(tm("c9") + .2, te("c9") - .3, (DMIN[0], DMIN[1], DMAJ[2], DMAJ[0]), 1.8, .36, top=("F5", "D5", "B4", "F#5"))
arps(tm("c10") + .2, te("c10") - 2.6, DMAJ, 1.8, .36); n(te("c10") - 2.2, "harp", "A5", None, .3, .3, harmonic=True)
n(tm("c12") + .1, "guqin", "D2", 6, .5, 0); n(te("c12") + .15, "koto", "D3", None, .62, 0); drum(te("c12") + .15, .7, 58, .9)
# ---- the turn: silence; one high harmonic; the dog glows on a rising run; the full run for Dharma; warm slow chords under his blessing
n(tm("d1") + 1.6, "harp", "A5", None, .26, .3, harmonic=True)
t = tm("d2") + .2; i = 0
up = ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6"]
while t < te("d2") + .4: n(t, "kalimba", up[min(len(up) - 1, i)], None, .36, -.3 + .2 * (i % 3)); t += .22; i += 1
tD = tm("d3") - .1 + (te("d3") - tm("d3")) * .3
gliss(tD, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .08, "harp", .72, 0); drum(tD, .7, 60, .9); n(tD, "guqin", "D2", 6, .62, 0); arps(tD + 1.4, te("d3"), DMAJ, 1.8, .38, top=("A5", "F#5", "D5", "E5"))
n(tm("d4") + .1, "guqin", "G2", 5, .5, 0); gliss(tm("d4") + .2, ["G3", "B3", "D4", "G4", "B4"], .12, "harp", .5, .2)
arps(tm("d5") + .2, te("d5"), DMAJ, 2.0, .38, top=("F#5", "D5", "B4", "E5")); n(tm("d5") + .2, "guqin", "D2", 6, .45, 0)
phrase(tm("d6") + .2, ["A4", None, None, "D5", None, None, "F#5"], .4, "harp", .42, .2); n(tm("d6") + .2, "guqin", "D2", 5, .5, 0)
# ---- the rise: a festive round, then a climb into the sky
tune(tm("d7") + .1, te("d7"), ["D4", "F#4", "A4", "F#4", "B4", "A4", "F#4", "E4", "D4", "E4", "F#4", "A4", "B4", "D5", "B4", "A4"], .2, "koto", .46); beat(tm("d7") + .1, te("d7"), .2, .5)
t = tm("d8") + .2; i = 0
while t < te("d8") - 1.0: n(t, "kalimba", up[min(len(up) - 1, i)], None, .38, -.3 + .2 * (i % 3)); (i % 2 == 0) and n(t, "harp", up[min(len(up) - 1, i)], None, .3, .2); t += .36; i += 1
n(tm("d8") + .2, "guqin", "D2", 6, .5, 0); gliss(te("d8") - .8, ["D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .07, "harp", .66, 0)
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
bed("sfx/birds.wav", S[1], tm("b1") + (te("b1") - tm("b1")) * .46, .9); bed("sfx/birds.wav", tm("m1"), DUR, .3)
bed("sfx/wind.wav", tm("b1") + (te("b1") - tm("b1")) * .6, tm("c1"), 1.0); bed("sfx/wind.wav", tm("b2"), te("b2") + .4, 1.4); bed("sfx/wind.wav", tm("d1") - .4, tm("d2"), .7); bed("sfx/wind.wav", tm("d8"), tm("m1"), .5); bed("sfx/wind.wav", 0, DUR, .15)
L = lambda f: load(f"sfx/{f}.wav"); whoosh, shim, rumble = L("whoosh"), L("shimmer"), L("rumble")
sh = lambda t, g=.55, pan=.2: put(fx, fade(shim, .03, .25), t, g, pan)
sh(tm("h2") + .1, .6, 0); sh(tm("h2") + .8, .4, .3); put(fx, whoosh, tm("a6") + .1, .35, -.3)
put(fx, whoosh, tm("b2") + .1, .45, .3); put(fx, whoosh, tm("b2") + 1.6, .4, -.3)
put(fx, fade(np.tile(rumble, 3)[: int(3.0 * SR)], .05, 1.2), tm("c1") - .1, 1.0, 0); put(fx, whoosh, tm("c2"), .45, .3); sh(tm("c2") + .2, .7, 0); sh(tm("c2") + 1.2, .5, .3); sh(tm("c4") + .2, .4, .2)
sh(tm("d2") + .3, .6, -.2); sh(tm("d2") + 1.2, .6, .2); sh(tD, .8, 0); sh(tD + .6, .5, .3); sh(tm("d4") + .3, .4, -.2); sh(tm("d6") + .4, .4)
put(fx, whoosh, tm("d7") + .2, .4, -.3); sh(tm("d8") + .4, .5, -.2); sh(te("d8") - .8, .7, 0); sh(tc + .1, .4, .2)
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

