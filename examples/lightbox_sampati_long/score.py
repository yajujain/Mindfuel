# Original score + foley + voice mix for "The Vulture With No Wings" (Sampati). Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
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
# the drone (Sa Pa Sa Sa) drops out where the story holds its breath: the vulture freezes, Jatayu falls, the fall to earth, before he sees Sita, and at the end
quiet = [(te("a11") - .4, tm("a12") + 1.2), (tm("b5") - .3, tm("b6") + .2), (te("b8") + .3, tm("c1") + .5), (te("c6") - 1.0, tm("d2") + .3), (tm("d7") - .2, tm("d8")), (DUR - 5.0, DUR)]
dark = [(tm("a6"), te("a8")), (tm("b4"), te("b8")), (tm("h3"), S[1])]
t = .1
while t < DUR - 5:
    if not any(a < t < b for a, b in quiet):
        dk = any(a < t < b for a, b in dark)
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", "Db2" if dk and k == 3 else p, 2.6, .3, -.25 + k * .15, .8)
    t += 2.6
def run(t0, t1, notes, step=.2, pre="kalimba", vel=.34, dr=.22):
    t, i = t0, 0
    while t < t1: n(t, pre, notes[i % len(notes)], None, vel, -.3 + .2 * (i % 3)); (dr and i % 2 == 0) and drum(t, dr, 150, .35); t += step; i += 1
