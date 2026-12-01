"""Expressive narration with a Kokoro preset voice.

A preset voice has no emotion control, so the feeling comes from four things we do control:
the words and punctuation, the speed of each line, the silence around it, and how far the pitch moves.
speak() handles the last three; the script handles the first.
"""
import numpy as np

def _trim(a, sr):
    nz = np.where(np.abs(a) > .004)[0]
    return a[max(0, nz[0] - 1500): nz[-1] + 2400] if len(nz) else a

def widen_pitch(a, sr, drama=1.35, lift=1.0):
    """Stretch the pitch movement around the speaker's median (drama 1.0 = unchanged, keep it <= 1.5)."""
    if abs(drama - 1) < .02 and abs(lift - 1) < .01: return a
    import pyworld as pw
    x = a.astype(np.float64); f0, t = pw.harvest(x, sr); v = f0 > 0
    if v.sum() < 5: return a
    sp, ap = pw.cheaptrick(x, f0, t, sr), pw.d4c(x, f0, t, sr)
    med = np.exp(np.mean(np.log(f0[v]))); f1 = f0.copy(); f1[v] = np.clip(med * lift * (f0[v] / med) ** drama, 55, 520)
    y = pw.synthesize(f1, sp, ap, sr).astype(np.float32)
    return y * (np.abs(a).max() / (np.abs(y).max() + 1e-9))

def speak(k, text, voice, speed=1.0, drama=1.35, lift=1.0, gain=1.0):
    """One line. speed: .88 for a reveal, 1.12 for action. drama: 1.2 calm, 1.35 normal, 1.5 peak. lift: 1.04 raises the voice (a shout, a question), .96 lowers it (a threat, grief)."""
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us")
    a = widen_pitch(_trim(a.astype(np.float32), sr), sr, drama, lift)
    return (a * gain).astype(np.float32), sr
