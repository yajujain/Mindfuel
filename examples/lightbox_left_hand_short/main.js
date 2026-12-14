// "The Other Hand" (real life: Karoly Takacs, Hungarian pistol shooter; right hand lost to a faulty grenade in 1938, Olympic gold with the left in 1948 and 1952) as a paper-cut lightbox Short. 1080x1920, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json).
// One stack (far hills, a pale field, the back of the range, the ground, a near frame of grass) in five lighting moods. He faces right while he shoots right-handed and left afterwards (the mirror reads as the other hand).
import { clamp, lerp, seg, eio, eo, back, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { shooter, target, podium } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 1330, DY = 1262, MS = 1.6;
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
const sparkle = (e, t, x, y, n, a, spread = 120, seed = 5) => { if (a <= 0) return; const R = mulberry(seed); for (let k = 0; k < n; k++) { const ph = (t * (.5 + R() * .5) + R()) % 1, ex = x + (R() - .5) * spread + Math.sin(t * 3 + k) * 8, ey = y - ph * 170 + (R() - .5) * 40; e.fillStyle = `rgba(255,${226 + (R() * 18 | 0)},150,${a * Math.sin(ph * Math.PI)})`; e.beginPath(); e.arc(ex, ey, 2.5 + R() * 3.5, 0, TAU); e.fill(); } };
const CR = (() => { const R = mulberry(23); return Array.from({ length: 20 }, (_, i) => [-50 + i * 62 + R() * 10, R() * 22, 21 + R() * 4, R() * 6.28]); })();
const crowd = (c, t, k) => { if (k <= 0) return; for (const [px, dy, r, ph] of CR) { const y = DY - 66 + dy - Math.abs(Math.sin(t * 5 + ph)) * 12 * k; c.beginPath(); c.arc(px, y, r, 0, TAU); c.fill(); c.beginPath(); c.moveTo(px - r * .5, y + r * .8); c.lineTo(px + r * .5, y + r * .8); c.lineTo(px + r * 1.2, y + r * 1.5); c.lineTo(px + r * 1.2, y + 110); c.lineTo(px - r * 1.2, y + 110); c.lineTo(px - r * 1.2, y + r * 1.5); c.closePath(); c.fill(); } };
// the world: o = { mid(c2), figs(c3), em3(e), sun [x,y,r], heat 0..1, crowd 0..1 (how much the watchers cheer; undefined = nobody) }
function world(c, t, key, camX, o = {}) {
  const L = LAD[key], [sx, sy, sr] = o.sun || L.sun;
  const mid = c2 => { if (o.crowd != null) crowd(c2, t, o.crowd); if (o.mid) o.mid(c2); };
  drawStack(c, STACK, { key, L, camX, light: [sx, sy + 60, 1250],
    emitBack: e => { glowAt(e, sx, sy, sr * 4, 'rgba(255,244,210,A)', .5); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx, sy, sr, 0, TAU); e.fill();
      if (o.heat) for (let k = 0; k < 4; k++) { const ph = (t * .6 + k / 4) % 1; e.strokeStyle = `rgba(255,236,170,${o.heat * .5 * (1 - ph)})`; e.lineWidth = 14; e.beginPath(); e.arc(sx, sy, sr + ph * 700, 0, TAU); e.stroke(); } },
    dyn: { 2: mid, 3: o.figs },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); },
      2: e => { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; mid(e); e.restore(); },
      3: e => { if (o.figs) { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; o.figs(e); e.restore(); } if (o.em3) o.em3(e); } } });
}
const tmp = mk(), tq = tmp.getContext('2d');
function mix2(c, t, camX, ka, kb, k, o) { if (k <= 0) return world(c, t, ka, camX, o); if (k >= 1) return world(c, t, kb, camX, o); world(c, t, ka, camX, o); tq.setTransform(1, 0, 0, 1, 0, 0); tq.globalAlpha = 1; tq.globalCompositeOperation = 'source-over'; world(tq, t, kb, camX, o); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = k; c.drawImage(tmp, 0, 0); c.restore(); }
const G0 = GY + 4, TY = G0 - 254 * MS, R0 = 120;                   // the ground under his feet; shoulder height (the target's centre); the target's radius
const sh = (c, x, o = {}) => shooter(c, x, G0, MS, o);
const kick = (list, t) => { let k = 0; for (const s of list) if (t >= s) k = Math.max(k, clamp(1 - (t - s) * 5)); return k; };
const rings = (e, x, t, hits = [], gold = 0) => { e.strokeStyle = 'rgba(255,244,214,.9)'; e.lineWidth = 5; for (const k of [.84, .58, .32]) { e.beginPath(); e.arc(x, TY, R0 * k, 0, TAU); e.stroke(); }
  if (gold > 0) { e.fillStyle = `rgba(255,196,50,${gold})`; e.beginPath(); e.arc(x, TY, R0 * .32, 0, TAU); e.fill(); glowAt(e, x, TY, R0 * 2.2, 'rgba(255,200,70,A)', .8 * gold); }
  for (const [ts, hx, hy] of hits) { const age = t - ts; if (age < 0) continue; e.fillStyle = 'rgba(255,252,240,1)'; e.beginPath(); e.arc(x + hx * R0, TY + hy * R0, 9 + 26 * clamp(1 - age * 5), 0, TAU); e.fill(); } };
