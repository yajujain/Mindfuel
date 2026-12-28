// "The Farmer Who Kept Shuffling" (real life: Cliff Young, who won the first Sydney to Melbourne ultramarathon in 1983 at the age of 61) as a paper-cut lightbox Short. 1080x1920, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json).
// One stack (far hills, a plain, the roadside, the road, a near frame of grass) in six lighting moods; a wire fence scrolls on the roadside sheet to carry the motion.
import { clamp, lerp, seg, eio, eo, back, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person, tree, flyer, sleeper, arch, kmsign, fence } from './figs.js';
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
  night: { sky: ['#22306e', '#8fa4dc'], layers: ['#7e90c6', '#5f76b4', '#46609e', '#34497f', '#0a0e22'], fig: { 3: '#0d1430', 2: '#2c3f78', 1: '#5f76b4' }, light: 'rgba(214,226,255,1)', rim: 'rgba(232,240,255,.95)', glow: .85, blur: BL, sun: [800, 520, 84] },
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
  const mid = c2 => { fence(c2, DY + 30, o.sc || 0); if (o.mid) o.mid(c2); };
  drawStack(c, STACK, { key, L, camX, light: [sx, sy + 60, 1250],
    emitBack: e => { glowAt(e, sx, sy, sr * 4, 'rgba(255,244,210,A)', .5); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx, sy, sr, 0, TAU); e.fill();
      if (o.heat) for (let k = 0; k < 4; k++) { const ph = (t * .6 + k / 4) % 1; e.strokeStyle = `rgba(255,236,170,${o.heat * .5 * (1 - ph)})`; e.lineWidth = 14; e.beginPath(); e.arc(sx, sy, sr + ph * 700, 0, TAU); e.stroke(); }
      if (o.stars) { const R = mulberry(5); for (let k = 0; k < 70; k++) { const px = R() * 1080, py = R() * 950, r = 1.5 + R() * 3, ph = R() * 6.28; e.fillStyle = `rgba(255,250,230,${o.stars * (.45 + .45 * Math.sin(t * 2.2 + ph))})`; e.beginPath(); e.arc(px, py, r, 0, TAU); e.fill(); } }
      if (o.birds) { e.strokeStyle = `rgba(40,60,50,${.75 * o.birds})`; for (let k = 0; k < 7; k++) flyer(e, ((t * (70 + k * 9) + k * 190) % 1500) - 200, 430 + k * 58 + Math.sin(t * 1.2 + k) * 30, .8 + (k % 3) * .25, Math.sin(t * 9 + k * 1.7)); } },
    dyn: { 1: c1 => trees(c1, t, FAR, DY + 6, g), 2: mid, 3: o.figs, 4: c4 => canopy(c4, t, g) },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); },
      1: e => { return; e.lineCap = 'round'; e.lineWidth = 3; for (const [gx, gy, gl, ph] of GL) { const a = .5 + .5 * Math.sin(t * 1.6 + ph); e.strokeStyle = `rgba(255,250,232,${.4 * a})`; e.beginPath(); e.moveTo(gx + Math.sin(t * .5 + ph) * 12, gy); e.lineTo(gx + gl + Math.sin(t * .5 + ph) * 12, gy); e.stroke(); } },
      2: e => { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; mid(e); e.restore();
        if (o.rain) { e.strokeStyle = `rgba(235,244,255,${.5 * o.rain})`; e.lineWidth = 3; const R = mulberry(3); for (let k = 0; k < 90; k++) { const px = R() * 1300 - 100, ph = (t * (2.2 + R()) + R()) % 1, py = ph * 1500 - 60; e.beginPath(); e.moveTo(px - py * .16, py); e.lineTo(px - py * .16 - 12, py + 70); e.stroke(); } }
        if (o.em2) o.em2(e);
        if (o.shafts) { for (let k = 0; k < 4; k++) { const x0 = 120 + k * 250 + Math.sin(t * .4 + k) * 20; e.fillStyle = `rgba(255,250,214,${.085 * o.shafts * (.7 + .3 * Math.sin(t * .8 + k * 2))})`; e.beginPath(); e.moveTo(x0, 0); e.lineTo(x0 + 110, 0); e.lineTo(x0 + 470, 1340); e.lineTo(x0 + 240, 1340); e.closePath(); e.fill(); } } },
      3: e => { if (o.figs) { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; o.figs(e); e.restore(); } if (o.em3) o.em3(e); } } });
}
const tmp = mk(), tq = tmp.getContext('2d');
function mix2(c, t, camX, ka, kb, k, o) { if (k <= 0) return world(c, t, ka, camX, o); if (k >= 1) return world(c, t, kb, camX, o); world(c, t, ka, camX, o); tq.setTransform(1, 0, 0, 1, 0, 0); tq.globalAlpha = 1; tq.globalCompositeOperation = 'source-over'; world(tq, t, kb, camX, o); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = k; c.drawImage(tmp, 0, 0); c.restore(); }
const cliff = (c, x, o = {}) => person(c, x, GY + 4, MS, { kind: 'farmer', lean: .1, ...o });
const shuf = (c, x, t, o = {}) => cliff(c, x, { walk: t * 10.5, stride: .5, bob: 3, ...o });           // the shuffle: short quick steps, feet low
const ath = (c, x, o = {}) => person(c, x, GY + 4, MS * (o.sc || 1), { kind: 'runner', ...o });
const sprint = (c, x, t, i = 0, o = {}) => ath(c, x, { walk: t * 13 + i * 1.9, stride: 1.75, run: true, lean: .24, bob: 7, ...o });
const bib = (e, x, a = 1, o = {}) => { if (a <= 0) return; e.save(); e.globalAlpha = a; e.strokeStyle = e.fillStyle = 'rgba(255,226,150,.95)'; person(e, x, GY + 4, MS, { kind: 'farmer', lean: .1, ...o, only: 'bib' }); e.restore(); };
const sbib = (e, x, t, a = 1) => bib(e, x, a, { walk: t * 10.5, stride: .5, bob: 3 });
const lamp = (e, x, y, a = .8, r = 260) => { glowAt(e, x, y, r, 'rgba(255,222,150,A)', a); e.fillStyle = 'rgba(255,240,200,.95)'; e.beginPath(); e.arc(x, y, 13, 0, TAU); e.fill(); };
// ---------- the shots ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const SCR = 95;   // how fast the fence passes a shuffling man, px a second
// --- the hook: the farmer already shuffling; the athletes at the start; the distance ---
const h1 = tm('h1'), h2 = tm('h2'), t875 = h1 + (te('h1') - h1) * .47;
{ shot(0, [[2.5, 590, 1000], [2.15, 570, 1050]], (c, t, camX) => world(c, t, 'gold', camX, { sc: t * SCR, figs: c3 => shuf(c3, 540, t), em3: e => sbib(e, 540, t) })); ev(.05, 'start'); ev(.1, 'steps', { d: 1.3 });
  const lineup = (c, t, camX) => world(c, t, 'gold', camX, { birds: 1, figs: c3 => { [250, 520].forEach((x, i) => ath(c3, x, { walk: t * 9 + i * 2, stride: .3, bob: 9, lean: .03 })); cliff(c3, 800); }, em3: e => bib(e, 800) });
  shot(1.3, [[1.42, 530, 1085], [1.5, 560, 1085]], lineup);
  const sign = (c, t, camX) => world(c, t, 'gold', camX, { figs: c3 => { kmsign(c3, 760, GY + 4, 1.55); cliff(c3, 440, { raise: .1 + .03 * Math.sin(t * 2) }); }, em3: e => { e.fillStyle = 'rgba(255,238,170,.98)'; kmsign(e, 760, GY + 4, 1.55, 'text'); bib(e, 440); } });
  shot(t875 - .15, [[2.5, 780, 960], [2.0, 700, 1030]], sign); ev(t875 - .1, 'sign');
// --- 1983: Cliff Young, in overalls ---
  const ba = t => seg(t, h2 + .2, h2 + .7), look = t => .1 + .04 * Math.sin(t * 2.4);
  const meet = (c, t, camX) => world(c, t, 'gold', camX, { birds: 1, figs: c3 => { ath(c3, 290, { raise: look(t) * .4 }); cliff(c3, 560); ath(c3, 840, { dir: -1, raise: .06 }); }, em3: e => { bib(e, 560, .35 + .65 * ba(t)); sparkle(e, t, 560, GY - 260, 8, .7 * ba(t), 150, 12); } });
  shot(h2 - .1, [[1.55, 560, 1085], [1.7, 560, 1085]], meet); ev(h2, 'name');
  shot(h2 + 1.9, [[2.7, 575, 1010], [3.0, 575, 1000]], meet); }
