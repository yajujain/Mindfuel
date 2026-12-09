// "The Forest Man" (real life: Jadav Payeng and the Molai forest, a sandbar of the Brahmaputra, Assam, India, from 1979) as a paper-cut lightbox Short. 1080x1920, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json).
// One stack (far hills, the river, the back of the sandbar, the sand, a near frame) in five lighting moods; the forest is live and grows with `g`.
import { clamp, lerp, seg, eio, eo, back, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person, sapling, bamboo, tree, snake, flyer, tiger, elephant } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 1330, DY = 1262, MS = 1.5;
// ---------- the stack ----------
const line = (x, f, y1 = H) => { x.beginPath(); x.moveTo(0, y1); for (let px = -210; px <= 1290; px += 20) x.lineTo(X(px), f(px)); x.lineTo(LW, y1); x.closePath(); x.fill(); };
const STACK = makeStack([
  x => line(x, px => 1000 - 34 * Math.sin(px * .0085 + .6) - 16 * Math.sin(px * .021), 1120),
  x => line(x, px => 1086 + Math.sin(px * .05) * 2.5),
  x => line(x, px => DY + Math.sin(px * .006 + 1) * 14 + Math.sin(px * .021) * 4),
  x => line(x, px => GY + Math.sin(px * .008) * 5),
  x => { const R = mulberry(9); for (let px = -240; px < 1320; px += 58) { x.beginPath(); x.arc(X(px), 1752 + R() * 22, 48 + R() * 30, 0, TAU); x.fill(); } x.fillRect(0, 1756, LW, H);
    x.lineWidth = 8; x.lineCap = 'round'; for (let k = 0; k < 70; k++) { const px = -230 + R() * 1540, h = 50 + R() * 70; x.beginPath(); x.moveTo(X(px), 1740); x.quadraticCurveTo(X(px + (R() - .5) * 26), 1740 - h * .6, X(px + (R() - .5) * 60), 1740 - h); x.stroke(); } },
]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  gold: { sky: ['#f2a85e', '#fdeec6'], layers: ['#e6b884', '#a9c2b8', '#d09a5e', '#b87c46', '#1e0e07'], fig: { 3: '#2b140a', 2: '#5f7a2c', 1: '#8a9a5a' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: BL, sun: [820, 640, 74] },
  heat: { sky: ['#f7c048', '#fff6d2'], layers: ['#efcd92', '#c3ccb4', '#e0ab68', '#c88c4c', '#2a1508'], fig: { 3: '#3a1c0c', 2: '#7a7a30', 1: '#a0a060' }, light: 'rgba(255,250,220,1)', rim: 'rgba(255,250,228,.95)', glow: 1, blur: BL, sun: [540, 470, 120] },
  storm: { sky: ['#4d6787', '#c5d3d6'], layers: ['#8499ad', '#5b84a8', '#4f7da3', '#3f678c', '#141a22'], fig: { 3: '#16202c', 2: '#4f7da3' }, light: 'rgba(214,228,240,1)', rim: 'rgba(232,242,250,.9)', glow: .7, blur: BL, sun: [540, -400, 10] },
  green: { sky: ['#7fcbe6', '#fff3c4'], layers: ['#a8cfb6', '#63acc6', '#58a455', '#3f6e2b', '#0e1f0b'], fig: { 3: '#15250e', 2: '#2f7d3b', 1: '#78b784', 4: '#1c4a1e' }, light: 'rgba(255,250,222,1)', rim: 'rgba(255,252,232,.95)', glow: .9, blur: BL, sun: [300, 380, 80] },
  dusk: { sky: ['#4a3a86', '#f3a070'], layers: ['#c292a8', '#8273ac', '#4a7a58', '#3c4a2c', '#0e0a18'], fig: { 3: '#1a1024', 2: '#2c5f42', 1: '#6e8e8c' }, light: 'rgba(255,220,160,1)', rim: 'rgba(255,230,196,.92)', glow: .85, blur: BL, sun: [820, 700, 70] },
};
for (const k in LAD) ladderOf(STACK, k, LAD[k]);
// ---------- helpers ----------
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
const sparkle = (e, t, x, y, n, a, spread = 120, seed = 5) => { const R = mulberry(seed); for (let k = 0; k < n; k++) { const ph = (t * (.5 + R() * .5) + R()) % 1, ex = x + (R() - .5) * spread + Math.sin(t * 3 + k) * 8, ey = y - ph * 170 + (R() - .5) * 40; e.fillStyle = `rgba(255,${236 + (R() * 18 | 0)},170,${a * Math.sin(ph * Math.PI)})`; e.beginPath(); e.arc(ex, ey, 2.5 + R() * 3.5, 0, TAU); e.fill(); } };
// the forest: back row (sheet 1) and middle row (sheet 2). d = when in the growth 0..1 each tree starts.
const FAR = (() => { const R = mulberry(41); return Array.from({ length: 10 }, (_, i) => ({ x: -90 + i * 138 + R() * 50, h: 520 + R() * 230, d: R() * .5, kind: i % 3 === 1 ? 1 : 0, seed: 60 + i })); })();
const MID = (() => { const R = mulberry(17); return [[-40, 900], [130, 720], [300, 980], [470, 640], [640, 860], [800, 1010], [950, 760], [1110, 930]].map(([x, h], i) => ({ x, h, d: [.05, .3, .12, .5, .22, 0, .42, .18][i], kind: i % 3 === 2 ? 1 : 0, seed: 20 + i })); })();
const grown = (g, d) => g <= d ? 0 : back(seg(g, d, d + .45), 1.2);
const trees = (c, t, list, base, g) => { if (g <= 0) return; for (const q of list) tree(c, q.x, base, q.h, grown(g, q.d), q.seed, q.kind, Math.sin(t * 1.1 + q.seed) * .012); };
const canopy = (c, t, g) => { if (g <= .5) return; const k = eo(seg(g, .5, 1)), R = mulberry(77), dy = lerp(-520, 0, k); c.beginPath();
  for (let i = 0; i < 26; i++) { const side = i % 2, px = side ? 800 + R() * 420 : -130 + R() * 400, py = R() * R() * 230 + dy + Math.sin(t * 1.3 + i) * 5, r = 60 + R() * 70; c.moveTo(px + r, py); c.arc(px, py, r, 0, TAU); }
  for (let i = 0; i < 9; i++) { const px = 300 + i * 60 + R() * 30, r = 50 + R() * 40; c.moveTo(px + r, dy - 30); c.arc(px, dy - 30 + R() * 40, r, 0, TAU); } c.fill();
  };
const wave = (c, t, lv) => { if (lv <= 0) return; const top = lerp(1330, 960, lv); c.beginPath(); c.moveTo(-40, H); for (let px = -40; px <= 1120; px += 16) c.lineTo(px, top + Math.sin(px * .011 - t * 3.4) * 30 + Math.sin(px * .029 + t * 5) * 11); c.lineTo(1120, H); c.closePath(); c.fill(); };
const waveY = (t, lv, px) => lerp(1330, 960, lv) + Math.sin(px * .011 - t * 3.4) * 30 + Math.sin(px * .029 + t * 5) * 11;
const GL = (() => { const R = mulberry(9); return Array.from({ length: 34 }, () => [R() * 1100 - 10, 1100 + R() * R() * 150, 20 + R() * 46, R() * 6.28]); })();
// the world: o = { g (forest 0..1), mid(c2), figs(c3), em3(e), sun [x,y,r], heat 0..1, wave 0..1, rain 0..1, shafts 0..1, birds 0..1 }
function world(c, t, key, camX, o = {}) {
  const L = LAD[key], [sx, sy, sr] = o.sun || L.sun, g = o.g || 0;
  const mid = c2 => { wave(c2, t, o.wave || 0); trees(c2, t, MID, DY + 26, g); if (o.mid) o.mid(c2); };
  drawStack(c, STACK, { key, L, camX, light: [sx, sy + 60, 1250],
    emitBack: e => { glowAt(e, sx, sy, sr * 4, 'rgba(255,244,210,A)', .5); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx, sy, sr, 0, TAU); e.fill();
      if (o.heat) for (let k = 0; k < 4; k++) { const ph = (t * .6 + k / 4) % 1; e.strokeStyle = `rgba(255,236,170,${o.heat * .5 * (1 - ph)})`; e.lineWidth = 14; e.beginPath(); e.arc(sx, sy, sr + ph * 700, 0, TAU); e.stroke(); }
      if (o.birds) { e.strokeStyle = `rgba(40,60,50,${.75 * o.birds})`; for (let k = 0; k < 7; k++) flyer(e, ((t * (70 + k * 9) + k * 190) % 1500) - 200, 430 + k * 58 + Math.sin(t * 1.2 + k) * 30, .8 + (k % 3) * .25, Math.sin(t * 9 + k * 1.7)); } },
    dyn: { 1: c1 => trees(c1, t, FAR, DY + 6, g), 2: mid, 3: o.figs, 4: c4 => canopy(c4, t, g) },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); },
      1: e => { if (g > .3 || o.wave) return; e.lineCap = 'round'; e.lineWidth = 3; for (const [gx, gy, gl, ph] of GL) { const a = .5 + .5 * Math.sin(t * 1.6 + ph); e.strokeStyle = `rgba(255,250,232,${.4 * a})`; e.beginPath(); e.moveTo(gx + Math.sin(t * .5 + ph) * 12, gy); e.lineTo(gx + gl + Math.sin(t * .5 + ph) * 12, gy); e.stroke(); } },
      2: e => { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; mid(e); e.restore();
        if (o.rain) { e.strokeStyle = `rgba(235,244,255,${.5 * o.rain})`; e.lineWidth = 3; const R = mulberry(3); for (let k = 0; k < 90; k++) { const px = R() * 1300 - 100, ph = (t * (2.2 + R()) + R()) % 1, py = ph * 1500 - 60; e.beginPath(); e.moveTo(px - py * .16, py); e.lineTo(px - py * .16 - 12, py + 70); e.stroke(); } }
        if (o.shafts) { for (let k = 0; k < 4; k++) { const x0 = 120 + k * 250 + Math.sin(t * .4 + k) * 20; e.fillStyle = `rgba(255,250,214,${.085 * o.shafts * (.7 + .3 * Math.sin(t * .8 + k * 2))})`; e.beginPath(); e.moveTo(x0, 0); e.lineTo(x0 + 110, 0); e.lineTo(x0 + 470, 1340); e.lineTo(x0 + 240, 1340); e.closePath(); e.fill(); } } },
      3: e => { if (o.figs) { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; o.figs(e); e.restore(); } if (o.em3) o.em3(e); } } });
}
const tmp = mk(), tq = tmp.getContext('2d');
function mix2(c, t, camX, ka, kb, k, o) { if (k <= 0) return world(c, t, ka, camX, o); if (k >= 1) return world(c, t, kb, camX, o); world(c, t, ka, camX, o); tq.setTransform(1, 0, 0, 1, 0, 0); tq.globalAlpha = 1; tq.globalCompositeOperation = 'source-over'; world(tq, t, kb, camX, o); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = k; c.drawImage(tmp, 0, 0); c.restore(); }
const man = (c, x, o = {}) => person(c, x, GY + 4, MS, { kind: 'man', ...o });
const press = (t, sp = 9) => .1 + .06 * Math.sin(t * sp);          // the arm of a kneeling man pressing the earth
// ---------- the shots ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const PX = 600;                                                   // where the first shoot goes in
// --- the hook: one seedling; forty years in two seconds; the tiger ---
{ const up = t => back(seg(t, .15, 1.2), 1.6);
  shot(0, [[1.85, 520, 1170], [2.0, 545, 1180]], (c, t, camX) => world(c, t, 'gold', camX, { figs: c3 => { man(c3, 400, { kneel: .8, raise: press(t) }); sapling(c3, PX, GY + 4, 1.9, .45 + .55 * up(t)); }, em3: e => sparkle(e, t, PX, GY - 90, 9, .9 * up(t)) })); ev(.2, 'sprout');
  const g = t => seg(t, 1.75, 3.25), st = t => 1 - eio(seg(t, 1.7, 2.3));
  shot(1.7, [[1.32, 540, 1010], [1.18, 540, 900]], (c, t, camX) => mix2(c, t, camX, 'gold', 'green', seg(t, 1.9, 3.0), { g: g(t), shafts: seg(t, 2.6, 3.3), figs: c3 => { man(c3, 400, { kneel: .8 * st(t), raise: .28 * (1 - st(t)) }); sapling(c3, PX, GY + 4, 1.9, 1 - seg(t, 2.0, 2.6)); }, em3: e => sparkle(e, t, 540, 900, 26, .8 * env(t, 1.8, 3.4), 1000, 11) })); ev(1.75, 'grow', { d: 1.5 });
  const h2 = tm('h2'), tx = t => lerp(1330, 640, eo(seg(t, h2 - .2, h2 + 1.25))), walking = t => t < h2 + 1.15;
  const T1 = (c, t, only) => tiger(c, tx(t), GY + 4, 2.0, { dir: -1, walk: walking(t) ? t * 7 : null, tail: t * 2.4, head: .08 * Math.sin(t * 1.6), only });
  shot(h2 - .1, [[1.3, 700, 1060], [2.4, 290, 985]], (c, t, camX) => world(c, t, 'green', camX, { g: 1, shafts: 1, figs: c3 => T1(c3, t), em3: e => { e.fillStyle = 'rgba(255,176,60,.95)'; T1(e, t, 'stripes'); sparkle(e, t, 540, 800, 14, .5, 1000, 12); } })); ev(h2 - .1, 'tiger'); ev(h2, 'steps', { d: 1.1 }); }
