# "Krishna and Sudama" (Bhagavata Purana). Narrator + Krishna's voice; every line directed (see tools/voice.py).
# each line: (spoken text, caption or None for the same, direction dict). In captions, *word* marks the highlighted key word.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; KRISHNA, FPS = "am_michael", 30
S = [
 [("A poor man walked into a king's palace with one handful of rice.", "A *poor* man walked into a king's *palace* with one handful of *rice.*", dict(speed=1.02, drama=1.4, gap=.3)),
  ("He walked out richer than he could dream.", "He walked out *richer* than he could dream.", dict(speed=.96, drama=1.4, lift=.98, gap=.45))],
 [("Soodaama and Krishna were childhood friends.", "*Sudama* and *Krishna* were childhood *friends.*", dict(speed=1.04, drama=1.3, gap=.25)),
  ("Now Krishna was a king.", "Now Krishna was a *king.*", dict(speed=.98, drama=1.35, gap=.4))],
 [("Ashamed of his tiny gift, he hid it.", "*Ashamed* of his tiny gift, he *hid* it.", dict(speed=1.0, drama=1.35, lift=.98, gap=.5)),
  ("What have you brought me, my friend?", "“What have you *brought* me, my *friend?*”", dict(voice=KRISHNA, speed=.96, drama=1.45, lift=1.02, gap=.45)),
  ("Krishna ate the rice like a feast.", "Krishna ate the rice like a *feast.*", dict(speed=1.0, drama=1.45, lift=1.03, gap=.5))],
 [("Soodaama asked for nothing, and walked home.", "Sudama asked for *nothing,* and walked home.", dict(speed=1.0, drama=1.3, gap=.6)),
  ("Where his hut had stood...", "Where his *hut* had stood...", dict(speed=.9, drama=1.35, lift=.97, gap=.55)),
  ("a palace.", "a *palace.*", dict(speed=.88, drama=1.5, lift=1.04, gain=1.08, gap=.6))],
 [("Love is the gift. Not the price.", "", dict(speed=.94, drama=1.35, gap=.45)),
  ("Who would you bring your last handful to?", "", dict(speed=.96, drama=1.4, lift=1.02, gap=1.9))],   # the gap is the landing: the picture and the last chord settle before the end
]
meta, sr = [], 24000
for i, sents in enumerate(S):
    lead = .0 if i == 0 else .12; parts, t, marks = [np.zeros(int(lead * sr), np.float32)], lead, []
    for j, (text, cap, d) in enumerate(sents):
        d = dict(d); gap = d.pop("gap", .4); v = d.pop("voice", NARR); a, sr = speak(k, text, v, **d)
        nz = np.flatnonzero(np.abs(a) > .012); a = a[max(0, nz[0] - int(.02 * sr)): nz[-1] + int(.06 * sr)] if len(nz) else a
        sf.write(f"audio/s{i}_{j}.wav", a, sr); marks.append({"text": text, "cap": text if cap is None else cap, "who": "N" if v == NARR else "K", "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    audio = np.concatenate(parts); fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["who"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
