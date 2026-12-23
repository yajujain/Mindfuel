// "Why Did Rama Give a Squirrel 3 Stripes?": the squirrel and the bridge to Lanka (Telugu Ranganatha Ramayanamu, 13th century, and later tellings; not in Valmiki) as a paper-cut lightbox film. 1920x1080, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json), not by number.
// One stack, seen from the side: far hills and Lanka, the sea, a sandbank with a palm and a heap of rocks, the beach (the bridge of boulders is drawn live on it), a near frame.
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person, warrior, squirrel, HAND_UP } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 886, RED = '#c8382c';
const poly = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), b) : x.moveTo(X(a), b)); x.closePath(); x.fill(); };
const boulder = (c, x, y, r, seed = 1) => { const R = mulberry(seed); c.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * TAU, rr = r * (.88 + R() * .2), px = x + Math.cos(a) * rr * 1.06, py = y + Math.sin(a) * rr * .92; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill(); };
// ---------- the shore and the sea ----------
const LANKA = [1553, 508];
const BR = makeStack([
  x => { poly(x, [[-260, 606], [-260, 470], [-60, 410], [120, 470], [330, 520], [560, 560], [760, 606]]);
    x.beginPath(); x.moveTo(X(1300), 606); x.quadraticCurveTo(X(1560), 536, X(1820), 606); x.closePath(); x.fill();
    for (const [a, w, top] of [[1470, 22, 548], [1502, 20, 532], [1540, 28, 508], [1586, 20, 530], [1620, 24, 546]]) { x.fillRect(X(a), top, w, 80); x.beginPath(); x.moveTo(X(a) - 4, top + 2); x.lineTo(X(a) + w / 2, top - 26); x.lineTo(X(a) + w + 4, top + 2); x.closePath(); x.fill(); } },
  x => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, 600); for (let px = 0; px <= LW; px += 40) x.lineTo(px, 600 + Math.sin(px * .05) * 2.5); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { const R = mulberry(27); poly(x, [[-260, H], [-260, 856], [100, 846], [500, 840], [860, 850], [900, 900], [900, H]]);          // a sandbank, a heap of quarried rocks, and the palm
    boulder(x, X(742), 826, 66, 3); boulder(x, X(842), 836, 56, 4); boulder(x, X(790), 770, 50, 5);
    x.lineCap = 'round'; x.lineWidth = 36; x.beginPath(); x.moveTo(X(300), 880); x.quadraticCurveTo(X(306), 560, X(374), 290); x.stroke();
    for (let k = 0; k < 8; k++) { const a = -3.0 + k * .41, l = 250 + R() * 80, ex = X(374) + Math.cos(a) * l, ey = 290 + Math.sin(a) * l * .8 + 80; x.beginPath(); x.moveTo(X(374), 290); x.quadraticCurveTo(X(374) + Math.cos(a) * l * .6, 290 + Math.sin(a) * l * .5 - 40, ex, ey); x.quadraticCurveTo(X(374) + Math.cos(a) * l * .5, 290 + Math.sin(a) * l * .5 + 26, X(374), 290); x.closePath(); x.fill(); }
    for (const [a, b] of [[356, 318], [392, 322], [374, 340]]) { x.beginPath(); x.arc(X(a), b, 17, 0, TAU); x.fill(); } },
  x => { poly(x, [[-260, H], [-260, 962], [120, 952], [250, GY], [880, GY], [906, GY + 46], [906, H]]); },
  x => { const R = mulberry(27); poly(x, [[-260, H], [-260, 968], [-150, 950], [-40, 990], [60, 1040], [130, H]]); poly(x, [[1800, H], [1890, 1010], [2010, 960], [2180, 930], [2180, H]]);
    x.lineCap = 'round'; x.lineWidth = 30; x.beginPath(); x.moveTo(X(2120), H); x.quadraticCurveTo(X(2080), 520, X(1980), 60); x.stroke();
    for (let k = 0; k < 7; k++) { const a = -2.9 + k * .42, l = 300 + R() * 90, ex = X(1980) + Math.cos(a) * l, ey = 60 + Math.sin(a) * l * .8 + 90; x.beginPath(); x.moveTo(X(1980), 60); x.quadraticCurveTo(X(1980) + Math.cos(a) * l * .6, 60 + Math.sin(a) * l * .5 - 40, ex, ey); x.quadraticCurveTo(X(1980) + Math.cos(a) * l * .5, 60 + Math.sin(a) * l * .5 + 26, X(1980), 60); x.closePath(); x.fill(); }
    x.lineWidth = 8; for (let k = 0; k < 40; k++) { const px = R() < .5 ? -260 + R() * 360 : 1800 + R() * 380, h = 30 + R() * 60; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 30), H - h * .6, X(px + (R() - .5) * 70), H - h); x.stroke(); } },
]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  day: { sky: ['#86bfe6', '#fdeec8'], layers: ['#93b3ca', '#6fa3c6', '#9a7858', '#4a3222', '#190f09'], fig: { 3: '#22140d', 2: '#3a261a' }, light: 'rgba(255,248,225,1)', rim: 'rgba(255,250,232,.95)', glow: .85, blur: BL, sun: [1250, 300, 62], sq: '#a8562a' },
  gold: { sky: ['#f0b25a', '#fff0c4'], layers: ['#cf9658', '#6fa9ad', '#a8683a', '#5a2e18', '#1e0e07'], fig: { 3: '#35170c', 2: '#52290f' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: BL, sun: [1180, 300, 74], sq: '#b05a26' },
};
for (const k in LAD) ladderOf(BR, k, LAD[k]);
// ---------- helpers ----------
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b)), pulse = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI);
const talk = (t, id, amp = .6) => env(t, tm(id) - .1, te(id) + .2) * (amp * .7 + amp * .3 * Math.sin(t * 7));
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
const inner = (e, x, y, r, a) => { glowAt(e, x, y, r, 'rgba(255,214,120,A)', a); glowAt(e, x, y, r * .35, 'rgba(255,244,200,A)', a); };
const GL = (() => { const R = mulberry(9); return Array.from({ length: 90 }, () => [R() * 2100 - 90, 618 + R() * 420, 20 + R() * 46, R() * 6.28]); })();
// the world: o = { figs(c3), mid(c2), em3(e), em2(e), lanka 0..1 (a light in the city across the sea), sun [x, y, r] }
let SQCOL = null;          // the squirrel is cut from a russet paper so she reads against the dark figures (set on the colour pass, not on the rim pass)
function world(c, t, key, camX, o = {}) {
  const L = LAD[key], [sx, sy, sr] = o.sun || L.sun; let pass = 0;
  drawStack(c, BR, { key, L, camX, light: [sx, sy + 40, 1150],
    emitBack: e => { glowAt(e, sx - camX * .06, sy, sr * 4, 'rgba(255,244,210,A)', .5); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx - camX * .06, sy, sr, 0, TAU); e.fill(); },
    dyn: { 2: o.mid, 3: o.figs && (c3 => { SQCOL = pass++ ? L.sq : null; o.figs(c3); }) },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); if (o.lanka) { glowAt(e, LANKA[0], LANKA[1] + 16, 110, 'rgba(255,214,120,A)', .2 * o.lanka); e.fillStyle = `rgba(255,236,170,${o.lanka})`; e.beginPath(); e.arc(LANKA[0], LANKA[1] + 16, 5, 0, TAU); e.fill(); } },
      1: e => { e.lineCap = 'round'; e.lineWidth = 3; for (const [gx, gy, gl, ph] of GL) { const a = .5 + .5 * Math.sin(t * 1.6 + ph); e.strokeStyle = `rgba(255,250,232,${.34 * a})`; e.beginPath(); e.moveTo(gx + Math.sin(t * .5 + ph) * 12, gy); e.lineTo(gx + gl + Math.sin(t * .5 + ph) * 12, gy); e.stroke(); } },
      2: o.em2, 3: o.em3 } });
}
// ---------- the bridge ----------
const BX0 = 900, BS = 92, bxk = k => BX0 + BS * k, gapx = k => BX0 + BS * k + 46;
function bridge(c, n) { const m = Math.floor(n); if (m <= 0) return; c.fillRect(BX0 - 44, GY + 40, BS * (m - 1) + 88, H); for (let k = 0; k < m; k++) boulder(c, bxk(k), GY + 54, 60, 20 + k); }
// sand glowing in the gaps between the boulders: lv(k) = how full gap k is
function sand(e, n, lv) { for (let k = 0; k < Math.floor(n) - 1; k++) { const a = clamp(lv(k)); if (a <= 0) continue; const x = gapx(k); e.fillStyle = `rgba(255,206,120,${.5 + .45 * a})`; e.beginPath(); e.moveTo(x - 6 - 22 * a, GY + 34 - 36 * a); e.lineTo(x + 6 + 22 * a, GY + 34 - 36 * a); e.lineTo(x + 5, GY + 38); e.lineTo(x - 5, GY + 38); e.closePath(); e.fill(); glowAt(e, x, GY + 12, 60, 'rgba(255,214,120,A)', .25 * a); } }
// the far end of the bridge, running away to Lanka (drawn on the sandbank sheet): p = how much of the way it has reached
function farBridge(c, p) { for (let u = 0; u <= p; u += .022) { const s = Math.pow(1 - u, 2.2), R = mulberry(Math.round(u * 1000) + 5); c.beginPath(); c.ellipse(1566 + 334 * s, 606 + 276 * s, (4 + 76 * s) * (.9 + R() * .25), (3 + 40 * s) * (.9 + R() * .25), 0, 0, TAU); c.fill(); } }
const rings = (e, x, y, q, r = 50, a = .8) => { if (q <= 0 || q >= 1) return; e.strokeStyle = `rgba(240,250,255,${a * (1 - q)})`; e.lineWidth = 4; for (const k of [1, 1.7]) { e.beginPath(); e.ellipse(x, y, 10 + q * r * k, 3 + q * r * .28 * k, 0, 0, TAU); e.stroke(); } };
const spray = (e, x, y, q, n = 9, r = 90) => { if (q <= 0 || q >= 1) return; const R = mulberry(Math.round(x)); e.fillStyle = `rgba(245,252,255,${.9 * (1 - q)})`; for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (R() - .5) * 1.7, v = r * (.5 + R()); e.beginPath(); e.arc(x + Math.cos(a) * v * q, y + Math.sin(a) * v * q + q * q * r * .9, 4 + R() * 3, 0, TAU); e.fill(); } };
// ---------- the cast ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const RX = 600, RS = 1.12, RH = [RX + 136 * RS, GY - 207 * RS];          // Rama, and his open hand when it is held out (raise .6)
const rama = (c, t, o = {}) => { person(c, RX, GY, RS, { dir: 1, jata: true, bow: true, ...o }); if ((o.raise || 0) > .55) { c.beginPath(); c.ellipse(RH[0] + 6, RH[1] - 2, 30, 10, .1, 0, TAU); c.fill(); } };
const VS = .92, rockAbove = (x, dir = 1) => [x + dir * 6, GY - HAND_UP * VS - 52];
const van = (c, t, x, o = {}) => warrior(c, x, GY - (o.jump || 0), VS, { kind: 'plain', tail: t * 2 + x * .01, dir: 1, ...o });
const armTo = (c, x0, y0, x1, y1, w) => { c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo((x0 + x1) / 2 - 14, (y0 + y1) / 2 - 44); c.lineTo(x1, y1); c.stroke(); };
const gyAt = x => x < 250 ? GY + (250 - x) * .51 : GY;
// the squirrel's path: a list of segments { a, b, f(u, t) -> { x, y, dir, up, run, rot, shake, dip, roll } }; the last one that has started holds
const SQ = [], sq = (a, b, f) => SQ.push({ a, b, f });
const sqAt = t => { let s = SQ[0]; for (const q of SQ) if (t >= q.a) s = q; return s.f(seg(t, s.a, s.b), t); };
const DIPS = [], ROLLS = [], SHAKES = [];
const mRun = (a, b, x0, x1) => { sq(a, b, u => ({ x: lerp(x0, x1, u), y: gyAt(lerp(x0, x1, u)), dir: x1 > x0 ? 1 : -1, run: u < 1 ? u * Math.abs(x1 - x0) / 62 * Math.PI : null })); ev(a, 'steps', { d: b - a, gap: .11, g: .16 }); };
const mSit = (a, b, x, dir, up = 0) => sq(a, b, (u, t) => ({ x, y: gyAt(x), dir, up }));
const mDip = (a, b, x = 215) => { sq(a, b, u => ({ x, y: gyAt(x) + 16 * Math.sin(u * Math.PI), dir: -1 })); DIPS.push([a, b, x]); ev(a + (b - a) * .3, 'splash', { g: .3 }); };
const mRoll = (a, b, x0 = 215, x1 = 330) => { sq(a, b, u => ({ x: lerp(x0, x1, u), y: gyAt(lerp(x0, x1, u)), dir: 1, rot: u < 1 ? u * TAU * 2 : 0 })); ROLLS.push([a, b]); ev(a, 'roll', { d: b - a }); };
const mShake = (a, b, k) => { sq(a, b, (u, t) => ({ x: gapx(k) + (u < 1 ? Math.sin(t * 46) * 5 : 0), y: GY, dir: 1, up: .12, shaking: u < 1 })); SHAKES.push([a, b, k]); ev(a, 'shake', { d: b - a }); };
const mCyc = (a, b, x0, k) => { const d = b - a; mRun(a, a + .26 * d, x0, 215); mDip(a + .27 * d, a + .39 * d); mRoll(a + .4 * d, a + .54 * d); mRun(a + .55 * d, a + .82 * d, 330, gapx(k)); mShake(a + .83 * d, b, k); };
const sandLv = (k, t) => { let v = 0; for (const [a, b, g] of SHAKES) if (g === k) v += .55 * seg(t, a, b); return v; };
const SQS = 1.0, sqDraw = (c, st, t, o = {}) => { c.save(); if (SQCOL) c.fillStyle = c.strokeStyle = SQCOL; squirrel(c, st.x, st.y, SQS, { dir: st.dir, up: st.up, run: st.run, rot: st.rot, tailw: t * 5, ...o }); c.restore(); };
const sqStripes = (e, st, t, k) => { if (Math.max(...k) <= 0) return; e.save(); e.strokeStyle = 'rgba(255,252,238,1)'; squirrel(e, st.x, st.y, SQS, { dir: st.dir, up: st.up, run: st.run, rot: st.rot, only: 'stripes', k }); e.restore(); };
// what her work looks like on the glow sheet: rings where she dips, dust where she rolls, grains falling where she shakes
function sqFx(e, t) {
  for (const [a, b, x] of DIPS) { rings(e, x - 20, gyAt(x) + 22, seg(t, a + (b - a) * .25, b + .5), 60); spray(e, x - 10, gyAt(x) + 6, seg(t, a + (b - a) * .25, b + .3), 7, 60); }
  for (const [a, b] of ROLLS) if (t > a && t < b + .4) { const st = sqAt(Math.min(t, b)); glowAt(e, st.x - 30, GY - 14, 90, 'rgba(255,226,170,A)', .3 * env(t, a, b + .4, .1, .4)); }
  for (const [a, b, k] of SHAKES) if (t > a && t < b + .3) { const R = mulberry(k + 77), al = env(t, a, b + .3, .08, .3); e.fillStyle = `rgba(255,222,150,${.95 * al})`; for (let i = 0; i < 16; i++) { const q = (t * (1.6 + R()) + R()) % 1, x = gapx(k) + (R() - .5) * 90 * (1 - q * .6); e.beginPath(); e.arc(x, GY - 62 + q * 96, 3.2, 0, TAU); e.fill(); } }
}
// ===== the hook: the stripes; whose fingers?; the army that laughed =====
const tH4 = tm('h4') - .1;
function hook(c, t, camX) { const lf = env(t, tm('h4') + .7, S[1], .3, .1), jump = i => Math.abs(Math.sin(t * 9 + i)) * 14 * lf;
  const st = t < .7 ? { x: lerp(1130, 1210, t / .7), y: GY, dir: 1, run: t / .7 * 80 / 62 * Math.PI * 2 } : { x: 1210, y: GY, dir: 1, up: t < tH4 ? .9 * eio(seg(t, .7, 1.1)) - .12 * pulse(t, 1.5, 2.2) : .7 };
  world(c, t, 'gold', camX, { lanka: 1, mid: c2 => farBridge(c2, 1),
    figs: c3 => { bridge(c3, 11); rama(c3, t, { raise: .6, head: .12 });
      if (t >= tH4) { van(c3, t, 1040, { up: 1, head: -.25 * lf, jump: jump(0) }); boulder(c3, rockAbove(1040)[0], rockAbove(1040)[1] - jump(0), 62, 41); van(c3, t, 1380, { dir: -1, head: -.3 * lf, jump: jump(2), raise: .5 * lf }); }
      sqDraw(c3, st, t); },
    em3: e => { const p = t < tm('h3') ? [0, 1, 2].map(j => .75 + .25 * Math.sin(t * 5 - j * 1.2) + .6 * pulse(t, tm('h2') + .3 + j * .45, tm('h2') + 1.0 + j * .45)) : [1, 1, 1]; sqStripes(e, st, t, p); glowAt(e, 1210, GY - 50, 150, 'rgba(255,224,150,A)', .16); if (t > tm('h3') - .1 && t < tH4) inner(e, RH[0], RH[1] - 30, 130, .45 + .1 * Math.sin(t * 4)); } }); }