const muzzle = (e, list, t, x, dir) => { const k = kick(list, t); if (k > .3) glowAt(e, x + dir * 204 * MS, TY - 14, 150, 'rgba(255,240,200,A)', k); };
// ---------- the shots ----------
const SHOTS = [], EV = [], FL = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const medals = (e, t, gyc, two, hand) => { const nx = 536, ny = gyc - 262 * MS, my = gyc - 196 * MS; e.strokeStyle = 'rgba(255,236,170,.9)'; e.lineWidth = 6; e.beginPath(); e.moveTo(nx - 22, ny); e.lineTo(nx - 4, my); e.lineTo(nx + 22, ny); e.stroke();
  e.fillStyle = 'rgba(255,200,60,1)'; e.beginPath(); e.arc(nx - 4, my + 10, 22, 0, TAU); e.fill(); glowAt(e, nx - 4, my + 10, 110, 'rgba(255,200,70,A)', .7);
  if (two > 0 && hand) { const r = 30 * back(two, 2.2); e.fillStyle = 'rgba(255,206,70,1)'; e.beginPath(); e.arc(hand[0], hand[1] - 6, r, 0, TAU); e.fill(); glowAt(e, hand[0], hand[1] - 6, 190, 'rgba(255,206,80,A)', .85 * two); } };
// the podium: he stands on the top step; `two` 0..1 brings the second medal up in his raised left hand
const PG = G0 - 190;
function stand(c, t, camX, key, ra, two, cheer) { let hand = null; world(c, t, key, camX, { crowd: cheer, heat: .5,
  figs: c3 => { podium(c3, 540, G0); shooter(c3, 316, G0 - 120, 1.4, { hat: false }); shooter(c3, 766, G0 - 80, 1.4, { hat: false, dir: -1 }); hand = shooter(c3, 540, PG, MS, { dir: -1, backStump: true, raise: ra }); },
  em3: e => { e.fillStyle = 'rgba(255,240,200,.9)'; e.font = '600 120px "Crimson Text"'; e.textAlign = 'center'; e.textBaseline = 'middle'; e.fillText('1', 540, G0 - 92); medals(e, t, PG, two, hand); sparkle(e, t, 540, 800, 20, .6, 1000, 12); } }); }
// --- the hook: his shooting hand; gone; and then the gold ---
{ const f1 = tm('h1') + .78, h2 = tm('h2'), tw = te('h2') - .55;
  shot(0, [[2.0, 440, 900], [2.3, 500, 912]], (c, t, camX) => world(c, t, 'gold', camX, { figs: c3 => sh(c3, 300, { aim: 1, tool: 'pistol', tilt: .02 * Math.sin(t * 5) }) }));
  FL.push(f1); ev(f1, 'flash');
  shot(f1 + .06, [[1.85, 500, 965], [2.05, 510, 975]], (c, t, camX) => world(c, t, 'storm', camX, { figs: c3 => sh(c3, 470, { frontStump: true, bow: eio(seg(t, f1, f1 + .8)) }) }));
  shot(h2 - .12, [[1.22, 540, 965], [1.42, 540, 930]], (c, t, camX) => stand(c, t, camX, 'heat', 1.0 * eio(seg(t, tw - .35, tw + .1)), seg(t, tw, tw + .3), 1)); ev(h2 - .1, 'gold'); ev(tw, 'medal'); }
