# Original score + foley + voice mix for "Kasa Jizo". Plucked strings: lemo-opuscar core/audio/pluck.py (physical models): koto, shamisen, harp, guqin. Effects: earshot (shimmer, slide, rustle, whoosh) and synthesis here.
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
def mel(t0, notes, step, pre="koto", vel=.46, pan=.15):
    for i, p in enumerate(notes):
        if p: n(t0 + i * step, pre, p, None, vel, pan)
def gliss(t0, notes, gap=.07, pre="koto", vel=.5, pan=.2):
    for i, p in enumerate(notes): n(t0 + i * gap, pre, p, None, vel * (1 - .03 * i), pan)
# the scale: D E F A Bb (a Japanese "in" colour) for the cold and the poor; D E F# A B (bright pentatonic) for kindness and the feast
def walk(t0, t1, notes=("D3", "A3", "F3", "A3"), step=.55, vel=.38, pre="shamisen"):
    t, i = t0, 0
    while t < t1 - .1: n(t, pre, notes[i % len(notes)], None, vel, -.2 + .1 * (i % 4)); t += step; i += 1
def bed_(t0, t1, roots=("D2", "A2", "Bb2", "A2"), tops=(("D4", "A4"), ("E4", "A4"), ("F4", "Bb4"), ("E4", "A4")), step=1.6, vel=.4):
    t, i = t0, 0
    while t < t1 - .3: n(t, "guqin", roots[i % len(roots)], 3, vel, 0); gliss(t + .1, tops[i % len(tops)], .22, "harp", vel * .9, (-1) ** i * .25); t += step; i += 1
def bright(t0, t1, step=1.5, vel=.42):
    t, i = t0, 0; ch = (("D3", "A3", "D4", "F#4"), ("B2", "F#3", "B3", "D4"), ("G2", "D3", "G3", "B3"), ("A2", "E3", "A3", "E4"))
    while t < t1 - .3: gliss(t, ch[i % 4], .13, "harp", vel, (-1) ** i * .2); n(t, "guqin", ch[i % 4][0].replace("3", "2"), 3, vel * .9, 0); t += step; i += 1
quiet = [(te("a4") - .2, tm("a5")), (te("b4") + .1, S[3]), (tm("c8") + 1.2, tm("c10") + 1.5), (te("d2") - .4, tm("w2")), (te("d3") + .2, tm("e2")), (tm("e3") - .2, tm("e4") + .8), (DUR - 5.4, DUR)]
# the hook: heavy slow steps under a high koto line
mel(.05, ["D5", "F5", "A5", None, "Bb5", "A5", "F5", "D5"], .34, "koto", .5); n(.05, "guqin", "D2", 4, .55, 0); n(tm("h2"), "guqin", "A1", 4, .5, 0); mel(tm("h2") + .1, ["A4", None, "Bb4", "A4", None, "F4"], .36, "koto", .44)
mel(tm("h3") + .1, ["D5", "E5", "F#5", "A5", "B5"], .3, "koto", .46); gliss(te("h3") - .4, ["D4", "F#4", "A4", "D5", "F#5"], .08, "harp", .44, .3)
# A: the hut; poor; weaving turns bright
bed_(S[1] + .2, tm("a3") - .2); mel(S[1] + .5, ["A4", None, "D5", "E5", None, "F5", None, "E5", "D5", None, "A4", None, "Bb4", "A4"], .5, "koto", .42)
bed_(tm("a3"), te("a4") - .3, step=1.8, vel=.34); mel(tm("a3") + .3, ["F4", None, "E4", None, "D4", None, None, "Bb3", None, "A3"], .6, "koto", .4)
for k in range(10): n(tm("a5") + .1 + k * .29, "shamisen", ["D4", "E4", "F#4", "A4", "B4"][k % 5], None, .4, -.2 + .08 * (k % 5))
bright(tm("w1"), S[2] - .2, 1.4, .4); mel(tm("w1") + .3, ["F#5", None, "E5", "D5", None, "B4", "A4"], .42, "koto", .42)
# B: walking to town; hope; then nobody stops
walk(S[2] + .1, tm("b2") - .2, ("D3", "A3", "F#3", "A3"), .5, .4); mel(S[2] + .4, ["A4", "B4", "D5", None, "E5", "D5", "B4", None, "A4", "B4", "D5", "F#5", None, "E5", "D5"], .5, "koto", .42)
mel(tm("b2") + .1, ["D5", None, "A4"], .4, "koto", .42); gliss(tm("o1"), ["D4", "A4", "D5"], .06, "shamisen", .5, 0)
walk(tm("b3"), te("b3"), ("D3", "F3", "A3", "F3"), .3, .36); mel(tm("b4") + .2, ["A4", None, "F4", None, "E4", None, "D4"], .55, "koto", .42); n(tm("b4") + .1, "guqin", "D2", 5, .5, 0); n(te("b4") - .3, "guqin", "Bb1", 5, .55, 0)
# C: the storm; the statues; the hats; the cloth
walk(S[3] + .1, tm("c2") - .3, ("D3", "A3", "Bb3", "A3"), .52, .4); n(tm("c2") + .2, "guqin", "D2", 5, .55, 0); n(tm("c2") + 1.5, "harp", "A5", None, .32, .3, harmonic=True)
bed_(tm("c3"), te("c4"), step=1.7, vel=.38); mel(tm("c3") + .4, ["D5", None, "A4", None, "Bb4", "A4", None, "F4", None, "E4", None, "D4"], .55, "koto", .4)
n(tm("o2") + .1, "harp", "D5", None, .3, .3, harmonic=True); n(tm("o2") + 1.0, "harp", "A5", None, .28, .3, harmonic=True)
for k in range(6): n(tm("c5") + .1 + (k + .6) / 6.4 * (te("c5") - tm("c5")), "koto", ["D4", "E4", "F#4", "A4", "B4", "D5"][k], None, .4, .3 - .1 * k)
bright(tm("c6"), tm("c7") - .1, 1.3, .4)
for e in ev["ev"]:
    if e["type"] == "ting" and tm("c6") < e["t"] < tm("c8"): k = e["n"]; gliss(e["t"], [["D4", "A4", "D5"], ["E4", "B4", "E5"], ["F#4", "B4", "F#5"], ["A4", "D5", "A5"], ["B4", "F#5", "B5"]][k], .05, "koto", .52, .3 - .15 * k)