shot(0, [[3.0, 1195, 785], [3.4, 1206, 790]], hook);
shot(tm('h2') - .1, [[4.2, 1200, 812], [4.7, 1197, 816]], hook); [0, 1, 2].forEach(j => ev(tm('h2') + .3 + j * .45, 'ting', { n: j }));
shot(tm('h3') - .1, [[2.0, 690, 655], [2.3, 705, 640]], hook); ev(tm('h3'), 'shimmer');
shot(tH4, [[1.45, 1200, 610], [1.62, 1200, 645]], hook); ev(tm('h4') + .9, 'laugh', { d: S[1] - tm('h4') - 1.2 });
// ===== the shore: the army builds, and a squirrel watches =====
const tA = S[1], tB1 = tm('b1') - .1, TH = 4, tHit = tm('a5') + 1.3, tFirst = tHit - TH * Math.floor((tHit - tm('a4')) / TH);
const nBl = t => clamp(5 + (t >= tFirst + .5 ? Math.floor((t - .5 - tFirst) / TH) + 1 : 0), 5, 11);          // boulders in the bridge while the army works
for (let tt = tHit - TH * 12; tt < tB1 - .6; tt += TH) if (tt > tA) { ev(tt + .5, 'splash', { g: tt >= tFirst ? .55 : .4 }); if (tt >= tFirst) ev(tt + .5, 'thud', { g: Math.abs(tt - tHit) < .1 ? 1 : .45 }); }
function carriers(c, t) { for (let i = 0; i < 3; i++) { const u = (((t - tHit) / (3 * TH) - i / 3 + .5) % 1 + 1) % 1, n = nBl(t), xe = bxk(n - 1) - 16;
    if (u < .5) { const x = lerp(840, xe, u / .5); van(c, t, x, { walk: x / 24, up: 1 }); boulder(c, ...rockAbove(x), 62, 40 + i); }
    else if (u < .58) { const v = (u - .5) * 3 * TH / .5; van(c, t, xe, { up: 1 - .6 * clamp(v), tilt: .12 * clamp(v) }); }
    else { const x = lerp(xe, 840, (u - .58) / .42); van(c, t, x, { dir: -1, walk: x / 24 }); }
    const v = (u - .5) * 3 * TH / .5; if (v >= 0 && v < 1) { const tn = nBl(t - v * .5 - .01), x0 = bxk(tn - 1) - 10, x1 = bxk(tn), [, y0] = rockAbove(0); boulder(c, lerp(x0, x1, v), lerp(y0, GY + 54, v * v) - Math.sin(v * Math.PI) * 70, 62, 40 + i); } } }
