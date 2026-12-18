# "Sinbad and the Roc" (Arabian Nights, Sinbad's second voyage). Narrator + Sinbad.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; SIN, FPS = "bm_daniel", 30
S = [
 [("Why did Sinbad tie himself to a bird that could lift an elephant?", "Why did *Sinbad* tie himself to a *bird* that could lift an *elephant?*", dict(speed=1.03, drama=1.4, lift=1.02, gap=.55))],
 [("His ship had sailed without him.", "His *ship* had sailed *without* him.", dict(speed=.95, drama=1.35, lift=.97, gap=.4)),
  ("He was alone... beside a huge white dome.", "He was *alone...* beside a huge white *dome.*", dict(speed=.93, drama=1.35, gap=.45)),
  ("No door?... It is an EGG!", "“No *door?...* It is an *EGG!*”", dict(voice=SIN, speed=1.02, drama=1.5, lift=1.02, gain=1.12, gap=.95))],
 [("Then the sky went dark.", "Then the sky went *dark.*", dict(speed=.88, drama=1.4, lift=.95, gap=.5)),
  ("The roc had come home.", "The *roc* had come *home.*", dict(speed=.9, drama=1.45, lift=.96, gap=.95))],
 [("Sinbad unwound his turban... and tied himself to its leg.", "Sinbad unwound his *turban...* and *tied* himself to its *leg.*", dict(speed=1.06, drama=1.4, lift=1.02, gap=.45)),
  ("At dawn it flew... and set him down in a valley of diamonds!", "At *dawn* it *flew...* and set him down in a valley of *diamonds!*", dict(speed=1.0, drama=1.45, lift=1.03, gap=.6))],
 [("Your fear may be your way out.", "", dict(speed=.93, drama=1.3, gap=.4)),
  ("What fear carried YOU forward?", "", dict(speed=.94, drama=1.4, lift=1.02, gap=.3))],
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
