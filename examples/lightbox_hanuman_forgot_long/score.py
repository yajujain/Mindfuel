# Original score + foley + voice mix for "Why Did Hanuman Forget He Could Fly?". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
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
# the drone (Sa Pa Sa Sa) drops out where the story holds its breath: before Hanuman is named, while the wind is stopped, after the curse, before he remembers, before the leap, and at the end
EVS = ev["ev"]; first = lambda ty, after=0: next(e["t"] for e in EVS if e["type"] == ty and e["t"] >= after)
tBolt = first("thunder"); land = first("thud"); tL = first("thud", tm("d9"))
quiet = [(te("a9") - .3, tm("a10") + .4), (tm("b6b") + .6, tm("b8") + .3), (te("c5") - .2, tm("c7")), (te("d3") - .2, tm("d4") + 1.8), (tL - 1.6, tL), (DUR - 5.0, DUR)]
dark = [(tm("b4"), te("b6")), (tm("c3"), te("c5")), (tm("a6"), te("a9"))]
t = .1
while t < DUR - 5:
    if not any(a < t < b for a, b in quiet):
        dk = any(a < t < b for a, b in dark)
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", "Db2" if dk and k == 3 else p, 2.6, .3, -.25 + k * .15, .8)
    t += 2.6
def run(t0, t1, notes, step=.2, pre="kalimba", vel=.34, dr=.22):
    t, i = t0, 0
    while t < t1: n(t, pre, notes[i % len(notes)], None, vel, -.3 + .2 * (i % 3)); (dr and i % 2 == 0) and drum(t, dr, 150, .35); t += step; i += 1
UP = ["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6"]
def climb(t0, t1, step=.21, vel=.36):
    t, i = t0, 0
    while t < t1: p = UP[min(len(UP) - 1, int(i / 3))]; n(t, "kalimba", p, None, vel, -.3 + .2 * (i % 3)); (i % 2 == 0) and n(t, "pipa", p, None, vel - .06, .2); drum(t, .3 if i % 2 else .42, 120, .45); t += step; i += 1