n(tm("c8") + .1, "guqin", "Bb1", 5, .55, 0); n(tm("c8") + 1.5, "koto", "Bb4", None, .4, -.2); n(tm("c9") + .6, "harp", "A4", None, .26, .2, harmonic=True)
mel(tm("c10") + 1.6, ["D4", "F#4", "A4", None, "B4", "D5", None, "F#5"], .36, "harp", .44); bright(tm("c10") + 3.3, S[4] - .3, 1.5, .42); mel(tm("o3") + .2, ["A5", None, "F#5", None, "D5", None, "B4", "A4"], .45, "koto", .4)
# D: home with nothing; her answer
walk(S[4] + .2, tm("d2") - .2, ("D3", "A3", "F3", "A3"), .55, .36); mel(tm("d2") + .2, ["F4", None, "E4", None, "D4", None, "Bb3"], .6, "koto", .38)
gliss(tm("w2") + .1, ["D4", "F#4", "A4", "D5"], .1, "harp", .46, .2); bright(tm("w2") + 1.2, te("d3") - .2, 1.6, .38); mel(tm("d3") + .3, ["F#5", None, "D5", None, "B4", None, "A4", None, None, "D4"], .5, "koto", .36)
# E: the night; the visit; the feast
n(tm("e1") + .5, "guqin", "D2", 6, .5, 0); n(tm("e1") + 1.9, "harp", "A5", None, .26, .3, harmonic=True)
t = tm("e2"); i = 0
while t < tm("e3") - .4: n(t, "guqin", ["D2", "D2", "A1", "D2"][i % 4], 2, .5 + .01 * i, 0); n(t + .55, "koto", ["A3", "Bb3", "A3", "F3"][i % 4], None, .34, .2); t += 1.1; i += 1
n(tm("e4") + 1.0, "harp", "D5", None, .3, .3, harmonic=True)
tb = tm("e5") + .2; gliss(tb, ["D2", "A2", "D3", "F#3", "A3", "D4", "F#4", "A4", "D5", "F#5"], .06, "harp", .7, 0); n(tb, "guqin", "D2", None, .62, 0)
t = tb + .9; i = 0; fm = ["D5", "F#5", "A5", "F#5", "B5", "A5", "F#5", "E5", "D5", "E5", "F#5", "A5", "B5", "D6", "B5", "A5"]
while t < te("e5"): n(t, "koto", fm[i % 16], None, .46, -.2 + .1 * (i % 4)); (i % 4 == 0) and gliss(t, [("D3", "A3", "D4"), ("G3", "B3", "D4"), ("A3", "E4", "A4"), ("D3", "F#3", "A3")][(i // 4) % 4], .05, "shamisen", .4, .2); t += .3; i += 1
bright(tm("e6"), te("e7"), 1.7, .4); mel(tm("e6") + .4, ["A5", None, "F#5", None, "E5", "D5", None, "B4", None, "A4", None, None, "D5", None, "F#5"], .5, "koto", .4); n(tm("e7") + 2.0, "harp", "A5", None, .3, .3, harmonic=True)
# the moral: a calm line, then one full chord that rings out under the question card
mel(S[6] + .2, ["D5", None, "B4", "A4", None, "F#4", None, "A4", "B4", None, "D5"], .55, "koto", .42); bright(S[6] + .2, tm("m3") - .3, 1.6, .34)
bright(tm("m3"), te("m4") - .2, 1.5, .4); mel(tm("m3") + .3, ["F#5", None, "E5", "D5", None, None, "B4", "D5", None, "A4"], .5, "koto", .38)
tc = te("m5") + .25; gliss(tc, ["D2", "A2", "D3", "F#3", "A3", "D4", "F#4"], .06, "harp", .72, 0); n(tc, "guqin", "D2", None, .62, 0); n(tc + .1, "koto", "D5", None, .32, .3)
# the music drops out in the quiet stretches (a short fade, so nothing is cut hard)
g = np.ones(N, np.float32)
for a, b in quiet:
    i0, i1, f = int(a * SR), min(N, int(b * SR)), int(.5 * SR)
    if i1 - i0 < 2 * f or b >= DUR - .2: continue
    g[i0:i0 + f] *= np.linspace(1, .12, f); g[i0 + f:i1 - f] *= .12; g[i1 - f:i1] *= np.linspace(.12, 1, f)
mus *= g[:, None]
ir = (np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (.36 * SR))).astype(np.float32); ir = sosfilt(butter(2, [300, 6000], 'band', fs=SR, output='sos'), ir) * .02
for c in (0, 1): mus[:, c] += fftconvolve(mus[:, c], ir)[:N].astype(np.float32) * .6
def load(f):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); return soxr.resample(a, sr, SR) if sr != SR else a
def fade(a, fi=.5, fo=.6): a = a.copy(); i, o = min(len(a) // 2, int(fi * SR)), min(len(a) // 2, int(fo * SR)); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o); return a
rng = np.random.default_rng(11)
def noise(dur): return rng.standard_normal(int(dur * SR)).astype(np.float32)
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x).astype(np.float32)
def wind(dur, lo=180, hi=900): x = band(noise(dur), lo, hi); tt = np.arange(len(x)) / SR; return x * (.6 + .4 * np.sin(tt * .7) * np.sin(tt * .23 + 1))
def room(dur): return band(noise(dur), 90, 420) * .6
def bell(f=98.0, dur=6.0):                        # a temple bell: low, with slow beating
    tt = np.arange(int(dur * SR)) / SR; y = np.zeros_like(tt)
    for r, a_, dcy in [(1.0, 1.0, 3.2), (1.006, .7, 3.0), (2.0, .5, 1.8), (2.76, .35, 1.2), (4.1, .2, .6), (5.4, .12, .4)]: y += a_ * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / dcy)
    y[: int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR)); return (y / np.abs(y).max()).astype(np.float32)
