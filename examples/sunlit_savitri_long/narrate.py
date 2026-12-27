# "The Princess Who Followed Death" (Savitri and Satyavan; Mahabharata, Vana Parva, Pativrata-mahatmya). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 30
VOICE = {"N": NARR, "S": "bf_emma", "Y": "bm_george", "R": "am_michael"}   # S Savitri (steady, a hero); Y Yama, lord of the dead (deep, slow, dignified); R the sage Narada
IPA = {"Mahabharata": "mˌʌhɑːbˈɑːɹətə", "Savitri": "sˈɑːvɪtɹi", "Satyavan": "sˈʌtjəvˌɑːn", "Narada": "nˈɑːɹədə", "Yama": "jˈʌmə"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
S_ = lambda id, text, speed=.95, drama=1.42, lift=1.0, gain=1.08, gap=.6: (id, text, "S", D(speed, drama, lift, gain, gap))
Y = lambda id, text, speed=.88, drama=1.36, lift=.92, gain=1.1, gap=.7: (id, text, "Y", D(speed, drama, lift, gain, gap))
R = lambda id, text, speed=.93, drama=1.4, lift=.97, gain=1.08, gap=.6: (id, text, "R", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "A princess once followed *Death* himself.", 1.0, 1.44, 1.01, gap=.3),
  N("h2", "He had taken her husband. He told her to turn back. She kept *walking*... and she kept talking.", 1.0, 1.42, gap=.4),
  N("h3", "How did she win a life back... from the god of *death*?", .94, 1.42, .99, gap=.7)],
 [N("a1", "This story is told in the *Mahabharata*.", 1.04, 1.3, gap=.35),
  N("a2", "Princess *Savitri* was so bright, and so wise, that no prince dared to ask for her hand.", 1.0, 1.34, 1.01, gap=.4),
  N("a3", "So her father, the king, told her: Go. Find your *own* husband.", 1.0, 1.36, gap=.4),
  N("a4", "She passed palaces and cities. And she chose... a young man cutting wood in a *forest*.", 1.02, 1.36, gap=.4),
  N("a5", "His name was Satyavan. The son of a *blind* king, who had lost his kingdom, and now lived in a hut.", 1.0, 1.34, gap=.5),
  N("a6", "At court, the sage Narada heard the name. His face turned *grave*.", .95, 1.38, .98, gap=.6),
  R("a7", "He is good. He is brave. But one year from today... Satyavan will *die*.", .9, 1.42, .96, gap=.8),
  N("a8", "Her father begged her to choose *again*.", 1.0, 1.38, gap=.5),
  S_("a9", "I have chosen. A heart is given only *once*.", .92, 1.42, 1.0, gap=.9)],
 [N("b1", "So Savitri married him. She put away her jewels, and lived in the forest, in *bark* and plain red cloth.", 1.02, 1.34, 1.01, gap=.4),
  N("b2", "She was happy. But she never told him. And every night, she *counted* the days.", .95, 1.38, .98, gap=.5),
  N("b3", "When only three were left, she stopped eating. Three days and three nights, she fasted and *prayed*.", .96, 1.38, .98, gap=.6),
  N("b4", "On the last morning, Satyavan picked up his *axe*.", .98, 1.36, gap=.4),
  S_("b5", "Today... I am coming *with* you.", .93, 1.4, 1.0, gap=.6),
  N("b6", "He cut wood. He laughed. Then he stopped... and held his *head*.", 1.0, 1.4, gap=.5),
  N("b7", "It ached. He lay down, with his head in her *lap*...", .9, 1.38, .97, gap=1.0),
  N("b8", "and he did not move *again*.", .86, 1.4, .95, gap=1.2)],
 [N("c1", "A shadow fell across them. Savitri looked *up*.", .93, 1.42, .97, gap=.6),
  N("c2", "A tall figure stood there. Dark, crowned, robed in red... a *noose* in his hand.", .92, 1.42, .97, gap=.6),
  Y("c3", "I am Yama, lord of the dead. His time is *over*.", .87, 1.36, .92, gap=.8),
  N("c4", "He drew out Satyavan's life, no bigger than a thumb, and walked away... toward the *south*.", .94, 1.4, .98, gap=.7),
  N("c5", "Savitri laid her husband down, gently. And she *followed*.", .93, 1.42, 1.0, gap=.7),
  Y("c6", "Turn back, Savitri. No one living may walk this *road*.", .88, 1.38, .92, gap=.7),
  S_("c7", "Where my husband goes, I go. And they say seven steps together make two people *friends*. We have walked more than seven.", .96, 1.42, 1.0, gap=.7),
  N("c8", "Yama stopped. Her words *pleased* him.", .93, 1.38, gap=.5),
  Y("c9", "Ask for a gift. Anything... except his *life*.", .88, 1.36, .92, gap=.6),
  S_("c10", "Then give my husband's father his *eyes*.", .95, 1.42, 1.01, gap=.5),
  N("c11", "Granted. She kept walking, and her words were wise. So he gave another: the old king's *kingdom*, returned.", 1.02, 1.38, gap=.4),
  N("c12", "And another. A hundred sons for her own *father*.", 1.02, 1.38, 1.01, gap=.5),
  N("c13", "Still she walked beside him. And Yama, moved, offered a *fourth* gift.", .96, 1.38, .99, gap=.6),
  S_("c14", "Then grant me children of my own... Satyavan's *children*.", .92, 1.42, 1.0, gap=.6),
  Y("c15", "Granted. Now go *home*.", .88, 1.36, .92, gap=1.1),
  N("c16", "Savitri stopped. And she *smiled*.", .9, 1.4, 1.0, gap=.9),
  S_("c17", "Lord, you never break your word. But how can I have his children... if you take him *away*?", .92, 1.44, 1.01, gap=1.2),
  N("c18", "The god of death stood *silent*.", .88, 1.38, .96, gap=1.0),
  N("c19", "Then, slowly... he loosened the *noose*.", .86, 1.42, .98, gap=.9),
  Y("c20", "You have won, Savitri. He is *yours*. Live long, together.", .87, 1.38, .93, gap=1.0)],
 [N("d1", "In the forest, Satyavan opened his *eyes*.", .95, 1.42, 1.02, gap=.5),
  N("d2", "He asked if he had been *dreaming*.", 1.0, 1.38, 1.01, gap=.5),
  N("d3", "They walked home in the dark. And at the hut, his father came out to meet them... *seeing* them.", .96, 1.42, 1.0, gap=.6),
  N("d4", "By morning, messengers arrived. The kingdom was his *again*.", 1.0, 1.4, 1.02, gap=.6),
  N("d5", "Death kept every promise... because one woman would not stop *walking*.", .92, 1.42, .99, gap=1.0)],
 [N("m1", "Love does not win by *force*.", .92, 1.38, gap=.4),
  N("m2", "It wins by staying one more step, when everyone says turn *back*.", .92, 1.4, .98, gap=.8),
  N("m3", "Who would *you* walk that far for?", .94, 1.42, 1.01, gap=.3)],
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