// --- 1979: the flood, the snakes, the heat ---
const tA = S[1];
const SN = [[660, 190, 0, 1380], [880, 170, 2, 1404], [740, 200, 4, 1476]];      // x, length, phase of each snake on the sand
{ const lv = t => eio(seg(t, tA - .1, tA + 1.3)) * (1 - eio(seg(t, tA + 1.6, tA + 2.3)));
  const adrift = (c, t) => { for (let i = 0; i < 4; i++) { const px = ((t - tA) * 300 + i * 330) % 1400 - 220; c.save(); c.translate(px, waveY(t, lv(t), px + 120) - 4); c.rotate(Math.sin(t * 4 + i) * .22); snake(c, 0, 0, 230, t * 9 + i * 2, 0, 20); c.restore(); } };
  shot(tA, [[1.22, 520, 1080], [1.4, 560, 1110]], (c, t, camX) => world(c, t, 'storm', camX, { wave: lv(t), rain: 1, figs: c3 => adrift(c3, t) })); ev(tA, 'flood', { d: 2.6 });
  const dry = t => seg(t, tA + 2.3, tA + 3.1), limp = t => seg(t, tm('a2') - .3, tm('a2') + 1.6);
  const snakes = (c, t) => SN.forEach(([x, l, ph, y], i) => snake(c, x, y, l, ph + Math.sin(t * 3 + i) * (1 - limp(t)) * 1.2, limp(t), 22));
  shot(tA + 2.05, [[1.45, 780, 1280], [1.8, 800, 1320]], (c, t, camX) => mix2(c, t, camX, 'storm', 'heat', dry(t), { wave: lv(t), rain: 1 - dry(t), heat: dry(t), sun: [540, lerp(-200, 470, dry(t)), 120], figs: c3 => snakes(c3, t) }));
  const a2 = tm('a2'), shade = t => .78 * env(t, a2 - .2, a2 + 1.5, .4, .3), kn = t => .8 * eio(seg(t, a2 + 1.1, a2 + 1.7));
  const found = (c, t, camX) => world(c, t, 'heat', camX, { heat: 1, sun: [760, 640, 150], figs: c3 => { snakes(c3, t); man(c3, 470, { kneel: kn(t), raise: shade(t) }); } });
  shot(a2 - .15, [[1.3, 640, 1100], [1.38, 640, 1090]], found); ev(a2 - .15, 'heat');
  shot(a2 + 1.3, [[1.5, 640, 1200], [1.6, 650, 1212]], found); }
