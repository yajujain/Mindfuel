# Original score + foley + voice mix for "Why Did Rama Eat 1 Old Woman's Half-Eaten Berries?" (Shabari). Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot (wind, birds, crickets, shimmer, whoosh, slide) and core/audio/sfx.py.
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
# the drone (Sa Pa Sa Sa) drops out where the story holds its breath: the sage's last words, the empty path, before the strangers come, before Rama eats, and at the end
quiet = [(tm("a7") - .3, tm("a8b")), (tm("b6b") - .3, tm("b7")), (te("b11") - .2, tm("c1") + 1.2), (tm("c3") - .4, tm("c4b")), (tm("c8") + 1.6, te("c9") - .5), (DUR - 5.0, DUR)]
dark = [(tm("a5"), tm("a7")), (tm("b6"), te("b6b")), (tm("c8"), tm("c8") + 1.6)]
t = .1
while t < DUR - 5:
    if not any(a < t < b for a, b in quiet):
        dk = any(a < t < b for a, b in dark)
        for k, (p, o) in enumerate([("G2", 0), ("C3", .6), ("C3", 1.2), ("C2", 1.8)]): n(t + o, "guqin", "Db2" if dk and k == 3 else p, 2.6, .3, -.25 + k * .15, .8)
    t += 2.6
def run(t0, t1, notes, step=.2, pre="kalimba", vel=.34, dr=.22):
    t, i = t0, 0
    while t < t1: n(t, pre, notes[i % len(notes)], None, vel, -.3 + .2 * (i % 3)); (dr and i % 2 == 0) and drum(t, dr, 150, .35); t += step; i += 1
WAIT = ["E4", "G4", "A4", "G4", "E4", "D4", "C4", "D4", "E4", "G4", "A4", "C5", "A4", "G4", "E4", "D4"]      # Shabari's tune: a patient little round
HOPE = ["E4", None, "G4", None, "A4", None, "C5"]                                                              # "He may come today"
# the hook: music from the first frame; a bright note for the bite; a question
n(.05, "guqin", "C3", 4, .45, 0); phrase(.1, ["C5", "E5", "G5", "E5", "C5", "E5", "G5", "C6"], .22, "kalimba", .4, .2)
phrase(tm("h2") + .1, ["E4", None, "G4", None, "C5", None, "E5"], .3, "harp", .42, .2)
n(tm("h3"), "guqin", "Db2", 4, .5, 0); phrase(tm("h3") + .3, ["Ab3", None, "G3", None, "Ab3"], .4, "koto", .45, -.2)
gliss(tm("h4") + .1, ["C4", "E4", "G4", "C5", "E5"], .1, "harp", .5, .1); phrase(tm("h4") + 1.1, ["A4", None, "C5", None, "E5"], .3, "harp", .42, .2)
for e in evs("bite"): n(e["t"], "kalimba", "G5", None, .42, .2); n(e["t"] + .09, "kalimba", "E5", None, .3, .25)
for e in evs("ting"): n(e["t"], "harp", "C6", None, .45, .2, harmonic=True)
# who she was: a walking tune; her teacher gets slow wide chords
run(S[1] + .4, tm("a3") - .3, WAIT, .34, "harp", .4, 0)
arps(tm("a3"), te("a3"), step=1.7, vel=.36); gliss(tm("a3") + 2.6, ["G4", "C5", "E5", "G5", "C6"], .07, "kalimba", .36, .3)
phrase(tm("a4") + .1, ["C4", None, "E4", None, "G4", None, "E4"], .36, "harp", .4, .2); run(tm("a4b"), te("a4b"), WAIT, .26, "kalimba", .34)
# his last day: a low string, slow falling notes; then silence for "Wait for him", and one harmonic as he goes
n(tm("a5"), "guqin", "A2", 5, .5, 0); phrase(tm("a5") + .3, ["E4", None, "D4", None, "C4", None, None, "A3"], .42, "koto", .42, -.2); n(tm("a5b") + .1, "guqin", "A2", 4, .45, 0)
arps(tm("a6"), te("a6") - .4, chords=(("A3", "C4", "E4", "A4"), ("F3", "A3", "C4", "F4"), ("C4", "E4", "G4", "C5")), step=1.9, vel=.34, top=("E5", "C5", "G5"))
n(tm("a7") + .2, "harp", "E5", None, .34, .3, harmonic=True)
for e in evs("rise"): gliss(e["t"], ["C4", "E4", "G4", "C5", "E5", "G5", "C6"], .2, "harp", .42, .1)
phrase(tm("a8b") + .1, HOPE, .32, "harp", .4, .2)
# every morning: her round, quick and bright; the sour one tumbles down; "He may come today" always the same four rising notes
run(S[2] + .2, te("b3b"), WAIT, .22, "kalimba", .36)
phrase(tm("b3") + .5, ["G4", "E4", "Eb4", "C4"], .12, "pipa", .44, -.2)
phrase(tm("b4"), HOPE, .28, "harp", .46, .2)
run(tm("b5"), te("b5") + .2, WAIT, .22, "kalimba", .34)
n(tm("b6"), "guqin", "A2", 5, .5, 0); phrase(tm("b6") + .2, ["E4", None, "D4", None, "C4", None, "A3"], .4, "koto", .42, -.2); n(tm("b6b") + .5, "harp", "A4", None, .3, .3, harmonic=True)
run(tm("b7"), te("b7d") + .2, WAIT, .16, "kalimba", .4)
for i_, k_ in enumerate(("b8", "b8b", "b8c")): gliss(tm(k_), [("C4", "E4", "G4", "C5"), ("A3", "C4", "E4", "A4"), ("F3", "A3", "C4", "F4")][i_], .14, "harp", .46, .1); n(tm(k_), "guqin", ["C3", "A2", "F2"][i_], 3, .45, 0)
phrase(tm("b8d") + .1, ["E4", None, "D4", None, "C4", None, None, "G3"], .4, "koto", .42, -.2)
run(tm("b9"), te("b9"), WAIT, .5, "harp", .36, 0)
arps(tm("b10"), te("b10"), step=1.5, vel=.36)
phrase(tm("b11"), HOPE, .34, "harp", .46, .2)
# he came: silence, then footsteps and one low string; a rising run when she knows him
n(tm("c1") + 1.4, "guqin", "C2", 6, .5, 0); phrase(tm("c2") + .1, ["C4", None, "G4", None, "C5", None, "G4", None, "E5"], .34, "harp", .42, .2)
n(tm("c2b") + .2, "harp", "E5", None, .34, .3, harmonic=True); n(tm("c2b") + 1.0, "harp", "A5", None, .3, .35, harmonic=True)
gliss(te("c4") + .2, ["C3", "G3", "C4", "E4", "G4", "C5", "E5", "G5"], .1, "harp", .6, 0); n(te("c4") + .2, "guqin", "C2", 6, .55, 0)
arps(tm("c4b") + .6, te("c4b"), step=1.5, vel=.38)
run(tm("c5"), te("c6"), WAIT, .24, "kalimba", .34)
phrase(tm("c6b") + .3, ["G4", "E4", "Eb4", "C4"], .12, "pipa", .44, -.2)
phrase(tm("c6c") + .1, ["E4", None, "G4"], .3, "harp", .4, .2)
gliss(tm("c7") + .1, ["C4", "E4", "G4", "C5", "E5"], .09, "harp", .5, .1); phrase(tm("c7") + 1.0, ["G4", None, "A4", None, "C5"], .3, "harp", .42, .2)
n(tm("c8"), "guqin", "Db2", 5, .6, 0); drum(tm("c8"), .5, 60, .7); phrase(tm("c8") + .3, ["Ab3", None, None, "G3", None, None, "Db3"], .4, "koto", .5, -.2)
for e in evs("shimmer"): gliss(e["t"], ["C4", "G4", "C5", "E5", "G5", "C6"], .1, "harp", .5, .1)
n(te("c9") - .4, "guqin", "C2", 6, .55, 0)
arps(tm("c10"), te("c10") - .3, step=1.9, vel=.36)
phrase(tm("c10b") + .1, ["G3", None, "E3", None, "C3"], .45, "guqin", .45, -.1)
run(tm("c11"), te("c11"), WAIT, .2, "kalimba", .38)
arps(tm("c12"), te("c12") - .2, step=1.5, vel=.4)
gliss(tm("c13") + 1.6, ["C3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6"], .09, "harp", .62, 0); phrase(tm("c13") + .1, HOPE, .34, "harp", .42, .2)
# the moral: a calm line, then one full chord that rings out under the question card
phrase(S[4] + .2, ["E4", "G4", "A4", "C5", None, "A4", "G4", "E4", None, "D4", "E4", "G4", None, "E4", "D4", "C4", None, "E4", "G4", "A4", None, "C5", "A4", "G4"], .38, "harp", .44, .2)
arps(tm("m3"), te("m4") - .2, step=1.5, vel=.4)
tc = te("m5") + .25; gliss(tc, ["C3", "G3", "C4", "E4", "G4", "C5", "E5"], .06, "harp", .72, 0); n(tc, "guqin", "C2", None, .62, 0); n(tc + .1, "kalimba", "C6", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
def bed(f, a, b, g):
    x = load(f); L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g)
