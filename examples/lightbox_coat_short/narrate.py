# "The Coat That Was Invited" (Nasreddin Hodja tale, Turkey and the Middle East; ATU 1558). Narrator plus the host and Nasruddin; every line directed.
# each line: (id, text with *key words* marked, direction). Names are spoken from phonemes (IPA); numbers from SAY. The picture finds lines by id.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24; LANG = "en-gb" if NARR[0] == "b" else "en-us"
IPA = {"Nasruddin": "nˌasɹʊdˈiːn"}
SAY = {}
HOST, NAS = "am_onyx", "am_puck"; WHO = {HOST: "H", NAS: "N"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4, voice=None: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap, voice=voice)
N = lambda id, text, *a, **kw: (id, text, D(*a, **kw))
S = [
 [N("h1", "What if your *coat* got more *respect* than you?", 1.0, 1.44, 1.02, gap=.4)],
 [N("a1", "*Nasruddin* came to a feast in his old *work* clothes.", 1.07, 1.34, gap=.3),
  N("a2", "Nobody *greeted* him. Nobody gave him a *seat*.", .92, 1.34, .96, gap=.9)],
 [N("b1", "So he went home... and came back in a *fine* coat.", 1.04, 1.4, 1.01, gap=.4),
  N("b2", "Now the host *bowed*.", .98, 1.38, 1.0, gap=.3),
  N("b3", "“*Welcome*, honoured guest!”", .92, 1.45, .93, 1.1, gap=.6, voice=HOST)],
 [N("c1", "The *soup* came. He dipped his *sleeve* in it.", .95, 1.36, .98, gap=.5),
  N("c2", "“*Eat*, my coat, eat!”", 1.02, 1.5, 1.06, 1.1, gap=.4, voice=NAS),
  N("c3", "“It is *you* they invited. Not *me*.”", .98, 1.46, 1.04, 1.1, gap=.7, voice=NAS)],
 [N("m1", "Respect the *person*. Not the *coat*.", .95, 1.36, .98, gap=.3), N("m2", "Have *you* been judged by your clothes?", 1.0, 1.4, 1.01, gap=.0)],
]
def say(text, LANG):
    text = re.sub("[*“”]", "", text)
    for a, b in SAY.items(): text = re.sub(r"\b" + a + r"\b", b, text)
    out = []
    for piece in re.split("(" + "|".join(IPA) + ")", text):
        if piece in IPA: out.append(IPA[piece])
        elif piece.strip(): out.append(k.tokenizer.phonemize(piece, LANG) if re.search("[A-Za-z]", piece) else piece.strip())
    return re.sub(r" ([,.?!…])", r"\1", " ".join(o for o in out if o))
if os.environ.get("PH"):
    for sents in S:
        for id, text, d in sents: print(id, say(text, "en-gb"))
    raise SystemExit
meta, sr = [], 24000
for i, sents in enumerate(S):
    lead = .0 if i == 0 else .06     # the hook is spoken at 0.0 s
    parts, t, marks = [np.zeros(int(lead * sr), np.float32)], lead, []
    for id, text, d in sents:
        v = d["voice"] or NARR; lg = "en-gb" if v[0] == "b" else "en-us"; a, sr = k.create(say(text, lg), voice=v, speed=d["speed"], lang=lg, is_phonemes=True)
        a = (widen_pitch(_trim(a.astype(np.float32), sr), sr, d["drama"], d["lift"]) * d["gain"]).astype(np.float32)
        marks.append({"id": id, "text": text.replace("*", ""), "cap": text, "who": "N" if v == NARR else WHO[v], "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(d["gap"] * sr), np.float32)); t += d["gap"]
    parts.append(np.zeros(int((1.6 if i == len(S) - 1 else .05) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["id"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[1].split()) for s_ in S for t in s_))