// --- he plants: bamboo, then trees, nearly every day ---
const tB = S[2], SH = [PX, 800, 220, 990, 60];                  // where the bamboo comes up
{ const b1 = tm('b1'), b2 = tm('b2'), b3 = tm('b3'), up = t => back(seg(t, b1 + .15, b1 + 1.0), 1.6), st = t => 1 - eio(seg(t, b1 + 1.5, b1 + 2.1));
  const shoots = (c, t) => { sapling(c, PX, GY + 4, 1.9, up(t) * (1 - seg(t, b2 - .1, b2 + .3))); [800, 220].forEach((x, i) => sapling(c, x, GY + 4, 1.5, back(seg(t, b1 + 1.75 + i * .5, b1 + 2.2 + i * .5), 1.6) * (1 - seg(t, b2 - .1, b2 + .3)))); };
  const start = (c, t, camX) => world(c, t, 'gold', camX, { figs: c3 => { man(c3, 400, { kneel: .8 * st(t), raise: press(t) * st(t) + .25 * (1 - st(t)) }); shoots(c3, t); }, em3: e => sparkle(e, t, PX, GY - 90, 9, .9 * up(t)) });
  shot(tB, [[2.0, 525, 1180], [2.15, 550, 1190]], start); ev(b1 + .15, 'sprout');
  shot(b1 + 1.5, [[1.4, 520, 1040], [1.3, 520, 1000]], start); ev(b1 + 1.75, 'pop'); ev(b1 + 2.25, 'pop');
  // bamboo first
  const bk = (t, i) => back(seg(t, b2 - .05 + i * .22, b2 + .85 + i * .22), 1.3), walkT = t => seg(t, b2 + 1.2, b3 + 2.2), mx = t => lerp(400, 760, eo(seg(t, b2 + 1.3, b2 + 2.6)));
  const bam = (c, t) => SH.forEach((x, i) => { for (let j = 0; j < 3; j++) bamboo(c, x + (j - 1) * 34, DY + 30 + j * 4, 560 + ((i * 3 + j) * 73) % 190, bk(t, i) * (j === 1 ? 1 : .86), (j - 1) * 50 + (i % 2 ? 14 : -14), i * 5 + j); });
  const g2 = t => .5 * seg(t, b2 + 1.15, b3) + .5 * seg(t, b3, b3 + 2.1);
  SH.forEach((_, i) => ev(b2 - .05 + i * .22, 'pop', { n: i }));
  shot(b2 - .1, [[1.55, 560, 1100], [1.3, 540, 880]], (c, t, camX) => world(c, t, 'gold', camX, { mid: c2 => bam(c2, t), figs: c3 => { man(c3, 400, { raise: .3 }); shoots(c3, t); } }));
  // then trees
  shot(b2 + 1.2, [[1.3, 540, 960], [1.22, 540, 900]], (c, t, camX) => mix2(c, t, camX, 'gold', 'green', seg(t, b2 + 1.2, b2 + 2.2), { g: g2(t), mid: c2 => bam(c2, t), figs: c3 => { const x = mx(t), w = x < 758; man(c3, x, { walk: w ? x / 26 : null, raise: .42 }); sapling(c3, x + 150, GY - 190 * MS + 80, 1.1, 1); }, em3: e => sparkle(e, t, 540, 900, 22, .7, 1000, 13) })); ev(b2 + 1.2, 'grow', { d: 1.3 });
  // nearly every day: the sun crosses the sky four times while he plants
  const day = t => (t - b3) / .62, fr = t => day(t) - Math.floor(day(t)), sunAt = t => [lerp(60, 1020, fr(t)), 760 - Math.sin(fr(t) * Math.PI) * 420, 78], night = t => clamp(1.25 - Math.sin(fr(t) * Math.PI) * 2.2) * .8;
  const px = t => lerp(760, 300, seg(t, b3, b3 + 2.3)), knl = t => .8 * Math.pow(Math.max(0, Math.sin(day(t) * Math.PI)), 2);
  shot(b3 - .1, [[1.28, 540, 1000], [1.2, 540, 930]], (c, t, camX) => mix2(c, t, camX, 'green', 'dusk', night(t), { g: g2(t), sun: sunAt(t), mid: c2 => bam(c2, t), figs: c3 => { const k = knl(t); man(c3, px(t), { dir: -1, kneel: k, raise: k > .3 ? press(t, 14) : .2, walk: k < .1 ? px(t) / 24 : null }); for (let i = 0; i < 4; i++) sapling(c3, 720 - i * 118, GY + 4, 1.3, back(seg(day(t), i + .35, i + .8), 1.5)); }, em3: e => sparkle(e, t, 540, 900, 22, .7, 1000, 14) }));
  for (let i = 0; i < 4; i++) ev(b3 + (i + .4) * .62, 'pop', { n: i + 2 }); ev(b3, 'grow', { d: 2.2 }); }
