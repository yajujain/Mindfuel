# Original score + foley + voice mix for the legend of the poinsettia. Plucked strings: lemo-opuscar core/audio/pluck.py (physical models). Effects: earshot and synthesis here.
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

G = ("G3", "B3", "D4", "G4"); Em = ("E3", "G3", "B3", "E4"); C = ("C3", "E3", "G3", "C4"); Dm = ("D3", "F#3", "A3", "D4"); Am = ("A2", "C3", "E3", "A3")
def strum(t, ch, vel=.42, pan=0, gap=.035, pre="nylon_guitar"):
    for i, p in enumerate(ch): n(t + i * gap, pre, p, None, vel * (1 - .04 * i), pan)
def waltz(t0, t1, chords, beat=.52, vel=.38):      # a soft three-beat guitar figure: bass, strum, strum
    t, i = t0, 0
    while t < t1 - beat:
        ch = chords[(i // 3) % len(chords)]
        if i % 3 == 0: n(t, "nylon_guitar", ch[0], None, vel + .08, -.15)
        else: strum(t, ch[1:], vel * .8, .15)
        t += beat; i += 1
def mel(t0, notes, step, pre="harp", vel=.44, pan=.2): phrase(t0, notes, step, pre, vel, pan)
def star(t, vel=.34):                              # the flower's motif: three rising harmonics
    for k, p in enumerate(["D5", "G5", "B5"]): n(t + k * .42, "harp", p, None, vel, .3, harmonic=True)
# silence before the tear is answered, before the weeds are laid, and around the miracle
quiet = [(te("a7") + .3, tm("b1")), (te("g1") - .2, tm("p2") - .2), (tm("b7") - .2, S[3]), (te("c6") - .5, tm("d3") + .3), (tm("d4") - .3, tm("d5")), (te("e4") + .2, S[6]), (DUR - 5.2, DUR)]
def free(t): return not any(x < t < y for x, y in quiet)
# the hook: music from the first frame
strum(.05, G, .5); mel(.3, ["B4", "D5", "G5", None, "E5", "D5"], .3, "harp", .46); n(tm("h2"), "guqin", "E2", 4, .5, 0); mel(tm("h2") + .1, ["E4", None, "G4"], .35, "nylon_guitar", .44)
star(tm("h3") + .9); gliss(te("h3") - .5, ["G4", "B4", "D5", "G5", "B5"], .07, "kalimba", .4, .3)
# the village: a gentle waltz; bells; three gifts, three notes
waltz(S[1] + .2, tm("a3") - .2, [G, G, C, G]); mel(S[1] + .6, ["D5", None, "B4", "D5", None, "G5", None, "E5", "D5", None, "B4"], .52, "harp", .4)
waltz(tm("a3"), te("a3"), [Em, Em, Am, Em], .56, .34); mel(tm("a3") + .3, ["B4", None, "A4", "G4", None, "E4"], .56, "harp", .4)
gliss(tm("a4") + .2, ["G3", "D4", "G4", "B4", "D5", "G5"], .1, "harp", .5, .1)
waltz(tm("a5") + 1.9, tm("a6") - .2, [G, C, Dm, G], .44, .4)
for k, i in enumerate(["a6", "a6b", "a6c"]): strum(tm(i) + .1, [G, C, Dm][k], .5, -.2 + .2 * k); n(tm(i) + .1, "kalimba", ["B5", "C6", "D6"][k], None, .34, .3)
mel(tm("a7") + .2, ["D5", None, "B4", None, "G4", None, "E4"], .5, "harp", .4); n(tm("a8"), "guqin", "E2", 5, .6, 0); n(tm("a8") + .1, "nylon_guitar", "E3", None, .4, -.1)
# the road: slow steps in E minor; one harmonic for the tear; Pedro's words bring G major back
t = tm("b1"); i = 0
while t < tm("b2") - .3: n(t, "nylon_guitar", ["E3", "B3", "G3", "B3"][i % 4], None, .4, -.2 + .1 * (i % 4)); t += .6; i += 1
n(tm("b2") + .3, "harp", "B5", None, .34, .3, harmonic=True); n(tm("b2") + 1.2, "harp", "E5", None, .3, .3, harmonic=True)
mel(tm("p1") + .1, ["E4", None, "G4"], .4, "nylon_guitar", .4); mel(tm("g1") + .2, ["B4", None, "A4", None, "G4", None, "E4"], .5, "harp", .4); n(te("g1") - .6, "guqin", "E2", 5, .55, 0)
n(tm("b3") + 1.8, "harp", "D5", None, .28, .3, harmonic=True)
t = tm("p2"); i = 0
while t < te("p2"): strum(t, [G, C, G, Dm][i % 4], .42 + .02 * i, 0, .06); t += 1.0; i += 1
star(te("p2") - .6); waltz(tm("b4"), te("b4"), [G, Em, C, Dm], .5, .38); mel(tm("b5") + .1, ["E4", None, None, "G4", None, None, "E4"], .5, "nylon_guitar", .4)
for k in range(5): n(tm("b6") + 1.35 + k * .62, "kalimba", ["G4", "A4", "B4", "D5", "E5"][k], None, .36, -.2 + .1 * k)
mel(tm("b6b") + .2, ["B4", None, "A4", None, "G4"], .5, "harp", .38); n(tm("b7") + .1, "guqin", "E2", 5, .55, 0); n(tm("b7") + .5, "harp", "B4", None, .3, .2, harmonic=True)
# the church: wide slow chords, like an organ made of strings
t = S[3] + .2; i = 0
while t < tm("c3") - .3: gliss(t, [G, C, G, Dm, Em, C][i % 6], .12, "harp", .46, (-1) ** i * .2); n(t, "guqin", ["G2", "C2", "G2", "D2", "E2", "C2"][i % 6], 3, .4, 0); t += 1.5; i += 1
t = tm("c3"); i = 0
while t < tm("v1") - .2: n(t, "nylon_guitar", ["E3", "B3", "E4", "B3"][i % 4], None, .38, -.2 + .1 * (i % 4)); t += .5; i += 1
n(tm("v1"), "guqin", "Eb2", 4, .55, 0); n(tm("v1") + .1, "koto", "Bb3", None, .44, -.2); n(tm("v1") + .9, "koto", "A3", None, .4, .2)
for k in range(6): n(tm("c4") + .1 + k * .32, "koto", ["E4", "F4"][k % 2], None, .34, -.1 + .2 * (k % 2))
t = tm("c5"); i = 0
while t < te("c5") + .3: n(t, "nylon_guitar", ["G3", "D4", "B3", "D4"][i % 4], None, .4 + .02 * i, -.2 + .1 * (i % 4)); t += .46; i += 1
mel(tm("c6") + .2, ["D5", None, "B4", None, "G4", None, "A4", None, "B4"], .52, "harp", .4); n(tm("g2") + .1, "harp", "G5", None, .28, .3, harmonic=True); n(tm("g2") + 1.8, "harp", "D5", None, .28, .3, harmonic=True)
# the miracle: one note for each leaf, then everything
n(tm("d1") + .5, "harp", "D5", None, .4, .3, harmonic=True); n(tm("d1") + .5, "guqin", "G2", 4, .4, 0)
n(tm("d2") + .1, "harp", "G5", None, .42, .3, harmonic=True); n(tm("d2") + .75, "harp", "B5", None, .44, .3, harmonic=True)
tb = tm("d3") + .55; gliss(tb, ["G2", "D3", "G3", "B3", "D4", "G4", "B4", "D5", "G5", "B5"], .06, "harp", .74, 0); n(tb, "guqin", "G2", None, .66, 0); gliss(tb + .7, ["G5", "B5", "D6", "G6"], .08, "kalimba", .44, .3); drum(tb, .6, 60, .9)
waltz(tb + 1.2, tm("d4") - .4, [G, C, G, Dm], .4, .44); mel(tm("d3b") + .1, ["D5", "G5", None, "B5", None, "G5", "D5"], .4, "harp", .46)
n(tm("d4") + .2, "harp", "G5", None, .3, .3, harmonic=True)
t = tm("d5"); i = 0
while t < te("d6"): gliss(t, [G, Em, C, Dm, G][i % 5], .13, "harp", .46, (-1) ** i * .2); n(t, "guqin", ["G2", "E2", "C2", "D2", "G2"][i % 5], 3, .42, 0); t += 1.5; i += 1
star(tm("d6") + 1.2)
# ever after: the waltz returns, brighter
waltz(S[5] + .2, te("e1b"), [G, C, Dm, G], .5, .4); mel(tm("e1") + .4, ["B4", "D5", None, "G5", None, "E5", None, "D5"], .5, "harp", .42); star(tm("e1b") + .4)
waltz(tm("e2"), te("e3"), [G, Em, C, Dm], .44, .42); mel(tm("e2") + .3, ["D5", "E5", "G5", None, "B5", "A5", "G5", None, "E5", "G5", "D5", None, "B4", "D5", "G5"], .44, "kalimba", .34, .3)
waltz(tm("e4"), te("e4"), [C, G, Dm, G], .46, .38); mel(tm("e4") + .2, ["G5", None, "E5", None, "D5"], .46, "harp", .4)
n(tm("e5") + .2, "nylon_guitar", "E3", None, .42, -.1); n(tm("e5") + .9, "harp", "B4", None, .3, .2, harmonic=True); n(tm("e5") + 1.7, "harp", "E5", None, .28, .3, harmonic=True)
# the moral: a calm line, then one full chord that rings out under the question card
mel(S[6] + .2, ["B4", "D5", "G5", None, "E5", "D5", "B4", None, "A4", "B4", "D5", None, "B4", "A4", "G4"], .5, "harp", .44); waltz(S[6] + .2, tm("m3") - .4, [G, Em, C, Dm], .5, .32)
arps(tm("m3"), te("m4") - .2, chords=(G, Em, C, Dm), step=1.5, vel=.4, top=("B4", "G4", "E5", "D5"))
tc = te("m5") + .25; gliss(tc, ["G2", "D3", "G3", "B3", "D4", "G4", "B4"], .06, "harp", .72, 0); n(tc, "guqin", "G2", None, .62, 0); n(tc + .1, "kalimba", "G5", None, .3, .3)
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
rng = np.random.default_rng(11)
def noise(dur): return rng.standard_normal(int(dur * SR)).astype(np.float32)
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x).astype(np.float32)
def wind(dur):                                    # soft evening air
    x = band(noise(dur), 180, 900); tt = np.arange(len(x)) / SR; return x * (.6 + .4 * np.sin(tt * .7) * np.sin(tt * .23 + 1))
def room(dur): x = band(noise(dur), 90, 420); return x * .6               # the hush of a big stone room
def bell(f=392.0, dur=4.5):                       # a church bell: a struck tone with its out-of-tune partials
    tt = np.arange(int(dur * SR)) / SR; y = np.zeros_like(tt)
    for r, a_, dcy in [(.5, .5, 2.6), (1.0, 1.0, 2.0), (1.19, .6, 1.5), (1.5, .45, 1.2), (2.0, .5, .9), (2.74, .3, .6), (3.0, .22, .5), (4.07, .15, .35)]: y += a_ * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / dcy)
    y[: int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); return (y / np.abs(y).max()).astype(np.float32)
