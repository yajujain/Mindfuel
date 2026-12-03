// "The Old Man Who Lost His Horse" (China, from the Huainanzi) as a paper-cut lightbox film. 1920x1080, 24 fps.
import { clamp, lerp, seg, ss, eio, eo, back, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish, PAR } from './box.js';
import { person, horse } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], M = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end;
const X = v => v + OX;
// ---------- the homestead stack: mountains, the frontier ridge, the paddock, the yard and house, the near grass ----------
const bankY = x => 852 - 60 * Math.pow(Math.abs(x - 900) / 1000, 2), hillY = x => 600 + 30 * Math.sin(x * .004 + 1) + 16 * Math.sin(x * .011), HB = bankY(1560);
const HOME = makeStack([
  x => { x.beginPath(); x.moveTo(X(-260), H); [[-260, 520], [40, 400], [250, 500], [520, 330], [820, 520], [1080, 430], [1380, 545], [1700, 380], [1980, 520], [2180, 450]].forEach(([a, b]) => x.lineTo(X(a), b)); x.lineTo(X(2180), H); x.closePath(); x.fill(); },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), hillY(px)); x.lineTo(LW, H); x.closePath(); x.fill(); const tx = 590, ty = hillY(tx); x.beginPath(); x.moveTo(X(tx) - 34, ty + 10); x.lineTo(X(tx) - 22, ty - 104); x.lineTo(X(tx) + 22, ty - 104); x.lineTo(X(tx) + 34, ty + 10); x.closePath(); x.fill(); x.beginPath(); x.moveTo(X(tx) - 46, ty - 100); x.quadraticCurveTo(X(tx) - 20, ty - 108, X(tx), ty - 140); x.quadraticCurveTo(X(tx) + 20, ty - 108, X(tx) + 46, ty - 100); x.closePath(); x.fill(); },
  x => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, 706); for (let px = 0; px <= LW; px += 40) x.lineTo(px, 706 + Math.sin(px * .021) * 5); x.lineTo(LW, H); x.closePath(); x.fill(); for (let px = 40; px <= 1110; px += 76) x.fillRect(X(px) - 6, 646, 12, 66); x.fillRect(X(40), 658, 1064, 7); x.fillRect(X(40), 683, 1064, 7); },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), bankY(px)); x.lineTo(LW, H); x.closePath(); x.fill();
    x.fillRect(X(1410), HB - 236, 300, 262); x.beginPath(); x.moveTo(X(1344), HB - 226); x.quadraticCurveTo(X(1404), HB - 250, X(1452), HB - 332); x.lineTo(X(1668), HB - 332); x.quadraticCurveTo(X(1716), HB - 250, X(1776), HB - 226); x.lineTo(X(1768), HB - 206); x.lineTo(X(1352), HB - 206); x.closePath(); x.fill(); x.fillRect(X(1436), HB - 346, 248, 18);
    const R = mulberry(5); x.lineWidth = 4; x.lineCap = 'round'; for (let k = 0; k < 150; k++) { const px = -240 + R() * 2400, by = bankY(px); if (px > 60 && px < 1800 && R() < .88) continue; x.beginPath(); x.moveTo(X(px), by + 4); x.quadraticCurveTo(X(px + (R() - .5) * 16), by - 20, X(px + (R() - .5) * 30), by - 26 - R() * 34); x.stroke(); } },
  x => { const R = mulberry(9); x.beginPath(); x.moveTo(X(-260), H); x.lineTo(X(-260), 0); x.lineTo(X(-40), 0); x.bezierCurveTo(X(-60), 300, X(-10), 700, X(-70), H); x.closePath(); x.fill();
    x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(-60), 150); x.bezierCurveTo(X(160), 60, X(420), 120, X(660), 50); x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(X(300), 96); x.quadraticCurveTo(X(380), 170, X(470), 180); x.stroke();
    for (let k = 0; k < 46; k++) { const px = -120 + R() * 860, py = 20 + R() * 190 - Math.abs(px - 300) * .06; x.save(); x.translate(X(px), py); x.rotate(R() * TAU); x.beginPath(); x.ellipse(0, 0, 34 + R() * 20, 12 + R() * 6, 0, 0, TAU); x.fill(); x.restore(); }
    x.lineWidth = 9; for (let k = 0; k < 120; k++) { const px = -260 + R() * 2440, edge = Math.abs(px - 960) / 1200, mid = px > 60 && px < 1860, h = (mid ? 30 + R() * 50 : 60 + R() * 110) + edge * (mid ? 40 : 150); if (mid && R() < .45) continue; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 40), H - h * .6, X(px + (R() - .5) * 90), H - h); x.stroke(); }
    x.beginPath(); x.moveTo(X(2180), H); x.lineTo(X(2180), 0); x.lineTo(X(2010), 0); x.bezierCurveTo(X(2040), 400, X(1990), 800, X(2060), H); x.closePath(); x.fill(); },
]);
const LAD = {
  night: { sky: ['#070d26', '#182a5e'], layers: ['#6f8cc8', '#4c6aa8', '#38548f', '#161f47', '#060a1c'], fig: { 3: '#0d1433', 2: '#1c2b5e', 1: '#2a3f78' }, light: 'rgba(255,214,150,1)', rim: 'rgba(255,224,170,.95)', glow: .85, blur: [3, 2, 1.2, 0, 2.6] },
  day: { sky: ['#f0b877', '#f9e6bb'], layers: ['#dba56f', '#bd7d50', '#cf9b6b', '#55291a', '#1c0d07'], fig: { 3: '#3a1a10', 2: '#7a4026', 1: '#7d4a2c' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: [3, 2, 1.2, 0, 2.6] },
  war: { sky: ['#2c0a12', '#b04a2a'], layers: ['#9c4a36', '#742e26', '#5c2420', '#2a0c0e', '#120506'], fig: { 3: '#1a0607', 2: '#371112', 1: '#2e0d0f' }, light: 'rgba(255,170,110,1)', rim: 'rgba(255,196,146,.9)', glow: .9, blur: [3, 2, 1.2, 0, 2.6] },
};
for (const k in LAD) ladderOf(HOME, k, LAD[k]);
// ---------- timing ----------
const T = { hookRun: M(0, 2) + .7, home: ME(1, 3) - 1.2, loose: M(2, 0) + 2.5, run: M(2, 1) - .1, morn: M(2, 3), back: M(3, 2) - .5, herd: M(3, 3) + .4, ride: S[4] + .45, fall: ME(4, 2) - .45,
  riders: M(5, 1) - .2, war: M(5, 2), march: M(5, 3) - .3, battle: M(5, 4), ten: M(5, 5), nine: M(5, 6) + .15, lived: M(5, 9), pull: M(6, 3), moral: M(6, 6) };
const SPEAK = { 2: [4, 6, 8], 3: [6, 8, 10], 4: [5, 7, 9] };          // scene: [the neighbours' line, the old man's first line, his last]
const LIGHTS = [...Array(10)].map((_, k) => 660 + k * 52), OUT = [3, 8, 0, 5, 9, 1, 7, 2, 4], KEPT = 6, RED = '#c8382c';
const walk = (t, t0, t1, x0, x1, stride = 52) => { const k = seg(t, t0, t1); return { x: lerp(x0, x1, k), walk: k > 0 && k < 1 ? k * Math.abs(x1 - x0) / stride : null, k }; };
function oldMan(t) {
  const o = { x: 1180, walk: null, dir: -1, raise: 0, vis: true };
  if (t >= S[1] && t < T.morn - .3) { const w = walk(t, T.home, T.home + 2.6, 1180, 1540); if (t >= T.home) { o.x = w.x; o.walk = w.walk; o.dir = 1; } if (w.k >= 1) o.vis = false; }
  else if (t >= T.morn - .3 && t < S[3]) { const w = walk(t, T.morn - .3, T.morn + 1.8, 1540, 1180); o.x = w.x; o.walk = w.walk; }
  else if (t >= S[4] && t < S[5]) { const w = walk(t, T.fall + .9, T.fall + 2.7, 1300, 1160); o.x = w.x; o.walk = w.walk; }
  for (const sc of [2, 3, 4]) { const [, a, b] = SPEAK[sc]; for (let j = a; j <= b; j++) o.raise = Math.max(o.raise, Math.sin(seg(t, M(sc, j), ME(sc, j)) * Math.PI) * (j === b ? .75 : .5)); }
  o.raise = Math.max(o.raise, Math.sin(seg(t, M(0, 3), ME(0, 3)) * Math.PI) * .4); return o;
}
function son(t) {
  const o = { x: 1300, y: 0, walk: null, dir: -1, vis: true, fall: 0, crutch: false };
  if (t < S[1]) o.vis = false;
  else if (t < T.morn + .4) { const w = walk(t, T.home - .3, T.home + 2.0, 1300, 1560); if (t >= T.home - .3) { o.x = w.x; o.walk = w.walk; o.dir = 1; } if (w.k >= 1) o.vis = false; }
  else if (t < S[3]) { const w = walk(t, T.morn + .4, T.morn + 2.2, 1560, 1300); o.x = w.x; o.walk = w.walk; }
  else if (t >= S[4] && t < S[5]) { if (t < T.fall) o.vis = false; else { const k = seg(t, T.fall, T.fall + .6); o.x = lerp(720, 790, k); o.y = -(1 - k) * 124 - Math.sin(k * Math.PI) * 60; o.fall = eio(k); o.dir = 1; } }
  else if (t >= S[5]) o.crutch = true;
  return o;
}
const NB = [{ s: .74, hat: true }, { s: .8 }, { s: .77, hat: true }];
const VIS = [{ sc: 2, in0: T.morn - .2, in1: ME(2, 3) + .5, xs: [520, 660, 800], out0: M(2, 9) + .1, out1: M(2, 9) + 2.6, end: S[3] + 3 },
  { sc: 3, in0: M(3, 5) - .2, in1: ME(3, 5) + .2, xs: [520, 660, 800], out0: ME(3, 10) + .4, out1: ME(3, 10) + 3, end: S[4] },
  { sc: 4, in0: M(4, 4) - .2, in1: ME(4, 4) + .4, xs: [330, 450, 570], out0: 1e9, out1: 1e9 + 1, end: S[5] }];
function neighbours(t) {
  const v = VIS.find(v => t >= v.in0 && t < v.end); if (!v) return [];
  return NB.map((n, k) => { const st = -200 - (2 - k) * 140; let w, dir = 1; if (t < v.out0) w = walk(t, v.in0 + k * .12, v.in1 + k * .1, st, v.xs[k], 44); else { w = walk(t, v.out0 + (2 - k) * .15, v.out1 + (2 - k) * .1, v.xs[k], st); dir = -1; }
    const sp = SPEAK[v.sc][0], e = Math.min(seg(t, M(v.sc, sp) - .1, M(v.sc, sp) + .2), 1 - seg(t, ME(v.sc, sp), ME(v.sc, sp) + .4));
    return { ...n, x: w.x, walk: w.walk, dir, raise: e * (.55 + .3 * Math.sin(t * 8 + k * 2)), raise2: k === 1 ? e * (.4 + .25 * Math.sin(t * 7)) : 0 }; });
}
function best(t) {            // the finest horse
  const o = { x: 635, layer: 2, s: .62, dir: -1, gallop: null, rear: 0, graze: .8 + .2 * Math.sin(t * .6), vis: true };
  if (t < S[1]) { o.layer = 3; o.s = .84; o.x = 830; o.graze = 0; o.rear = Math.sin(seg(t, T.hookRun - .8, T.hookRun) * Math.PI) * .8; if (t > T.hookRun) { o.gallop = (t - T.hookRun) * 12; o.x = lerp(830, -420, seg(t, T.hookRun, T.hookRun + 2.1)); } return o; }
  if (t < T.back) { o.graze *= 1 - seg(t, S[2], T.loose - .8); o.rear = Math.sin(seg(t, T.loose, T.run) * Math.PI) * .85; if (t > T.run) { o.gallop = (t - T.run) * 12; o.x = lerp(635, -420, seg(t, T.run, T.run + 2.6)); o.vis = t < T.run + 2.6; } return o; }
  o.dir = 1; const k = seg(t, T.back, T.back + 2.4); o.x = lerp(-420, 635, eo(k) * .5 + k * .5); o.graze = 0; if (k < 1) o.gallop = (t - T.back) * 12; return o;
}
const OLDH = [{ x: 300, dir: 1, s: .58 }, { x: 880, dir: -1, s: .6 }], NEWH = [{ x: 100, s: .56, dir: 1 }, { x: 445, s: .58, dir: 1 }, { x: 1075, s: .57, dir: -1 }];
function herd(t) {
  const out = OLDH.map((h, k) => ({ ...h, gallop: null, graze: (.8 + .2 * Math.sin(t * .5 + k * 2)) * (t >= S[5] && t < T.lived ? .15 : 1) }));
  NEWH.forEach((h, k) => { const a = T.herd + k * .5; if (t < a) return; const q = seg(t, a, a + 2.4); out.push({ ...h, dir: q < 1 ? 1 : h.dir, x: lerp(-420 - k * 170, h.x, eo(q) * .5 + q * .5), gallop: q < 1 ? (t - a) * 12 + k : null, graze: 0 }); });
  return out;
}
const RK = (() => { const a = T.ride; return [[a, -340, 1], [a + 1.9, 940, 1], [a + 2.1, 940, -1], [a + 3.7, -340, -1], [a + 3.9, -340, 1], [a + 5.3, 940, 1], [a + 5.5, 940, -1], [a + 6.7, -340, -1], [T.fall - 1.5, -340, 1], [T.fall, 700, 1], [T.fall + .9, 700, -1], [T.fall + 2.3, -340, -1]]; })();
function ride(t) {            // the son on a new horse
  if (t < RK[0][0] || t >= RK[RK.length - 1][0]) return null; let i = 0; while (t >= RK[i + 1][0]) i++;
  const k = seg(t, RK[i][0], RK[i + 1][0]), x = lerp(RK[i][1], RK[i + 1][1], k), moving = RK[i][1] !== RK[i + 1][1];
  return { x, dir: RK[i][2], gallop: moving ? t * 13 : null, rear: Math.sin(seg(t, T.fall - .15, T.fall + .9) * Math.PI) * .9, rider: t < T.fall };
}
function warOn(t) {
  if (t < T.riders || t >= T.ten) return null; const sink = eio(seg(t, T.ten - 1.1, T.ten - .15)), fight = seg(t, T.battle - .3, T.battle + .3);
  return { sink, riders: [...Array(6)].map((_, k) => { const q = seg(t, T.riders + k * .12, T.riders + 3 + k * .12); return { x: lerp(-380 - k * 30, 500 - k * 80, eo(q) * .6 + q * .4), gallop: q < 1 ? (t - T.riders) * 12 + k : null, rear: fight * Math.max(0, Math.sin(t * 4 + k * 1.7)) * .7 }; }),
    archers: LIGHTS.map((lx, k) => { const q = seg(t, T.march + k * .1, T.march + 3.2 + k * .1); return { x: lerp(lx + 1400, lx, q), walk: q > 0 && q < 1 ? q * 1400 / 30 : null, raise: fight * (.5 + .4 * Math.sin(t * 6 + k)) }; }) };
}
const EV = [];
EV.push({ t: T.hookRun, type: 'gallop', d: 2.0, g: 1 }, { t: T.run, type: 'gallop', d: 2.4, g: .75 }, { t: T.back, type: 'gallop', d: 2.3, g: .75 }, { t: T.herd, type: 'gallop', d: 3.6, g: .9, many: 1 }, { t: T.riders, type: 'gallop', d: 3.2, g: .55, many: 1 }, { t: T.fall + .9, type: 'gallop', d: 1.4, g: .5 });
for (let i = 0; i < 9; i += 2) EV.push({ t: RK[i][0], type: 'gallop', d: RK[i + 1][0] - RK[i][0], g: .9 });
EV.push({ t: T.hookRun - .7, type: 'rear' }, { t: T.loose, type: 'rear' }, { t: T.fall - .1, type: 'rear' }, { t: T.fall + .55, type: 'fall' }, { t: T.war, type: 'war' }, { t: T.battle, type: 'battle' }, { t: T.lived, type: 'dawn' }, { t: T.pull, type: 'pull' }, { t: S[1] + .4, type: 'strip' }, { t: T.moral, type: 'strip' }, { t: S[1], type: 'cut' }, { t: S[4], type: 'cut' }, { t: S[5], type: 'cut' });
for (const sc of [2, 3, 4]) EV.push({ t: M(sc, SPEAK[sc][1] + 1), type: 'answer' }); LIGHTS.forEach((_, k) => EV.push({ t: T.ten + k * .25, type: 'light' })); OUT.forEach((_, j) => EV.push({ t: T.nine + j * .22, type: 'out' }));
// ---------- scene drawing ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 26 + Math.sin(t * .11 + 1) * 14;
function scene(c, t, key, camX) {
  const L = LAD[key], night = key === 'night', war = key === 'war', om = oldMan(t), sn = son(t), bh = best(t), rd = ride(t), wr = warOn(t);
  drawStack(c, HOME, { key, L, camX, light: night ? [1060, 240, 760] : war ? [250, 420, 1000] : [1000, 420, 1100],
    emitBack: e => { if (night) { e.fillStyle = '#fff3d6'; e.beginPath(); e.arc(1060 - camX * .06, 220, 60, 0, TAU); e.fill(); const R = mulberry(31); for (let k = 0; k < 70; k++) { const a = .3 + R() * .5 * (.7 + .3 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,244,220,${a * .8})`; e.beginPath(); e.arc(R() * W, R() * 420, 1.2 + R() * 1.8, 0, TAU); e.fill(); } }
      else { e.fillStyle = war ? '#ff8a4a' : '#fff6dc'; e.beginPath(); e.arc((war ? 250 : 1000) - camX * .06, war ? 398 : 384, war ? 66 : 62, 0, TAU); e.fill(); } },
    dyn: { 1: c1 => { if (!wr || wr.sink >= 1) return; c1.save(); c1.beginPath(); c1.moveTo(-300, 0); for (let px = -300; px <= 2300; px += 20) c1.lineTo(px, hillY(px) + 3); c1.lineTo(2300, 0); c1.closePath(); c1.clip(); const dy = wr.sink * 150;
        wr.riders.forEach(r => horse(c1, r.x, hillY(r.x) + 6 + dy, .36, { dir: 1, gallop: r.gallop, rear: r.rear, rider: true })); wr.archers.forEach(a => person(c1, a.x, hillY(a.x) + 6 + dy, .36, { dir: -1, walk: a.walk, raise: a.raise, kind: 'bow' })); c1.restore(); },
      2: c2 => { for (const h of herd(t)) horse(c2, h.x, 724, h.s, h); if (bh.vis && bh.layer === 2) horse(c2, bh.x, 724, bh.s, { ...bh, accent: RED }); },
      3: c3 => { if (bh.vis && bh.layer === 3) horse(c3, bh.x, bankY(bh.x) + 6, bh.s, { ...bh, accent: RED }); if (rd) horse(c3, rd.x, bankY(rd.x) + 6, .8, rd);
        for (const n of neighbours(t)) person(c3, n.x, bankY(n.x) + 6, n.s, { ...n, robe: true });
        if (sn.vis) person(c3, sn.x, bankY(sn.x) + 6 + sn.y, .76, { dir: sn.dir, walk: sn.walk, fall: sn.fall, crutch: sn.crutch, stoop: sn.crutch ? .08 : 0 });
        if (om.vis) person(c3, om.x, bankY(om.x) + 6, .8, { dir: om.dir, walk: om.walk, raise: om.raise, robe: true, beard: true, staff: true, stoop: .1 }); } },
    emitAt: { 1: e => { if (war) { const bt = seg(t, T.battle - .4, T.battle + .4) * (1 - seg(t, T.ten - 1.2, T.ten - .2)); if (bt > 0) { const fl = .55 + .25 * Math.sin(t * 17) * Math.sin(t * 7.3), g = e.createRadialGradient(585, 560, 0, 585, 560, 330); g.addColorStop(0, `rgba(255,150,70,${.5 * bt * fl})`); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(200, 220, 780, 480); }
          LIGHTS.forEach((lx, k) => { const j = OUT.indexOf(k), on = seg(t, T.ten + k * .25, T.ten + k * .25 + .3), off = k === KEPT ? seg(t, T.lived + 1.4, T.lived + 2.6) : seg(t, T.nine + j * .22, T.nine + j * .22 + .25), a = on * (1 - off) * (.85 + .15 * Math.sin(t * 9 + k * 2)); if (a <= 0) return; const ly = hillY(lx) - 24, big = k === KEPT ? 1 + .5 * seg(t, T.nine + 2, T.nine + 2.8) : 1, g = e.createRadialGradient(lx, ly, 0, lx, ly, 46 * big); g.addColorStop(0, `rgba(255,214,140,${.55 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(lx - 60, ly - 60, 120, 120); e.fillStyle = `rgba(255,240,200,${a})`; e.beginPath(); e.ellipse(lx, ly, 7 * big, 11 * big, 0, 0, TAU); e.fill(); }); } },
      3: e => { const a = night ? 1 : war ? .8 : .28; e.fillStyle = `rgba(255,196,110,${a * (.92 + .08 * Math.sin(t * 7.3) * Math.sin(t * 3.1))})`; e.fillRect(1618, HB - 176, 28, 30); e.fillRect(1652, HB - 176, 28, 30); e.fillRect(1618, HB - 140, 28, 30); e.fillRect(1652, HB - 140, 28, 30); } } });
}
// ---------- which ladder is lit, and the cross-fades between them ----------
const KEYS = [[-9, 'night', 0], [S[1], 'day', 0], [S[2] - .3, 'night', 1.6], [T.morn - 1.3, 'day', 1.9], [S[5], 'war', 0], [T.lived - .5, 'day', 2.8]];
// ---------- paper strips, subtitles ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const split = s => { if (s.length <= 34) return [s]; const mid = s.length / 2; let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) && (/[,.:;!?]/.test(s[i - 1]) || best < 0 || !/[,.:;!?]/.test(s[best - 1]))) best = i; const a = s.slice(0, best), b = s.slice(best + 1); return [...split(a), ...split(b)]; };
const CUES = []; META.forEach((m, i) => m.marks.forEach((mk_, j) => { if (!mk_.cap) return; const parts = split(mk_.cap), tot = parts.reduce((a, p) => a + p.length, 0); let a = S[i] + mk_.start; parts.forEach((p, k) => { const d = (mk_.end - mk_.start) * p.length / tot; CUES.push({ a, b: k === parts.length - 1 ? a + d + .4 : a + d, s: p.replace(/\*/g, ''), words: capWords(p) }); a += d; }); }));
function subs(c, t) { const q = CUES.find(q => t >= q.a - .08 && t < q.b); if (!q) return; const k = Math.min(seg(t, q.a - .08, q.a + .12), 1 - seg(t, q.b - .12, q.b)); c.save(); c.globalAlpha = k; c.font = '600 88px "Crimson Text"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(q.s).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 120, 0, W / 2 + tw / 2 + 120, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.18, 'rgba(0,0,8,.5)'); g.addColorStop(.82, 'rgba(0,0,8,.5)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 120, 940, tw + 240, 128); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.shadowOffsetY = 2; capDraw(c, q.words, W / 2, 1004, { font: '600 88px "Crimson Text"', fill: '#fbeed2', hi: '#ffd23a' }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = T; window.CUES = CUES;
// ---------- camera: slow pushes toward whoever the moment belongs to ----------
const DOLLY = [...[2, 3, 4].map(sc => ({ a: M(sc, SPEAK[sc][1]) - .3, b: ME(sc, SPEAK[sc][2]), x: sc === 4 ? 1160 : 1180, y: 650, z: 1.2 })), { a: T.ten, b: ME(5, 6) + .2, x: 900, y: 600, z: 1.16 }, { a: M(5, 7) + 1.6, b: ME(5, 8) + .3, x: 1240, y: 660, z: 1.2 }];
// ---------- render ----------
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  const pull = eio(seg(t, T.pull, T.pull + 4)); let z = 1 + .05 * seg(t, 0, S[1]) * (t < S[1] ? 1 : 0), fx = W / 2, fy = H / 2;
  for (const d of DOLLY) { const k = eio(seg(t, d.a - 1, d.a + .4)) * (1 - eio(seg(t, d.b + .2, d.b + 1.4))); z += k * (d.z - 1); fx += k * (d.x - W / 2); fy += k * (d.y - H / 2); }
  z *= lerp(1, .6, pull); fy -= pull * 40; const camX = camDrift(t) * (1 - pull);
  let ki = 0; while (ki + 1 < KEYS.length && t >= KEYS[ki + 1][0]) ki++; const [ka, key, kf] = KEYS[ki], mix = kf ? eio(seg(t, ka, ka + kf)) : 1;
  if (pull > 0) { ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * .62, 100, W / 2, H * .62, 900); g.addColorStop(0, 'rgba(120,80,40,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.setTransform(z, 0, 0, z, fx - fx * z, fy - fy * z);
  if (pull > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); }
  bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; if (mix < 1) { scene(bx, t, KEYS[ki - 1][1], camX); bloom(bx); ctx.drawImage(buf, 0, 0); bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; }
  scene(bx, t, key, camX); bloom(bx); ctx.globalAlpha = mix; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1;
  if (pull > 0) { ctx.restore(); ctx.lineWidth = 64; ctx.strokeStyle = '#2a170c'; ctx.strokeRect(-32, -32, W + 64, H + 64); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,200,140,.28)'; ctx.strokeRect(-3, -3, W + 6, H + 6); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(-64, -64, W + 128, H + 128); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pull <= 0) finish(ctx);
  // paper words
  const tk = o => seg(t, S[1] + .4 + o, S[1] + 1 + o) * (1 - seg(t, S[1] + 6.2, S[1] + 6.7));
  strip(ctx, 96, 110, 'The Old Man Who Lost His Horse', 46, tk(0), {}); strip(ctx, 96, 182, 'an old tale from China', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(96, 222, 34, 34); ctx.restore(); }
  const mk_ = seg(t, T.moral, T.moral + .6); strip(ctx, W / 2, 965, 'Good luck? Bad luck? Who can say?', 54, mk_, { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const dip = s => 1 - Math.abs(t - s) / .45, f = Math.max(1 - seg(t, 0, .6), seg(t, DUR - .7, DUR - .05), dip(S[1]), dip(S[4]), dip(S[5])); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, f)})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
