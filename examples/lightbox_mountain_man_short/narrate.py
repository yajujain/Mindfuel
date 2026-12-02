# "The Man Who Cut a Mountain" (real life: Dashrath Manjhi, Gehlaur, Bihar). One narrator, every line directed (tools/voice.py).
# No character voices: this is a true story, and we do not put invented words in a real person's mouth.
# each line: (text as captioned, caption override or None, direction dict). Names are spoken from phonemes (IPA); numbers from SAY.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24; LANG = "en-gb" if NARR[0] == "b" else "en-us"
IPA = {"Dashrath": "dˈʌʃɹʌθ", "Manjhi": "mˈɑːndʒi", "Gehlaur": "ɡɛlˈɔːɹ", "Falguni": "fˈɑːlɡʊni", "Bihar": "bɪhˈɑːɹ"}
SAY = {"1959": "nineteen fifty-nine", "1982": "nineteen eighty-two", "360": "three hundred and sixty", "55": "fifty-five", "15": "fifteen", "22": "twenty-two"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
S = [
 [("What would you do if a mountain stood between your family and a doctor?", None, D(1.03, 1.42, 1.01, gap=.5)), ("This man picked up a hammer.", None, D(.93, 1.4, .98, gap=.65))],
 [("His name was Dashrath Manjhi, from Bihar, India.", None, D(1.08, 1.3, gap=.38)),
  ("A ridge of rock cut his village, Gehlaur, off from the nearest town.", None, D(1.08, 1.36, gap=.42)),
  ("In 1959, his wife Falguni was badly hurt on that ridge.", None, D(1.05, 1.36, .98, gap=.45)),
  ("The doctor was a long way off.", None, D(.95, 1.3, .97, gap=.5)), ("She died.", None, D(.86, 1.3, .95, gap=.8))],
 [("So he picked up a hammer and a chisel...", None, D(1.0, 1.4, gap=.3)), ("and began to cut the mountain. Alone.", None, D(.94, 1.45, gap=.6)),
  ("People called him mad.", None, D(1.08, 1.42, 1.02, gap=.45)), ("He kept cutting.", None, D(.9, 1.4, .97, gap=.6))],
 [("One year.", None, D(1.0, 1.35, gap=.35)), ("Five years.", None, D(.98, 1.38, gap=.35)), ("Ten.", None, D(.94, 1.4, .99, gap=.5)),
  ("For 22 years, he broke that rock by hand.", None, D(.93, 1.4, .97, gap=.95))],
 [("In 1982... the mountain opened.", None, D(.9, 1.48, 1.0, 1.06, gap=.7)), ("A road, 360 feet long.", None, D(1.0, 1.45, 1.02, gap=.4)),
  ("A journey of 55 kilometres became 15.", None, D(1.05, 1.42, gap=.65))],
 [("No mountain is too big...", "", D(.92, 1.36, gap=.45)), ("for the one who does not stop.", "", D(.88, 1.4, .98, gap=.3))],
]
def say(text):
    for a, b in SAY.items(): text = re.sub(r"\b" + a + r"\b", b, text)
    out = []
    for piece in re.split("(" + "|".join(IPA) + ")", text):
        if piece in IPA: out.append(IPA[piece])
        elif piece.startswith("'s"): out[-1] += "z"; out.append(k.tokenizer.phonemize(piece[2:], LANG))
        elif piece.strip(): out.append(k.tokenizer.phonemize(piece, LANG) if re.search("[A-Za-z]", piece) else piece.strip())
    return re.sub(r" ([,.?!…])", r"\1", " ".join(out))
if os.environ.get("PH"):
    for sents in S:
        for tup in sents: print(say(tup[0]))
    raise SystemExit
meta, sr = [], 24000
for i, sents in enumerate(S):
    parts, t, marks = [np.zeros(int(.2 * sr), np.float32)], .2, []
    for j, (text, cap, d) in enumerate(sents):
        d = dict(d); gap = d.pop("gap")
        a, sr = k.create(say(text), voice=NARR, speed=d["speed"], lang=LANG, is_phonemes=True)
        a = (widen_pitch(_trim(a.astype(np.float32), sr), sr, d["drama"], d["lift"]) * d["gain"]).astype(np.float32)
        marks.append({"text": text, "cap": text if cap is None else cap, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    parts.append(np.zeros(int((1.15 if i == len(S) - 1 else .1) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(say and t[0].split()) for s_ in S for t in s_))
