# "The Legend of the Poinsettia" (Christmas legend from Mexico: Pepita and the Flores de Noche Buena). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24
VOICE = {"N": NARR, "P": "am_puck", "G": "bf_lily", "V": "bf_emma"}   # P Pedro (a boy), G Pepita (a girl), V a woman of the village
IPA = {"Pepita": "pɛpˈiːtə", "Pedro": "pˈeɪdɹoʊ", "poinsettia": "pɔɪnsˈɛtiə", "Flores de Noche Buena": "flˈɔːɹɛs deɪ nˈoʊtʃeɪ bwˈeɪnə", "Mexican": "mˈɛksɪkən", "Mexico": "mˈɛksɪkoʊ"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
P = lambda id, text, speed=1.0, drama=1.46, lift=1.05, gain=1.1, gap=.5: (id, text, "P", D(speed, drama, lift, gain, gap))
G = lambda id, text, speed=.98, drama=1.48, lift=1.06, gain=1.1, gap=.5: (id, text, "G", D(speed, drama, lift, gain, gap))
V = lambda id, text, speed=1.04, drama=1.48, lift=1.0, gain=1.0, gap=.5: (id, text, "V", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "She walked into church on Christmas Eve... holding a bunch of *weeds*.", 1.02, 1.42, 1.02, gap=.4), N("h2", "People *stared*.", .95, 1.42, gap=.4),
  N("h3", "Then those weeds did something *no* *one* could explain.", .94, 1.42, .98, gap=.7)],
 [N("a1", "This is the legend of the *poinsettia*, an old Christmas tale from *Mexico*.", 1.05, 1.3, gap=.45),
  N("a2", "Long ago, in a small Mexican village, lived a girl named *Pepita*.", 1.0, 1.34, gap=.4),
  N("a3", "Her family was *poor*. Some nights, there was barely enough to eat.", .95, 1.36, .98, gap=.5),
  N("a4", "And tonight was *Christmas* *Eve*.", .96, 1.4, 1.01, gap=.45),
  N("a5", "The church *bells* rang. Every family walked to the church, carrying a *gift* for the Christ child.", 1.03, 1.36, gap=.4),
  N("a6", "Baskets of *fruit*.", 1.06, 1.38, gap=.3), N("a6b", "Tall white *candles*.", 1.06, 1.38, 1.01, gap=.3), N("a6c", "Bright woven *cloth*.", 1.04, 1.38, gap=.6),
  N("a7", "Pepita looked down at her own *hands*.", .92, 1.38, .98, gap=.7), N("a8", "*Empty*.", .86, 1.36, .96, gap=1.0)],
 [N("b1", "She walked slowly, far behind the others, with her cousin *Pedro*.", .97, 1.34, gap=.4), N("b2", "A *tear* rolled down her cheek.", .92, 1.36, .98, gap=.5),
  P("p1", "Pepita, why are you *crying*?", .98, 1.44, 1.05, gap=.5), G("g1", "I have *nothing* to give Him. Nothing at all.", .92, 1.46, 1.04, gap=.7),
  N("b3", "Pedro thought for a moment. Then he said something she would never *forget*.", .96, 1.36, gap=.6),
  P("p2", "Even the *smallest* gift, given with love, will be *enough* in His eyes.", .9, 1.44, 1.04, gap=.9),
  N("b4", "Pepita looked around. By the side of the road grew a patch of tall green *weeds*.", 1.0, 1.36, gap=.45),
  N("b5", "Dusty. Plain. The kind nobody *notices*.", .9, 1.36, .98, gap=.5),
  N("b6", "She knelt down, and gathered a *handful*.", .98, 1.36, gap=.45), N("b6b", "The leaves were rough. The stems were *bent*.", .94, 1.36, .98, gap=.5), N("b7", "It was all she *had*.", .88, 1.38, .97, gap=1.0)],
 [N("c1", "Inside, the church glowed with a hundred *candles*.", .98, 1.38, 1.01, gap=.4), N("c2", "Fine gifts lay piled around the *manger*.", 1.0, 1.36, gap=.4), N("c2b", "One by one, the villagers knelt, and set down their *offerings*.", 1.0, 1.34, gap=.5),
  N("c3", "Pepita walked up the aisle with her weeds... and the *whispers* began.", .96, 1.4, .98, gap=.45),
  V("v1", "*Weeds*? She brings *weeds*?", 1.04, 1.5, 1.02, gap=.6),
  N("c4", "Her face burned. Her hands *shook*.", .98, 1.4, gap=.45), N("c5", "But she remembered Pedro's words... and kept *walking*.", .96, 1.38, gap=.6),
  N("c6", "She knelt, and laid the weeds beside the manger, as gently as if they were *roses*.", .93, 1.38, .98, gap=.6),
  G("g2", "It is all I have. But I give it with *all* my heart.", .88, 1.46, 1.04, gap=.9),
  N("c8", "For a moment... *nothing*.", .86, 1.36, .96, gap=1.2)],
 [N("d1", "Then the top leaf turned *red*.", .9, 1.44, 1.0, gap=.6), N("d2", "Then another. And *another*.", 1.02, 1.44, 1.02, gap=.45),
  N("d3", "Every weed burst open into a blazing, star-shaped *flower*!", 1.04, 1.5, 1.03, 1.06, gap=.8),
  N("d3b", "Red as *fire*. Bright as a *star*.", .9, 1.44, 1.0, gap=.8),
  N("d4", "The whispers *stopped*.", .88, 1.38, .97, gap=.7),
  N("d5", "The whole church stood in *silence*, staring at the brightest gift of all.", .94, 1.38, gap=.6),
  N("d6", "The girl with nothing had brought a *miracle*.", .9, 1.42, .99, gap=1.0)],
 [N("e1", "From that night on, the people of Mexico called them *Flores de Noche Buena*...", .97, 1.36, gap=.35), N("e1b", "the Flowers of the *Holy* *Night*.", .92, 1.4, 1.0, gap=.6),
  N("e2", "And every December, on hillsides across Mexico, those plain green leaves still turn *red*.", 1.0, 1.36, gap=.55),
  N("e3", "Today, the world knows that flower as the *poinsettia*.", .98, 1.36, gap=.45),
  N("e4", "It brightens millions of homes every *Christmas*.", 1.0, 1.38, 1.01, gap=.55),
  N("e5", "And it all began with a handful of *weeds*.", .9, 1.4, .98, gap=1.0)],
 [N("m1", "Pepita had no money, no candles, no *cloth*.", .95, 1.36, gap=.45), N("m2", "What she had was *love*. The one gift nobody else could carry in.", .92, 1.4, .99, gap=.7),
  N("m3", "A gift is not measured by its *price*.", .92, 1.36, gap=.4), N("m4", "It is measured by the *heart* that gives it.", .9, 1.42, 1.0, gap=.8),
  N("m5", "What is the best gift *you* ever received?", .95, 1.42, 1.01, gap=.3)],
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