// --- 1938: one of Hungary's best; then the grenade ---
const tA = S[1];
{ const a1 = tm('a1'), a2 = tm('a2'), SA = [a1 + 1.0, a1 + 2.0, a1 + 2.9, a1 + 3.8], HA = SA.map((s, i) => [s + .04, [.5, -.2, .1, -.04][i], [-.3, .28, -.08, .05][i]]);
  const range = (c, t, camX) => world(c, t, 'gold', camX, { figs: c3 => { sh(c3, 270, { aim: 1, tool: 'pistol', tilt: .22 * kick(SA, t) }); target(c3, 810, TY, R0, G0); }, em3: e => { rings(e, 810, t, HA); muzzle(e, SA, t, 270, 1); } });
  shot(tA, [[1.28, 540, 1000], [1.36, 560, 992]], range); SA.forEach(s => { ev(s, 'shot'); ev(s + .04, 'hit'); });
  shot(a1 + 1.85, [[2.3, 810, 930], [2.7, 810, 930]], range);
  shot(a1 + 3.25, [[1.75, 400, 945], [1.95, 420, 935]], range);
  const fx = a2 + 1.75; FL.push(fx); ev(fx, 'flash'); ev(a2 - .1, 'dark');
  shot(a2 - .15, [[1.5, 500, 975], [1.75, 520, 955]], (c, t, camX) => mix2(c, t, camX, 'gold', 'storm', seg(t, a2 - .1, a2 + 1.1), { figs: c3 => sh(c3, 470, { raise: .5 * eio(seg(t, a2 + .2, a2 + 1.5)) }) }));
  shot(fx + .06, [[1.85, 500, 965], [2.1, 510, 980]], (c, t, camX) => world(c, t, 'storm', camX, { figs: c3 => sh(c3, 470, { frontStump: true, bow: eio(seg(t, fx, fx + 1.3)) }) })); }
// --- in secret, with the left hand: shot after shot, year after year ---
const tB = S[2];
{ const b1 = tm('b1'), b2 = tm('b2'), b3 = tm('b3'), aimK = t => eio(seg(t, b1 + .35, b1 + 1.7));
  const SB = [0, 1, 2, 3].map(i => b3 + .12 + (i + .5) * .64), HB = SB.map((s, i) => [s + .04, [.62, -.45, .2, 0][i], [-.5, .36, .14, 0][i]]);
  const day = t => (t - b3 - .12) / .64, fr = t => day(t) - Math.floor(day(t)), sunAt = t => [lerp(60, 1020, fr(t)), 700 - Math.sin(fr(t) * Math.PI) * 380, 78], night = t => clamp(1.25 - Math.sin(fr(t) * Math.PI) * 2.2) * .7;
  const prac = (t, more = {}) => ({ figs: c3 => { sh(c3, 800, { dir: -1, backStump: true, aim: aimK(t), tool: 'pistol', tilt: .22 * kick(SB, t) }); target(c3, 270, TY, R0, G0); }, em3: e => { rings(e, 270, t, HB); muzzle(e, SB, t, 800, -1); }, ...more });
  shot(tB, [[1.4, 640, 1000], [1.6, 700, 975]], (c, t, camX) => mix2(c, t, camX, 'storm', 'dusk', seg(t, tB, tB + .5), prac(t))); ev(tB + .1, 'rise');
  shot(b2 - .12, [[2.3, 590, 925], [2.7, 560, 925]], (c, t, camX) => world(c, t, 'dusk', camX, prac(t))); ev(b2, 'left');
  shot(b3 - .1, [[1.2, 520, 995], [1.24, 520, 990]], (c, t, camX) => mix2(c, t, camX, 'green', 'dusk', t < b3 + .12 ? .7 * (1 - seg(t, b3 - .1, b3 + .12)) : night(t), prac(t, { sun: t < b3 + .12 ? [60, 700, 78] : sunAt(t) })));
  SB.forEach((s, i) => { ev(s, 'shot'); ev(s + .04, 'hit', { n: i }); }); }
