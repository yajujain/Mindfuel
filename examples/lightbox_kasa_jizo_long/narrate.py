# "Kasa Jizo" (the straw-hat Jizo, a New Year folk tale from the snow country of Japan). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; FPS = 24
VOICE = {"N": NARR, "O": "bm_daniel", "W": "bf_emma", "J": "am_onyx"}   # O the old man, W his wife, J the statues (slow, low, dignified)
IPA = {"Kasa Jizo": "kˈɑːsə dʒˈiːzoʊ", "Jizo": "dʒˈiːzoʊ"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
O = lambda id, text, speed=.96, drama=1.45, lift=.98, gain=1.1, gap=.5: (id, text, "O", D(speed, drama, lift, gain, gap))
Wf = lambda id, text, speed=.98, drama=1.45, lift=1.0, gain=1.1, gap=.5: (id, text, "W", D(speed, drama, lift, gain, gap))
J = lambda id, text, speed=.84, drama=1.3, lift=.92, gain=1.1, gap=.8: (id, text, "J", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "Why did six statues of *stone* walk through the snow on New Year's Eve?", 1.02, 1.42, 1.02, gap=.4),
  N("h2", "They were looking for one poor old *man*.", .95, 1.42, .98, gap=.45),
  N("h3", "And it all began with five hats of *straw*.", .94, 1.4, gap=.7)],
 [N("a1", "This is *Kasa Jizo*, an old folk tale from the snow country of *Japan*.", 1.05, 1.3, gap=.45),
  N("a2", "Long ago, an old man and his wife lived in a small hut in the *mountains*.", 1.0, 1.34, gap=.4),
  N("a3", "They were *poor*. And tomorrow was New Year's Day.", .95, 1.36, .98, gap=.45),
  N("a4", "There was no rice in the house. Not one rice *cake*.", .93, 1.38, .98, gap=.6),
  N("a5", "So together, they wove five hats of *straw*.", 1.02, 1.36, gap=.45),
  Wf("w1", "Sell these in town, and bring home rice cakes for the *New* *Year*.", .98, 1.45, 1.01, gap=.7)],
 [N("b1", "The old man walked to town through the falling *snow*.", 1.0, 1.34, gap=.4),
  N("b1b", "Five hats on his back. If he sold them all, there would be a *feast* tomorrow.", 1.03, 1.38, 1.01, gap=.5),
  N("b2", "All day, he called *out*.", 1.02, 1.36, gap=.35),
  O("o1", "Hats! Straw hats for *sale*!", 1.04, 1.5, 1.03, 1.12, gap=.5),
  N("b3", "People hurried past. Nobody *stopped*.", 1.06, 1.38, gap=.5),
  N("b4", "By evening, he had not sold a *single* one.", .9, 1.38, .97, gap=.9)],
 [N("c1", "He turned for home. The wind rose. The snow fell *harder*.", 1.04, 1.4, gap=.45),
  N("c2", "And at the side of the road, he *saw* them.", .93, 1.4, .98, gap=.5),
  N("c3", "Six statues of *Jizo*, the gentle guardian of travellers and children.", .97, 1.36, gap=.45),
  N("c4", "They stood in a row, with snow piled high on their *heads*.", .97, 1.36, gap=.6),
  O("o2", "Oh... you must be so *cold*.", .9, 1.45, .97, gap=.6),
  N("c5", "He brushed the snow from every stone *head*.", 1.0, 1.36, gap=.4),
  N("c6", "Then he took his hats, and tied one on the *first* statue.", 1.0, 1.36, gap=.4),
  N("c7", "The second. The third. The fourth. The *fifth*.", 1.04, 1.4, 1.01, gap=.7),
  N("c8", "But there were *six* statues... and only five hats.", .9, 1.42, .98, gap=1.0),
  N("c9", "The old man stood very *still*.", .88, 1.36, .96, gap=1.1),
  N("c10", "Then he untied the cloth from his *own* head, and wrapped it around the last one.", .95, 1.42, 1.0, gap=.6),
  O("o3", "It is old. But it will keep you *warm*.", .9, 1.45, .98, gap=1.0)],
 [N("d1", "He came home with no hats, no rice cakes, and snow in his *hair*.", .98, 1.36, gap=.45),
  N("d2", "He told his wife everything. And he waited for her to be *angry*.", .95, 1.38, .98, gap=.8),
  Wf("w2", "You did a *good* thing. Tonight, the statues are *warm*.", .9, 1.45, 1.0, gap=.8),
  N("d3", "They drank hot water, ate a few pickles, and went to *sleep*.", .96, 1.34, .98, gap=1.0)],
 [N("e1", "Deep in the night, a sound *woke* them.", .92, 1.4, .97, gap=.5),
  N("e2", "*Singing*. Slow, heavy voices, coming closer through the snow.", .9, 1.42, .97, gap=.7),
  J("j1", "Where is the house of the old man... who gave us his *hats*?", .84, 1.3, .92, gap=.9),
  N("e3", "Then... a great *THUD* at the door.", .92, 1.48, .98, 1.06, gap=.8),
  N("e4", "The old man slid it *open*.", .95, 1.4, gap=.6),
  N("e5", "There on the snow lay sacks of *rice*. Rice cakes. Vegetables. Everything for a New Year *feast*!", 1.0, 1.48, 1.02, 1.05, gap=.7),
  N("e6", "And far down the road, six stone figures were walking *away*...", .92, 1.4, .98, gap=.4),
  N("e7", "five in straw hats, and one in an old *cloth*.", .9, 1.42, .99, gap=1.1)],
 [N("m1", "The old man had almost nothing. He gave it *anyway*.", .94, 1.38, gap=.45),
  N("m2", "And he asked for nothing *back*.", .9, 1.4, .98, gap=.8),
  N("m3", "Kindness given freely...", .92, 1.36, gap=.3), N("m4", "always finds its way *home*.", .9, 1.42, 1.0, gap=.8),
  N("m5", "Who will *you* be kind to this year?", .95, 1.42, 1.01, gap=.3)],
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
