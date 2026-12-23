# Original score + foley + voice mix for "Why Did Rama Give a Squirrel 3 Stripes?". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot and core/audio/sfx.py.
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
EVS = ev["ev"]; evs = lambda ty: [e for e in EVS if e["type"] == ty]
landT = evs("land")[0]["t"]; tossT = evs("fall")[0]["t"]
# the drone (Sa Pa Sa Sa) drops out where the story holds its breath: as she flies through the air and lands, while Rama speaks his last line, before the stripes, and at the end
quiet = [(tm("b9") - .3, tm("c2")), (tm("c8") - .2, te("c8") + .6), (tm("c10") + 1.5, tm("c11") + 1.4), (DUR - 5.0, DUR)]
dark = [(tm("b2"), te("b4")), (tm("b7"), tm("b9"))]
t = .1
while t < DUR - 5:
    if not any(a < t < b for a, b in quiet):
        dk = any(a < t < b for a, b in dark)
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", "Db2" if dk and k == 3 else p, 2.6, .3, -.25 + k * .15, .8)
    t += 2.6
def run(t0, t1, notes, step=.2, pre="kalimba", vel=.34, dr=.22):
    t, i = t0, 0
    while t < t1: n(t, pre, notes[i % len(notes)], None, vel, -.3 + .2 * (i % 3)); (dr and i % 2 == 0) and drum(t, dr, 150, .35); t += step; i += 1
SCURRY = ["C5", "D5", "E5", "G5", "E5", "D5", "C5", "A4", "C5", "E5", "G5", "A5", "G5", "E5", "D5", "E5"]      # the squirrel's tune: small, quick, bright
def chuckle(t0, d):                                                                                                # the laughter: a mocking little figure that tumbles down
    t, i = t0, 0; fig = ["G4", "E4", "G4", "E4", "Eb4", "C4", "Eb4", "C4", "Bb3", "G3"]
    while t < t0 + d: n(t, "pipa", fig[i % len(fig)], None, .5, -.3 + .6 * (i % 2)); (i % 2 == 0) and drum(t, .35, 130, .5); t += .17; i += 1
