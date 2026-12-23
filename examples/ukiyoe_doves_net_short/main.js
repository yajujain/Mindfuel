// "The Doves and the Net" — a Panchatantra fable as five woodblock prints. Engine: lemo-opuscar ukiyo-e print.js (MIT).
import { clamp, lerp, seg, ss, eio, eo, ei, back, hash, TAU } from './lib.js';
import { W, H, FR, PAL, TX, mk, buildTextures, inkify, stampLayer, drawSeal, line, smooth } from './print.js';
import { VIEWS } from './views.js';
import { dove, net, hunter, mouse, grain, DOVE, DOVEG } from './figs.js';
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
const T = { word: M(0, 1) + 1.55, rice: M(1, 0), land: M(1, 0) + .85, fall: M(1, 0) + 1.95, pull: M(2, 0), held: M(2, 0) + 1.85, king: M(2, 1), cry: M(2, 2), beat: M(3, 0), rose: M(3, 0) + 1.75, hunter: M(3, 1), gave: M(3, 1) + .95,
  mouse: M(4, 0), free: M(4, 0) + 1.9, moral: M(4, 1), question: M(4, 2), end: ME(4, 2) };
const EV = [{ t: 0, type: 'flutter' }, { t: 1.4, type: 'flutter' }, { t: T.word, type: 'word' }, { t: T.rice + .2, type: 'wings' }, { t: T.land, type: 'land' }, { t: T.fall - .3, type: 'netfall' }, { t: T.fall + .15, type: 'flutter' },
  { t: T.pull, type: 'strain' }, { t: T.pull + .8, type: 'strain' }, { t: T.held, type: 'held' }, { t: T.cry, type: 'cry' }, { t: T.beat, type: 'wings' }, { t: T.beat + .9, type: 'wings' }, { t: T.rose - .3, type: 'rise' }, { t: T.rose + .5, type: 'wings' },
  { t: T.hunter, type: 'run' }, { t: T.gave, type: 'slump' }, { t: T.mouse + .2, type: 'chew' }, { t: T.free, type: 'free' }, { t: T.moral, type: 'stamp' }, { t: T.question, type: 'stamp' }];
