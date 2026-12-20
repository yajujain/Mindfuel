# "The Boy Who Held Up a Mountain" (Krishna lifts Govardhana hill; Bhagavata Purana, Canto 10, chapters 24 and 25). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 30
VOICE = {"N": NARR, "I": "am_onyx", "K": "am_puck", "F": "bm_george"}   # I Indra, king of the gods; K Krishna, a boy of seven (calm, unhurried); F Nanda, his father
IPA = {"Bhagavata": "bˈɑːɡəvətə", "Purana": "pʊɹˈɑːnə", "Govardhana": "ɡoʊvˈʌɹdənə", "Krishna": "kɹˈɪʃnə", "Vraja": "vɹˈʌdʒə", "Indra": "ˈɪndɹə", "Nanda": "nˈʌndə"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
I = lambda id, text, speed=.94, drama=1.48, lift=.92, gain=1.12, gap=.6: (id, text, "I", D(speed, drama, lift, gain, gap))
K = lambda id, text, speed=.92, drama=1.36, lift=1.04, gain=1.08, gap=.6: (id, text, "K", D(speed, drama, lift, gain, gap))
F = lambda id, text, speed=.95, drama=1.4, lift=.95, gain=1.08, gap=.6: (id, text, "F", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "A storm was sent to *drown* a village.", 1.02, 1.44, 1.01, gap=.3),
  N("h2", "It rained for seven days. And for seven days, a small boy held a *mountain* over everyone he loved... on one hand.", .98, 1.42, gap=.4),
  N("h3", "Why was the king of heaven so *angry*?", .94, 1.42, .99, gap=.7)],
 [N("a1", "This story is told in the *Bhagavata* Purana.", 1.04, 1.3, gap=.35),
  N("a2", "In the village of Vraja lived cowherds, their cows... and a seven-year-old boy named *Krishna*.", 1.0, 1.34, 1.01, gap=.4),
  N("a3", "Every year, the village held a great feast for *Indra*, king of the gods, and lord of the rain.", 1.02, 1.34, gap=.4),
  N("a4", "One morning, Krishna saw the pots, the fires, the heaps of *food*. He turned to his father, Nanda.", 1.03, 1.36, gap=.4),
  K("a5", "Father... who is all this *for*?", .93, 1.36, 1.05, gap=.5),
  F("a6", "For Indra, my son. He sends the *rain*. If we forget him, he will be angry.", .96, 1.4, .95, gap=.6),
  K("a7", "But we are cowherds. Our *cows* feed us. And this hill, Govardhana, feeds our cows. It gives them grass, and water, and shade.", .94, 1.36, 1.04, gap=.45),
  K("a8", "Let us thank the ones who truly *care* for us.", .9, 1.38, 1.04, gap=.7),
  N("a9", "The elders looked at one another... and *agreed*.", .97, 1.36, gap=.4),
  N("a10", "So that year, the feast went to the cows, and to the *hill*.", 1.0, 1.36, 1.01, gap=.9)],
 [N("b1", "High above the clouds, Indra was *watching*.", .92, 1.4, .97, gap=.6),
  I("b2", "They have forgotten ME... for the words of a *child*?", .93, 1.5, .92, 1.12, gap=.7),
  N("b3", "His pride burned. He called the clouds of destruction, the ones kept for the *end* of the world.", .98, 1.42, .98, gap=.5),
  I("b4", "Go! Wash that village *away*!", 1.0, 1.5, .92, 1.14, gap=.9)],
 [N("c1", "The sky over Vraja turned *black*.", .9, 1.42, .97, gap=.6),
  N("c2", "Then came the rain! Thick as pillars. Hail! Thunder! A wind that tore at the *trees*!", 1.1, 1.48, 1.02, 1.06, gap=.4),
  N("c3", "The fields became a *lake*. The cows shivered, bending over their calves to keep them dry.", 1.04, 1.42, gap=.45),
  N("c4", "The people ran to the one they *trusted*.", 1.06, 1.42, 1.01, gap=.35),
  N("c5", "Krishna! Krishna! *Save* us!", 1.06, 1.5, 1.03, 1.1, gap=.8),
  N("c6", "The boy looked up at the storm. He was not *afraid*.", .93, 1.38, .98, gap=.6),
  N("c7", "He walked to the foot of Govardhana hill. He bent down...", .92, 1.38, .98, gap=1.1),
  N("c8", "and he *lifted* it.", .86, 1.46, .97, 1.06, gap=1.1),
  N("c9", "The whole mountain. With one hand. As easily as a child picks up a *mushroom*.", .95, 1.42, 1.0, gap=.6),
  K("c10", "Come. All of you. Bring the cows. Do not be afraid... it will not *fall*.", .9, 1.38, 1.04, 1.1, gap=.7),
  N("c11", "One by one, they stepped under the mountain. Mothers. Children. Old men. Every cow, and every *calf*.", 1.0, 1.38, gap=.5),
  N("c12", "Outside, the storm *roared*. Inside, it was dry.", .95, 1.42, .99, gap=.9)],
 [N("d1", "One day *passed*. Then two. Then three.", .92, 1.36, .98, gap=.5),
  N("d2", "Krishna did not eat. He did not drink. He simply stood there, holding it *up*.", .94, 1.4, .99, gap=.6),
  N("d3", "For seven days and seven nights, the rain *fell*.", .95, 1.42, .98, gap=.4),
  N("d4", "And for seven days and seven nights, the mountain did not *shake*.", .93, 1.44, 1.0, gap=.9),
  N("d5", "At last, even the clouds had nothing *left*.", .92, 1.38, .98, gap=.5),
  N("d6", "The king of heaven stared down, *astonished*.", .95, 1.42, 1.0, gap=.5),
  N("d7", "All his thunder... could not move one small boy's *hand*.", .9, 1.44, .98, gap=.7),
  N("d8", "His pride was *broken*. He called the clouds back.", .9, 1.4, .97, gap=1.0)],
 [N("e1", "The sun came *out*. The waters went down.", 1.0, 1.4, 1.02, gap=.5),
  K("e2", "You can go home now. The storm is *over*.", .92, 1.36, 1.05, gap=.6),
  N("e3", "When the last calf had walked out, Krishna set the mountain down... *exactly* where it had stood.", .96, 1.4, gap=.5),
  N("e4", "The villagers hugged him, laughing and *crying*.", 1.02, 1.42, 1.02, gap=.6),
  N("e5", "And Indra himself came down from heaven. The king of the gods bowed his head before the boy, and asked to be *forgiven*.", .93, 1.4, .98, gap=1.0)],
 [N("m1", "Power that needs to be feared... is *weak*.", .92, 1.38, gap=.4),
  N("m2", "Real strength is a hand held over those who *depend* on you.", .92, 1.4, .98, gap=.8),
  N("m3", "Who has held a mountain over *you*?", .94, 1.42, 1.01, gap=.3)],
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