// --- today: the forest, the elephants, the tiger ---
const tC = S[3];
{ const c1 = tm('c1'), c2 = tm('c2'), look = t => .5 * eio(seg(t, c1 + .2, c1 + 1.0));
  const stand = (c, t, camX) => world(c, t, 'green', camX, { g: 1, shafts: 1, birds: 1, figs: c3 => man(c3, 330, { raise: look(t) + .08 * Math.sin(t * 2) }), em3: e => sparkle(e, t, 540, 800, 22, .6, 1000, 15) });
  shot(tC, [[1.3, 500, 1160], [1.3, 520, 700]], stand); ev(tC, 'forest'); ev(tC + .1, 'birds', { d: 6 });
  shot(c1 + 1.95, [[1.9, 380, 1040], [1.65, 420, 960]], stand);
  const ex = t => lerp(120, 560, seg(t, c2 - .3, c2 + 1.5));
  const E1 = (c, t, only) => { elephant(c, ex(t) - 520, GY + 4, .78, { walk: t * 6.5 + 1, trunk: Math.sin(t * 3 + 1) * .5, only }); elephant(c, ex(t), GY + 4, 1.5, { walk: t * 4.6, trunk: Math.sin(t * 2.4) * .5, only }); };
  shot(c2 - .12, [[1.25, 560, 1010], [1.4, 640, 990]], (c, t, camX) => world(c, t, 'green', camX, { g: 1, shafts: 1, figs: c3 => E1(c3, t), em3: e => { e.fillStyle = e.strokeStyle = 'rgba(255,244,214,.95)'; E1(e, t, 'tusk'); } })); ev(c2 - .1, 'elephant', { d: 1.4 });
  const tg = c2 + 1.42, T2 = (c, t, only) => tiger(c, 660, GY + 4, 2.0, { dir: -1, tail: t * 2.4, head: -.1 * eio(seg(t, tg + .3, tg + 1.1)), only });
  shot(tg, [[1.75, 400, 1030], [2.2, 300, 985]], (c, t, camX) => world(c, t, 'green', camX, { g: 1, shafts: 1, figs: c3 => T2(c3, t), em3: e => { e.fillStyle = 'rgba(255,176,60,.95)'; T2(e, t, 'stripes'); sparkle(e, t, 540, 800, 14, .5, 1000, 12); } })); ev(tg, 'tiger'); }
