// "Why Did Rama Eat 1 Old Woman's Half-Eaten Berries?": Shabari (Valmiki Ramayana, Aranya Kanda 74, for her wait; later tellings for the tasted berries) as a paper-cut lightbox film. 1920x1080, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json), not by number.
// One stack, seen from the side: far hills, the lake Pampa, the hermitage (a hut and a berry tree), the path, a near frame.
// Two tableaux on it: the waiting years (sceneW: Shabari, her teacher, the tree, flowers on the path) and the meeting (sceneM: Shabari, a basket on a stump, Rama and Lakshmana).
// Arms that pick, bite and offer are drawn with arm() (two-bone reach to any point); plan() turns a list of berry cycles into the path of a hand.
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 886, RED = '#c8382c';
const poly = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), b) : x.moveTo(X(a), b)); x.closePath(); x.fill(); };
const blob = (x, cx, cy, r, seed) => { const R = mulberry(seed); x.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, rr = r * (.85 + R() * .3), px = X(cx) + Math.cos(a) * rr * 1.15, py = cy + Math.sin(a) * rr * .9; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.fill(); };
// ---------- the hermitage ----------
const ST = makeStack([
  x => { poly(x, [[-260, 660], [-260, 500], [-40, 440], [200, 500], [420, 470], [700, 540], [980, 500], [1250, 430], [1500, 500], [1800, 450], [2180, 520], [2180, 660]]); for (let k = 0; k < 27; k++) blob(x, -250 + k * 92, 566 + (k % 3) * 12, 44 + (k % 4) * 8, 100 + k); },
  x => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, 612); for (let px = 0; px <= LW; px += 40) x.lineTo(px, 612 + Math.sin(px * .05) * 2.5); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { poly(x, [[-260, H], [-260, 850], [200, 842], [700, 850], [1200, 846], [1700, 840], [2180, 850], [2180, H]]);
    x.fillRect(X(150), 650, 330, 210); poly(x, [[80, 664], [315, 436], [550, 664]]);                                   // the hut
    x.lineCap = 'round'; x.lineWidth = 58; x.beginPath(); x.moveTo(X(1664), 870); x.quadraticCurveTo(X(1640), 650, X(1652), 430); x.stroke();   // the berry tree
    x.lineWidth = 24; x.beginPath(); x.moveTo(X(1650), 580); x.quadraticCurveTo(X(1600), 540, X(1566), 520); x.stroke();
    for (const [a, b, r, sd] of [[1650, 330, 170, 1], [1500, 400, 130, 2], [1800, 400, 140, 3], [1580, 462, 96, 4], [1740, 480, 100, 5], [1650, 230, 120, 6]]) blob(x, a, b, r, sd); },
  x => { const R = mulberry(31); poly(x, [[-260, H], [-260, GY], [2180, GY], [2180, H]]); x.lineCap = 'round'; x.lineWidth = 6; for (let k = 0; k < 30; k++) { const px = -240 + R() * 2400, h = 10 + R() * 16; if (px > 560 && px < 1500) continue; x.beginPath(); x.moveTo(X(px), GY + 4); x.lineTo(X(px + (R() - .5) * 14), GY - h); x.stroke(); } },
  x => { const R = mulberry(27); poly(x, [[-260, H], [-260, 960], [-150, 944], [-40, 990], [60, 1046], [130, H]]); poly(x, [[1800, H], [1890, 1016], [2010, 966], [2180, 936], [2180, H]]);
    x.lineCap = 'round'; x.lineWidth = 34; x.beginPath(); x.moveTo(X(2130), H); x.quadraticCurveTo(X(2100), 520, X(2040), -20); x.stroke();
    for (const [a, b, r, sd] of [[2060, 40, 150, 11], [1930, 10, 110, 12], [2150, 170, 120, 13], [-190, 20, 170, 14], [-60, -10, 110, 15], [-230, 170, 110, 16]]) blob(x, a, b, r, sd);
    x.lineWidth = 8; for (let k = 0; k < 40; k++) { const px = R() < .5 ? -260 + R() * 360 : 1800 + R() * 380, h = 30 + R() * 60; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 30), H - h * .6, X(px + (R() - .5) * 70), H - h); x.stroke(); } },
]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  day: { sky: ['#8fc9e8', '#fdf0c8'], layers: ['#9dbcae', '#7fb6cf', '#5d8a52', '#3a2a1c', '#161009'], fig: { 3: '#22140d' }, light: 'rgba(255,248,225,1)', rim: 'rgba(255,250,232,.95)', glow: .85, blur: BL, sun: [1250, 290, 62] },
  gold: { sky: ['#f0b25a', '#fff0c4'], layers: ['#cf9658', '#ecc57c', '#8a5a2e', '#4a2a16', '#1e0e07'], fig: { 3: '#35170c' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: BL, sun: [1120, 300, 74] },
  dusk: { sky: ['#5d4f96', '#f3a46c'], layers: ['#8a5f86', '#c58a84', '#553a5a', '#2c1b2c', '#130a14'], fig: { 3: '#1c0f1e' }, light: 'rgba(255,214,170,1)', rim: 'rgba(255,226,190,.9)', glow: .8, blur: BL, sun: [1480, 500, 58] },
};
for (const k in LAD) ladderOf(ST, k, LAD[k]);
// ---------- helpers ----------
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b)), pulse = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI);
const talk = (t, id, amp = .6) => env(t, tm(id) - .1, te(id) + .2) * (amp * .7 + amp * .3 * Math.sin(t * 7));
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
const inner = (e, x, y, r, a) => { glowAt(e, x, y, r, 'rgba(255,214,120,A)', a); glowAt(e, x, y, r * .35, 'rgba(255,244,200,A)', a); };
const GL = (() => { const R = mulberry(9); return Array.from({ length: 80 }, () => [R() * 2100 - 90, 626 + R() * 210, 20 + R() * 46, R() * 6.28]); })();
const TB = (() => { const R = mulberry(5), o = []; while (o.length < 18) { const a = 1400 + R() * 500, b = 300 + R() * 250; if (Math.hypot((a - 1650) / 1.5, b - 400) < 150) o.push([a, b]); } o.push([1562, 548], [1540, 520], [1600, 556]); return o; })();
// a berry on the glow sheet; bit = a bite is missing
function berry(e, x, y, r = 11, bit = false, a = 1) { if (a <= 0) return; e.save(); e.globalAlpha = a; e.fillStyle = 'rgba(255,92,44,1)'; e.beginPath(); e.arc(x, y, r, 0, TAU); e.fill(); e.fillStyle = 'rgba(255,190,120,1)'; e.beginPath(); e.arc(x - r * .3, y - r * .3, r * .3, 0, TAU); e.fill();
  if (bit) { e.globalCompositeOperation = 'destination-out'; e.globalAlpha = 1; e.beginPath(); e.arc(x + r * .75, y - r * .45, r * .62, 0, TAU); e.fill(); } e.restore(); }