for (let i = 1; i < NS; i++) EV.push({ t: S[i] - .3, type: 'slide' });
// ---- camera: keyframes per sheet in sheet coordinates [t, x, y, zoom], eased between keys ----
const KEYS = [
  [[0, 640, 1060, 1.9], [1.2, 636, 1056, 1.8], [1.9, 555, 1020, 1.13], [T.word - .5, 555, 1014, 1.17], [T.word, 640, 1056, 1.8], [S[1], 640, 1054, 1.86]],
  [[S[1], 640, 640, 1.2], [T.land, 580, 1010, 1.34], [T.fall - .3, 580, 1010, 1.36], [T.fall + .1, 555, 1004, 1.16], [S[2], 555, 1008, 1.19]],
  [[S[2], 555, 1014, 1.2], [T.king - .3, 555, 1014, 1.26], [T.king + .2, 650, 1056, 1.9], [T.cry - .15, 655, 1056, 2.0], [T.cry + .1, 690, 1050, 2.3], [S[3], 690, 1050, 2.35]],
  [[S[3], 540, 1060, 1.3], [T.rose - .4, 540, 1050, 1.26], [T.rose + .9, 540, 640, 1.2], [T.hunter - .1, 540, 650, 1.22], [T.hunter + .4, 560, 900, 1.04], [T.gave, 570, 904, 1.06], [T.gave + .35, 800, 1090, 1.6], [S[4], 800, 1090, 1.64]],
  [[S[4], 650, 1125, 1.9], [T.mouse + 1.3, 640, 1125, 1.8], [T.free, 560, 1040, 1.25], [T.moral, 600, 950, 1.2], [DUR, 600, 930, 1.22]],
];
function camIn(i, t) { const k = KEYS[i]; if (t <= k[0][0]) return k[0].slice(1); for (let j = 0; j < k.length - 1; j++) if (t < k[j + 1][0]) { const e = eio(seg(t, k[j][0], k[j + 1][0])); return [1, 2, 3].map(q => lerp(k[j][q], k[j + 1][q], e)); } return k[k.length - 1].slice(1); }
function camAt(t) {
  let i = 0; while (i < NS - 1 && t >= S[i + 1] - .3) i++;
  let [fx, fy, z] = camIn(i, t); const [ox, oy] = cell(i); let x = ox + fx, y = oy + fy;
  if (i > 0 && t < S[i] + .3) { const [px, py] = cell(i - 1), p = camIn(i - 1, S[i] - .3), a = camIn(i, S[i] + .3), e = eio(seg(t, S[i] - .3, S[i] + .3)); x = lerp(px + p[0], ox + a[0], e); y = lerp(py + p[1], oy + a[1], e); z = lerp(p[2], a[2], e) * (1 - Math.sin(e * Math.PI) * .1); }
  return { x, y, z };
}
// ---- live figures, per sheet (sheet coordinates) ----
// the flock on the ground: two birds at the back, two in front, the king in the middle. [x, y, scale, dir, colour]
const BIRDS = [[400, 985, .8, 1, DOVEG], [765, 985, .8, -1, DOVE], [255, 1150, 1.1, 1, DOVE], [885, 1150, 1.1, -1, DOVEG], [600, 1135, 1.5, 1, DOVE]];
const DOME = [[90, 1222], [100, 1040], [270, 890], [560, 826], [850, 890], [1010, 1040], [1020, 1222], [780, 1238], [340, 1238]];
// f(i) gives each bird's pose and an offset [dx, dy]
function flock(x, f) { BIRDS.forEach((b, i) => { const o = f(i) || {}, d = o.off || [0, 0]; dove(x, b[0] + d[0], b[1] + d[1], b[2], { dir: b[3], col: b[4], stand: true, king: i === 4, ...o }); }); }
// the net over them; w(i) moves each point of the rim
const dome = w => DOME.map((p, i) => { const d = w ? w(i) : [0, 0]; return [p[0] + d[0], p[1] + d[1]]; });
function rays(x, cx, cy, k) { if (k <= 0 || k >= 1) return; x.save(); x.globalAlpha = 1 - k * k; x.strokeStyle = PAL.beni; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = -1.5 + i * .22, r0 = 34 + eo(k) * 34, r1 = r0 + 30 + (i % 2) * 14; x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.stroke(); } x.restore(); }
const RICE = Array.from({ length: 16 }, (_, i) => [330 + hash(i * 3.1) * 520, 1168 + hash(i * 7.7) * 50, hash(i * 1.3) * 3]);
// the flock in the air, each bird holding the rim in its beak; the net hangs under them
const AIR = [[-372, 26, .85, DOVEG], [-190, -8, .85, DOVE], [190, -8, .85, DOVEG], [372, 26, .85, DOVE], [0, -30, 1.2, DOVE]];
function carry(x, cx, cy, sag, t, sync = 1) { const s = q8(t), bk = AIR.map((a, i) => [cx + a[0] + 106 * a[2], cy + a[1] - 46 * a[2] + Math.sin(s * 5 + i) * 3]).sort((p, q) => p[0] - q[0]);
  const L = bk[0], R = bk[bk.length - 1], pts = [...bk, [R[0] + 6, R[1] + sag * .5], [cx + 250, cy + sag * .95], [cx + 40, cy + sag * 1.12], [cx - 190, cy + sag * .95], [L[0] - 40, L[1] + sag * .5]];
  net(x, pts);
  AIR.forEach((a, i) => dove(x, cx + a[0], cy + a[1] + Math.sin(s * 5 + i) * 3, a[2], { col: a[3], king: i === 4, flap: Math.sin(s * 11 + (1 - sync) * i * 1.7), look: [.6, -.5] })); }
