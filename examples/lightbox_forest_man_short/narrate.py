# "The Forest Man" (real life: Jadav Payeng, Molai forest, Assam, India). One narrator, every line directed (tools/voice.py).
# No character voices: this is a true story, and we do not put invented words in a real person's mouth.
# each line: (id, text with *key words* marked, direction). Names are spoken from phonemes (IPA); numbers from SAY. The picture finds lines by id.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; FPS = 24; LANG = "en-gb" if NARR[0] == "b" else "en-us"
IPA = {"Jadav": "dʒˈɑːdʌv", "Payeng": "pˈɑːjɛŋ", "Assam": "əsˈæm"}
SAY = {"1979": "nineteen seventy-nine"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, D(*a, **kw))
S = [
 [N("h1", "What if one man planted *trees* for forty *years*?", 1.06, 1.44, 1.02, gap=.3), N("h2", "*Tigers* move in.", .95, 1.42, .97, 1.05, gap=.35)],
 [N("a1", "In 1979, a *flood* left snakes on a bare sandbar.", 1.1, 1.38, gap=.3),
  N("a2", "No *shade*. They died in the *heat*.", .93, 1.32, .96, gap=.8)],
 [N("b1", "So *Jadav* *Payeng* began to plant.", .97, 1.42, 1.0, 1.05, gap=.4), N("b2", "*Bamboo* first. Then *trees*.", 1.06, 1.4, 1.01, gap=.3),
  N("b3", "Nearly every *day*.", 1.0, 1.4, gap=.7)],
 [N("c1", "Now a *forest* stands, bigger than Central Park.", 1.02, 1.46, 1.02, 1.06, gap=.3),
  N("c2", "*Elephants* come. Even *tigers*.", 1.03, 1.44, 1.01, gap=.4)],
 [N("m1", "It starts with *one* seed.", .97, 1.36, .98, gap=.25), N("m2", "What will *you* plant?", 1.0, 1.4, 1.01, gap=.0)],
]
def say(text):
    text = text.replace("*", "")
    for a, b in SAY.items(): text = re.sub(r"\b" + a + r"\b", b, text)
    out = []
    for piece in re.split("(" + "|".join(IPA) + ")", text):
        if piece in IPA: out.append(IPA[piece])
        elif piece.strip(): out.append(k.tokenizer.phonemize(piece, LANG) if re.search("[A-Za-z]", piece) else piece.strip())
    return re.sub(r" ([,.?!…])", r"\1", " ".join(o for o in out if o))
if os.environ.get("PH"):
    for sents in S:
        for id, text, d in sents: print(id, say(text))
    raise SystemExit
meta, sr = [], 24000
for i, sents in enumerate(S):
    lead = .0 if i == 0 else .06     # the hook is spoken at 0.0 s
    parts, t, marks = [np.zeros(int(lead * sr), np.float32)], lead, []
    for id, text, d in sents:
        a, sr = k.create(say(text), voice=NARR, speed=d["speed"], lang=LANG, is_phonemes=True)
        a = (widen_pitch(_trim(a.astype(np.float32), sr), sr, d["drama"], d["lift"]) * d["gain"]).astype(np.float32)
        marks.append({"id": id, "text": text.replace("*", ""), "cap": text, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(d["gap"] * sr), np.float32)); t += d["gap"]
    parts.append(np.zeros(int((1.6 if i == len(S) - 1 else .05) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["id"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[1].split()) for s_ in S for t in s_))
