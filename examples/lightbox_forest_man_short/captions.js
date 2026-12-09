'use strict';
// MindFuel captions: a few big words at a time, the key word in a highlight colour, and a short label at the top.
// In caption text, *word* marks a key word. Works on any 2D canvas context; no dependencies.
function capWords(s) { return s.split(' ').filter(Boolean).map(w => ({ w: w.replace(/\*/g, ''), hi: w.includes('*') })); }
function capChunks(s, maxc = 16) {   // -> array of chunks, each an array of {w, hi}
  const out = []; let cur = [], len = 0;
  for (const x of capWords(s)) { if (cur.length && len + 1 + x.w.length > maxc) { out.push(cur); cur = []; len = 0; } cur.push(x); len += (len ? 1 : 0) + x.w.length; }
  if (cur.length) out.push(cur);
  if (out.length > 1) { const l = out[out.length - 1], ll = l.map(x => x.w).join(' ').length, p = out[out.length - 2], pl = p.map(x => x.w).join(' ').length; if (ll < 4 && pl + 1 + ll <= maxc + 4) { out.pop(); p.push(...l); } }
  return out; }
// marks: [{start, end, cap, who}], t0: scene start. Screen time is shared out by letters; `hold` keeps the last chunk up a moment.
function capCues(marks, t0, maxc = 16, hold = .22) { const cues = []; for (const m of marks) { if (!m.cap) continue; const ch = capChunks(m.cap, maxc), n = c => c.map(x => x.w).join(' ').length, tot = ch.reduce((a, c) => a + n(c), 0); let a = t0 + m.start;
    ch.forEach((c, k) => { const d = (m.end - m.start) * n(c) / tot; cues.push({ a, b: k === ch.length - 1 ? a + d + hold : a + d, words: c, who: m.who }); a += d; }); } return cues; }
function capAt(cues, t, lead = .04) { let q = null; for (const c of cues) if (t >= c.a - lead && t < c.b) q = c; return q; }
// draw one chunk centred on (cx, cy). o: font, fill, hi, stroke, lw (outline width), maxw (scaled down only as a last resort), shadow
function capDraw(c, words, cx, cy, o = {}) { c.save(); c.font = o.font || '700 100px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const sp = c.measureText(' ').width, ws = words.map(x => c.measureText(x.w).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), k = Math.min(1, (o.maxw || 1e9) / tw);
  c.translate(cx, cy); c.scale(k * (o.pop || 1), k * (o.pop || 1)); let x = -tw / 2;
  if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.lw || 12; let xx = x; words.forEach((w, i) => { c.strokeText(w.w, xx, 0); xx += ws[i] + sp; }); }
  if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = 10; c.shadowOffsetY = 3; }
  words.forEach((w, i) => { c.fillStyle = w.hi ? (o.hi || '#ffd23a') : (o.fill || '#fff'); c.fillText(w.w, x, 0); x += ws[i] + sp; }); c.restore(); return tw * k; }
// a short tag at the top of the frame. o: font, bg, fg, edge, k (0..1 reveal)
function topLabel(c, text, cx, cy, o = {}) { const k = o.k ?? 1; if (k <= 0) return; c.save(); c.globalAlpha = Math.min(1, k * 1.5); c.font = o.font || '54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText(text).width, w = tw + 72, h = (o.h || 86), x0 = cx - w / 2, y0 = cy - h / 2 - (1 - k) * 20, r = o.r ?? h / 2;
  c.beginPath(); c.roundRect(x0, y0, w, h, r); c.fillStyle = o.bg || 'rgba(30,18,60,.86)'; c.fill(); if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = o.edgeW || 4; c.stroke(); }
  c.fillStyle = o.fg || '#ffd23a'; c.fillText(text, cx, y0 + h / 2 + 3); c.restore(); }
