// "The Monkey and the Crocodile" — a Panchatantra fable as five woodblock prints. Engine: lemo-opuscar ukiyo-e print.js (MIT).
import { clamp, lerp, seg, ss, eio, eo, back, hash, TAU } from './lib.js';
import { W, H, FR, PAL, TX, mk, buildTextures, inkify, stampLayer, drawSeal, line, smooth } from './print.js';
import { VIEWS } from './views.js';
import { monkey, croc, fruit, heart } from './figs.js';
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
const T = { heart: M(0, 0) + 1.75, fruit: M(1, 0), half: M(2, 0), speak: M(2, 1), calm: M(2, 2), reply: M(2, 3), tree: M(2, 3) + 1.25, back: M(3, 0), leap: M(3, 1) + .1, safe: M(3, 1) + 1.15, laugh: M(3, 2), moral: M(4, 0), question: M(4, 1), end: ME(4, 1) };
const EV = [{ t: 0, type: 'swim' }, { t: T.heart, type: 'heart' }, { t: T.fruit + .45, type: 'toss' }, { t: T.fruit + 1.35, type: 'toss' }, { t: T.fruit + 2.25, type: 'toss' }, { t: T.speak, type: 'growl' }, { t: T.speak + 1.3, type: 'gasp' }, { t: T.tree, type: 'heart' }, { t: T.back, type: 'swim' }, { t: T.leap, type: 'leap' }, { t: T.leap + .6, type: 'land' }, { t: T.moral, type: 'stamp' }, { t: T.question, type: 'stamp' }];
for (let i = 1; i < NS; i++) EV.push({ t: S[i] - .3, type: 'slide' });
// ---- camera: keyframes per sheet in sheet coordinates [t, x, y, zoom], eased between keys ----
const KEYS = [
  [[0, 650, 1000, 1.72], [1.3, 640, 990, 1.62], [2.0, 540, 985, 1.14], [S[1], 540, 975, 1.18]],
  [[S[1], 600, 640, 1.62], [T.fruit + 1.0, 600, 650, 1.55], [T.fruit + 1.6, 600, 930, 1.2], [S[2], 600, 935, 1.24]],
  [[S[2], 560, 1000, 1.3], [T.speak - .6, 600, 1010, 1.4], [T.speak - .1, 660, 1040, 1.85], [T.calm - .3, 670, 1040, 1.92], [T.calm + .1, 540, 930, 1.98], [T.reply - .2, 540, 926, 2.06], [T.reply + .3, 500, 960, 1.72], [S[3], 490, 960, 1.78]],
  [[S[3], 700, 1010, 1.28], [T.leap - .2, 660, 1030, 1.36], [T.leap + .6, 600, 780, 1.35], [T.safe, 600, 600, 1.8], [T.laugh - .25, 600, 595, 1.85], [T.laugh + .2, 600, 880, 1.3], [S[4], 600, 885, 1.33]],
  [[S[4], 540, 1000, 1.1], [DUR, 540, 960, 1.0]],
];
function camIn(i, t) { const k = KEYS[i]; if (t <= k[0][0]) return k[0].slice(1); for (let j = 0; j < k.length - 1; j++) if (t < k[j + 1][0]) { const e = eio(seg(t, k[j][0], k[j + 1][0])); return [1, 2, 3].map(q => lerp(k[j][q], k[j + 1][q], e)); } return k[k.length - 1].slice(1); }
function camAt(t) {
  let i = 0; while (i < NS - 1 && t >= S[i + 1] - .3) i++;
  let [fx, fy, z] = camIn(i, t); const [ox, oy] = cell(i); let x = ox + fx, y = oy + fy;
  if (i > 0 && t < S[i] + .3) { const [px, py] = cell(i - 1), p = camIn(i - 1, S[i] - .3), a = camIn(i, S[i] + .3), e = eio(seg(t, S[i] - .3, S[i] + .3)); x = lerp(px + p[0], ox + a[0], e); y = lerp(py + p[1], oy + a[1], e); z = lerp(p[2], a[2], e) * (1 - Math.sin(e * Math.PI) * .1); }
  return { x, y, z };
}
// ---- live figures, per sheet (sheet coordinates) ----
const WC = '77,111,152';
// the river laid over whatever is in it: a band that hides the swimmer's belly, with moving ripples
function water(x, cx, y, w, t) { const s = q8(t);
  for (let i = 0; i < 7; i++) { const px = cx - w / 2 + ((i * w / 7 + s * 46) % (w - 70)), py = y + 2 + (i % 3) * 20; x.beginPath(); x.moveTo(px, py + 5); x.quadraticCurveTo(px + 32, py - 9, px + 64, py + 5); x.lineWidth = 3.4; x.strokeStyle = PAL.paper; x.lineCap = 'round'; x.stroke(); } }