# the hook: music from the first frame; the child climbs at the sun; a light for Lanka; a low string for the curse; a rising run for the friend
n(.05, "guqin", "C2", 4, .5, 0); climb(.05, te("h1") + .2, .2, .4)
phrase(tm("h2") + .1, ["E4", None, "D4", None, "C4"], .4, "harp", .42, .2); gliss(tm("h2") + 1.9, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .4, .3)
n(tm("h3") + .1, "guqin", "Db2", 4, .65, 0); drum(tm("h3") + .1, .6, 60); n(tm("h3") + .9, "koto", "Ab2", None, .5, -.2)
gliss(tm("h3") + 2.5, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .09, "harp", .56, .1)
# the shore: a walking figure, then each leap is a little run that stops short with a drum
t = S[1] + .4; i = 0
while t < te("a2") - 1.6: drum(t, .3 if i % 2 else .42, 96, .55); n(t + .32, "harp", ["A3", "C4", "E4", "C4", "D4", "E4", "A3", "G3", "A3", "C4", "E4", "G4"][i % 12], None, .4, .3); t += .64; i += 1
gliss(tm("a2") + 3.5, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .4, .3)
phrase(tm("a3") + .1, ["A4", None, "G4", None, "E4", None, "D4", None, "C4", None, "A3"], .42, "harp", .42, .2); n(tm("a3b") + .2, "guqin", "A2", 4, .5, 0)
n(tm("a4") + .1, "harp", "E5", None, .32, .3, harmonic=True); n(tm("a4") + .8, "harp", "A5", None, .3, .3, harmonic=True)
whs = sorted(e["t"] for e in EVS if e["type"] == "whoosh" and tm("a5") < e["t"] < tm("a9"))
for k, tw in enumerate(whs): cnt = [3, 5, 9, 10, 12][min(k, 4)]; gliss(tw, UP[:cnt], 1.0 / cnt, "kalimba", .4, .2); (k < 4) and drum(tw + 1.1, .5, 80, .7)
phrase(tm("a6") + .1, ["Db3", None, "C3", None, "Ab2"], .5, "koto", .5, -.2); n(tm("a7") + .1, "guqin", "C2", 5, .55, 0); phrase(tm("a7") + 1.8, ["G3", None, None, "F3", None, None, "Db3"], .45, "koto", .42, -.2)
n(tm("a8") + .1, "guqin", "A2", 4, .5, 0); phrase(te("a8") - 1.8, ["E5", None, "D5", None, "C5", None, "A4"], .3, "kalimba", .3, .3)
phrase(tm("a9") + .1, ["E4", None, None, "D4", None, None, "C4", None, None, "A3"], .42, "koto", .44, -.2)
still(tm("a10") + 2.9)
phrase(tm("a11") + .1, ["A3", None, "C4", None, "E4", None, "G4"], .45, "harp", .4, .2)
n(tm("a12") + .1, "guqin", "C3", 5, .5, 0); phrase(tm("a12") + 2.4, ["G4", None, None, "E4", None, None, "C4"], .45, "harp", .36, .2)
arps(tm("a13"), te("a14") - .2, chords=(("A3", "C4", "E4", "A4"), ("F3", "A3", "C4", "F4"), ("C4", "E4", "G4", "C5"), ("G3", "B3", "D4", "G4")), step=1.5, vel=.38)
# long ago: the wind, the dawn, the climb, the thunderbolt, the fall
gliss(tm("b1") + .9, ["C4", "E4", "G4", "C5", "E5", "G5"], .1, "harp", .46, .2)
arps(tm("b2"), te("b2") - .3, step=1.4, vel=.4); gliss(tm("b2") + 2.6, ["G4", "C5", "E5", "G5", "C6"], .08, "kalimba", .4, .3)
climb(tm("b3"), te("b3c") + .2, .2, .38)
n(tm("b4"), "guqin", "Db2", 6, .7, 0); drum(tm("b4"), .6, 56); n(tm("b4") + 1.2, "koto", "Ab2", None, .56, -.2); n(tm("b4") + 2.3, "koto", "G2", None, .58, .2); n(tm("b4") + 3.0, "koto", "Ab2", None, .62, -.2)
drum(tBolt, 1.0, 44, 1.0); n(tBolt, "guqin", "C2", 6, .75, 0)
phrase(tm("b5") + .2, ["E6", "C6", "A5", "G5", "E5", "C5", "A4", "G4", "E4", "C4", "A3", "G3"], .21, "pipa", .46, 0); n(land, "guqin", "C2", 6, .7, 0)
phrase(tm("b5") + 4.2, ["A4", None, None, "E4", None, None, "C4"], .4, "harp", .34, .2)
t = tm("b6"); i = 0
while t < te("b6") + .4: n(t, "koto", ["Db3", "Ab2"][i % 2], None, .54, -.2 + .4 * (i % 2)); drum(t, .45, 70, .6); t += .19; i += 1
n(tm("b6b") + .1, "guqin", "C2", 5, .6, 0)
n(tm("b7b") + 1.4, "harp", "E5", None, .22, .3, harmonic=True)
gliss(tm("b8") + .3, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .12, "harp", .56, .1); arps(tm("b8") + 1.4, te("b8b") - .2, step=1.25, vel=.42)
gliss(tm("b8b") + 1.3, ["G4", "C5", "E5", "G5", "C6"], .08, "kalimba", .42, .3)
for k, p in enumerate(["C4", "E4", "G4"]): n(tm("b8c") + .1 + k * .7, "pipa", p, None, .5 + .04 * k, 0); n(tm("b8c") + .1 + k * .7, "guqin", ["C3", "E3", "G3"][k], 2.5, .5, -.1)
gliss(te("b8c") - 1.1, ["C4", "G4", "C5", "E5", "G5", "C6"], .06, "harp", .6, .1)
phrase(tm("b9") + .1, ["C4", "E4", "G4", None, "A4", "G4", None, "C5", None, None, "G4", "E4", "C4"], .36, "pipa", .44, -.1)
# the hermitage: a cheeky tune, a romp, then the curse slow and low
phrase(S[3] + .3, ["G4", "A4", "G4", "E4", None, "G4", "A4", "C5"], .3, "pipa", .44, -.1)
dance(tm("c2"), te("c2b"), .22, .44)
n(tm("c3") - .2, "guqin", "Db2", 6, .65, 0); drum(tm("c3") - .2, .6, 56, .8); phrase(tm("c3") + 1.2, ["Ab2", None, None, "G2", None, None, "Db3"], .5, "koto", .5, -.2)
n(tm("c4") + .1, "guqin", "C2", 6, .6, 0); phrase(tm("c4") + .8, ["C6", None, "A5", None, "G5", None, "E5", None, "D5", None, "C5", None, "A4"], .22, "kalimba", .3, .3)
still(tm("c5")); n(tm("c6") + 1.0, "harp", "E5", None, .26, .3, harmonic=True)
phrase(tm("c7") + .1, ["A3", None, "C4", None, "E4", None, "D4", None, "C4", None, "E4", None, "A3"], .34, "harp", .4, .2)
still(tm("c8") + .3)
# the turn: one harmonic, the call, silence, then it wakes: rising steps as he grows, a dance for the joy, and the leap
n(tm("d1") + 1.0, "harp", "E5", None, .3, .3, harmonic=True)
gliss(tm("d2") + .1, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .08, "pipa", .6, .1); drum(tm("d2") + .1, .6, 70); gliss(tm("d2") + 1.5, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3)
arps(tm("d3"), te("d3") - .4, step=1.3, vel=.4)
n(tm("d4") + 2.0, "harp", "E5", None, .32, .3, harmonic=True); n(tm("d4") + 2.7, "harp", "A5", None, .34, .3, harmonic=True); n(tm("d4") + 3.4, "harp", "E6", None, .34, .3, harmonic=True)
for k, p in enumerate(["C4", "E4", "G4"]): n(tm("d5") + k * .3, "pipa", p, None, .5, 0)
steps_ = ["C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6"]; t = tm("d6") + .4; span = te("d7b") - .4 - t
for k, p in enumerate(steps_): tt = t + span * k / len(steps_); n(tt, "pipa", p, None, .46 + .03 * k, 0); n(tt, "guqin", steps_[max(0, k - 3)], 2.5, .5, -.1); drum(tt, .4 + .05 * k, 70, .7)
gliss(te("d7b") - .4, ["C3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6", "E6"], .08, "harp", .7, 0); drum(te("d7b") + .3, .8, 56, .9)
dance(tm("d8"), te("d8") + .5, .24, .46)
t = tm("d9"); i = 0
while t < te("d9"): drum(t, .5 if i % 2 == 0 else .3, 80, .7); n(t, "pipa", ["C4", "G3", "E4", "G3", "G4", "C4", "C5", "G4"][i % 8], None, .46, -.1); t += .5; i += 1
n(tm("d10") + .2, "guqin", "C2", 4, .5, 0); n(tm("d10") + 1.6, "harp", "G5", None, .3, .3, harmonic=True)
gliss(tL, ["C3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6", "E6"], .06, "harp", .78, 0); drum(tL, 1.0, 50, 1.0)
arps(tm("d11"), te("d11") - .3, step=1.1, vel=.46); run(tm("d11"), tm("d11") + 2.7, ["C5", "E5", "G5", "A5", "C6", "A5", "G5", "E5"], .2, "kalimba", .32)
gliss(te("d11") + .4, ["G4", "C5", "E5", "G5", "C6"], .08, "kalimba", .44, .3); drum(te("d11") + .5, .6, 60, .8)
# the moral: a calm line, then one full chord that rings out under the question card
phrase(S[5] + .2, ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4", "G4", None, "E4", "D4", "C4", None, "E4", "G4", "A4", None, "G4", "E4", "D4"], .38, "harp", .44, .2)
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
sky = [(0, tm("h2") - .1), (tm("b3") - .1, land), (tm("d11") - .15, tm("d11") + 2.85), (S[5], tm("m2") - .1)]     # the scenes in the sky
woods = [(tm("h3") - .1, tm("h3") + 1.75), (tm("b7") - .1, tm("b8") - .1), (S[3], S[4])]                              # the forest; everything else is the shore
hush = (tm("b6b") + 1.0, tm("b8") + 1.0)                                                                                # the wind has stopped: no wind, no sea
def cut(a_, b_):
    out = []
    if a_ < hush[0]: out.append((a_, min(b_, hush[0])))
    if b_ > hush[1]: out.append((max(a_, hush[1]), b_))
    return [(x, y) for x, y in out if y - x > .3]
for a_, b_ in cut(0, DUR): bed("sfx/wind.wav", a_, b_, .3)
for a_, b_ in sky: bed("sfx/wind.wav", a_, b_, 1.0)
edge = sorted([0] + [x for ab in sky + woods for x in ab] + [DUR])
for a_, b_ in zip(edge[0::2], edge[1::2]):
    for x, y in cut(a_, b_): bed("sfx/sea.wav", x, y, .9)
bed("sfx/fire.wav", tm("h3") - .1, tm("h3") + 1.75, .6); bed("sfx/fire.wav", S[3], tm("c7") - .1, .6)
L = lambda f: load(f"sfx/{f}.wav")
whoosh, slide, shim, flame, wings, rumble, thunder, splash, crash = [L(f) for f in ("whoosh", "slide", "shimmer", "flame", "wings", "rumble", "thunder", "splash", "crash")]; whoosh = fade(whoosh[int(.9 * SR): int(2.4 * SR)], .25, .5)
def steps(t0, d, gap=.42, g=.5):
    t = t0; i = 0
    while t < t0 + d: put(fx, X.step(.5 + .15 * (i % 2)).astype(np.float32), t, g * min(1, (t - t0) / .5 + .4) * min(1, (t0 + d - t) / .5 + .3), -.3 + .6 * (t - t0) / d); t += gap; i += 1
for e in ev["ev"]:
    ty, tt = e["type"], e["t"]
    if ty == "shimmer": put(fx, fade(shim[: int(1.6 * SR)], .05, 1.0), tt, .55, .2)
    if ty == "strip": put(fx, slide, tt, .5, -.3)
    if ty == "steps": steps(tt, e["d"], e.get("gap", .42), .3)
    if ty == "thunder": put(fx, fade(thunder[: int(4.5 * SR)], .005, 2.0), tt, .9 * e.get("g", 1.0), 0)
    if ty == "splash": put(fx, splash, tt, .5, .3)
    if ty == "crash": put(fx, crash, tt, .6, -.1)
    if ty == "gust": bed("sfx/wind.wav", tt, tt + e["d"], 3.0)
    if ty == "drain": put(fx, fade(shim[: int(3.0 * SR)], .3, 2.0)[::-1].copy(), tt, .4, 0)
    if ty == "grow": g = np.tile(rumble, int(np.ceil(e["d"] * SR / len(rumble))))[: int(e["d"] * SR)]; put(fx, fade(g, e["d"] * .7, .5), tt, .7, 0)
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