function carrierFx(e, t) { for (let tt = tHit - TH * 12; tt < tB1; tt += TH) { const q = seg(t, tt + .5, tt + 1.5), n = nBl(tt + .49), x = bxk(n) + (tt >= tFirst && n < 11 ? 40 : 0); rings(e, x, GY + 70, q, 150, .9); spray(e, x, GY + 30, seg(t, tt + .5, tt + 1.3), 14, 190); } }
const tPalm0 = tm('a7') - .1;
sq(tPalm0, tm('a9') - .1, (u, t) => ({ x: 277, y: 700 - 34 * eio(seg(t, tm('a8') - .5, tm('a8'))), dir: 1, rot: -1.32, head: .5 + .25 * Math.sin(t * 2.2) }));
sq(tm('a9') - .1, tm('a11'), (u, t) => ({ x: 380, y: GY, dir: 1, up: .3 * env(t, tm('a9') + .2, tm('a10') + .2, .3, .4) + .08 * env(t, tm('a9') + .5, tm('a10'), .2, .3) * Math.sin(t * 18), head: .25 * seg(t, tm('a10') + .9, te('a10')) }));
mRun(tm('a11'), te('a11') + .2, 380, 215);
mDip(tm('a12'), tm('a12') + 1.3); mRoll(tm('a12') + 1.4, te('a12') + .2);
mRun(tm('a13'), tm('a13') + 1.6, 330, gapx(0)); mShake(tm('a13') + 1.8, te('a13') + .45, 0);
mRun(tm('a14') - .1, te('a14') + .2, gapx(0), 215); mDip(tm('a14b'), te('a14b') + .18); mRoll(tm('a14c'), te('a14c') + .18); mRun(tm('a14d') - .05, te('a14d') + .18, 330, gapx(1)); mShake(tm('a14e'), te('a14e') + .45, 1);
{ const a = tm('a15'), b = te('a15b') + .3, m = (a + b) / 2; mCyc(a, m, gapx(1), 2); mCyc(m, b, gapx(2), 0); }
const lankaA = t => .5 + .5 * env(t, tm('a2') + .3, tm('a3') - .1, .6, .3);
function sceneA(c, t, camX) { const n = nBl(t), st = t >= tPalm0 ? sqAt(t) : null;
  world(c, t, 'day', camX, { lanka: lankaA(t),
    figs: c3 => { bridge(c3, n); rama(c3, t, { head: -.04 }); carriers(c3, t); if (t >= tm('a9') - .1 && t < tm('a11') + .6) boulder(c3, 456, GY - 40, 46, 9); if (st) sqDraw(c3, st, t, { head: st.head }); },
    em3: e => { carrierFx(e, t); sand(e, n, k => sandLv(k, t)); sqFx(e, t); } }); }
