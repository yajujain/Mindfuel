# "The Tortoise and the Geese" (Panchatantra, Book 1). Narrator + goose, child and tortoise voices; every line directed (tools/voice.py).
# each line: (spoken text, caption or None for the same, direction dict). In captions, *word* marks the highlighted key word.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; GOOSE, CHILD, TORT, FPS = "af_sarah", "bf_lily", "am_puck", 24
WHO = {GOOSE: "G", CHILD: "C", TORT: "T"}
S = [
 [("You can lose everything with one word.", "You can lose *everything* with *one word.*", dict(speed=1.0, drama=1.4, gap=.3)),
  ("This tortoise did. In mid-air.", "This *tortoise* did. In *mid-air.*", dict(speed=.96, drama=1.4, lift=.98, gap=.45))],
 [("His lake was drying up.", "His *lake* was drying up.", dict(speed=1.04, drama=1.32, lift=.97, gap=.3)),
  ("So two geese, his friends, brought a stick.", "So two *geese,* his friends, brought a *stick.*", dict(speed=1.06, drama=1.35, gap=.35)),
  ("Bite the middle. And whatever happens, do NOT speak!", "“*Bite* the middle. And whatever happens, do *NOT* speak!”", dict(voice=GOOSE, speed=.97, drama=1.45, gain=1.1, gap=.5))],
 [("Up they flew, over a town.", "Up they *flew,* over a *town.*", dict(speed=1.08, drama=1.4, lift=1.02, gap=.3)),
  ("Look! A flying tortoise!", "“*Look!* A flying *tortoise!*”", dict(voice=CHILD, speed=1.06, drama=1.5, lift=1.06, gain=1.1, gap=.4)),
  ("The tortoise could not stay quiet.", "The tortoise could not stay *quiet.*", dict(speed=.93, drama=1.35, lift=.97, gap=.95)),
  ("What are they...", "“*What* are they...”", dict(voice=TORT, speed=1.04, drama=1.45, lift=1.05, gain=1.1, gap=.9)),
  ("He fell.", "He *fell.*", dict(speed=.88, drama=1.3, lift=.95, gap=1.0))],
 [("Think before you speak.", "", dict(speed=.93, drama=1.35, gap=.4)),
  ("When is silence your best answer?", "", dict(speed=.95, drama=1.4, lift=1.02, gap=1.9))],   # the gap is the landing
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
