# "The Blue Jackal" (Panchatantra, Book 1). Narrator + the jackal's voice; every line directed (tools/voice.py).
# each line: (spoken text, caption or None for the same, direction dict). In captions, *word* marks the highlighted key word.
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; JACK, FPS = "am_puck", 24
WHO = {JACK: "J"}
S = [
 [("A jackal fell into blue dye... and became KING of the jungle.", "A *jackal* fell into *blue* dye... and became *KING* of the jungle.", dict(speed=1.02, drama=1.45, lift=1.02, gap=.3)),
  ("One howl took it all away.", "One *howl* took it all *away.*", dict(speed=.95, drama=1.4, lift=.98, gap=.4))],
 [("Chased by dogs, he fell into a dyer's vat... and climbed out BLUE.", "Chased by *dogs,* he fell into a dyer's *vat...* and climbed out *BLUE.*", dict(speed=1.08, drama=1.4, gap=.4))],
 [("The animals stared.", "The animals *stared.*", dict(speed=.96, drama=1.32, gap=.35)),
  ("The gods sent me... to be your king!", "“The *gods* sent me... to be your *king!*”", dict(voice=JACK, speed=.97, drama=1.5, lift=1.05, gain=1.1, gap=.4))],
 [("The lion bowed. The tiger served him.", "The *lion* bowed. The *tiger* served him.", dict(speed=1.0, drama=1.35, gap=.95))],
 [("Then one night... far away... jackals sang.", "Then one *night...* far away... *jackals* sang.", dict(speed=.88, drama=1.35, lift=.96, gap=.5)),
  ("He threw back his head... and HOWLED.", "He threw back his head... and *HOWLED.*", dict(speed=.95, drama=1.48, lift=1.02, gap=1.3))],
 [("The lion knew that voice. His reign was over.", "The *lion* knew that *voice.* His reign was *over.*", dict(speed=.92, drama=1.38, lift=.97, gap=.5)),
  ("You can hide your colour. Not your voice.", "", dict(speed=.93, drama=1.38, gap=.4)),
  ("Have YOU ever pretended?", "", dict(speed=.95, drama=1.4, lift=1.02, gap=1.9))],   # the gap is the landing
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
