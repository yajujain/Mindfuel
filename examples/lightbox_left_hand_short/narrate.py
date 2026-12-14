# "The Other Hand" (real life: Karoly Takacs, Hungary; Olympic gold 1948 and 1952). One narrator, every line directed (tools/voice.py).
# No character voices: this is a true story, and we do not put invented words in a real person's mouth.
# each line: (id, text with *key words* marked, direction). Names are spoken from phonemes (IPA); numbers from SAY. The picture finds lines by id.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24; LANG = "en-gb" if NARR[0] == "b" else "en-us"
IPA = {"Use": "jˈuːz", "Károly": "kˈɑːɹoj", "Takács": "tˈɑːkɑːtʃ"}
SAY = {"1938": "nineteen thirty-eight", "1948": "nineteen forty-eight"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, D(*a, **kw))
S = [
 [N("h1", "What if you *lost* the hand you needed most?", 1.04, 1.44, 1.02, gap=.3), N("h2", "He won Olympic *gold*. Twice.", .96, 1.42, .98, 1.05, gap=.35)],
 [N("a1", "1938. *Károly* *Takács* was one of Hungary's best pistol shooters.", 1.08, 1.36, gap=.3),
  N("a2", "Then a faulty *grenade* exploded in his *right* hand.", .92, 1.32, .96, gap=.9)],
 [N("b1", "In *secret*, he began again.", .95, 1.4, .99, 1.04, gap=.35), N("b2", "With his *left* hand.", .93, 1.44, 1.0, 1.06, gap=.4),
  N("b3", "Shot after *shot*. Year after *year*.", 1.06, 1.4, 1.01, gap=.7)],
 [N("c1", "London, 1948. He was *thirty-eight*.", 1.02, 1.4, 1.0, gap=.3),
  N("c2", "Left hand. Olympic *gold*.", .96, 1.48, 1.02, 1.08, gap=.4), N("c3", "Four years later... *gold* again.", 1.0, 1.44, 1.01, 1.05, gap=.45)],
 [N("m1", "Don't count what you lost. *Use* what is left.", .96, 1.36, .98, gap=.25), N("m2", "What would *you* start again?", 1.0, 1.4, 1.01, gap=.0)],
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
