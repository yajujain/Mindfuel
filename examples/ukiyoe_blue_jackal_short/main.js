// "The Blue Jackal" — a Panchatantra fable as six woodblock prints. Engine: lemo-opuscar ukiyo-e print.js (MIT).
import { clamp, lerp, seg, ss, eio, eo, ei, back, hash, TAU } from './lib.js';
import { W, H, FR, PAL, TX, mk, buildTextures, inkify, stampLayer, drawSeal, line, smooth } from './print.js';
import { VIEWS } from './views.js';
import { lion, rabbit, deer, jackal, crown, vat, splash, drop, platter, TAWNY, BLUE, DOGC, DOGD } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
buildTextures();
const FPS = 24, NS = META.length, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[NS], M = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end, q8 = t => Math.floor(t * 8) / 8;
// ---- static sheets: colour blocks (misregistered) + key block + mist + fibres ----
const REG = [[0, 0], [2.2, -1.3], [-1.8, 1.9], [1.5, 2.2]];
function buildBlocks(v, vi) {
  const blocks = v.order.map(b => { const c = mk(), x = c.getContext('2d'); x.save(); x.beginPath(); x.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); x.clip(); for (const i of v.items) if (i.b === b && i.fill) i.fill(x); x.restore(); const hk = hash(vi * 7.3 + b); return inkify(c, { speck: .3, grain: b === 0 ? .2 : .13, gx: hk * 300 - 150, baren: b === 0 ? .36 : .16, bx: (hk - .5) * 200, by: (hash(hk) - .5) * 200 }); });
  const key = mk(), kx = key.getContext('2d'); kx.save(); kx.beginPath(); kx.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); kx.clip(); for (const i of v.items) if (i.key) i.key(kx); kx.restore(); inkify(key, { speck: .22 });
  const mist = mk(), mx = mist.getContext('2d'); mx.save(); mx.beginPath(); mx.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); mx.clip(); for (const i of v.items) if (i.mist) i.mist(mx); mx.restore();
  return { blocks, key, mist };
}
function border(x) { x.strokeStyle = PAL.sumi; x.lineWidth = 5; x.strokeRect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); x.lineWidth = 1.6; x.strokeRect(FR.x0 + 9, FR.y0 + 9, FR.x1 - FR.x0 - 18, FR.y1 - FR.y0 - 18); }
const SHEET = VIEWS.map(buildBlocks).map(b => { const c = mk(), x = c.getContext('2d'); x.drawImage(TX.paper, 0, 0); b.blocks.forEach((bc, k) => stampLayer(x, bc, 1, REG[k])); x.drawImage(b.mist, 0, 0); stampLayer(x, b.key, 1, [0, 0]); x.drawImage(TX.fiber, 0, 0); border(x); return c; });
// ---- the sheets sit side by side on the mount; the camera slides from one to the next ----
const GAP = 150, cell = i => [i * (W + GAP), 0];
const mount = (() => { const c = mk(512, 512), x = c.getContext('2d'); x.fillStyle = PAL.mount; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${hash(i) > .5 ? '90,70,40' : '240,225,190'},${.04 + hash(i * 3.1) * .08})`; x.fillRect(hash(i * 1.7) * 512, hash(i * 2.3) * 512, 1 + hash(i * 5) * 14, 1); } return c; })();
// ---- times ----
const T = { howlword: M(0, 1), chase: M(1, 0), fall: M(1, 0) + 1.55, out: M(1, 0) + 2.7, blue: M(1, 0) + 3.3, stare: M(2, 0), speak: M(2, 1), speakEnd: ME(2, 1), bow: M(3, 0) + .3, serve: M(3, 0) + 1.15, smug: ME(3, 0) + .25,
  night: M(4, 0), far: M(4, 0) + 1.3, hears: M(4, 1) - .15, howl: M(4, 1) + 1.15, wake: ME(4, 1) + .85, roar: M(5, 0), flee: M(5, 0) + .55, over: M(5, 0) + 1.6, moral: M(5, 1), question: M(5, 2), end: ME(5, 2) };
const EV = [{ t: 0, type: 'court' }, { t: T.howlword, type: 'word' }, { t: T.chase, type: 'run' }, { t: T.chase + .25, type: 'bark' }, { t: T.chase + .8, type: 'bark' }, { t: T.fall - .4, type: 'leap' }, { t: T.fall, type: 'splash' }, { t: T.out, type: 'climb' }, { t: T.blue, type: 'blue' },
  { t: T.stare, type: 'gasp' }, { t: T.speak, type: 'speak' }, { t: T.bow, type: 'bow' }, { t: T.serve, type: 'steps' }, { t: T.serve + .8, type: 'bow' }, { t: T.smug, type: 'word' },
  { t: T.far, type: 'farhowl' }, { t: T.far + 1.0, type: 'farhowl2' }, { t: T.hears, type: 'ears' }, { t: T.howl, type: 'howl' }, { t: T.wake, type: 'wake' }, { t: T.roar, type: 'roar' }, { t: T.flee, type: 'flee' }, { t: T.flee + .5, type: 'crown' },
  { t: T.moral, type: 'stamp' }, { t: T.question, type: 'stamp' }];
for (let i = 1; i < NS; i++) EV.push({ t: S[i] - .3, type: 'slide' });
// ---- camera: keyframes per sheet in sheet coordinates [t, x, y, zoom], eased between keys ----
const KEYS = [
  [[0, 745, 725, 2.1], [1.3, 740, 728, 1.96], [1.95, 600, 985, 1.2], [T.howlword - .25, 600, 980, 1.24], [T.howlword + .2, 745, 722, 2.15], [S[1], 748, 720, 2.25]],
  [[S[1], 500, 1085, 1.12], [T.fall - .55, 500, 1075, 1.15], [T.fall - .05, 520, 1000, 1.45], [T.out - .1, 525, 1000, 1.5], [T.blue, 810, 1050, 1.75], [S[2], 816, 1046, 1.85]],
  [[S[2], 700, 1075, 1.5], [T.speak - .3, 700, 1070, 1.56], [T.speak, 410, 1000, 2.05], [T.speakEnd - .2, 416, 998, 2.15], [S[3], 418, 998, 2.2]],
  [[S[3], 440, 1110, 1.55], [T.serve - .1, 440, 1112, 1.6], [T.serve + .3, 790, 1110, 1.55], [T.smug - .3, 790, 1112, 1.6], [T.smug + .15, 745, 725, 2.05], [S[4], 748, 722, 2.15]],
  [[S[4], 600, 900, 1.2], [T.far - .3, 600, 892, 1.23], [T.far + .15, 930, 850, 2.5], [T.hears - .3, 934, 848, 2.6], [T.hears + .1, 745, 722, 2.0], [T.howl - .3, 745, 720, 2.05], [T.howl + .15, 740, 660, 1.6], [T.wake - .25, 738, 650, 1.55], [T.wake + .05, 400, 1120, 1.9], [S[5], 404, 1118, 1.96]],
  [[S[5], 480, 1010, 1.28], [T.flee, 490, 1010, 1.32], [T.flee + .4, 600, 1090, 1.3], [T.over + .9, 606, 1090, 1.33], [T.moral, 600, 1040, 1.3], [DUR, 600, 1034, 1.34]],
];
function camIn(i, t) { const k = KEYS[i]; if (t <= k[0][0]) return k[0].slice(1); for (let j = 0; j < k.length - 1; j++) if (t < k[j + 1][0]) { const e = eio(seg(t, k[j][0], k[j + 1][0])); return [1, 2, 3].map(q => lerp(k[j][q], k[j + 1][q], e)); } return k[k.length - 1].slice(1); }
function camAt(t) {
  let i = 0; while (i < NS - 1 && t >= S[i + 1] - .3) i++;
  let [fx, fy, z] = camIn(i, t); const [ox, oy] = cell(i); let x = ox + fx, y = oy + fy;
  if (i > 0 && t < S[i] + .3) { const [px, py] = cell(i - 1), p = camIn(i - 1, S[i] - .3), a = camIn(i, S[i] + .3), e = eio(seg(t, S[i] - .3, S[i] + .3)); x = lerp(px + p[0], ox + a[0], e); y = lerp(py + p[1], oy + a[1], e); z = lerp(p[2], a[2], e) * (1 - Math.sin(e * Math.PI) * .1); }
  return { x, y, z };
}
// ---- live figures, per sheet (sheet coordinates) ----
const JS = 2.0, JX = 600, JY = 1010 - 78 * JS;          // the blue jackal sitting on his rock
const LX = 330, TX2 = 870, GY = 1190, AS = 1.35;        // the lion and the tiger in front of the rock
function rays(x, cx, cy, k, col = PAL.beni) { if (k <= 0 || k >= 1) return; x.save(); x.globalAlpha = 1 - k * k; x.strokeStyle = col; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = -2.4 + i * .3, r0 = 34 + eo(k) * 34, r1 = r0 + 30 + (i % 2) * 14; x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.stroke(); } x.restore(); }
// the howl: arcs that leave the muzzle and widen
function howlArcs(x, cx, cy, t, s = 1, col = PAL.beni) { for (let i = 0; i < 3; i++) { const k = (t * 1.3 + i / 3) % 1, r = (30 + k * 150) * s; x.save(); x.globalAlpha = (1 - k) * .95; x.strokeStyle = col; x.lineWidth = 8 * s; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, r, -1.75, -.35); x.stroke(); x.restore(); } }
const LIVE = [
  // 0: the hook. The blue king on his rock, the lion and the tiger bowing
  (x, t) => { const s = q8(t), w = t > T.howlword + .25;
    jackal(x, JX, JY, JS, { col: BLUE, sit: true, crown: true, sly: !w, worry: w ? 1 : 0, look: w ? [-.6, -.7] : [.6, .2], tail: s * 4, head: w ? -.12 : -.05 + Math.sin(s * 2) * .03 });
    lion(x, LX, GY, AS, { head: .5 + Math.sin(s * 3) * .06, tail: s * 3 }); lion(x, TX2, GY, AS, { tiger: true, dir: -1, head: .5 + Math.sin(s * 3 + 1) * .06, tail: s * 3 + 1 }); },
  // 1: the dyer's yard. Dogs chase him; he leaps into the vat and climbs out blue
  (x, t) => { const s = q8(t), VX = 520, VB = 1270, VS = 1.5, G1 = 1146, r = eo(seg(t, T.chase - .3, T.fall - .45)), lp = seg(t, T.fall - .45, T.fall), up = eio(seg(t, T.out, T.out + .35)), hop = eio(seg(t, T.out + .35, T.out + .8));
    vat(x, VX, VB, VS, 'back', Math.sin(s * 6) * (t > T.fall ? 1 : 0));
    if (t < T.fall) { if (lp <= 0) jackal(x, lerp(-200, 150, r), G1, 1.3, { run: s * 14, worry: 1, look: [-.8, 0], mouth: .4, tail: s * 9 });
      else jackal(x, lerp(150, VX, lp), lerp(G1, 1130, lp) - Math.sin(Math.PI * lp) * 330, 1.3, { run: 1, rot: lerp(-.5, 1.0, lp), worry: 1, mouth: .7, look: [.6, .6] }); }
    else if (t >= T.out && hop <= 0) jackal(x, VX - 20, lerp(1130, 930, up), 1.3, { col: BLUE, worry: .8, look: [.2, .8], rot: -.25 });
    vat(x, VX, VB, VS, 'front');
    splash(x, VX, 950, seg(t, T.fall, T.fall + .75), 1.3);
    if (hop > 0) { const jx = lerp(VX - 20, 830, hop), jy = lerp(930, G1, hop) - Math.sin(Math.PI * hop) * 150, sh = hop >= 1 ? Math.sin(s * 22) * .05 * (1 - seg(t, T.blue, T.blue + .6)) : 0;
      jackal(x, jx, jy + 8 * 0, 1.2, { col: BLUE, worry: hop >= 1 ? .9 : .5, look: hop >= 1 ? [-.3, .9] : [.6, .4], rot: sh, head: hop >= 1 ? .3 : 0, tail: s * 6 });
      if (hop >= 1) for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i * .27) % 1; drop(x, jx - 60 + i * 36, G1 + 10 + k * 84, 1.1); } }
    const dk = eo(seg(t, T.chase + .45, T.fall + .1)), back = eio(seg(t, T.out + .2, T.out + 1.1));
    [[-620, DOGD, 2], [-420, DOGC, 0]].forEach(([d, c, p], i) => { const x0 = lerp(d, i ? 130 : 10, dk) - back * 520, stop = dk >= 1 && back <= 0;
      jackal(x, x0, i ? G1 + 14 : G1 - 64, i ? 1.15 : .95, { col: c, dog: true, dir: back > 0 ? -1 : 1, run: stop ? null : s * 14 + p, mouth: stop ? 0 : .5 + .4 * Math.sin(s * 9 + p), worry: stop || back > 0 ? 1 : 0, look: stop ? [.8, -.3] : [.6, 0], head: stop ? -.18 : 0, tail: s * 8 + p }); }); },
  // 2: the forest. The animals stare; the blue jackal speaks
  (x, t) => { const s = q8(t), sp = t >= T.speak && t < T.speakEnd, jolt = eo(seg(t, T.stare + .15, T.stare + .4)) * 14;
    deer(x, 730 + jolt * .6, 1050, 1.5, { dir: -1 }); lion(x, 870 + jolt, 1130, 1.25, { dir: -1, head: -.12, wide: true, tail: s * 2 }); rabbit(x, 620 + jolt * .5, 1206, 1.7, { dir: -1, ear: -.2 + Math.sin(s * 9) * .06 });
    rays(x, 800, 985, seg(t, T.stare + .15, T.stare + .85));
    jackal(x, 270, 1196 - 78 * 1.5, 1.5, { col: BLUE, head: sp ? -.3 + Math.sin(s * 6) * .04 : -.08, mouth: sp ? .45 + .4 * Math.sin(s * 15) : 0, sly: true, look: [.7, sp ? -.3 : .1], tail: s * 3 });
    if (sp) rays(x, 400, 860, (t - T.speak) * 1.1 % 1, PAL.ochre); },
  // 3: the court. The lion bows, the tiger serves
  (x, t) => { const s = q8(t), li = eo(seg(t, S[3] - .3, T.bow)), lb = eio(seg(t, T.bow, T.bow + .45)), ti = eo(seg(t, T.serve - .1, T.serve + .75)), tb = eio(seg(t, T.serve + .75, T.serve + 1.15)), sm = t > T.smug;
    jackal(x, JX, JY, JS, { col: BLUE, sit: true, crown: true, sly: true, look: sm ? [.9, .1] : [t > T.serve ? .7 : -.7, .8], tail: s * 4, head: sm ? -.14 : .06 });
    lion(x, lerp(40, LX, li), GY, AS, { head: lb * .58, walk: li < 1 ? s * 10 : null, tail: s * 3 });
    const tx = lerp(1250, TX2, ti); lion(x, tx, GY, AS, { tiger: true, dir: -1, head: .15 + tb * .42, walk: ti < 1 ? s * 10 : null, tail: s * 3 + 1 });
    if (ti > 0) platter(x, tx - 205, GY + 70 - (1 - tb) * 60 * (ti < 1 ? 1 : 1), 1.25); },
  // 4: the night. Far away the jackals sing; he throws back his head and howls
  (x, t) => { const s = q8(t), far = t > T.far - .1, hears = t > T.hears, hw = eio(seg(t, T.howl - .3, T.howl)), on = t > T.howl - .05, wake = t > T.wake;
    [[905, 872, .34], [968, 880, .3], [1010, 868, .36]].forEach(([fx, fy, fs], i) => { const a = far && Math.sin(s * 2.6 + i * 2) > -.3; jackal(x, fx, fy, fs, { sit: true, dir: -1, head: a ? -1.0 : -.2, mouth: a ? .8 : 0, shut: a });
      if (a && far) howlArcs(x, fx - 50 * fs, fy - 150 * fs, t + i * .3, .36, PAL.white); });
    lion(x, LX, GY + 30, AS, { sit: true, head: wake ? -.1 : .75, wide: wake, tail: wake ? s * 6 : 0 }); if (!wake) { x.save(); x.fillStyle = PAL.white; x.font = '600 44px "Crimson Text"'; const k = (t * .7) % 1; x.globalAlpha = 1 - k; x.fillText('z', LX + 150 + k * 30, GY - 120 - k * 60); x.restore(); }
    rays(x, LX + 130, GY - 70, seg(t, T.wake, T.wake + .6), PAL.white);
    jackal(x, JX, JY, JS, { col: BLUE, sit: true, crown: true, head: on || hw > 0 ? -1.0 * hw : hears ? -.2 : .12, mouth: on ? .8 + .2 * Math.sin(s * 12) : 0, shut: on || (!hears && !far), worry: hears && !on ? .9 : 0, look: [.9, -.4], tail: on ? s * 8 : 0 });
    if (on) howlArcs(x, 786, 552, t, 1.25); },
  // 5: the dawn. The lion knows that voice; the blue king runs; his crown stays behind
  (x, t) => { const s = q8(t), fl = eio(seg(t, T.flee, T.flee + .5)), rn = ei(seg(t, T.flee + .5, T.over + .6)), roar = t > T.roar + .1 && t < T.over, calm = t > T.moral - .3;
    const ck = eo(seg(t, T.flee + .05, T.flee + .75)), cx2 = lerp(JX + 64, 640, ck), cy2 = lerp(JY - 200, 1236, ck * ck) - Math.sin(Math.PI * ck) * 90;
    if (calm) jackal(x, 930, 1075, .5, { col: BLUE, sit: true, dir: -1, head: .25, worry: .6, look: [.5, .6] });
    lion(x, LX, GY + (calm ? 30 : 0), AS, { sit: calm, head: roar ? -.28 : calm ? .05 : -.1, mouth: roar ? .8 + .2 * Math.sin(s * 14) : 0, tail: s * (roar ? 8 : 2) });
    if (roar) rays(x, LX + 210, GY - 120, ((t - T.roar) * 1.4) % 1);
    if (rn < 1) { if (fl < 1) jackal(x, lerp(JX, 860, fl), lerp(JY, 1146, fl) - Math.sin(Math.PI * fl) * 120, lerp(JS, 1.5, fl), { col: BLUE, sit: fl <= 0, crown: t < T.flee + .05, worry: 1, look: [-.8, .2], mouth: .3, run: fl > 0 ? 1 : null, rot: fl > 0 ? .25 * Math.sin(Math.PI * fl) : 0 });
      else jackal(x, lerp(860, 1320, rn), 1146, 1.5, { col: BLUE, run: s * 15, worry: 1, look: [-.9, 0], mouth: .5, tail: s * 9 }); }
    if (t >= T.flee + .05) crown(x, cx2, cy2, ck < 1 ? 2.1 : 2.6, ck < 1 ? ck * 7 : .5); },
];
// ---- slips, seal, captions ----
function slip(x, cx, cy, lines, size, k, o = {}) { if (k <= 0) return; x.save(); x.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = o.words ? x.measureText(o.words.map(w => w.w).join(' ')).width : Math.max(...lines.map(l => x.measureText(l).width)), w = tw + 70 + (o.seal ? 46 : 0), h = lines.length * size * 1.22 + 34, x0 = cx - w / 2, y0 = cy - h / 2 + (1 - k) * 14;
  x.globalAlpha = clamp(k * 1.4); x.fillStyle = '#f3e7c6'; x.fillRect(x0, y0, w, h); x.strokeStyle = PAL.sumi; x.lineWidth = 3.4; x.strokeRect(x0, y0, w, h); x.lineWidth = 1.3; x.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12);
  x.fillStyle = PAL.sumi; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => o.words ? capDraw(x, o.words, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61, { font: x.font, fill: PAL.sumi, hi: '#b3261e' }) : x.fillText(l, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61 + i * size * 1.22));
  if (o.seal) { x.globalAlpha = 1; drawSeal(x, 'M', x0 + 36, y0 + h / 2, 34, k, { normal: true, seed: 3 }); } x.restore(); }
const LABEL = 'BLUE JACKAL';   // shown at the top for the whole Short
const CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 15)));
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = T; window.CUES = CUES.map(c => ({ a: c.a, b: c.b, s: c.words.map(w => w.w).join(' ') }));
// ---- render ----
window.render = function (t) {
  const C = camAt(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = ctx.createPattern(mount, 'repeat'); ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < NS; i++) {
    const [ox, oy] = cell(i), sx = (ox - C.x) * C.z + W / 2, sy = (oy - C.y) * C.z + H / 2;
    if (sx > W || sy > H || sx + W * C.z < 0 || sy + H * C.z < 0) continue;
    ctx.setTransform(C.z, 0, 0, C.z, sx, sy);
    ctx.shadowColor = 'rgba(60,40,20,.35)'; ctx.shadowBlur = 24 * C.z; ctx.shadowOffsetY = 8 * C.z; ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H); ctx.shadowColor = 'transparent';
    ctx.drawImage(SHEET[i], 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(FR.x0 + 10, FR.y0 + 10, FR.x1 - FR.x0 - 20, FR.y1 - FR.y0 - 20); ctx.clip(); LIVE[i](ctx, clamp(t, S[i] - .4, i < NS - 1 ? S[i + 1] + .4 : DUR)); ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const c = capAt(CUES, t); if (c) slip(ctx, W / 2, 1446, [''], 100, eo(seg(t, c.a - .04, c.a + .12)), { seal: true, words: c.words });
  topLabel(ctx, LABEL, W / 2, 190, { font: '600 56px "Crimson Text"', bg: '#f3e7c6', fg: '#b3261e', edge: PAL.sumi, edgeW: 3, r: 2, h: 84 });
  slip(ctx, W / 2, 292, ['a tale from the Panchatantra'], 36, Math.min(1, seg(t, S[1] - .35, S[1] - .7) ), { w: 'italic 400' });   // the title slip sits small under the label while the hook plays
  slip(ctx, W / 2, 610, ['You can hide your colour.', 'Not your voice.'], 66, eo(seg(t, T.moral + .2, T.moral + .55))); slip(ctx, W / 2, 795, ['Have YOU ever pretended?'], 66, eo(seg(t, T.question, T.question + .35)));
  if (t > T.question) drawSeal(ctx, 'M', 540, 925, 70, seg(t, T.question + .45, T.question + .75), { normal: true, seed: 3 });
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(243,231,198,${ss(out) * .92})`; ctx.fillRect(0, 0, W, H); }   // the landing: the picture eases to warm paper
};
window.render(0); window.READY = true;