const follow = (z, cy, dx = 40, lo = 380, hi = 1540) => t => [z, clamp(sqAt(t).x + dx, lo, hi), cy];
shot(tA, [[1.2, 1000, 600], [1.35, 1060, 640]], sceneA, .5);
shot(tm('a1b') - .1, [[1.7, 720, 655], [1.6, 940, 655]], sceneA);
shot(tm('a2') - .1, [[1.6, 1320, 560], [2.6, 1553, 540]], sceneA); ev(tm('a2') + .5, 'shimmer');
shot(tm('a3') - .1, [[2.0, 650, 690], [2.2, 660, 680]], sceneA);
shot(tm('a3b') - .1, [[1.3, 1100, 560], [1.15, 1160, 580]], sceneA);
shot(tm('a4') - .1, [[1.6, 1020, 650], [1.7, 1080, 648]], sceneA);
{ const n = nBl(tHit - .01); shot(tm('a5') - .1, [[1.7, bxk(n - 1) + 20, 670], [1.8, bxk(n), 680]], sceneA); }
shot(tm('a6') - .1, [[1.3, 1180, 610], [1.18, 1220, 610]], sceneA);
shot(tm('a6b') - .1, t => [1.8 + .1 * seg(t, tm('a6b'), te('a6b')), 1040 + Math.sin(t * 41) * 5, 665 + Math.sin(t * 53) * 5], sceneA); ev(tm('a6b') + 1.4, 'rumble');
shot(tPalm0, [[1.8, 480, 540], [3.2, 320, 640]], sceneA);
shot(tm('a8') - .1, [[3.6, 300, 630], [3.9, 300, 626]], sceneA);
shot(tm('a9') - .1, [[3.0, 418, 790], [3.2, 420, 793]], sceneA);
shot(tm('a10') - .1, [[3.4, 403, 797], [3.7, 398, 800]], sceneA);
shot(tm('a10b') - .1, [[2.6, 1040, 760], [2.6, 1120, 760]], sceneA);
shot(tm('a11') - .1, follow(2.6, 775, -40), sceneA);
shot(tm('a12') - .1, [[3.0, 320, 805], [3.2, 320, 810]], sceneA);
shot(tm('a12') + 1.35, [[3.2, 322, 795], [3.4, 345, 796]], sceneA);
shot(tm('a13') - .1, follow(2.4, 765, 60), sceneA);
shot(tm('a13') + 1.75, [[3.3, gapx(0), 800], [3.7, gapx(0), 806]], sceneA);
shot(tm('a14') - .1, follow(2.3, 760, -50), sceneA);
shot(tm('a14b') - .05, [[3.2, 320, 808], [3.3, 320, 808]], sceneA);
shot(tm('a14c') - .05, [[3.3, 326, 795], [3.4, 340, 795]], sceneA);
shot(tm('a14d') - .08, follow(2.4, 765, 60), sceneA);
shot(tm('a14e') - .05, [[3.4, gapx(1), 802], [3.7, gapx(1), 806]], sceneA);
shot(tm('a15') - .1, follow(2.0, 735, 0, 480, 1440), sceneA);
shot(tm('a15b') - .1, [[2.9, 1010, 800], [3.3, 1040, 806]], sceneA);
// ===== under their feet: the laughter, the toss, the open hand =====
const V0X = t => lerp(930, 1040, eio(seg(t, tm('b1'), te('b1') + .3))), V1X = 1360, V2X = 1530, SIT = 1105, GAP = 3;
const grabT = tm('b7') + (te('b7') - tm('b7')) * .5, tossT = te('b7') - .75, landT = tm('b10') + (te('b10') - tm('b10')) * .62, HP = [gapx(GAP) + 8, GY - 215], INH = [RH[0] + 6, RH[1] - 12];
mRun(tB1, te('b1') + .3, 770, SIT);
sq(te('b1') + .3, tm('b6'), (u, t) => ({ x: SIT, y: GY, dir: -1, up: t > tm('b5') - .3 ? 1 : .7 - .5 * env(t, tm('b3') + 1.4, tm('b5') - .3, .4, .3), head: t > tm('b5') - .3 ? .08 * Math.sin(t * 8) * env(t, tm('b5'), te('b5'), .1, .2) : -.2 }));
mRun(tm('b6'), tm('b6') + .55, SIT, gapx(GAP)); mShake(tm('b6') + .6, te('b6') + .35, GAP);
mCyc(tm('b6b'), te('b6b') + .5, gapx(GAP), GAP); mShake(te('b6b') + .5, grabT, GAP);
sq(grabT, tossT, (u, t) => { const k = eio(seg(t, grabT, grabT + .6)); return { x: lerp(gapx(GAP), HP[0], k), y: lerp(GY, HP[1], k), dir: -1, rot: -1.5 * k + .12 * Math.sin(t * 7) * k }; });
sq(tossT, landT, u => ({ x: lerp(HP[0], INH[0], u), y: lerp(HP[1], INH[1], u) - Math.sin(u * Math.PI) * 460, dir: -1, rot: lerp(-1.5, -TAU * 2, eo(u)), fly: u }));
sq(landT, tm('c12') - .1, (u, t) => ({ x: INH[0], y: INH[1] + 5 * pulse(t, landT, landT + .35), dir: -1, up: .45 + .25 * eio(seg(t, tm('c7'), tm('c7') + 1)), head: -.1 }));
mRun(tm('c12'), tm('c12') + 2.6, 770, 1210);
sq(tm('c12') + 2.6, DUR + 1, (u, t) => ({ x: 1210, y: GY, dir: 1, up: .9 * eio(seg(t, tm('c12') + 2.6, tm('c12') + 3.1)) - .1 * pulse(t, tm('c14') + 1.2, tm('c14') + 1.9) }));
ev(grabT, 'whoosh', { g: .5 }); ev(tossT, 'whoosh'); ev(tossT + .1, 'fall', { d: landT - tossT - .2 }); ev(landT, 'land'); ev(landT + .1, 'shimmer');
const laugh = t => env(t, tm('b3') + 1.7, te('b4') + .7, .3, .5), low = t => eio(seg(t, tm('c2'), tm('c2') + 1.3)), bowK = (t, i) => .85 * eio(seg(t, tm('c9') + .2 + i * .55, tm('c9') + 1.1 + i * .55)) * (1 - eio(seg(t, tm('c13') - .4, tm('c13') + .4)));
const strokeA = tm('c10') + 1.5, strokeB = tm('c11') + .2, stripeK = t => [0, 1, 2].map(j => seg(t, tm('c11') + 1.5 + j * .4, tm('c11') + 2.0 + j * .4));
[0, 1, 2].forEach(j => ev(tm('c11') + 1.5 + j * .4, 'ting', { n: j })); ev(strokeA, 'stroke'); ev(strokeB, 'stroke'); ev(tm('b4') - .2, 'laugh', { d: te('b4') - tm('b4') + .7 }); ev(tm('c2') + .9, 'thud', { g: .5 }); ev(tm('c2') + 1.2, 'thud', { g: .4 });
const nBf = t => 11, cheer = t => seg(t, S[4] + .2, S[4] + .8);
function sceneB(key, o = {}) { return (c, t, camX) => { const st = sqAt(t), gold = t >= tm('c1') - .3, face = gold ? -1 : 1, lf = laugh(t), lw = low(t), jump = i => Math.abs(Math.sin(t * 9 + i * 1.3)) * 15 * lf + Math.abs(Math.sin(t * 6.5 + i)) * 34 * cheer(t);
    const hold = .6 * eio(seg(t, tm('b9') - .3, tm('b9') + .7)) * (1 - eio(seg(t, tm('c12') - .1, tm('c12') + .9))), stroking = t > tm('c10') + .5 && t < tm('c11b') + .4;
    const sk = Math.max(pulse(t, strokeA, strokeA + 1.3), pulse(t, strokeB, strokeB + 1.3)) > 0 ? (t < strokeB ? seg(t, strokeA, strokeA + 1.3) : seg(t, strokeB, strokeB + 1.3)) : (t < strokeB ? (t > strokeA ? 1 : 0) : 1), fx = lerp(INH[0] - 2, INH[0] + 46, eio(sk)), fy = lerp(INH[1] - 116, INH[1] - 64, eio(sk));
    const ready = eio(seg(t, tm('c10') + .5, strokeA)) * (1 - eio(seg(t, tm('c11b') - .2, tm('c11b') + .4)));
    const g1 = .55 * seg(t, grabT - 1.0, grabT - .2) * (1 - seg(t, grabT, grabT + .6)), r1 = seg(t, grabT, grabT + .6) * (1 - seg(t, tossT + .25, tossT + 1.1));
    world(c, t, key, camX, { lanka: t >= tm('c13') - .1 ? .4 + .6 * seg(t, te('c13') - 1.2, te('c13')) : .5,
      mid: c2 => { if (t >= tm('c13') - .1) farBridge(c2, t < te('c13') ? lerp(.3, 1, eio(seg(t, tm('c13'), te('c13') - .7))) : 1); },
      figs: c3 => { const n = nBf(t); bridge(c3, n);
        rama(c3, t, { raise: hold, head: .13 * hold / .6 + Math.max(talk(t, 'c3', .08), talk(t, 'c4', .08), talk(t, 'c7', .08), talk(t, 'c8', .08)), noArm2: stroking });
        if (stroking) armTo(c3, RX + 8, GY - 256 * RS, lerp(RX + 70, fx, ready), lerp(GY - 190 * RS, fy, ready), 20 * RS);
        const x0 = V0X(t), up0 = 1 - lw, [ax, ay] = rockAbove(x0, 1);
        van(c3, t, x0, { dir: face, walk: t < te('b1') + .3 ? x0 / 24 : null, up: Math.max(up0, .85 * cheer(t)), head: gold ? .3 * seg(t, tm('c5'), tm('c5') + .6) * (1 - seg(t, tm('c7'), tm('c7') + .5)) + .3 * bowK(t, 0) / .85 : Math.max(.26 * (1 - lf) * seg(t, tm('b2') - .3, tm('b2')), 0) - .3 * lf + talk(t, 'b2', .1) + talk(t, 'b3', .1), kneel: bowK(t, 0), jump: jump(0) });
        boulder(c3, lerp(ax, x0 - 110, lw), lerp(ay - jump(0), GY - 44, lw), lerp(62, 50, lw), 41);
        van(c3, t, V1X, { dir: -1, kneel: Math.max(g1, bowK(t, 1)), raise: r1, tilt: -.25 * pulse(t, tossT - .1, tossT + .5), head: gold ? .3 * seg(t, tm('c5'), tm('c5') + .6) * (1 - seg(t, tm('c7'), tm('c7') + .5)) + .3 * bowK(t, 1) / .85 : -.3 * lf + .2 * g1, jump: jump(1), up: .85 * cheer(t) });
        const [bx, by] = rockAbove(V2X, 1);
        van(c3, t, V2X, { dir: face, up: Math.max(up0, .85 * cheer(t)), kneel: bowK(t, 2), head: gold ? .3 * seg(t, tm('c5'), tm('c5') + .6) * (1 - seg(t, tm('c7'), tm('c7') + .5)) + .3 * bowK(t, 2) / .85 : -.3 * lf, jump: jump(2) });
        boulder(c3, lerp(bx, V2X + 104, lw), lerp(by - jump(2), GY - 44, lw), lerp(62, 50, lw), 43);
        sqDraw(c3, st, t, { head: st.head }); },
      em3: e => { sand(e, nBf(t), k => t >= tm('c5b') ? Math.max(sandLv(k, t), seg(t, tm('c5b') + 1.0 + k * .08, tm('c5b') + 1.7 + k * .08)) : sandLv(k, t)); sqFx(e, t);
        if (st.fly != null && st.fly < 1) { e.lineCap = 'round'; const R = mulberry(5); for (let k = 0; k < 9; k++) { const q = (t * 1.4 + R()) % 1, yy = st.y - 90 + R() * 150; e.strokeStyle = `rgba(255,252,240,${.3 * (1 - q)})`; e.lineWidth = 3; e.beginPath(); e.moveTo(st.x + 60 + q * 260, yy); e.lineTo(st.x + 150 + q * 260, yy); e.stroke(); } }
        if (t >= landT) inner(e, RH[0], RH[1] - 30, 120, (.3 * (1 - seg(t, landT + .6, landT + 2)) + .13 + .04 * Math.sin(t * 3)) * (1 - seg(t, tm('c12') - .1, tm('c12') + .5)));
        if (stroking && sk > 0 && sk < 1) for (let j = 0; j < 3; j++) glowAt(e, fx - 8 - j * 8, fy + 16 + j * 5, 24, 'rgba(255,246,214,A)', .9);
        const K = stripeK(t); sqStripes(e, st, t, K.map((k, j) => k * (.8 + .2 * Math.sin(t * 4 - j)) + .8 * pulse(t, tm('c11') + 1.5 + j * .4, tm('c11') + 2.2 + j * .4)));
        if (t > tm('c14') - .2) glowAt(e, 1210, GY - 50, 150, 'rgba(255,224,150,A)', .16); } }); }; }
