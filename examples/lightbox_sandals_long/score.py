# Original score + foley + voice mix for "The Sandals on the Throne". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot.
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
def still(t):                      # Rama's motif: two quiet harmonics
    n(t + .2, "harp", "E5", None, .36, .3, harmonic=True); n(t + 1.0, "harp", "A5", None, .32, .35, harmonic=True); n(t + .2, "guqin", "A2", 4, .4, -.1)
def firm(t0, step=.55, vel=.56):   # Bharata's motif: three firm notes
    for k, p in enumerate(["G3", "A3", "C4"]): n(t0 + k * step, "guqin", p, 3.2, vel, -.1); n(t0 + k * step, "pipa", p.replace("3", "4").replace("C4", "C5") if p != "C4" else "C5", None, .4, .2)
# the drone (Sa Pa Sa Sa) drops out for the king's death, before the turn, after the vow of fire, and before Rama comes home
quiet = [(tm("a7") + 1.4, S[2] + .2), (te("b4") - 1.5, tm("b5") - .3), (te("c7") - .3, tm("d2") + .2), (te("q7") - .4, te("r2") + 1.3), (te("n4") + .1, tm("e7") + 1.0), (DUR - 5.5, DUR)]
t = .1
while t < DUR - 5:
    if not any(a < t < b for a, b in quiet):
        dark = tm("a3") < t < S[2] or tm("b3") - .5 < t < tm("b5") or tm("q7") - 1 < t < te("q7") or S[5] < t < tm("e2")
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", "Db2" if dark and k == 3 else p, 2.6, .3, -.25 + k * .15, .8)
    t += 2.6
