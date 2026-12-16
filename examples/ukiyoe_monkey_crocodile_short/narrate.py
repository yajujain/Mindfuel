# "The Monkey and the Crocodile" (Panchatantra, Book 4). Narrator + the crocodile's and the monkey's voices; every line directed (tools/voice.py).
# each line: (spoken text, caption or None for the same, direction dict). In captions, *word* marks the highlighted key word.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; CROC, MONK, FPS = "am_onyx", "am_puck", 24
WHO = {CROC: "C", MONK: "M"}
S = [
 [("Why did a monkey tell a crocodile, his HEART was in a tree?", "Why did a *monkey* tell a crocodile his *HEART* was in a tree?", dict(speed=1.0, drama=1.45, lift=1.02, gap=.4))],
 [("Every day, the monkey shared sweet fruit with his friend.", "Every day, the monkey shared sweet *fruit* with his *friend.*", dict(speed=1.06, drama=1.32, gap=.35))],
 [("But halfway across the river, the crocodile spoke.", "But *halfway* across the river, the *crocodile* spoke.", dict(speed=.93, drama=1.35, lift=.97, gap=.9)),
  ("My wife wants to eat your HEART.", "“My wife wants to eat your *HEART.*”", dict(voice=CROC, speed=.88, drama=1.45, lift=.92, gain=1.1, gap=.9)),
  ("The monkey did not panic.", "The monkey did *not* panic.", dict(speed=.92, drama=1.32, lift=.97, gap=.4)),
  ("My heart? Oh no... I left it in my TREE! Turn back!", "“My heart? Oh no... I left it in my *TREE!* Turn *back!*”", dict(voice=MONK, speed=1.04, drama=1.5, lift=1.06, gain=1.1, gap=.45))],
 [("The foolish crocodile swam back.", "The *foolish* crocodile swam back.", dict(speed=1.08, drama=1.35, gap=.35)),
  ("One leap... and the monkey was safe.", "One *leap...* and the monkey was *safe.*", dict(speed=1.0, drama=1.42, lift=1.02, gap=.45)),
  ("Who leaves his heart in a tree?", "“Who leaves his *heart* in a tree?”", dict(voice=MONK, speed=1.0, drama=1.5, lift=1.07, gain=1.1, gap=.6))],
 [("A calm mind beats a strong jaw.", "", dict(speed=.93, drama=1.35, gap=.4)),
  ("What would YOU have said?", "", dict(speed=.95, drama=1.4, lift=1.02, gap=1.9))],   # the gap is the landing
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
