# "Why Did Rama Eat 1 Old Woman's Half-Eaten Berries?" (Shabari; Valmiki Ramayana, Aranya Kanda 74 for her wait, later tellings for the tasted berries). Narrator + three character voices, every line directed (tools/voice.py).
# each line: (id, text with *key words* marked, who, direction). Names are spoken from phonemes (IPA). The picture finds lines by id, not by number.
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools')); sys.path.insert(0, os.environ.get("MF_TOOLS", "/home/claude/mindfuel/tools")); from voice import widen_pitch, _trim
KD = os.environ.get("KOKORO_DIR", os.path.expanduser("~/models/kokoro")); k = Kokoro(f"{KD}/kokoro.onnx", f"{KD}/voices.bin"); os.makedirs("audio", exist_ok=True)
NARR = sys.argv[1] if len(sys.argv) > 1 else "af_bella"; FPS = 24
VOICE = {"N": NARR, "Q": "bf_emma", "M": "am_onyx", "R": "bm_george"}   # Q Shabari, M the sage Matanga, R Rama (rare, slow, dignified)
IPA = {"Ramayana": "ɹɑːmˈɑːjənə", "Valmiki": "vɑːlmˈiːki", "Shabari": "ʃˈʌbəɹi", "Matanga": "mətˈʌŋɡə", "Pampa": "pˈʌmpɑː", "Lakshmana": "lˈʌkʃmənə", "Rama": "ɹˈɑːmə"}
D = lambda speed=1.0, drama=1.33, lift=1.0, gain=1.0, gap=.4: dict(speed=speed, drama=drama, lift=lift, gain=gain, gap=gap)
N = lambda id, text, *a, **kw: (id, text, "N", D(*a, **kw))
Q = lambda id, text, speed=.96, drama=1.44, lift=.99, gain=1.1, gap=.6: (id, text, "Q", D(speed, drama, lift, gain, gap))
M = lambda id, text, speed=.88, drama=1.36, lift=.93, gain=1.1, gap=.7: (id, text, "M", D(speed, drama, lift, gain, gap))
R = lambda id, text, speed=.86, drama=1.3, lift=.94, gain=1.08, gap=.8: (id, text, "R", D(speed, drama, lift, gain, gap))
S = [
 [N("h1", "An old woman bit into a *berry*.", 1.0, 1.42, 1.01, gap=.35),
  N("h2", "Then she gave that same berry... to *Rama*.", .95, 1.44, 1.0, gap=.45),
  N("h3", "His brother *stared*. Bitten food... for a prince?", 1.0, 1.44, 1.02, gap=.4),
  N("h4", "But Rama *ate* it. Why?", .94, 1.44, .99, gap=.7)],
 [N("a1", "This is the story of *Shabari*, from the Ramayana.", 1.04, 1.3, gap=.35),
  N("a1b", "Valmiki tells of her long wait. The tasted berries come from later tellings, loved all over *India*.", 1.05, 1.3, gap=.5),
  N("a2", "Shabari was a woman of the *forest*.", .98, 1.34, gap=.4),
  N("a2b", "She had no learning and no riches. Only a willing *heart*.", .98, 1.36, gap=.5),
  N("a3", "She came to the hermitage of the sage *Matanga*, beside the lake called Pampa.", 1.0, 1.34, gap=.4),
  N("a4", "For many years, she *served* her teacher.", .98, 1.34, gap=.7),
  N("a4b", "She fetched water. She gathered wood. She asked for *nothing*.", 1.02, 1.38, gap=.8),
  N("a5", "Then came the old sage's last *day*.", .9, 1.38, .97, gap=.4), N("a5b", "Shabari *wept*.", .88, 1.4, .97, gap=.8),
  M("a6", "Do not weep, Shabari. One day... Rama himself will come to this *door*.", .88, 1.38, .93, gap=.6),
  M("a7", "*Wait* for him.", .84, 1.36, .93, gap=1.0),
  N("a8", "Then the old sage was *gone*.", .9, 1.38, .97, gap=.6), N("a8b", "And Shabari *waited*.", .9, 1.4, .98, gap=.9)],
 [N("b1", "Every morning, she took her stick and walked into the *forest*.", 1.04, 1.36, 1.01, gap=.35),
  N("b2", "She picked wild berries. And she *tasted* every one!", 1.04, 1.42, 1.02, gap=.4),
  N("b3", "*Sour*? She threw it away.", 1.06, 1.44, 1.02, gap=.35),
  N("b3b", "*Sweet*? Into the basket... for Rama.", .98, 1.42, 1.0, gap=.6),
  Q("b4", "He may come *today*.", .96, 1.46, 1.0, gap=.7),
  N("b5", "She laid fresh *flowers* along the path.", 1.0, 1.36, gap=.5),
  N("b6", "She watched that path until *dark*.", .94, 1.38, .98, gap=.5), N("b6b", "No one *came*.", .88, 1.4, .97, gap=.9),
  N("b7", "Next *morning*.", 1.06, 1.4, 1.02, gap=.25), N("b7b", "*Berries*.", 1.08, 1.44, 1.02, gap=.22), N("b7c", "*Flowers*.", 1.08, 1.44, 1.02, gap=.22), N("b7d", "The *path*.", 1.04, 1.44, 1.0, gap=.6),
  N("b8", "Seasons *passed*.", .96, 1.38, gap=.4), N("b8b", "Then *years*.", .94, 1.4, .99, gap=.4), N("b8c", "Then *more* years.", .9, 1.42, .98, gap=.8),
  N("b8d", "The young woman of the forest grew *old*.", .92, 1.38, .98, gap=.6),
  N("b9", "Her back *bent*. Her steps grew slow.", .92, 1.38, .98, gap=.6),
  N("b10", "But every single morning, she said the *same* words.", .96, 1.4, gap=.5),
  Q("b11", "He may come *today*.", .9, 1.44, .97, gap=1.1)],
 [N("c1", "Then, one morning... two strangers came up the *path*.", .9, 1.42, .99, gap=.5),
  N("c2", "Bows on their shoulders. Hair tied like *hermits*.", 1.0, 1.38, gap=.7),
  N("c2b", "Shabari's heart stood *still*.", .9, 1.42, .98, gap=.8),
  Q("c3", "Rama...? Is it truly *you*?", .86, 1.48, 1.0, 1.12, gap=.8),
  R("c4", "It is, Shabari. I have *come*.", .84, 1.3, .94, gap=1.0),
  N("c4b", "A lifetime of waiting... and he was *here*.", .9, 1.42, .99, gap=.8),
  N("c5", "Her old hands *shook*. She had one thing to give. Her berries.", .96, 1.4, .99, gap=.5),
  N("c6", "But what if one was *sour*? So she bit each one first!", 1.04, 1.44, 1.02, gap=.4),
  N("c6b", "*Sour*! Away it went.", 1.08, 1.46, 1.02, gap=.35),
  N("c6c", "She bit *another*.", .96, 1.42, 1.0, gap=.5),
  Q("c7", "This one is *sweet*! Eat, my Rama.", .94, 1.48, 1.01, 1.12, gap=.8),
  N("c8", "Lakshmana *stared*. Food already bitten... for a prince?", 1.0, 1.44, 1.01, gap=.9),
  N("c9", "But Rama took the bitten berry... and *ate* it.", .88, 1.42, .98, gap=1.0),
  R("c10", "Taste one, brother. Then you will *know*.", .85, 1.3, .94, gap=.9),
  N("c10b", "Lakshmana bowed his *head*.", .92, 1.38, .98, gap=.7),
  N("c11", "He ate another. And another. Until the basket was *empty*.", 1.0, 1.42, 1.0, gap=.6),
  N("c12", "No feast in any palace had ever tasted so *sweet*.", .92, 1.4, .99, gap=.9),
  N("c13", "Shabari's eyes filled with tears. Her long wait was *over*.", .9, 1.4, .98, gap=1.0)],
 [N("m1", "Shabari had no gold. No feast. Only wild *berries*.", .95, 1.38, gap=.4),
  N("m1b", "But she tasted every one... so that he would get only the *sweet*.", .93, 1.4, .99, gap=.5),
  N("m2", "That is why Rama ate them *all*.", .92, 1.4, .98, gap=.8),
  N("m3", "A gift is not measured by its *price*.", .92, 1.36, gap=.4), N("m4", "It is measured by the *love* in it.", .9, 1.42, 1.0, gap=.8),
  N("m5", "Who has loved *you* like that?", .94, 1.42, 1.01, gap=.3)],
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