# the hook: music from the first frame; one bright note for each stripe; a question; the laugh
n(.05, "guqin", "C3", 4, .45, 0); phrase(.1, ["C5", "E5", "G5", "E5", "C5", "E5", "G5", "C6"], .22, "kalimba", .4, .2)
for e in evs("ting"): n(e["t"], "harp", ["E5", "G5", "C6"][e["n"]], None, .5, -.2 + .2 * e["n"], harmonic=True); n(e["t"], "kalimba", ["E5", "G5", "C6"][e["n"]], None, .4, .2)
phrase(tm("h3") + .1, ["A4", None, "C5", None, "E5"], .3, "harp", .42, .2)
for e in evs("laugh"): chuckle(e["t"], e["d"])
# the shore: a working rhythm for the bridge; every boulder lands on a drum
t = S[1] + .4; i = 0
while t < tm("a2") - .3: drum(t, .3 if i % 2 else .42, 96, .55); n(t + .32, "harp", ["A3", "C4", "E4", "C4", "D4", "E4", "A3", "G3", "A3", "C4", "E4", "G4"][i % 12], None, .4, .3); t += .64; i += 1
phrase(tm("a2") + .1, ["A4", None, "G4", None, "E4", None, "D4", None, "C4"], .42, "harp", .42, .2); gliss(tm("a2") + .6, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .36, .3)
n(tm("a3") + .1, "guqin", "A2", 4, .5, 0); phrase(tm("a3") + .3, ["A3", "C4", "E4", "A4"], .4, "harp", .4, .2); n(tm("a3b") + .2, "guqin", "C2", 5, .55, 0)
t = tm("a4"); i = 0
while t < te("a6b"): drum(t, .55 if i % 4 == 0 else .3, 70 if i % 4 == 0 else 110, .7); n(t, "pipa", ["C4", "G3", "C4", "E4", "G4", "E4", "C4", "G3"][i % 8], None, .46, -.1); (i % 8 == 0) and n(t, "guqin", "C2", 3, .5, 0); t += .36; i += 1
for e in evs("thud"): drum(e["t"], .5 + .5 * e.get("g", .5), 50, .9)
# the squirrel: one harmonic as she watches, then her quick little tune whenever she runs
n(tm("a7") + 1.4, "harp", "E5", None, .34, .3, harmonic=True); n(tm("a7") + 2.1, "harp", "A5", None, .3, .35, harmonic=True)
gliss(tm("a8") + .1, ["C5", "E5", "G5", "C6"], .08, "kalimba", .4, .3)
phrase(tm("a9") + .1, ["E4", None, "D4", None, "C4", None, None, "A3", None, None, "G3"], .4, "koto", .42, -.2); n(tm("a10b") + .2, "guqin", "A2", 4, .45, 0)
run(tm("a11"), te("a13") + .2, SCURRY, .19, "kalimba", .36)
run(tm("a14"), te("a14e") + .1, SCURRY, .15, "kalimba", .4); gliss(te("a14e") - .2, ["C5", "E5", "G5", "C6", "E6"], .05, "harp", .5, .2)
run(tm("a15"), te("a15") + .2, SCURRY, .19, "kalimba", .34); phrase(tm("a15b") + .2, ["E5", None, "D5", None, "C5", None, None, "A4"], .38, "kalimba", .3, .3)
# the laughter: her tune under their feet, a low string for the scolding, then her answer, small and steady
run(tm("b1"), te("b1"), SCURRY, .18, "kalimba", .36)
n(tm("b2"), "guqin", "Db2", 5, .6, 0); drum(tm("b2"), .6, 60, .8); phrase(tm("b3") + .2, ["Ab2", None, None, "G2", None, None, "Db3"], .45, "koto", .5, -.2)
phrase(tm("b5") + .1, ["E4", None, "G4", None, "A4", None, "G4", None, None, "E4", None, "C5"], .3, "harp", .42, .2)
run(tm("b6"), te("b6b") + .2, SCURRY, .19, "kalimba", .36)
n(tm("b7") + .2, "guqin", "Db2", 5, .6, 0); phrase(tm("b7") + 1.6, ["Ab2", None, "G2", None, "Ab2", None, "Db3"], .34, "koto", .5, -.2); drum(tossT, .9, 50, 1.0)
gliss(tossT + .1, ["C4", "E4", "G4", "C5", "E5", "G5", "C6", "E6"], .09, "kalimba", .44, .2)
# the turn: silence while she flies; one soft chord as the hand catches her
gliss(landT, ["C3", "G3", "C4", "E4", "G4", "C5"], .12, "harp", .5, 0); n(landT + .9, "harp", "E5", None, .34, .3, harmonic=True); n(tm("c1") + .4, "harp", "G5", None, .34, .3, harmonic=True); n(tm("c1") + .2, "guqin", "C2", 6, .5, 0)
# Rama speaks: slow, wide chords, never busy
still(tm("c2") + .4)
arps(tm("c3"), te("c4") - .3, step=1.9, vel=.36)
phrase(tm("c5") + .1, ["C4", None, "E4", None, "G4"], .4, "harp", .4, .2); gliss(tm("c5b") + 1.1, ["G4", "C5", "E5", "G5", "C6"], .08, "kalimba", .42, .3)
phrase(tm("c6") + .1, ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4", "G4", None, None, "E4"], .38, "harp", .42, .2)
arps(tm("c7"), tm("c8") - .4, step=1.9, vel=.36)
n(te("c8") + .1, "harp", "E5", None, .3, .3, harmonic=True)
phrase(tm("c9") + .1, ["G3", None, "E3", None, "C3", None, None, "G2"], .45, "guqin", .45, -.1); phrase(tm("c9") + .3, ["E4", None, "D4", None, "C4"], .9, "harp", .36, .2)
phrase(tm("c10") + .1, ["C4", None, "E4", None, "G4"], .45, "harp", .38, .2)
for e in evs("stroke"): gliss(e["t"], ["C4", "E4", "G4", "C5", "E5", "G5"], .11, "harp", .4, .1)
gliss(tm("c11b") + .1, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .1, "harp", .56, .1); arps(tm("c11b") + 1.2, te("c11b"), step=1.4, vel=.4)
# back to work: her tune and the working rhythm together, and a rising run as the bridge reaches Lanka
run(tm("c12"), te("c12"), SCURRY, .19, "kalimba", .36)
t = tm("c12"); i = 0
while t < te("c13") - 1.3: drum(t, .5 if i % 4 == 0 else .28, 70 if i % 4 == 0 else 110, .6); n(t, "pipa", ["C4", "G3", "C4", "E4", "G4", "E4", "C4", "G3"][i % 8], None, .42, -.1); t += .36; i += 1
run(tm("c13"), te("c13") - 1.3, SCURRY, .18, "kalimba", .34, 0)
gliss(te("c13") - 1.2, ["C3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6", "E6"], .07, "harp", .7, 0); drum(te("c13") - .5, .8, 56, .9)
arps(tm("c14"), te("c14") - .2, step=1.5, vel=.4)
# the moral: a calm line, then one full chord that rings out under the question card
phrase(S[4] + .2, ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4", "G4", None, "E4", "D4", "C4", None, "E4", "G4", "A4"], .38, "harp", .44, .2)
arps(tm("m3"), te("m4") - .2, step=1.5, vel=.4)
tc = te("m5") + .25; gliss(tc, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .06, "harp", .72, 0); n(tc, "guqin", "C2", None, .62, 0); n(tc + .1, "kalimba", "C6", None, .3, .3)
for e in evs("cheer"): [drum(e["t"] + k * .12, .4 + .1 * k, 110 - 10 * k, .6) for k in range(3)]
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g)
hush = (landT - .4, tm("c2") + .6)                                    # she is caught: the shore holds its breath
def cut(a_, b_):
    out = []
    if a_ < hush[0]: out.append((a_, min(b_, hush[0])))
    if b_ > hush[1]: out.append((max(a_, hush[1]), b_))
    return [(x, y) for x, y in out if y - x > .3]
for a_, b_ in cut(0, DUR): bed("sfx/wind.wav", a_, b_, .3); bed("sfx/sea.wav", a_, b_, .9); bed("sfx/birds.wav", a_, b_, .25)
bed("sfx/wind.wav", tossT, landT - .4, 1.6)                           # the air rushing past her
L = lambda f: load(f"sfx/{f}.wav")
whoosh, slide, shim, rumble, splash = [L(f) for f in ("whoosh", "slide", "shimmer", "rumble", "splash")]; whoosh = fade(whoosh[: int(1.5 * SR)], .1, .5)
def steps(t0, d, gap=.42, g=.5):
    t = t0; i = 0
    while t < t0 + d: put(fx, X.step(.3 + .1 * (i % 2)).astype(np.float32), t, g * min(1, (t - t0) / .5 + .4) * min(1, (t0 + d - t) / .5 + .3), -.3 + .6 * (t - t0) / d); t += gap; i += 1
def sand(d, v=1.0):                                                    # dry sand: bright filtered noise in short grains
    x = X.hp(X.noise(d), 3500) * (.5 + .5 * np.abs(np.sin(X.t_(d) * 38))); return fade((X.norm(x, .5) * v).astype(np.float32), min(.08, d / 4), min(.2, d / 2))
for e in EVS:
    ty, tt = e["type"], e["t"]
    if ty == "shimmer": put(fx, fade(shim[: int(1.6 * SR)], .05, 1.0), tt, .55, .2)
    if ty == "strip": put(fx, slide, tt, .5, -.3)
    if ty == "steps": steps(tt, e["d"], e.get("gap", .42), e.get("g", .3))
    if ty == "splash": put(fx, splash, tt, e.get("g", .5), .3)
    if ty == "thud": put(fx, X.thump(.9, 44).astype(np.float32), tt, e.get("g", .6)); put(fx, fade(rumble[: int(1.4 * SR)], .02, 1.0), tt, .5 * e.get("g", .6), 0)
    if ty == "rumble": put(fx, fade(rumble, .1, .9), tt, .7, 0)
    if ty == "roll": put(fx, sand(e["d"], .8), tt, .5, -.2)
    if ty == "shake": put(fx, sand(e["d"], 1.0), tt, .6, .2)
    if ty == "stroke": put(fx, fade(X.lp(X.noise(1.6), 1800).astype(np.float32) * .25, .5, .8), tt, .4, 0)
    if ty == "whoosh": put(fx, whoosh, tt, .5 * e.get("g", 1.0), 0)
    if ty == "fall": put(fx, X.whoosh(1.2, .6).astype(np.float32), tt, .5)
    if ty == "land": put(fx, X.thump(.4, 120).astype(np.float32), tt, .4)
    if ty == "rise": put(fx, fade(shim[: int(2.4 * SR)], .05, 1.4), tt, .5, .2)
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
