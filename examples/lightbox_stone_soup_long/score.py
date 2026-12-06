# Original score + foley + voice mix for "Stone Soup". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
import sys, json, os, numpy as np, soundfile as sf, soxr
sys.path.insert(0, os.path.join(os.environ.get("LEMO", os.path.expanduser("~/tools/lemo-opuscar")), "core/audio"))
import pluck as P, sfx as X
from scipy.signal import fftconvolve, butter, sosfilt
SR = 48000; ev = json.load(open("events.json")); S, T, DUR = ev["S"], ev["T"], ev["dur"]; ID = T["ids"]; meta = json.load(open("meta.json"))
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
def arps(t0, t1, chords=(("C4", "E4", "G4", "C5"), ("A3", "C4", "E4", "A4"), ("F3", "A3", "C4", "F4"), ("G3", "B3", "D4", "G4")), step=1.6, vel=.42, top=("E5", "C5", "A4", "D5")):
    t, i = t0, 0
    while t < t1: gliss(t, chords[i % len(chords)], .16, "harp", vel, (-1) ** i * .25); n(t, "kalimba", top[i % len(top)], None, .24, .3); t += step; i += 1
def still(t):                      # the stone's motif: two quiet harmonics over a low string
    n(t + .2, "harp", "E5", None, .36, .3, harmonic=True); n(t + 1.0, "harp", "A5", None, .32, .35, harmonic=True); n(t + .2, "guqin", "A2", 4, .4, -.1)
