# "The Boy Who Became the Pole Star" (Dhruva; Bhagavata Purana, Canto 4, chapters 8 and 9, with the Vishnu Purana, Book 1, chapters 11 and 12). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; FPS = 30
VOICE = {"N": NARR, "S": "bf_emma", "D": "am_puck", "R": "am_michael"}   # S queen Suruchi, D the boy Dhruva, R the sage Narada
IPA = {"Bhagavata": "bˈɑːɡəvətə", "Purana": "pʊɹˈɑːnə", "Uttanapada": "ʊtˌɑːnəpˈɑːdə", "Suruchi": "sˈʊɹʊtʃi", "Suniti": "sʊnˈiːti", "Dhruva": "dɹˈuːvə", "Vishnu": "vˈɪʃnuː", "Narada": "nˈɑːɹədə", "Madhuvana": "mˌʌdʊvˈʌnə", "Yamuna": "jˈʌmʊnɑː"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
Q = lambda id, text, speed=.98, drama=1.48, lift=1.02, gain=1.1, gap=.6: (id, text, "S", D(speed, drama, lift, gain, gap))
B = lambda id, text, speed=.98, drama=1.42, lift=1.06, gain=1.08, gap=.6: (id, text, "D", D(speed, drama, lift, gain, gap))
R = lambda id, text, speed=.9, drama=1.34, lift=.97, gain=1.08, gap=.6: (id, text, "R", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "A *five-year-old* boy was pushed away from his father's lap.", 1.02, 1.42, 1.01, gap=.3),
  N("h2", "So he walked into the forest, *alone*... to ask God for a throne.", .98, 1.42, gap=.35),
  N("h3", "What he got instead... still shines in the sky *tonight*.", .92, 1.42, .98, gap=.7)],
 [N("a1", "This story comes from the *Bhagavata* Purana.", 1.04, 1.3, gap=.35),
  N("a2", "King Uttanapada had two queens. Suruchi, his *favourite*. And gentle Suniti, the mother of little Dhruva.", 1.02, 1.34, gap=.4),
  N("a3", "One morning, the king sat on his throne, with Suruchi's son on his *lap*.", 1.02, 1.34, gap=.35),
  N("a4", "Dhruva ran up to climb beside his *brother*.", 1.08, 1.4, 1.01, gap=.35),
  N("a5", "But the queen *stopped* him.", .92, 1.42, .98, gap=.7),
  Q("a6", "You? You were not born from *me*. If you want your father's lap, go and pray to Lord *Vishnu*!", .98, 1.5, 1.02, 1.12, gap=.9),
  N("a7", "The king heard every word. And he said... *nothing*.", .88, 1.4, .97, gap=.8),
  N("a8", "Dhruva ran to his mother in *tears*.", 1.0, 1.38, gap=.4),
  N("a9", "She held him close. My son, she said, do not be bitter. Only *Vishnu* can take this sorrow away.", .93, 1.36, .98, gap=.6),
  N("a10", "That very day, the boy left the *palace*.", .95, 1.4, gap=.8)],
 [N("b1", "On the road, the great sage *Narada* stopped him.", 1.0, 1.34, gap=.4),
  R("b2", "Child, you are too *small* for this. The forest breaks even grown men. Go home.", .9, 1.36, .97, gap=.6),
  B("b3", "I *cannot*. Her words are still burning in my heart.", .96, 1.44, 1.06, gap=.7),
  N("b4", "Narada *smiled*. He had only been testing the boy.", .98, 1.36, gap=.5),
  R("b5", "Then go to *Madhuvana*, by the river Yamuna. Sit still... and call His name.", .88, 1.34, .97, gap=.9)],
 [N("c1", "So Dhruva sat down under the trees, and *began*.", .96, 1.36, gap=.5),
  N("c2", "The first month, he ate only *fruit*, once in three days.", 1.02, 1.34, gap=.4),
  N("c3", "The second month... dry *leaves*.", 1.0, 1.36, gap=.4),
  N("c4", "The third... only *water*.", .97, 1.38, gap=.4),
  N("c5", "The fourth... only *air*.", .94, 1.4, .99, gap=.6),
  N("c6", "In the fifth month, he stood on *one* leg, as still as a pillar.", .95, 1.4, gap=.6),
  N("c7", "And then... he held his *breath*.", .86, 1.42, .97, gap=1.1),
  N("c8", "The earth *trembled*. The winds stopped. Even the gods could not breathe!", 1.08, 1.48, 1.02, 1.08, gap=.5),
  N("c9", "They rushed to Vishnu, and begged him to *save* them.", 1.08, 1.42, 1.01, gap=.5),
  N("c10", "Vishnu only smiled. Do not fear, he said. It is a *child*, calling me.", .9, 1.34, .97, gap=1.0)],
 [N("d1", "Dhruva opened his eyes. And there, in a blaze of *light*, stood the Lord himself.", .9, 1.42, 1.0, gap=.7),
  N("d2", "The boy longed to praise him. But he had no *words*.", .95, 1.38, gap=.5),
  N("d3", "So Vishnu touched him gently with his *conch*. And the words poured out like a song.", .95, 1.4, 1.0, gap=.7),
  N("d4", "And the throne? Dhruva felt *ashamed* he had ever asked for so little.", .93, 1.38, .98, gap=.7),
  N("d5", "But Vishnu gave him far *more*.", .92, 1.42, 1.0, gap=.5),
  N("d6", "A place in the sky that never moves. Higher than the sun, the moon, and the *seven* sages.", .93, 1.42, 1.0, gap=.9)],
 [N("e1", "When Dhruva came home, the king *leapt* from his chariot and ran to him.", 1.06, 1.42, 1.01, gap=.4),
  N("e2", "He held his son tight... and *wept*.", .88, 1.4, .97, gap=.7),
  N("e3", "And queen *Suruchi*? She took the boy in her arms.", .96, 1.4, 1.0, gap=.5),
  Q("e4", "May you live *long*, my child.", .88, 1.36, .98, 1.05, gap=.7),
  N("e5", "Dhruva *bowed* to her, as he bowed to his own mother.", .95, 1.36, gap=.6),
  N("e6", "He grew up to be a wise *king*. And when his days on earth were done, he rose to that place in the sky.", .98, 1.38, gap=.7),
  N("e7", "Look north tonight. One star stays *still*, while all the others turn around it.", .93, 1.4, gap=.5),
  N("e8", "In India, it is still called... *Dhruva*.", .88, 1.42, .98, gap=1.0)],
 [N("m1", "A hurt can *break* you. Or it can send you looking for something greater.", .93, 1.38, gap=.4),
  N("m2", "And what you seek with your *whole* heart, you will find.", .92, 1.4, .98, gap=.8),
  N("m3", "What is the one thing *you* would never give up on?", .94, 1.42, 1.01, gap=.3)],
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