const sB = sceneB('day'), sC = sceneB('gold');
shot(tB1, follow(2.6, 772, 60), sB);
shot(tm('b2') - .1, [[1.75, 1078, 668], [1.85, 1078, 668]], sB);
shot(tm('b2') + 1.3, [[3.2, 1100, 790], [3.3, 1102, 792]], sB);
shot(tm('b3') - .1, [[2.2, 1050, 590], [2.35, 1050, 586]], sB);
shot(tm('b3') + 1.5, [[3.2, 1102, 792], [3.5, 1104, 795]], sB);
shot(tm('b4') - .1, [[1.5, 1270, 640], [1.6, 1280, 648]], sB);
shot(tm('b5') - .1, [[3.4, 1105, 786], [3.8, 1105, 782]], sB);
shot(tm('b6') - .1, follow(2.8, 780, 30), sB);
shot(tm('b6b') - .1, follow(2.2, 750, 0, 480, 1440), sB);
shot(tm('b7') - .1, [[1.9, 1290, 690], [2.0, 1285, 692]], sB);
shot(grabT - .2, [[2.5, 1262, 705], [2.3, 1250, 665]], sB);
shot(tossT - .12, [[1.5, 1120, 560], [1.35, 1010, 540]], sB);
shot(tm('b8') - .1, t => [2.3, sqAt(t).x, sqAt(t).y + 30], sB);
shot(tm('b9') - .1, t => [3.0, sqAt(t).x, sqAt(t).y + 10], sB);
shot(tm('b10') - .1, t => [lerp(1.7, 2.3, seg(t, tm('b10'), landT)), lerp(sqAt(t).x, 760, .5), lerp(sqAt(t).y, 640, .5) + 20], sB);
shot(landT - .2, [[3.4, 748, 640], [3.8, 752, 634]], sB);
// ===== the hand of Rama =====
shot(tm('c1') - .2, [[3.4, 750, 636], [1.8, 655, 662]], sC, .8); ev(tm('c1') + .3, 'rise');
shot(tm('c2') - .1, [[1.3, 1160, 625], [1.42, 1200, 645]], sC);
shot(tm('c2') + 1.5, [[2.0, 1230, 695], [2.1, 1225, 697]], sC);
shot(tm('c3') - .1, [[2.15, 665, 655], [2.3, 668, 650]], sC);
shot(tm('c4') - .1, [[1.25, 1000, 610], [1.32, 1020, 622]], sC);
shot(tm('c4') + 1.9, [[2.4, 690, 640], [2.5, 695, 636]], sC);
shot(tm('c5') - .1, [[1.9, 1210, 692], [2.0, 1210, 700]], sC);
shot(tm('c5b') - .1, [[2.7, 1060, 792], [3.3, 1150, 800]], sC); ev(tm('c5b') + 1.1, 'shimmer');
shot(tm('c6') - .1, [[3.4, 1180, 805], [3.4, 1440, 805]], sC);
shot(tm('c6b') - .1, [[1.35, 1220, 640], [1.22, 1260, 622]], sC);
shot(tm('c7') - .1, [[2.25, 668, 650], [2.4, 670, 646]], sC);
shot(tm('c7') + 1.5, [[3.4, 750, 638], [3.7, 752, 634]], sC);
shot(tm('c8') - .1, [[1.95, 672, 660], [2.2, 676, 650]], sC);
shot(tm('c9') - .1, [[1.6, 1270, 662], [1.7, 1275, 672]], sC);
shot(tm('c9') + 1.5, [[2.2, 1080, 705], [2.3, 1090, 708]], sC);
shot(tm('c10') - .1, [[2.5, 715, 625], [2.9, 735, 625]], sC);
shot(strokeA - .2, [[3.8, 752, 624], [4.2, 754, 620]], sC);
shot(tm('c11') - .1, [[4.2, 754, 620], [4.7, 757, 617]], sC);
shot(tm('c11b') - .1, [[2.1, 690, 648], [1.8, 668, 660]], sC);
shot(tm('c12') - .1, follow(2.4, 762, 50), sC);
shot(tm('c12') + 2.0, [[1.7, 1225, 672], [1.85, 1220, 682]], sC);
shot(tm('c13') - .1, [[1.4, 1300, 600], [2.4, 1553, 548]], sC); ev(te('c13') - 1.2, 'shimmer');
shot(tm('c14') - .1, [[3.0, 1195, 785], [3.5, 1206, 790]], sC);
shot(tm('c14') + 2.3, [[4.2, 1200, 812], [4.6, 1197, 815]], sC);
// ===== the moral =====
shot(S[4], [[1.5, 1180, 640], [1.35, 1150, 625]], sC, .6); ev(S[4] + .3, 'cheer'); ev(S[4] + 1.0, 'cheer');
shot(tm('m1b') - .1, [[2.7, 1210, 765], [3.0, 1210, 772]], sC);
shot(tm('m2') - .1, [[1.6, 1040, 645], [1.2, 1000, 590]], sC);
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
  strip(ctx, 84, 100, 'Why Did Rama Give a Squirrel 3 Stripes?', 46, tk(0), {}); strip(ctx, 84, 172, 'from the Telugu Ranganatha Ramayana', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(84, 212, 34, 34); ctx.restore(); }
  strip(ctx, W / 2, 850, 'No help is too small.', 50, seg(t, T.moral, T.moral + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 928, 'Give what you can. It counts.', 50, seg(t, T.m4, T.m4 + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 1012, 'What small thing can you do today?', 60, seg(t, T.q, T.q + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = seg(t, DUR - .55, DUR - .05); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
