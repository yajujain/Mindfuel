# "Arjuna and the Bird's Eye" (Mahabharata, Adi Parva). Narrator + Drona and Arjuna voices; every line directed (see tools/voice.py).
# each line: (spoken text, caption or None for the same, direction dict). In captions, *word* marks the highlighted key word.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; DRONA, ARJUNA, FPS = "am_onyx", "am_michael", 30
WHO = {DRONA: "D", ARJUNA: "A"}
S = [
 [("Every prince could see the bird.", "Every *prince* could see the *bird.*", dict(speed=1.02, drama=1.4, gap=.25)),
  ("Only one was allowed to shoot.", "Only *one* was allowed to *shoot.*", dict(speed=.96, drama=1.4, lift=.98, gap=.45))],
 [("Drona tied a wooden bird to a treetop.", "*Drona* tied a wooden *bird* to a treetop.", dict(speed=1.05, drama=1.3, gap=.3)),
  ("Aim at its eye. What do you see?", "“Aim at its *eye.* What do you *see?*”", dict(voice=DRONA, speed=.95, drama=1.45, lift=.93, gain=1.1, gap=.45))],
 [("The eldest saw the tree, the bird, and his brothers.", "The eldest saw the *tree,* the bird, and his *brothers.*", dict(speed=1.06, drama=1.32, gap=.4)),
  ("Stand aside.", "“Stand *aside.*”", dict(voice=DRONA, speed=.9, drama=1.45, lift=.93, gain=1.1, gap=.5)),
  ("One by one, they all failed.", "One by one, they all *failed.*", dict(speed=.95, drama=1.35, lift=.97, gap=.9))],
 [("Then came Arjuna.", "Then came *Arjuna.*", dict(speed=.92, drama=1.4, gap=.45)),
  ("I see only the eye.", "“I see *only* the *eye.*”", dict(voice=ARJUNA, speed=.9, drama=1.45, gain=1.1, gap=.6)),
  ("Shoot!", "“*Shoot!*”", dict(voice=DRONA, speed=1.0, drama=1.5, lift=.95, gain=1.15, gap=.5)),
  ("The arrow struck true.", "The *arrow* struck *true.*", dict(speed=.94, drama=1.45, lift=1.02, gap=.6))],
 [("See one thing. Hit one thing.", "", dict(speed=.93, drama=1.35, gap=.45)),
  ("What is your one target?", "", dict(speed=.95, drama=1.4, lift=1.02, gap=1.9))],   # the gap is the landing
]
meta, sr = [], 24000
for i, sents in enumerate(S):
    lead = .0 if i == 0 else .12; parts, t, marks = [np.zeros(int(lead * sr), np.float32)], lead, []
    for j, (text, cap, d) in enumerate(sents):
        d = dict(d); gap = d.pop("gap", .4); v = d.pop("voice", NARR); a, sr = speak(k, text, v, **d)
        nz = np.flatnonzero(np.abs(a) > .012); a = a[max(0, nz[0] - int(.02 * sr)): nz[-1] + int(.06 * sr)] if len(nz) else a
        sf.write(f"audio/s{i}_{j}.wav", a, sr); marks.append({"text": text, "cap": text if cap is None else cap, "who": "N" if v == NARR else WHO[v], "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    audio = np.concatenate(parts); fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["who"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
