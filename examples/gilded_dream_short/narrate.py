# "The Dream of Cairo" (Arabian Nights, the Ruined Man Who Became Rich Again Through a Dream, nights 351-352). Narrator + the dream voice + the Wali of Cairo.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; DREAM, WALI, FPS = "am_onyx", "bm_george", 30
S = [
 [("Why would a poor man walk from Bagdad to Cairo... for a dream?", "Why would a *poor* man walk from Baghdad to *Cairo...* for a *dream?*", dict(speed=1.05, drama=1.4, gap=.4)),
  ("Your fortune is in Cairo. Go!", "“Your *fortune* is in *Cairo.* *Go!*”", dict(voice=DREAM, speed=.98, drama=1.45, lift=.93, gain=1.1, gap=.35))],
 [("There, guards jailed him as a thief.", "There, guards *jailed* him as a *thief.*", dict(speed=1.04, drama=1.4, lift=.98, gap=.45)),
  ("A dream? You fool!", "“A *dream?* You *fool!*”", dict(voice=WALI, speed=1.04, drama=1.5, lift=.95, gain=1.12, gap=.3)),
  ("Three times I dreamed of gold, under a fountain in Bagdad. I never went!", "“Three times I dreamed of *gold,* under a *fountain* in Baghdad. I *never* went!”", dict(voice=WALI, speed=1.03, drama=1.45, lift=.95, gain=1.1, gap=.7))],
 [("The man froze.", "The man *froze.*", dict(speed=.9, drama=1.35, lift=.96, gap=.4)),
  ("That was HIS fountain.", "That was *HIS* fountain.", dict(speed=.9, drama=1.45, lift=.97, gap=.6))],
 [("He ran home, dug under it... and struck gold!", "He ran *home,* dug under it... and struck *gold!*", dict(speed=1.06, drama=1.45, lift=1.02, gap=.5))],
 [("Your treasure may be at home.", "", dict(speed=.97, drama=1.3, gap=.35)),
  ("Have you looked?", "", dict(speed=.95, drama=1.4, lift=1.02, gap=.3))],
]
meta, sr = [], 24000
for i, sents in enumerate(S):
    lead = .08 if i == 0 else .2
    parts, t, marks = [np.zeros(int(lead * sr), np.float32)], lead, []
    for j, (text, cap, d) in enumerate(sents):
        d = dict(d); gap = d.pop("gap", .4); v = d.pop("voice", NARR); a, sr = speak(k, text, v, **d)
        sf.write(f"audio/s{i}_{j}.wav", a, sr); marks.append({"text": text, "cap": text if cap is None else cap, "who": "N" if v == NARR else "C", "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    parts.append(np.zeros(int((1.75 if i == len(S) - 1 else .1) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["who"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