# the hook: music from the first frame
phrase(.05, ["C4", "E4", "G4", "C5", None, "B4", "G4"], .36, "pipa", .5, -.2); n(.05, "guqin", "C2", 4, .5, 0)
gliss(tm("h2") + 1.2, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .4, .3)
phrase(tm("h3"), ["A4", None, "G4", None, "E4", None, "D4", None, "C4"], .34, "harp", .44, .2); n(te("h3") - .3, "guqin", "C2", 4, .5, 0)
# Ayodhya: a walking figure with a hand drum; a low string when the queen speaks
t = S[1] + .4; i = 0
while t < tm("a3") - .3: drum(t, .32 if i % 2 else .44, 96, .6); n(t + .32, "harp", ["E4", "G4", "A4", "G4", "E4", "D4", "E4", "G4", "A4", "C5", "A4", "G4"][i % 12], None, .4, .3); t += .64; i += 1
n(tm("a3") + .2, "guqin", "Db2", 4, .6, 0); phrase(tm("a3") + 1.4, ["Ab3", None, "G3", None, "Db3"], .5, "koto", .5, -.2)
gliss(tm("a4"), ["C4", "E4", "G4", "C5"], .1, "harp", .46, .2); phrase(tm("a5"), ["C4", None, "Bb3", None, "Ab3", None, "G3"], .42, "koto", .5, -.2)
phrase(tm("a6") + .3, ["E4", None, "D4", None, "C4", None, "A3", None, "G3"], .5, "harp", .42, .2)
n(tm("a7") + .2, "guqin", "Db2", 5, .6, 0); n(tm("a7") + 2.0, "guqin", "C2", 5, .56, 0); n(te("a7") - .2, "harp", "E5", None, .3, .3, harmonic=True)
# Bharata, far away and light-hearted; then the silent city
t = S[2] + .1; i = 0
while t < tm("b3") - .6: n(t, "kalimba", ["E5", "G5", "A5", "G5", "C6", "A5"][i % 6], None, .3, -.3 + .2 * (i % 3)); drum(t, .22, 150, .35); t += .27; i += 1
phrase(tm("b3") + .3, ["A4", None, None, "E4", None, None, "D4"], .8, "harp", .4, .2); n(tm("b4") + .3, "guqin", "Db2", 4, .5, 0); n(tm("b4") + 2.0, "guqin", "C2", 4, .5, 0)
t = tm("b5"); i = 0
while t < te("k1"): n(t, "kalimba", ["E5", "G5", "A5", "G5"][i % 4], None, .3, -.3 + .2 * (i % 3)); t += .26; i += 1
n(tm("b6") + .2, "guqin", "C2", 3, .5, 0); n(tm("q1"), "harp", "E5", None, .34, .3, harmonic=True); firm(tm("q2") + .1); n(tm("q3") + .2, "guqin", "C3", 4, .6, 0); n(tm("q3") + .2, "guqin", "G2", 4, .5, 0)
# the ministers; the march; Chitrakuta
phrase(S[3] + .3, ["E4", "G4", "A4", None, "G4", "E4", None, "D4"], .42, "harp", .42, .2)
t = tm("c2"); i = 0
while t < te("c3") - .4: drum(t, .55, 64, .8); drum(t + .3, .3, 64, .5); n(t + .15, "koto", ["C4", "E4", "G4", "E4", "A4", "G4"][i % 6], None, .5, .2); t += .6; i += 1
arps(tm("c4"), tm("q4") - .3, step=1.5); gliss(tm("q4"), ["C4", "E4", "G4", "C5", "E5"], .09, "pipa", .5, .1); n(tm("c6"), "harp", "G4", None, .4, .2); still(tm("r1"))
phrase(tm("c7") + .2, ["A4", None, "G4", None, "E4", None, "D4"], .42, "harp", .4, .2)
# the turn: nothing, then the sandals
n(tm("d1") + 2.2, "harp", "E5", None, .28, .3, harmonic=True)
gliss(tm("d2") + 1.5, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3); n(tm("d2") + 1.5, "guqin", "C2", 5, .5, 0)
n(tm("q5") + .2, "harp", "G4", None, .4, .2); n(tm("d3") + 1.0, "harp", "C5", None, .4, .25, harmonic=True)
gliss(tm("d4") + 1.0, ["C3", "G3", "C4", "E4", "G4", "A4", "C5", "E5"], .16, "harp", .56, .1); firm(tm("q6") + .1); arps(tm("q6") + 2.2, tm("q7") - .2, step=1.3, vel=.4)
n(tm("q7") + .2, "guqin", "C2", 4, .5, 0); n(te("q7") - 1.5, "guqin", "Db2", 5, .7, 0); n(te("q7") - 1.45, "koto", "Ab2", None, .6, -.2); still(tm("r2"))
# Nandigrama
phrase(S[5] + .3, ["A4", None, None, "E4", None, None, "D4"], .7, "harp", .38, .2)
arps(tm("e2"), tm("e5") - .4, step=1.5); gliss(te("e2") - .4, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .4, .3)
phrase(tm("e5"), ["A4", None, None, "E4", None, None, "D4"], .7, "harp", .38, .2); arps(tm("e6"), te("e6") - .5, step=1.5)
for k, i in enumerate(["n1", "n2", "n3", "n4"]): drum(tm(i), .5 + .1 * k, 70 - 4 * k, .8); n(tm(i), "pipa", ["C4", "E4", "G4", "C5"][k], None, .5 + .04 * k, 0); n(tm(i), "guqin", ["C3", "E3", "G3", "C2"][k], 2.5, .5, -.1)
gliss(tm("e7") + 1.2, ["C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5", "G5"], .1, "harp", .62, .1); arps(tm("e7") + 2.4, tm("e8") + 2.4, step=1.4, vel=.46)
gliss(tm("e8") + 2.9, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .42, .3); arps(tm("e9"), S[6] - .4, step=1.6, vel=.44)
# the moral: a calm line, then one full chord that rings out under the question card
phrase(S[6] + .2, ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4", "G4", None, "E4", "D4", "C4"], .52, "harp", .44, .2)
tc = te("m3") + .25; gliss(tc, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .06, "harp", .72, 0); n(tc, "guqin", "C2", None, .62, 0); n(tc + .1, "kalimba", "C6", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g)
bed("sfx/wind.wav", 0, DUR, .35)
bed("sfx/crickets.wav", tm("h3") - .1, S[1] + .2, .8); bed("sfx/crickets.wav", tm("e5") - .2, tm("e6"), .8)
for a, b in [(tm("h2") - .1, tm("h3")), (S[2], tm("b3")), (tm("c2") - .2, S[5] + .3), (tm("e2") - .2, tm("e5")), (tm("e6") - .2, tm("n1")), (tm("e7"), DUR)]: bed("sfx/birds.wav", a, b, .65)
whoosh, slide, shim, thud, firew = [load(f"sfx/{f}.wav") for f in ("whoosh", "slide", "shimmer", "thud", "fire")]
def steps(t0, d, gap=.42, g=.5):
    t = t0; i = 0
    while t < t0 + d: put(fx, X.step(.5 + .15 * (i % 2)).astype(np.float32), t, g * min(1, (t - t0) / .5 + .4) * min(1, (t0 + d - t) / .5 + .3), -.3 + .6 * (t - t0) / d); t += gap; i += 1
for e in ev["ev"]:
    ty, tt = e["type"], e["t"]
    if ty == "sandal": put(fx, fade(shim[: int(1.6 * SR)], .05, 1.0), tt, .55, .2)
    if ty == "strip": put(fx, slide, tt, .5, -.3)
    if ty == "step": put(fx, X.step(.7).astype(np.float32), tt, .7)
    if ty == "steps": steps(tt, e["d"], .3 if e.get("fast") else .42)
    if ty == "march": steps(tt, e["d"], .3, .4); steps(tt + .15, e["d"], .3, .3)
    if ty == "kneel": put(fx, thud, tt - .1, .6)
    if ty == "rise": put(fx, whoosh, tt, .35)
    if ty == "fire": put(fx, fade(np.tile(firew, 2)[: int(2.6 * SR)], .4, 1.0), tt, .9, -.4); put(fx, X.thump(.8, 48).astype(np.float32), tt + .1, .8)
    if ty == "dawn": put(fx, fade(np.tile(shim, 2)[: int(3.5 * SR)], .5, 1.5), tt, .42)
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
