// "The Vulture With No Wings": Sampati, the brother of Jatayu (Ramayana of Valmiki, Kishkindha Kanda) as a paper-cut lightbox film. 1920x1080, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json), not by number.
// Two stacks: the SHORE (far hills and Lanka, the sea, a cliff with a ledge, the beach, a near frame) and the SKY (clouds that scroll, so the birds climb).
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person, warrior, bird, BIRD_FEET } from './figs.js';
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
    emitBack: e => { glowAt(e, sx - camX * .06, sy, sr * 4, 'rgba(255,244,210,A)', night ? .3 : .5); e.fillStyle = night ? '#f4f7ff' : '#fff6da'; e.beginPath(); e.arc(sx - camX * .06, sy, sr, 0, TAU); e.fill(); if (night || key === 'dusk') { const R = mulberry(31); for (let k = 0; k < 80; k++) { const a = (night ? .5 : .25) + R() * .4 * (.7 + .3 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,246,226,${a * .8})`; e.beginPath(); e.arc(R() * W, R() * 420, 1.3 + R() * 2, 0, TAU); e.fill(); } } },
    dyn: { 2: o.ledge, 3: o.figs },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); if (o.lanka) { glowAt(e, LANKA[0], LANKA[1] + 16, 110, 'rgba(255,214,120,A)', .2 * o.lanka); e.fillStyle = `rgba(255,236,170,${o.lanka})`; e.beginPath(); e.arc(LANKA[0], LANKA[1] + 16, 5, 0, TAU); e.fill(); } },
      1: e => { e.lineCap = 'round'; e.lineWidth = 3; for (const [gx, gy, gl, ph] of GL) { const a = .5 + .5 * Math.sin(t * 1.6 + ph); e.strokeStyle = `rgba(255,250,232,${(night ? .22 : .34) * a})`; e.beginPath(); e.moveTo(gx + Math.sin(t * .5 + ph) * 12, gy); e.lineTo(gx + gl + Math.sin(t * .5 + ph) * 12, gy); e.stroke(); } },
      2: o.em2, 3: o.em3 } });
}
// the sky: o = { figs(c3), em3(e), sun [x, y, r], sc (how far the clouds have scrolled down, px), heat 0..1, earth 0..1 (the earth shrinking far below) }
const CL = [0, 1, 2].map(i => { const R = mulberry(50 + i); return Array.from({ length: 5 + i }, () => [R() * 2300 - 190, R() * 1500, .8 + i * .4 + R() * .5]); });
const cloud = (c, x, y, s) => { c.beginPath(); for (const [dx, dy, r] of [[-110, 12, 44], [-50, -20, 62], [24, -30, 72], [100, 0, 54], [0, 18, 60], [-160, 30, 30], [156, 28, 32]]) { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } c.fill(); };
const clouds = (c, i, sc) => { for (const [x, y, s] of CL[i]) cloud(c, x, ((y + sc * (.3 + i * .32)) % 1500 + 1500) % 1500 - 220, s); };
function sky(c, t, key, camX, o = {}) {
  const L = SLAD[key], [sx, sy, sr] = o.sun || [960, 230, 170], sc = o.sc || 0;
  drawStack(c, SKY, { key, L, camX, light: [sx, sy, 1300],
    emitBack: e => { glowAt(e, sx, sy, sr * 3, 'rgba(255,244,200,A)', .55); e.fillStyle = '#fffbe8'; e.beginPath(); e.arc(sx, sy, sr, 0, TAU); e.fill(); if (o.heat) for (let k = 0; k < 4; k++) { const ph = (t * .5 + k / 4) % 1; e.strokeStyle = `rgba(255,226,160,${o.heat * .4 * (1 - ph)})`; e.lineWidth = 12; e.beginPath(); e.arc(sx, sy, sr + ph * 760, 0, TAU); e.stroke(); } },
    dyn: { 0: c0 => clouds(c0, 0, sc), 1: c1 => clouds(c1, 1, sc), 2: c2 => { clouds(c2, 2, sc); if (o.earth != null) { const k = o.earth; c2.beginPath(); c2.arc(960, lerp(1900, 1010, k), lerp(1100, 150, k), 0, TAU); c2.fill(); } }, 3: o.figs },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); }, 3: o.em3 } });
}
// the cast
const CAST = [[1040, .88, 'crown'], [1190, .8], [1330, 1.0, 'plain', true], [1470, .78], [1590, .84], [1700, .76]];        // Angada, a vanara, Hanuman, three more
const vanaras = (c, t, f) => CAST.forEach(([x, s, kind, big], i) => { const o = f(i, x) || {}; warrior(c, x + (o.dx || 0), GY - (o.jump || 0), s, { kind: kind || 'plain', big, tail: t * 2 + i * 1.3, dir: -1, ...o }); });
const BS = 1.25, BB = 1.5, BX = 620;                         // the bird's size on the ledge and on the beach, and where he stands on the beach
const onLedge = (c, o = {}) => bird(c, LX + (o.dx || 0), LEDGE - BIRD_FEET * BS + 2, BS, { legs: true, grow: .08, ...o });
const onBeach = (c, o = {}) => bird(c, (o.x ?? BX), GY - BIRD_FEET * BB + 2 - (o.up || 0), BB, { legs: true, grow: .08, ...o });
const stub = t => -.5 + .12 * Math.sin(t * 2.2);            // the burnt stubs twitch
const flapA = (t, sp = 7, amp = .42, mid = .05) => mid + Math.sin(t * sp) * amp;
const embers = (e, t, x, y, n, a, spread = 260, seed = 5) => { const R = mulberry(seed); for (let k = 0; k < n; k++) { const ph = (t * (.5 + R() * .6) + R()) % 1, ex = x + (R() - .5) * spread + Math.sin(t * 3 + k) * 14, ey = y + (R() - .5) * 120 + ph * 300; e.fillStyle = `rgba(255,${150 + (R() * 80 | 0)},60,${a * (1 - ph)})`; e.beginPath(); e.arc(ex, ey, 2.5 + R() * 4, 0, TAU); e.fill(); } };
const glowWings = (e, style, x, y, sc, o) => { e.fillStyle = style; bird(e, x, y, sc, { ...o, only: 'wings' }); e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = '#000'; e.strokeStyle = '#000'; bird(e, x, y, sc, { ...o, only: 'body' }); e.restore(); };
const eye = (e, hx, hy, look, a = 1) => { e.fillStyle = `rgba(255,236,170,${a})`; e.beginPath(); e.arc(hx + look * 6, hy - 4, 4.2, 0, TAU); e.fill(); glowAt(e, hx + look * 6, hy - 4, 40, 'rgba(255,220,140,A)', .22 * a); };
const headAt = (px, py, s, o = {}) => { const look = o.look ?? 1, nk = o.neck ?? 1; return [px + s * look * 26 * nk, py + s * (-96 - 62 * nk)]; };
const LEDGE_Y = LEDGE - BIRD_FEET * BS + 2, BEACH_Y = GY - BIRD_FEET * BB + 2;
// ---------- the shots ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
// --- the hook: the wingless bird, the city across the sea, the two brothers, the burning ---
{ const h1 = tm('h1');
  shot(0, [[2.3, 300, 300], [1.85, 330, 330]], (c, t, camX) => shore(c, t, 'gold', camX, { ledge: c2 => onLedge(c2, { open: stub(t * 2), neck: .75 + .25 * Math.sin(t * 1.3), head: .15 * Math.sin(t * 2), look: 1 }), em2: e => eye(e, ...headAt(LX, LEDGE_Y, BS, { neck: .75 + .25 * Math.sin(t * 1.3) }), 1) }));
  shot(h1 + 2.7, [[1.5, 1300, 540], [2.7, 1553, 530]], (c, t, camX) => shore(c, t, 'gold', camX, { sun: [760, 300, 74], lanka: seg(t, h1 + 2.8, h1 + 3.8) })); ev(h1 + 3.1, 'shimmer');
  const two = (c, t, camX) => { const r = seg(t, tm('h2') - .1, te('h2') + .4); sky(c, t, 'noon', camX, { sc: t * 300, sun: [960, 210, 190], figs: c3 => { bird(c3, 620, lerp(760, 600, r), .95, { open: flapA(t, 8), look: 1 }); bird(c3, 1340, lerp(840, 700, r) + Math.sin(t * 2) * 14, .7, { open: flapA(t + .3, 9), look: -1 }); } }); };
  shot(tm('h2') - .1, [[1.15, 960, 620], [1.35, 960, 520]], two); ev(tm('h2'), 'wings', { d: te('h2') - tm('h2') + .3 });
  const b = t => seg(t, tm('h3') + .1, te('h3') + .5);
  shot(tm('h3') - .1, [[1.3, 960, 560], [1.48, 960, 560]], (c, t, camX) => sky(c, t, 'burn', camX, { sc: t * 60, sun: [960, 300, 300], heat: 1, figs: c3 => { bird(c3, 960, 750 + Math.sin(t * 2) * 8, .6, { open: -.95, look: -1, neck: .6 }); bird(c3, 960, 400, 1.22, { open: .02 + .03 * Math.sin(t * 9), grow: 1 - .35 * b(t), look: 1 }); },
    em3: e => { glowWings(e, `rgba(255,110,40,${.25 + .45 * b(t)})`, 960, 400, 1.22, { open: .02, grow: 1 - .35 * b(t), look: 1 }); embers(e, t, 960, 420, 40, .5 + .5 * b(t), 820); } })); ev(tm('h3') + .1, 'fire'); }
// --- the shore: the search has failed ---
const tA = S[1];
{ const walkEnd = te('a2') + .2, wdx = t => lerp(760, 0, eo(seg(t, tA - .2, walkEnd))), walking = t => t < walkEnd - .15;
  const sad = t => seg(t, tm('a3') + 1.2, tm('a3') + 2.2), kn = (t, i) => eio(seg(t, tm('a5') + 2.5 + i * .28, tm('a5') + 3.5 + i * .28)) * .85;
  const folk = (c3, t) => vanaras(c3, t, i => ({ dx: wdx(t), walk: walking(t) ? (t * 6 + i * 1.7) : null, head: .32 * sad(t) * (i ? 1 : 1 - .9 * Math.max(env(t, tm('a5') - .2, tm('a5') + 2.2, .3, .4), env(t, tm('a10') - .2, te('a10') + .3, .3, .4))), kneel: kn(t, i), raise: i === 0 ? Math.max(talk(t, 'a5', .7) * (1 - seg(t, tm('a5') + 2.2, tm('a5') + 2.6)), talk(t, 'a10', 1.0)) : 0 }));
  const beach = (key = 'day') => (c, t, camX) => shore(c, t, key, camX, { figs: c3 => folk(c3, t), ledge: c2 => onLedge(c2, { open: -.5, neck: 0 }) });
  shot(tA, t => [1.4, 1260, 600], beach()); ev(tA + .1, 'steps', { d: walkEnd - tA - .4 });
  shot(tm('a2') + 1.75, t => [2.0, clamp(1190 + wdx(t), 700, 1440), 660], beach());
  shot(tm('a3') - .1, [[2.3, 1040, 650], [2.7, 1040, 660]], beach());
  shot(tm('a4') - .1, [[1.4, 1300, 540], [1.7, 1420, 520]], beach());
  shot(tm('a4') + 2.6, [[2.0, 1260, 660], [2.2, 1300, 680]], beach());
  shot(tm('a4b') - .1, [[2.6, 1330, 640], [2.8, 1330, 650]], beach());
  shot(tm('a5') - .1, [[2.3, 1050, 650], [2.5, 1050, 660]], beach());
  shot(tm('a5') + 2.5, [[1.5, 1300, 660], [1.7, 1320, 690]], beach());
  // the ledge: something moves
  const up = t => eo(seg(t, tm('a6') + 1.7, tm('a6') + 2.6)), lean = t => .14 * seg(t, tm('a8'), tm('a8') + 1.2) * (1 - seg(t, tm('a11'), tm('a11') + .3)) + .2 * env(t, tm('a12') - .2, te('a12') + .6, .5, .5);
  const bO = t => ({ open: stub(t) + .5 * pulse(t, tm('a7b') + .3, tm('a7b') + 1.5), neck: .05 + .95 * up(t) - .15 * lean(t), head: .12 * Math.sin(t * 1.7) * (t < tm('a11') ? 1 : 0) + .3 * lean(t) + talk(t, 'a12', .3), rot: lean(t), look: 1 });
  const cliff = (c, t, camX) => shore(c, t, 'day', camX, { figs: c3 => folk(c3, t), ledge: c2 => onLedge(c2, bO(t)), em2: e => { if (up(t) > .6) eye(e, ...headAt(LX, LEDGE_Y, BS, bO(t)), 1, up(t)); } });
  shot(tm('a6') - .1, [[1.5, 440, 430], [2.0, 330, 360]], cliff); ev(tm('a6') + 1.7, 'rumble');
  shot(tm('a7') - .1, [[2.8, 330, 250], [2.6, 325, 262]], cliff);
  shot(tm('a7') + 1.05, [[1.25, 700, 540], [1.4, 640, 520]], cliff);
  shot(tm('a7b') - .1, [[2.0, 300, 340], [2.3, 300, 350]], cliff);
  shot(tm('a8') - .1, [[1.3, 640, 520], [1.5, 560, 480]], cliff);
  shot(tm('a9') - .1, [[1.9, 1120, 670], [2.1, 1080, 660]], cliff);
  shot(tm('a10') - .1, [[2.4, 1050, 660], [2.6, 1050, 650]], cliff);
  shot(tm('a11') - .1, [[3.0, 335, 236], [3.3, 335, 232]], cliff);
  shot(tm('a12') - .1, [[1.8, 350, 330], [2.0, 370, 345]], cliff);
  // on the beach: the news of Jatayu
  const tell = t => env(t, tm('a13') + 3.0, te('a13') + .2, .3, .3), bow = t => eio(seg(t, te('a13') - .8, tm('a14') + .8)) * (1 - seg(t, tm('a15') + .3, tm('a15') + 1.5));
  const carry = t => Math.max(0, 1 - seg(t, tm('a13') - .1, tm('a13') + 1.6)), toSea = t => eio(seg(t, tm('a15') + .2, te('a15')));
  const b2 = t => ({ open: stub(t), neck: 1 - .22 * bow(t), head: .38 * bow(t), look: 1, up: Math.abs(Math.sin(t * 5)) * 10 * carry(t), x: BX + toSea(t) * 150 });
  const news = (c, t, camX) => shore(c, t, 'day', camX, { figs: c3 => { onBeach(c3, b2(t)); vanaras(c3, t, i => ({ dx: -60 * carry(t) * (i < 2 ? 1 : 0) + (i < 2 ? toSea(t) * 40 : 0), up: i === 1 ? carry(t) * .9 : 0, raise: i === 0 ? Math.max(.8 * tell(t) * (.7 + .3 * Math.sin(t * 6)), carry(t)) : 0, head: i ? .2 * bow(t) : 0, walk: carry(t) > .1 && i < 2 ? t * 6 + i : null })); },
    em3: e => { const k = bow(t); if (k > .5) { const [hx, hy] = headAt(b2(t).x, BEACH_Y, BB, b2(t)); for (let d = 0; d < 2; d++) { const ph = (t * .55 + d / 2) % 1; e.fillStyle = `rgba(230,244,255,${.9 * (1 - ph) * k})`; e.beginPath(); e.ellipse(hx + 86, hy + 50 + ph * 260, 5, 9, 0, 0, TAU); e.fill(); } } if (toSea(t) > 0) glowAt(e, 900, GY - 20, 260, 'rgba(255,250,230,A)', .1 * toSea(t)); } });
  shot(tm('a13') - .1, [[1.3, 960, 600], [1.5, 900, 620]], news); ev(tm('a13'), 'steps', { d: 1.6 });
  shot(tm('a13') + 2.95, [[2.0, 1090, 660], [2.2, 1070, 660]], news);
  shot(tm('a14') - .25, [[1.9, 680, 480], [2.2, 690, 490]], news);
  shot(tm('a15') - .1, [[1.5, 860, 600], [1.7, 900, 640]], news); ev(tm('a15') + .4, 'steps', { d: 2.4 }); ev(te('a15') - .6, 'shimmer'); }
// --- long ago: the two brothers and the sun ---
const tB = S[2];
{ shot(tB, [[2.3, 640, 460], [2.0, 640, 400]], (c, t, camX) => shore(c, t, 'day', camX, { figs: c3 => { onBeach(c3, { open: stub(t), neck: 1, head: -.35 * seg(t, tB + .2, tB + 1.2) + talk(t, 'b1', .2), look: 1 }); vanaras(c3, t, () => ({ kneel: .85, head: -.15 })); } }));
  // soaring, then the race upward
  const soar = (c, t, camX) => sky(c, t, 'noon', camX, { sc: t * 40, sun: [1380, 250, 150], figs: c3 => { const a = t * .9; bird(c3, 600 + Math.cos(a) * 90, 540 + Math.sin(a) * 60, 1.0, { open: .1 + .08 * Math.sin(t * 3), rot: .5 + .2 * Math.sin(a), look: 1 }); bird(c3, 1380 + Math.cos(a + 2) * 90, 640 + Math.sin(a + 2) * 60, .72, { open: .1 + .08 * Math.sin(t * 3 + 1), rot: .45 + .2 * Math.sin(a + 2), look: 1 }); } });
  shot(tm('b1') + 1.7, [[1.2, 960, 560], [1.35, 980, 560]], soar, .6); ev(tm('b1') + 1.8, 'whoosh');
  const lead = t => Math.sin((t - tm('b2')) * 1.5) * 70, rise = t => (t - tm('b2')) * 420, sunR = t => lerp(150, 290, seg(t, tm('b2'), tm('b4') + 1));
  const race = (key, o = {}) => (c, t, camX) => { const hot = seg(t, tm('b4') - .2, tm('b4') + 1.6), fall = eio(seg(t, tm('b5') + .9, te('b5') + 1.2)), jy = 600 - lead(t) * (1 - hot) + fall * 330;
    sky(c, t, key, camX, { sc: rise(t) * (1 - .8 * seg(t, tm('b5'), tm('b5') + 1)), sun: [960, 200, sunR(t)], heat: hot, earth: o.earth ? seg(t, tm('b3') + 1.4, te('b3') + .4) : null,
      figs: c3 => { bird(c3, 620, 590 + lead(t) * (1 - hot), 1.0, { open: flapA(t, 9 - 2 * hot), look: 1 }); bird(c3, 1340, jy, .72, { open: lerp(flapA(t + .4, 10 - 3 * hot, .42 - .2 * hot), -.95, fall), rot: fall * .5, neck: 1 - .4 * fall, look: -1 }); },
      em3: e => { if (hot > 0) embers(e, t, 960, 560, 26, .5 * hot, 1500, 8); } }); };
  shot(tm('b2') - .1, [[1.15, 960, 620], [1.3, 960, 560]], race('noon')); ev(tm('b2'), 'wings', { d: te('b3b') - tm('b2') });
  shot(tm('b2') + 2.2, [[1.9, 640, 560], [2.1, 640, 540]], race('noon'));
  shot(tm('b3') - .1, [[2.0, 1330, 580], [2.2, 1330, 560]], race('noon'));
  shot(tm('b3') + 1.45, [[1.1, 960, 600], [1.2, 960, 640]], race('noon', { earth: 1 }));
  shot(tm('b3b') - .1, [[1.45, 960, 560], [1.6, 960, 520]], race('noon'));
  shot(tm('b4') - .2, [[1.3, 960, 470], [1.5, 960, 430]], race('burn'), .7); ev(tm('b4') + .2, 'fire');
  shot(tm('b5') - .1, [[1.9, 1320, 640], [2.2, 1330, 760]], race('burn'));
  // the roof of wings, and the burning
  const cover = t => eio(seg(t, tm('b6') - .1, tm('b6') + 1.3)), burn = t => seg(t, tm('b7') + .1, te('b7') + .7), SY = 400, gr = t => lerp(1, .08, eio(burn(t)));
  const roof = (c, t, camX) => sky(c, t, 'burn', camX, { sc: t * 50, sun: [960, 300, 310], heat: 1,
    figs: c3 => { bird(c3, 960, 750 + Math.sin(t * 2) * 8, .6, { open: -.95, rot: .12 * Math.sin(t * 1.4), neck: .6, look: -1 }); bird(c3, lerp(620, 960, cover(t)), lerp(250, SY, cover(t)), 1.25, { open: lerp(.4, .03, cover(t)) + .03 * Math.sin(t * 9), grow: gr(t), look: 1, neck: 1 - .3 * burn(t) }); },
    em3: e => { const g = gr(t); if (g > .12) { glowWings(e, `rgba(255,${110 - 40 * burn(t) | 0},40,${.22 * cover(t) + .6 * burn(t)})`, lerp(620, 960, cover(t)), lerp(250, SY, cover(t)), 1.25, { open: .03, grow: g, look: 1, neck: 1 - .3 * burn(t) }); } embers(e, t, 960, SY + 20, 30 + 50 * burn(t), .4 * cover(t) + .6 * burn(t), 900); } });
  shot(tm('b6') - .1, [[1.25, 960, 560], [1.42, 960, 560]], roof); ev(tm('b6'), 'whoosh');
  shot(tm('b6') + 2.3, [[2.1, 960, 690], [1.9, 960, 650]], roof);
  shot(tm('b7') - .1, [[1.6, 960, 470], [1.9, 960, 450]], roof); ev(tm('b7') + .1, 'fire'); ev(tm('b7') + .2, 'rumble');
  const dropT = tm('b8') - .1;
  shot(dropT, [[1.4, 960, 500], [1.7, 960, 600]], (c, t, camX) => { const k = seg(t, dropT, te('b8') + .7), y = lerp(330, 720, k), r = (t - dropT) * 3.2; sky(c, t, 'burn', camX, { sc: -(t - dropT) * 1500, sun: [960, 120, 220],
    figs: c3 => bird(c3, 960 + Math.sin(t * 2) * 30, y, 1.05, { grow: .08, open: -.4, rot: r, neck: .5, look: 1 }), em3: e => embers(e, t, 960, y - 200, 34, .8, 200, 11) }); }); ev(dropT + .1, 'fall', { d: te('b8') - dropT + .6 }); ev(te('b8') + .75, 'thud');
  const lie = t => ({ grow: .08, open: -.2 + .1 * Math.sin(t * 1.2), rot: 1.25, neck: .7 + .2 * Math.sin(t * .9), look: -1, legs: false });
  shot(te('b8') + .75, [[1.9, 330, 420], [1.6, 400, 420]], (c, t, camX) => shore(c, t, 'dusk', camX, { ledge: c2 => { bird(c2, LX - 10, LEDGE - 62, BS, lie(t)); const k = seg(t, tm('b9') - .2, te('b9') + 1), fx = 620 + Math.sin(t * 2) * 40, fy = lerp(140, 470, k); c2.save(); c2.translate(fx, fy); c2.rotate(Math.sin(t * 2) * .6); c2.beginPath(); c2.ellipse(0, 0, 9, 34, 0, 0, TAU); c2.fill(); c2.restore(); } })); }
// --- the sage, and the long wait ---
const tC = S[3];
{ const crawl = t => lerp(500, 760, eo(seg(t, tC, te('c1') + .3))), ghost = t => env(t, tm('c3') + 1.4, te('c3') + .8, .5, .5);
  const SG = 1180, FX = 990;
  const hut = (c, t, camX) => shore(c, t, 'dusk', camX, { sun: [420, 500, 60],
    figs: c3 => { const bx = crawl(t), moving = t < te('c1'); bird(c3, bx, BEACH_Y + 60 + (moving ? Math.abs(Math.sin(t * 4)) * 8 : 0), BB, { legs: true, grow: .08, open: stub(t), rot: .34 - .2 * ghost(t), neck: .8, head: -.2 - .2 * ghost(t), look: 1 });
      person(c3, SG, GY, 1.05, { dir: -1, robe: true, jata: true, beard: true, kneel: .85, raise: Math.max(talk(t, 'c2', .8), talk(t, 'c3', .7)), raise2: talk(t, 'c3', .4) });
      c3.lineWidth = 14; c3.lineCap = 'round'; c3.beginPath(); c3.moveTo(FX - 50, GY - 6); c3.lineTo(FX + 46, GY - 14); c3.stroke(); c3.beginPath(); c3.moveTo(FX - 40, GY - 16); c3.lineTo(FX + 54, GY - 4); c3.stroke(); },
    em3: e => { const fl = .8 + .2 * Math.sin(t * 13) * Math.sin(t * 5.3); glowAt(e, FX, GY - 50, 420, 'rgba(255,140,60,A)', .28 * fl); for (let i = 0; i < 5; i++) { const fx = FX + (i - 2) * 22, h = (50 + 34 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 4.1 + i)) * (1 - Math.abs(i - 2) * .14); e.fillStyle = 'rgba(255,170,60,.85)'; e.beginPath(); e.moveTo(fx - 16, GY - 8); e.quadraticCurveTo(fx - 12, GY - h * .5, fx + Math.sin(t * 7 + i) * 6, GY - 8 - h); e.quadraticCurveTo(fx + 12, GY - h * .5, fx + 16, GY - 8); e.closePath(); e.fill(); }
      const g = ghost(t); if (g > 0) { glowWings(e, `rgba(255,214,120,${.11 * g})`, crawl(t), BEACH_Y + 60, BB, { grow: .2 + .8 * g, open: -.3 + .5 * g, rot: .34 - .2 * g, neck: .8, head: -.2 - .2 * g, look: 1 }); } } });
  shot(tC, [[1.4, 880, 640], [1.6, 940, 650]], hut, .5); ev(tC + .2, 'fire');
  shot(tm('c2') - .1, [[2.3, 1170, 650], [2.5, 1170, 640]], hut);
  shot(tm('c2') + 2.0, [[1.6, 960, 620], [1.75, 960, 620]], hut);
  shot(tm('c3') - .1, [[2.3, 1170, 650], [2.5, 1170, 640]], hut);
  shot(tm('c3') + 1.35, [[1.7, 760, 540], [1.9, 760, 520]], hut); ev(tm('c3') + 1.5, 'shimmer');
  const wait = (key, sun) => (c, t, camX) => shore(c, t, key, camX, { sun, ledge: c2 => onLedge(c2, { open: stub(t * .6), neck: .7 + .2 * Math.sin(t * .8), head: .1 * Math.sin(t * 1.1), look: 1 }) });
  const u = (te('c5') + .3 - tm('c5')) / 3, c5 = tm('c5') - .1;
  shot(tm('c4') - .1, [[1.9, 320, 340], [1.7, 350, 360]], wait('day', [1100, 260, 62]));
  shot(c5, [[1.7, 350, 360], [1.6, 380, 380]], wait('dusk', [900, 520, 60]), .7);
  shot(c5 + u, [[1.6, 380, 380], [1.5, 420, 400]], wait('night', [1150, 250, 52]), .7);
  shot(c5 + 2 * u, [[1.5, 420, 400], [1.4, 460, 420]], wait('day', [1200, 300, 62]), .7);
  shot(tm('c6') - .1, [[1.25, 700, 480], [1.0, 960, 540]], wait('dusk', [1300, 540, 64]), .8); }
// --- the turn: he sees her, and the wings come back ---
const tD = S[4];
{ const lift = t => eo(seg(t, tm('d2') + .2, tm('d2') + 1.6)), grow = t => .08 + .42 * eio(seg(t, tm('d8') - .1, te('d8') + .3)) + .5 * eio(seg(t, tm('d9') - .1, te('d9') + .4));
  const opn = t => t < tm('d8') ? stub(t) + .35 * pulse(t, tm('d7') + 1.4, te('d7') + .5) * Math.abs(Math.sin(t * 9)) : lerp(-.75, .28, eio(seg(t, tm('d9') - .1, te('d9') + .5))) + (t > te('d9') + .5 ? Math.sin((t - te('d9') - .5) * 7) * .38 * seg(t, te('d9') + .5, te('d9') + 1) : 0);
  const fly = t => eio(seg(t, tm('d10') + .3, tm('d10') + 3.4)), red = t => seg(t, tm('d7') + 1.6, tm('d8') + .4) * (1 - .7 * seg(t, tm('d10b'), te('d10b')));
  const bO = t => ({ x: BX + fly(t) * 520, up: fly(t) * 560, grow: grow(t), open: opn(t), neck: .5 + .5 * lift(t), head: -.12 * lift(t) + Math.max(talk(t, 'd4', .3), talk(t, 'd5', .22)), look: 1, legs: fly(t) < .3 });
  const jump = (t, i) => Math.max(pulse(t, tm('d6') + .5 + i * .07, tm('d6') + 1.1 + i * .07) * 70, t > tm('d9') ? Math.abs(Math.sin(t * 6 + i)) * 46 * seg(t, tm('d9'), tm('d9') + .5) * (1 - seg(t, te('d10') + .2, te('d10') + .8)) : 0);
  const sit = (t, i) => .85 * (1 - eo(seg(t, tm('d6') + .3 + i * .07, tm('d6') + .6 + i * .07)));
  const point = t => seg(t, tm('d11') - .2, tm('d11') + .8);
  const turn = (o = {}) => (c, t, camX) => { const b = bO(t), by = BEACH_Y - b.up; shore(c, t, 'gold', camX, { lanka: o.lanka ? o.lanka(t) : .25,
    figs: c3 => { onBeach(c3, b); vanaras(c3, t, i => ({ kneel: sit(t, i), jump: jump(t, i), up: t > tm('d6') + .4 ? Math.max(pulse(t, tm('d6') + .4, tm('d6') + 1.4), seg(t, tm('d9'), tm('d9') + .4) * (1 - seg(t, te('d10') + .3, te('d10') + .9))) : 0, head: -.15, dir: point(t) > .1 ? 1 : -1, raise: i === 2 ? point(t) * .75 : 0, dx: i > 2 ? point(t) * 90 : 0 })); },
    em3: e => { const r = red(t); if (r > 0) { glowWings(e, `rgba(255,70,40,${.62 * r})`, b.x, by, BB, b); glowAt(e, b.x, by - 40, 520, 'rgba(255,120,70,A)', .1 * r); if (b.grow < .2) embers(e, -t, b.x, by - 60, 12, .9 * r, 150, 21); } if (fly(t) < .4) eye(e, ...headAt(b.x, by, BB, b), 1); } }); };
  shot(tD, [[1.25, 1000, 600], [1.4, 940, 610]], turn(), .8);
  shot(tm('d2') - .1, [[2.2, 640, 450], [2.4, 660, 430]], turn());
  shot(tm('d3') - .1, [[3.3, 672, 410], [3.7, 676, 404]], turn());
  shot(tm('d3') + 1.45, [[1.4, 1300, 560], [3.0, 1553, 524]], turn({ lanka: t => seg(t, tm('d3') + 1.5, tm('d3') + 2.6) })); ev(tm('d3') + 1.6, 'shimmer');
  shot(tm('d4') - .1, [[2.0, 650, 450], [2.3, 660, 440]], turn({ lanka: () => 1 }));
  shot(tm('d5') - .1, [[1.5, 840, 580], [1.65, 880, 580]], turn({ lanka: () => 1 }));
  shot(tm('d5') + 2.45, [[2.5, 1553, 540], [3.1, 1553, 524]], turn({ lanka: () => 1 })); ev(tm('d5') + 2.6, 'shimmer');
  shot(tm('d6') - .1, [[1.7, 1320, 660], [1.5, 1320, 620]], turn({ lanka: () => 1 })); ev(tm('d6') + .5, 'cheer');
  shot(tm('d7') - .1, [[2.5, 620, 560], [2.9, 620, 575]], turn());
  shot(tm('d8') - .1, [[1.9, 620, 560], [1.7, 620, 540]], turn()); ev(tm('d8'), 'shimmer');
  shot(tm('d9') - .1, [[1.3, 760, 540], [1.15, 800, 530]], turn()); ev(tm('d9'), 'rise'); ev(tm('d9') + .6, 'cheer');
  shot(tm('d10') - .1, t => [1.15, 840, 500], turn()); ev(tm('d10') + .3, 'wings', { d: 3.2 });
  shot(tm('d10') + 2.75, [[1.7, 1330, 640], [1.5, 1330, 610]], turn()); ev(tm('d10') + 2.8, 'cheer');
  // he flies
  const free = (c, t, camX) => { const a = (t - tm('d10b')) * .7; sky(c, t, 'noon', camX, { sc: t * 60, sun: [1420, 260, 160], figs: c3 => bird(c3, 900 + Math.sin(a) * 90, 560 - Math.cos(a) * 40, 1.25, { open: flapA(t, 5, .3, .1), rot: .25 + .12 * Math.sin(a), look: 1 }),
    em3: e => { glowWings(e, 'rgba(255,70,40,.34)', 900 + Math.sin(a) * 90, 560 - Math.cos(a) * 40, 1.25, { open: flapA(t, 5, .3, .1), rot: .25 + .12 * Math.sin(a), look: 1 }); } }); };
  shot(tm('d10b') - .1, [[1.3, 960, 540], [1.5, 940, 540]], free, .5); ev(tm('d10b'), 'wings', { d: 3 });
  const circ = (c3, t, cx = 1150, cy = 230) => bird(c3, cx + Math.cos(t * .8) * 190, cy + Math.sin(t * .8) * 50, .42, { open: .12 + .1 * Math.sin(t * 4), rot: Math.sin(t * .8) * .4 + .3, look: 1 });
  const way = (c, t, camX) => shore(c, t, 'gold', camX, { lanka: 1, figs: c3 => { circ(c3, t); vanaras(c3, t, i => ({ dir: 1, head: -.12, raise: i === 2 ? point(t) * .75 : 0, dx: i > 2 ? 90 : 0 })); } });
  shot(tm('d11') - .15, [[1.5, 1380, 600], [1.7, 1440, 580]], way, .5);
  shot(tm('d11') + 1.75, [[2.3, 1470, 640], [2.6, 1500, 600]], way); ev(tm('d11') + 1.9, 'shimmer');
  // --- the moral ---
  shot(S[5], [[1.4, 960, 540], [1.6, 940, 540]], free, .8);
  shot(tm('m2') - .1, [[1.9, 330, 440], [1.15, 800, 520]], (c, t, camX) => shore(c, t, 'gold', camX, { lanka: 1, figs: c3 => { circ(c3, t, 900, 250); vanaras(c3, t, i => ({ dir: 1, raise: .5 + .2 * Math.sin(t * 4 + i), head: -.25, dx: i > 2 ? 90 : 0 })); } }), .8); }
const T = { pull: tm('m3') - 2.3, moral: tm('m3') - .1, q: tm('m5') - .1 }; ev(T.pull, 'pull'); ev(S[1] + .4, 'strip'); ev(T.moral, 'strip'); ev(T.q, 'strip'); ev(T.q + .2, 'end');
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
  strip(ctx, 84, 100, 'The Vulture With No Wings', 46, tk(0), {}); strip(ctx, 84, 172, 'from the Ramayana of Valmiki', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(84, 212, 34, 34); ctx.restore(); }
  strip(ctx, W / 2, 846, 'What you give for love is never lost. It comes back as wings.', 54, seg(t, T.moral, T.moral + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 964, 'Who would you shield from the sun?', 66, seg(t, T.q, T.q + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = seg(t, DUR - .55, DUR - .05); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