// --- London, 1948: thirty-eight years old; left hand; gold; and gold again ---
const tC = S[3];
{ const c1 = tm('c1'), c2 = tm('c2'), c3 = tm('c3'), fire = c2 + 1.0, SC = [fire], aimK = t => eio(seg(t, c2 - .05, c2 + .6)), gold = t => seg(t, fire + .04, fire + .5);
  const lon = (t, cheer) => ({ crowd: cheer, figs: c3_ => { sh(c3_, 800, { dir: -1, backStump: true, aim: aimK(t), tool: 'pistol', tilt: .22 * kick(SC, t) }); target(c3_, 270, TY, R0, G0); }, em3: e => { rings(e, 270, t, [[fire + .04, 0, 0]], gold(t)); muzzle(e, SC, t, 800, -1); sparkle(e, t, 270, TY - 40, 14, gold(t), 260, 9); } });
  shot(tC, [[1.2, 520, 1000], [1.28, 550, 992]], (c, t, camX) => world(c, t, 'green', camX, lon(t, .25))); ev(tC, 'london'); ev(tC + .05, 'crowd', { d: 2.6 });
  shot(c1 + 1.55, [[1.8, 760, 940], [2.0, 770, 925]], (c, t, camX) => world(c, t, 'green', camX, lon(t, .25)));
  shot(c2 - .12, [[1.25, 540, 995], [1.36, 500, 985]], (c, t, camX) => world(c, t, 'green', camX, lon(t, .1))); ev(c2 - .3, 'hush');
  ev(fire, 'shot'); ev(fire + .04, 'hit', { n: 3 }); ev(fire + .08, 'gold');
  shot(fire + .08, [[2.2, 280, 930], [2.6, 270, 930]], (c, t, camX) => world(c, t, 'green', camX, lon(t, 1))); ev(fire + .25, 'crowd', { d: 2.2 });
  const tw = c3 + 1.05;
  shot(c3 - .12, [[1.22, 540, 965], [1.4, 540, 935]], (c, t, camX) => stand(c, t, camX, 'heat', 1.0 * eio(seg(t, tw - .4, tw + .1)), seg(t, tw, tw + .3), 1)); ev(c3 - .1, 'gold'); ev(tw, 'medal'); }
// --- the moral: the left hand, lifted ---
const tM = S[4], T = { m1: tm('m1') - .05, m1b: tm('m1') + 1.45, m2: tm('m2') - .05, end: te('m2') };
{ shot(tM, [[1.75, 500, 850], [1.5, 520, 880]], (c, t, camX) => stand(c, t, camX, 'heat', 1.0 + .015 * Math.sin(t * 2.5), 1, .5), .35);
  ev(T.m1, 'strip'); ev(T.m1b, 'strip'); ev(T.m2, 'strip'); ev(T.end + .05, 'end'); }
SHOTS.sort((a, b) => a.a - b.a); SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : DUR; });
// ---------- paper strips, captions ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks.filter(k => !['m1', 'm2'].includes(k.id)), S[i], 16, .25)));
const LABEL = 'LEFT HAND', SUBY = 1448, CF = '600 104px "Crimson Text"';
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
  const nk = o => seg(t, tm('a1') + .45 + o, tm('a1') + 1.0 + o) * (1 - seg(t, te('a1') + .1, te('a1') + .5));
  strip(ctx, 64, 318, 'K\u00e1roly Tak\u00e1cs', 54, nk(0), {}); strip(ctx, 64, 400, 'a true story from Hungary', 36, nk(.35), { w: 'italic 400' });
  const lk = seg(t, tm('c1') + .1, tm('c1') + .6) * (1 - seg(t, te('c1') + .1, te('c1') + .5)); strip(ctx, 64, 318, 'London, 1948', 54, lk, {});
  const mo = 1 - seg(t, 1e9, 1e9); strip(ctx, W / 2, 1262, "Don't count what you lost.", 60, seg(t, T.m1, T.m1 + .45) * mo, { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1360, 'Use what is left.', 66, seg(t, T.m1b, T.m1b + .45), { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1478, 'What would you start again?', 70, seg(t, T.m2, T.m2 + .5), { center: true });
  for (const f of FL) { const k = t < f ? seg(t, f - .06, f) * .9 : .95 * (1 - seg(t, f, f + .4)); if (k > 0) { ctx.fillStyle = `rgba(255,250,236,${k})`; ctx.fillRect(0, 0, W, H); } }
  if (!window.NOSUB) { subs(ctx, t); topLabel(ctx, LABEL, W / 2, 190, { font: '600 52px "Crimson Text"', bg: '#f1dfb9', fg: '#1a1230', edge: 'rgba(26,18,48,.5)', edgeW: 2, r: 6, h: 80 }); }
  const f = seg(t, DUR - .5, DUR - .04); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
