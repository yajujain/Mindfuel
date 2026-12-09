# "The Vulture With No Wings" (Ramayana, Kishkindha Kanda: Sampati, the brother of Jatayu). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24
VOICE = {"N": NARR, "P": "bm_george", "A": "am_michael", "R": "am_onyx"}   # P Sampati, A Angada, R the sage Nishakara
IPA = {"Ramayana": "ɹɑːmˈɑːjənə", "Valmiki": "vɑːlmˈiːki", "Sampati": "sʌmpˈɑːti", "Jatayu": "dʒʌtˈɑːjuː", "Sita": "sˈiːtɑː", "Rama": "ɹˈɑːmə", "Ravana": "ɹˈɑːvənə", "Lanka": "lˈʌŋkɑː", "Hanuman": "hˈʌnʊmˌɑːn", "vanaras": "vˈɑːnəɹəz", "yojanas": "jˈoʊdʒənəz"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
P = lambda id, text, speed=.9, drama=1.42, lift=.93, gain=1.1, gap=.6: (id, text, "P", D(speed, drama, lift, gain, gap))
A = lambda id, text, speed=.98, drama=1.46, lift=1.0, gain=1.1, gap=.6: (id, text, "A", D(speed, drama, lift, gain, gap))
R = lambda id, text, speed=.86, drama=1.3, lift=.95, gain=1.08, gap=.7: (id, text, "R", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "Why did a vulture with *no* *wings* become the only one who could find *Sita*?", 1.0, 1.42, 1.02, gap=.45),
  N("h2", "Because long ago... he flew at the *sun*.", .94, 1.42, gap=.4), N("h3", "And he *burned*... to save his little brother.", .92, 1.4, .98, gap=.7)],
 [N("a1", "This is the story of *Sampati*, from the Ramayana of Valmiki.", 1.04, 1.3, gap=.4),
  N("a2", "Sita had been *stolen*. Rama's army of vanaras searched the whole south for her.", 1.04, 1.34, gap=.4),
  N("a3", "A month went by. They found *nothing*.", .94, 1.38, .98, gap=.5),
  N("a4", "At last they came to the *ocean*. The land had ended. And so had their *hope*.", .96, 1.36, .98, gap=.55), N("a4b", "The time their king had given them was *gone*.", .96, 1.36, .98, gap=.5),
  A("a5", "We have *failed* Rama. Let us sit here... and never rise again.", .94, 1.46, .98, gap=.8),
  N("a6", "High on the cliff above them, something *moved*.", .95, 1.4, gap=.5),
  N("a7", "A vulture. *Enormous*. Ancient.", .9, 1.4, .98, gap=.4), N("a7b", "And he had no *wings*.", .88, 1.38, .97, gap=.6),
  N("a8", "He was starving. And here, at last, was *food*.", .98, 1.38, gap=.6),
  N("a9", "Then one of them spoke a *name*.", .94, 1.4, gap=.5),
  A("a10", "Even the great bird *Jatayu* gave his life for Sita!", 1.0, 1.48, 1.01, gap=.9),
  N("a11", "The old vulture *froze*.", .88, 1.38, .97, gap=.7),
  P("a12", "Jatayu...? Who speaks of my little *brother*?", .88, 1.46, .94, gap=.7),
  N("a13", "The vanaras carried him down to the shore. They told him how Jatayu fell, fighting *Ravana*.", 1.0, 1.36, gap=.5),
  N("a14", "And the old bird *wept*.", .88, 1.36, .96, gap=.7),
  N("a15", "He asked them to carry him to the sea, to offer water for his brother's *soul*.", .94, 1.36, .98, gap=1.0)],
 [P("b1", "Long ago, we were young. And *proud*.", .9, 1.4, .94, gap=.5),
  N("b2", "The two brothers raced each other up the sky... to reach the *sun*.", 1.06, 1.4, 1.01, gap=.4),
  N("b3", "Higher. *Higher*. The earth grew small beneath them.", 1.08, 1.42, 1.02, gap=.45), N("b3b", "Neither brother would turn *back*.", 1.0, 1.4, gap=.45),
  N("b4", "At noon, the heat turned to *fire*.", .96, 1.42, gap=.5),
  N("b5", "And Jatayu... began to *fall*.", .88, 1.4, .97, gap=1.0),
  P("b6", "So I spread my wings above him... like a *roof*.", .9, 1.46, .95, gap=.7),
  N("b7", "The sun burned them *away*.", .9, 1.4, .97, gap=.6),
  N("b8", "Sampati dropped from the sky like a *stone*.", 1.06, 1.42, gap=.8),
  N("b9", "He never saw his brother *again*.", .88, 1.36, .96, gap=1.0)],
 [N("c1", "Broken, on a lonely mountain, he crawled to a *sage*.", .96, 1.36, gap=.5),
  R("c2", "Do not grieve. One day, the messengers of *Rama* will pass this way."),
  R("c3", "Help them... and your wings will *return*.", .84, 1.3, .95, gap=.9),
  N("c4", "So Sampati *waited*.", .92, 1.36, gap=.45), N("c5", "Year after year... after *year*.", .88, 1.38, .98, gap=.5),
  N("c6", "Alone. On a rock. By the *sea*.", .88, 1.36, .97, gap=1.1)],
 [N("d1", "And now... here they *were*.", .9, 1.42, 1.0, gap=.9),
  N("d2", "The old bird lifted his head, and looked *south*, across the water.", .98, 1.38, gap=.45),
  N("d3", "A vulture's eyes see farther than any on *earth*.", .96, 1.38, gap=.6),
  P("d4", "I see her. I see *Sita*!", .92, 1.48, .96, 1.12, gap=.45),
  P("d5", "In Lanka, the city of Ravana... a hundred yojanas across this *sea*.", .9, 1.44, .94, gap=.7),
  N("d6", "The vanaras leapt to their *feet*!", 1.08, 1.44, 1.02, gap=.6),
  N("d7", "And as he spoke... something stirred on his *back*.", .9, 1.4, gap=.6),
  N("d8", "Feathers. New. Bright *red*.", .9, 1.42, 1.0, gap=.5),
  N("d9", "His wings were growing *back*!", 1.02, 1.46, 1.03, gap=.6),
  N("d10", "The old bird rose into the sky like a young one. And the vanaras *cheered*.", 1.04, 1.42, 1.01, gap=.6), N("d10b", "For the first time since that burning noon, Sampati *flew*.", .94, 1.42, 1.0, gap=.7),
  N("d11", "Now they knew the way. And soon, Hanuman would *leap* that sea.", .98, 1.38, gap=1.0)],
 [N("m1", "Sampati gave up his wings for *love*.", .93, 1.38, gap=.5),
  N("m2", "And the fall that broke him left him on the one rock where he would be *needed*.", .93, 1.4, .98, gap=.7),
  N("m3", "What you give for love is never *lost*.", .92, 1.36, gap=.4), N("m4", "It comes back... as *wings*.", .9, 1.42, 1.0, gap=.8),
  N("m5", "Who would *you* shield from the sun?", .94, 1.42, 1.01, gap=.3)],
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