def crickets(dur):
    tt = np.arange(int(dur * SR)) / SR; y = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 34 * tt) > .2) * (np.sin(2 * np.pi * 1.3 * tt) > -.2); return (y * .5).astype(np.float32)
def birds(dur):
    y = np.zeros(int(dur * SR), np.float32); t = .3
    while t < dur - .5:
        L = int(.12 * SR); tt = np.arange(L) / SR; f0 = 2600 + rng.random() * 1500; ch = np.sin(2 * np.pi * (f0 * tt + 2500 * tt * tt * (1 if rng.random() < .6 else -1))) * np.hanning(L)
        for r in range(int(2 + rng.random() * 3)):
            a_ = int((t + r * .15) * SR)
            if a_ + L < len(y): y[a_:a_ + L] += ch * .5
        t += .7 + rng.random() * 1.3
    return y
def whisper(dur):                                 # people whispering: hissy syllables, no words
    y = np.zeros(int(dur * SR), np.float32); t = 0
    while t < dur - .25:
        L = int((.09 + rng.random() * .14) * SR); s_ = band(noise(L / SR + .01)[:L], 1500 + rng.random() * 1200, 5200) * np.hanning(L); a_ = int(t * SR); y[a_:a_ + L] += s_ * (.5 + rng.random() * .5); t += .1 + rng.random() * .16
    return fade(y, .2, .4)
