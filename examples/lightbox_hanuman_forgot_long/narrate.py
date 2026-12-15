# "Why Did Hanuman Forget He Could Fly?" (Ramayana, Kishkindha Kanda 65-67 and Uttara Kanda 35-36: Jambavan reminds Hanuman of his strength). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24
VOICE = {"N": NARR, "J": "am_onyx", "A": "am_michael", "R": "bm_george"}   # J Jambavan, A Angada, R the sages
IPA = {"Ramayana": "ɹɑːmˈɑːjənə", "Valmiki": "vɑːlmˈiːki", "Jambavan": "dʒˈɑːmbəvˌɑːn", "Angada": "ˈʌŋɡədə", "Indra": "ˈɪndɹə", "Sita": "sˈiːtɑː", "Rama": "ɹˈɑːmə", "Lanka": "lˈʌŋkɑː", "Hanuman": "hˈʌnʊmˌɑːn", "hanu": "hˈʌnʊ", "vanaras": "vˈɑːnəɹəz", "yojanas": "jˈoʊdʒənəz"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
J = lambda id, text, speed=.9, drama=1.42, lift=.93, gain=1.1, gap=.6: (id, text, "J", D(speed, drama, lift, gain, gap))
A = lambda id, text, speed=.98, drama=1.46, lift=1.0, gain=1.1, gap=.6: (id, text, "A", D(speed, drama, lift, gain, gap))
R = lambda id, text, speed=.86, drama=1.3, lift=.95, gain=1.08, gap=.7: (id, text, "R", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "As a child, Hanuman leapt at the *sun*.", 1.0, 1.42, 1.02, gap=.4),
  N("h2", "So why did he *forget*... that he could *fly*?", .94, 1.44, 1.01, gap=.45),
  N("h3", "Because of one *curse*. And it took one old friend to *break* it.", .95, 1.4, .98, gap=.7)],
 [N("a1", "This is the story of *Hanuman*, from the Ramayana of Valmiki.", 1.04, 1.3, gap=.4),
  N("a2", "Rama's army of vanaras had learned where Sita was held. In *Lanka*.", 1.02, 1.34, gap=.4),
  N("a3", "But between them and Lanka lay the *ocean*.", .96, 1.38, .98, gap=.35), N("a3b", "A hundred yojanas of open *sea*.", .92, 1.38, .98, gap=.5),
  N("a4", "Who could leap *that*?", .96, 1.42, 1.02, gap=.6),
  N("a5", "One said he could leap *ten* yojanas.", 1.04, 1.36, gap=.3), N("a5b", "Another, *thirty*.", 1.02, 1.36, gap=.3), N("a5c", "Another... *eighty*.", .96, 1.38, gap=.55),
  N("a6", "Old Jambavan, king of the *bears*, shook his head.", .96, 1.36, .98, gap=.5),
  J("a7", "In my youth, my strength was far greater. Now... *ninety*. No more.", .88, 1.4, .93, gap=.7),
  A("a8", "I can cross it. But I do not know if I can come *back*.", .96, 1.46, .99, gap=.8),
  N("a9", "Silence fell on the shore. Not one of them was *enough*.", .92, 1.36, .97, gap=.7),
  N("a10", "And a little apart from them all, saying nothing... sat *Hanuman*.", .92, 1.4, .98, gap=.8),
  N("a11", "Then the old bear turned, and looked at *him*.", .92, 1.4, gap=.7),
  J("a12", "Hanuman. Why do you sit apart... and say *nothing*?", .86, 1.44, .93, gap=.8),
  N("a13", "For Hanuman did not know what he *was*.", .9, 1.38, .97, gap=.4), N("a14", "So the old bear *told* him.", .92, 1.38, gap=1.0)],
 [J("b1", "You are the son of the *Wind*.", .86, 1.42, .93, gap=.6),
  J("b2", "As a child, you saw the rising *sun*... and thought it was a ripe *fruit*.", .9, 1.42, .94, gap=.5),
  N("b3", "And the child *leapt*!", 1.06, 1.46, 1.03, gap=.3), N("b3b", "Up! Through the *clouds*!", 1.1, 1.46, 1.03, gap=.3), N("b3c", "Three hundred yojanas into the *sky*!", 1.04, 1.44, 1.02, gap=.5),
  N("b4", "Indra, king of the gods, saw him coming... and hurled his *thunderbolt*.", .98, 1.42, .98, gap=.9),
  N("b5", "It struck the child. He fell upon a mountain... and his jaw was *broken*.", .9, 1.38, .96, gap=.9),
  N("b6", "His father, the Wind, was *furious*.", .94, 1.42, .97, gap=.4), N("b6b", "He stopped *blowing*.", .88, 1.4, .96, gap=.7),
  N("b7", "No breeze. No *breath*.", .86, 1.38, .96, gap=.4), N("b7b", "The three worlds began to *choke*.", .9, 1.4, .97, gap=.8),
  N("b8", "The gods hurried to the Wind, and begged him to *forgive* them.", 1.02, 1.38, gap=.4),
  N("b8b", "And they gave his son a *gift*.", .96, 1.38, gap=.4), N("b8c", "No weapon would ever *harm* him. Not even the *thunderbolt*.", .94, 1.42, 1.0, gap=.6),
  N("b9", "From that broken jaw, his *hanu*, he got his name. Hanuman.", .94, 1.36, gap=1.0)],
 [N("c1", "But a child who fears *nothing*... is trouble.", .96, 1.4, gap=.5),
  N("c2", "He ran wild through the forest hermitages.", 1.08, 1.4, 1.01, gap=.3), N("c2b", "He scattered the sages' ladles, and *smashed* their jars!", 1.08, 1.44, 1.02, gap=.7),
  R("c3", "You trouble us because you know your *strength*."),
  R("c4", "So you shall *forget* it... for a long, long time.", .84, 1.32, .94, gap=.6),
  R("c5", "Until the day you are *reminded*.", .84, 1.3, .95, gap=1.0),
  N("c6", "And so... he *forgot*.", .88, 1.38, .97, gap=.6),
  N("c7", "The child who chased the sun grew up gentle. And *quiet*.", .92, 1.36, .98, gap=.5),
  N("c8", "Never knowing what slept *inside* him.", .88, 1.38, .97, gap=1.1)],
 [N("d1", "Until that day... on the *shore*.", .9, 1.42, 1.0, gap=.8),
  J("d2", "Rise, Hanuman! *Leap* over this great sea!", .94, 1.48, .96, 1.12, gap=.45),
  J("d3", "All of us are waiting... for *you*.", .86, 1.44, .93, gap=1.0),
  N("d4", "And as the old bear spoke... Hanuman *remembered*.", .88, 1.42, gap=.9),
  N("d5", "He stood.", .9, 1.4, gap=.4), N("d6", "And he began to *grow*.", .92, 1.44, 1.01, gap=.5),
  N("d7", "Taller. And *taller*!", 1.0, 1.46, 1.03, gap=.35), N("d7b", "Until the vanaras had to lift their heads to see his *face*.", 1.02, 1.42, 1.01, gap=.5),
  N("d8", "They *roared* with joy!", 1.08, 1.46, 1.03, gap=.7),
  N("d9", "He climbed the mountain by the shore, and faced the *south*.", .98, 1.4, gap=.6),
  N("d10", "And the one who had sat so silent... *leapt*.", .9, 1.44, 1.0, gap=.7),
  N("d11", "Across a hundred yojanas of sea. All the way to *Lanka*.", .96, 1.42, 1.01, gap=1.0)],
 [N("m1", "Hanuman's strength was never *gone*. It was only *forgotten*.", .93, 1.38, gap=.5),
  N("m2", "And it took one friend, who believed in him, to bring it *back*.", .93, 1.4, .98, gap=.7),
  N("m3", "You are stronger than you *remember*.", .92, 1.36, gap=.4), N("m4", "Sometimes, you just need someone to *remind* you.", .9, 1.42, 1.0, gap=.8),
  N("m5", "Who reminds *you* of your strength?", .94, 1.42, 1.01, gap=.3)],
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
