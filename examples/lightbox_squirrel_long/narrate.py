# "Why Did Rama Give a Squirrel 3 Stripes?" (the squirrel and the bridge to Lanka; Telugu Ranganatha Ramayanamu, 13th century, and later tellings; not in Valmiki). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24
VOICE = {"N": NARR, "Q": "bf_lily", "V": "am_michael", "R": "bm_george"}   # Q the squirrel, V a vanara, R Rama (rare, slow, dignified)
IPA = {"Ramayana": "ɹɑːmˈɑːjənə", "Ranganatha": "ɹˌʌŋɡənˈɑːtə", "Telugu": "tˈɛlʊɡuː", "Sita": "sˈiːtɑː", "Rama": "ɹˈɑːmə", "Lanka": "lˈʌŋkɑː", "vanaras": "vˈɑːnəɹəz", "vanara": "vˈɑːnəɹə"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
Q = lambda id, text, speed=1.04, drama=1.44, lift=1.06, gain=1.1, gap=.6: (id, text, "Q", D(speed, drama, lift, gain, gap))
V = lambda id, text, speed=1.0, drama=1.46, lift=.99, gain=1.1, gap=.5: (id, text, "V", D(speed, drama, lift, gain, gap))
R = lambda id, text, speed=.86, drama=1.3, lift=.94, gain=1.08, gap=.8: (id, text, "R", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "Look at the back of an Indian *squirrel*.", 1.0, 1.4, 1.01, gap=.35),
  N("h2", "Three white *stripes*... like the marks of three *fingers*.", .95, 1.42, 1.0, gap=.45),
  N("h3", "Whose fingers were they?", .96, 1.44, 1.02, gap=.35),
  N("h4", "And why did a whole army *laugh* at her first?", .97, 1.42, .99, gap=.7)],
 [N("a1", "This is the story of the *squirrel* and the bridge to Lanka.", 1.04, 1.3, gap=.35),
  N("a1b", "It is told in the Telugu Ranganatha Ramayana, and loved all over *India*.", 1.04, 1.3, gap=.5),
  N("a2", "Sita was a prisoner in *Lanka*. Far across the sea.", .96, 1.36, .98, gap=.45),
  N("a3", "To reach her, Rama's army had to build a *bridge*.", 1.0, 1.36, gap=.3), N("a3b", "Across the *ocean*.", .9, 1.4, .98, gap=.6),
  N("a4", "The vanaras tore up boulders. Whole *hilltops*!", 1.08, 1.44, 1.02, gap=.3),
  N("a5", "They hurled them into the waves. *Crash*!", 1.08, 1.46, 1.03, gap=.45),
  N("a6", "Rock by rock, the bridge crept out to *sea*.", .98, 1.36, gap=.7),
  N("a6b", "A whole army of vanaras. The shore *shook* with their work.", 1.02, 1.4, gap=.7),
  N("a7", "And from a palm tree... a little squirrel *watched*.", .92, 1.4, 1.0, gap=.5),
  Q("a8", "Sita is all alone over there. I must *help*!", 1.02, 1.46, 1.06, gap=.6),
  N("a9", "But what can a squirrel *carry*?", .96, 1.42, 1.02, gap=.4),
  N("a10", "Not a boulder. Not even a *stone*.", .92, 1.38, .98, gap=.7),
  N("a10b", "She was smaller than a vanara's *foot*.", .94, 1.4, gap=.7),
  N("a11", "So she ran down to the *water*.", 1.06, 1.4, 1.01, gap=.3),
  N("a12", "She dipped herself in the sea. She rolled in the *sand*.", 1.06, 1.42, 1.01, gap=.3),
  N("a13", "Then she ran onto the bridge... and shook the sand out, between the *rocks*.", 1.02, 1.42, 1.0, gap=.6),
  N("a14", "Back to the *shore*.", 1.1, 1.42, 1.01, gap=.25), N("a14b", "*Dip*.", 1.08, 1.44, 1.02, gap=.22), N("a14c", "*Roll*.", 1.08, 1.44, 1.02, gap=.22), N("a14d", "*Run*.", 1.08, 1.44, 1.03, gap=.22), N("a14e", "*Shake*!", 1.06, 1.46, 1.03, gap=.5),
  N("a15", "Again. And *again*. All day long.", .98, 1.4, gap=.5),
  N("a15b", "A few grains of sand, every time. That was *all*.", .93, 1.38, .98, gap=.9)],
 [N("b1", "She ran right between the feet of the *vanaras*.", 1.06, 1.4, 1.01, gap=.5),
  V("b2", "Out of the way, little one! You will be *crushed*!", 1.04, 1.48, 1.0, gap=.45),
  V("b3", "We carry *mountains*. And you carry... *dust*!", .98, 1.48, .98, gap=.5),
  N("b4", "The vanaras roared with *laughter*.", 1.02, 1.42, gap=.8),
  Q("b5", "I cannot lift mountains. But I bring what I *can*.", .96, 1.44, 1.05, gap=.6),
  N("b6", "And she kept on *running*.", 1.04, 1.4, gap=.7),
  N("b6b", "Sand in her fur. Salt in her eyes. Still she *ran*.", 1.0, 1.42, gap=.7),
  N("b7", "Then one vanara, in a hurry, picked her up by the tail... and *tossed* her aside.", 1.0, 1.42, .99, gap=.5),
  N("b8", "The little squirrel flew through the *air*!", 1.06, 1.46, 1.03, gap=.3),
  Q("b9", "*Rama*!", .98, 1.48, 1.08, 1.12, gap=.9),
  N("b10", "And she landed... in an open *hand*.", .88, 1.42, .98, gap=1.1)],
 [N("c1", "It was the hand of *Rama*.", .86, 1.4, .97, gap=1.0),
  N("c2", "The work *stopped*. No one was laughing now.", .92, 1.38, .97, gap=.8),
  R("c3", "Do not look down on the *small*.", .84, 1.3, .94, gap=.8),
  R("c4", "Look between your great rocks. What *holds* them together?", .86, 1.3, .94, gap=.9),
  N("c5", "The vanaras looked.", .94, 1.38, gap=.4), N("c5b", "Between every boulder... *sand*.", .88, 1.42, .99, gap=.5),
  N("c6", "The squirrel's sand. Packed into every *gap*.", .92, 1.4, gap=.8),
  N("c6b", "Without it, the great rocks would have *rolled* apart.", .94, 1.38, gap=.8),
  R("c7", "You brought mountains. She brought all she *had*.", .85, 1.3, .94, gap=.7),
  R("c8", "Her gift is as great as *yours*.", .83, 1.3, .94, gap=1.0),
  N("c9", "One by one, the vanaras bowed their *heads*.", .92, 1.36, .97, gap=.8),
  N("c10", "Then Rama stroked her tiny back... with three *fingers*.", .88, 1.4, .98, gap=.6),
  N("c11", "And where his fingers passed... three white *stripes* appeared.", .88, 1.44, 1.0, gap=1.0),
  N("c11b", "The mark of his *thanks*... for all the world to see.", .9, 1.4, .99, gap=1.0),
  N("c12", "She ran back to her work. And this time... nobody *laughed*.", 1.0, 1.4, gap=.6),
  N("c13", "Rock by rock, and grain by grain, the bridge reached *Lanka*.", .96, 1.42, 1.01, gap=.7),
  N("c14", "And to this day, the Indian palm squirrel wears those three *stripes*.", .92, 1.4, gap=1.0)],
 [N("m1", "The squirrel could not carry a *mountain*.", .94, 1.38, gap=.35), N("m1b", "But she did not *wait* until she could.", .93, 1.4, .99, gap=.5),
  N("m2", "She gave what she had. And it was *enough*.", .92, 1.4, .98, gap=.8),
  N("m3", "No help is too *small*.", .92, 1.36, gap=.4), N("m4", "Give what you *can*. It counts.", .9, 1.42, 1.0, gap=.8),
  N("m5", "What small thing can you do *today*?", .94, 1.42, 1.01, gap=.3)],
]
def say(text, lang):
    text = text.replace("*", ""); out = []
    for piece in re.split("(" + "|".join(IPA) + ")", text):
        if piece in IPA: out.append(IPA[piece])
        elif piece.startswith("'s"): out[-1] += "z"; rest = piece[2:]; out.append(k.tokenizer.phonemize(rest, lang) if re.search("[A-Za-z]", rest) else rest.strip())
        elif piece.strip(): out.append(k.tokenizer.phonemize(piece, lang) if re.search("[A-Za-z]", piece) else piece.strip())
    return re.sub(r" ([,.?!…])", r"\1", " ".join(o for o in out if o))
if os.environ.get("PH"):
    for sents in S:
        for id, text, who, d in sents: print(id, who, say(text, "en-gb" if VOICE[who][0] == "b" else "en-us"))
    raise SystemExit
meta, sr = [], 24000
for i, sents in enumerate(S):
    parts, t, marks = [np.zeros(int(.12 * sr), np.float32)], .12, []
    for id, text, who, d in sents:
        v = VOICE[who]; lang = "en-gb" if v[0] == "b" else "en-us"
        a, sr = k.create(say(text, lang), voice=v, speed=d["speed"], lang=lang, is_phonemes=True)
        a = (widen_pitch(_trim(a.astype(np.float32), sr), sr, d["drama"], d["lift"]) * d["gain"]).astype(np.float32)
        marks.append({"id": id, "text": text.replace("*", ""), "cap": text if who == "N" else "“" + text + "”", "who": who, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(d["gap"] * sr), np.float32)); t += d["gap"]
    parts.append(np.zeros(int((2.3 if i == len(S) - 1 else .1) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["id"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[1].split()) for s_ in S for t in s_))