# the hook: music from the first frame; a light for Lanka, a climbing run for the brothers, a low string and a drum for the fire
phrase(.05, ["C4", "E4", "G4", "C5", None, "B4", "G4"], .3, "pipa", .5, -.2); n(.05, "guqin", "C2", 4, .5, 0)
gliss(tm("h1") + 3.1, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .4, .3)
run(tm("h2"), te("h2") + .3, ["C4", "E4", "G4", "A4", "C5", "E5", "G5", "A5", "C6", "E6"], .22, "kalimba", .38)
n(tm("h3") + .1, "guqin", "Db2", 5, .65, 0); drum(tm("h3") + .1, .7, 60); n(tm("h3") + 1.4, "koto", "Ab2", None, .55, -.2); phrase(te("h3") - .8, ["E4", None, "D4", None, "C4"], .35, "harp", .4, .2)
# the shore: a walking figure with a hand drum, then it thins out as the hope goes
t = S[1] + .4; i = 0
while t < te("a2"): drum(t, .3 if i % 2 else .42, 96, .55); n(t + .32, "harp", ["A3", "C4", "E4", "C4", "D4", "E4", "A3", "G3", "A3", "C4", "E4", "G4"][i % 12], None, .4, .3); t += .64; i += 1
phrase(tm("a3") + .1, ["E4", None, "D4", None, "C4", None, "A3"], .5, "koto", .46, -.2); n(te("a3") - .5, "guqin", "A2", 4, .5, 0)
phrase(tm("a4") + .2, ["A4", None, "G4", None, "E4", None, None, "D4", None, None, "C4"], .42, "harp", .4, .2)
phrase(tm("a4b") + .1, ["Ab3", None, None, "G3", None, None, "F3"], .45, "koto", .42, -.2)
n(tm("a5") + .1, "guqin", "A2", 5, .55, 0); phrase(tm("a5") + 2.4, ["E4", None, None, "C4", None, None, "A3"], .5, "harp", .36, .2)
# the cliff: a low string for the great bird
n(tm("a6") + 1.7, "guqin", "Db2", 5, .65, 0); drum(tm("a6") + 1.7, .5, 56, .8)
for k, p in enumerate(["G2", "Ab2", "Db3"]): n(tm("a7") + .1 + k * .95, "koto", p, None, .6, -.2 + .2 * k)
n(tm("a7b") + .2, "guqin", "C2", 5, .6, 0); phrase(tm("a8") + .1, ["Db3", None, "C3", None, "Db3", None, "Ab2"], .4, "koto", .5, -.2)
phrase(tm("a9") + .1, ["E4", None, "G4"], .5, "harp", .36, .2); gliss(tm("a10") + .1, ["A3", "C4", "E4", "A4"], .1, "harp", .46, .2)
n(tm("a11") + .3, "harp", "E5", None, .3, .3, harmonic=True)
n(tm("a12") + .1, "guqin", "A2", 5, .5, 0); n(tm("a12") + 1.6, "harp", "A5", None, .3, .3, harmonic=True)
phrase(tm("a13") + .2, ["A3", "C4", "E4", None, "D4", "C4", None, "E4", "D4", "C4", None, "A3"], .42, "harp", .42, .2)
phrase(tm("a14") - .2, ["E5", None, None, "D5", None, None, "C5", None, None, "A4"], .4, "kalimba", .32, .3); n(tm("a14"), "guqin", "A2", 5, .5, 0)
arps(tm("a15"), te("a15") - .4, chords=(("A3", "C4", "E4", "A4"), ("F3", "A3", "C4", "F4"), ("C4", "E4", "G4", "C5"), ("G3", "B3", "D4", "G4")), step=1.5, vel=.38)
# long ago: gliding, then the race up the sky climbs step by step
n(tm("b1") + .1, "harp", "E5", None, .32, .3, harmonic=True); gliss(tm("b1") + 1.8, ["C4", "E4", "G4", "C5", "E5"], .1, "harp", .46, .2)
up = ["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6"]
t = tm("b2"); i = 0
while t < te("b3b"): n(t, "kalimba", up[min(len(up) - 1, int(i / 4))], None, .36, -.3 + .2 * (i % 3)); n(t, "pipa", up[min(len(up) - 1, int(i / 4))], None, .3, .2) if i % 2 == 0 else None; drum(t, .3 if i % 2 else .42, 120, .45); t += .21; i += 1
n(tm("b4"), "guqin", "Db2", 6, .7, 0); drum(tm("b4"), .7, 56); n(tm("b4") + .9, "koto", "Ab2", None, .6, -.2); n(tm("b4") + 1.5, "koto", "G2", None, .6, .2)
phrase(tm("b5") + 1.0, ["A5", "G5", "E5", "D5", "C5", "A4", "G4", "E4"], .16, "kalimba", .36, .3)
gliss(tm("b6") + .2, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .12, "harp", .56, .1); arps(tm("b6") + 1.4, te("b6"), step=1.2, vel=.42)
t = tm("b7"); i = 0
while t < te("b7") + .5: n(t, "koto", ["Db3", "Ab2"][i % 2], None, .56, -.2 + .4 * (i % 2)); drum(t, .5, 70, .6); t += .19; i += 1
phrase(tm("b8"), ["E6", "C6", "A5", "G5", "E5", "C5", "A4", "G4", "E4", "C4", "A3", "G3"], .16, "pipa", .5, 0); drum(te("b8") + .75, .9, 46, 1.0); n(te("b8") + .75, "guqin", "C2", 6, .7, 0)
phrase(tm("b9") + .1, ["A4", None, None, "E4", None, None, "C4", None, None, "A3"], .4, "harp", .36, .2)
# the sage: slow and plain; the promise is two harmonics over a low string; then the years tick by
phrase(S[3] + .4, ["A3", None, None, "C4", None, None, "E4", None, None, "D4"], .4, "guqin", .42, -.1)
n(tm("c2") + .1, "guqin", "C3", 5, .5, 0); phrase(tm("c2") + 1.6, ["G4", None, None, "A4", None, None, "C5", None, None, "A4"], .42, "harp", .36, .2)
still(tm("c3") + 1.3); gliss(tm("c3") + 1.5, ["G4", "C5", "E5", "G5", "C6"], .09, "kalimba", .36, .3)
t = tm("c4"); i = 0
while t < te("c6") - .8: n(t, "kalimba", ["E5", "E5", "D5", "E5", "E5", "C5"][i % 6], None, .26, .3 if i % 2 else -.3); (i % 4 == 0) and n(t, "guqin", ["A2", "F2", "C3", "G2"][(i // 4) % 4], 3.5, .42, 0); t += .62; i += 1
# the turn: nothing, then one harmonic; he looks; a light; the news; then the wings
n(tm("d1") + 1.0, "harp", "E5", None, .3, .3, harmonic=True)
phrase(tm("d2") + .4, ["C4", None, "E4", None, "G4", None, "A4", None, "C5"], .38, "harp", .42, .2)
n(tm("d3") + .1, "guqin", "C3", 4, .5, 0); gliss(tm("d3") + 1.6, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3)
gliss(tm("d4") + .1, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .08, "pipa", .6, .1); drum(tm("d4") + .1, .6, 70)
arps(tm("d5"), te("d5") - .3, step=1.25, vel=.42); gliss(tm("d5") + 2.6, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3)
dance(tm("d6") + .4, te("d6") + .4, .24, .44)
n(tm("d7") + .2, "harp", "E5", None, .3, .3, harmonic=True); n(tm("d7") + 1.6, "harp", "A5", None, .32, .3, harmonic=True); n(tm("d7") + 2.3, "harp", "E6", None, .32, .3, harmonic=True)
for k, p in enumerate(["C4", "E4", "G4"]): n(tm("d8") + .05 + k * .62, "pipa", p, None, .5 + .04 * k, 0); n(tm("d8") + .05 + k * .62, "guqin", ["C3", "E3", "G3"][k], 2.5, .5, -.1)
gliss(tm("d9"), ["C3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6", "E6"], .09, "harp", .7, 0); drum(tm("d9") + .8, .8, 60, .9)
dance(tm("d10"), te("d10") + .3, .27, .48)
arps(tm("d10b"), te("d10b") + .3, step=1.2, vel=.46); gliss(tm("d10b") + .1, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3)
phrase(tm("d11") + .1, ["C4", "E4", "G4", None, "A4", "G4", None, "C5"], .36, "pipa", .46, -.1); drum(tm("d11") + 1.9, .6, 60, .8); gliss(tm("d11") + 1.9, ["C4", "G4", "C5", "E5", "G5"], .09, "harp", .5, .2)
# the moral: a calm line, then one full chord that rings out under the question card
phrase(S[5] + .2, ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4", "G4", None, "E4", "D4", "C4", None, "E4", "G4", "A4", None, "G4", "E4", "D4"], .5, "harp", .44, .2)
arps(tm("m3"), te("m4") - .2, step=1.5, vel=.4)
tc = te("m5") + .25; gliss(tc, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .06, "harp", .72, 0); n(tc, "guqin", "C2", None, .62, 0); n(tc + .1, "kalimba", "C6", None, .3, .3)
for e in ev["ev"]:
    if e["type"] == "cheer": [drum(e["t"] + k * .12, .4 + .1 * k, 110 - 10 * k, .6) for k in range(3)]
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g)
sky = [(tm("h2") - .1, S[1]), (tm("b1") + 1.7, te("b8") + .75), (tm("d10b") - .1, tm("d11") - .15), (S[5], tm("m2") - .1)]     # the scenes in the sky; everything else is the shore
bed("sfx/wind.wav", 0, DUR, .3)
for a_, b_ in sky: bed("sfx/wind.wav", a_, b_, 1.0)
edge = [0] + [x for ab in sky for x in ab] + [DUR]
for a_, b_ in zip(edge[0::2], edge[1::2]): bed("sfx/sea.wav", a_, b_, .9)
bed("sfx/fire.wav", tm("h3"), S[1], .8); bed("sfx/fire.wav", tm("b4"), te("b8") + .3, .9); bed("sfx/fire.wav", S[3], tm("c4") - .2, .6)
L = lambda f: load(f"sfx/{f}.wav")
whoosh, slide, shim, flame, wings, rumble = [L(f) for f in ("whoosh", "slide", "shimmer", "flame", "wings", "rumble")]
def steps(t0, d, gap=.42, g=.5):
    t = t0; i = 0
    while t < t0 + d: put(fx, X.step(.5 + .15 * (i % 2)).astype(np.float32), t, g * min(1, (t - t0) / .5 + .4) * min(1, (t0 + d - t) / .5 + .3), -.3 + .6 * (t - t0) / d); t += gap; i += 1
for e in ev["ev"]:
    ty, tt = e["type"], e["t"]
    if ty == "shimmer": put(fx, fade(shim[: int(1.6 * SR)], .05, 1.0), tt, .55, .2)
    if ty == "strip": put(fx, slide, tt, .5, -.3)
    if ty == "steps": steps(tt, e["d"], .3)
    if ty == "fire": put(fx, fade(flame, .02, .6), tt, .6, 0)
    if ty == "rumble": put(fx, fade(rumble, .1, .9), tt, .7, 0)
    if ty == "whoosh": put(fx, whoosh, tt, .5, 0)
    if ty == "wings":
        t = tt
        while t < tt + e["d"]: put(fx, fade(wings[: int(1.1 * SR)], .05, .4), t, .5, -.3 + .6 * ((t - tt) / e["d"])); t += .95
    if ty == "fall": put(fx, X.whoosh(e["d"], .6).astype(np.float32), tt, .5)
    if ty == "thud": put(fx, X.thump(.9, 44).astype(np.float32), tt, 1.0); put(fx, fade(rumble, .02, 1.2), tt, .8, 0)
    if ty == "rise": put(fx, whoosh, tt, .5, 0); put(fx, fade(shim[: int(2.4 * SR)], .05, 1.4), tt + .2, .6, .2); put(fx, fade(wings[: int(1.4 * SR)], .05, .5), tt + .9, .6, 0)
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
