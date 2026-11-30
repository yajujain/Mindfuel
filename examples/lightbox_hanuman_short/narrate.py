import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
import os
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro"))
k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
# [spoken text, caption text or None (= same)]
S = [
 [("What do you do when you cannot find the one thing you were sent for?",), ("Hanuman carried back a whole mountain.",)],
 [("This story is from the Ramayana.",), ("In the war for Lanka, Ravana's spear struck Lakshmana down.",), ("The healer Sushena said one herb could save him.",), ("It grew on a mountain, far away in the Himalayas.",)],
 [("Hanuman leapt into the sky and reached the mountain.",), ("But its slopes were covered in plants, and he could not tell which one was the herb.",), ("And there was no time to keep searching.",)],
 [("So Hanuman did not guess.",), ("He lifted the whole peak and carried it back.",)],
 [("Sushena found the herb, and Lakshmana rose again.",)],
 [("When you cannot find the one right answer,",), ("do not stop. Bring the whole mountain.", "")],
]
# names are spoken from phonemes (IPA), so the captions keep the real spelling
IPA = {"Hanuman": "hˈʌnʊmˌɑːn", "Ramayana": "ɹɑːmˈɑːjənə", "Ravana": "ɹˈɑːvənə", "Lakshmana": "lˈʌkʃmənə", "Sushena": "sʊʃˈeɪnə", "Lanka": "lˈʌŋkɑː"}
VOICE, LANG, SPEED = "af_bella", "en-us", 1.03
import re
def say(text):
    out = []
    for piece in re.split("(" + "|".join(IPA) + ")", text):
        if piece in IPA: out.append(IPA[piece])
        elif piece.startswith("'s"): out[-1] += "z"; out.append(k.tokenizer.phonemize(piece[2:], LANG))
        elif piece.strip(): out.append(k.tokenizer.phonemize(piece, LANG) if re.search("[A-Za-z]", piece) else piece.strip())
    return re.sub(r" ([,.?])", r"\1", " ".join(out))
if os.environ.get("PH"):
    for sents in S:
        for tup in sents: print(say(tup[0]))
    raise SystemExit
meta, sr, FPS = [], 24000, 24
for i, sents in enumerate(S):
    parts, t, marks = [np.zeros(int(.3 * sr), np.float32)], .3, []
    for j, tup in enumerate(sents):
        text = tup[0]; cap = tup[1] if len(tup) > 1 else text; spoken = text
        a, sr = k.create(say(text), voice=VOICE, speed=SPEED, lang=LANG, is_phonemes=True); a = a.astype(np.float32); nz = np.where(np.abs(a) > .004)[0]; a = a[max(0, nz[0] - 1500): nz[-1] + 2400]
        marks.append({"text": text, "cap": cap, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        gap = .42 if text.endswith("?") else .3; parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    parts.append(np.zeros(int((2.4 if i == len(S) - 1 else .25) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), len(marks), flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
