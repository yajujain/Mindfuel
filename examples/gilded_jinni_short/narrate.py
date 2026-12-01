# "The Fisherman and the Jinni" (Arabian Nights). Narrator + two character voices, every line directed (see tools/voice.py).
# each line: (spoken text, caption or None for the same, direction dict)
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; JINNI, FISHER, FPS = "am_onyx", "am_michael", 30
N = dict(drama=1.35); 
S = [
 [("A poor fisherman pulled a jar from the sea.", None, dict(speed=1.0, drama=1.35, gap=.45)), ("Inside it... was something that wanted him dead.", None, dict(speed=.9, drama=1.4, lift=.96, gap=.7))],
 [("He broke the seal.", None, dict(speed=.9, drama=1.3, lift=.97, gap=.9)), ("Smoke poured out. Higher... and higher...", None, dict(speed=1.04, drama=1.45, lift=1.03, gap=.35)), ("until it became a jinni, tall as a mountain!", None, dict(speed=.95, drama=1.5, lift=1.04, gain=1.08, gap=.8))],
 [("Fisherman! Choose how you will die!", "“Fisherman! Choose how you will die!”", dict(voice=JINNI, speed=.9, drama=1.5, lift=.92, gain=1.18, gap=.8)), ("He had sworn to kill whoever set him free.", None, dict(speed=.93, drama=1.35, lift=.96, gap=.6))],
 [("The fisherman was terrified. But he was thinking.", None, dict(speed=1.05, drama=1.35, gap=.5)), ("You? In that little jar? Impossible!", "“You? In that little jar? Impossible!”", dict(voice=FISHER, speed=1.0, drama=1.5, lift=1.05, gap=.3)), ("I do not believe it.", "“I do not believe it.”", dict(voice=FISHER, speed=.92, drama=1.35, gap=.7))],
 [("You doubt me? WATCH!", "“You doubt me? WATCH!”", dict(voice=JINNI, speed=.92, drama=1.5, lift=.92, gain=1.2, gap=.5)), ("The jinni turned to smoke, and poured himself back inside.", None, dict(speed=1.08, drama=1.35, gap=.8)), ("And the fisherman... slammed the seal shut.", None, dict(speed=.88, drama=1.4, lift=.97, gap=.8))],
 [("This tale is from the Arabian Nights.", None, dict(speed=1.0, drama=1.3, gap=.6)), ("When you cannot be stronger...", "", dict(speed=.92, drama=1.35, gap=.5)), ("be quicker.", "", dict(speed=.85, drama=1.35, lift=.97, gap=.3))],
]
meta, sr = [], 24000
for i, sents in enumerate(S):
    parts, t, marks = [np.zeros(int(.35 * sr), np.float32)], .35, []
    for j, (text, cap, d) in enumerate(sents):
        d = dict(d); gap = d.pop("gap", .4); v = d.pop("voice", NARR); a, sr = speak(k, text, v, **d)
        sf.write(f"audio/s{i}_{j}.wav", a, sr); marks.append({"text": text, "cap": text if cap is None else cap, "who": "N" if v == NARR else ("J" if v == JINNI else "F"), "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    parts.append(np.zeros(int((2.2 if i == len(S) - 1 else .15) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["who"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
