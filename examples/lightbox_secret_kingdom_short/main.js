// "The Secret Kingdom" (real life: Nek Chand and the Rock Garden of Chandigarh, India; built in secret from 1957, found in 1975) as a paper-cut lightbox Short. 1080x1920, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json).
// One stack (far hills, the lake, the back of the clearing, the ground, a near frame) in five lighting moods; the forest stands behind (g = 1).
import { clamp, lerp, seg, eio, eo, back, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person, tree, flyer, statue, bicycle, sack, signpost } from './figs.js';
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
        if (o.em2) o.em2(e);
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
const SS = 1.6, NEAR = [[620, 'dancer'], [820, 'monkey'], [1010, 'king']], FARX = [215, 385, 555, 720, 875, 1030], KIND = ['king', 'dancer', 'monkey'];
const near = (c, kf = () => 1, only) => NEAR.forEach(([x, kind], i) => statue(c, x, GY + 4, SS, kind, { k: kf(i), only }));
const far = (c, kf = () => 1, only) => FARX.forEach((x, i) => statue(c, x, DY + 30, 1.0, KIND[i % 3], { k: kf(i), only }));
const pop = (t, a) => back(seg(t, a, a + .55), 1.5);
const lamp = (e, x, y, a = .8, r = 260) => { glowAt(e, x, y, r, 'rgba(255,222,150,A)', a); e.fillStyle = 'rgba(255,240,200,.95)'; e.beginPath(); e.arc(x, y, 13, 0, TAU); e.fill(); };
const off = (c, x, o = {}) => person(c, x, GY + 4, MS, { kind: 'official', ...o });
// --- the hook: the kingdom, already standing; then the man who hid it, day after day ---
{ const h2 = tm('h2');
  const kingdom = (c, t, camX) => world(c, t, 'green', camX, { g: 1, shafts: 1, birds: 1, mid: c2 => far(c2), em2: e => far(e, () => 1, 'mosaic'), figs: c3 => near(c3), em3: e => { near(e, () => 1, 'mosaic'); sparkle(e, t, 800, 900, 22, .7, 900, 11); } });
  shot(0, [[2.3, 930, 1130], [1.9, 860, 1110]], kingdom); ev(.05, 'kingdom');
  shot(1.3, [[1.3, 620, 1050], [1.42, 660, 1060]], kingdom);
  shot(h2 - .1, [[2.0, 500, 1140], [2.15, 520, 1150]], (c, t, camX) => world(c, t, 'gold', camX, { g: 1, shafts: .6, figs: c3 => { man(c3, 370, { kneel: .8, raise: press(t) }); near(c3); }, em3: e => { near(e, () => 1, 'mosaic'); sparkle(e, t, 620, GY - 150, 9, .9, 130); } }));
  const d0 = h2 + 1.55, day = t => (t - d0) / .6, fr = t => day(t) - Math.floor(day(t)), sunAt = t => [lerp(60, 1020, fr(t)), 760 - Math.sin(fr(t) * Math.PI) * 420, 78], night = t => clamp(1.25 - Math.sin(fr(t) * Math.PI) * 2.2) * .8;
  const knl = t => .8 * Math.pow(Math.max(0, Math.sin(day(t) * Math.PI)), 2), px = t => lerp(290, 410, seg(t, d0, S[1]));
  shot(d0, [[1.38, 620, 1080], [1.3, 600, 1050]], (c, t, camX) => mix2(c, t, camX, 'green', 'dusk', night(t), { g: 1, sun: sunAt(t), mid: c2 => far(c2, i => pop(t, d0 + i * .28)), em2: e => far(e, i => pop(t, d0 + i * .28), 'mosaic'), figs: c3 => { const k = knl(t); man(c3, px(t), { kneel: k, raise: k > .3 ? press(t, 14) : .2, walk: k < .1 ? px(t) / 24 : null }); near(c3); }, em3: e => near(e, () => 1, 'mosaic') }));
  ev(d0, 'days', { d: S[1] - d0 }); for (let i = 0; i < 4; i++) ev(d0 + i * .42, 'pop', { n: i }); }