// --- the others sprint away; he is left far behind (the trouble) ---
const tA = S[1], a2 = tm('a2');
{ const ax = (t, i) => 560 + i * 270 + Math.pow(Math.max(0, t - tA), 1.6) * (330 + i * 30), cx0 = t => 330 + (t - tA) * 34;
  shot(tA, [[1.4, 650, 1090], [1.55, 520, 1090]], (c, t, camX) => world(c, t, 'heat', camX, { heat: .7, sc: (t - tA) * 20, figs: c3 => { shuf(c3, cx0(t), t); [0, 1].forEach(i => sprint(c3, ax(t, i), t, i)); }, em3: e => sbib(e, cx0(t), t) })); ev(tA + .05, 'sprint');
  const px = t => 400 + (t - a2) * 30, fx = (t, i) => 700 + i * 60 + (t - a2) * 150, kd = t => eio(seg(t, a2 + .3, te('a2') + .9));
  const alone = (c, t, camX) => mix2(c, t, camX, 'heat', 'dusk', kd(t), { heat: .5 * (1 - kd(t)), sc: (t - a2) * SCR, mid: c2 => [0, 1, 2].forEach(i => person(c2, fx(t, i), DY + 30, .5, { kind: 'runner', walk: t * 13 + i * 1.9, stride: 1.75, run: true, lean: .24, bob: 7 })), figs: c3 => shuf(c3, px(t), t), em3: e => sbib(e, px(t), t) });
  shot(a2 - .1, [[1.55, 560, 1085], [1.8, 500, 1090]], alone); ev(a2, 'behind');
  shot(te('a2') + .05, t => [2.6 + .15 * seg(t, te('a2'), S[2]), px(t) + 40, 985], alone); }
