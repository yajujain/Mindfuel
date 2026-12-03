// "The Lion and the Rabbit" — a Panchatantra fable as six woodblock prints. Engine: lemo-opuscar ukiyo-e print.js (MIT).
import { clamp, lerp, seg, ss, eio, eo, hash, TAU } from './lib.js';
import { W, H, FR, PAL, TX, mk, buildTextures, inkify, stampLayer, drawSeal, line, smooth } from './print.js';
import { VIEWS, PATH_B, WELL } from './views.js';
import { lion, rabbit, deer, crane } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
buildTextures();
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[6], M = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end, q8 = t => Math.floor(t * 8) / 8;
const EV = [];
// ---- static sheets: colour blocks (misregistered) + key block + mist + fibres ----
const REG = [[0, 0], [2.2, -1.3], [-1.8, 1.9], [1.5, 2.2]];
function buildBlocks(v, vi) {
  const blocks = v.order.map(b => { const c = mk(), x = c.getContext('2d'); x.save(); x.beginPath(); x.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); x.clip(); for (const i of v.items) if (i.b === b && i.fill) i.fill(x); x.restore(); const hk = hash(vi * 7.3 + b); return inkify(c, { speck: .3, grain: b === 0 ? .2 : .13, gx: hk * 300 - 150, baren: b === 0 ? .36 : .16, bx: (hk - .5) * 200, by: (hash(hk) - .5) * 200 }); });
  const key = mk(), kx = key.getContext('2d'); kx.save(); kx.beginPath(); kx.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); kx.clip(); for (const i of v.items) if (i.key) i.key(kx); kx.restore(); inkify(key, { speck: .22 });
  const mist = mk(), mx = mist.getContext('2d'); mx.save(); mx.beginPath(); mx.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); mx.clip(); for (const i of v.items) if (i.mist) i.mist(mx); mx.restore();
  return { blocks, key, mist };
}
function border(x) { x.strokeStyle = PAL.sumi; x.lineWidth = 5; x.strokeRect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); x.lineWidth = 1.6; x.strokeRect(FR.x0 + 9, FR.y0 + 9, FR.x1 - FR.x0 - 18, FR.y1 - FR.y0 - 18); }
const BL = VIEWS.map(buildBlocks);
function sheetCanvas(vi, rev) {                         // rev: per-layer reveal [b0,b1,b2,b3,key] or null
  const c = mk(), x = c.getContext('2d'), b = BL[vi];
  x.drawImage(TX.paper, 0, 0);
  b.blocks.forEach((bc, k) => stampLayer(x, bc, rev ? rev[k] : 1, REG[k]));
  if (!rev || rev[3] > .5) { x.globalAlpha = rev ? clamp((rev[3] - .5) * 2) : 1; x.drawImage(b.mist, 0, 0); x.globalAlpha = 1; }
  stampLayer(x, b.key, rev ? rev[4] : 1, [0, 0]);
  x.drawImage(TX.fiber, 0, 0); border(x); return c;
}
const SHEET = VIEWS.map((v, i) => sheetCanvas(i, null));
// ---- layout on the mount: two columns, three rows ----
const GAP = 150, cell = i => [(i % 2) * (W + GAP), ((i / 2) | 0) * (H + GAP)];
const GW = 2 * W + GAP, GH = 3 * H + 2 * GAP;
const mount = (() => { const c = mk(512, 512), x = c.getContext('2d'); x.fillStyle = PAL.mount; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${hash(i) > .5 ? '90,70,40' : '240,225,190'},${.04 + hash(i * 3.1) * .08})`; x.fillRect(hash(i * 1.7) * 512, hash(i * 2.3) * 512, 1 + hash(i * 5) * 14, 1); } return c; })();
// ---- times ----
const LD = ME(4, 2) - M(4, 2);
const T = { roar0: 1.9, deal: M(1, 1), rabbitGo: M(2, 0) + 1.7, bow: M(3, 0), point: M(3, 1), lead: M(4, 1), look: M(4, 2), glare: M(4, 2) + LD * .38, roar: M(4, 2) + LD * .66, leap: M(4, 2) + LD * .82, splash: M(4, 2) + LD * .95, still: M(4, 3), pull: M(5, 2) - .2, moral: M(5, 2) };
EV.push({ t: .15, type: 'print' }, { t: .45, type: 'print' }, { t: .75, type: 'print' }, { t: 1.05, type: 'print' }, { t: 1.55, type: 'stamp' }, { t: T.roar0, type: 'roar', g: .6 }, { t: T.roar, type: 'roar', g: 1 }, { t: T.splash, type: 'splash' }, { t: T.moral + .1, type: 'stamp' }, { t: M(5, 3), type: 'stamp' });
for (let i = 1; i < 6; i++) EV.push({ t: S[i] - .3, type: 'slide' });
// ---- camera: centre (world) + zoom ----
function camAt(t) {
  let i = 0; while (i < 5 && t >= S[i + 1] - .32) i++;
  let [x, y] = cell(i), z = 1; x += W / 2; y += H / 2;
  if (i > 0 && t < S[i] + .32) { const [px, py] = cell(i - 1), e = eio(seg(t, S[i] - .32, S[i] + .32)); x = lerp(px + W / 2, x, e); y = lerp(py + H / 2, y, e); z = 1 - Math.sin(e * Math.PI) * .12; }
  if (i === 0) z = lerp(1.1, 1, eo(seg(t, 0, 5)));
  if (i === 4) { const k = eio(seg(t, T.look, T.glare)) * (1 - eio(seg(t, T.splash + .5, T.still + .2))); const [cx, cy] = cell(4); x = lerp(x, cx + WELL.cx, k); y = lerp(y, cy + WELL.cy - 40, k); z = lerp(1, 1.75, k); }
  if (i === 5) { const k = eio(seg(t, T.pull, T.pull + 2.2)); x = lerp(x, GW / 2, k); y = lerp(y, GH / 2, k); z = lerp(1, .312, k); }
  return { x, y, z };
}
// ---- live figures, per sheet (sheet coordinates) ----
const pathAt = (P, u) => { u = clamp(u) * (P.length - 1); const i = Math.min(P.length - 2, Math.floor(u)), f = u - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), P[i + 1][0] >= P[i][0] ? 1 : -1]; };
function roarLines(x, cx, cy, dir, k, n = 7) { if (k <= 0) return; x.save(); x.globalAlpha = Math.min(1, k * 2); for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.5, r0 = 50 + k * 30, r1 = r0 + 40 + (i % 2) * 26; line(x, [[cx + dir * Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + dir * Math.cos(a) * r1, cy + Math.sin(a) * r1]], 5); } x.restore(); }
function wellBack(x) { const w = WELL; x.beginPath(); x.ellipse(w.cx, w.cy, w.rx, w.ry, 0, 0, TAU); x.fillStyle = PAL.greyL; x.fill(); x.lineWidth = 3; x.strokeStyle = PAL.sumi; x.stroke(); x.beginPath(); x.ellipse(w.cx, w.cy, w.irx, w.iry, 0, 0, TAU); x.fillStyle = PAL.prusD; x.fill(); x.stroke(); }
function wellFront(x) { const w = WELL; x.beginPath(); x.ellipse(w.cx, w.cy, w.rx, w.ry, 0, 0, Math.PI); x.lineTo(w.cx - w.rx, w.cy + w.h); x.ellipse(w.cx, w.cy + w.h, w.rx, w.ry, 0, Math.PI, 0, true); x.closePath(); x.fillStyle = PAL.grey; x.fill(); x.lineWidth = 3; x.strokeStyle = PAL.sumi; x.stroke();
  for (let r = 1; r < 4; r++) { x.beginPath(); x.ellipse(w.cx, w.cy + r * w.h / 4, w.rx, w.ry, 0, .04, Math.PI - .04); x.lineWidth = 2; x.stroke(); for (let k = 0; k < 6; k++) { const a = (k + (r % 2) * .5) / 6 * Math.PI + .1, px = w.cx + Math.cos(a) * w.rx, py = w.cy + Math.sin(a) * w.ry + (r - 1) * w.h / 4; line(x, [[px, py], [px, py + w.h / 4]], 2); } }
  x.beginPath(); x.ellipse(w.cx, w.cy, w.rx, w.ry, 0, 0, Math.PI); x.ellipse(w.cx, w.cy, w.irx, w.iry, 0, Math.PI, 0, true); x.closePath(); x.fillStyle = PAL.greyL; x.fill(); x.lineWidth = 3; x.stroke(); }
const LIVE = [
  (x, t) => { const s = q8(t), k = Math.max(0, Math.sin(seg(t, T.roar0, T.roar0 + 1.6) * Math.PI)); lion(x, 850, 640, 1.2, { dir: -1, mouth: k, head: -.12 * k, tail: s * 3 }); roarLines(x, 730, 590, -1, k); rabbit(x, 270, 1400, 1.3, { dir: 1, ear: Math.sin(s * 5) * .12 - k * .5 }); },
  (x, t) => { const s = q8(t), u = seg(t, S[1], T.deal + .4), back = eio(seg(t, T.deal - .6, T.deal + .5));
    const lx = lerp(lerp(560, 760, eio(u)), 820, back); lion(x, lx, 860, .95, back > .95 ? { dir: -1, sit: true, tail: s * 2.4 } : { dir: 1, walk: s * 7, tail: s * 3 });
    const go = (t - T.deal) * .034; [[deer, .16, .8, {}], [crane, .06, .8, {}], [deer, -.04, .72, { doe: true }], [rabbit, -.13, .95, {}]].forEach(([fn, off, sc, o], k) => { const u2 = go + off; if (u2 < .015) return; const [px, py, d] = pathAt(PATH_B, Math.min(u2, .86 - k * .07)); const walking = u2 < .86 - k * .07; fn(x, px, py - 60 * sc * (fn === rabbit ? .25 : 1) - (fn === rabbit && walking ? Math.abs(Math.sin(s * 9)) * 14 : 0), sc * lerp(1.15, .8, clamp(u2)), { ...o, dir: d, walk: walking ? s * 8 + k : null }); }); },
  (x, t) => { const s = q8(t), g = eio(seg(t, T.rabbitGo, S[3] + .2)), hop = g > 0 && g < 1 ? Math.abs(Math.sin(s * 7)) : 0; rabbit(x, lerp(470, 760, g), 1310 - hop * 26, 1.7, { dir: 1, ear: Math.sin(s * 3) * .2, hop });
    const bx = 640 + Math.sin(s * 1.3) * 90, by = 1240 + Math.cos(s * 1.7) * 60, f = Math.abs(Math.sin(s * 14)); x.fillStyle = PAL.beni; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + d * 22 * (.3 + f * .7), by - 18); x.lineTo(bx + d * 18 * (.3 + f * .7), by + 12); x.closePath(); x.fill(); x.lineWidth = 2; x.strokeStyle = PAL.sumi; x.stroke(); } },
  (x, t) => { const s = q8(t), bow = Math.sin(seg(t, T.bow, T.bow + 1.5) * Math.PI), pt = ss(seg(t, T.point, T.point + .5)) * (1 - ss(seg(t, ME(3, 2), ME(3, 2) + .5))), ang = seg(t, T.point + .6, T.point + 1.2);
    lion(x, 380, 1200, 1.85, { dir: 1, sit: true, tail: s * (2 + ang * 4), head: .1 - ang * .16, mouth: ang * .45 }); rabbit(x, 830, 1345, 1.6, { dir: pt > .5 ? 1 : -1, bow, ear: -pt * .5 + Math.sin(s * 4) * .08 }); },
  (x, t) => { const s = q8(t), w = WELL, lx = lerp(1180, 830, eio(seg(t, T.lead - .4, T.look - .2))), looking = eio(seg(t, T.look, T.look + .7)), roar = Math.max(0, Math.sin(seg(t, T.roar, T.leap + .1) * Math.PI)), lp = seg(t, T.leap, T.splash), gone = t >= T.splash;
    rabbit(x, lerp(700, 190, eio(seg(t, T.lead - .6, T.look))), 1400 - (t < T.look && t > T.lead - .6 ? Math.abs(Math.sin(s * 8)) * 20 : 0), 1.45, { dir: t < T.look ? -1 : 1, ear: Math.sin(s * 3) * .12 + (gone ? .25 : 0), hop: 0 });
    wellBack(x);
    const refl = eio(seg(t, T.look + .5, T.glare)) * (gone ? 0 : 1);                 // the "other lion" in the water
    if (refl > 0) { x.save(); x.beginPath(); x.ellipse(w.cx, w.cy, w.irx - 3, w.iry - 3, 0, 0, TAU); x.clip(); x.globalAlpha = refl * .9; x.translate(w.cx + Math.sin(s * 5) * 3, w.cy + 14); x.scale(1, .52); lion(x, -58, 40, 1.15, { dir: 1, mouth: roar, head: 0 }); x.restore(); x.save(); x.globalAlpha = refl * .6; for (const r of [.55, .85]) { x.beginPath(); x.ellipse(w.cx, w.cy, w.irx * r, w.iry * r, 0, .3 + s, 2.2 + s); x.lineWidth = 2; x.strokeStyle = PAL.prusL; x.stroke(); } x.restore(); }
    if (gone) { const k = t - T.splash; x.save(); for (let i = 0; i < 3; i++) { const r = ((k * .35 + i / 3) % 1); x.globalAlpha = (1 - r) * clamp(1 - (k - 5) / 2); x.beginPath(); x.ellipse(w.cx, w.cy, w.irx * r, w.iry * r, 0, 0, TAU); x.lineWidth = 2.4; x.strokeStyle = PAL.skyL; x.stroke(); } x.restore(); }
    if (!gone) { if (lp <= 0) lion(x, lx, 1205, 1.25, t < T.look - .2 ? { dir: -1, walk: s * 7, tail: s * 3 } : { dir: -1, head: -.5 * looking + roar * .35, mouth: roar, tail: s * (3 + roar * 6) }); else { const e = lp, px = lerp(830, w.cx + 40, e), py = lerp(1205, w.cy + 60, e * e) - Math.sin(e * Math.PI) * 170; x.save(); x.beginPath(); x.rect(0, 0, W, w.cy + 30); x.clip(); lion(x, px, py, lerp(1.25, .95, e), { dir: -1, rot: -e * 1.5, mouth: 1 - e, tail: 2 }); x.restore(); } }
    roarLines(x, lx - 150, 1190, -1, t < T.leap ? roar : 0, 8);
    wellFront(x);
    const sp = seg(t, T.splash, T.splash + .9); if (sp > 0 && sp < 1) { x.save(); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.12 + .76 * i / 8), r = 60 + eo(sp) * (170 + (i % 3) * 50), px = w.cx + Math.cos(a) * r * 1.1, py = w.cy - 10 + Math.sin(a) * r + sp * sp * 150; x.globalAlpha = 1 - sp * sp; x.beginPath(); x.ellipse(px, py, 15 - sp * 6, 24 - sp * 8, a + Math.PI / 2, 0, TAU); x.fillStyle = PAL.paper; x.fill(); x.lineWidth = 2.6; x.strokeStyle = PAL.sumi; x.stroke(); } x.restore(); } },
  (x, t) => { const s = q8(t); deer(x, 300, 1260, 1, { dir: 1, graze: Math.sin(s * .9) > 0 }); deer(x, 800, 1330, .85, { dir: -1, doe: true, graze: Math.sin(s * .9 + 2) > 0 }); crane(x, lerp(700, 560, seg(t, S[5], S[6])), 1180, .8, { dir: -1, walk: s * 5 }); rabbit(x, 545, 1425, 1.7, { dir: 1, ear: Math.sin(s * 3) * .15 }); },
];
// ---- title slip, seal, subtitles ----
function slip(x, cx, cy, lines, size, k, o = {}) { if (k <= 0) return; x.save(); x.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = Math.max(...lines.map(l => x.measureText(l).width)), w = tw + 70 + (o.seal ? 46 : 0), h = lines.length * size * 1.22 + 34, x0 = cx - w / 2, y0 = cy - h / 2 + (1 - k) * 14;
  x.globalAlpha = clamp(k * 1.4); x.fillStyle = '#f3e7c6'; x.fillRect(x0, y0, w, h); x.strokeStyle = PAL.sumi; x.lineWidth = 3.4; x.strokeRect(x0, y0, w, h); x.lineWidth = 1.3; x.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12);
  x.fillStyle = PAL.sumi; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => o.words ? capDraw(x, o.words, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61, { font: x.font, fill: PAL.sumi, hi: '#b3261e' }) : x.fillText(l, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61 + i * size * 1.22));
  if (o.seal) { x.globalAlpha = 1; drawSeal(x, 'M', x0 + 36, y0 + h / 2, 34, k, { normal: true, seed: 3 }); } x.restore(); }
const LABEL = 'THE RABBIT';   // one or two words shown at the top for the whole Short ('' = none). In CAPS, *word* marks a highlighted key word.
const CAPS = [["You don't need to be *strong* to stop a *bully.*", "A two-thousand-year-old story proves why."], ["A cruel lion ruled the forest, killing far more than he could eat.", "So the animals made a deal.", "Each day, one of them would walk to his den."], ["When the rabbit's turn came, he arrived late, on purpose."], ["“Forgive me, my king,” he said.", "“Another lion stopped me.", "He says this forest is his.”"], ["Furious, the lion demanded to see him.", "So the rabbit led him to a deep well.", "The lion looked down, saw a lion glaring back, roared, and leapt in.", "He never came out."], ["That story is from the Panchatantra.", "The lesson still holds.", "", ""]];
function chunks(s, maxc = 15) { const out = []; let cur = ''; for (const w of s.split(' ')) { if (cur && cur.length + 1 + w.length > maxc) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) out.push(cur); if (out.length > 1 && out[out.length - 1].length < 4) { const l = out.pop(); out[out.length - 1] += ' ' + l; } return out; }
const CUES = []; CAPS.forEach((ls, i) => ls.forEach((s, j) => { if (!s) return; const a0 = M(i, j), b0 = ME(i, j), ch = chunks(s), tot = ch.reduce((a, c) => a + c.length, 0); let a = a0; ch.forEach((c, k) => { const d = (b0 - a0) * c.length / tot; CUES.push({ a, b: k === ch.length - 1 ? a + d + .25 : a + d, s: c.replace(/\*/g, ''), words: capWords(c) }); a += d; }); }));
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = T;
// ---- render ----
const revA = t => [seg(t, .1, .5), seg(t, .4, .8), seg(t, .7, 1.1), seg(t, 1.0, 1.4), seg(t, 1.0, 1.5)];
window.render = function (t) {
  const C = camAt(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = ctx.createPattern(mount, 'repeat'); ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) {
    const [ox, oy] = cell(i), sx = (ox - C.x) * C.z + W / 2, sy = (oy - C.y) * C.z + H / 2;
    if (sx > W || sy > H || sx + W * C.z < 0 || sy + H * C.z < 0) continue;
    ctx.setTransform(C.z, 0, 0, C.z, sx, sy);
    ctx.shadowColor = 'rgba(60,40,20,.35)'; ctx.shadowBlur = 24 * C.z; ctx.shadowOffsetY = 8 * C.z; ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H); ctx.shadowColor = 'transparent';
    ctx.drawImage(i === 0 && t < 1.5 ? sheetCanvas(0, revA(t)) : SHEET[i], 0, 0);
    if (!(i === 0 && t < 1.2)) { ctx.save(); ctx.beginPath(); ctx.rect(FR.x0 + 10, FR.y0 + 10, FR.x1 - FR.x0 - 20, FR.y1 - FR.y0 - 20); ctx.clip(); ctx.globalAlpha = i === 0 ? seg(t, 1.2, 1.5) : 1; const tl = i < 5 ? Math.min(t, S[i + 1] + .4) : t; LIVE[i](ctx, Math.max(tl, S[i] - .4)); ctx.restore(); }
    if (i === 0) { slip(ctx, 540, 170, ['The Lion and the Rabbit'], 62, seg(t, 1.3, 1.7)); slip(ctx, 540, 262, ['a tale from the Panchatantra'], 34, seg(t, 1.6, 2.0), { w: 'italic 400' }); drawSeal(ctx, 'M', 944, 172, 62, seg(t, 1.55, 1.85), { normal: true, seed: 3 }); }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const c = CUES.find(c => t >= c.a - .04 && t < c.b); if (c) slip(ctx, W / 2, 1446, [c.s], 100, eo(seg(t, c.a - .04, c.a + .12)), { seal: true, words: c.words }); if (LABEL) topLabel(ctx, LABEL, W / 2, 190, { font: '600 52px "Crimson Text"', bg: '#f3e7c6', fg: PAL.sumi, edge: PAL.sumi, edgeW: 3, r: 2, h: 80, k: seg(t, M(1, 0) - .3, M(1, 0)) });   // the label appears once the title print is gone
  slip(ctx, W / 2, 840, ["You don't need to be stronger."], 62, eo(seg(t, T.moral + .1, T.moral + .5))); slip(ctx, W / 2, 960, ['You need to think.'], 78, eo(seg(t, M(5, 3), M(5, 3) + .4)));
  if (t > T.moral) drawSeal(ctx, 'M', 850, 1052, 70, seg(t, M(5, 3) + .5, M(5, 3) + .8), { normal: true, seed: 3 });
  if (t < .35) { ctx.fillStyle = `rgba(20,14,10,${1 - seg(t, 0, .35)})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