DUSK = T["dusk"]; hush = (te("b11") + .2, tm("c1") + 1.2)                 # the morning holds its breath before the strangers come
isd = lambda x: any(a <= x < b for a, b in DUSK)
pts = sorted({0, DUR, hush[0], hush[1], *[v for ab in DUSK for v in ab]})
for a_, b_ in zip(pts, pts[1:]):
    if b_ - a_ < .4 or (a_ >= hush[0] and b_ <= hush[1]): continue
    bed("sfx/wind.wav", a_, b_, .5)
    if isd((a_ + b_) / 2): bed("sfx/crickets.wav", a_, b_, .8)
    else: bed("sfx/birds.wav", a_, b_, .8)
L = lambda f: load(f"sfx/{f}.wav")
whoosh, slide, shim = [L(f) for f in ("whoosh", "slide", "shimmer")]
def steps(t0, d, gap=.42, g=.5):
    t = t0; i = 0
    while t < t0 + d: put(fx, X.step(.3 + .1 * (i % 2)).astype(np.float32), t, g * min(1, (t - t0) / .5 + .4) * min(1, (t0 + d - t) / .5 + .3), -.3 + .6 * (t - t0) / d); t += gap; i += 1
for e in EVS:
    ty, tt = e["type"], e["t"]
    if ty == "shimmer": put(fx, fade(np.tile(shim, 3), .05, .8), tt, .5, .2)
    if ty == "strip": put(fx, slide, tt, .5, -.3)
    if ty == "steps": steps(tt, e["d"], e.get("gap", .42), e.get("g", .3))
    if ty == "bite": put(fx, fade((X.hp(X.noise(.09), 2500) * .5).astype(np.float32), .005, .06), tt, .5, 0)
    if ty == "whoosh": put(fx, whoosh, tt, .6 * e.get("g", 1.0), -.3)
    if ty == "rise": put(fx, fade(np.tile(shim, 5), .05, 1.4), tt, .4, .2)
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
