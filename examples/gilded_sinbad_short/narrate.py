# "Sinbad and the Island That Woke Up" (Arabian Nights, Sinbad's first voyage). Narrator + the ship's captain.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; CAPT, FPS = "am_michael", 30
S = [
 [("Sinbad the Sailor lit a fire on an island.", "*Sinbad* the Sailor lit a *fire* on an island.", dict(speed=1.04, drama=1.35, gap=.4)),
  ("Then the island... woke up.", "Then the island... *woke* *up.*", dict(speed=.9, drama=1.45, lift=.97, gap=.75))],
 [("It was no island.", "It was *no* island.", dict(speed=.92, drama=1.35, lift=.97, gap=.4)),
  ("It was a giant whale, asleep so long that trees grew on its back!", "It was a giant *whale,* asleep so long that *trees* grew on its back!", dict(speed=1.03, drama=1.45, lift=1.02, gap=.5))],
 [("Run! Back to the ship!", "“*Run!* Back to the *ship!*”", dict(voice=CAPT, speed=1.08, drama=1.5, lift=1.05, gain=1.15, gap=.45)),
  ("Too late.", "Too *late.*", dict(speed=.9, drama=1.35, lift=.96, gap=.4)),
  ("The whale felt the fire... and dived.", "The whale felt the *fire...* and *dived.*", dict(speed=1.0, drama=1.45, gap=.9))],
 [("The sea swallowed everything.", "The sea swallowed *everything.*", dict(speed=.88, drama=1.35, lift=.96, gap=.7)),
  ("But Sinbad clung to a floating tub... and lived.", "But Sinbad clung to a floating *tub...* and *lived.*", dict(speed=.98, drama=1.4, lift=1.02, gap=.7))],
 [("Look closely at the ground you build on.", "", dict(speed=.93, drama=1.3, gap=.45)),
  ("What looked safe to you... but was not?", "", dict(speed=.92, drama=1.4, lift=1.02, gap=.3))],
]
meta, sr = [], 24000
for i, sents in enumerate(S):
    lead = .08 if i == 0 else .2
    parts, t, marks = [np.zeros(int(lead * sr), np.float32)], lead, []
    for j, (text, cap, d) in enumerate(sents):
        d = dict(d); gap = d.pop("gap", .4); v = d.pop("voice", NARR); a, sr = speak(k, text, v, **d)
        sf.write(f"audio/s{i}_{j}.wav", a, sr); marks.append({"text": text, "cap": text if cap is None else cap, "who": "N" if v == NARR else "C", "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    parts.append(np.zeros(int((2.0 if i == len(S) - 1 else .1) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["who"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
