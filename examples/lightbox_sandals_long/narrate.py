# "The Sandals on the Throne" (Ramayana, Ayodhya Kanda: Bharata and Rama's sandals). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "bm_fable"; FPS = 24
VOICE = {"N": NARR, "B": "am_michael", "K": "bf_emma", "R": "bm_george"}
IPA = {"Ramayana": "ɹɑːmˈɑːjənə", "Valmiki": "vɑːlmˈiːki", "Ayodhya": "əjˈoʊdjə", "Dasharatha": "dˌʌʃəɹˈʌθə", "Rama": "ɹˈɑːmə", "Kaikeyi": "kaɪkˈeɪji", "Bharata": "bˈʌɹətə", "Chitrakuta": "tʃˌɪtɹəkˈuːtə", "Nandigrama": "nˌʌndiɡɹˈɑːmə"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
B = lambda id, text, speed=.98, drama=1.46, lift=1.0, gain=1.1, gap=.5: (id, text, "B", D(speed, drama, lift, gain, gap))
K = lambda id, text, speed=1.04, drama=1.48, lift=1.03, gain=1.1, gap=.6: (id, text, "K", D(speed, drama, lift, gain, gap))
R = lambda id, text, speed=.86, drama=1.3, lift=.95, gain=1.08, gap=.7: (id, text, "R", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "What would you do with a *throne* that was never yours?", 1.02, 1.42, 1.01, gap=.4), N("h2", "One prince put a pair of *sandals* on it...", .96, 1.42, gap=.3),
  N("h3", "and slept on the *ground* for fourteen years.", .92, 1.4, .98, gap=.7)],
 [N("a1", "This is from the *Ramayana*, as the poet Valmiki told it.", 1.05, 1.3, gap=.4), N("a2", "In Ayodhya, old King Dasharatha chose his eldest son, *Rama*, to be king.", 1.03, 1.34, gap=.45),
  N("a3", "But Queen Kaikeyi held the king to an old *promise*. Two wishes.", .98, 1.4, .99, gap=.5), N("a4", "The *throne*... for her own son, Bharata.", .95, 1.42, gap=.45),
  N("a5", "And for Rama? Fourteen years in the *forest*.", .92, 1.42, .97, gap=.8), N("a6", "Rama did not argue. He kept his father's *word*, and walked away.", .97, 1.35, gap=.6),
  N("a7", "The old king's heart *broke*. Soon after, he died of grief.", .88, 1.3, .95, gap=1.0)],
 [N("b1", "And Bharata? He knew *nothing*.", 1.0, 1.42, 1.01, gap=.4), N("b2", "He was far away, in his grandfather's kingdom.", 1.06, 1.33, gap=.4),
  N("b3", "He came home to a *silent* city.", .92, 1.35, .97, gap=.6), N("b4", "His father... gone. His brother... *gone*.", .88, 1.35, .96, gap=.8),
  N("b5", "His mother met him with a *smile*.", 1.0, 1.38, gap=.35), K("k1", "The *kingdom* is yours, my son!"),
  N("b6", "Bharata stepped *back*.", .92, 1.35, .98, gap=.6), B("q1", "Mine?", .9, 1.45, 1.03, gap=.45), B("q2", "This throne belongs to *Rama*.", .92, 1.45, .98, gap=.4), B("q3", "I will *not* sit on it.", .88, 1.48, .97, gap=.9)],
 [N("c1", "The ministers begged him to take the *crown*. He refused.", 1.04, 1.36, gap=.45), N("c2", "Instead, he marched into the forest, with the whole *army* behind him.", 1.08, 1.42, 1.01, gap=.4),
  N("c3", "Not to fight. To bring his brother *home*.", .95, 1.4, gap=.7), N("c4", "On the hill of Chitrakuta, he *found* him.", .96, 1.38, gap=.5),
  N("c5", "Bharata fell at Rama's *feet*.", .93, 1.38, .98, gap=.45), B("q4", "Come back! The kingdom is *yours*. Take it!", 1.04, 1.5, 1.03, 1.12, gap=.6),
  N("c6", "Rama lifted him up.", .95, 1.3, gap=.5), R("r1", "Our father gave his *word*. I will keep it."),
  N("c7", "Bharata begged. Rama would not *turn* *back*.", .93, 1.36, .97, gap=1.1)],
 [N("d1", "Then Bharata did something *no* *one* expected.", .9, 1.42, gap=.9), N("d2", "He set down a pair of wooden *sandals*, trimmed with gold.", .97, 1.38, gap=.5),
  B("q5", "Step on these, *brother*.", .9, 1.42, .99, gap=.6), N("d3", "Rama did.", .9, 1.3, gap=.6),
  N("d4", "And Bharata lifted the sandals... onto his own *head*.", .9, 1.42, gap=.8),
  B("q6", "For fourteen years, *these* will rule Ayodhya. I will only serve them.", .95, 1.46, gap=.55),
  B("q7", "And if you are not home the day those years end... I will walk into the *fire*.", .9, 1.48, .96, gap=1.0),
  N("d5", "Rama answered softly.", .92, 1.3, .98, gap=.5), R("r2", "So be it.", .82, 1.28, .94, gap=1.1)],
 [N("e1", "Bharata never moved into the *palace*.", .98, 1.36, gap=.45), N("e2", "In the village of Nandigrama, he set the sandals on the *throne*,", 1.0, 1.36, gap=.3),
  N("e3", "and held the royal *canopy* over them.", .96, 1.38, gap=.6), N("e4", "He wore *bark*. He ate roots and fruit.", 1.0, 1.35, gap=.4), N("e5", "He slept on the bare *ground*.", .93, 1.35, .97, gap=.6),
  N("e6", "And every matter of the kingdom, he reported first... to a pair of *sandals*.", .96, 1.42, gap=.9),
  N("n1", "One year.", 1.0, 1.35, gap=.4), N("n2", "Five.", .98, 1.38, gap=.4), N("n3", "Ten.", .95, 1.4, .99, gap=.45), N("n4", "*Fourteen*.", .9, 1.42, .97, gap=1.0),
  N("e7", "And when the last year ended... Rama came *home*.", .92, 1.48, 1.01, 1.05, gap=.7),
  N("e8", "Bharata knelt, and slipped the sandals back onto his brother's *feet*.", .93, 1.38, gap=.7),
  N("e9", "He had guarded a kingdom for fourteen years... and never once called it *his*.", .9, 1.4, .98, gap=1.0)],
 [N("m1", "Anyone can *take* what is handed to them.", .95, 1.35, gap=.5), N("m2", "It takes *greatness* to guard what belongs to another... and give it back.", .9, 1.4, .98, gap=.8),
  N("m3", "What would *you* have done with that throne?", .92, 1.42, 1.0, gap=.3)],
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
