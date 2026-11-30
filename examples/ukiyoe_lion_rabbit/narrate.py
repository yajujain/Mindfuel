# Narration for the Short, Kokoro preset voice. Writes audio/s{i}.wav, audio/s{i}_{j}.wav and meta.json (frames at 24 fps + line timings).
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); VOICE = sys.argv[1] if len(sys.argv) > 1 else "af_bella"
k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
S = [["You don't need to be strong to stop a bully.", "A two-thousand-year-old story proves why."],
 ["A cruel lion ruled the forest, killing far more than he could eat.", "So the animals made a deal.", "Each day, one of them would walk to his den."],
 ["When the rabbit's turn came, he arrived late. On purpose."],
 ["Forgive me, my king, he said.", "Another lion stopped me!", "He says this forest is his."],
 ["Furious, the lion demanded to see him.", "So the rabbit led him to a deep well.", "The lion looked down, saw a lion glaring back, roared, and leapt in!", "He never came out."],
 ["That story is from the Puncha-tuntra.", "The lesson still holds.", "You don't need to be stronger.", "You need to think."]]
meta, sr = [], 24000
for i, sents in enumerate(S):
    parts, t, marks = [np.zeros(int(.3 * sr), np.float32)], .3, []
    for j, text in enumerate(sents):
        a, sr = k.create(text, voice=VOICE, speed=1.05, lang="en-gb" if VOICE[0] == "b" else "en-us"); a = a.astype(np.float32); nz = np.where(np.abs(a) > .004)[0]; a = a[max(0, nz[0] - 1500): nz[-1] + 2400]
        sf.write(f"audio/s{i}_{j}.wav", a, sr); marks.append({"text": text, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(.3 * sr), np.float32)); t += .3
    parts.append(np.zeros(int((1.6 if i == len(S) - 1 else .3) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * 24)); audio = np.concatenate([audio, np.zeros(fr * sr // 24 - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / 24)
