# "Stone Soup" (European folk tale, first printed in France in 1720). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24
VOICE = {"N": NARR, "T": "bm_daniel", "O": "bf_emma", "G": "bf_lily"}
IPA = {"ZZZZ": "z"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
T = lambda id, text, speed=.98, drama=1.46, lift=1.0, gain=1.1, gap=.5: (id, text, "T", D(speed, drama, lift, gain, gap))
O = lambda id, text, speed=1.02, drama=1.48, lift=1.0, gain=1.1, gap=.6: (id, text, "O", D(speed, drama, lift, gain, gap))
G = lambda id, text, speed=1.04, drama=1.48, lift=1.06, gain=1.1, gap=.5: (id, text, "G", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "Could you feed a whole *village*... with one *stone*?", 1.02, 1.42, 1.02, gap=.4), N("h2", "A hungry stranger *did*.", .95, 1.42, gap=.35),
  N("h3", "And the stone was the *least* important thing in the pot.", .95, 1.4, .98, gap=.7)],
 [N("a1", "This is *Stone* *Soup*, an old folk tale from Europe.", 1.05, 1.3, gap=.3), N("a2", "It was first printed in *France*, three hundred years ago.", 1.05, 1.3, gap=.45),
  N("a3", "One hard winter, a *traveller* walked into a village.", 1.0, 1.34, gap=.35), N("a4", "He was cold. He was tired. And he was very, very *hungry*.", .94, 1.38, .98, gap=.5), N("a4b", "Smoke rose from every chimney. Surely someone would share a *crust*.", 1.02, 1.34, gap=.45),
  N("a5", "He knocked on the first *door*.", 1.04, 1.34, gap=.4), T("t1", "A little *bread*, please?", .96, 1.42, 1.02, gap=.5),
  O("o1", "We have *nothing*! Go away!", 1.06, 1.5, 1.02, 1.12, gap=.5),
  N("a6", "The second door. The third. The fourth.", 1.08, 1.36, gap=.4), N("a7", "Every door... *shut*.", .88, 1.38, .96, gap=.7), N("a7b", "Behind the shutters, eyes *watched* him. No one came out.", .96, 1.36, .98, gap=.6),
  N("a8", "The harvest had been poor, you see.", 1.0, 1.3, gap=.3), N("a9", "And every family was *hiding* the little it had.", .95, 1.36, .98, gap=1.0)],
 [N("b1", "So the traveller did something *strange*.", .9, 1.42, gap=1.0), N("b2", "In the middle of the square, he lit a *fire*.", 1.0, 1.36, gap=.4),
  N("b3", "He filled his old iron pot with *water*.", 1.0, 1.34, gap=.45), N("b4", "And from his bag, he took out... a *stone*.", .9, 1.42, gap=.6),
  N("b5", "Smooth. Grey. *Ordinary*.", .88, 1.36, .98, gap=.6), N("b6", "He dropped it in. *Plop*.", .98, 1.4, gap=.6),
  N("b7", "And then, very slowly, he began to *stir*.", .9, 1.38, .98, gap=.5),
  N("b8", "Round and round... as if he had all the *time* in the world.", .92, 1.36, gap=.9)],
 [N("c1", "A shutter opened. Then *another*.", 1.0, 1.38, 1.01, gap=.45), N("c2", "A little *girl* crept closer.", 1.02, 1.36, gap=.4),
  G("g1", "What are you *making*?"), T("t2", "*Stone* soup! The finest soup in the world.", 1.02, 1.5, 1.03, 1.12, gap=.5), G("g2", "Soup... from a *stone*?", .98, 1.5, 1.07, gap=.5),
  N("c3", "He took a sip, and *sighed*.", .94, 1.36, gap=.5), T("t3", "Delicious...", .88, 1.42, .99, gap=.45),
  T("t4", "Of course, with one *carrot*, it would be fit for a king.", .98, 1.46, gap=.6),
  N("c4", "The girl ran home... and came back with a *carrot*.", 1.08, 1.42, 1.01, gap=.4), N("c5", "In it *went*.", .96, 1.36, gap=.5),
  N("c6", "The traveller stirred, tasted, and *nodded*.", 1.0, 1.36, gap=.4), T("t4b", "Better. *Much* better.", .94, 1.44, 1.0, gap=.8)],
 [N("d1", "Now the neighbours were *watching*.", 1.0, 1.36, gap=.4), T("t5", "Such a pity. Stone soup with *onions*... ah, that is a soup to remember.", .98, 1.46, gap=.55),
  N("d2", "A man slipped away, and returned with two *onions*.", 1.08, 1.4, gap=.4), N("d3", "Then came a *cabbage*.", 1.08, 1.4, 1.01, gap=.35),
  N("d4", "*Potatoes*.", 1.06, 1.4, gap=.35), N("d5", "A handful of *beans*.", 1.08, 1.4, 1.01, gap=.35), N("d6", "A pinch of *salt*.", 1.06, 1.4, gap=.6), N("d6b", "Nobody gave much. Just a *little* each.", .98, 1.36, gap=.4), N("d6c", "But the little... kept *coming*.", .92, 1.42, 1.0, gap=.7),
  N("d7", "And the old woman from the *first* door?", .95, 1.42, 1.01, gap=.5), N("d8", "She came too... carrying the *bread* she said she did not have.", .92, 1.42, .98, gap=1.0),
  N("d9", "The pot was *full*. The smell drifted down every street.", .98, 1.38, gap=.8)],
 [N("e1", "That night, the whole village *ate* together.", .96, 1.42, 1.01, gap=.5), N("e2", "Tables were carried out. Lanterns were *lit*.", 1.04, 1.38, gap=.45),
  N("e3", "People who had bolted their doors that morning now *laughed*, side by side.", 1.0, 1.4, gap=.6), N("e3b", "There was enough for *everyone*. And then enough for seconds.", 1.0, 1.4, 1.01, gap=.6),
  O("o2", "The best soup I ever tasted! And all from a *stone*!", 1.02, 1.5, 1.02, 1.12, gap=.6),
  N("e4", "The traveller only *smiled*.", .9, 1.34, .98, gap=.5), N("e4b", "He never said a *word* about the stone.", .92, 1.36, .98, gap=1.0),
  N("e5", "At dawn, he lifted the stone from the pot, and pressed it into the little girl's *hand*.", .96, 1.38, gap=.6),
  T("t6", "Keep it. You know the *recipe* now.", .9, 1.42, .98, gap=.7), N("e6", "And he walked *on*.", .9, 1.34, .97, gap=1.0)],
 [N("m1", "The stone added *nothing* to that soup.", .93, 1.38, gap=.5), N("m2", "Everything in the pot was already in the village... locked behind *doors*.", .92, 1.4, .98, gap=.6),
  N("m3", "Alone, each of us has a *little*.", .92, 1.36, gap=.4), N("m4", "Together, we have a *feast*.", .9, 1.42, 1.0, gap=.8),
  N("m5", "What would *you* have put in the pot?", .94, 1.42, 1.01, gap=.3)],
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