// --- it was against the law: the sign at the edge of the forest ---
const tA = S[1];
{ const sign = (c, t, camX) => world(c, t, 'storm', camX, { g: 1, figs: c3 => { signpost(c3, 760, GY + 4, 1.55); man(c3, 430, { raise: .12 + .04 * Math.sin(t * 2) }); }, em3: e => { e.strokeStyle = 'rgba(255,96,70,.95)'; signpost(e, 760, GY + 4, 1.55, 'mark'); } });
  shot(tA, [[2.5, 790, 1010], [2.1, 740, 1040]], sign); ev(tA + .1, 'law');
  shot(tA + 1.15, [[1.55, 600, 1080], [1.7, 600, 1090]], sign); }
// --- Nek Chand cycles in with broken bangles and stones ---
const BG = [[640, 1300, 20, 0], [690, 1316, 24, 1], [742, 1296, 18, 2], [606, 1322, 17, 3], [720, 1262, 19, 1], [668, 1262, 16, 2], [776, 1322, 20, 0]];
const PALB = ['rgba(255,214,96,.95)', 'rgba(126,222,255,.95)', 'rgba(255,140,116,.95)', 'rgba(176,255,176,.95)'];
const bangles = (e, t, a = 1) => { e.lineWidth = 6; BG.forEach(([x, y, r, ci], i) => { e.globalAlpha = a * (.7 + .3 * Math.sin(t * 5 + i * 1.7)); e.strokeStyle = PALB[ci]; e.beginPath(); e.ellipse(x, y, r, r * .62, i * .5, 0, TAU); e.stroke(); }); e.globalAlpha = 1; };
{ const a2 = tm('a2'), bxp = t => lerp(-260, 560, eo(seg(t, a2 - .1, a2 + 2.05)));
  shot(a2 - .1, t => [1.7, clamp(bxp(t) + 90, 320, 640), 1030], (c, t, camX) => world(c, t, 'dusk', camX, { g: 1, figs: c3 => bicycle(c3, bxp(t), GY + 4, 1.5, { spin: bxp(t) / 81 }), em3: e => sparkle(e, t, bxp(t) - 145, GY - 250, 7, .8, 90, 21) })); ev(a2 - .05, 'bike', { d: 2.1 });
  shot(a2 + 2.0, [[1.9, 540, 1170], [2.05, 550, 1180]], (c, t, camX) => world(c, t, 'dusk', camX, { g: 1, figs: c3 => { man(c3, 350, { kneel: .8, raise: .3 + .08 * Math.sin(t * 5) }); sack(c3, 610, GY + 6, 1.35); }, em3: e => { bangles(e, t, seg(t, a2 + 2.0, a2 + 2.3)); sparkle(e, t, 690, 1280, 10, .8, 220, 22); } })); ev(a2 + 2.05, 'bangles'); }
// --- he built dancers, monkeys, kings ---
{ const a3 = tm('a3'), L = te('a3') - a3, tk = [a3 + .25, a3 + L * .47, a3 + L * .78], kf = t => i => pop(t, tk[i]);
  const build = (c, t, camX) => world(c, t, 'gold', camX, { g: 1, shafts: .5, figs: c3 => { man(c3, 370, { kneel: .8, raise: press(t, 12) }); near(c3, kf(t)); }, em3: e => { near(e, kf(t), 'mosaic'); NEAR.forEach(([x], i) => sparkle(e, t, x, GY - 170, 8, .9 * env(t, tk[i], tk[i] + 1.2, .1, .5), 150, 30 + i)); } });
  shot(a3 - .05, [[1.9, 520, 1140], [2.05, 540, 1130]], build);
  shot(tk[1] - .08, [[2.5, 850, 1190], [2.7, 850, 1185]], build);
  shot(tk[2] - .08, [[2.6, 1010, 1150], [1.9, 860, 1120]], build);
  tk.forEach((t, i) => ev(t, 'pop', { n: i * 2 + 1 })); }