const FLW = Array.from({ length: 12 }, (_, k) => [640 + k * 74, GY + 18 + (k % 3) * 9, k]);
function flower(e, x, y, k, a = 1) { if (a <= 0) return; e.save(); e.globalAlpha = a; e.fillStyle = k % 2 ? 'rgba(255,170,200,1)' : 'rgba(255,226,120,1)'; for (let j = 0; j < 5; j++) { const an = j / 5 * TAU + k; e.beginPath(); e.ellipse(x + Math.cos(an) * 7, y + Math.sin(an) * 4, 6, 4, an, 0, TAU); e.fill(); } e.fillStyle = 'rgba(255,250,230,1)'; e.beginPath(); e.arc(x, y, 3, 0, TAU); e.fill(); e.restore(); }
// the world: o = { figs(c3), em2(e), em3(e), sun }
function world(c, t, key, camX, o = {}) {
  const L = LAD[key], [sx, sy, sr] = o.sun || L.sun;
  drawStack(c, ST, { key, L, camX, light: [sx, sy + 40, 1150],
    emitBack: e => { glowAt(e, sx - camX * .06, sy, sr * 4, 'rgba(255,244,210,A)', .5); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx - camX * .06, sy, sr, 0, TAU); e.fill(); },
    dyn: { 3: o.figs },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); },
      1: e => { e.lineCap = 'round'; e.lineWidth = 3; for (const [gx, gy, gl, ph] of GL) { const a = .5 + .5 * Math.sin(t * 1.6 + ph); e.strokeStyle = `rgba(255,250,232,${.34 * a})`; e.beginPath(); e.moveTo(gx + Math.sin(t * .5 + ph) * 12, gy); e.lineTo(gx + gl + Math.sin(t * .5 + ph) * 12, gy); e.stroke(); } },
      2: e => { e.fillStyle = `rgba(255,196,110,${key === 'dusk' ? .95 : .6})`; e.fillRect(292, 742, 62, 112); if (key === 'dusk') glowAt(e, 323, 800, 150, 'rgba(255,190,110,A)', .3);
        for (const [a, b] of TB) if (!o.noLow || b < 440) berry(e, a, b, 7, false, .9); o.em2 && o.em2(e); },
      3: o.em3 } });
}
// a point of person() on the screen: (x, y) in the torso's own frame
const jt = (px, dir, s, stoop, kn, x, y) => { const hip = -150 + kn * 62, a = kn * .42 + stoop, co = Math.cos(a), si = Math.sin(a); return [px + s * dir * (x * co - y * si), GY + s * (hip + x * si + y * co)]; };
// a two-bone arm from the shoulder A that reaches for B; returns where the hand really is. c = null only measures.
function arm(c, A, B, l1, l2, w) { const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, dd = clamp(d, Math.abs(l1 - l2) + 2, l1 + l2 - 1), ux = dx / d, uy = dy / d, a = (l1 * l1 + dd * dd - l2 * l2) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const e1 = [A[0] + ux * a - uy * h, A[1] + uy * a + ux * h], e2 = [A[0] + ux * a + uy * h, A[1] + uy * a - ux * h], el = e1[1] > e2[1] ? e1 : e2, hd = [A[0] + ux * dd, A[1] + uy * dd];
  if (c) { c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(el[0], el[1]); c.lineTo(hd[0], hd[1]); c.stroke(); } return hd; }