def bed(x, a, b, g): L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g)
bed(wind(20), S[1], S[3], .8); bed(room(20), 0, S[1], .6); bed(room(20), S[3], tm("e2"), .6); bed(room(20), S[6], DUR, .5); bed(wind(20), tm("e2"), S[6], .7)
L = lambda f: load(f"sfx/{f}.wav")
shim, cast, slide, rustle, leaves, gasp, sparkle = [L(f) for f in ("shimmer", "cast", "slide", "rustle", "leaves", "gasp", "sparkle")]
def steps(t0, d, gap=.42, g=.5):
    t = t0; i = 0
    while t < t0 + d: put(fx, X.step(.5 + .15 * (i % 2)).astype(np.float32), t, g * min(1, (t - t0) / .5 + .4) * min(1, (t0 + d - t) / .5 + .3), -.3 + .6 * (t - t0) / d); t += gap; i += 1
BL = bell()
for e in ev["ev"]:
    ty, tt = e["type"], e["t"]
    if ty == "shimmer": put(fx, fade(shim, .05, .8), tt, .5 * e.get("g", 1), .2)
    if ty == "strip": put(fx, slide, tt, .5, -.3)
    if ty == "steps": steps(tt, e["d"], e.get("gap", .42), .42)
    if ty == "bell": put(fx, BL, tt, .5 * e.get("g", 1), .3); put(fx, bell(294.0, 4.0), tt + .55, .3 * e.get("g", 1), .4)
    if ty == "ting": n(tt, "kalimba", ["D6", "G6", "B6"][e.get("n", 0) % 3], None, .3 * e.get("g", 1), .3)
    if ty == "rustle": put(fx, leaves if e.get("n", 0) % 2 else rustle, tt, .5, .2)
    if ty == "whisper": put(fx, whisper(e["d"]), tt, .5, -.4); put(fx, whisper(e["d"]), tt + .07, .4, .4)
    if ty == "gasp": put(fx, gasp, tt, .5, -.3); put(fx, gasp, tt + .08, .35, .4)
    if ty == "burst": put(fx, fade(cast, .02, .8), tt, .7, 0)
    if ty == "sparkle": put(fx, sparkle, tt, .4, .3)
    if ty == "drop": n(tt, "kalimba", "E6", None, .3, .2)
    if ty == "low": put(fx, X.thump(.5, 48).astype(np.float32), tt, .5)
    if ty == "crickets": bed(crickets(6), tt, tt + e["d"], .25)
    if ty == "birds": put(amb, fade(birds(e["d"]), .4, .6), tt, .5)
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