// --- 1975: the officials find it, and threaten to tear it down (the turn) ---
const tB = S[2];
{ const b2 = tm('b2'), b3 = tm('b3'), ox = t => lerp(-200, 270, eo(seg(t, tB, b2 + 2.3))), wk = t => t < b2 + 2.25;
  const found = (c, t, camX) => world(c, t, 'storm', camX, { g: 1, figs: c3 => { off(c3, ox(t) - 270, { walk: wk(t) ? ox(t) / 26 + 2 : null, raise: .1 }); off(c3, ox(t), { walk: wk(t) ? ox(t) / 26 : null, raise: .42 }); near(c3); }, em3: e => { near(e, () => 1, 'mosaic'); lamp(e, ox(t) + 214, GY - 318, .55, 170); } });
  shot(tB, [[1.45, 520, 1080], [1.6, 560, 1090]], found); ev(tB + .1, 'found'); ev(tB + .2, 'steps', { d: 2.0 });
  shot(b2 + 1.75, [[1.9, 450, 1110], [2.05, 470, 1115]], found);
  const pt = t => .55 * eio(seg(t, b3, b3 + .5)), guard = t => .5 * eio(seg(t, b3 + .3, b3 + .9));
  const threat = (c, t, camX) => world(c, t, 'storm', camX, { g: 1, figs: c3 => { off(c3, 100, { raise: pt(t) * .72 }); man(c3, 430, { dir: -1, raise: guard(t) * .2 }); near(c3); }, em3: e => { near(e, () => .999, 'mosaic'); } });
  shot(b3 - .1, [[1.5, 420, 1090], [1.7, 360, 1110]], threat); ev(b3, 'threat');
  shot(b3 + 1.45, [[2.0, 540, 1120], [2.15, 560, 1125]], threat);
  const alone = (c, t, camX) => world(c, t, 'dusk', camX, { g: 1, figs: c3 => { man(c3, 730, { dir: 1, kneel: .8 * eio(seg(t, te('b3'), te('b3') + .7)), raise: .12 }); statue(c3, 1010, GY + 4, SS, 'king'); }, em3: e => statue(e, 1010, GY + 4, SS, 'king', { only: 'mosaic' }) });
  shot(te('b3') + .05, [[2.1, 860, 1130], [2.3, 870, 1140]], alone); }