def hum(dur):                                     # the statues' song: slow low voices without words
    tt = np.arange(int(dur * SR)) / SR; y = np.zeros_like(tt); seq = [73.4, 73.4, 87.3, 73.4, 110.0, 98.0, 87.3, 73.4]; L = 1.1
    for i in range(int(dur / L) + 1):
        a = int(i * L * SR); b = min(len(tt), a + int(L * SR * 1.05))
        if b <= a: break
        t_ = tt[a:b] - tt[a]; f = seq[i % 8]; e = np.minimum(1, t_ / .25) * np.minimum(1, (t_[-1] - t_) / .3 + .0)
        for v, det in enumerate([1.0, 1.007, 1.5, 2.0]): y[a:b] += e * (np.sin(2 * np.pi * f * det * t_ + .6 * np.sin(2 * np.pi * 4.6 * t_)) + .4 * np.sin(2 * np.pi * 2 * f * det * t_) + .2 * np.sin(2 * np.pi * 3 * f * det * t_)) * [.6, .5, .25, .2][v]
    y = sosfilt(butter(2, [60, 900], 'band', fs=SR, output='sos'), y); return fade((y / np.abs(y).max()).astype(np.float32), 1.2, .8)
def bed(x, a, b, g_): L = int((b - a) * SR); x = np.tile(x, int(np.ceil(L / len(x))))[:L]; put(amb, fade(x, min(.5, (b - a) / 3), min(.6, (b - a) / 3)), a, g_)
INS = [(tm("a2") + 2.5, S[2]), (S[4], tm("e2"))]
bed(wind(20), 0, tm("a2") + 2.5, .8); bed(wind(20), S[2], S[3], .8); bed(wind(20, 220, 1400), S[3], S[4], 1.3); bed(wind(20), tm("e2"), DUR, .8)
for a, b in INS: bed(room(20), a, b, .6)
L = lambda f: load(f"sfx/{f}.wav")
shim, slide, rustle, whoosh = [L(f) for f in ("shimmer", "slide", "rustle", "whoosh")]
def steps(t0, d, gap=.42, g_=.5, pan0=-.3):
    t = t0; i = 0
    while t < t0 + d: put(fx, X.step(.5 + .15 * (i % 2)).astype(np.float32), t, g_ * min(1, (t - t0) / .5 + .4) * min(1, (t0 + d - t) / .5 + .3), pan0 + .6 * (t - t0) / d); t += gap; i += 1
