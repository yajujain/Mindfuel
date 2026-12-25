# "Ali Cogia and the Jar of Olives" (Arabian Nights, Galland; told by Andrew Lang as The Story of Ali Cogia, Merchant of Bagdad). Narrator + the false friend + the boy.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; THIEF, BOY, FPS = "am_fenrir", "am_puck", 30
S = [
 [("How did a child catch a thief... with one olive?", "How did a *child* catch a *thief...* with one *olive?*", dict(speed=1.05, drama=1.4, lift=1.02, gap=.3))],
 [("Ah-lee Koh-jah hid a thousand gold coins in a jar of olives, and left it with a friend.", "Ali Cogia hid a *thousand* gold coins in a jar of *olives,* and left it with a *friend.*", dict(speed=1.1, drama=1.35, gap=.3))],
 [("Seven years later, he came home.", "*Seven* years later, he came *home.*", dict(speed=1.04, drama=1.35, gap=.35)),
  ("The gold was GONE!", "The gold was *GONE!*", dict(speed=.95, drama=1.5, lift=.98, gap=.4))],
 [("I never touched your jar!", "“I *never* touched your *jar!*”", dict(voice=THIEF, speed=1.04, drama=1.5, lift=.95, gain=1.1, gap=.9))],
 [("Then a boy looked in the jar.", "Then a *boy* looked in the *jar.*", dict(speed=.97, drama=1.35, gap=.4)),
  ("Seven years old? These olives are FRESH!", "“*Seven* years old? These olives are *FRESH!*”", dict(voice=BOY, speed=1.03, drama=1.5, lift=1.06, gain=1.1, gap=.55))],
 [("Someone had refilled the jar.", "Someone had *refilled* the jar.", dict(speed=.95, drama=1.4, lift=.98, gap=.35)),
  ("The thief confessed!", "The thief *confessed!*", dict(speed=1.0, drama=1.45, lift=1.02, gap=.45))],
 [("Every lie leaves a trace.", "", dict(speed=1.04, drama=1.3, gap=.18)),
  ("What gave him away?", "", dict(speed=1.03, drama=1.4, lift=1.02, gap=.3))],
]
meta, sr = [], 24000
for i, sents in enumerate(S):
    lead = .08 if i == 0 else .2
    parts, t, marks = [np.zeros(int(lead * sr), np.float32)], lead, []
    for j, (text, cap, d) in enumerate(sents):
        d = dict(d); gap = d.pop("gap", .4); v = d.pop("voice", NARR); a, sr = speak(k, text, v, **d)
        sf.write(f"audio/s{i}_{j}.wav", a, sr); marks.append({"text": text, "cap": text if cap is None else cap, "who": "N" if v == NARR else "C", "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    parts.append(np.zeros(int((1.5 if i == len(S) - 1 else .1) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["who"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
