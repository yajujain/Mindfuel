# "The Half-Golden Mongoose" (Mahabharata, Ashvamedhika Parva: the mongoose at Yudhishthira's horse sacrifice). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 30
VOICE = {"N": NARR, "M": "bm_george", "W": "bf_emma", "G": "am_onyx"}   # M the mongoose (the text gives it a voice like thunder), W the wife, G the guest (Dharma)
IPA = {"Mahabharata": "mˌʌhɑːbˈɑːɹətə", "Yudhishthira": "jʊdˈɪʃtɪɹə", "Kurukshetra": "kˌʊɹʊkʃˈeɪtɹə", "Dharma": "dˈʌɹmə"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
M = lambda id, text, speed=.92, drama=1.44, lift=.93, gain=1.1, gap=.6: (id, text, "M", D(speed, drama, lift, gain, gap))
W = lambda id, text, speed=.95, drama=1.4, lift=1.0, gain=1.08, gap=.6: (id, text, "W", D(speed, drama, lift, gain, gap))
G = lambda id, text, speed=.86, drama=1.3, lift=.94, gain=1.08, gap=.7: (id, text, "G", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "A king gave away more *gold* than anyone could count.", 1.02, 1.42, 1.01, gap=.3),
  N("h2", "Then a little *mongoose* walked in... and said one handful of *flour* was worth more.", .98, 1.42, gap=.35),
  N("h3", "And half of its body... was pure *gold*.", .92, 1.42, .98, gap=.7)],
 [N("a1", "This is a story from the *Mahabharata*.", 1.04, 1.3, gap=.35),
  N("a2", "The great war was over. King *Yudhishthira* held a grand sacrifice, and gave to everyone who came.", 1.04, 1.34, gap=.35),
  N("a3", "Gold. Jewels. *Food* for thousands.", .98, 1.4, gap=.4),
  N("a4", "People said no gift on earth had ever been *greater*.", 1.0, 1.36, gap=.6),
  N("a5", "Then, out of a hole in the ground, crept a *mongoose*.", .96, 1.4, gap=.45),
  N("a6", "Its eyes were *blue*. And half of its body shone like the sun.", .93, 1.4, gap=.5),
  N("a7", "It opened its mouth. And its voice rolled like *thunder*.", .92, 1.42, .98, gap=.8),
  M("a8", "O kings! This whole sacrifice is not equal to one small measure of barley *flour*!", .94, 1.5, .93, 1.12, gap=.9),
  N("a9", "The hall fell *silent*.", .88, 1.38, .97, gap=.6),
  N("a10", "The priests cried out. We did everything right! How can you *say* such a thing?", 1.06, 1.44, 1.02, gap=.6),
  M("a11", "I do not speak from *pride*. Listen... and judge for yourselves.", .9, 1.42, .93, gap=1.0)],
 [N("b1", "Long ago, on the plain of *Kurukshetra*, lived a poor man with his wife, his son, and his son's young wife.", 1.0, 1.32, gap=.4),
  N("b2", "They owned *nothing*. Like pigeons, they lived on the grains left behind in the fields.", 1.0, 1.34, gap=.5),
  N("b3", "Then came a terrible *famine*.", .9, 1.38, .97, gap=.4),
  N("b4", "The plants dried up. The fields lay *bare*.", .92, 1.36, .97, gap=.45),
  N("b5", "Day after day, the family went *hungry*.", .9, 1.36, .97, gap=.7),
  N("b6", "At last, one burning afternoon, the man found a little *barley*.", 1.02, 1.4, 1.01, gap=.4),
  N("b7", "They ground it into flour, and divided it into *four* small shares. One for each of them.", 1.0, 1.34, gap=.5),
  N("b8", "They sat down to *eat*.", .92, 1.36, gap=.6),
  N("b9", "And just then... a *stranger* stood at the door.", .9, 1.42, .98, gap=.9)],
 [G("c1", "I am *hungry*.", .84, 1.3, .94, gap=.8),
  N("c2", "The poor man did not think twice. He washed the stranger's feet, gave him a seat, and set his *own* share before him.", 1.02, 1.36, gap=.5),
  N("c3", "The guest ate it all. But he was *still* hungry.", .94, 1.4, .98, gap=.7),
  N("c4", "Then the wife *spoke*.", .92, 1.38, gap=.4),
  W("c5", "Give him *my* share.", .92, 1.42, 1.0, gap=.6),
  N("c6", "Her husband looked at her. She was thin and *weak* with hunger. How could he take her food?", .95, 1.36, .98, gap=.5),
  W("c7", "A hungry guest is at our door. *Give* it to him.", .92, 1.44, 1.01, gap=.7),
  N("c8", "The guest ate. And *still*, he was hungry.", .92, 1.4, .98, gap=.6),
  N("c9", "So the son gave *his* share.", 1.0, 1.38, gap=.4),
  N("c10", "Then the son's young wife gave *hers*.", .98, 1.38, gap=.7),
  N("c11", "Four shares. All the food they had in the *world*.", .9, 1.4, .97, gap=.5),
  N("c12", "*Gone*.", .85, 1.36, .95, gap=1.1)],
 [N("d1", "Then the stranger *rose*. And light filled the little hut.", .9, 1.42, 1.0, gap=.7),
  G("d2", "I am *Dharma*. I came to test you.", .84, 1.3, .94, gap=.6),
  G("d3", "What you gave in hunger is greater than all the gold of *kings*.", .85, 1.32, .94, gap=.8),
  N("d4", "Flowers fell from the *sky*.", 1.0, 1.42, 1.02, gap=.4),
  N("d5", "A shining chariot came down, and carried the whole family to *heaven*.", 1.0, 1.42, 1.01, gap=.9)],
 [N("e1", "And the *mongoose*?", .95, 1.42, 1.02, gap=.5),
  M("e2", "I lived in a hole beside that hut. When they had gone, I crept *out*.", .93, 1.4, .93, gap=.5),
  M("e3", "The dust of that flour touched me. And my head, and *half* my body... turned to gold.", .9, 1.44, .93, gap=.7),
  M("e4", "Ever since, I have gone from sacrifice to sacrifice, hoping to turn the *other* half gold.", .95, 1.4, .93, gap=.5),
  M("e5", "I came here, to the greatest of them all, full of *hope*.", .93, 1.42, .94, gap=.9),
  M("e6", "Look at me. I am still... only *half* gold.", .86, 1.44, .92, gap=1.0),
  N("e7", "And with that, the mongoose *vanished*.", .92, 1.4, .98, gap=.5),
  N("e8", "In the great golden hall, no one said a *word*.", .9, 1.36, .97, gap=1.0)],
 [N("m1", "A gift is not measured by how *much* you give.", .93, 1.38, gap=.4),
  N("m2", "It is measured by how much you have *left*.", .92, 1.4, .98, gap=.8),
  N("m3", "Who is the most *generous* person you know?", .94, 1.42, 1.01, gap=.3)],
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

