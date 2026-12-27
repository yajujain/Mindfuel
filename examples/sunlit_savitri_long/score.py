# Original score + foley + voice mix for "The Princess Who Followed Death". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot (birds, wind, crickets, shimmer, whoosh, rumble); the axe is a synthesized knock.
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
ROUND = ["D4", "F#4", "A4", "F#4", "B4", "A4", "F#4", "E4", "D4", "E4", "F#4", "A4", "B4", "D5", "B4", "A4"]
MINR = ["D4", "F4", "D4", "A4", "D4", "F4", "E4", "C#4"]
WALKR = ["D4", "A4", "F4", "A4", "D4", "Bb4", "A4", "F4"]
fr = lambda i, f: tm(i) + (te(i) - tm(i)) * f
def chop(t, g=.8): drum(t, .5, 170, g); drum(t + .012, .3, 420, g * .6)
def steps(t0, t1, step=.52, g=.35):
    t, i = t0, 0
    while t < t1: drum(t, .22, 120 + (i % 2) * 20, g); t += step; i += 1
# ---- the hook: a walking minor round and a low string from the first frame; a bright run for the light; one low string under the question
n(0.0, "guqin", "D2", 5, .62, 0); tune(0.05, te("h1") + .2, WALKR, .22, "koto", .46); steps(0.1, te("h1"), .44, .4)
gliss(tm("h2"), ["D4", "F4", "A4", "D5", "A5"], .07, "harp", .56, 0); tune(tm("h2") + .5, te("h2") - .3, WALKR, .24, "koto", .42); steps(fr("h2", .3), te("h2"), .48, .35); n(fr("h2", .3), "guqin", "A1", 4, .5, 0)
n(tm("h3") + .05, "guqin", "D2", 4, .6, 0); phrase(tm("h3") + .3, ["F4", None, "E4", None, "D4", None, None, "A4", None, "D5"], .26, "koto", .44, -.2); gliss(te("h3") + .1, ["D4", "F#4", "A4", "D5", "F#5"], .07, "harp", .5, .2)
# ---- Madra and the search: a bright round with a hand drum; a walking tune; chops in the forest; gentle chords for the hut
tune(S[1] + .2, te("a2") - .2, ROUND, .27, "koto", .42); beat(tm("a2"), te("a2") - .2, .27, .36); arps(tm("a2"), te("a2"), DMAJ, 2.16, .32)
arps(tm("a3") + .1, te("a3"), (DMAJ[0], DMAJ[2]), 1.7, .38, top=("A5", "D6")); n(tm("a3") + .1, "guqin", "D2", 4, .45, 0)
tune(tm("a4") + .1, fr("a4", .5), ROUND, .22, "koto", .44); beat(tm("a4") + .1, fr("a4", .5), .22, .4); phrase(fr("a4", .52), ["A4", None, "B4", None, "D5", None, "F#5"], .3, "kalimba", .38, .3)
for j in range(3): chop(fr("a4", .62) + j * 1.14 + .28)
arps(tm("a5") + .1, te("a5"), DMAJ, 1.9, .34, top=("F#5", "D5", "B4", "E5")); n(fr("a5", .3), "guqin", "B1", 5, .45, 0)
# ---- the warning: the round stops; a low string and a slow minor line; a single drum on "die"; a firm rising line for her answer
n(tm("a6") + .1, "guqin", "Bb1", 6, .55, 0); tune(tm("a6") + .5, te("a6"), MINR, .3, "koto", .32)
n(tm("a7") + .1, "guqin", "A1", 6, .6, 0); phrase(fr("a7", .45), ["A4", None, "G4", None, "F4", None, "E4"], .3, "koto", .4, -.2); drum(te("a7") - .5, .7, 56, .9); n(te("a7") - .5, "guqin", "D2", 5, .6, 0)
arps(tm("a8"), te("a8"), DMIN[:2], 1.2, .34)
phrase(tm("a9") + .1, ["D4", None, "F#4", None, "A4", None, None, "D5"], .3, "harp", .46, .2); n(tm("a9") + .1, "guqin", "D2", 5, .5, 0); gliss(te("a9") + .15, ["D4", "F#4", "A4", "D5", "F#5", "A5"], .08, "harp", .56, 0)
# ---- the year: a wedding round; it thins at night to single notes, one for each day counted; bare harmonics for the fast
tune(tm("b1") + .1, te("b1") - .2, ROUND, .24, "koto", .44); beat(tm("b1") + .1, fr("b1", .6), .24, .4); arps(tm("b1"), te("b1"), DMAJ, 1.92, .32)
arps(tm("b2") + .1, fr("b2", .5), DMAJ[:2], 1.6, .32); n(fr("b2", .52), "guqin", "D2", 5, .5, 0)
for j, p_ in enumerate(("A4", "G4", "F4", "E4", "D4")): n(fr("b2", .55) + j * .42, "kalimba", p_, None, .38, .3 * (-1) ** j)
n(tm("b3") + .1, "guqin", "Bb1", 6, .5, 0)
for j, p_ in enumerate(("D5", "A4", "F4")): n(fr("b3", .34) + j * 1.2, "harp", p_, None, .34, .3, harmonic=True); n(fr("b3", .34) + j * 1.2 + .1, "koto", p_, None, .3, -.2)
# ---- the last day: a light morning round; chops; the round breaks off; one low string; then nothing
tune(tm("b4") + .1, te("b4"), ROUND, .25, "koto", .4); phrase(tm("b5") + .1, ["A4", None, "F4", None, "D4"], .34, "harp", .4, .2); n(tm("b5") + .1, "guqin", "D2", 4, .4, 0)
tune(tm("b6"), fr("b6", .5), ROUND, .2, "koto", .44); beat(tm("b6"), fr("b6", .5), .2, .4)
for j in range(2): chop(tm("b6") + .28 + j * 1.14)
n(fr("b6", .56), "guqin", "A1", 6, .62, 0); drum(fr("b6", .56), .6, 58, .8)
phrase(tm("b7") + .2, ["F4", None, None, "E4", None, None, "D4"], .4, "koto", .36, -.2); n(te("b7") - .2, "harp", "A5", None, .24, .3, harmonic=True)
n(tm("b8") + .2, "guqin", "D2", None, .55, 0)
# ---- Yama: a low string and slow drums, broad and grave rather than frightening; a rising shimmer as the light is drawn; a walking minor round for the road south
n(tm("c1") + .1, "guqin", "A1", 6, .6, 0); drum(tm("c1") + .1, .6, 54, .8); drum(fr("c1", .55), .5, 54, .7)
n(tm("c2") + .1, "guqin", "D2", 7, .66, 0); arps(tm("c2") + .3, te("c2"), DMIN, 1.8, .38); drum(fr("c2", .35), .7, 50, .9)
n(tm("c3") + .1, "guqin", "Bb1", 6, .6, 0); phrase(fr("c3", .5), ["D4", None, None, "C#4", None, None, "D4"], .4, "koto", .38, -.2)
gliss(fr("c4", .1), ["D4", "F4", "A4", "D5", "F5", "A5"], .16, "harp", .46, 0); n(tm("c4") + .1, "guqin", "D2", 6, .55, 0); tune(fr("c4", .72), te("c4") + .2, WALKR, .26, "koto", .4); steps(fr("c4", .72), te("c4") + .2, .5, .4)
phrase(tm("c5") + .1, ["D4", None, "F4", None, "A4", None, None, "D5"], .34, "harp", .42, .2); n(fr("c5", .55), "guqin", "D2", 5, .55, 0); tune(fr("c5", .55), te("c5") + .3, WALKR, .24, "koto", .44); steps(fr("c5", .55), te("c5") + .3, .46, .4)
n(tm("c6") + .1, "guqin", "A1", 6, .62, 0); drum(tm("c6") + .1, .6, 54, .8)
arps(tm("c7") + .2, te("c7"), (DMIN[0], DMIN[1], DMAJ[2], DMAJ[3]), 1.7, .36); tune(fr("c7", .3), fr("c7", .78), WALKR, .26, "kalimba", .32, .3); steps(fr("c7", .3), fr("c7", .78), .5, .3)
phrase(tm("c8") + .2, ["A4", None, "B4", None, "D5"], .32, "kalimba", .4, .3)
n(tm("c9") + .1, "guqin", "D2", 6, .55, 0); arps(tm("c9") + .2, te("c9"), (DMAJ[0], DMAJ[2]), 1.7, .36)
phrase(tm("c10") + .1, ["D4", "F#4", "A4", None, "D5"], .3, "harp", .44, .2)
# ---- the gifts: a bright run for each one; the walking round, now in the major
for id_, f_ in (("c11", 0.0), ("c11", .7), ("c12", .4)): gliss(fr(id_, f_) + .05, ["D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .07, "harp", .6, 0); n(fr(id_, f_) + .6, "kalimba", "D6", None, .3, .3)
tune(fr("c11", .22), fr("c11", .68), ROUND, .24, "koto", .42); steps(fr("c11", .22), fr("c11", .68), .48, .3); arps(tm("c12") + .1, te("c12"), DMAJ[:2], 1.3, .34)
tune(tm("c13") + .1, te("c13") - .2, ROUND, .26, "koto", .42); steps(tm("c13") + .1, fr("c13", .55), .5, .3); n(fr("c13", .55), "guqin", "G2", 5, .5, 0)
phrase(tm("c14") + .1, ["A4", None, "B4", None, "D5", None, None, "F#5"], .34, "harp", .42, .2); n(tm("c14") + .1, "guqin", "D2", 5, .45, 0)
gliss(tm("c15") + .05, ["D4", "F#4", "A4", "D5", "F#5"], .08, "harp", .5, 0); n(te("c15") - .3, "guqin", "D2", 4, .5, 0)
# ---- the turn: the score drops out; one high harmonic for her smile; a bare line under her question; silence; then the big run as the noose opens
n(tm("c16") + .9, "harp", "A5", None, .28, .3, harmonic=True); n(te("c16") - .1, "harp", "D6", None, .26, -.3, harmonic=True)
phrase(fr("c17", .42), ["D4", None, None, "F#4", None, None, "A4"], .5, "koto", .32, -.2)
n(tm("c18") + .2, "guqin", "D2", 5, .45, 0)
tL = tm("c19") + .9; n(tm("c19") + .1, "harp", "A5", None, .28, .3, harmonic=True); drum(tL, .8, 52, 1.0); n(tL, "guqin", "D2", 7, .7, 0); gliss(tL + .1, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .1, "harp", .74, 0); n(tL + 1.3, "kalimba", "D6", None, .34, .3)
arps(tm("c20") + .1, te("c20") + .4, DMAJ, 1.7, .42, top=("A5", "F#5", "D5", "E5")); n(tm("c20") + .1, "guqin", "D2", 6, .55, 0); tune(fr("c20", .5), te("c20") + .3, ["A4", "D5", None, "F#5", "D5", None, "A5"], .2, "kalimba", .4, .3)
# ---- home: a rising run as he wakes; warm chords at night; a festive round with a drum for the morning; broad chords for the last line
gliss(tm("d1"), ["D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .08, "harp", .64, 0); arps(tm("d1") + .8, te("d2"), DMAJ, 1.5, .38, top=("A5", "F#5", "D5", "E5"))
arps(tm("d3") + .1, fr("d3", .6), (DMAJ[0], DMAJ[1], DMAJ[2]), 1.6, .34); steps(tm("d3") + .1, fr("d3", .3), .5, .3); gliss(fr("d3", .6), ["D4", "F#4", "A4", "D5", "F#5", "A5"], .08, "harp", .6, 0); n(fr("d3", .6), "guqin", "D2", 5, .5, 0); phrase(fr("d3", .7), ["A4", None, "D5", None, "F#5"], .34, "kalimba", .4, .3)
tune(tm("d4") + .1, te("d4") + .2, ROUND, .2, "koto", .46); beat(tm("d4") + .1, te("d4") + .2, .2, .5); gliss(fr("d4", .55), ["D4", "F#4", "A4", "D5", "F#5"], .07, "harp", .54, .2)
n(tm("d5") + .1, "guqin", "D2", 6, .5, 0); arps(tm("d5") + .2, te("d5") - .4, DMAJ, 1.9, .38, top=("F#5", "D5", "B4", "E5")); phrase(fr("d5", .65), ["A4", None, None, "D5", None, None, "F#5"], .4, "harp", .42, .2)
# ---- the moral: a calm line, then one full chord that rings out under the question
phrase(tm("m1") + .1, ["D4", "F#4", "A4", None, "B4", "A4", "F#4", None, "E4", "F#4", "A4", None, "F#4", "E4", "D4", None, "G4", "F#4", "E4", None, "A4", None, "D5"], .3, "harp", .44, .2)
arps(tm("m1"), tm("m3") + 1.2, DMAJ, 2.2, .36)
tc = te("m3") + .25; gliss(tc, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"], .06, "harp", .72, 0); n(tc, "guqin", "D2", None, .62, 0); n(tc + .1, "kalimba", "D6", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g)
bed("sfx/wind.wav", 0, S[1] + .3, .8); bed("sfx/birds.wav", S[1], tm("a6"), .8); bed("sfx/birds.wav", tm("b1"), fr("b2", .5), .9); bed("sfx/crickets.wav", fr("b2", .5), tm("b4"), 1.0)
bed("sfx/birds.wav", tm("b4"), tm("b8"), .9); bed("sfx/wind.wav", tm("b8"), tm("c6"), .7); bed("sfx/wind.wav", tm("c6"), tm("d1"), .9); bed("sfx/birds.wav", tm("d1"), tm("d3"), .8); bed("sfx/crickets.wav", tm("d3"), tm("d4"), 1.0); bed("sfx/birds.wav", tm("d4"), DUR, .6)
L = lambda f: load(f"sfx/{f}.wav"); whoosh, rumble = L("whoosh"), L("rumble"); shim = L("shimmer")[int(9.6 * SR): int(11.6 * SR)]
sh = lambda t, g=.55, pan=.2: put(fx, fade(shim, .03, .6), t, g, pan)
rb = lambda t, g=.9, n_=2.0: put(fx, fade(rumble[: int(n_ * SR)], .05, 1.0), t, g, 0)
sh(tm("h2") + .1, .5, 0); sh(fr("a2", .1), .4); sh(te("a9") + .2, .4)
rb(tm("c1") + .1, .6); put(fx, whoosh, tm("c1") + .1, .4, -.3); rb(fr("c2", .35), .7); sh(fr("c4", .2), .6, 0); put(fx, whoosh, fr("c4", .72), .35, -.3)
sh(fr("c9", .1), .35); sh(tm("c11") + .1, .5, .2); sh(fr("c11", .7) + .1, .5, -.2); sh(fr("c12", .4) + .1, .5, .2); sh(tm("c15") + .1, .4)
sh(tL + .2, .8, 0); sh(tL + 1.1, .5, .3); put(fx, whoosh, tL, .4, 0); sh(fr("c20", .4), .5, -.2); sh(tm("d1") + .1, .6, 0); sh(fr("d3", .6) + .1, .5); sh(fr("d4", .55) + .1, .5); sh(tc + .1, .4, .2)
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