// --- the moral: one more seed ---
const tM = S[4], T = { m1: tm('m1') - .05, m2: tm('m2') - .05, end: te('m2') };
{ const up = t => back(seg(t, tM + .3, tM + 1.6), 1.6);
  shot(tM, [[1.8, 520, 1170], [1.5, 540, 1110]], (c, t, camX) => mix2(c, t, camX, 'green', 'gold', .35 * seg(t, tM, tM + 2), { g: 1, shafts: 1, birds: 1, figs: c3 => { man(c3, 400, { kneel: .8, raise: press(t, 7) }); sapling(c3, PX, GY + 4, 1.9, .3 + .7 * up(t)); }, em3: e => { sparkle(e, t, PX, GY - 90, 12, .95 * up(t), 150); sparkle(e, t, 540, 800, 18, .5, 1000, 16); } }), .35);
  ev(tM + .3, 'sprout'); ev(T.m1, 'strip'); ev(T.m2, 'strip'); ev(T.end + .05, 'end'); }
SHOTS.sort((a, b) => a.a - b.a); SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : DUR; });
// ---------- paper strips, captions ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks.filter(k => !['m1', 'm2'].includes(k.id)), S[i], 16, .25)));
const LABEL = 'FOREST MAN', SUBY = 1448, CF = '600 104px "Crimson Text"';
function subs(c, t) { const q = capAt(CUES, t, .06); if (!q) return; const k = Math.min(seg(t, q.a - .06, q.a + .08), 1 - seg(t, q.b - .1, q.b)); c.save(); c.globalAlpha = k; c.font = CF; const tw = c.measureText(q.words.map(w => w.w).join(' ')).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 110, 0, W / 2 + tw / 2 + 110, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.16, 'rgba(0,0,8,.58)'); g.addColorStop(.84, 'rgba(0,0,8,.58)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 110, SUBY - 76, tw + 220, 152); capDraw(c, q.words, W / 2, SUBY, { font: CF, fill: '#fbeed2', hi: '#ffd23a', shadow: 'rgba(0,0,0,.85)', maxw: 1000 }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = { ...T, ids: ID }; window.CUES = CUES; window.SHOTS = SHOTS.map(s => s.a);
// ---------- render ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 12 + Math.sin(t * .11 + 1) * 7, FY = 800;   // the camera's subject sits at y = 800, above the caption band
const camOf = (s, t) => { if (typeof s.cam === 'function') return s.cam(t); const k = seg(t, s.a, s.b), e = .5 * k + .5 * eo(k); return s.cam[0].map((v, i) => lerp(v, s.cam[1][i], e)); };
const place = (z, cx, cy) => { const tx = clamp(W / 2 - cx * z, W - W * z, 0), ty = clamp(FY - cy * z, H - H * z, 0); ctx.setTransform(z, 0, 0, z, tx, ty); };
function paint(s, t, alpha, camX) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over'; s.draw(bx, t, camX); bloom(bx); const [z, cx, cy] = camOf(s, t); place(Math.max(1, z), cx, cy); ctx.globalAlpha = alpha; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; }
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].a) i++; const s = SHOTS[i], camX = camDrift(t);
  const mix = s.xf && i > 0 ? seg(t, s.a, s.a + s.xf) : 1; if (mix < 1) paint(SHOTS[i - 1], t, 1, camX); paint(s, t, mix, camX);
  ctx.setTransform(1, 0, 0, 1, 0, 0); finish(ctx);
  // paper words: the name slip, the moral and the question
  const nk = o => seg(t, tm('b1') + 1.55 + o, tm('b1') + 2.1 + o) * (1 - seg(t, te('b2') + .2, te('b2') + .7));
  strip(ctx, 64, 318, 'Jadav Payeng', 54, nk(0), {}); strip(ctx, 64, 400, 'a true story from Assam, India', 36, nk(.35), { w: 'italic 400' });
  strip(ctx, W / 2, 1350, 'It starts with one seed.', 72, seg(t, T.m1, T.m1 + .5), { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1474, 'What will you plant?', 88, seg(t, T.m2, T.m2 + .5), { center: true });
  if (!window.NOSUB) { subs(ctx, t); topLabel(ctx, LABEL, W / 2, 190, { font: '600 52px "Crimson Text"', bg: '#f1dfb9', fg: '#1a1230', edge: 'rgba(26,18,48,.5)', edgeW: 2, r: 6, h: 80 }); }
  const f = seg(t, DUR - .5, DUR - .04); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