def dance(t0, t1, step=.3, vel=.46):  # the feast: a quick round with a hand drum
    t, i = t0, 0; mel = ["C5", "E5", "G5", "E5", "A5", "G5", "E5", "D5", "C5", "D5", "E5", "G5", "A5", "C6", "A5", "G5"]
    while t < t1: n(t, "pipa", mel[i % 16], None, vel, -.2 + .1 * (i % 4)); drum(t, .5 if i % 4 == 0 else .26, 90 if i % 4 == 0 else 150, .6); (i % 4 == 0) and gliss(t, [("C3", "G3", "C4"), ("F3", "A3", "C4"), ("G3", "B3", "D4"), ("C3", "E3", "G3")][(i // 4) % 4], .05, "harp", .4, .2); t += step; i += 1
# the drone (Sa Pa Sa Sa) drops out before the turn, before the old woman's bread, before dawn, and at the end
quiet = [(te("a9") - 1.0, tm("b2") + .4), (tm("b4") + 1.0, tm("b6") + 1.3), (te("d6c") - .2, tm("d8") + 1.6), (te("e4b") - .3, tm("e5") + .8), (DUR - 5.0, DUR)]
t = .1
while t < DUR - 5:
    if not any(a < t < b for a, b in quiet):
        dark = tm("a5") < t < te("a9")
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", "Db2" if dark and k == 3 else p, 2.6, .3, -.25 + k * .15, .8)
    t += 2.6
# the hook: music from the first frame
phrase(.05, ["C4", "E4", "G4", "C5", None, "B4", "G4"], .3, "pipa", .5, -.2); n(.05, "guqin", "C2", 4, .5, 0)
gliss(tm("h1") + 2.3, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .4, .3)
phrase(tm("h2"), ["E4", None, "G4", None, "A4"], .3, "harp", .44, .2)
for k, p in enumerate(["C4", "E4", "G4", "C5"]): n(tm("h3") + .3 + k * .6 + .72, "pipa", p, None, .5, 0)
# the road: a walking figure with a hand drum
t = S[1] + .4; i = 0
while t < tm("a4") - .3: drum(t, .3 if i % 2 else .42, 96, .55); n(t + .32, "harp", ["A3", "C4", "E4", "C4", "D4", "E4", "A3", "G3", "A3", "C4", "E4", "G4"][i % 12], None, .4, .3); t += .64; i += 1
phrase(tm("a4") + .2, ["E4", None, "D4", None, "C4", None, "A3"], .55, "koto", .46, -.2); n(te("a4") - .6, "guqin", "A2", 4, .5, 0)
phrase(tm("a4b") + .2, ["A4", None, "C5", None, "E5", None, "D5", None, "C5"], .4, "harp", .4, .2)
n(tm("t1"), "harp", "E5", None, .34, .3, harmonic=True)
n(tm("o1") + .1, "guqin", "Db2", 4, .6, 0); n(te("o1") + .25, "koto", "Ab2", None, .6, -.2)
for k in range(3): n(tm("a6") + .35 + k * (tm("a7") - tm("a6")) / 3, "koto", ["G3", "F3", "Db3"][k], None, .55, -.2 + .2 * k)
n(tm("a7") + .2, "guqin", "C2", 5, .6, 0); phrase(tm("a7b") + .3, ["Ab3", None, None, "G3", None, None, "F3"], .5, "koto", .42, -.2)
phrase(tm("a8") + .2, ["E4", None, None, "D4", None, None, "C4", None, None, "A3"], .45, "harp", .38, .2); n(te("a9") - .8, "guqin", "Db2", 5, .5, 0)
# the turn: nothing, then one harmonic; a spark, water, the stone
n(tm("b1") + 2.4, "harp", "E5", None, .28, .3, harmonic=True)
gliss(tm("b2") + 1.0, ["C4", "E4", "G4", "C5"], .1, "harp", .46, .2); phrase(tm("b3") + .2, ["G4", "E4", "C4", "E4", "G4"], .3, "kalimba", .36, .3)
still(tm("b4") + 1.7); n(tm("b5"), "harp", "E5", None, .3, .3, harmonic=True); n(tm("b5") + .75, "harp", "A5", None, .3, .3, harmonic=True); n(tm("b5") + 1.4, "harp", "E6", None, .3, .3, harmonic=True)
n(tm("b6") + 1.45, "guqin", "C2", 5, .6, 0); gliss(tm("b6") + 1.5, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3)
t = tm("b7"); i = 0
while t < te("b8"): n(t, "harp", ["C4", "E4", "G4", "E4"][i % 4], None, .38, -.2 + .13 * (i % 4)); t += .55; i += 1
# the girl: light and quick
t = S[3] + .1; i = 0
while t < tm("g1") - .2: n(t, "kalimba", ["E5", "G5", "A5", "G5", "C6", "A5"][i % 6], None, .3, -.3 + .2 * (i % 3)); t += .27; i += 1
n(tm("g1"), "harp", "E5", None, .34, .3, harmonic=True); gliss(tm("t2"), ["C4", "E4", "G4", "C5", "E5"], .09, "pipa", .5, .1); n(tm("g2") + .5, "kalimba", "A5", None, .3, .3)
phrase(tm("c3") + .2, ["G4", None, "A4", None, "C5"], .4, "harp", .4, .2); arps(tm("t4"), te("t4") - .3, step=1.3, vel=.4)
t = tm("c4"); i = 0
while t < te("c4") - .2: n(t, "kalimba", ["C5", "D5", "E5", "G5", "A5", "G5", "E5", "D5"][i % 8], None, .34, -.3 + .2 * (i % 3)); drum(t, .22, 150, .35); t += .2; i += 1
n(tm("c5") + .78, "pipa", "C5", None, .54, 0); n(tm("c5") + .78, "guqin", "C3", 2.5, .5, -.1)
phrase(tm("c6") + .2, ["E4", "G4", "A4", None, "G4", "E4"], .38, "harp", .42, .2); gliss(tm("t4b") + .2, ["C4", "E4", "G4", "C5"], .1, "harp", .46, .2)
# the neighbours: each gift is one step up the scale
phrase(S[4] + .2, ["E4", "G4", "A4", None, "G4", "E4"], .32, "harp", .42, .2); arps(tm("t5"), te("t5") - .3, step=1.3, vel=.4)
t = tm("d2"); i = 0
while t < te("d2") - .5: drum(t, .4, 80, .6); n(t + .15, "koto", ["C4", "E4", "G4", "E4"][i % 4], None, .46, .2); t += .36; i += 1
for k, i in enumerate(["d2", "d3", "d4", "d5", "d6"]):
    tt = te("d2") - .45 + .68 if k == 0 else {"d3": tm("d3") + .25, "d4": tm("d4") + .1, "d5": tm("d5") + .3, "d6": tm("d6") + .15}[i] + .68
    drum(tt, .5 + .08 * k, 72 - 3 * k, .8); n(tt, "pipa", ["C4", "D4", "E4", "G4", "A4"][k], None, .5 + .03 * k, 0); n(tt, "guqin", ["C3", "D3", "E3", "G3", "A2"][k], 2.5, .5, -.1)
arps(tm("d6b"), te("d6c") - .4, step=1.2, vel=.44)
n(tm("d7") + .3, "harp", "E5", None, .3, .3, harmonic=True)
gliss(te("d8") - 1.6, ["C3", "G3", "C4", "E4", "G4", "A4", "C5", "E5"], .14, "harp", .58, .1); arps(tm("d9"), te("d9"), step=1.3, vel=.46)
# the feast
dance(S[5] + .1, te("e3b") - .2); gliss(tm("e2") + 1.6, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3)
gliss(tm("o2"), ["C4", "E4", "G4", "C5", "E5"], .09, "pipa", .5, .1); dance(tm("o2") + .8, te("o2"), .3, .36)
phrase(tm("e4") + .1, ["E4", None, "D4", None, "C4"], .45, "harp", .4, .2); still(tm("e4b") + .2)
# dawn: the stone changes hands; he walks on
phrase(tm("e5") + .1, ["A4", None, None, "E4", None, None, "D4", None, None, "E4"], .42, "harp", .38, .2); gliss(te("e5") - .7, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3)
still(tm("t6")); t = tm("e6") - .1; i = 0
while t < S[6] - .3: drum(t, .3 if i % 2 else .42, 96, .5); n(t + .32, "harp", ["C4", "E4", "G4", "E4"][i % 4], None, .4, .3); t += .64; i += 1
# the moral: a calm line, then one full chord that rings out under the question card
phrase(S[6] + .2, ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4", "G4", None, "E4", "D4", "C4"], .5, "harp", .44, .2)
arps(tm("m3"), te("m4") - .2, step=1.5, vel=.4)
tc = te("m5") + .25; gliss(tc, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .06, "harp", .72, 0); n(tc, "guqin", "C2", None, .62, 0); n(tc + .1, "kalimba", "C6", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g)
bed("sfx/wind.wav", 0, DUR, .35); bed("sfx/wind.wav", S[1], tm("b2"), .9)
bed("sfx/fire.wav", 0, S[1], .9); bed("sfx/fire.wav", tm("b2") + 1.0, tm("e5") - .5, .8); bed("sfx/fire.wav", tm("m2") - .1, DUR, .7)
bed("sfx/crickets.wav", S[5], tm("e5") - .5, .5); bed("sfx/birds.wav", tm("e5") - .4, tm("m2"), .7)
L = lambda f: load(f"sfx/{f}.wav")
whoosh, slide, shim, thud, knock, slam, creak, flame, plop, bubbles, clang, shutter, pour = [L(f) for f in ("whoosh", "slide", "shimmer", "thud", "knock", "slam", "creak", "flame", "plop", "bubbles", "clang", "shutter", "pour")]
def steps(t0, d, gap=.42, g=.5):
    t = t0; i = 0
    while t < t0 + d: put(fx, X.step(.5 + .15 * (i % 2)).astype(np.float32), t, g * min(1, (t - t0) / .5 + .4) * min(1, (t0 + d - t) / .5 + .3), -.3 + .6 * (t - t0) / d); t += gap; i += 1
for a_, b_ in [(tm("b7"), S[3]), (tm("d9"), te("d9"))]:
    t = a_
    while t < b_: put(fx, fade(bubbles, .1, .3), t, .28, .1); t += 1.9
for e in ev["ev"]:
    ty, tt = e["type"], e["t"]
    if ty == "shimmer": put(fx, fade(shim[: int(1.6 * SR)], .05, 1.0), tt, .55, .2)
    if ty == "strip": put(fx, slide, tt, .5, -.3)
    if ty == "steps": steps(tt, e["d"], .3 if e.get("fast") else .42)
    if ty == "knock": put(fx, knock[int(.3 * SR):], tt - .12, .9, -.3)
    if ty == "slam": put(fx, slam, tt - .1, .8, -.2); put(fx, X.thump(.7, 52).astype(np.float32), tt, .7)
    if ty == "creak": put(fx, fade(creak[int(.9 * SR): int(2.2 * SR)], .05, .3), tt, .45, -.3)
    if ty == "shutter": put(fx, shutter, tt, .6, .3)
    if ty == "fire": put(fx, flame, tt, .7, 0)
    if ty == "pour": put(fx, fade(pour[: int(2.4 * SR)], .1, .6), tt, .55, 0)
    if ty == "plop": put(fx, plop, tt, .75, 0)
    if ty == "drip": put(fx, plop, tt, .4, 0)
    if ty == "sip": put(fx, fade(bubbles[: int(.5 * SR)], .02, .2), tt, .3, .2)
    if ty == "thud": put(fx, thud, tt - .04, .5, .3); put(fx, clang, tt + .1, .2, .3)
    if ty == "pull": put(fx, X.whoosh(1.2, .5).astype(np.float32), tt, .3)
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