const pathOf = keys => t => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; if (i + 1 >= keys.length) return keys[i][1]; const [ta, pa] = keys[i], [tb, pb] = keys[i + 1], k = eio(seg(t, ta, tb)); return [lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k)]; };
const addK = (K, t, p) => K.push([Math.max(t, K[K.length - 1][0] + .04), p]);
// berry cycles: { t0 picked, t1 bitten, then either sour (tf: thrown away) or sweet (t2: given; tr, t3: the taker lifts and eats it) }; { keys } adds raw keys
function plan(P, cycles) { const K = [[-9, P.rest]];
  for (const c of cycles) { if (c.keys) { c.keys.forEach(([t, p]) => addK(K, t, p)); continue; } addK(K, c.t0 - .5, P.rest); addK(K, c.t0, P.src); addK(K, c.t1 - .15, P.mouth);
    if (c.sour) { addK(K, c.tf, P.mouth); addK(K, c.tf + .25, [P.mouth[0] + 34, P.mouth[1] + 64]); addK(K, c.tf + .8, P.rest); }
    else { addK(K, c.t1 + .25, P.mouth); addK(K, c.t2, P.give); addK(K, c.t2 + .3, P.give); addK(K, c.t2 + .8, P.rest); } }
  return pathOf(K); }
// where the berry of a cycle is while the picker has it (h = the picker's hand now)
function held(P, c, t, h) { if (c.keys || t < c.t0) return null;
  if (c.sour) { if (t < c.tf + .1) return { p: h, bit: t >= c.t1 - .1, a: 1 }; const u = seg(t, c.tf + .1, c.tf + .8); if (u >= 1) return null; return { p: [lerp(P.mouth[0], P.back[0], u), lerp(P.mouth[1], P.back[1], u) - Math.sin(u * Math.PI) * 110], bit: true, a: 1 - seg(u, .75, 1) }; }
  return t < c.t2 ? { p: h, bit: t >= c.t1 - .1, a: 1 } : null; }
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const cycEv = c => { if (c.keys) return; ev(c.t1 - .1, 'bite'); if (c.sour) ev(c.tf + .1, 'whoosh', { g: .35 }); else if (c.t3) ev(c.t3, 'shimmer'); else ev(c.t2 + .25, 'ting', { n: 1 }); };
const SS = .95, RS = 1.12, LS = 1.04;
const lady = (c, st) => { const dir = st.dir ?? 1, o = { dir, robe: true, veil: true, walk: st.walk, kneel: st.kneel || 0, stoop: st.stoop || 0, head: st.head || 0, raise: st.raise || 0, staff: st.staff, pack: st.pack, noArm1: !!st.hand };
  person(c, st.x, GY, SS, o); if (st.hand) arm(c, jt(st.x, dir, SS, o.stoop, o.kneel, 30, -104), st.hand, 60 * SS, 56 * SS, 20 * SS); };
