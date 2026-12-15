// "Why Did Hanuman Forget He Could Fly?": Jambavan reminds Hanuman of his strength (Ramayana of Valmiki, Kishkindha Kanda 65-67; the childhood and the curse from Uttara Kanda 35-36) as a paper-cut lightbox film. 1920x1080, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json), not by number.
// Three stacks: the SHORE (far hills and Lanka, the sea, a cliff with a ledge, the beach, a near frame), the SKY (clouds that scroll up or sideways) and the FOREST hermitage.
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person, warrior } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 886, RED = '#c8382c';
const poly = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), b) : x.moveTo(X(a), b)); x.closePath(); x.fill(); };
// ---------- the shore ----------
const LEDGE = 520, LX = 300, LANKA = [1553, 508];          // the ledge top, where the bird sits on it, and the tallest tower of Lanka
const SHORE = makeStack([
  x => { poly(x, [[-260, 606], [-260, 470], [-60, 410], [120, 470], [330, 520], [560, 560], [760, 606]]);       // far hills behind the cliff, and Lanka across the sea
    x.beginPath(); x.moveTo(X(1300), 606); x.quadraticCurveTo(X(1560), 536, X(1820), 606); x.closePath(); x.fill();
    for (const [a, w, top] of [[1470, 22, 548], [1502, 20, 532], [1540, 28, 508], [1586, 20, 530], [1620, 24, 546]]) { x.fillRect(X(a), top, w, 80); x.beginPath(); x.moveTo(X(a) - 4, top + 2); x.lineTo(X(a) + w / 2, top - 26); x.lineTo(X(a) + w + 4, top + 2); x.closePath(); x.fill(); } },
  x => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, 600); for (let px = 0; px <= LW; px += 40) x.lineTo(px, 600 + Math.sin(px * .05) * 2.5); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { poly(x, [[-260, H], [-260, 170], [-150, 150], [-40, 236], [40, 330], [96, 470], [124, LEDGE], [470, LEDGE + 6], [512, LEDGE + 40], [494, 610], [548, 690], [610, 760], [700, 812], [800, 834], [800, H]]);
    poly(x, [[1880, H], [1880, 836], [1950, 730], [2040, 690], [2110, 716], [2180, 690], [2180, H]]); x.fillRect(0, 830, LW, H); },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), GY - 4 + Math.sin(px * .004) * 5); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { const R = mulberry(27); poly(x, [[-260, H], [-260, 930], [-150, 890], [-40, 950], [60, 1010], [150, H]]); poly(x, [[1800, H], [1890, 990], [2010, 930], [2180, 900], [2180, H]]);
    x.lineCap = 'round'; x.lineWidth = 30; x.beginPath(); x.moveTo(X(2120), H); x.quadraticCurveTo(X(2080), 520, X(1980), 60); x.stroke();          // a palm leaning in from the right
    for (let k = 0; k < 7; k++) { const a = -2.9 + k * .42, l = 300 + R() * 90, ex = X(1980) + Math.cos(a) * l, ey = 60 + Math.sin(a) * l * .8 + 90; x.beginPath(); x.moveTo(X(1980), 60); x.quadraticCurveTo(X(1980) + Math.cos(a) * l * .6, 60 + Math.sin(a) * l * .5 - 40, ex, ey); x.quadraticCurveTo(X(1980) + Math.cos(a) * l * .5, 60 + Math.sin(a) * l * .5 + 26, X(1980), 60); x.closePath(); x.fill(); }
    x.lineWidth = 8; for (let k = 0; k < 46; k++) { const px = R() < .5 ? -260 + R() * 420 : 1760 + R() * 420, h = 40 + R() * 80; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 30), H - h * .6, X(px + (R() - .5) * 70), H - h); x.stroke(); } },
]);
const SKY = makeStack([x => { }, x => { }, x => { }, x => { }, x => { }]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  day: { sky: ['#86bfe6', '#fdeec8'], layers: ['#93b3ca', '#6fa3c6', '#8d6a50', '#4a3222', '#190f09'], fig: { 3: '#22140d', 2: '#3a261a' }, light: 'rgba(255,248,225,1)', rim: 'rgba(255,250,232,.95)', glow: .85, blur: BL, sun: [1250, 300, 62] },
  gold: { sky: ['#f0b25a', '#fff0c4'], layers: ['#cf9658', '#6fa9ad', '#9a5a30', '#5a2e18', '#1e0e07'], fig: { 3: '#35170c', 2: '#52290f' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: BL, sun: [1180, 300, 74] },
  dusk: { sky: ['#35286c', '#e58e6c'], layers: ['#c08fa6', '#74508a', '#4b3168', '#24163c', '#0c0718'], fig: { 3: '#170d2a', 2: '#2a1a44' }, light: 'rgba(255,214,150,1)', rim: 'rgba(255,226,190,.92)', glow: .85, blur: BL, sun: [760, 520, 60] },
  night: { sky: ['#0e1640', '#44589a'], layers: ['#6276b0', '#40548e', '#27335f', '#141b3a', '#070a18'], fig: { 3: '#0b1026', 2: '#161e40' }, light: 'rgba(214,228,255,1)', rim: 'rgba(226,236,255,.9)', glow: .75, blur: BL, sun: [1300, 230, 52] },
};
const SLAD = {
  noon: { sky: ['#ffd162', '#fff4d0'], layers: ['#fbe8b8', '#f3cf90', '#e6b06e', '#6a3216', '#3a1a0c'], fig: { 3: '#3c1a0a' }, light: 'rgba(255,250,225,1)', rim: 'rgba(255,250,228,.95)', glow: .95, blur: BL },
  storm: { sky: ['#6a5aa6', '#f6c27a'], layers: ['#c9b6dc', '#a58cc4', '#7c64a6', '#2a1c48', '#1a1030'], fig: { 3: '#22143c' }, light: 'rgba(255,236,190,1)', rim: 'rgba(255,240,214,.95)', glow: .9, blur: BL },
  burn: { sky: ['#ff6a22', '#ffc860'], layers: ['#ffb264', '#f48c42', '#d8642a', '#5a1808', '#2a0a04'], fig: { 3: '#2c0904' }, light: 'rgba(255,236,170,1)', rim: 'rgba(255,230,170,.95)', glow: 1, blur: BL },
};
for (const k in LAD) ladderOf(SHORE, k, LAD[k]); for (const k in SLAD) ladderOf(SKY, k, SLAD[k]);
// ---------- helpers ----------
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b)), pulse = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI);
const talk = (t, id, amp = .6) => env(t, tm(id) - .1, te(id) + .2) * (amp * .7 + amp * .3 * Math.sin(t * 7));
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
const col = (c, f, a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = c.strokeStyle = f; fn(); c.restore(); };
const GL = (() => { const R = mulberry(9); return Array.from({ length: 60 }, () => [R() * 2100 - 90, 618 + R() * R() * 200, 20 + R() * 46, R() * 6.28]); })();
// the shore: o = { figs(c3), ledge(c2), em3(e), em2(e), lanka 0..1 (a light in the city across the sea), sun [x, y, r] }
function shore(c, t, key, camX, o = {}) {
  const L = LAD[key], [sx, sy, sr] = o.sun || L.sun, night = key === 'night';
  drawStack(c, SHORE, { key, L, camX, light: [sx, sy + 40, 1150],
    emitBack: e => { glowAt(e, sx - camX * .06, sy, sr * 4, 'rgba(255,244,210,A)', night ? .3 : .5); e.fillStyle = o.sunCol || (night ? '#f4f7ff' : '#fff6da'); e.beginPath(); e.arc(sx - camX * .06, sy, sr, 0, TAU); e.fill(); if (night || key === 'dusk') { const R = mulberry(31); for (let k = 0; k < 80; k++) { const a = (night ? .5 : .25) + R() * .4 * (.7 + .3 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,246,226,${a * .8})`; e.beginPath(); e.arc(R() * W, R() * 420, 1.3 + R() * 2, 0, TAU); e.fill(); } } },
    dyn: { 2: o.ledge, 3: o.figs },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); if (o.lanka) { glowAt(e, LANKA[0], LANKA[1] + 16, 110, 'rgba(255,214,120,A)', .2 * o.lanka); e.fillStyle = `rgba(255,236,170,${o.lanka})`; e.beginPath(); e.arc(LANKA[0], LANKA[1] + 16, 5, 0, TAU); e.fill(); } },
      1: e => { e.lineCap = 'round'; e.lineWidth = 3; for (const [gx, gy, gl, ph] of GL) { const a = .5 + .5 * Math.sin(t * 1.6 + ph); e.strokeStyle = `rgba(255,250,232,${(night ? .22 : .34) * a})`; e.beginPath(); e.moveTo(gx + Math.sin(t * .5 + ph) * 12, gy); e.lineTo(gx + gl + Math.sin(t * .5 + ph) * 12, gy); e.stroke(); } },
      2: o.em2, 3: o.em3 } });
}
// the sky: o = { figs(c3), em3(e), sun [x, y, r], sc (clouds scrolled down, px), sx (clouds scrolled left, px), heat 0..1, earth 0..1 }
const CL = [0, 1, 2].map(i => { const R = mulberry(50 + i); return Array.from({ length: 5 + i }, () => [R() * 2300 - 190, R() * 1500, .8 + i * .4 + R() * .5]); });
const cloud = (c, x, y, s) => { c.beginPath(); for (const [dx, dy, r] of [[-110, 12, 44], [-50, -20, 62], [24, -30, 72], [100, 0, 54], [0, 18, 60], [-160, 30, 30], [156, 28, 32]]) { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } c.fill(); };
const clouds = (c, i, sc, sx = 0) => { for (const [x, y, s] of CL[i]) cloud(c, ((x - sx * (.3 + i * .32)) % 2700 + 2700) % 2700 - 400, ((y + sc * (.3 + i * .32)) % 1500 + 1500) % 1500 - 220, s); };
function sky(c, t, key, camX, o = {}) {
  const L = SLAD[key], [sx, sy, sr] = o.sun || [960, 230, 170], sc = o.sc || 0, hx = o.sx || 0;
  drawStack(c, SKY, { key, L, camX, light: [sx, sy, 1300],
    emitBack: e => { glowAt(e, sx, sy, sr * 3, 'rgba(255,244,200,A)', .55); e.fillStyle = o.sunCol || '#fffbe8'; e.beginPath(); e.arc(sx, sy, sr, 0, TAU); e.fill(); if (o.heat) for (let k = 0; k < 4; k++) { const ph = (t * .5 + k / 4) % 1; e.strokeStyle = `rgba(255,226,160,${o.heat * .4 * (1 - ph)})`; e.lineWidth = 12; e.beginPath(); e.arc(sx, sy, sr + ph * 760, 0, TAU); e.stroke(); } },
    dyn: { 0: c0 => clouds(c0, 0, sc, hx), 1: c1 => clouds(c1, 1, sc, hx), 2: c2 => { clouds(c2, 2, sc, hx); if (o.earth != null) { const k = o.earth; c2.beginPath(); c2.arc(960, lerp(1900, 1010, k), lerp(1100, 150, k), 0, TAU); c2.fill(); } }, 3: o.figs },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); }, 3: o.em3 } });
}
// ---------- the forest hermitage ----------
const tree = (x, px, base, h, r) => { x.fillRect(X(px) - r * .11, base - h, r * .22, h + 4); for (const [dx, dy, k] of [[0, 0, 1], [-.62, .3, .72], [.62, .3, .72], [-.3, -.45, .66], [.34, -.4, .7]]) { x.beginPath(); x.arc(X(px) + dx * r, base - h + dy * r, r * k, 0, TAU); x.fill(); } };
const FOREST = makeStack([
  x => { poly(x, [[-260, 700], [-260, 480], [0, 400], [260, 470], [520, 420], [820, 500], [1100, 430], [1400, 490], [1700, 410], [2000, 470], [2180, 440], [2180, 700]]); },
  x => { x.fillRect(0, 640, LW, H); const R = mulberry(4); for (let px = -240; px < 2200; px += 250) tree(x, px + R() * 90, 650, 110 + R() * 120, 62 + R() * 26); },
  x => { x.fillRect(0, 760, LW, H); tree(x, 130, 770, 400, 190); tree(x, 1880, 770, 430, 200);
 },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), GY - 4 + Math.sin(px * .006) * 5); x.lineTo(LW, H); x.closePath(); x.fill(); poly(x, [[1580, 890], [1580, 700], [1800, 700], [1800, 890]]); poly(x, [[1530, 716], [1690, 580], [1850, 716]]); },
  x => { const R = mulberry(12); poly(x, [[-260, H], [-260, 0], [-200, 0], [-150, 400], [-120, 800], [-40, H]]); poly(x, [[2180, H], [2180, 0], [2120, 0], [2090, 500], [2050, 860], [1980, H]]);
    for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(X(-260 + R() * 300), R() * 200 - 30, 90 + R() * 60, 0, TAU); x.fill(); x.beginPath(); x.arc(X(2180 - R() * 300), R() * 200 - 30, 90 + R() * 60, 0, TAU); x.fill(); }
    x.lineWidth = 8; x.lineCap = 'round'; for (let k = 0; k < 46; k++) { const px = R() < .5 ? -260 + R() * 420 : 1760 + R() * 420, h = 40 + R() * 80; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 30), H - h * .6, X(px + (R() - .5) * 70), H - h); x.stroke(); } },
]);
const FLAD = {
  day: { sky: ['#96d0ea', '#fdf3cf'], layers: ['#a8cdb4', '#84b684', '#55864c', '#2f4c24', '#111d0c'], fig: { 3: '#1d1408' }, light: 'rgba(255,248,225,1)', rim: 'rgba(255,250,232,.95)', glow: .85, blur: BL, sun: [760, 250, 62] },
  gold: { sky: ['#f2b860', '#fff1c8'], layers: ['#dcc084', '#b0a860', '#7c7a38', '#4a3a18', '#1a1206'], fig: { 3: '#2c1608' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: BL, sun: [820, 330, 74] },
  grey: { sky: ['#8f97a8', '#d9d4c4'], layers: ['#a3a8ac', '#868d8c', '#646c68', '#3a403c', '#161a18'], fig: { 3: '#1a1c1a' }, light: 'rgba(240,238,225,1)', rim: 'rgba(240,240,232,.9)', glow: .7, blur: BL, sun: [760, 250, 62] },
};
for (const k in FLAD) ladderOf(FOREST, k, FLAD[k]);
function forest(c, t, key, camX, o = {}) {
  const L = FLAD[key], [sx, sy, sr] = o.sun || L.sun;
  drawStack(c, FOREST, { key, L, camX, light: [sx, sy + 40, 1150],
    emitBack: e => { glowAt(e, sx - camX * .06, sy, sr * 4, 'rgba(255,244,210,A)', .5); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx - camX * .06, sy, sr, 0, TAU); e.fill(); },
    dyn: { 3: o.figs }, emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); }, 3: o.em3 } });
}
// ---------- the cast ----------
const HX = 610, G = [[1160, .88, 'crown'], [1310, .8], [1455, .84], [1595, .78], [1730, .82]];        // Hanuman sits apart at HX; Angada and four vanaras
const group = (c, t, f) => G.forEach(([x, s, kind], i) => { const o = f(i) || {}; warrior(c, x + (o.dx || 0), GY - (o.jump || 0), s, { kind: kind || 'plain', tail: t * 2 + i * 1.3, dir: 1, ...o }); });
const jamb = (c, t, o = {}) => warrior(c, o.x ?? 1000, GY, .98, { bear: true, bw: 1.42, dir: 1, ...o });
const han = (c, t, o = {}) => warrior(c, o.x ?? HX, o.gy ?? GY, o.s ?? 1, { big: true, tail: t * 2, dir: 1, ...o });
const child = (c, t, x, gy, o = {}) => warrior(c, x, gy, o.s ?? .56, { tail: t * 3, dir: 1, ...o });
const chest = (x, gy, s, kn = 0) => [x, gy + s * (-210 + kn * 62)];
const inner = (e, x, y, r, a) => { glowAt(e, x, y, r, 'rgba(255,214,120,A)', a); glowAt(e, x, y, r * .35, 'rgba(255,244,200,A)', a); };
const windy = (e, t, a, seed = 3) => { if (a <= 0) return; const R = mulberry(seed); e.lineCap = 'round'; for (let k = 0; k < 26; k++) { const sp = .6 + R(), x = ((R() * 2500 + t * 900 * sp) % 2500) - 300, y = 60 + R() * 760, l = 90 + R() * 160; e.strokeStyle = `rgba(255,252,240,${a * (.18 + R() * .25)})`; e.lineWidth = 2 + R() * 3; e.beginPath(); e.moveTo(x, y); e.quadraticCurveTo(x + l * .5, y - 10 + Math.sin(t * 3 + k) * 8, x + l, y); e.stroke(); } };
const bolt = (e, x0, y0, x1, y1, a, seed = 1, w = 12) => { if (a <= 0) return; const R = mulberry(seed), n = 9; e.lineJoin = 'miter'; e.lineCap = 'round'; e.beginPath(); e.moveTo(x0, y0); for (let k = 1; k < n; k++) e.lineTo(lerp(x0, x1, k / n) + (R() - .5) * 110, lerp(y0, y1, k / n) + (R() - .5) * 40); e.lineTo(x1, y1); e.strokeStyle = `rgba(255,240,170,${a})`; e.lineWidth = w * 2.2; e.stroke(); e.strokeStyle = `rgba(255,255,255,${a})`; e.lineWidth = w; e.stroke(); };
const flames = (e, t, FX, gy, k = 1) => { const fl = .8 + .2 * Math.sin(t * 13) * Math.sin(t * 5.3); glowAt(e, FX, gy - 50, 320, 'rgba(255,140,60,A)', .22 * fl * k); for (let i = 0; i < 5; i++) { const fx = FX + (i - 2) * 18, h = (44 + 30 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 4.1 + i)) * (1 - Math.abs(i - 2) * .14) * k; e.fillStyle = 'rgba(255,170,60,.85)'; e.beginPath(); e.moveTo(fx - 14, gy - 8); e.quadraticCurveTo(fx - 10, gy - h * .5, fx + Math.sin(t * 7 + i) * 6, gy - 8 - h); e.quadraticCurveTo(fx + 10, gy - h * .5, fx + 14, gy - 8); e.closePath(); e.fill(); } };
const logs = (c, FX) => { c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(FX - 44, GY - 6); c.lineTo(FX + 40, GY - 14); c.stroke(); c.beginPath(); c.moveTo(FX - 36, GY - 16); c.lineTo(FX + 46, GY - 4); c.stroke(); };
// a leap drawn as an arc of light over the sea: f = how much of the way to Lanka it reaches
const LEAP0 = [860, 606], LEAP1 = [1553, 598];
const leapPt = (f, u) => [lerp(LEAP0[0], LEAP1[0], f * u), lerp(LEAP0[1], LEAP1[1], f * u) - Math.sin(Math.PI * u) * (90 + 170 * f)];
function leapArc(e, t, t0, f, o = {}) { const p = eo(seg(t, t0, t0 + 1.1)), a = 1 - seg(t, t0 + (o.hold || 2.1), t0 + (o.hold || 2.1) + .5); if (t < t0 || a <= 0) return;
  for (let u = 0; u <= p; u += .035) { const [x, y] = leapPt(f, u); e.fillStyle = `rgba(255,244,200,${a * .95})`; e.beginPath(); e.arc(x, y, 6.5, 0, TAU); e.fill(); }
  const [hx, hy] = leapPt(f, p); glowAt(e, hx, hy, 60, 'rgba(255,230,150,A)', .6 * a);
  if (p >= 1 && f < 1) { const [x, y] = leapPt(f, 1), q = seg(t, t0 + 1.1, t0 + 1.9); e.strokeStyle = `rgba(235,246,255,${a * (1 - q)})`; e.lineWidth = 5; for (const k of [1, 1.8]) { e.beginPath(); e.ellipse(x, y + 6, 14 + q * 46 * k, 4 + q * 12 * k, 0, 0, TAU); e.stroke(); } }
  if (o.back != null && t > o.back) { const pb = seg(t, o.back, o.back + 1.3) * .55; for (let u = 0; u <= pb; u += .045) { const [x, y] = leapPt(1, 1 - u); e.fillStyle = `rgba(255,214,150,${a * .8 * (1 - u / .6)})`; e.beginPath(); e.arc(x, y + 34 + u * 60, 5, 0, TAU); e.fill(); } } }
const LY = LEDGE + 4, LXc = 300;
// ---------- the shots ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
// ===== the hook: the child and the sun; the one who sits apart; the curse; the old friend =====
const flyUp = (o = {}) => (c, t, camX) => { const t0 = o.t0 ?? 0, r = t - t0, y = 700 - Math.min(r * 22, 120) + Math.sin(t * 3) * 8;
  sky(c, t, 'noon', camX, { sc: r * (o.v || 520), sun: [960, o.sy ?? 170, (o.r0 || 150) + r * (o.gr ?? 22)], sunCol: '#fff1c4', earth: o.earth ? o.earth(t) : null,
    figs: c3 => child(c3, t, 960, y, { s: o.s || .8, up: 1, trail: .35, tilt: Math.sin(t * 2.2) * .05 }), em3: e => glowAt(e, 960, 170, 520, 'rgba(255,170,70,A)', .16) }); };
shot(0, [[1.6, 960, 440], [1.4, 960, 400]], flyUp({ t0: 0, s: 1.0 }));
{ const sit = (c, t, camX) => shore(c, t, 'gold', camX, { lanka: .6, figs: c3 => { han(c3, t, { kneel: .85, head: .3 }); } });
  shot(tm('h2') - .1, [[2.5, 630, 700], [2.9, 630, 705]], sit);
  shot(tm('h2') + 1.75, [[1.6, 1300, 560], [2.5, 1553, 540]], (c, t, camX) => shore(c, t, 'gold', camX, { sun: [760, 300, 74], lanka: 1 })); ev(tm('h2') + 1.9, 'shimmer');
  shot(tm('h3') - .1, [[2.2, 1140, 690], [2.5, 1150, 680]], (c, t, camX) => forest(c, t, 'day', camX, { figs: c3 => { person(c3, 1180, GY, 1.05, { dir: -1, robe: true, jata: true, beard: true, raise: .75 + .1 * Math.sin(t * 5) }); child(c3, t, 930, GY, { head: .3 }); logs(c3, 1040); }, em3: e => flames(e, t, 1040, GY) }));
  shot(tm('h3') + 1.75, [[1.9, 760, 680], [2.2, 730, 690]], (c, t, camX) => shore(c, t, 'gold', camX, { figs: c3 => { han(c3, t, { kneel: .85, head: .3 - .3 * seg(t, tm('h3') + 2.6, te('h3')) }); jamb(c3, t, { x: 900, dir: -1, raise: .7 + .15 * Math.sin(t * 5), tilt: -.06 }); }, em3: e => inner(e, ...chest(HX, GY, 1, .85), 150, .5 * seg(t, tm('h3') + 2.4, te('h3') + .3)) })); ev(tm('h3') + 2.6, 'shimmer'); }
// ===== the shore: who can leap the sea? =====
const tA = S[1];
{ const said = (t, id, a, b) => env(t, tm(id) + a, tm(id) + b, .25, .3);
  const jturn = tm('a11') + 1.0, jx = t => lerp(1000, 900, eio(seg(t, jturn + .3, tm('a12') + .4)));
  const sad = t => seg(t, tm('a9') + .2, tm('a9') + 1.4) * (1 - seg(t, jturn, jturn + .6));
  const AR = [[tm('a5') + .9, .1], [tm('a5b') + .45, .3], [tm('a5c') + .8, .8], [te('a7') - 2.0, .9]], cross = tm('a8') + .4, back = te('a8') - 1.9;
  const folk = (c3, t) => { group(c3, t, i => ({ kneel: .85, dir: t > jturn + .3 + i * .12 ? -1 : 1, head: .3 * sad(t) - (i === 0 ? .2 * said(t, 'a8', 0, 1.6) : 0), raise: i === 1 ? said(t, 'a5', .3, 2.4) * .9 : i === 2 ? said(t, 'a5b', .1, 1.6) * .9 : i === 4 ? said(t, 'a5c', .2, 2.0) * .9 : i === 0 ? talk(t, 'a8', .8) : 0 }));
    jamb(c3, t, { x: jx(t), dir: t > jturn ? -1 : 1, walk: t > jturn + .3 && t < tm('a12') + .4 ? t * 5 : null, tilt: (t > jturn ? -1 : 1) * .05, head: .28 * env(t, tm('a6') + 1.6, tm('a7'), .4, .3) * (.7 + .3 * Math.sin(t * 7)), raise: Math.max(talk(t, 'a7', .55), talk(t, 'a12', .7), .5 * seg(t, tm('a14'), te('a14'))), kneel: Math.max(.85 * (1 - eio(seg(t, tm('a11') + .2, jturn + .2))), .4 * eio(seg(t, tm('a13') + .6, te('a13') + .4))) });
    han(c3, t, { kneel: .85, head: .3 - .22 * eio(seg(t, tm('a12') + 2.6, te('a12') + .5)) }); };
  const beach = (o = {}) => (c, t, camX) => shore(c, t, 'day', camX, { lanka: o.lanka ? o.lanka(t) : .5, figs: c3 => folk(c3, t),
    em3: e => { for (const [t0, f] of AR) leapArc(e, t, t0, f); leapArc(e, t, cross, 1, { back, hold: te('a8') - cross + .2 }); } });
  shot(tA, [[1.25, 1180, 600], [1.45, 1300, 620]], beach());
  shot(tm('a2') - .1, [[2.1, 1300, 700], [2.3, 1340, 700]], beach());
  shot(tm('a2') + 3.3, [[1.6, 1320, 560], [2.6, 1553, 540]], beach({ lanka: t => seg(t, tm('a2') + 3.4, tm('a2') + 4.2) })); ev(tm('a2') + 3.5, 'shimmer');
  shot(tm('a3') - .1, [[1.5, 900, 560], [1.5, 1260, 580]], beach());
  shot(tm('a3b') - .1, [[1.15, 1100, 560], [1.3, 1200, 580]], beach());
  shot(tm('a4') - .1, [[2.4, 1220, 700], [2.6, 1250, 700]], beach());
  shot(tm('a5') - .1, [[2.2, 1300, 700], [1.5, 1180, 600]], beach()); ev(AR[0][0], 'whoosh'); ev(AR[0][0] + 1.1, 'splash');
  shot(tm('a5b') - .1, [[1.6, 1250, 620], [1.5, 1280, 600]], beach()); ev(AR[1][0], 'whoosh'); ev(AR[1][0] + 1.1, 'splash');
  shot(tm('a5c') - .1, [[1.5, 1300, 600], [1.4, 1300, 590]], beach()); ev(AR[2][0], 'whoosh'); ev(AR[2][0] + 1.1, 'splash');
  shot(tm('a6') - .1, [[2.6, 1010, 690], [2.9, 1010, 680]], beach());
  shot(tm('a7') - .1, [[2.2, 1040, 690], [2.4, 1030, 690]], beach());
  shot(AR[3][0] - .15, [[1.45, 1300, 600], [1.55, 1340, 590]], beach()); ev(AR[3][0], 'whoosh'); ev(AR[3][0] + 1.1, 'splash');
  shot(tm('a8') - .1, [[2.6, 1160, 700], [2.4, 1180, 690]], beach()); ev(cross, 'whoosh');
  shot(tm('a8') + 1.3, [[1.5, 1320, 600], [1.7, 1420, 590]], beach({ lanka: t => .5 + .5 * seg(t, cross + .9, cross + 1.3) })); ev(cross + 1.1, 'shimmer');
  shot(tm('a9') - .1, [[1.3, 1300, 620], [1.45, 1340, 640]], beach());
  shot(tm('a9') + 2.1, [[2.3, 1420, 720], [2.5, 1450, 720]], beach());
  shot(tm('a10') - .1, [[1.8, 1150, 690], [2.1, 700, 700]], beach());
  shot(tm('a10') + 3.3, [[3.0, 625, 700], [3.4, 625, 705]], beach());
  shot(tm('a11') - .1, [[2.5, 1010, 690], [2.7, 1000, 690]], beach());
  shot(jturn + .5, [[1.7, 860, 690], [1.9, 800, 690]], beach()); ev(jturn + .4, 'steps', { d: 1.6 });
  shot(tm('a12') - .1, [[2.5, 860, 680], [2.7, 860, 675]], beach());
  shot(tm('a12') + 1.6, [[1.9, 740, 690], [2.1, 730, 690]], beach());
  shot(tm('a12') + 3.3, [[3.0, 625, 700], [3.3, 625, 700]], beach());
  shot(tm('a13') - .1, [[1.7, 760, 680], [1.9, 740, 690]], beach());
  shot(tm('a14') - .1, [[2.3, 800, 690], [2.5, 800, 690]], beach());
  // ===== long ago: the child and the sun =====
  shot(tm('b1') - .1, [[2.7, 860, 680], [2.9, 860, 675]], (c, t, camX) => shore(c, t, 'day', camX, { figs: c3 => { jamb(c3, t, { x: 900, dir: -1, tilt: -.05, kneel: .4, raise: talk(t, 'b1', .5) }); han(c3, t, { kneel: .85, head: .08 }); }, em3: e => windy(e, t, env(t, tm('b1') + .8, te('b1') + .6, .4, .5)) })); ev(tm('b1') + .9, 'whoosh'); }
const tB = S[2];
{ const dawn = (c, t, camX) => { const k = seg(t, tm('b2') + 2.6, te('b2')); shore(c, t, 'day', camX, { sun: [1250, 520 - 30 * seg(t, tm('b2'), te('b2')), 86],
    ledge: c2 => child(c2, t, LXc, LY, { head: -.12, raise: .7 * seg(t, tm('b2') + 3.3, tm('b2') + 4.0), kneel: .35 * seg(t, te('b2') - .5, te('b2') + .2) }),
    sunCol: `rgb(255,${200 - 80 * k | 0},${120 - 70 * k | 0})` }); };
  shot(tm('b2') - .15, [[2.6, 360, 420], [2.2, 460, 430]], dawn, .6); ev(tm('b2') + .2, 'shimmer');
  shot(tm('b2') + 2.5, [[2.6, 1250, 520], [3.2, 1250, 505]], dawn);
  shot(tm('b2') + 3.9, [[2.6, 330, 400], [2.9, 320, 390]], dawn);
  const up0 = tm('b3') - .1;
  shot(up0, [[1.5, 960, 560], [1.7, 960, 520]], flyUp({ t0: up0, v: 700 })); ev(up0, 'rise'); ev(up0 + .1, 'wings', { d: te('b3c') - up0 });
  shot(tm('b3b') - .1, [[2.2, 960, 560], [2.4, 960, 540]], flyUp({ t0: up0, v: 900 }));
  shot(tm('b3c') - .1, [[1.15, 960, 600], [1.3, 960, 540]], flyUp({ t0: up0, v: 900, earth: t => seg(t, tm('b3c'), te('b3c') + .3) }));
  // Indra's thunderbolt (the god is not drawn: only his cloud and the bolt)
  const tBolt = te('b4') - 1.0, hit = t => seg(t, tBolt, tBolt + .12), flash = t => env(t, tBolt, tBolt + .8, .04, .5) * (.75 + .25 * Math.sin(t * 60));
  const storm = (c, t, camX) => { const y = 640 + Math.sin(t * 3) * 8, fl = flash(t), tw = t > tBolt + .1 ? (t - tBolt) * 5 : 0;
    sky(c, t, 'storm', camX, { sc: (t - tm('b4')) * 160 * (1 - hit(t)), sun: [1500, 150, 130], sunCol: '#ffe9b0',
      figs: c3 => { cloud(c3, 330, 150, 3.0); cloud(c3, 760, 60, 2.2); child(c3, t, 1060, y + (t > tBolt ? (t - tBolt) * 260 : 0), { s: .7, up: t > tBolt ? .3 : 1, trail: .35, tilt: tw }); },
      em3: e => { const g = seg(t, tm('b4') + 2.0, tBolt) * (1 - hit(t)); glowAt(e, 430, 230, 260, 'rgba(255,240,170,A)', .5 * g * (.6 + .4 * Math.sin(t * 30))); bolt(e, 470, 250, 1060, y - 150, fl, 3); if (fl > 0) { e.fillStyle = `rgba(255,250,225,${fl * .16})`; e.fillRect(0, 0, W, H); } } }); };
  shot(tm('b4') - .1, [[1.5, 1000, 520], [1.3, 900, 500]], storm, .4); ev(tm('b4') + .1, 'rumble');
  shot(tm('b4') + 2.3, [[1.9, 420, 260], [2.1, 440, 270]], storm);
  shot(tBolt - .15, [[1.25, 860, 480], [1.35, 900, 500]], storm); ev(tBolt, 'thunder');
  // the fall, the mountain
  const dropT = tm('b5') - .1, land = tm('b5') + 2.9;
  shot(dropT, [[1.6, 960, 500], [1.8, 960, 600]], (c, t, camX) => { const k = seg(t, dropT, land), y = lerp(430, 900, k); sky(c, t, 'storm', camX, { sc: -(t - dropT) * 1500, sun: [1500, 120, 130], sunCol: '#ffe9b0', figs: c3 => child(c3, t, 960 + Math.sin(t * 2) * 30, y, { s: .75, tilt: (t - dropT) * 3.4, up: .4 }) }); }); ev(dropT + .1, 'fall', { d: land - dropT }); ev(land, 'thud');
  const tf = t => Math.min(t, tm('b6b') + 1.0) + Math.max(0, t - tm('b8')) * seg(t, tm('b8'), tm('b8') + 1.5);        // the world stops moving when the wind stops
  const blow = t => t < tm('b6') ? .25 : t < tm('b8') ? (seg(t, tm('b6') - .1, tm('b6') + .5) * (1 - eio(seg(t, tm('b6b') + .2, tm('b6b') + 1.1))) * 1.2) : .5 * seg(t, tm('b8') + 1.2, tm('b8') + 2.4);
  const rise = t => eio(seg(t, tm('b8b') + 1.1, te('b8b') + .5)), beam = t => seg(t, tm('b8') + .3, tm('b8') + 1.5) * (1 - seg(t, tm('b9') - .4, tm('b9') + .4)), sh = t => seg(t, tm('b8c') - .1, tm('b8c') + .5), tB2 = te('b8c') - 1.25, fl2 = t => env(t, tB2, tB2 + .5, .04, .4);
  const mount = (key) => (c, t, camX) => shore(c, tf(t), key, camX, { sun: key === 'dusk' ? [900, 500, 60] : [1180, 300, 74],
    ledge: c2 => child(c2, tf(t), LXc - 40 * (1 - rise(t)), LY - 6 * (1 - rise(t)), { fall: 1 - rise(t), up: .9 * sh(t) * (1 - seg(t, tm('b9'), tm('b9') + .6)), head: -.1 * rise(t), raise: .5 * seg(t, tm('b9') + .6, tm('b9') + 1.4) * rise(t) }),
    em2: e => { windy(e, t, blow(t)); const b = beam(t); if (b > 0) { for (const [dx, w] of [[-90, 70], [10, 100], [120, 60]]) { e.fillStyle = `rgba(255,240,190,${.1 * b})`; e.beginPath(); e.moveTo(LXc + dx - w * .3 + 160, 0); e.lineTo(LXc + dx + w * .3 + 160, 0); e.lineTo(LXc + dx + w, LY); e.lineTo(LXc + dx - w, LY); e.closePath(); e.fill(); } }
      const gk = seg(t, tm('b8b') + .2, tm('b8b') + 1.5); if (gk > 0 && gk < 1) inner(e, LXc + 20, lerp(60, LY - 60, eio(gk)), 120, .8);
      if (rise(t) > .3) { const [cx, cy] = chest(LXc, LY, .56); inner(e, cx, cy - 10, 100, .24 * rise(t)); }
      if (sh(t) > 0 && t < tm('b9') + .4) { e.strokeStyle = `rgba(255,236,170,${.7 * sh(t)})`; e.lineWidth = 6; e.beginPath(); e.arc(LXc, LY - 110, 150 + 6 * Math.sin(t * 6), 0, TAU); e.stroke(); }
      const f = fl2(t); if (f > 0) { bolt(e, 620, 60, LXc + 118, LY - 200, f, 8, 8); for (let k = 0; k < 7; k++) { const a = -2.6 + k * .5, q = seg(t, tB2 + .08, tB2 + .5); e.fillStyle = `rgba(255,250,220,${f})`; e.beginPath(); e.arc(LXc + 118 + Math.cos(a) * q * 130, LY - 200 + Math.sin(a) * q * 110, 6, 0, TAU); e.fill(); } } } });
  shot(land, [[2.0, 330, 440], [1.7, 380, 440]], mount('dusk'));
  shot(tm('b5') + 4.3, [[3.0, 300, 480], [3.3, 290, 486]], mount('dusk'));
  shot(tm('b6') - .1, [[1.25, 760, 480], [1.4, 700, 470]], mount('dusk')); ev(tm('b6'), 'gust', { d: tm('b6b') + .9 - tm('b6') });
  shot(tm('b6b') - .1, [[1.5, 1300, 600], [1.6, 1340, 600]], mount('dusk'));
  const still = (c, t, camX) => forest(c, tm('b7'), 'grey', 0, { figs: c3 => { person(c3, 740, GY, 1.0, { dir: 1, kneel: .85 * seg(t, tm('b7'), tm('b7') + 1.0), head: .3, raise: .55 }); person(c3, 1130, GY, .92, { dir: -1, robe: true, veil: true, kneel: .85, head: .35, raise: .5 }); person(c3, 1360, GY, .6, { dir: -1, kneel: .85, head: .3 }); } });
  shot(tm('b7') - .1, [[1.5, 960, 640], [1.7, 960, 660]], still, .5);
  shot(tm('b7') + 1.5, [[2.6, 760, 700], [2.8, 760, 705]], still);
  shot(tm('b7b') - .1, [[2.2, 1140, 720], [1.4, 1000, 660]], still);
  shot(tm('b8') - .1, [[1.3, 520, 420], [1.5, 420, 400]], mount('gold'), .6); ev(tm('b8') + .3, 'shimmer'); ev(tm('b8') + 1.2, 'whoosh');
  shot(tm('b8b') - .1, [[2.0, 330, 380], [2.3, 320, 400]], mount('gold')); ev(tm('b8b') + 1.3, 'shimmer');
  shot(tm('b8c') - .1, [[2.5, 310, 400], [2.7, 310, 395]], mount('gold'));
  shot(tB2 - .2, [[1.9, 400, 330], [2.0, 380, 350]], mount('gold')); ev(tB2, 'thunder', { g: .6 }); ev(tB2 + .15, 'shimmer');
  shot(tm('b9') - .1, [[3.6, 312, 392], [3.9, 312, 390]], mount('day'));
  shot(tm('b9') + 2.4, [[2.0, 380, 420], [1.6, 480, 440]], mount('day')); }
// ===== the hermitage: the curse =====
const tC = S[3];
{ const POTS = [470, 590, 710, 830], SGX = 1180, FX = 1040, run0 = tm('c2') - .1, run1 = te('c2b') - .2;
  const cx = t => t < run0 ? 300 : lerp(300, 930, seg(t, run0, run1)), hitT = px => run0 + (run1 - run0) * (px - 40 - 300) / 630;
  const pot = (c, x, y, r, s = 1) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.beginPath(); c.ellipse(0, -30, 30, 30, 0, 0, TAU); c.fill(); c.fillRect(-14, -74, 28, 20); c.fillRect(-20, -80, 40, 9); c.restore(); };
  const stand = t => 1 - eio(seg(t, tm('c3') - .5, tm('c3') + .3)), drain = t => seg(t, tm('c4') + .6, te('c4') + .2), bowed = t => .34 * eio(seg(t, tm('c4') + 1.2, te('c5')));
  const herm = (c, t, camX) => forest(c, t, 'day', camX, {
    figs: c3 => { POTS.forEach((px, i) => { const k = t - hitT(px); if (k < 0) pot(c3, px, GY - 2, 0); else if (k < .7) pot(c3, px + k * 190, GY - 2 - Math.sin(k / .7 * Math.PI) * 190, k * 9); else { const R = mulberry(i + 3); for (let j = 0; j < 4; j++) { c3.save(); c3.translate(px + 120 + j * 26 + R() * 14, GY - 6); c3.rotate(R() * 3); c3.beginPath(); c3.moveTo(-16, 6); c3.lineTo(4, -18); c3.lineTo(18, 6); c3.closePath(); c3.fill(); c3.restore(); } } });
      const running = t >= run0 && t < run1; child(c3, t, cx(t), GY - (running ? Math.abs(Math.sin(t * 9)) * 26 : 0), { walk: running ? t * 13 : null, up: running ? .5 + .3 * Math.sin(t * 9) : 0, head: t < run0 ? -.1 : bowed(t), raise: t < run0 ? .5 + .3 * Math.sin(t * 6) : 0 });
      logs(c3, FX); person(c3, SGX, GY, 1.05, { dir: -1, robe: true, jata: true, beard: true, kneel: .85 * stand(t), raise: Math.max(talk(t, 'c3', .7), talk(t, 'c4', .85), talk(t, 'c5', .5)), raise2: .3 * (1 - stand(t)) * seg(t, tm('c2b'), tm('c3')) });
      person(c3, 1330, GY, .98, { dir: -1, robe: true, jata: true, beard: true, staff: true, head: .05 }); person(c3, 1470, GY, .92, { dir: -1, robe: true, jata: true, head: .05 }); },
    em3: e => { flames(e, t, FX, GY); const d = drain(t); if (t < tm('c4') + .6) { const [gx, gy] = chest(cx(t), GY, .56); inner(e, gx, gy, 90, .38); } else if (d < 1) { const [gx, gy] = chest(930, GY, .56); inner(e, gx + d * 60, gy - eio(d) * 520, 110 * (1 - .5 * d), .7 * (1 - d * d)); } } });
  shot(tC, [[2.6, 330, 740], [2.9, 330, 745]], herm, .5);
  shot(tm('c1') + 1.9, [[1.5, 760, 660], [1.6, 800, 670]], herm);
  shot(run0, t => [1.9, clamp(cx(t) + 130, 505, 1200), 720], herm); ev(run0, 'steps', { d: run1 - run0, gap: .16 });
  POTS.forEach(px => ev(hitT(px) + .05, 'crash'));
  shot(tm('c3') - .25, [[2.5, 1170, 690], [2.7, 1180, 680]], herm);
  shot(tm('c3') + 1.9, [[1.6, 1150, 670], [1.7, 1120, 670]], herm);
  shot(tm('c4') - .1, [[2.5, 1180, 680], [2.6, 1180, 675]], herm); ev(tm('c4') + .7, 'drain');
  shot(tm('c4') + 1.1, [[1.7, 1010, 650], [1.55, 1010, 600]], herm);
  shot(tm('c5') - .1, [[1.8, 1060, 690], [2.0, 1050, 690]], herm);
  shot(tm('c6') - .1, [[3.2, 935, 760], [3.5, 935, 765]], herm);
  // he grows up gentle and quiet
  const w0 = tm('c7') - .1, w1 = te('c7') + .2, gx = t => lerp(520, 1100, seg(t, w0, w1)), gs = t => lerp(.58, 1, eio(seg(t, w0, w1))), sitk = t => .85 * eio(seg(t, tm('c8') - .3, tm('c8') + .7));
  const grown = (c, t, camX) => forest(c, t, 'gold', camX, { figs: c3 => warrior(c3, gx(t), GY, gs(t), { big: gs(t) > .8, bw: lerp(1, 1.22, seg(gs(t), .6, 1)), tail: t * 2, dir: 1, walk: t < w1 ? t * 5 : null, kneel: sitk(t), head: .12 + .2 * sitk(t) / .85 }),
    em3: e => { const [x, y] = chest(gx(t), GY, gs(t), sitk(t)); inner(e, x, y, 130, (.12 + .1 * Math.sin(t * 2.4)) * seg(t, tm('c8') + .4, tm('c8') + 1.4)); } });
  shot(w0, t => [1.7, clamp(gx(t) + 60, 565, 1300), 690], grown, .7); ev(w0 + .3, 'steps', { d: w1 - w0 - .5, gap: .5 });
  shot(tm('c8') - .1, [[2.2, 1100, 710], [2.9, 1100, 720]], grown); }
// ===== the turn: he remembers =====
const tD = S[4];
{ const kn = t => .85 * (1 - eio(seg(t, tm('d5') - .1, te('d5') + .4))), gsz = t => 1 + .35 * eio(seg(t, tm('d6') + .5, te('d6') + .3)) + .55 * eio(seg(t, tm('d7'), te('d7') + .2)) + .6 * eio(seg(t, tm('d7b'), te('d7b') - .5));
  const hd = t => lerp(.3, -.1, eio(seg(t, tm('d4') + 2.0, te('d4') + .2))), lit = t => seg(t, tm('d4') + 1.8, te('d4') + .3);
  const jx = t => lerp(900, 1000, eio(seg(t, tm('d6'), te('d6') + .4))), awe = t => seg(t, tm('d6') + .4, te('d7'));
  const cheer = t => seg(t, tm('d8') - .1, tm('d8') + .3) * (1 - seg(t, te('d9'), te('d9') + .6));
  const folk = (c3, t) => { group(c3, t, i => ({ kneel: .85 * (1 - eio(seg(t, tm('d6') + .3 + i * .1, tm('d6') + 1.0 + i * .1))), dir: -1, head: -.12 - .28 * awe(t), up: cheer(t), jump: Math.abs(Math.sin(t * 6.5 + i * 1.1)) * 50 * cheer(t) }));
    jamb(c3, t, { x: jx(t), dir: -1, tilt: -.05, head: -.25 * awe(t), walk: t > tm('d6') && t < te('d6') + .4 ? -t * 5 : null, raise: Math.max(talk(t, 'd2', 1.0), talk(t, 'd3', .6), .6 * cheer(t)), kneel: .4 * (1 - seg(t, tm('d2') - .4, tm('d2') + .2)) }); };
  const turn = (o = {}) => (c, t, camX) => shore(c, t, 'gold', camX, { lanka: o.lanka ? o.lanka(t) : .5, figs: c3 => { folk(c3, t); han(c3, t, { s: gsz(t), kneel: kn(t), head: hd(t) }); },
    em3: e => { const s = gsz(t), [x, y] = chest(HX, GY, s, kn(t)); inner(e, x, y, 150 * s, (.55 + .12 * Math.sin(t * 4)) * lit(t)); if (s > 1.02 && s < 2.48) for (let k = 0; k < 3; k++) { const ph = (t * .9 + k / 3) % 1; e.strokeStyle = `rgba(255,230,160,${.35 * (1 - ph)})`; e.lineWidth = 8; e.beginPath(); e.ellipse(HX, GY - 6, 120 * s + ph * 300, 16 + ph * 30, 0, 0, TAU); e.stroke(); } } });
  shot(tD, [[1.2, 1040, 600], [1.45, 860, 650]], turn(), .8);
  shot(tm('d2') - .1, [[2.4, 860, 670], [2.6, 860, 665]], turn());
  shot(tm('d2') + 1.35, [[1.5, 1300, 580], [2.5, 1553, 545]], turn({ lanka: () => 1 })); ev(tm('d2') + 1.5, 'shimmer');
  shot(tm('d3') - .1, [[1.5, 1100, 670], [1.7, 1000, 680]], turn());
  shot(tm('d3') + 1.9, [[2.8, 630, 700], [3.1, 628, 700]], turn());
  shot(tm('d4') - .1, [[1.9, 740, 690], [2.1, 720, 690]], turn());
  shot(tm('d4') + 1.9, [[3.0, 625, 700], [3.5, 622, 690]], turn()); ev(tm('d4') + 2.0, 'shimmer');
  shot(tm('d5') - .1, [[2.2, 640, 660], [2.0, 650, 640]], turn()); ev(tm('d5'), 'rise');
  shot(tm('d6') - .1, [[1.7, 720, 620], [1.45, 760, 590]], turn()); ev(tm('d6') + .5, 'grow', { d: te('d7b') - tm('d6') - .6 });
  shot(tm('d7') - .1, [[1.6, 640, 500], [1.3, 700, 500]], turn());
  shot(tm('d7b') - .1, [[1.15, 900, 540], [1.0, 960, 540]], turn());
  shot(tm('d7b') + 1.7, [[2.0, 1380, 700], [2.2, 1400, 690]], turn());
  shot(te('d7b') - .5, [[1.0, 960, 540], [1.08, 900, 520]], turn());
  shot(tm('d8') - .1, [[1.7, 1380, 680], [1.5, 1340, 640]], turn()); ev(tm('d8') + .1, 'cheer'); ev(tm('d8') + .8, 'cheer');
  // the mountain, the leap
  const tL = te('d10') - .6, lp = t => seg(t, tL, tL + 1.5), cr = t => .55 * eio(seg(t, tm('d10') + .6, tL - .2)) * (1 - seg(t, tL, tL + .12));
  const peak = (c, t, camX) => { const p = lp(t), x = LXc + 1700 * p * p + 300 * p, y = LY - 330 * p, s = lerp(1.42, 1.0, p);
    shore(c, t, 'gold', camX, { lanka: 1, figs: c3 => group(c3, t, i => ({ dir: t > tL + .5 ? 1 : -1, head: -.35, up: .8 * seg(t, tL, tL + .3), jump: Math.abs(Math.sin(t * 6.5 + i * 1.1)) * 40 * seg(t, tL, tL + .3) })),
      ledge: c2 => { warrior(c2, x, y, s, { big: true, tail: t * 2, dir: 1, kneel: cr(t), up: seg(p, 0, .15), trail: seg(p, .05, .4), tilt: 1.05 * seg(p, 0, .35), head: -.08 }); },
      em2: e => { const [gx, gy] = chest(x, y, s, cr(t)); if (p < .05) inner(e, gx, gy, 200, .5 + .25 * seg(t, tm('d10') + .6, tL)); else glowAt(e, x + 120, y - 200, 300, 'rgba(255,214,120,A)', .4); } }); };
  shot(tm('d9') - .1, [[1.15, 820, 520], [1.35, 640, 470]], peak, .5); ev(tm('d9') + .2, 'steps', { d: 2.0, gap: .5 });
  shot(tm('d9') + 2.4, [[2.3, 330, 300], [2.5, 340, 290]], peak);
  shot(tm('d10') - .1, [[1.6, 480, 400], [1.8, 400, 380]], peak);
  shot(tL - .7, [[2.4, 320, 330], [2.5, 320, 340]], peak);
  shot(tL - .05, [[1.15, 700, 440], [1.0, 960, 540]], peak); ev(tL, 'thud'); ev(tL, 'rise'); ev(tL + .3, 'cheer');
  const over = (c, t, camX) => { const b = Math.sin(t * 1.6) * 16; sky(c, t, 'noon', camX, { sx: t * 1500, sun: [1500, 230, 150], figs: c3 => warrior(c3, 640, 650 + b, 1.3, { big: true, tail: t * 2, dir: 1, up: 1, trail: 1, tilt: 1.22 + Math.sin(t * 1.6) * .03, head: -.1 }), em3: e => glowAt(e, 900, 560 + b, 420, 'rgba(255,214,120,A)', .28) }); };
  shot(tm('d11') - .15, [[1.25, 900, 540], [1.45, 940, 540]], over, .3); ev(tm('d11') - .1, 'wings', { d: 3.0 });
  const far = (c, t, camX) => { const k = eo(seg(t, tm('d11') + 2.9, te('d11') + .7)), x = lerp(700, LANKA[0] - 30, k), y = lerp(250, LANKA[1] - 40, k) - Math.sin(k * Math.PI) * 60, s = lerp(.5, .16, k);
    shore(c, t, 'gold', camX, { sun: [760, 300, 74], lanka: 1, ledge: c2 => { if (k < .97) warrior(c2, x, y, s, { big: true, tail: t * 2, dir: 1, up: 1, trail: 1, tilt: 1.3 }); }, em2: e => { glowAt(e, x + 40 * s, y - 60 * s, 200 * s + 40, 'rgba(255,224,140,A)', .6); glowAt(e, LANKA[0], LANKA[1] + 10, 300, 'rgba(255,224,140,A)', .22 * seg(k, .9, 1)); } }); };
  shot(tm('d11') + 2.85, [[1.3, 1150, 480], [2.3, 1520, 520]], far); ev(te('d11') + .5, 'shimmer');
  // ===== the moral =====
  shot(S[5], [[1.3, 900, 540], [1.5, 940, 540]], over, .8);
  shot(tm('m2') - .1, [[1.9, 1080, 680], [1.15, 1000, 560]], (c, t, camX) => shore(c, t, 'gold', camX, { lanka: 1, figs: c3 => { group(c3, t, i => ({ dir: 1, head: -.2, up: .85 + .1 * Math.sin(t * 4 + i) })); jamb(c3, t, { x: 1000, dir: 1, tilt: .05, head: -.15, up: .85 }); } }), .8); }
const T = { pull: tm('m3') - 2.3, moral: tm('m3') - .1, m4: tm('m4') - .1, q: tm('m5') - .1 }; ev(T.pull, 'pull'); ev(S[1] + .4, 'strip'); ev(T.moral, 'strip'); ev(T.m4, 'strip'); ev(T.q, 'strip'); ev(T.q + .2, 'end');
SHOTS.sort((a, b) => a.a - b.a); SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : DUR; if (i && s.a > 12) ev(s.a, 'cut'); });
// ---------- paper strips, subtitles ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const bare = s => s.replace(/\*/g, '');
const split = s => { if (bare(s).length <= 34) return [s]; const mid = s.length / 2; let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) && (/[,.:;!?…]/.test(s[i - 1]) || best < 0 || !/[,.:;!?…]/.test(s[best - 1]))) best = i; return [...split(s.slice(0, best)), ...split(s.slice(best + 1))]; };
const CUES = []; META.forEach((m, i) => m.marks.forEach(mk_ => { if (['m3', 'm4', 'm5'].includes(mk_.id)) return; const parts = split(mk_.cap), tot = parts.reduce((a, p) => a + bare(p).length, 0); let a = S[i] + mk_.start; parts.forEach((p, k) => { const d = (mk_.end - mk_.start) * bare(p).length / tot; CUES.push({ a, b: k === parts.length - 1 ? a + d + .35 : a + d, s: bare(p), words: capWords(p) }); a += d; }); }));
function subs(c, t) { const q = CUES.find(q => t >= q.a - .08 && t < q.b); if (!q) return; const k = Math.min(seg(t, q.a - .08, q.a + .1), 1 - seg(t, q.b - .1, q.b)); c.save(); c.globalAlpha = k; c.font = '600 88px "Crimson Text"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(q.s).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 120, 0, W / 2 + tw / 2 + 120, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.18, 'rgba(0,0,8,.56)'); g.addColorStop(.82, 'rgba(0,0,8,.56)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 120, 940, tw + 240, 128); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.shadowOffsetY = 2; capDraw(c, q.words, W / 2, 1004, { font: '600 88px "Crimson Text"', fill: '#fbeed2', hi: '#ffd23a' }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = { ...T, ids: ID }; window.CUES = CUES; window.SHOTS = SHOTS.map(s => s.a);
// ---------- render ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 22 + Math.sin(t * .11 + 1) * 12;
const camOf = (s, t) => { if (typeof s.cam === 'function') return s.cam(t); const k = seg(t, s.a, s.b), e = .5 * k + .5 * eo(k); return s.cam[0].map((v, i) => lerp(v, s.cam[1][i], e)); };
const place = (z, cx, cy) => { const tx = clamp(W / 2 - cx * z, W - W * z, 0), ty = clamp(H / 2 - cy * z, H - H * z, 0); ctx.setTransform(z, 0, 0, z, tx, ty); };
function paint(s, t, alpha, camX) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over'; s.draw(bx, t, camX); bloom(bx); const [z, cx, cy] = camOf(s, t); place(Math.max(1, z), cx, cy); ctx.globalAlpha = alpha; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; }
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].a) i++; const s = SHOTS[i], pull = eio(seg(t, T.pull, T.pull + 3.4)), camX = camDrift(t) * (1 - pull);
  if (pull > 0) {
    ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * .5, 100, W / 2, H * .5, 900); g.addColorStop(0, 'rgba(120,80,40,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; s.draw(bx, t, camX); bloom(bx); const [z0, cx, cy] = camOf(s, t), z = lerp(z0, .66, pull), fx = lerp(cx, W / 2, pull), fy = lerp(cy, H / 2 + 70, pull);
    const tx = z >= 1 ? clamp(W / 2 - fx * z, W - W * z, 0) : W / 2 - fx * z, ty = z >= 1 ? clamp(H / 2 - fy * z, H - H * z, 0) : H / 2 - 70 - (fy - 70) * z; ctx.setTransform(z, 0, 0, z, tx, ty);
    ctx.drawImage(buf, 0, 0); ctx.lineWidth = 64; ctx.strokeStyle = '#2a170c'; ctx.strokeRect(-32, -32, W + 64, H + 64); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,200,140,.28)'; ctx.strokeRect(-3, -3, W + 6, H + 6); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(-64, -64, W + 128, H + 128);
  } else {
    const mix = s.xf && i > 0 ? seg(t, s.a, s.a + s.xf) : 1; if (mix < 1) paint(SHOTS[i - 1], t, 1, camX); paint(s, t, mix, camX);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pull <= 0) finish(ctx);
  // paper words: the title slip, the years, the moral and the question
  const tk = o => seg(t, S[1] + .4 + o, S[1] + 1 + o) * (1 - seg(t, S[1] + 6.4, S[1] + 6.9));
  strip(ctx, 84, 100, 'Why Did Hanuman Forget He Could Fly?', 46, tk(0), {}); strip(ctx, 84, 172, 'from the Ramayana of Valmiki', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(84, 212, 34, 34); ctx.restore(); }
  strip(ctx, W / 2, 850, 'You are stronger than you remember.', 50, seg(t, T.moral, T.moral + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 928, 'Sometimes you just need someone to remind you.', 50, seg(t, T.m4, T.m4 + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 1012, 'Who reminds you of your strength?', 60, seg(t, T.q, T.q + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = seg(t, DUR - .55, DUR - .05); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