// --- the people stand by him; the city gives him fifty workers ---
const tC = S[3];
{ const c1 = tm('c1'), c2 = tm('c2');
  const CR = [[560, 'woman', 1.45, 0], [405, 'child', 1.0, .25], [250, 'man', 1.5, .1], [80, 'woman', 1.4, .4], [-90, 'man', 1.45, .3]];
  const cx_ = (t, i) => lerp(CR[i][0] - 620, CR[i][0], eo(seg(t, tC + CR[i][3] * .5, tC + 1.5 + CR[i][3] * .5)));
  const crowd = (c, t) => CR.forEach(([x, kind, s, d], i) => { const px = cx_(t, i), w = px < x - 3; person(c, px, GY + 4 + (i % 2) * 8, s, { kind, walk: w ? px / (20 + i * 2) + i : null, raise: w ? .1 : .2 + .05 * Math.sin(t * 4 + i), pot: i === 3 }); });
  const stood = (c, t, camX) => world(c, t, 'gold', camX, { g: 1, shafts: .7, figs: c3 => { crowd(c3, t); man(c3, 775, { dir: -1, kneel: .8 * (1 - eio(seg(t, tC + .2, tC + .9))), raise: .05 }); statue(c3, 1010, GY + 4, SS, 'king'); }, em3: e => { statue(e, 1010, GY + 4, SS, 'king', { only: 'mosaic' }); sparkle(e, t, 540, 900, 18, .6, 1000, 41); } });
  shot(tC, [[1.5, 640, 1090], [1.4, 560, 1070]], stood); ev(tC, 'people'); ev(tC + .1, 'steps', { d: 1.6 });
  shot(c1 + 1.25, [[1.7, 540, 1110], [1.8, 600, 1115]], stood);
  const WK = [[120, 1], [375, 1]], nk = t => i => pop(t, c2 + .1 + i * .3), fk = t => i => pop(t, c2 + .3 + i * .28);
  const garden = (c, t, camX) => world(c, t, 'green', camX, { g: 1, shafts: 1, birds: 1, mid: c2_ => far(c2_, fk(t)), em2: e => far(e, fk(t), 'mosaic'), figs: c3 => { WK.forEach(([x, dir], i) => man(c3, x, { dir, kneel: .8, raise: press(t + i, 11) })); near(c3, nk(t)); }, em3: e => { near(e, nk(t), 'mosaic'); sparkle(e, t, 540, 900, 26, .8, 1000, 42); } });
  shot(c2 - .1, [[1.2, 570, 1050], [1.1, 570, 1000]], garden); ev(c2 - .1, 'garden'); for (let i = 0; i < 6; i++) ev(c2 + .1 + i * .28, 'pop', { n: i + 2 });
  shot(c2 + 1.5, [[1.9, 600, 1110], [1.9, 850, 1110]], garden); }
// --- the moral: a child before the king of broken things ---
const tM = S[4], T = { m1: tm('m1') - .05, m2: tm('m2') - .05, end: te('m2') };
{ shot(tM, [[1.9, 820, 1110], [1.65, 800, 1090]], (c, t, camX) => mix2(c, t, camX, 'green', 'gold', .4 * seg(t, tM, tM + 2), { g: 1, shafts: 1, birds: 1, figs: c3 => { man(c3, 610, { raise: .1 }); person(c3, 800, GY + 4, 1.05, { kind: 'child', raise: .4 + .04 * Math.sin(t * 3) }); statue(c3, 1010, GY + 4, SS, 'king'); }, em3: e => { statue(e, 1010, GY + 4, SS, 'king', { only: 'mosaic' }); sparkle(e, t, 1010, GY - 200, 14, .95, 200); sparkle(e, t, 540, 800, 18, .5, 1000, 16); } }), .35);
  ev(tM + .2, 'sprout'); ev(T.m1, 'strip'); ev(T.m2, 'strip'); ev(T.end + .05, 'end'); }
SHOTS.sort((a, b) => a.a - b.a); SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : DUR; });
// ---------- paper strips, captions ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks.filter(k => !['m1', 'm2'].includes(k.id)), S[i], 16, .25)));
const LABEL = 'SECRET KINGDOM', SUBY = 1448, CF = '600 104px "Crimson Text"';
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
  const nk = o => seg(t, tm('a2') + .15 + o, tm('a2') + .7 + o) * (1 - seg(t, te('a2') + .3, te('a2') + .7));
  strip(ctx, 64, 318, 'Nek Chand', 54, nk(0), {}); strip(ctx, 64, 400, 'a true story from Chandigarh, India', 36, nk(.35), { w: 'italic 400' });
  strip(ctx, W / 2, 1350, 'Wonder can grow from rubbish.', 72, seg(t, T.m1, T.m1 + .5), { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1474, 'What would you build?', 88, seg(t, T.m2, T.m2 + .5), { center: true });
  if (!window.NOSUB) { subs(ctx, t); topLabel(ctx, LABEL, W / 2, 190, { font: '600 52px "Crimson Text"', bg: '#f1dfb9', fg: '#1a1230', edge: 'rgba(26,18,48,.5)', edgeW: 2, r: 6, h: 80 }); }
  const f = seg(t, DUR - .5, DUR - .04); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