const ladyHand = st => arm(null, jt(st.x, st.dir ?? 1, SS, st.stoop || 0, st.kneel || 0, 30, -104), st.hand, 60 * SS, 56 * SS, 0);
// =====================================================================================
// The meeting: Shabari, the basket on a stump, Rama and Lakshmana. Used by the hook, the arrival and the moral.
// =====================================================================================
const SX = 840, SST = .32, RXP = 1105, LXP = 1335, BK = [932, GY - 150], MEET = [972, GY - 232];
const PM = { rest: jt(SX, 1, SS, SST, 0, 72, 3), src: BK, mouth: jt(SX, 1, SS, SST, 0, 36, -121), give: MEET, back: [SX - 250, GY - 6] };
const RSH = jt(RXP, -1, RS, 0, 0, 30, -104), RREST = jt(RXP, -1, RS, 0, 0, 72, 3), RMOUTH = jt(RXP, -1, RS, 0, 0, 38, -122), BLESS = [952, GY - 292];
const c11a = tm('c11');
const CM = [
  { t0: -.5, t1: te('h1') - .35, t2: te('h2') - .25, tr: tm('h4') - .1, t3: tm('h4') + .95 },
  { keys: [[S[1], PM.rest], [tm('c3') - .2, PM.rest], [tm('c3') + .7, [SX + 124, GY - 252]], [te('c3') + .7, [SX + 124, GY - 252]], [te('c3') + 1.5, PM.rest]] },
  { t0: tm('c6') + 1.5, t1: te('c6') - .45, sour: true, tf: tm('c6b') + .55 },
  { t0: tm('c6c') - .3, t1: te('c6c') - .1, t2: te('c7') - .5, tr: tm('c9') + 1.2, t3: te('c9') - .45 },
  { t0: c11a - .2, t1: c11a + .5, t2: c11a + 1.1, tr: c11a + 1.2, t3: c11a + 1.8, more: true },
  { t0: c11a + 1.75, t1: c11a + 2.3, t2: c11a + 2.9, tr: c11a + 3.0, t3: c11a + 3.55 },
];
CM.forEach(cycEv);
const shHandM = plan(PM, CM);
const rHandM = (() => { const K = [[-9, RREST]]; for (const c of CM) { if (c.keys || c.sour) continue; addK(K, c.t2 - .9, K[K.length - 1][1]); addK(K, c.t2 - .3, MEET); addK(K, c.tr, MEET); addK(K, c.t3 - .15, RMOUTH); addK(K, c.t3 + .3, RMOUTH); if (!c.more) addK(K, c.t3 + .9, RREST); }
  addK(K, tm('c13') + .6, RREST); addK(K, tm('c13') + 1.7, BLESS); return pathOf(K); })();
const tW0 = tm('c1') + 1.3, tW1 = te('c2') + .2;
const walkK = t => t < S[1] ? 1 : seg(t, tW0, tW1), rxAt = t => lerp(2010, RXP, walkK(t));
ev(tW0 + .4, 'steps', { d: tW1 - tW0 - .4, gap: .46, g: .4 });
const pileN = t => t < S[1] ? (t >= -.5 ? 5 : 6) : t > te('c11') ? 0 : Math.max(0, 6 - CM.filter(c => !c.keys && c.t0 > S[1] && t >= c.t0).length - (t > c11a + 2.6 ? 2 : 0));
const PILE = [[-22, 0], [0, 2], [22, 0], [-11, -14], [11, -14], [0, -27]];
const kneelM = t => 0, bowM = t => .16 * eio(seg(t, tm('c13') + .4, tm('c13') + 1.6));
const lakHead = t => -.24 * env(t, tm('h3') - .1, te('h3') + .3, .25, .3) - .24 * env(t, tm('c8') - .1, te('c8') + .6, .25, .4) + .3 * eio(seg(t, tm('c10b') - .2, tm('c10b') + .7)) * (1 - .6 * eio(seg(t, te('c11'), te('c11') + 1)));
const lakRaise = t => .5 * env(t, tm('h3') + .9, te('h3') + .3, .3, .3) + .5 * env(t, tm('c8') + 1.1, te('c8') + .5, .3, .4);
function sceneM(key) { return (c, t, camX) => { const wk = walkK(t), rx = rxAt(t), lx = rx + (LXP - RXP), kn = kneelM(t), walking = wk > 0 && wk < 1;
    const sh = { x: SX, dir: 1, stoop: SST + bowM(t), kneel: kn, head: -.16 + 1.6 * bowM(t) + talk(t, 'c3', .08) + talk(t, 'c7', .08) };
    let hp = shHandM(t); const tr = env(t, tm('c5') - .1, tm('c5') + 1.8, .2, .4); hp = [hp[0] + Math.sin(t * 43) * 5 * tr, hp[1] + Math.cos(t * 37) * 4 * tr]; if (kn > 0) { const kp = jt(SX, 1, SS, SST, kn, 70, -30); hp = [lerp(hp[0], kp[0], kn / .55), lerp(hp[1], kp[1], kn / .55)]; } sh.hand = hp;
    const shH = ladyHand(sh), rT = rHandM(t), rTarget = [rT[0] + rx - RXP, rT[1]], rSh = [RSH[0] + rx - RXP, RSH[1]], rH = arm(null, rSh, rTarget, 60 * RS, 56 * RS, 0);
    world(c, t, key, camX, { noLow: true,
      figs: c3 => { c3.fillRect(900, GY - 112, 64, 116); c3.beginPath(); c3.moveTo(884, GY - 146); c3.quadraticCurveTo(932, GY - 84, 980, GY - 146); c3.lineTo(972, GY - 108); c3.lineTo(892, GY - 108); c3.closePath(); c3.fill();
        c3.lineWidth = 9; c3.lineCap = 'round'; c3.beginPath(); c3.moveTo(548, GY); c3.lineTo(500, GY - 250); c3.stroke();          // her stick, left by the hut
        lady(c3, sh);
        person(c3, lx, GY, LS, { dir: -1, jata: true, bow: true, walk: walking ? lx / 24 : null, head: lakHead(t), raise: lakRaise(t) });
        person(c3, rx, GY, RS, { dir: -1, jata: true, bow: true, walk: walking ? rx / 24 : null, noArm1: true, head: Math.max(talk(t, 'c4', .08), talk(t, 'c10', .08)) }); arm(c3, rSh, rTarget, 60 * RS, 56 * RS, 20 * RS); },
      em3: e => { for (const [fx, fy, k] of FLW) flower(e, fx, fy, k);
        const n = pileN(t); for (let i = 0; i < n; i++) berry(e, BK[0] + PILE[i][0], BK[1] + 4 + PILE[i][1], 10);
        for (const cy of CM) { if (cy.keys) continue; const b = held(PM, cy, t, shH); if (b) berry(e, b.p[0], b.p[1] - 8, 11, b.bit, b.a); else if (!cy.sour && t >= cy.t2 && t < cy.t3) berry(e, rH[0], rH[1] - 8, 11, true); if (!cy.sour) inner(e, RMOUTH[0], RMOUTH[1], 120, .4 * pulse(t, cy.t3, cy.t3 + 1.3)); }
        if (t > tm('c13') + 1.4) inner(e, BLESS[0], BLESS[1] + 30, 150, .22 * seg(t, tm('c13') + 1.4, tm('c13') + 2.6) + .03 * Math.sin(t * 3)); } }); }; }
