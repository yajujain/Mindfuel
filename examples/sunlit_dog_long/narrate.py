# "The King Who Would Not Leave His Dog" (Yudhishthira and the dog; Mahabharata, Mahaprasthanika Parva, book 17). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; FPS = 30
VOICE = {"N": NARR, "I": "am_onyx", "Y": "am_michael", "F": "bm_george"}   # I Indra, king of the gods; Y Yudhishthira; F Dharma, his father
IPA = {"Mahabharata": "mˌʌhɑːbˈɑːɹətə", "Yudhishthira": "jʊdˈɪʃtɪɹə", "Draupadi": "dɹˈaʊpədi", "Sahadeva": "sˌʌhədˈeɪvə", "Nakula": "nˈʌkʊlə", "Arjuna": "ˈɑːɹdʒʊnə", "Bhima": "bˈiːmə", "Indra": "ˈɪndɹə", "Dharma": "dˈʌɹmə"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
I = lambda id, text, speed=.94, drama=1.46, lift=.93, gain=1.1, gap=.6: (id, text, "I", D(speed, drama, lift, gain, gap))
Y = lambda id, text, speed=.95, drama=1.42, lift=1.0, gain=1.08, gap=.6: (id, text, "Y", D(speed, drama, lift, gain, gap))
F = lambda id, text, speed=.88, drama=1.34, lift=.95, gain=1.08, gap=.7: (id, text, "F", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "A king stood at the *door* of heaven.", 1.0, 1.42, 1.01, gap=.3),
  N("h2", "A golden chariot was waiting. Only one thing stood in his way... a stray *dog*.", .98, 1.42, gap=.35),
  N("h3", "And for that dog, he was ready to give up *paradise*.", .92, 1.42, .98, gap=.7)],
 [N("a1", "This story comes from the *Mahabharata*, from the book of the Great Journey.", 1.04, 1.3, gap=.35),
  N("a2", "The great war was long over. King Yudhishthira had grown *old*.", 1.0, 1.34, gap=.4),
  N("a3", "So he gave away his *crown*, and his kingdom.", .98, 1.36, gap=.4),
  N("a4", "With his four brothers, and their queen *Draupadi*, he set out on foot for the Himalayas.", 1.02, 1.34, gap=.35),
  N("a5", "It was to be their *last* journey.", .9, 1.38, .98, gap=.7),
  N("a6", "As they left the city, a stray *dog* began to follow them.", 1.02, 1.38, 1.01, gap=.4),
  N("a7", "Nobody called him. He simply *came*.", .95, 1.36, gap=.8)],
 [N("b1", "They walked across the whole land. Past rivers. Past deserts. And up, into the *snow*.", 1.02, 1.34, gap=.45),
  N("b2", "The path grew *steep*. The wind cut like a knife.", 1.0, 1.4, .99, gap=.7),
  N("b3", "First, Draupadi *fell*. And she did not rise again.", .9, 1.4, .97, gap=.8),
  N("b4", "Then Sahadeva. Then *Nakula*.", .92, 1.38, .97, gap=.6),
  N("b5", "Then Arjuna, the great *archer*.", .92, 1.38, .97, gap=.6),
  N("b6", "And last... mighty *Bhima*.", .88, 1.4, .96, gap=.9),
  N("b7", "One by one, everyone he *loved* was gone.", .88, 1.4, .96, gap=.9),
  N("b8", "He could not help them now. So Yudhishthira did not look back. He kept *climbing*.", .95, 1.38, gap=.6),
  N("b9", "And behind him, one set of small *footprints* still followed.", .95, 1.38, 1.0, gap=.5),
  N("b10", "The *dog*.", .88, 1.42, .98, gap=1.1)],
 [N("c1", "Then the sky *thundered*!", 1.08, 1.48, 1.02, 1.08, gap=.4),
  N("c2", "A blazing chariot came down through the clouds. In it stood *Indra*, king of the gods.", 1.04, 1.44, 1.01, gap=.5),
  I("c3", "Yudhishthira! Climb in. You shall enter heaven in your *own* body.", .94, 1.48, .93, 1.12, gap=.7),
  N("c4", "It was an honour almost *unheard* of.", .95, 1.36, gap=.5),
  N("c5", "But the king looked down. And the dog looked *up* at him.", .92, 1.38, .99, gap=.7),
  Y("c6", "This dog has been *faithful* to me. He must come too.", .95, 1.42, gap=.7),
  I("c7", "There is no place in heaven for *dogs*. Leave him. There is no cruelty in it.", .96, 1.46, .93, gap=.6),
  I("c8", "You left your brothers and your wife on the road. Why not a *dog*?", .98, 1.5, .93, 1.12, gap=.9),
  Y("c9", "They were already *gone*. I could not bring them back. I never left them while they lived.", .93, 1.42, .99, gap=.6),
  Y("c10", "But he is alive. And he *trusts* me. To abandon one who trusts you... is the greatest sin I know.", .92, 1.44, gap=.8),
  N("c11", "Then he made his *choice*.", .9, 1.4, .98, gap=1.0),
  Y("c12", "If he cannot enter... then I do not want your *heaven*.", .88, 1.46, .98, 1.1, gap=1.2)],
 [N("d1", "For a moment, there was only *silence*.", .88, 1.38, .97, gap=1.0),
  N("d2", "Then the dog began to *glow*.", .92, 1.44, 1.0, gap=.6),
  N("d3", "The small body rose, and *changed*. And where the dog had stood, there stood Dharma, the god of righteousness.", .93, 1.42, 1.0, gap=.6),
  N("d4", "Yudhishthira's own *father*.", .86, 1.42, .97, gap=1.0),
  F("d5", "My son, I was *testing* you. You gave up the chariot of the gods, for a dog who was faithful to you.", .88, 1.34, .95, gap=.6),
  F("d6", "No one in heaven is your *equal*.", .85, 1.36, .95, gap=.9),
  N("d7", "Then the gods themselves *lifted* Yudhishthira into the chariot.", 1.0, 1.42, 1.01, gap=.5),
  N("d8", "And the king who would not leave a dog behind rose into heaven, lighting up the *sky*.", .93, 1.42, 1.0, gap=1.0)],
 [N("m1", "Loyalty is easy when it costs *nothing*.", .93, 1.38, gap=.4),
  N("m2", "Its true test is what you will give up, for the one who *trusts* you.", .92, 1.4, .98, gap=.8),
  N("m3", "Who stood by *you*, when everyone else was gone?", .94, 1.42, 1.01, gap=.3)],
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

