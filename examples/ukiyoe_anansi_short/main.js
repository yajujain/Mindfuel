// "Anansi and the Pot of Wisdom" — a folk tale from Ghana as four woodblock prints. Engine: lemo-opuscar ukiyo-e print.js (MIT).
import { clamp, lerp, seg, ss, eio, eo, hash, TAU } from './lib.js';
import { W, H, FR, PAL, TX, mk, buildTextures, inkify, stampLayer, drawSeal, line, smooth } from './print.js';
import { VIEWS } from './views.js';
import { spider, climber, pot, shard, spark } from './figs.js';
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
const T = { pull: M(0, 1) - .2, want: M(1, 0), tie: M(1, 1), climb: M(1, 1) + 1.45, slip: M(1, 2), slip2: M(1, 2) + .62, shout: M(2, 0), right: M(2, 1), fury: M(2, 2), throw: M(2, 2) + 2.25, smash: M(2, 3) - .05, blow: M(2, 4), moral: M(3, 0), question: M(3, 1), end: ME(3, 1) };
const EV = [{ t: 0, type: 'sparkle' }, { t: 1.2, type: 'sparkle' }, { t: T.pull, type: 'lid' }, { t: T.tie + .5, type: 'tie' }, { t: T.climb, type: 'climb' }, { t: T.slip, type: 'slip' }, { t: T.slip2, type: 'slip' }, { t: T.shout, type: 'shout' }, { t: T.fury + .7, type: 'lift' }, { t: T.throw, type: 'throw' }, { t: T.smash, type: 'smash' }, { t: T.blow, type: 'blow' }, { t: T.moral, type: 'stamp' }, { t: T.question, type: 'stamp' }];
for (let i = 1; i < NS; i++) EV.push({ t: S[i] - .3, type: 'slide' });
// ---- camera: keyframes per sheet in sheet coordinates [t, x, y, zoom], eased between keys ----
const KEYS = [
  [[0, 525, 1090, 1.34], [T.pull, 530, 1080, 1.28], [T.pull + .7, 540, 960, 1.0], [S[1], 540, 950, 1.04]],
  [[S[1], 690, 1125, 1.5], [T.tie + .2, 680, 1120, 1.45], [T.climb, 600, 1000, 1.12], [T.slip - .25, 650, 700, 1.3], [T.slip + .35, 690, 880, 1.6], [S[2], 690, 960, 1.62]],
  [[S[2], 300, 1150, 1.85], [T.right - .5, 302, 1146, 1.9], [T.right + .15, 872, 690, 1.7], [T.fury + .5, 875, 670, 1.76], [T.throw - .1, 872, 640, 1.7], [T.throw + .55, 540, 960, 1.0], [T.smash - .3, 540, 960, 1.0], [T.smash + .2, 560, 1090, 1.12], [T.blow, 560, 1080, 1.1], [T.blow + .9, 540, 960, 1.0], [S[3], 560, 960, 1.0]],
  [[S[3], 540, 1000, 1.1], [DUR, 540, 960, 1.0]],
];
function camIn(i, t) { const k = KEYS[i]; if (t <= k[0][0]) return k[0].slice(1); for (let j = 0; j < k.length - 1; j++) if (t < k[j + 1][0]) { const e = eio(seg(t, k[j][0], k[j + 1][0])); return [1, 2, 3].map(q => lerp(k[j][q], k[j + 1][q], e)); } return k[k.length - 1].slice(1); }
function camAt(t) {
  let i = 0; while (i < NS - 1 && t >= S[i + 1] - .3) i++;
  let [fx, fy, z] = camIn(i, t); const [ox, oy] = cell(i); let x = ox + fx, y = oy + fy;
  if (i > 0 && t < S[i] + .3) { const [px, py] = cell(i - 1), p = camIn(i - 1, S[i] - .3), a = camIn(i, S[i] + .3), e = eio(seg(t, S[i] - .3, S[i] + .3)); x = lerp(px + p[0], ox + a[0], e); y = lerp(py + p[1], oy + a[1], e); z = lerp(p[2], a[2], e) * (1 - Math.sin(e * Math.PI) * .1); }
  return { x, y, z };
}
// ---- live figures, per sheet (sheet coordinates) ----
const AN = {}, SON = { col: PAL.beni, band: PAL.ochreL, head: '#f0dcae', legc: PAL.wood };
const ei3 = k => k * k;
// how high Anansi is on the tall tree (sheet 1): up, a slip, up a little, a longer slip
function climbY(t) { if (t < T.slip) return lerp(1100, 640, eio(seg(t, T.climb, T.slip - .12))); if (t < T.slip2) return lerp(lerp(640, 940, ei3(seg(t, T.slip, T.slip + .28))), 820, eio(seg(t, T.slip + .32, T.slip2))); return lerp(820, 1040, ei3(seg(t, T.slip2, T.slip2 + .3))); }
const SMASH = [820, 1290], NSP = 46;
const LIVE = [
  // 0: the sparks of wisdom spiral into the pot while Anansi watches; then the lid goes on
  (x, t) => { const s = q8(t), mouth = [300, 1215 - 92 * 2.4], open = t < T.pull + .35, lookA = Math.atan2(mouth[1] - 250 - 1175, mouth[0] - 700) + Math.sin(s * 2.2) * .5;
    spider(x, 700, 1335, 2.6, { ...AN, step: open ? s * 3 : null, bob: Math.sin(s * 3) * 3, look: open ? [Math.cos(lookA), Math.sin(lookA)] : [-.6, .5], smile: 1, armL: open ? [-112, -128 + Math.sin(s * 3) * 6] : [-118, -150], armR: [58, -6] });
    pot(x, 300, 1215, 2.4, { lid: !open });
    if (t < T.pull + .5) for (let i = 0; i < 30; i++) { const ta = .25 + hash(i * 3.7) * (T.pull + .1), k = seg(t, ta - 1.7, ta); if (k <= 0 || k >= 1) continue; const R = (260 + hash(i * 1.3) * 430) * (1 - eio(k)), a = hash(i * 5.1) * TAU + k * 2.6 * (i % 2 ? 1 : -1), up = -Math.abs(Math.sin(a)) * .35;
      spark(x, mouth[0] + Math.cos(a) * R, mouth[1] - 30 + (Math.sin(a) * .7 + up - .45) * R, (15 + hash(i * 9) * 16) * (1 - k * .5), t * 2 + i, Math.min(1, k * 6)); }
    if (open) for (let i = 0; i < 4; i++) spark(x, mouth[0] - 54 + i * 36, mouth[1] - 44 - Math.abs(Math.sin(s * 2 + i * 1.4)) * 34, 13 + (i % 2) * 6, s + i, 1); },
  // 1: he hugs the pot, ties it to his belly, climbs, and slips
  (x, t) => { const s = q8(t);
    if (t < T.tie + .55) { const sly = Math.sin(s * 3.2), hug = ss(seg(t, T.tie, T.tie + .5));
      spider(x, lerp(770, 720, hug), 1335, 2.3, { ...AN, step: hug > 0 ? s * 9 : null, look: [sly > 0 ? .9 : -.9, .25], smile: .6, armL: [-76, -92], armR: [lerp(56, -30, hug), lerp(-6, -70, hug)] }); pot(x, lerp(565, 600, hug), 1238, 1.6, { lid: true });
    } else { const y = climbY(t), slipping = (t > T.slip && t < T.slip + .3) || (t > T.slip2 && t < T.slip2 + .32), after = t > T.slip2 + .3;
      climber(x, 610, y, 2.1, { ...AN, pot: 'belly', crawl: slipping ? s * 20 : y / 26, look: slipping ? [0, 1] : after ? [-.5, -.8] : [-.2, -.9], mouth: slipping ? 1 : 0, angry: after ? .7 : 0, shake: slipping ? Math.sin(t * 60) * 5 : 0 });
      if (slipping || (t > T.slip + .3 && t < T.slip + .55)) for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(680 + k * 46, y - 250 - k * 14); x.lineTo(680 + k * 46, y - 330 - k * 14); x.lineWidth = 5; x.strokeStyle = PAL.sumi; x.lineCap = 'round'; x.stroke(); }
      if (after) for (const k of [0, 1]) { x.beginPath(); x.ellipse(910 + k * 40, y - 150 + ((s * 60 + k * 30) % 70), 7, 11, 0, 0, TAU); x.fillStyle = PAL.sky; x.fill(); x.lineWidth = 2.2; x.strokeStyle = PAL.sumi; x.stroke(); } } },
  // 2: the son calls up; Anansi listens, rages, hurls the pot; it smashes and the wisdom flies out
  (x, t) => { const s = q8(t), talk = t > T.shout && t < ME(2, 0) ? .4 + .6 * Math.abs(Math.sin(s * 12)) : 0, lifted = ss(seg(t, T.fury + .6, T.fury + 1.1)), thrown = t >= T.throw, hit = t >= T.smash, cy = 700;
    const rage = ss(seg(t, T.fury + .1, T.fury + .7)) * (hit ? 1 - ss(seg(t, T.smash + .3, T.smash + 1.2)) : 1), hd = '#' + [0, 1, 2].map(i => Math.round(lerp([0xe2, 0xc2, 0x7e][i], [0xd8, 0x6a, 0x4c][i], rage)).toString(16).padStart(2, '0')).join('');
    climber(x, 700, cy, 1.7, { ...AN, head: hd, pot: thrown ? null : lifted > .5 ? 'up' : 'belly', potRot: Math.sin(s * 14) * .12, crawl: 1.2, look: hit ? [-.1, 1] : t > T.right - .6 ? [-.9, .55] : [-.2, -.9], angry: rage, mouth: hit ? .5 : t > T.throw - .5 && t < T.throw + .4 ? 1 : 0, shake: rage > .5 && !thrown ? Math.sin(t * 50) * 3 : 0 });
    const flee = ss(seg(t, T.throw + .2, T.throw + .8));
    spider(x, lerp(300, 292, flee), 1335, 2.1, { ...SON, step: talk || (flee > 0 && flee < 1) ? s * 8 : null, bob: talk ? -Math.abs(Math.sin(s * 6)) * 8 : 0, look: hit ? [.9, .3] : [.6, -.8], mouth: talk || (hit && t < T.blow) ? Math.max(talk, .6) : 0, armR: t > T.shout - .2 && t < T.fury ? [108, -170 + Math.sin(s * 7) * 8] : [56, -6], smile: t > T.blow ? 1 : 0 });
    if (thrown && !hit) { const k = seg(t, T.throw, T.smash), px = lerp(885, SMASH[0], k), py = lerp(360, SMASH[1] - 40, k * k) - 110 * Math.sin(Math.PI * k) * (1 - k); pot(x, px, py, 1.2, { lid: true, rot: k * 5.2 }); }
    if (hit) { const d = t - T.smash;
      for (let i = 0; i < 9; i++) { const a = -Math.PI * (.08 + .84 * hash(i * 2.3)), v = 420 + hash(i * 7) * 380, vx = Math.cos(a) * v, vy = Math.sin(a) * v, tl = -2 * vy / 2600, dd = Math.min(d, tl); shard(x, SMASH[0] + vx * dd, SMASH[1] + 34 + vy * dd + 1300 * dd * dd, 2.0 + hash(i) * .8, dd * (6 + i) * (i % 2 ? 1 : -1) + i, i); }
      const tb = Math.max(0, t - T.blow);
      for (let i = 0; i < NSP; i++) { const a = -Math.PI * (.04 + .92 * hash(i * 1.9)), R = (110 + hash(i * 4.3) * 420) * eo(seg(d, 0, .9 + hash(i) * .4)), w = Math.pow(Math.max(0, tb - hash(i * 8.8) * .5), 1.7) * (380 + hash(i * 3) * 300);
        spark(x, SMASH[0] + Math.cos(a) * R * .9 + w, SMASH[1] - 20 + Math.sin(a) * R - tb * 60 * hash(i * 6) + Math.sin(s * 3 + i) * 8, 14 + hash(i * 9) * 20, t * 1.5 + i, Math.min(1, d * 8)); } } },
  // 3: the wisdom drifts over the whole land; father and son look up
  (x, t) => { const s = q8(t);
    for (let i = 0; i < 42; i++) { const t0 = T.blow + .5 + hash(i * 2.9) * 1.8, k = eo(seg(t, t0, t0 + 1.9)); if (k <= 0) continue; const hx = 90 + hash(i * 1.37) * 900, hy = 330 + hash(i * 7.7) * 740 - (i % 5 === 0 ? 90 : 0), px = lerp(-80, hx, k), py = lerp(820 + hash(i) * 300, hy, k) - Math.sin(k * Math.PI) * 120 + Math.sin(s * 1.6 + i) * 7;
      spark(x, px, py, (13 + hash(i * 9) * 19) * (.85 + .15 * Math.sin(s * 4 + i * 2)), t * .8 + i, 1); }
    spider(x, 340, 1338, 2.1, { ...AN, look: [.3, -.9], smile: 1, bob: Math.sin(s * 2) * 2 }); spider(x, 800, 1338, 1.45, { ...SON, look: [-.2, -.9], smile: 1, armL: [-96, -168 + Math.sin(s * 5) * 8], bob: Math.sin(s * 2 + 1) * 2 }); },
];
// ---- slips, seal, captions ----
function slip(x, cx, cy, lines, size, k, o = {}) { if (k <= 0) return; x.save(); x.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = o.words ? x.measureText(o.words.map(w => w.w).join(' ')).width : Math.max(...lines.map(l => x.measureText(l).width)), w = tw + 70 + (o.seal ? 46 : 0), h = lines.length * size * 1.22 + 34, x0 = cx - w / 2, y0 = cy - h / 2 + (1 - k) * 14;
  x.globalAlpha = clamp(k * 1.4); x.fillStyle = '#f3e7c6'; x.fillRect(x0, y0, w, h); x.strokeStyle = PAL.sumi; x.lineWidth = 3.4; x.strokeRect(x0, y0, w, h); x.lineWidth = 1.3; x.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12);
  x.fillStyle = PAL.sumi; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => o.words ? capDraw(x, o.words, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61, { font: x.font, fill: PAL.sumi, hi: '#b3261e' }) : x.fillText(l, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61 + i * size * 1.22));
  if (o.seal) { x.globalAlpha = 1; drawSeal(x, 'M', x0 + 36, y0 + h / 2, 34, k, { normal: true, seed: 3 }); } x.restore(); }
const LABEL = 'ANANSI';   // shown at the top for the whole Short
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
  slip(ctx, W / 2, 292, ['an Anansi tale from Ghana'], 36, Math.min(1, seg(t, S[1] - .35, S[1] - .7) ), { w: 'italic 400' });   // the title slip sits small under the label while the hook plays
  slip(ctx, W / 2, 610, ['No one holds all the wisdom.'], 72, eo(seg(t, T.moral + .2, T.moral + .55))); slip(ctx, W / 2, 795, ['Who taught you', 'something unexpected?'], 66, eo(seg(t, T.question, T.question + .35)));
  if (t > T.question) drawSeal(ctx, 'M', 860, 935, 70, seg(t, T.question + .45, T.question + .75), { normal: true, seed: 3 });
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(243,231,198,${ss(out) * .92})`; ctx.fillRect(0, 0, W, H); }   // the landing: the picture eases to warm paper
};
window.render(0); window.READY = true;