// draw a swimmer: only what is above the waterline shows
function above(x, wl, f) { x.save(); x.beginPath(); x.rect(-200, -200, W + 400, wl + 200); x.clip(); f(); x.restore(); }
// crocodile with the monkey on his back. dir 1 = swimming right. m, c: options for the two figures
function pair(x, cx, wl, cs, dir, t, m = {}, c = {}, ms = 1.5) { const s = q8(t), bob = Math.sin(s * 2.4) * 5;
  above(x, wl + 10 * cs, () => croc(x, cx, wl + bob, cs, { dir, swish: s * 5, ...c })); monkey(x, cx + dir * 62 * cs, wl + bob - 54 * cs, ms * cs, { tail: Math.sin(s * 3), ...m }); water(x, cx, wl + 8, 860 * cs, t); }
function drops(x, cx, cy, s) { for (const k of [0, 1, 2]) { x.beginPath(); x.ellipse(cx + (k - 1) * 150, cy + ((s * 70 + k * 30) % 60), 8, 13, 0, 0, TAU); x.fillStyle = PAL.sky; x.fill(); x.lineWidth = 2.4; x.strokeStyle = PAL.sumi; x.stroke(); } }
const SEAT = [600, 664];   // where the monkey sits on the bough (sheets 1 and 3)
const LIVE = [
  // 0: the hook. The monkey rides his friend across the river; a heart pops up at the word
  (x, t) => { const s = q8(t), hk = seg(t, T.heart, T.heart + .3), puzzled = t > T.heart + .2;
    pair(x, 520, 1150, 1, 1, t, { look: puzzled ? [.2, -.9] : [.7, .1], smile: puzzled ? 0 : 1, mouth: puzzled ? .5 : 0, armL: [-54, -34], armR: puzzled ? [40, -128] : [58, -34] }, { look: puzzled ? [-.8, -.6] : [.6, 0], sly: puzzled ? 1 : .3 });
    if (hk > 0) heart(x, 590, 760 - Math.sin(s * 3) * 8, 1.9 * back(hk)); },
  // 1: every day the monkey throws plums down to the crocodile
  (x, t) => { const s = q8(t);
    const thr = [0, 1, 2].map(i => seg(t, T.fruit + .45 + i * .9, T.fruit + 1.15 + i * .9)), wind = [0, 1, 2].some(i => { const d = t - (T.fruit + .45 + i * .9); return d > -.3 && d < .1; }), eat = thr.some(k => k > .85 && k < 1);
    above(x, 1222, () => croc(x, 800, 1200 + Math.sin(s * 2.4) * 4, .8, { dir: -1, swish: s * 3, mouth: eat ? .15 : .85, look: [.5, -.8], rot: .1 })); water(x, 800, 1208, 700, t);
    monkey(x, SEAT[0], SEAT[1], 1.6, { look: [-.3, .8], smile: 1, tail: Math.sin(s * 3), armL: wind ? [-74, -150] : [-78, -40], armR: [60, -30], hold: 'fruit' });
    thr.forEach((k, i) => { if (k > 0 && k < 1) fruit(x, lerp(480, 566, k), lerp(600, 1180, k * k) - 120 * Math.sin(Math.PI * k) * (1 - k), 1.9, k * 5 + i); }); },
  // 2: midstream. The crocodile says it; the monkey is frightened, then calm, then answers
  (x, t) => { const s = q8(t), talkC = t > T.speak && t < ME(2, 1) ? .3 + .7 * Math.abs(Math.sin(s * 9)) : 0, talkM = t > T.reply && t < ME(2, 3) ? .4 + .6 * Math.abs(Math.sin(s * 12)) : 0;
    const scared = ss(seg(t, T.speak + 1.1, T.speak + 1.45)) * (1 - ss(seg(t, T.calm + .3, T.calm + .8))), sly = t > T.calm + .7, point = t > T.tree - .15, hk = seg(t, T.tree, T.tree + .3);
    pair(x, 470, 1150, 1, 1, t, { look: scared > .3 ? [.5, .6] : talkM ? [.6, .5] : sly ? [Math.sin(s * 3) > 0 ? .8 : -.8, -.1] : [.6, .2], worry: Math.max(scared, talkM && !point ? .8 : 0), mouth: Math.max(talkM, scared * .9), smile: sly ? 1 : .3,
      armL: scared > .3 ? [-62, -196] : point ? [-118, -150 + Math.sin(s * 8) * 8] : [-54, -34], armR: scared > .3 ? [62, -196] : talkM && !point ? [22, -62] : [58, -34], bob: scared * Math.sin(t * 50) * 3 },
      { look: t > T.half + 1.6 ? [-.8, -.6] : [.6, 0], mouth: talkC * .75, sly: t > T.half + 1.6 ? 1 : .2 });
    if (scared > .3) drops(x, 564, 770, s);
    if (hk > 0) heart(x, lerp(450, 250, eo(seg(t, T.tree + .1, T.tree + .8))), lerp(800, 700, eo(seg(t, T.tree + .1, T.tree + .8))), 1.5 * back(hk)); },
  // 3: back to the tree; one leap and he is safe on his bough, laughing down
  (x, t) => { const s = q8(t), arr = eo(seg(t, S[3] - .4, T.leap - .1)), cxp = lerp(1500, 740, arr), bob = Math.sin(s * 2.4) * 4, lp = seg(t, T.leap, T.leap + .6), leaped = t >= T.leap, landed = lp >= 1;
    const talk = t > T.laugh && t < ME(3, 2) ? .4 + .6 * Math.abs(Math.sin(s * 12)) : 0, from = [cxp - 53, 1200 - 46];
    above(x, 1210, () => croc(x, cxp, 1200 + bob, .85, { dir: -1, swish: arr < 1 ? s * 7 : s * 2.5, mouth: t > T.leap + .45 ? .8 + Math.sin(s * 4) * .1 : 0, look: leaped ? [.4, -.9] : [.6, 0], sly: leaped ? 0 : .8, rot: leaped ? .08 * ss(seg(t, T.leap + .3, T.leap + .8)) : 0 }));
    if (!leaped) monkey(x, from[0], from[1] + bob, 1.3, { look: [-.6, -.7], smile: .8, tail: Math.sin(s * 3), armL: [-54, -34], armR: [58, -34] });
    water(x, cxp, 1208, 740, t);
    if (leaped && !landed) { const e = eio(lp); monkey(x, lerp(from[0], SEAT[0], e), lerp(from[1], SEAT[1], e) - 190 * Math.sin(Math.PI * e), lerp(1.3, 1.6, e), { rot: -.35 * Math.sin(Math.PI * e), look: [-.4, -.8], mouth: .7, armL: [-40, -214], armR: [44, -214], legL: [-34, 62], legR: [30, 62], tail: -1 }); }
    if (landed) { const sq = 1 - .08 * Math.max(0, 1 - (t - T.leap - .6) / .25); monkey(x, SEAT[0], SEAT[1], 1.6 * sq, { look: [.35, .85], smile: 1, mouth: talk, tail: Math.sin(s * 4), armL: [-60, -30], armR: talk ? [86, -150 + Math.sin(s * 9) * 10] : t > T.safe ? [70, -160] : [60, -30], bob: talk ? Math.sin(s * 12) * 3 : 0 }); }
    if (leaped && lp < 1.6) { const k = seg(t, T.leap, T.leap + .7); x.save(); x.globalAlpha = 1 - k; for (let i = 0; i < 6; i++) { const a = -Math.PI * (.15 + .7 * i / 5), r = 30 + eo(k) * (60 + (i % 3) * 30); x.beginPath(); x.ellipse(from[0] + Math.cos(a) * r, 1196 + Math.sin(a) * r, 8, 12, 0, 0, TAU); x.fillStyle = PAL.paper; x.fill(); x.lineWidth = 2.2; x.strokeStyle = PAL.sumi; x.stroke(); } x.restore(); } },
  // 4: evening. The monkey eats his plums on the bank; the crocodile swims home with nothing
  (x, t) => { const s = q8(t), bite = Math.sin(s * 2.2) > .3;
    above(x, 1136, () => croc(x, lerp(720, 860, seg(t, S[4] - .4, DUR)), 1130 + Math.sin(s * 2.4) * 3, .5, { dir: 1, swish: s * 4, look: [-.7, .3] })); water(x, lerp(720, 860, seg(t, S[4] - .4, DUR)), 1135, 430, t);
    monkey(x, 300, 1326, 2.0, { look: [.5, -.3], smile: 1, tail: Math.sin(s * 2), armL: [-58, -30], armR: bite ? [30, -112] : [56, -70], hold: 'fruit' }); },
];
// ---- slips, seal, captions ----
function slip(x, cx, cy, lines, size, k, o = {}) { if (k <= 0) return; x.save(); x.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = o.words ? x.measureText(o.words.map(w => w.w).join(' ')).width : Math.max(...lines.map(l => x.measureText(l).width)), w = tw + 70 + (o.seal ? 46 : 0), h = lines.length * size * 1.22 + 34, x0 = cx - w / 2, y0 = cy - h / 2 + (1 - k) * 14;
  x.globalAlpha = clamp(k * 1.4); x.fillStyle = '#f3e7c6'; x.fillRect(x0, y0, w, h); x.strokeStyle = PAL.sumi; x.lineWidth = 3.4; x.strokeRect(x0, y0, w, h); x.lineWidth = 1.3; x.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12);
  x.fillStyle = PAL.sumi; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => o.words ? capDraw(x, o.words, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61, { font: x.font, fill: PAL.sumi, hi: '#b3261e' }) : x.fillText(l, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61 + i * size * 1.22));
  if (o.seal) { x.globalAlpha = 1; drawSeal(x, 'M', x0 + 36, y0 + h / 2, 34, k, { normal: true, seed: 3 }); } x.restore(); }
const LABEL = 'THE HEART';   // shown at the top for the whole Short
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
  slip(ctx, W / 2, 610, ['A calm mind beats a strong jaw.'], 66, eo(seg(t, T.moral + .2, T.moral + .55))); slip(ctx, W / 2, 795, ['What would YOU', 'have said?'], 66, eo(seg(t, T.question, T.question + .35)));
  if (t > T.question) drawSeal(ctx, 'M', 800, 930, 70, seg(t, T.question + .45, T.question + .75), { normal: true, seed: 3 });
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(243,231,198,${ss(out) * .92})`; ctx.fillRect(0, 0, W, H); }   // the landing: the picture eases to warm paper
};
window.render(0); window.READY = true;