// --- at night they sleep; he keeps shuffling through the dark (the turn) ---
const tB = S[2], b1 = tm('b1'), b2 = tm('b2');
{ const SL = [330, 880], zz = (e, t, x, y, a = 1) => { e.font = '600 64px "Crimson Text"'; e.textAlign = 'center'; for (let k = 0; k < 3; k++) { const ph = (t * .45 + k / 3) % 1; e.fillStyle = `rgba(225,236,255,${a * Math.sin(ph * Math.PI) * .95})`; e.save(); e.translate(x + ph * 70 + Math.sin(ph * 6) * 10, y - ph * 190); e.scale(.6 + ph * .7, .6 + ph * .7); e.fillText('z', 0, 0); e.restore(); } };
  const camp = (c, t, camX, o = {}) => world(c, t, 'night', camX, { stars: 1, sun: [840, 770, 66], figs: c3 => { SL.forEach((x, i) => sleeper(c3, x, GY + 6, 1.2, Math.sin(t * 1.6 + i * 2))); if (o.figs) o.figs(c3); }, em3: e => { SL.forEach((x, i) => zz(e, t + i * .7, x - 130, GY - 100)); lamp(e, 606, GY - 26, .32 + .05 * Math.sin(t * 9), 170); if (o.figs) { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; o.figs(e); e.restore(); } if (o.em3) o.em3(e); } });
  shot(tB, [[1.7, 430, 1140], [1.7, 780, 1140]], (c, t, camX) => camp(c, t, camX)); ev(tB, 'night');
  shot(b1 + 1.25, [[2.3, 300, 1180], [2.5, 290, 1185]], (c, t, camX) => camp(c, t, camX));
  const px = t => lerp(-40, 900, seg(t, b2 - .1, S[3] + .1)), pass = (c, t, camX) => camp(c, t, camX, { figs: c3 => shuf(c3, px(t), t), em3: e => sbib(e, px(t), t) });
  shot(b2 - .1, t => [1.7, clamp(px(t) + 130, 320, 760), 1090], pass); ev(b2 - .05, 'steps', { d: S[3] - b2 }); ev(b2, 'keeps');
  shot(b2 + 1.35, t => [2.5, px(t) + 30, 990], pass); }