BL = bell()
for e in ev["ev"]:
    ty, tt = e["type"], e["t"]
    if ty == "shimmer": put(fx, fade(shim, .05, .3), tt, .5 * e.get("g", 1), .2)
    if ty == "strip": put(fx, slide, tt, .5, -.3)
    if ty == "slide": put(fx, slide, tt, .7, -.2); put(fx, band(noise(.7), 200, 1200) * np.linspace(1, 0, int(.7 * SR)) * .3, tt, .5, -.2)
    if ty == "steps": steps(tt, e["d"], e.get("gap", .42), .42)
    if ty == "crowd": steps(tt, e["d"], .27, .34, -.6); steps(tt + .11, e["d"], .31, .3, .2)
    if ty == "march":
        t = tt; i = 0
        while t < tt + e["d"]: put(fx, X.thump(.6, 52).astype(np.float32), t, .5 * min(1, (t - tt) / 1.5 + .3), 0); put(fx, X.step(.7).astype(np.float32), t + .02, .3, .2); t += .55; i += 1
    if ty == "bell": put(fx, BL, tt, .5 * e.get("g", 1), .2)
    if ty == "ting" and not (tm("c6") < tt < tm("c8")): n(tt, "kalimba", ["D6", "E6", "F#6", "A6", "B6"][e.get("n", 0) % 5], None, .3 * e.get("g", 1), .3)
    if ty == "rustle": put(fx, fade(rustle[: int(.5 * SR)], .02, .2), tt, .35, -.2 + .1 * e.get("n", 0))
    if ty == "brush": put(fx, fade(band(noise(.32), 1200, 6000), .05, .2) * .5, tt, .4, .3 - .1 * e.get("n", 0))
    if ty == "gust": put(fx, fade(wind(3.0, 300, 1800), 1.0, 1.4), tt, .5, 0)
    if ty == "sing": h = hum(e["d"]); put(fx, h, tt, .32, -.3); put(fx, h, tt + .04, .28, .3)
    if ty == "thud": put(fx, X.thump(1.0, 40).astype(np.float32), tt, 1.3); put(fx, X.thump(.8, 70).astype(np.float32), tt + .03, .8); put(fx, fade(band(noise(.5), 80, 500), .005, .4) * .6, tt, .6)
    if ty == "low": put(fx, X.thump(.5, 48).astype(np.float32), tt, .5)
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
