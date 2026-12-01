import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); from voice import speak
import os
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro"))
k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
# each line: (spoken text, caption text or None for the same, direction dict or nothing)
# direction keys: speed, drama, lift, gain (see tools/voice.py), gap (seconds of silence after the line) and voice (a character's voice for a line of speech; the narrator's voice is the default).
# Direct every line: the default is a calm storyteller; reveals are slower and lower, action is faster, speech in quotes is louder with more pitch movement.
S = [
 [("Four of the strongest warriors alive walked up to a quiet lake.",), ("One by one, each of them fell dead.",), ("The fifth survived. And he did it without drawing a weapon.",), ("He only answered questions.",)],
 [("This story is from the Mahabharata.",), ("The five Pandava brothers were near the end of twelve years of exile in the forest.",), ("One day, chasing a deer deep into the woods, they grew desperately thirsty.",)],
 [("The eldest, Yudhishthira, sent his brother Nakula to find water.", ), ("Nakula found a clear lake.",), ("As he knelt, a voice spoke.",), ("This lake is mine. Answer my questions before you drink.", "“This lake is mine. Answer my questions before you drink.”"), ("Nakula saw no one. He drank.",), ("And he fell.",)],
 [("Sahadeva came looking for him. He heard the same voice, ignored it, and fell.",), ("Then Arjuna, the greatest archer in the world.",), ("Then Bhima, the strongest man alive.",), ("Each heard the warning. Each was too thirsty, or too proud, to listen.",)],
 [("At last, Yudhishthira came, and found his four brothers lying by the water.",), ("He was just as thirsty.",), ("But when the voice spoke, he stopped.",), ("Ask, he said. I will answer as well as I can.", "“Ask,” he said. “I will answer as well as I can.”")],
 [("A crane on the shore became a towering spirit. A Yaksha.",), ("And the questions began.",), ("What is heavier than the earth?", "“What is heavier than the earth?”"), ("A mother.", ""), ("What is higher than the sky?", "“What is higher than the sky?”"), ("A father.", ""), ("What is faster than the wind?", "“What is faster than the wind?”"), ("The mind.", ""), ("What is more numerous than blades of grass?", "“What is more numerous than blades of grass?”"), ("Our thoughts.", "")],
 [("Then the Yaksha asked: what is the greatest wonder in the world?", "Then the Yaksha asked: “What is the greatest wonder in the world?”"), ("Yudhishthira answered.",), ("Every day, people die.", "“Every day, people die."), ("And those who remain live as if they never will.", "And those who remain live as if they never will.”")],
 [("The Yaksha was pleased.",), ("Choose one brother, and I will give him back his life.", "“Choose one brother, and I will give him back his life.”"), ("Everyone would expect Arjuna or Bhima, the two who could win his kingdom back.",), ("Yudhishthira chose Nakula.",), ("My father had two wives. I am alive, a son of Kunti.", "“My father had two wives. I am alive, a son of Kunti."), ("Let a son of Madri live too. That is fair to both mothers.", "Let a son of Madri live too. That is fair to both mothers.”")],
 [("Then the Yaksha revealed who he was.",), ("Dharma, the god of righteousness, and Yudhishthira's own father.",), ("It had been a test.",), ("And because Yudhishthira chose fairness over advantage, all four brothers were given back their lives.",)],
 [("Strength did not save them. Skill did not save them.",), ("One man stopped, listened, and thought before he drank.",), ("When you are most thirsty for something,",), ("that is the moment to pause.", "")],
]
SAY = {"Yudhishthira": "Yoodhish-tira", "Nakula": "Nuh-koola", "Sahadeva": "Suh-ha-dayva", "Bhima": "Beema", "Yaksha": "Yuk-sha", "Mahabharata": "Maha-bhaarata", "Pandava": "Paandava", "Kunti": "Koontee", "Madri": "Maadree", "Dharma": "Dhurma", "Arjuna": "Arjoona"}
VOICE = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"
meta, sr, FPS = [], 24000, 24
for i, sents in enumerate(S):
    parts, t, marks = [np.zeros(int(.35 * sr), np.float32)], .35, []
    for j, tup in enumerate(sents):
        text = tup[0]; cap = tup[1] if len(tup) > 1 and tup[1] is not None else text; d = dict(tup[2]) if len(tup) > 2 else {}; spoken = text
        for a_, b_ in SAY.items(): spoken = spoken.replace(a_, b_)
        gap_ = d.pop("gap", None); a, sr = speak(k, spoken, d.pop("voice", VOICE), **d)
        marks.append({"text": text, "cap": cap, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); parts.append(a); t += len(a) / sr
        gap = gap_ if gap_ is not None else (.5 if text.endswith("?") or len(text) < 14 else .38); parts.append(np.zeros(int(gap * sr), np.float32)); t += gap
    parts.append(np.zeros(int((2.6 if i == len(S) - 1 else .5) * sr), np.float32)); audio = np.concatenate(parts)
    fr = int(np.ceil(len(audio) / sr * FPS)); audio = np.concatenate([audio, np.zeros(fr * sr // FPS - len(audio), np.float32)]); sf.write(f"audio/s{i}.wav", audio, sr); meta.append({"frames": fr, "marks": marks})
    print(i, round(fr / FPS, 2), len(marks), flush=True)
json.dump(meta, open("meta.json", "w"), indent=1); print("TOTAL", sum(m["frames"] for m in meta) / FPS, "s; words", sum(len(t[0].split()) for s_ in S for t in s_))