// --- he wins by ten hours; then he gives most of the prize away ---
const tC = S[3], c1 = tm('c1'), c2 = tm('c2');
{ const AX = 720, tx = c1 + .95, px = t => lerp(330, 760, seg(t, tC - .2, tx + .5)) + Math.max(0, t - tx - .5) * 16, up = t => eo(seg(t, tx - .15, tx + .35));
  const CR = [[215, 'man'], [345, 'woman'], [1010, 'child'], [1120, 'man']];
  const tape = (e, t) => { e.strokeStyle = 'rgba(255,244,200,.95)'; e.lineWidth = 7; e.lineCap = 'round'; const y = GY - 300, k = seg(t, tx, tx + .6); e.beginPath();
    if (k <= 0) { e.moveTo(AX - 266, y); e.lineTo(AX + 266, y); } else { e.moveTo(AX - 266, y); e.quadraticCurveTo(AX - 200, y + 90 * k, AX - 266 + 190 * (1 - k * .6), y + 250 * k); e.moveTo(AX + 266, y); e.quadraticCurveTo(AX + 220, y + 90 * k, AX + 266 - 100 * (1 - k * .5), y + 250 * k); } e.stroke(); };
  const win = (c, t, camX) => world(c, t, 'gold', camX, { shafts: .8, birds: 1, sun: [760, 600, 96], mid: m => CR.forEach(([x, kind], i) => person(m, x, DY + 32, kind === 'child' ? .7 : .95, { kind, dir: x < AX ? 1 : -1, raise: .75 + .2 * Math.sin(t * 9 + i * 2), raise2: kind === 'woman' ? 0 : .8 + .15 * Math.sin(t * 9 + i) })), figs: c3 => { arch(c3, AX, GY + 4, 1.5); shuf(c3, px(t), t, { raise: up(t) * .95, raise2: up(t) * .95 }); },
    em3: e => { e.fillStyle = 'rgba(255,240,180,.98)'; arch(e, AX, GY + 4, 1.5, 'text'); tape(e, t); sbib(e, px(t), t); sparkle(e, t, AX, GY - 420, 26, .95 * seg(t, tx, tx + .3), 620, 31); } });
  shot(tC, [[1.5, 600, 1040], [1.62, 680, 1030]], win); ev(tx, 'win'); ev(tC, 'steps', { d: tx - tC });
  shot(tx + .12, t => [2.15, px(t) + 10, 960], win);
  const HX = 445, HY = GY - 240, TG = [[548, GY - 240], [548, GY - 240]];
  const coins = (e, t, a) => { for (let k = 0; k < 8; k++) { const ph = (t * .9 + k / 8) % 1, [gx, gy] = TG[k % 2], x = lerp(HX, gx, ph), y = lerp(HY, gy, ph) - Math.sin(ph * Math.PI) * (110 + (k % 2) * 60); glowAt(e, x, y, 46, 'rgba(255,226,120,A)', a * .7 * Math.sin(ph * Math.PI)); e.fillStyle = `rgba(255,236,150,${a * Math.min(1, Math.sin(ph * Math.PI) * 2)})`; e.beginPath(); e.arc(x, y, 13, 0, TAU); e.fill(); } };
  const give = (c, t, camX) => world(c, t, 'green', camX, { shafts: .8, birds: 1, figs: c3 => { cliff(c3, 265, { raise: .45 + .02 * Math.sin(t * 5) }); ath(c3, 720, { dir: -1, raise: .45 + .02 * Math.sin(t * 5 + 1) }); ath(c3, 985, { dir: -1, raise: .12 }); }, em3: e => { bib(e, 265); coins(e, t, seg(t, c2 - .1, c2 + .3)); } });
  shot(c2 - .1, [[1.3, 610, 1085], [1.36, 610, 1085]], give); ev(c2, 'coins');
  shot(c2 + 1.5, [[2.1, 500, 1050], [2.3, 500, 1045]], give); }
// --- the moral: he shuffles on into the morning ---
const tM = S[4], T = { m1: tm('m1') - .05, m2: tm('m2') - .05, end: te('m2') };
{ shot(tM, [[2.0, 560, 1070], [1.7, 560, 1050]], (c, t, camX) => mix2(c, t, camX, 'green', 'gold', .5 * seg(t, tM, tM + 2.5), { sc: t * SCR, shafts: 1, birds: 1, sun: [830, 640, 100], figs: c3 => shuf(c3, 520, t), em3: e => { sbib(e, 520, t); sparkle(e, t, 540, 800, 16, .5, 1000, 16); } }), .3);
  ev(tM + .1, 'steps', { d: DUR - tM - 1.2 }); ev(T.m1, 'strip'); ev(T.m2, 'strip'); ev(T.end + .05, 'end'); }
SHOTS.sort((a, b) => a.a - b.a); SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : DUR; });
// ---------- paper strips, captions ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks.filter(k => !['m1', 'm2'].includes(k.id)), S[i], 16, .25)));
const LABEL = '875 KM', SUBY = 1448, CF = '600 104px "Crimson Text"';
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
  const nk = o => seg(t, tm('h2') + .15 + o, tm('h2') + .7 + o) * (1 - seg(t, te('h2') + .1, te('h2') + .4));
  strip(ctx, 64, 318, 'Cliff Young', 54, nk(0), {}); strip(ctx, 64, 400, 'a true story from Australia, 1983', 36, nk(.35), { w: 'italic 400' });
  strip(ctx, W / 2, 1350, 'Don\u2019t be fast. Just don\u2019t stop.', 68, seg(t, T.m1, T.m1 + .5), { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1474, 'What will you never quit?', 80, seg(t, T.m2, T.m2 + .5), { center: true });
  if (!window.NOSUB) { subs(ctx, t); topLabel(ctx, LABEL, W / 2, 190, { font: '600 52px "Crimson Text"', bg: '#f1dfb9', fg: '#1a1230', edge: 'rgba(26,18,48,.5)', edgeW: 2, r: 6, h: 80 }); }
  const f = seg(t, DUR - .5, DUR - .04); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