const LIVE = [
  // 0: the hook. The flock under the net; the close-up is the king
  (x, t) => { const s = q8(t);
    flock(x, i => ({ worry: .9, look: i === 4 ? [Math.sin(s * 2.2) > 0 ? .8 : -.6, -.6] : [.4, -.8], flap: i === 4 ? null : (Math.sin(s * 7 + i * 2) > .2 ? Math.abs(Math.sin(s * 13 + i)) * .7 : null), off: [0, i === 4 ? 0 : -Math.max(0, Math.sin(s * 7 + i * 2)) * 14] }));
    net(x, dome(i => [Math.sin(s * 4 + i * 1.9) * 7, i < 7 && i > 0 ? Math.sin(s * 5 + i) * 8 : 0])); },
  // 1: rice on the ground; the flock comes down, pecks, and the net falls
  (x, t) => { const s = q8(t), nk = ei(seg(t, T.fall - .4, T.fall + .02)), under = t > T.fall;
    for (const [gx, gy, r] of RICE) grain(x, gx, gy, r);
    flock(x, i => { const a = T.rice + .1 + [.25, .35, .1, .45, 0][i] * 1.1, k = eo(seg(t, a, a + .75)), b = BIRDS[i];
      if (k < 1) return { off: [(1 - k) * (b[3] > 0 ? -360 : 360), (1 - k) * (-760 - i * 40)], flap: Math.sin(s * 12 + i), stand: false, look: [.5, .8] };
      return under ? { worry: 1, look: [.2, -.9], flap: Math.abs(Math.sin(s * 13 + i)) * .8, off: [0, -8] } : { peck: Math.sin(s * 7 + i * 1.6) > 0 ? .85 : .1, look: [.5, .8] }; });
    if (nk > 0) net(x, dome(() => [0, (1 - nk) * -1250])); },
  // 2: every bird pulls its own way; the net holds; the king cries out
  (x, t) => { const s = q8(t), pull = ss(seg(t, T.pull, T.pull + .3)) * (1 - ss(seg(t, T.held - .15, T.held + .15))), tired = t > T.held && t < T.cry, cry = t >= T.cry && t < ME(2, 2) + .1, after = t > T.cry + .55;
    const tug = Math.sin(s * 9), DIRS = [[-.5, -1], [.5, -1], [-1, -.1], [1, -.1], [0, 0]];
    flock(x, i => { if (i === 4) return { worry: pull > .3 ? .8 : 0, look: cry || after ? [.7, -.4] : pull > .3 ? [tug > 0 ? .8 : -.8, -.3] : [.3, -.2], mouth: cry ? .8 + .2 * Math.sin(s * 14) : 0, off: [0, cry ? -10 : 0] };
      if (after) return { dir: 1, look: [.7, -.4], flap: Math.sin(s * 11), off: [0, -6] };
      const d = DIRS[i], k = pull * (.6 + .4 * Math.sin(s * 9 + i * 2.1)); return { dir: d[0] < 0 ? -1 : 1, worry: pull > .3 ? 1 : tired ? .6 : 0, flap: pull > .3 ? Math.sin(s * 14 + i * 1.3) : null, look: tired ? (t > T.king + .3 ? [BIRDS[i][0] < 600 ? .8 : -.8, .1] : [.2, .8]) : [.6, -.4], peck: tired && t < T.king + .3 ? .3 : 0, off: [d[0] * 46 * k, d[1] * 40 * k] }; });
    net(x, dome(i => { const P = [[-1, 0], [-1, -.2], [-.6, -.8], [0, -1], [.6, -.8], [1, -.2], [1, 0], [0, 0], [0, 0]][i], k = pull * (.5 + .5 * Math.sin(s * 9 + i * 2.3)); return [P[0] * 34 * k, P[1] * 34 * k + (after ? Math.sin(s * 11) * 6 * (i > 0 && i < 6 ? 1 : 0) : 0)]; }));
    rays(x, 600 + 108 * 1.5, 1135 - 46 * 1.5 - 10, seg(t, T.cry, T.cry + .7)); },
  // 3: every wing beats at once; the net rises; the hunter runs and gives up
  (x, t) => { const s = q8(t), up = eio(seg(t, T.rose - .5, T.rose + 1.1)), drift = seg(t, T.hunter, S[4] + .4), cy = lerp(1130, 500, up) - drift * 50 + Math.sin(s * 3) * 6 * up;
    const run = eo(seg(t, T.hunter - .2, T.gave)), hx = lerp(1230, 800, run), gave = ss(seg(t, T.gave, T.gave + .3));
    if (t > T.hunter - .3) hunter(x, hx, 1296, 1.7, { dir: -1, run: gave > 0 ? null : s * 13, arm: gave > 0 ? lerp(2.2, -1.35, gave) : 2.2 + Math.sin(s * 12) * .25, slump: gave });
    carry(x, 540 - drift * 40, cy, lerp(120, 230, up), t); },
  // 4: far away, the mouse chews the knots; the flock walks free
  (x, t) => { const s = q8(t), open = ss(seg(t, T.free - .3, T.free + .5)), chew = t > T.mouse - .2 && t < T.free + .2, done = t > T.free + .3;
    const NETP = [[80, 1236], [96, 1080], [220, 975], [390, 945], [540, 990], [606, 1100], [600, 1236], [340, 1250]].map(p => [p[0], 1240 - (1240 - p[1]) * (1 - .86 * open)]);
    const B4 = [[215, 1075, .75, 1, DOVEG, 270, 470], [470, 1050, .75, 1, DOVE, 640, 440], [180, 1178, .9, 1, DOVE, 450, 400], [860, 1000, .8, -1, DOVEG, 850, 480]];
    B4.forEach((b, i) => { if (i === 3) { const k = eo(seg(t, T.free + .7, T.free + 1.5)); if (k > 0) dove(x, lerp(1200, b[5], k), b[6] + Math.sin(s * 3 + i) * 10, b[2], { dir: -1, col: b[4], flap: Math.sin(s * 10 + i), look: [-.5, .6] }); return; }
      const a = T.free + .25 + i * .22, k = eio(seg(t, a, a + .9)); dove(x, lerp(b[0], b[5], k), lerp(b[1], b[6], k) + (k >= 1 ? Math.sin(s * 3 + i) * 10 : 0), b[2], { dir: b[3], col: b[4], stand: k <= 0, flap: k > 0 ? Math.sin(s * 10 + i * 2) : null, worry: open < .3 ? .5 : 0, look: k > 0 ? [.6, .5] : [.8, .1] }); });
    const kk = eo(seg(t, T.free + .2, T.free + .9)), bow = done ? .16 + .16 * Math.max(0, Math.sin(s * 2.4)) : 0;
    dove(x, lerp(370, 400, kk), lerp(1150, 1168, kk) - Math.sin(Math.PI * kk) * 40, 1.3, { king: true, stand: true, look: [.8, .2], peck: bow, flap: kk > 0 && kk < 1 ? Math.sin(s * 12) : null });
    if (open < .97) net(x, NETP); else net(x, NETP, { sp: 46 });
    mouse(x, 780, 1216, 1.6, { dir: -1, chew: chew ? Math.abs(Math.sin(s * 15)) : 0, tail: Math.sin(s * 3), smile: !chew }); },
];
// ---- slips, seal, captions ----
function slip(x, cx, cy, lines, size, k, o = {}) { if (k <= 0) return; x.save(); x.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = o.words ? x.measureText(o.words.map(w => w.w).join(' ')).width : Math.max(...lines.map(l => x.measureText(l).width)), w = tw + 70 + (o.seal ? 46 : 0), h = lines.length * size * 1.22 + 34, x0 = cx - w / 2, y0 = cy - h / 2 + (1 - k) * 14;
  x.globalAlpha = clamp(k * 1.4); x.fillStyle = '#f3e7c6'; x.fillRect(x0, y0, w, h); x.strokeStyle = PAL.sumi; x.lineWidth = 3.4; x.strokeRect(x0, y0, w, h); x.lineWidth = 1.3; x.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12);
  x.fillStyle = PAL.sumi; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => o.words ? capDraw(x, o.words, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61, { font: x.font, fill: PAL.sumi, hi: '#b3261e' }) : x.fillText(l, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61 + i * size * 1.22));
  if (o.seal) { x.globalAlpha = 1; drawSeal(x, 'M', x0 + 36, y0 + h / 2, 34, k, { normal: true, seed: 3 }); } x.restore(); }
const LABEL = 'THE NET';   // shown at the top for the whole Short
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
  slip(ctx, W / 2, 610, ['Alone, we are trapped.', 'Together, we fly.'], 66, eo(seg(t, T.moral + .2, T.moral + .55))); slip(ctx, W / 2, 795, ['Who is in YOUR flock?'], 66, eo(seg(t, T.question, T.question + .35)));
  if (t > T.question) drawSeal(ctx, 'M', 800, 930, 70, seg(t, T.question + .45, T.question + .75), { normal: true, seed: 3 });
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(243,231,198,${ss(out) * .92})`; ctx.fillRect(0, 0, W, H); }   // the landing: the picture eases to warm paper
};
window.render(0); window.READY = true;
