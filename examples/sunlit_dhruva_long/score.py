# Original score + foley + voice mix for "The Boy Who Became the Pole Star". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot (birds, wind, shimmer, whoosh, rumble).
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
# ---- the hook: bright D major from the first frame; a thump for the push; small steps into the forest; one low string and a run for the star
tune(0.0, tm("h1") + 1.5, ["D4", "F#4", "A4", None, "B4", "A4", "F#4", None], .2, "koto", .52); beat(0.0, tm("h1") + 1.5, .2, .6); n(0.0, "guqin", "D2", 3, .5, 0)
tP = tm("h1") - .1 + (te("h1") - tm("h1")) * .42 + .35
drum(tP, .9, 60, 1.0); n(tP, "guqin", "A1", 3, .6, 0); phrase(tP + .5, ["F4", None, "E4", None, "D4"], .3, "koto", .44, -.2)
tune(tm("h2"), te("h2") - .2, ["D4", None, "F4", "A4", None, "G4", "F4", None, "E4", None, "D4", None], .26, "kalimba", .4); n(tm("h2"), "guqin", "D2", 4, .45, 0)
n(tm("h3") + .05, "guqin", "D2", 4, .6, 0); gliss(tm("h3") + 1.6, ["D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .07, "harp", .58, .2)
# ---- the court: a festive round until the queen steps in
tune(S[1] + .2, te("a4") - .2, ["D4", "F#4", "A4", "F#4", "B4", "A4", "F#4", "E4", "D4", "E4", "F#4", "A4", "B4", "D5", "B4", "A4"], .27, "koto", .44); beat(tm("a3"), te("a4") - .2, .27, .5)
arps(tm("a2"), te("a4") - .5, DMAJ, 2.16, .34)
# ---- the turn: the round stops dead; a low string under the queen; then silence for the king
drum(tm("a5") + .1, .9, 56, 1.0); n(tm("a5") + .1, "guqin", "D2", 5, .62, 0); phrase(tm("a5") + .8, ["F4", None, "E4", None, "D4"], .3, "koto", .44, -.2)
tune(tm("a6") + .2, te("a6") - .4, ["D4", "F4", "D4", "A4", "D4", "F4", "E4", "C#4"], .24, "koto", .36); n(tm("a6") + .1, "guqin", "Bb1", 5, .5, 0); n(te("a6") + .1, "koto", "D3", None, .6, 0); drum(te("a6") + .1, .7, 60, .9)
n(tm("a7") + 2.3, "harp", "A5", None, .3, .3, harmonic=True)
phrase(tm("a8") + .1, ["A4", None, "F4", None, "E4", None, "D4"], .3, "koto", .42, -.2); n(tm("a8") + .1, "guqin", "D2", 4, .45, 0)
arps(tm("a9") + .2, te("a9") - .3, (DMIN[0], DMIN[1], DMAJ[2], DMAJ[0]), 1.7, .38, top=("F5", "D5", "B4", "F#5"))
tune(tm("a10") + .1, te("a10") + .3, ["D4", None, "E4", None, "F#4", None, "A4", None], .24, "koto", .4); n(tm("a10") + .1, "guqin", "D2", 4, .5, 0)
# ---- the road: the sage's calm harp; a low string for the forest; the boy's firm answer; a smile
gliss(tm("b1") - .4, ["D3", "A3", "D4", "F#4", "A4", "D5"], .09, "harp", .5, .1); phrase(tm("b1") + 1.2, ["A4", None, "B4", None, "D5"], .34, "kalimba", .34, .3)
phrase(tm("b2") + .2, ["F#4", None, None, "E4", None, None, "D4"], .4, "harp", .38, .2); n(tm("b2") + (te("b2") - tm("b2")) * .3, "guqin", "Bb1", 5, .55, 0); phrase(tm("b2") + (te("b2") - tm("b2")) * .3 + .3, ["F4", None, "E4", None, "D4"], .34, "koto", .4, -.2)
for k_, p_ in enumerate(["D4", "A4", "D5"]): n(tm("b3") + .1 + k_ * .5, "koto", p_, None, .5, 0)
n(tm("b3") + .1, "guqin", "D2", 4, .5, 0)
tune(tm("b4") + .1, te("b4") - .2, ["A4", "B4", "D5", "B4", "A4", "F#4", "A4", None], .22, "kalimba", .36)
arps(tm("b5") + .1, te("b5") + .2, DMAJ, 1.8, .4, top=("F#5", "D5", "B4", "E5")); gliss(tm("b5") + (te("b5") - tm("b5")) * .4, ["D4", "F#4", "A4", "D5", "F#5", "A5"], .07, "harp", .52, .2)
# ---- the forest: slow chords; one falling note for each month; then the music thins to a single string and stops for the held breath
arps(tm("c1") + .2, te("c1"), DMAJ, 1.8, .38)
for id_, p_ in (("c2", "D5"), ("c3", "B4"), ("c4", "A4"), ("c5", "F#4")): n(tm(id_) + .1, "kalimba", p_, None, .44, .2); n(tm(id_) + .1, "guqin", "D2", 3, .36, 0); n(te(id_) - .5, "harp", p_, None, .3, -.2, harmonic=True)
n(tm("c6") + .1, "guqin", "D2", 6, .5, 0)
for k_ in range(6): n(tm("c6") + .5 + k_ * .55, "koto", "D4", None, .34 - k_ * .03, 0)
n(tm("c7") + 1.2, "harp", "A5", None, .26, .3, harmonic=True)
# ---- the earth shakes: drums, a low string, a hurried minor round; a rising run as the gods rush; warm chords for the Lord
tq = tm("c8")
for k_ in range(9): drum(tq + k_ * .22, .8 - k_ * .05, 50 + (k_ % 2) * 14, 1.0)
n(tq, "guqin", "D2", 5, .7, 0); n(tq + .1, "guqin", "A1", 5, .6, 0)
tune(tq + 1.9, te("c8") - .1, ["D4", "F4", "A4", "F4", "D4", "E4", "F4", "C#4"], .18, "koto", .44); beat(tq + 1.9, te("c8") - .1, .18, .45)
up = ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6"]
t = tm("c9"); i = 0
while t < te("c9") - .3: n(t, "kalimba", up[min(len(up) - 1, i // 2)], None, .36, -.3 + .2 * (i % 3)); drum(t, .3 if i % 2 else .42, 120, .4); t += .15; i += 1
arps(tm("c10") + .1, te("c10") - .2, DMAJ, 1.9, .4, top=("A5", "F#5", "D5", "E5")); n(tm("c10") + .1, "guqin", "D2", 5, .5, 0)
# ---- the Lord appears: silence, then the big run; one clear note for the conch and a flowing song; a falling phrase for the shame; a climb into the sky
tL = tm("d1") - .1 + (te("d1") - tm("d1")) * .42
gliss(tL, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .08, "harp", .72, 0); drum(tL, .7, 60, .9); n(tL, "guqin", "D2", 6, .62, 0)
n(tm("d1") + .2, "harp", "A5", None, .3, .3, harmonic=True)
phrase(tm("d2") + .2, ["A4", None, None, "B4", None, None, "A4"], .4, "harp", .36, .2)
tC = tm("d3") + 1.45
n(tC, "kalimba", "D6", None, .5, 0); gliss(tC + .05, ["D4", "A4", "D5", "F#5", "A5"], .07, "harp", .6, .2)
tune(tm("d3") + (te("d3") - tm("d3")) * .6, te("d3") + .3, ["A4", "B4", "D5", "F#5", "E5", "D5", "B4", "D5", "A4", "B4", "D5", "A5"], .19, "kalimba", .42); arps(tm("d3") + (te("d3") - tm("d3")) * .6, te("d3"), DMAJ, 1.5, .36)
phrase(tm("d4") + 1.0, ["F4", None, None, "E4", None, None, "D4"], .42, "koto", .42, -.2); n(tm("d4") + 1.0, "guqin", "D2", 5, .5, 0)
gliss(tm("d5") + .2, ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"], .08, "harp", .6, 0)
t = tm("d6") + .4; i = 0
while t < te("d6") - 1.2: n(t, "kalimba", up[min(len(up) - 1, i)], None, .38, -.3 + .2 * (i % 3)); (i % 2 == 0) and n(t, "harp", up[min(len(up) - 1, i)], None, .3, .2); t += .38; i += 1
n(tm("d6") + .3, "guqin", "D2", 6, .5, 0); gliss(te("d6") - 1.0, ["D4", "F#4", "A4", "D5", "F#5", "A5", "D6"], .07, "harp", .66, 0)
# ---- home: a running round; a slow phrase for the embrace; a warm chord for the queen's blessing
tune(tm("e1") + .1, te("e1") - .2, ["D4", "F#4", "A4", "F#4", "B4", "A4", "F#4", "E4", "D4", "E4", "F#4", "A4", "B4", "D5", "B4", "A4"], .2, "koto", .46); beat(tm("e1") + .1, te("e1") - .2, .2, .5)
phrase(tm("e2") + .1, ["F#4", None, None, "A4", None, None, "D5", None, None, "B4", None, None, "A4"], .3, "harp", .4, .2); n(tm("e2") + .1, "guqin", "D2", 5, .5, 0)
n(tm("e3") + .6, "harp", "A5", None, .3, .3, harmonic=True); phrase(tm("e3") + 1.6, ["B3", None, "D4", None, "F#4"], .34, "harp", .38, -.2)
gliss(tm("e4") + .1, ["G3", "B3", "D4", "G4", "B4"], .12, "harp", .5, .2); n(tm("e4") + .1, "guqin", "G2", 4, .45, 0)
arps(tm("e5") + .1, te("e5"), DMAJ, 1.7, .38, top=("F#5", "D5", "B4", "E5"))
tune(tm("e6") + .1, tm("e6") + (te("e6") - tm("e6")) * .48, ["D4", "F#4", "A4", "F#4", "B4", "A4", "F#4", "E4"], .25, "koto", .42); beat(tm("e6") + .1, tm("e6") + (te("e6") - tm("e6")) * .48, .25, .4)
t = tm("e6") + (te("e6") - tm("e6")) * .5 + .2; i = 0
while t < te("e6") + .1: n(t, "kalimba", up[min(len(up) - 1, i)], None, .38, 0); t += .26; i += 1
gliss(te("e6") + .1, ["A5", "D6"], .1, "harp", .5, .2)
arps(tm("e7") + .1, te("e7"), DMAJ, 2.0, .38, top=("A5", "F#5", "D5", "E5"))
n(tm("e8") + .1, "guqin", "D2", 6, .55, 0); n(tm("e8") + 2.2, "harp", "D6", None, .34, .3, harmonic=True); gliss(te("e8") + .1, ["D4", "F#4", "A4", "D5", "F#5"], .08, "harp", .5, .2)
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
bed("sfx/birds.wav", tm("h2") - .2, tm("h2") + 1.9, .8); bed("sfx/birds.wav", tm("a10"), tm("b2") + 1.6, .8); bed("sfx/birds.wav", tm("b3"), tm("c7"), 1.0); bed("sfx/birds.wav", tm("e1") - .2, te("e5"), .7); bed("sfx/birds.wav", tm("m1"), DUR, .4)
bed("sfx/wind.wav", tm("h2") + 1.8, tm("h3"), 1.0); bed("sfx/wind.wav", tm("b2") + 1.5, tm("b3"), 1.0); bed("sfx/wind.wav", tm("c8"), tm("c10"), 1.0); bed("sfx/wind.wav", tm("d6") - .2, te("d6") + .5, .6); bed("sfx/wind.wav", tm("e7") - .3, tm("m1"), .5); bed("sfx/wind.wav", 0, DUR, .15)
L = lambda f: load(f"sfx/{f}.wav"); whoosh, shim, rumble = L("whoosh"), L("shimmer"), L("rumble")
sh = lambda t, g=.55, pan=.2: put(fx, fade(shim, .03, .25), t, g, pan)
put(fx, whoosh, tP - .25, .5, -.2); sh(tm("h3") + 1.6, .6, 0); sh(tm("h3") + 2.4, .4, .3)
put(fx, whoosh, tm("a5") - .05, .45, .2); sh(tm("b5") + (te("b5") - tm("b5")) * .4, .4)
put(fx, fade(np.tile(rumble, 3)[: int(3.2 * SR)], .1, 1.2), tm("c8") - .1, .9, 0); put(fx, whoosh, tm("c9"), .45, .3); sh(tm("c10") + .2, .5, 0)
sh(tL, .8, 0); sh(tL + .6, .5, .3); sh(tC, .8, 0); sh(tC + .5, .5, -.3); sh(tm("d5") + .3, .5); sh(tm("d6") + .5, .4, -.2); sh(te("d6") - 1.0, .7, 0)
put(fx, whoosh, tm("e1") + .1, .4, -.3); sh(te("e6") + .1, .7, 0); sh(tm("e8") + 2.2, .6, 0); sh(tc + .1, .4, .2)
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