const mG = sceneM('gold');
// ===== the hook: the bite; the gift; the stare; he ate it =====
shot(0, [[3.2, 905, 652], [3.6, 908, 648]], mG);
shot(tm('h2') - .1, [[2.2, 975, 655], [2.45, 978, 650]], mG);
shot(tm('h3') - .1, [[2.7, 1322, 606], [3.0, 1320, 600]], mG);
shot(tm('h4') - .1, [[3.9, 985, 650], [2.7, 1072, 598]], mG);
// =====================================================================================
// The waiting years: Shabari, her teacher Matanga, the berry tree, the flowers on the path.
// =====================================================================================
const tA = S[1], tB = S[2], MX = 640, TX = 1500;
const PT = { rest: jt(TX, 1, SS, 0, 0, 72, 3), src: [1562, 548], mouth: jt(TX, 1, SS, 0, 0, 36, -121), give: [1560, GY - 120], back: [TX - 250, GY - 6] };
const CT = [
  { t0: tm('b2') + .4, t1: te('b2') - .5, sour: true, tf: tm('b3') + .7 },
  { t0: tm('b3b') - .25, t1: tm('b3b') + .7, t2: te('b3b') - .6 },
  { t0: tm('b7b') - .15, t1: tm('b7b') + .35, t2: te('b7b') + .2 },
];
CT.forEach(cycEv);
const shHandT = plan(PT, CT);
const WS = [], ws = (a, f) => WS.push({ a, f }), shW = t => { let s = WS[0]; for (const q of WS) if (t >= q.a) s = q; return s.f(t); };
const wlk = (t, a, b, x0, x1, o = {}) => { const k = seg(t, a, b), x = lerp(x0, x1, k); return { x, dir: x1 > x0 ? 1 : -1, walk: k < 1 ? x / 24 : null, ...o }; };
const stepsEv = (a, b, g = .35, gap = .44) => ev(a, 'steps', { d: b - a, gap, g });
ws(tA, t => wlk(t, tA, tm('a2b') + 1.5, 1880, 1010)); stepsEv(tA, tm('a2b') + 1.5);
ws(tm('a4') - .1, t => ({ ...wlk(t, tm('a4') - .1, tm('a4') + 1.1, 1010, 900), kneel: .7 * eio(seg(t, tm('a4') + 1.1, tm('a4') + 1.9)), head: .2 * seg(t, tm('a4') + 1.1, tm('a4') + 1.9) }));
ws(tm('a4b') - .1, t => wlk(t, tm('a4b') - .1, te('a4b') + .5, 780, 1240, { pack: true })); stepsEv(tm('a4b'), te('a4b') + .4);
ws(tm('a5') - .1, t => ({ x: 960, dir: -1, kneel: .8, head: .3 + .04 * Math.sin(t * 5) * env(t, tm('a5b'), te('a5b') + .6) }));
ws(tm('a8') - .1, t => ({ x: 960, dir: t < tm('a8b') - .2 ? -1 : 1, kneel: .8 * (1 - eio(seg(t, tm('a8') + .8, tm('a8b') - .2))), head: t < tm('a8b') - .2 ? -.2 * seg(t, tm('a8') + .2, tm('a8') + 1) : -.06 }));
ws(tB, t => wlk(t, tB, te('b1') + .3, 700, TX, { staff: true })); stepsEv(tB, te('b1') + .3);
ws(tm('b2') - .1, t => ({ x: TX, dir: 1, hand: shHandT(t), head: -.14 + talk(t, 'b4', .08) }));
ws(tm('b5') - .1, t => wlk(t, tm('b5') - .1, te('b5') + .4, 1470, 700, { stoop: .12 })); stepsEv(tm('b5'), te('b5') + .4);
ws(tm('b6') - .1, t => ({ x: 760, dir: 1, head: -.06 + .16 * eio(seg(t, tm('b6b'), te('b6b') + .4)) }));
ws(tm('b7') - .1, t => ({ x: 760, dir: 1, staff: true }));
ws(tm('b7b') - .05, t => ({ x: TX, dir: 1, hand: shHandT(t), head: -.14 }));
ws(tm('b7c') - .05, t => wlk(t, tm('b7c') - .05, te('b7c') + .2, 1420, 980, { stoop: .14 }));
ws(tm('b7d') - .05, t => ({ x: 760, dir: 1, head: -.06 }));
ws(tm('b8') - .1, t => ({ x: 760, dir: 1, stoop: .06, head: -.06 }));
ws(tm('b8b') - .1, t => ({ x: 760, dir: 1, stoop: .16, head: -.1, staff: true }));
ws(tm('b8c') - .1, t => ({ x: 760, dir: 1, stoop: .25, head: -.14, staff: true }));
ws(tm('b8d') - .1, t => ({ x: 760, dir: 1, stoop: SST, head: -.18, staff: true }));
ws(tm('b9') - .1, t => wlk(t, tm('b9') - .1, te('b9') + .5, 640, 830, { stoop: SST, staff: true, head: -.12 })); stepsEv(tm('b9'), te('b9') + .5, .3, .75);
ws(tm('b10') - .1, t => ({ x: 830, dir: 1, stoop: SST, staff: true, head: -.18 + talk(t, 'b11', .08) }));
const flThr = t => t < tm('b5') - .1 ? 9999 : t < tm('b6') - .1 ? shW(t).x + 30 : t < tm('b7') - .1 ? 0 : t < tm('b7c') - .05 ? 9999 : t < tm('b7d') - .05 ? shW(t).x + 30 : 0;
const sweetN = t => CT.filter(c => !c.sour && t >= c.t2 + .25).length + (t >= tm('b7') - .1 ? 2 : 0) + (t >= tm('b8') - .1 ? 2 : 0);
const mGone = tm('a8') + .9, lightUp = t => eio(seg(t, tm('a8') + .2, te('a8b') + .3));
ev(tm('a8') + .3, 'rise');
function sceneW(key) { return (c, t, camX) => { const st = shW(t), thr = flThr(t), hH = st.hand ? ladyHand(st) : null;
    world(c, t, key, camX, {
      figs: c3 => {
        if (t >= tB) { c3.beginPath(); c3.moveTo(1518, GY - 46); c3.quadraticCurveTo(1560, GY + 22, 1602, GY - 46); c3.lineTo(1594, GY); c3.lineTo(1526, GY); c3.closePath(); c3.fill(); }          // her basket under the tree
        if (t < mGone) { const late = t >= tm('a5') - .1, ma = 1 - seg(t, tm('a8') + .1, mGone); c3.save(); c3.globalAlpha = ma;
          person(c3, MX, GY, 1.06, { dir: 1, robe: true, beard: true, jata: true, staff: true, stoop: late ? .3 : .1, kneel: 0, raise2: late ? .12 * Math.max(env(t, tm('a6'), te('a6') + .3), env(t, tm('a7'), te('a7') + .5)) : .16 * env(t, tm('a4') + 1.2, tm('a4b') - .2, .5, .3), head: Math.max(talk(t, 'a6', .08), talk(t, 'a7', .08)) + (late ? .05 : 0) }); c3.restore(); }
        lady(c3, st); },
      em3: e => { for (const [fx, fy, k] of FLW) if (fx >= thr) flower(e, fx, fy, k);
        if (t >= tB) { const n = Math.min(6, sweetN(t)); for (let i = 0; i < n; i++) berry(e, 1560 + PILE[i][0], GY - 50 + PILE[i][1], 10); }
        if (hH) for (const cy of CT) { const b = held(PT, cy, t, hH); if (b) berry(e, b.p[0], b.p[1] - 8, 11, b.bit, b.a); else if (!cy.sour && t >= cy.t2 && t < cy.t2 + .25) berry(e, lerp(PT.give[0], 1560, seg(t, cy.t2, cy.t2 + .25)), lerp(PT.give[1], GY - 56, seg(t, cy.t2, cy.t2 + .25)), 11, true); }
        if (t > tm('a8') && t < S[2]) { const u = lightUp(t); inner(e, MX + 20, GY - 260 - 520 * u, 150 - 60 * u, .6 * env(t, tm('a8') + .1, te('a8b') + .5, .5, .8)); } } }); }; }
