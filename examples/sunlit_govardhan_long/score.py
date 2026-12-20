# Original score + foley + voice mix for "The Boy Who Held Up a Mountain". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot (birds, wind, rain, thunder, shimmer, whoosh, rumble, a cow).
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
UP = ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6"]
fr = lambda i, f: tm(i) + (te(i) - tm(i)) * f
def roll(t, k=8, v=.85, g=1.0):
    for j in range(k): drum(t + j * .2, v - j * .06, 50 + (j % 2) * 14, g)
# ---- the hook: the storm on drums and a low string from the first frame; a bright run when the mountain is seen; one low string under the question
roll(0.0, 7, .8, .9); n(0.0, "guqin", "D2", 4, .65, 0); tune(0.1, te("h1") + .2, MINR, .2, "koto", .46)
n(tm("h2"), "guqin", "A1", 3, .5, 0); tune(tm("h2") + .1, fr("h2", .2), MINR, .22, "koto", .4)
gliss(fr("h2", .2), ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .07, "harp", .68, 0); drum(fr("h2", .2), .7, 60, .9); arps(fr("h2", .2) + .9, te("h2") - .4, DMAJ, 1.5, .4, top=("A5", "F#5", "D5", "E5"))
n(tm("h3") + .05, "guqin", "D2", 4, .6, 0); phrase(tm("h3") + .3, ["F4", None, "E4", None, "D4", None, None, "A4"], .26, "koto", .44, -.2); drum(te("h3") + .1, .6, 58, .8)
# ---- Vraja: a bright round with a hand drum; a broad chord for Indra; gentle chords under the boy and his father; a festive round for the new feast
tune(S[1] + .2, te("a2") - .2, ROUND, .27, "koto", .42); beat(tm("a2"), te("a2") - .2, .27, .4); arps(tm("a2"), te("a2"), DMAJ, 2.16, .32)
gliss(tm("a3") + .1, ["D4", "F#4", "A4", "D5"], .08, "harp", .5, .2); tune(tm("a3") + .5, fr("a3", .42), ROUND, .24, "koto", .42); n(fr("a3", .42), "guqin", "D2", 5, .55, 0); arps(fr("a3", .42) + .2, te("a3"), (DMAJ[0], DMAJ[2]), 1.6, .4, top=("A5", "D6"))
tune(tm("a4") + .1, fr("a4", .68), ROUND, .24, "koto", .42); beat(tm("a4") + .1, fr("a4", .68), .24, .4); phrase(fr("a4", .7), ["A4", None, "F#4", None, "D4"], .34, "harp", .4, .2)
phrase(tm("a5") + .1, ["A4", None, "B4", None, "D5"], .32, "kalimba", .38, .3)
n(tm("a6") + .1, "guqin", "D2", 5, .45, 0); arps(tm("a6") + .2, te("a6") - 1.8, (DMAJ[0], DMAJ[1]), 1.8, .34); n(te("a6") - 1.7, "guqin", "B1", 4, .5, 0); phrase(te("a6") - 1.5, ["F#4", None, "E4", None, "D4"], .3, "koto", .38, -.2)
arps(tm("a7") + .2, te("a7"), DMAJ, 1.9, .36, top=("F#5", "D5", "B4", "E5")); tune(fr("a7", .36), fr("a7", .8), ["A4", "B4", "D5", None, "F#5", "D5", "B4", None], .26, "kalimba", .34, .3)
phrase(tm("a8") + .1, ["D4", "F#4", "A4", None, "D5", None, "F#5"], .3, "harp", .44, .2); n(tm("a8") + .1, "guqin", "D2", 4, .45, 0)
phrase(tm("a9") + .2, ["A4", None, "B4", None, "A4", None, None, "D5", "F#5", "A5"], .22, "kalimba", .38, .3)
tune(tm("a10") + .1, te("a10") + .3, ROUND, .2, "koto", .46); beat(tm("a10") + .1, te("a10") + .3, .2, .5); gliss(te("a10") + .3, ["D4", "F#4", "A4", "D5", "F#5"], .07, "harp", .5, .2)
# ---- heaven: the round stops; a low string and a minor round under the watching king; drums as his anger grows
n(tm("b1") + .1, "guqin", "Bb1", 6, .55, 0); tune(tm("b1") + .4, te("b1"), MINR, .28, "koto", .32)
n(tm("b2") + .1, "guqin", "A1", 6, .6, 0); drum(tm("b2") + .1, .6, 60, .8); drum(fr("b2", .55), .75, 56, .9); phrase(fr("b2", .55), ["A4", None, "G4", None, "F4", None, "E4", None, "D4"], .2, "koto", .42, -.2)
tune(tm("b3") + .1, te("b3"), MINR, .22, "koto", .42); beat(tm("b3") + .1, te("b3"), .22, .55); n(tm("b3"), "guqin", "D2", 5, .6, 0); n(fr("b3", .62), "guqin", "A1", 5, .6, 0)
roll(tm("b4"), 8, .9, 1.0); n(tm("b4"), "guqin", "D2", 5, .7, 0); gliss(fr("b4", .55), ["D5", "A4", "F4", "D4", "A3", "F3", "D3"], .09, "harp", .6, 0)
# ---- the storm: one low string as the sky turns; drums and a fast minor round; it thins around the calm boy; silence before the lift
n(tm("c1") + .1, "guqin", "D2", 6, .6, 0); n(tm("c1") + .9, "guqin", "A1", 6, .5, 0)
tune(tm("c2"), te("c3"), MINR, .2, "koto", .42); beat(tm("c2"), te("c2") + .2, .2, .6); roll(fr("c2", .5), 6, .85, 1.0); arps(tm("c3") + .2, te("c3"), DMIN, 1.7, .36)
tune(tm("c4"), te("c5"), ["D4", "F4", "A4", "D5", "C#5", "A4", "F4", "E4"], .17, "koto", .46); beat(tm("c4"), te("c5"), .17, .55); n(tm("c5"), "guqin", "D2", 3, .6, 0)
n(tm("c6") + .2, "harp", "A5", None, .3, .3, harmonic=True); n(tm("c6") + 1.2, "harp", "D6", None, .28, -.3, harmonic=True); phrase(fr("c6", .5), ["D4", None, None, "F#4", None, None, "A4"], .36, "harp", .4, .2)
n(tm("c7") + .1, "guqin", "D2", 5, .5, 0); phrase(tm("c7") + .3, ["D4", None, "E4", None, "F#4", None, "A4"], .36, "koto", .4, -.2); n(te("c7") + .1, "harp", "A5", None, .26, .3, harmonic=True)
tL = tm("c8") + .1; drum(tL, .9, 52, 1.0); n(tL, "guqin", "D2", 7, .7, 0); gliss(tL + .15, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .1, "harp", .74, 0); n(tL + 1.3, "kalimba", "D6", None, .34, .3)
arps(tm("c9") + .1, te("c9") - .2, DMAJ, 1.6, .4, top=("A5", "F#5", "D5", "E5")); tune(fr("c9", .74), te("c9") + .2, ["A4", "D5", None, "F#5", "D5", None, "A5"], .18, "kalimba", .4, .3)
n(tm("c10") + .1, "guqin", "D2", 6, .5, 0); arps(tm("c10") + .2, te("c10"), (DMAJ[0], DMAJ[2], DMAJ[0], DMAJ[3]), 1.5, .36)
tune(tm("c11") + .1, te("c11") - .2, ROUND, .26, "koto", .42); beat(tm("c11") + .1, te("c11") - .2, .26, .36); arps(tm("c11") + .1, te("c11"), DMAJ, 2.08, .3)
n(tm("c12") + .1, "guqin", "A1", 4, .55, 0); drum(tm("c12") + .1, .6, 56, .8); phrase(fr("c12", .52), ["A4", None, "B4", None, "D5", None, "F#5"], .3, "kalimba", .36, .3)
# ---- seven days: one note for each day; slow chords; a steady round that does not waver
for k_, (f_, p_) in enumerate(((0, "D4"), (.42, "F#4"), (.72, "A4"))): n(fr("d1", f_) + .1, "koto", p_, None, .48, 0); n(fr("d1", f_) + .15, "harp", p_, None, .28, .3, harmonic=True)
n(tm("d1") + .1, "guqin", "D2", 5, .45, 0); arps(tm("d2") + .2, te("d2"), DMAJ, 1.9, .34, top=("F#5", "D5", "B4", "E5"))
n(tm("d3") + .1, "guqin", "Bb1", 5, .55, 0); arps(tm("d3") + .2, te("d3"), DMIN, 1.5, .34)
tune(tm("d4") + .1, te("d4") - .3, ["D4", "A4", "D4", "A4", "F#4", "A4", "D5", "A4"], .24, "koto", .44); n(tm("d4") + .1, "guqin", "D2", 6, .5, 0); gliss(te("d4"), ["D4", "F#4", "A4", "D5"], .1, "harp", .5, .2)
n(tm("d5") + .3, "harp", "A5", None, .3, .3, harmonic=True); n(tm("d5") + 1.2, "harp", "F#5", None, .28, -.3, harmonic=True); n(tm("d5") + 2.0, "harp", "D5", None, .26, .2, harmonic=True)
n(tm("d6") + .1, "guqin", "G2", 5, .5, 0); phrase(tm("d6") + .3, ["B4", None, "D5", None, "G5"], .3, "kalimba", .38, .3)
roll(tm("d7"), 5, .8, .9); n(tm("d7"), "guqin", "D2", 4, .6, 0); phrase(fr("d7", .4), ["D4", None, "F#4", None, "A4", None, None, "D5"], .3, "harp", .42, .2)
n(tm("d8") + .1, "guqin", "B1", 6, .5, 0); phrase(tm("d8") + .3, ["F#4", None, None, "E4", None, None, "D4", None, None, None, "A3"], .3, "koto", .4, -.2)
# ---- the sun: a rising run and bright chords; a walking round as they leave; one soft thump as the hill is set down; a festive round; broad chords for the bow
gliss(tm("e1"), ["D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .08, "harp", .64, 0); arps(tm("e1") + .8, te("e2"), DMAJ, 1.5, .38, top=("A5", "F#5", "D5", "E5"))
tune(tm("e3") + .1, fr("e3", .44), ROUND, .24, "koto", .42); beat(tm("e3") + .1, fr("e3", .44), .24, .36)
tS = fr("e3", .84) - .45; n(fr("e3", .46), "guqin", "D2", 6, .5, 0); phrase(fr("e3", .46) + .2, ["A4", None, None, "F#4", None, None, "D4"], .32, "harp", .4, .2); drum(tS, .8, 50, 1.0); gliss(tS + .25, ["D4", "F#4", "A4", "D5", "F#5"], .08, "harp", .56, .2)
tune(tm("e4") + .1, te("e4") + .2, ROUND, .19, "koto", .46); beat(tm("e4") + .1, te("e4") + .2, .19, .5)
gliss(tm("e5"), ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5"], .08, "harp", .6, 0); arps(tm("e5") + .9, te("e5") - .6, DMAJ, 1.9, .38, top=("F#5", "D5", "B4", "E5")); n(fr("e5", .5), "guqin", "D2", 6, .5, 0); phrase(fr("e5", .7), ["A4", None, None, "D5", None, None, "F#5"], .4, "harp", .42, .2)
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
fr = lambda i, f: tm(i) + (te(i) - tm(i)) * f
bed("sfx/birds.wav", S[1], tm("b1"), .9); bed("sfx/birds.wav", tm("e1"), DUR, .6)
bed("sfx/rain.wav", 0, S[1] + .3, 1.6); bed("sfx/rain.wav", fr("b3", .62), te("b3") + .3, 1.2); bed("sfx/rain.wav", tm("c2") - .2, tm("d5") + 1.4, 1.5); bed("sfx/rain.wav", tm("d7"), fr("d7", .4), 1.2)
bed("sfx/wind.wav", tm("c1"), tm("c8"), 1.0); bed("sfx/wind.wav", fr("c2", .7), tm("c3"), 1.6); bed("sfx/wind.wav", 0, tm("h3"), .5)
L = lambda f: load(f"sfx/{f}.wav"); whoosh, rumble, thunder, cowm = L("whoosh"), L("rumble"), L("thunder"), L("cow"); shim = L("shimmer")[: int(1.8 * SR)]
sh = lambda t, g=.55, pan=.2: put(fx, fade(shim, .03, .5), t, g, pan)
th = lambda t, g=.8, pan=0.0, n_=3.2: put(fx, fade(thunder[: int(n_ * SR)], .01, 1.2), t, g, pan)
rb = lambda t, g=.9, n_=3.0: put(fx, fade(rumble[: int(n_ * SR)], .05, 1.2), t, g, 0)
th(0.25, .8, -.3, 2.4); rb(tm("h3") + .9, .6, 2.0); sh(fr("h2", .2) + .1, .6, 0); sh(fr("h2", .86), .4, .3)
put(fx, cowm, fr("a2", .3), .3, -.2); put(fx, cowm, fr("a7", .16), .25, .2); sh(tm("a10") + .4, .4)
rb(fr("b2", .55), .8, 2.4); th(fr("b3", .62) + .2, .8, .3); th(tm("b4") + .5, .7, .3, 2.6)
rb(tm("c1") + .2, 1.0, 3.4); th(tm("c2") + .2, .7, -.3, 2.6); th(fr("c2", .5), 1.0, 0, 3.4); put(fx, whoosh, fr("c2", .72), .5, .3); put(fx, whoosh, fr("c2", .72) + .7, .45, -.3); put(fx, cowm, fr("c3", .4), .3, .2); th(tm("c6") + 1.6, .5, .4, 2.6)
rb(tL, 1.0, 2.6); put(fx, whoosh, tL, .5, 0); sh(tL + .3, .8, 0); sh(tL + 1.1, .5, .3); th(tm("c9") + .2, .5, -.5, 2.4); sh(fr("c9", .5), .4)
th(tm("c12") + .2, .8, -.5, 2.6); th(tm("d3") + .3, .7, .5, 2.8); th(fr("d3", .55), .8, 0, 2.6); th(tm("d7") + .1, .9, 0, 2.4); sh(fr("d7", .72), .4)
sh(tm("e1") + .1, .6, 0); sh(tm("e1") + .9, .4, .3); rb(tS, .8, 2.0); put(fx, whoosh, tS - .3, .4, 0); sh(fr("e3", .84) + .1, .6, 0); sh(tm("e5") + .2, .6, 0); sh(fr("e5", .5) + .3, .5, .2); sh(tc + .1, .4, .2)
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

