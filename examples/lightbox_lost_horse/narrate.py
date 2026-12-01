# "The Old Man Who Lost His Horse" (China, from the Huainanzi). Narrator + two character voices, every line directed (see tools/voice.py).
# each line: (spoken text, caption or None for the same, direction dict)
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import speak
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; OLD, NEIGH, FPS = "bm_george", "am_puck", 24
SAY = {"Huainanzi": "Why-nahn-zuh"}
O = lambda text, **d: (text, "“" + text + "”", dict(dict(voice=OLD, speed=.88, drama=1.4, lift=.93, gain=1.1, gap=.5), **d))
P = lambda text, **d: (text, "“" + text + "”", dict(dict(voice=NEIGH, speed=1.06, drama=1.5, lift=1.05, gain=1.1, gap=.6), **d))
S = [
 [("What if the worst thing that happened to you this year...", None, dict(speed=.96, drama=1.35, gap=.35)), ("is the thing that saves your life?", None, dict(speed=.9, drama=1.4, lift=.97, gap=.9)),
  ("An old man lost his best horse.", None, dict(speed=1.0, drama=1.35, gap=.45)), ("And he refused to call it bad luck.", None, dict(speed=.92, drama=1.4, lift=.97, gap=.7))],
 [("This tale is more than two thousand years old.", None, dict(speed=1.0, drama=1.3, gap=.4)), ("It comes from China, from a book called the Huainanzi.", None, dict(speed=.97, drama=1.3, gap=.6)),
  ("Near the northern frontier, there lived an old man and his son.", None, dict(speed=1.0, drama=1.33, gap=.4)), ("They raised horses. And a good horse was a family's fortune.", None, dict(speed=.98, drama=1.35, gap=.7))],
 [("One night, for no reason at all... their finest horse broke loose.", None, dict(speed=.95, drama=1.4, lift=.98, gap=.4)), ("It ran. Across the border. Into the land of the nomads.", None, dict(speed=1.08, drama=1.45, lift=1.02, gap=.5)),
  ("Gone.", None, dict(speed=.85, drama=1.3, lift=.95, gap=1.0)), ("In the morning, the neighbours came running.", None, dict(speed=1.07, drama=1.35, gap=.35)),
  P("Your best horse! Gone! What terrible luck!"), ("The old man looked at the empty field.", None, dict(speed=.92, drama=1.3, lift=.98, gap=.7)),
  O("Bad luck?", lift=.96), O("Who can say?", gap=.45), O("This may turn out to be a blessing.", speed=.86, gap=.8), ("The neighbours shook their heads, and went home.", None, dict(speed=1.0, drama=1.3, gap=.6))],
 [("Months went by. The field stayed empty.", None, dict(speed=.92, drama=1.3, gap=.8)), ("Then, one morning... hoofbeats.", None, dict(speed=.95, drama=1.4, gap=.5)),
  ("The horse had come home!", None, dict(speed=1.08, drama=1.5, lift=1.04, gain=1.06, gap=.5)), ("And it was not alone.", None, dict(speed=.9, drama=1.4, lift=.98, gap=.5)),
  ("Behind it ran a string of fine horses from the nomads' land.", None, dict(speed=1.06, drama=1.45, lift=1.02, gap=.6)), ("The neighbours hurried back, all smiles.", None, dict(speed=1.05, drama=1.35, gap=.35)),
  P("What wonderful luck! You are a rich man now!", lift=1.07), ("The old man did not smile.", None, dict(speed=.9, drama=1.3, lift=.97, gap=.7)),
  O("Good luck?", lift=.96), O("Who can say?", gap=.45), O("This may turn out to be a disaster.", speed=.85, lift=.91, gap=1.0)],
 [("His son loved the new horses.", None, dict(speed=1.0, drama=1.35, gap=.35)), ("He rode them every day. Faster... and faster...", None, dict(speed=1.1, drama=1.45, lift=1.03, gap=.45)),
  ("Until one day, he fell.", None, dict(speed=.87, drama=1.35, lift=.96, gap=.9)), ("His thigh bone was broken. He would never walk straight again.", None, dict(speed=.91, drama=1.3, lift=.95, gap=.8)),
  ("Once more, the neighbours came.", None, dict(speed=.98, drama=1.3, gap=.4)), P("Your son! Lame for life! What a cruel misfortune!", speed=1.0, lift=1.02),
  ("And once more, the old man answered.", None, dict(speed=.93, drama=1.3, gap=.6)),
  O("Misfortune?", lift=.96), O("Who can say?", gap=.45), O("This may turn out to be a blessing.", speed=.85, gap=1.2)],
 [("One year later...", None, dict(speed=.88, drama=1.3, lift=.96, gap=1.0)), ("the nomads came pouring across the border.", None, dict(speed=1.07, drama=1.45, gap=.4)),
  ("War!", None, dict(speed=.95, drama=1.5, lift=1.03, gain=1.12, gap=.7)), ("Every strong young man took up his bow, and went to fight.", None, dict(speed=1.06, drama=1.4, gap=.7)),
  ("The battle at the border was fierce.", None, dict(speed=.98, drama=1.4, lift=.97, gap=.6)), ("Of every ten men from the frontier...", None, dict(speed=.9, drama=1.3, lift=.97, gap=.7)), ("nine never came home.", None, dict(speed=.85, drama=1.3, lift=.94, gap=1.2)),
  ("But the old man's son could not march. He could not fight.", None, dict(speed=.96, drama=1.35, gap=.5)), ("So he was left behind.", None, dict(speed=.9, drama=1.35, lift=.98, gap=.9)),
  ("Father and son... both lived.", None, dict(speed=.86, drama=1.4, lift=.98, gap=1.1))],
 [("The old book ends the story like this.", None, dict(speed=.97, drama=1.3, gap=.6)), ("Blessing turns into disaster. And disaster turns into blessing.", None, dict(speed=.9, drama=1.4, gap=.6)),
  ("The changes never end. And no one can see to the bottom of them.", None, dict(speed=.9, drama=1.35, lift=.98, gap=1.0)),
  ("So when something goes terribly wrong...", None, dict(speed=.95, drama=1.35, lift=.97, gap=.5)), ("or wonderfully right...", None, dict(speed=.97, drama=1.4, lift=1.03, gap=.6)),
  ("remember the old man.", None, dict(speed=.9, drama=1.35, gap=.8)), ("Who can say?", "", dict(speed=.85, drama=1.4, gap=.3))],
]
if os.environ.get("PH"): print(k.tokenizer.phonemize(SAY["Huainanzi"], "en-gb")); raise SystemExit
meta, sr = [], 24000
for i, sents in enumerate(S):
    parts, t, marks = [np.zeros(int(.35 * sr), np.float32)], .35, []
    for j, (text, cap, d) in enumerate(sents):
        d = dict(d); gap = d.pop("gap", .4); v = d.pop("voice", NARR); spoken = text
        for a_, b_ in SAY.items(): spoken = spoken.replace(a_, b_)
        a, sr = speak(k, spoken, v, **d)
        marks.append({"text": text, "cap": text if cap is None else cap, "who": "N" if v == NARR else ("O" if v == OLD else "P"), "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    parts.append(np.zeros(int((3.2 if i == len(S) - 1 else .2) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), [(m["who"], m["start"], m["end"]) for m in marks], flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