const wD = sceneW('day'), wG = sceneW('gold'), wK = sceneW('dusk');
const follow = (z, cy, dx = 40, lo = 420, hi = 1500) => t => [z, clamp(shW(t).x + dx, lo, hi), cy];
// ----- who she was -----
shot(tA, [[1.15, 1000, 600], [1.3, 1080, 640]], wD, .5);
shot(tm('a1b') - .1, [[1.7, 520, 630], [1.55, 760, 640]], wD);
shot(tm('a1b') + 3.2, follow(2.0, 700, -60), wD);
shot(tm('a2') - .1, follow(2.6, 690, -40), wD);
shot(tm('a2b') - .1, [[1.5, 1150, 640], [1.7, 1100, 660]], wD);
shot(tm('a3') - .1, [[2.1, 600, 640], [2.3, 620, 632]], wD);
shot(tm('a3') + 2.4, [[1.9, 900, 640], [1.9, 1250, 620]], wD); ev(tm('a3') + 2.6, 'shimmer');
shot(tm('a4') - .1, [[1.7, 790, 680], [1.95, 780, 690]], wD);
shot(tm('a4b') - .1, follow(2.3, 700, 40), wD);
shot(tm('a4b') + 1.7, [[1.4, 900, 640], [1.5, 940, 650]], wD);
shot(tm('a5') - .1, [[1.5, 800, 650], [1.75, 800, 680]], wK, .6);
shot(tm('a5b') - .1, [[2.8, 945, 730], [3.1, 947, 736]], wK);
shot(tm('a6') - .1, [[2.6, 690, 650], [2.9, 692, 644]], wK);
shot(tm('a6') + 2.2, [[2.0, 800, 690], [2.2, 800, 686]], wK);
shot(tm('a7') - .1, [[3.0, 700, 640], [3.3, 702, 636]], wK);
shot(tm('a8') - .1, [[1.7, 700, 620], [1.5, 700, 500]], wK);
shot(tm('a8b') - .1, [[2.6, 975, 690], [2.2, 1040, 690]], wK);
// ----- every morning -----
shot(tB, follow(2.0, 690, 60), wD, .5);
shot(tm('b2') - .1, [[2.2, 1540, 640], [2.5, 1545, 628]], wD);
shot(tm('b2') + 1.5, [[3.6, 1545, 600], [3.9, 1542, 620]], wD);
shot(tm('b3') - .1, [[2.5, 1490, 690], [2.3, 1420, 700]], wD);
shot(tm('b3b') - .1, [[3.4, 1545, 630], [3.0, 1555, 720]], wD);
shot(tm('b4') - .1, [[3.1, 1515, 640], [3.5, 1518, 634]], wD);
shot(tm('b5') - .1, follow(2.1, 740, 60), wD);
shot(tm('b6') - .1, [[2.0, 800, 680], [2.25, 800, 676]], wK, .4);
shot(tm('b6b') - .1, [[1.6, 1250, 700], [1.6, 1480, 700]], wK);
shot(tm('b7') - .1, [[1.25, 960, 620], [1.35, 960, 640]], wD);
shot(tm('b7b') - .05, [[3.0, 1545, 620], [3.2, 1545, 620]], wD);
shot(tm('b7c') - .05, follow(2.4, 750, 80), wD);
shot(tm('b7d') - .05, [[2.4, 790, 680], [2.6, 800, 680]], wD);
shot(tm('b8') - .1, [[1.6, 900, 660], [1.7, 900, 664]], wD);
shot(tm('b8b') - .1, [[1.9, 850, 670], [2.0, 850, 672]], wG);
shot(tm('b8c') - .1, [[2.3, 810, 680], [2.4, 810, 682]], wK);
shot(tm('b8d') - .1, [[2.8, 790, 690], [3.1, 792, 686]], wD, .5);
shot(tm('b9') - .1, follow(2.2, 700, 50), wD);
shot(tm('b10') - .1, [[1.6, 920, 660], [1.9, 890, 672]], wG, .5);
shot(tm('b11') - .1, [[3.2, 868, 650], [3.6, 870, 646]], wG);
// ----- he came -----
shot(S[3], [[2.2, 900, 680], [2.0, 960, 676]], mG);
shot(tW0 - .1, [[1.5, 1500, 660], [1.5, 1380, 660]], mG);
shot(tm('c2') - .1, t => [2.2, clamp(rxAt(t) + 110, 900, 1500), 620], mG);
shot(tm('c2b') - .1, [[3.0, 868, 654], [3.4, 870, 650]], mG);
shot(tm('c3') - .1, [[2.3, 930, 650], [2.5, 935, 646]], mG);
shot(tm('c4') - .1, [[2.6, 1082, 600], [2.9, 1080, 596]], mG);
shot(tm('c4b') - .1, [[1.5, 1050, 640], [1.7, 1040, 650]], mG);
shot(tm('c5') - .1, [[3.0, 880, 690], [3.2, 890, 700]], mG);
shot(tm('c5') + 1.9, [[3.6, 930, 740], [4.0, 932, 736]], mG);
shot(tm('c6') - .1, [[2.4, 900, 690], [2.6, 905, 680]], mG);
shot(tm('c6') + 1.6, [[3.3, 908, 668], [3.7, 908, 656]], mG);
shot(tm('c6b') - .1, [[2.3, 830, 700], [2.2, 770, 710]], mG);
shot(tm('c6c') - .1, [[3.6, 908, 660], [4.0, 908, 652]], mG);
shot(tm('c7') - .1, [[2.2, 960, 655], [2.4, 975, 650]], mG);
shot(tm('c8') - .1, [[2.7, 1322, 606], [3.0, 1320, 600]], mG);
shot(tm('c8') + 1.6, [[1.8, 1130, 630], [1.9, 1130, 630]], mG);
shot(tm('c9') - .1, [[4.2, 976, 650], [4.6, 978, 648]], mG);
shot(tm('c9') + 1.2, [[2.8, 1060, 600], [3.1, 1066, 594]], mG);
shot(tm('c10') - .1, [[2.0, 1200, 615], [2.2, 1205, 612]], mG);
shot(tm('c10b') - .1, [[2.7, 1322, 606], [2.9, 1320, 604]], mG);
shot(tm('c11') - .1, [[2.1, 975, 665], [2.2, 975, 662]], mG);
shot(c11a + 1.7, [[2.6, 1010, 650], [2.7, 1010, 648]], mG);
shot(c11a + 2.9, [[3.6, 932, 740], [3.9, 932, 738]], mG);
shot(tm('c12') - .1, [[2.8, 1066, 596], [3.1, 1066, 592]], mG);
shot(tm('c13') - .1, [[2.9, 870, 670], [2.6, 890, 700]], mG);
shot(tm('c13') + 1.8, [[1.9, 980, 670], [2.0, 975, 672]], mG);
// ===== the moral =====
shot(S[4], [[2.7, 880, 720], [2.9, 885, 722]], mG, .6);
shot(tm('m1') + 2.5, [[3.6, 932, 740], [3.9, 932, 738]], mG);
shot(tm('m1b') - .1, [[2.2, 960, 680], [2.4, 965, 676]], mG);
shot(tm('m2') - .1, [[1.6, 1040, 645], [1.25, 1000, 600]], mG);
const T = { pull: tm('m3') - 2.3, moral: tm('m3') - .1, m4: tm('m4') - .1, q: tm('m5') - .1, dusk: [[tm('a5') - .1, S[2]], [tm('b6') - .1, tm('b7') - .1], [tm('b8c') - .1, tm('b8d') - .1]] }; ev(T.pull, 'pull'); ev(S[1] + .4, 'strip'); ev(T.moral, 'strip'); ev(T.m4, 'strip'); ev(T.q, 'strip'); ev(T.q + .2, 'end');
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
  strip(ctx, 84, 100, "Why Did Rama Eat 1 Old Woman's Half-Eaten Berries?", 44, tk(0), {}); strip(ctx, 84, 172, 'Shabari, from the Ramayana', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(84, 212, 34, 34); ctx.restore(); }
  strip(ctx, W / 2, 850, 'A gift is not measured by its price.', 50, seg(t, T.moral, T.moral + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 928, 'It is measured by the love in it.', 50, seg(t, T.m4, T.m4 + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 1012, 'Who has loved you like that?', 60, seg(t, T.q, T.q + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = seg(t, DUR - .55, DUR - .05); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
