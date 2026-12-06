// "Stone Soup" (European folk tale, first printed in France in 1720) as a paper-cut lightbox film. 1920x1080, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json), not by number.
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person, pot, table } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 886, RED = '#c8382c';
const hills = x => { x.beginPath(); x.moveTo(X(-260), H); [[-260, 540], [40, 430], [250, 520], [520, 370], [820, 540], [1080, 450], [1380, 560], [1700, 410], [1980, 530], [2180, 470]].forEach(([a, b]) => x.lineTo(X(a), b)); x.lineTo(X(2180), H); x.closePath(); x.fill(); };
// ---------- the village square: hills and a church, far houses, two near houses, the ground, a timber frame with lanterns ----------
const PX = 960, TX = 1124, LAMPS = [330, 1600], FARW = [], CHIM = [[214, 330], [1752, 352]];
const WN = [[150, 600, 84, 96], [282, 600, 84, 96], [1622, 612, 84, 96], [1742, 612, 84, 96], [308, 404, 70, 76], [1582, 424, 70, 76]], D1 = [400, 648, 94, 190], D2 = [1470, 656, 90, 182];
const house = (x, x0, x1, top, peak, chx) => { x.fillRect(X(x0), top, x1 - x0, H); x.beginPath(); x.moveTo(X(x0) - 34, top + 12); x.lineTo(X((x0 + x1) / 2), peak); x.lineTo(X(x1) + 34, top + 12); x.closePath(); x.fill(); x.fillRect(X(chx) - 20, peak + 40, 40, 130); x.fillRect(X(chx) - 26, peak + 34, 52, 12); };
const SQUARE = makeStack([
  x => { hills(x); x.fillRect(X(1010), 392, 58, 300); x.beginPath(); x.moveTo(X(1002), 394); x.lineTo(X(1039), 262); x.lineTo(X(1076), 394); x.closePath(); x.fill(); x.fillRect(X(1036), 236, 6, 34); x.fillRect(X(1026), 246, 26, 6); x.fillRect(X(1066), 470, 170, 220); x.beginPath(); x.moveTo(X(1060), 474); x.lineTo(X(1150), 420); x.lineTo(X(1244), 474); x.closePath(); x.fill(); },
  x => { const R = mulberry(12); let px = -250; while (px < 2200) { const w = 150 + R() * 90, top = 566 + R() * 64, pk = 70 + R() * 50; x.fillRect(X(px), top, w, H); x.beginPath(); x.moveTo(X(px) - 14, top + 2); x.lineTo(X(px) + w / 2, top - pk); x.lineTo(X(px) + w + 14, top + 2); x.closePath(); x.fill(); x.fillRect(X(px) + w * .68, top - pk * .9, 18, 54); FARW.push([px + w * .2, top + 36, 30, 40], [px + w * .62, top + 36, 30, 40]); px += w + 6 + R() * 28; } x.fillRect(0, 704, LW, H); },
  x => { house(x, 90, 600, 500, 286, 214); house(x, 1380, 1850, 520, 310, 1752); house(x, -330, 20, 560, 380, -200); house(x, 1930, 2260, 570, 400, 2160); x.fillRect(0, 812, LW, H); },
  x => { x.fillRect(0, 880, LW, H); },
  x => { for (const [px, w] of [[-270, 190], [2000, 190]]) { x.fillRect(X(px), 0, w, H); x.fillRect(X(px) - 24, 0, w + 48, 60); x.fillRect(X(px) - 24, H - 90, w + 48, 90); }
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 56); for (let px = -260; px < 2200; px += 240) x.quadraticCurveTo(X(px) + 120, 128, X(px) + 240, 56); x.lineTo(LW, 0); x.closePath(); x.fill();
    for (const lx of LAMPS) { x.fillRect(X(lx) - 3, 0, 6, 212); x.beginPath(); x.roundRect(X(lx) - 30, 208, 60, 76, 12); x.fill(); x.fillRect(X(lx) - 38, 204, 76, 8); x.fillRect(X(lx) - 20, 284, 40, 8); } },
]);
// ---------- the road: hills, the village far off on a rise, bare trees and a fence, the ground, a near trunk and grass ----------
const gyF = x => 884 + Math.sin(x * .004) * 12;
const ROAD = makeStack([
  hills,
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), 676 - 70 * Math.exp(-(((px - 1480) / 420) ** 2))); x.lineTo(LW, H); x.closePath(); x.fill();
    const R = mulberry(41); for (let k = 0; k < 9; k++) { const px = 1160 + k * 74, w = 56 + R() * 20, top = 560 + Math.abs(k - 4) * 9 + R() * 12; x.fillRect(X(px), top, w, 90); x.beginPath(); x.moveTo(X(px) - 8, top + 2); x.lineTo(X(px) + w / 2, top - 38); x.lineTo(X(px) + w + 8, top + 2); x.closePath(); x.fill(); } x.fillRect(X(1470), 450, 26, 140); x.beginPath(); x.moveTo(X(1466), 452); x.lineTo(X(1483), 384); x.lineTo(X(1500), 452); x.closePath(); x.fill(); },
  x => { const R = mulberry(43); x.fillRect(0, 826, LW, H); x.lineCap = 'round'; for (const px of [-150, 300, 1030, 1870]) { const br = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.sin(a) * l, y1 = y0 - Math.cos(a) * l; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); if (d > 0) { br(x1, y1, a - .35 - R() * .3, l * .68, w * .62, d - 1); br(x1, y1, a + .35 + R() * .3, l * .68, w * .62, d - 1); } }; br(X(px), 840, (R() - .5) * .2, 190, 34, 5); }
    for (let px = -240; px < 2200; px += 130) { x.fillRect(X(px), 760, 12, 80); } x.fillRect(0, 778, LW, 8); x.fillRect(0, 804, LW, 8); },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), gyF(px) - 4); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { const R = mulberry(27); x.beginPath(); x.moveTo(X(-260), H); x.lineTo(X(-260), 0); x.lineTo(X(-60), 0); x.bezierCurveTo(X(-100), 400, X(-30), 800, X(-80), H); x.closePath(); x.fill(); x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(-90), 150); x.bezierCurveTo(X(100), 70, X(280), 110, X(430), 40); x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(X(150), 92); x.lineTo(X(230), 180); x.stroke();
    x.lineWidth = 8; for (let k = 0; k < 80; k++) { const px = -260 + R() * 2440, mid = px > 100 && px < 1820, h = mid ? 22 + R() * 28 : 50 + R() * 90; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 30), H - h * .6, X(px + (R() - .5) * 70), H - h); x.stroke(); } },
]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  cold: { sky: ['#a9b9d6', '#ece8e0'], layers: ['#a6b4cd', '#7888aa', '#4e5b80', '#272e4c', '#0f1326'], fig: { 3: '#141a33', 2: '#2f3a5e' }, light: 'rgba(255,250,236,1)', rim: 'rgba(238,243,255,.9)', glow: .8, blur: BL },
  warm: { sky: ['#f0b877', '#f9e6bb'], layers: ['#dba56f', '#bd7d50', '#8a4b2c', '#55291a', '#1c0d07'], fig: { 3: '#3a1a10', 2: '#5e2f1b' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: BL },
  eve: { sky: ['#35286c', '#e58e6c'], layers: ['#c08fa6', '#74508a', '#4b3168', '#24163c', '#0c0718'], fig: { 3: '#170d2a', 2: '#33214e' }, light: 'rgba(255,214,150,1)', rim: 'rgba(255,226,190,.92)', glow: .85, blur: BL },
};
for (const k in LAD) { ladderOf(SQUARE, k, LAD[k]); ladderOf(ROAD, k, LAD[k]); }
// ---------- helpers ----------
const mv = (t, keys) => { if (t <= keys[0][0]) return { x: keys[0][1], walk: null, d: 0 }; for (let i = 0; i + 1 < keys.length; i++) if (t < keys[i + 1][0]) { const [a, x0] = keys[i], [b, x1] = keys[i + 1], x = lerp(x0, x1, (t - a) / (b - a)); return { x, walk: x0 !== x1 ? x / 44 : null, d: Math.sign(x1 - x0) }; } return { x: keys[keys.length - 1][1], walk: null, d: 0 }; };
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b)), pulse = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI);
const talk = (t, id, amp = .6) => env(t, tm(id) - .1, te(id) + .2) * (amp * .7 + amp * .3 * Math.sin(t * 7));
const arc = (p, q, k, lift = 120) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k) - Math.sin(k * Math.PI) * lift];
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
// where the front hand of a figure is (matches person() in figs.js)
const hand = (px, gy, s, dir, ra = 0, kn = 0, lean = 0) => { const a1 = .25 + ra * 1.5 + kn * .4, a2 = .5 + ra * 1.1 + kn * .4, hx = 30 + Math.sin(a1) * 60 + Math.sin(a2) * 56, hy = -104 + Math.cos(a1) * 60 + Math.cos(a2) * 56, L = kn * .42 + lean; return [px + dir * s * (hx * Math.cos(L) - hy * Math.sin(L)), gy + s * (-150 + kn * 62 + hx * Math.sin(L) + hy * Math.cos(L))]; };
const col = (c, f, a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = c.strokeStyle = f; fn(); c.restore(); };
// things that go into the pot, each drawn in its own colour at (x, y)
const ITEM = {
  stone: (c, x, y, s = 1) => { col(c, '#3d4252', 1, () => { c.beginPath(); c.ellipse(x, y, 44 * s, 31 * s, -.12, 0, TAU); c.fill(); }); col(c, '#8b91a0', 1, () => { c.beginPath(); c.ellipse(x, y, 39 * s, 26 * s, -.12, 0, TAU); c.fill(); }); col(c, '#c4c8d2', 1, () => { c.beginPath(); c.ellipse(x - 8 * s, y - 9 * s, 20 * s, 8 * s, -.2, 0, TAU); c.fill(); }); col(c, '#666c7c', 1, () => { c.beginPath(); c.ellipse(x + 6 * s, y + 9 * s, 26 * s, 11 * s, -.12, 0, Math.PI); c.fill(); }); },
  carrot: (c, x, y, s = 1) => { col(c, '#ff8a2a', 1, () => { c.beginPath(); c.moveTo(x - 46 * s, y + 4 * s); c.quadraticCurveTo(x, y - 22 * s, x + 30 * s, y - 14 * s); c.quadraticCurveTo(x + 40 * s, y, x + 30 * s, y + 14 * s); c.closePath(); c.fill(); }); col(c, '#5fae3c', 1, () => { for (const a of [-.5, 0, .5]) { c.beginPath(); c.ellipse(x + 44 * s + Math.cos(a) * 14 * s, y + Math.sin(a) * 18 * s, 18 * s, 6 * s, a, 0, TAU); c.fill(); } }); },
  onion: (c, x, y, s = 1) => col(c, '#e9b872', 1, () => { for (const dx of [-24, 22]) { c.beginPath(); c.arc(x + dx * s, y, 23 * s, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + dx * s - 7 * s, y - 18 * s); c.lineTo(x + dx * s, y - 42 * s); c.lineTo(x + dx * s + 7 * s, y - 18 * s); c.closePath(); c.fill(); } }),
  cabbage: (c, x, y, s = 1) => { col(c, '#8fca62', 1, () => { c.beginPath(); c.arc(x, y, 40 * s, 0, TAU); c.fill(); }); col(c, '#5c9a3e', 1, () => { c.lineWidth = 5 * s; for (const r of [14, 27]) { c.beginPath(); c.arc(x - 6 * s, y + 4 * s, r * s, 3.4, 5.6); c.stroke(); } }); },
  potato: (c, x, y, s = 1) => col(c, '#c99a62', 1, () => { for (const [dx, dy, r] of [[-30, 6, 0], [8, -12, .5], [36, 10, -.4]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, 24 * s, 17 * s, r, 0, TAU); c.fill(); } }),
  beans: (c, x, y, s = 1) => col(c, '#7fc24e', 1, () => { for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 2.4) * 26 * s, y + Math.sin(k * 1.7) * 20 * s, 11 * s, 6 * s, k, 0, TAU); c.fill(); } }),
  salt: (c, x, y, s = 1) => col(c, '#fffaf0', 1, () => { for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(x + Math.cos(k * 2.4) * 20 * s, y + Math.sin(k * 1.9) * 26 * s, 4.5 * s, 0, TAU); c.fill(); } }),
  bread: (c, x, y, s = 1) => { col(c, '#e2a85c', 1, () => { c.beginPath(); c.ellipse(x, y, 56 * s, 30 * s, 0, 0, TAU); c.fill(); }); col(c, '#a8702e', 1, () => { c.lineWidth = 6 * s; c.lineCap = 'round'; for (const dx of [-24, 0, 24]) { c.beginPath(); c.moveTo(x + dx * s - 8 * s, y - 16 * s); c.lineTo(x + dx * s + 8 * s, y + 4 * s); c.stroke(); } }); },
};
const MOUTH = [PX, GY - 196];
// character presets
const TR = { s: 1.15, brim: true, pack: true, cloak: true }, OW = { s: 1.0, robe: true, veil: true }, GI = { s: .7, robe: true, braid: true }, MAN = { s: 1.08, hat: true, beard: true }, WOM = { s: 1.02, robe: true, tiara: true }, BOY = { s: .82 }, MAN2 = { s: 1.1 }, WOM2 = { s: .98, robe: true, veil: true };
const P = (c, pre, x, o = {}, gy = GY) => person(c, x, gy, pre.s, { ...pre, ...o });
const bowl = (c, p, r = 20) => { c.beginPath(); c.arc(p[0], p[1] - 4, r, 0, Math.PI); c.fill(); };
// ---------- the stages ----------
// square: o = { figs(c3), back(c2), em3(e), em2(e), win: i => 0..1 (near windows), heads: i => 0..1, far 0..1, door1, door2 0..1, lamps 0..1, pot 0..1, fire 0..1, steam 0..1, soup 0..1, smoke 0..1, stoneIn 0..1 }
function square(c, t, key, camX, o = {}) {
  const L = LAD[key], cold = key === 'cold', eve = key === 'eve', lamps = o.lamps || 0, fire = o.fire || 0, fl = .8 + .2 * Math.sin(t * 13) * Math.sin(t * 5.3), win = o.win || (() => 0), heads = o.heads || (() => 0), sx = eve ? 600 : 960, sy = eve ? 190 : cold ? 330 : 420;
  drawStack(c, SQUARE, { key, L, camX, light: [sx, sy + 60, 1150],
    emitBack: e => { e.fillStyle = cold ? '#ffffff' : '#fff3d6'; e.beginPath(); e.arc(sx - camX * .06, sy, eve ? 40 : cold ? 54 : 62, 0, TAU); e.fill(); if (eve) { const R = mulberry(31); for (let k = 0; k < 70; k++) { const a = .35 + R() * .5 * (.7 + .3 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,244,220,${a * .8})`; e.beginPath(); e.arc(R() * W, R() * 330, 1.3 + R() * 2, 0, TAU); e.fill(); } } },
    dyn: { 1: c1 => { if (o.far) for (let k = 0; k < FARW.length; k++) { const w = FARW[k], a = clamp(o.far * 1.6 - (k * 7 % 11) / 18); if (a > 0) col(c1, '#ffd88c', a, () => c1.fillRect(w[0], w[1], w[2], w[3])); } },
      2: c2 => {
        col(c2, 'rgba(255,255,255,.09)', 1, () => { for (const d of [D1, D2]) { c2.fillRect(d[0], d[1], d[2], d[3]); } for (const w of WN) c2.fillRect(w[0], w[1], w[2], w[3]); });
        col(c2, 'rgba(0,0,10,.28)', 1, () => { for (const w of WN) c2.fillRect(w[0] + w[2] / 2 - 2, w[1], 4, w[3]); c2.beginPath(); c2.arc(D1[0] + 18, D1[1] + 100, 6, 0, TAU); c2.arc(D2[0] + D2[2] - 18, D2[1] + 100, 6, 0, TAU); c2.fill(); });
        WN.forEach((w, i) => { const a = win(i); if (a > 0) { col(c2, '#ffd27a', a, () => c2.fillRect(w[0], w[1], w[2], w[3])); const h = heads(i); if (h > 0) col(c2, L.fig[3], h, () => { const cx = w[0] + w[2] * (i % 2 ? .4 : .6), by = w[1] + w[3]; c2.beginPath(); c2.arc(cx, by - 48, 20, 0, TAU); c2.fill(); c2.beginPath(); c2.ellipse(cx, by, 34, 34, 0, Math.PI, 0); c2.fill(); }); col(c2, 'rgba(60,30,10,.7)', a, () => { c2.fillRect(w[0] + w[2] / 2 - 3, w[1], 6, w[3]); c2.fillRect(w[0], w[1] + w[3] * .45, w[2], 5); }); } });
        if (o.door1) col(c2, '#ffd27a', 1, () => c2.fillRect(D1[0], D1[1], D1[2] * o.door1, D1[3])); if (o.door2) col(c2, '#ffd27a', 1, () => c2.fillRect(D2[0] + D2[2] * (1 - o.door2), D2[1], D2[2] * o.door2, D2[3]));
        if (o.back) o.back(c2); },
      3: c3 => { if (o.pot) { c3.save(); c3.translate(0, -(1 - eo(o.pot)) * 150); c3.globalAlpha *= Math.min(1, o.pot * 3); pot(c3, PX, GY); c3.restore(); } else if (o.logs) { c3.lineWidth = 16; c3.lineCap = 'round'; c3.beginPath(); c3.moveTo(PX - 70, GY - 6); c3.lineTo(PX + 60, GY - 14); c3.stroke(); c3.beginPath(); c3.moveTo(PX - 50, GY - 16); c3.lineTo(PX + 74, GY - 4); c3.stroke(); } if (o.figs) o.figs(c3); } },
    emitAt: {
      2: e => { WN.forEach((w, i) => { const a = win(i); if (a > 0) glowAt(e, w[0] + w[2] / 2, w[1] + w[3] / 2, 150, 'rgba(255,190,100,A)', .1 * a); }); if (o.door1) glowAt(e, D1[0] + 47, D1[1] + 100, 230, 'rgba(255,190,100,A)', .06 * o.door1); if (o.door2) glowAt(e, D2[0] + 45, D2[1] + 100, 230, 'rgba(255,190,100,A)', .06 * o.door2);
        if (o.smoke) for (const [cx, cy] of CHIM) for (let k = 0; k < 6; k++) { const ph = (t * .22 + k / 6) % 1; e.fillStyle = `rgba(255,255,255,${o.smoke * .2 * Math.sin(ph * Math.PI)})`; e.beginPath(); e.arc(cx + ph * 110 + Math.sin(k * 2 + t) * 10, cy - ph * 230, 20 + ph * 42, 0, TAU); e.fill(); }
        if (o.em2) o.em2(e); },
      3: e => {
        if (fire > 0) { glowAt(e, PX, GY - 60, 560 * (.5 + .5 * fire), 'rgba(255,130,50,A)', (cold ? .3 : .26) * fire * fl); for (let i = 0; i < 9; i++) { const fx = PX + (i - 4) * 27, h = (58 + 44 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 4.1 + i)) * fire * (1 - Math.abs(i - 4) * .1); e.fillStyle = 'rgba(255,170,60,.85)'; e.beginPath(); e.moveTo(fx - 20, GY - 2); e.quadraticCurveTo(fx - 16, GY - h * .5, fx + Math.sin(t * 7 + i) * 8, GY - h); e.quadraticCurveTo(fx + 16, GY - h * .5, fx + 20, GY - 2); e.closePath(); e.fill(); e.fillStyle = 'rgba(255,236,170,.9)'; e.beginPath(); e.moveTo(fx - 9, GY - 2); e.quadraticCurveTo(fx, GY - h * .7, fx + 9, GY - 2); e.closePath(); e.fill(); } }
        if (o.soup) { e.fillStyle = `rgba(255,206,120,${.35 + .5 * o.soup})`; e.beginPath(); e.ellipse(PX, GY - 189, 92, 7 + 6 * o.soup, 0, 0, TAU); e.fill(); glowAt(e, PX, GY - 200, 130 + 90 * o.soup, 'rgba(255,200,110,A)', .2 * o.soup); }
        if (o.stoneIn) { e.fillStyle = `rgba(255,250,235,${.14 * o.stoneIn})`; e.beginPath(); e.ellipse(PX, GY - 70, 40, 26, -.12, 0, TAU); e.fill(); glowAt(e, PX, GY - 70, 150, 'rgba(255,244,220,A)', .03 * o.stoneIn); }
        if (o.steam) for (let k = 0; k < 9; k++) { const ph = (t * .3 + k / 9) % 1; e.fillStyle = `rgba(255,246,228,${o.steam * .085 * Math.sin(ph * Math.PI)})`; e.beginPath(); e.arc(PX + Math.sin(k * 2.3 + t * .8) * 34 * ph + ph * ph * 150 * (o.drift || .25), GY - 200 - ph * 300, 18 + ph * 52, 0, TAU); e.fill(); }
        if (o.em3) o.em3(e); },
      4: e => { for (const lx of LAMPS) { const a = lamps * (.88 + .12 * Math.sin(t * 9 + lx) * Math.sin(t * 3.3 + lx)); if (a <= 0) continue; glowAt(e, lx, 246, 230, 'rgba(255,190,100,A)', .55 * a); e.fillStyle = `rgba(255,226,160,${a})`; e.beginPath(); e.roundRect(lx - 22, 216, 44, 60, 8); e.fill(); } } } });
}
function road(c, t, key, camX, o = {}) {
  const L = LAD[key], cold = key === 'cold', sx = o.sunx ?? 1300, sy = cold ? 330 : 400;
  drawStack(c, ROAD, { key, L, camX, light: [sx, sy + 60, 1100], emitBack: e => { e.fillStyle = cold ? '#ffffff' : '#fff3d0'; e.beginPath(); e.arc(sx - camX * .06, sy, cold ? 54 : 78, 0, TAU); e.fill(); }, dyn: { 3: o.figs }, emitAt: { 3: o.em3 } });
}
// ---------- the shots ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const ALLW = () => 1, stir = (c3, t, ra, sp = 3) => { const h = hand(TX, GY, TR.s, -1, ra); c3.lineWidth = 9; c3.lineCap = 'round'; c3.beginPath(); c3.moveTo(h[0], h[1]); c3.lineTo(PX + Math.cos(t * sp) * 44, GY - 176 + Math.sin(t * sp) * 5); c3.stroke(); };
const stirRa = (t, sp = 3) => .5 + .08 * Math.sin(t * sp);
const fly = (c, name, t, a, from, s = 1, d = .75, lift = 170) => { if (t < a || t > a + d) return; const p = arc(from, MOUTH, ss(seg(t, a, a + d)), lift); ITEM[name](c, p[0], p[1], s); };
const splash = (e, t, a) => { const k = seg(t, a, a + .5); if (k <= 0 || k >= 1) return; for (let i = 0; i < 7; i++) { const an = -Math.PI * (.15 + i * .117), r = k * 90; e.fillStyle = `rgba(255,250,235,${(1 - k) * .9})`; e.beginPath(); e.arc(PX + Math.cos(an) * r, GY - 196 + Math.sin(an) * r + k * k * 60, 7 * (1 - k * .5), 0, TAU); e.fill(); } };
// --- the hook: the feast, the stone, the stranger, the pot ---
{ const crowd = (c3, t) => { P(c3, WOM, 690, { raise: .5 + .2 * Math.sin(t * 5) }); P(c3, GI, 810, { raise: .6 }); P(c3, MAN, 1310, { dir: -1, raise: .45 + .2 * Math.sin(t * 4 + 1) }); P(c3, BOY, 560, { raise: .3 }); P(c3, MAN2, 1460, { dir: -1 }); };
  const base = { pot: 1, fire: 1, steam: 1, soup: 1, win: ALLW, far: 1 }, drop = tm('h1') + 1.55;
  shot(0, [[1.22, 960, 640], [1.5, 980, 660]], (c, t, camX) => square(c, t, 'warm', camX, { ...base, figs: c3 => { crowd(c3, t); P(c3, TR, TX, { dir: -1, raise: stirRa(t) }); stir(c3, t, stirRa(t)); } }));
  shot(drop - .1, [[2.5, PX, 640], [2.9, PX, 690]], (c, t, camX) => { const k = eio(seg(t, drop + .25, drop + .8)); square(c, t, 'warm', camX, { ...base, steam: .5, figs: c3 => { P(c3, TR, TX, { dir: -1, raise: .9 }); if (k < 1) ITEM.stone(c3, 952, lerp(597, GY - 190, k), 1.1); }, em3: e => { glowAt(e, 952, lerp(597, GY - 190, k), 130, 'rgba(255,250,230,A)', .07 * (1 - k)); splash(e, t, drop + .78); } }); });
  ev(drop + .78, 'plop');
  shot(tm('h2') - .1, [[2.0, TX - 30, 610], [2.25, TX - 40, 600]], (c, t, camX) => square(c, t, 'warm', camX, { ...base, figs: c3 => { P(c3, TR, TX, { dir: -1, raise: stirRa(t), head: -.06 }); stir(c3, t, stirRa(t)); } }));
  const a3 = tm('h3') - .1;
  shot(a3, [[1.75, PX, 640], [2.05, PX, 660]], (c, t, camX) => square(c, t, 'warm', camX, { ...base, figs: c3 => { P(c3, WOM, 690, { raise: .8 }); P(c3, MAN, 1310, { dir: -1, raise: .8 }); fly(c3, 'carrot', t, a3 + .4, [760, 600]); fly(c3, 'onion', t, a3 + 1.0, [1230, 600]); fly(c3, 'cabbage', t, a3 + 1.6, [760, 600]); fly(c3, 'potato', t, a3 + 2.2, [1230, 600]); }, em3: e => { for (const k of [.4, 1.0, 1.6, 2.2]) splash(e, t, a3 + k + .72); } }));
  for (const k of [.4, 1.0, 1.6, 2.2]) ev(a3 + k + .72, 'plop'); }
// --- the road and the village: every door shut ---
const tA = S[1], rd = t => 300 + (t - tA) * 100;
shot(tA, t => [1.18, rd(t) + 240, 600], (c, t, camX) => road(c, t, 'cold', camX, { figs: c3 => P(c3, TR, rd(t), { walk: rd(t) / 44, staff: true, stoop: .1 }, gyF(rd(t))) }));
shot(tm('a2') - .1, t => [1.85, rd(t) + 60, 620], (c, t, camX) => road(c, t, 'cold', camX, { figs: c3 => P(c3, TR, rd(t), { walk: rd(t) / 44, staff: true, stoop: .1 }, gyF(rd(t))) }));
ev(tA, 'steps', { d: tm('a3') - tA - .3 });
{ const m = t => mv(t, [[tm('a3') - .1, 60], [te('a3') + .2, 820]]);
  shot(tm('a3') - .1, [[1.1, 800, 560], [1.3, 900, 620]], (c, t, camX) => { const q = m(t); square(c, t, 'cold', camX, { smoke: 1, figs: c3 => P(c3, TR, q.x, { walk: q.walk, staff: true, stoop: .1 }) }); }); ev(tm('a3'), 'steps', { d: 3 });
  shot(tm('a4') - .08, [[1.9, 830, 610], [2.2, 840, 600]], (c, t, camX) => square(c, t, 'cold', camX, { smoke: 1, figs: c3 => P(c3, TR, 820 + Math.sin(t * 30) * 1.5, { staff: true, stoop: .1 + .14 * seg(t, tm('a4') + 1, tm('a4') + 2.4), head: .3 * seg(t, tm('a4') + 1.6, tm('a4') + 3) }) }));
  shot(tm('a4b') - .08, [[1.35, 500, 470], [1.3, 1300, 480]], (c, t, camX) => square(c, t, 'cold', camX, { smoke: 1, figs: c3 => P(c3, TR, 820, { staff: true, stoop: .15, head: -.3 }) })); }
const KX = 650;                                    // where he stands to knock at the first door
{ const m = t => mv(t, [[tm('a5') - .1, 760], [tm('a5') + .7, KX]]), kn = t => Math.max(0, Math.sin((t - tm('a5') - .7) * 16)) * seg(t, tm('a5') + .7, tm('a5') + .75) * (1 - seg(t, te('a5') + .3, te('a5') + .35));
  const door = t => eo(seg(t, tm('o1') - .35, tm('o1'))) * .9 * (1 - seg(t, te('o1') + .15, te('o1') + .3));
  const at1 = (c, t, camX) => { const q = m(t), d = door(t); square(c, t, 'cold', camX, { door1: d, figs: c3 => { if (d > .05) P(c3, OW, 468, { stoop: .16, raise: talk(t, 'o1', 1.0), head: -.1 }); P(c3, TR, q.x, { dir: -1, walk: q.walk, raise: Math.max(.55 + .25 * kn(t), talk(t, 't1', .5)) * seg(t, tm('a5') + .5, tm('a5') + .8) * (1 - seg(t, tm('o1') - .2, tm('o1') + .2)), head: seg(t, te('o1'), te('o1') + .5) * .3 }); } }); };
  shot(tm('a5') - .1, [[1.5, 600, 650], [1.7, 560, 650]], at1); for (const k of [.78, 1.17, 1.56]) ev(tm('a5') + k, 'knock');
  shot(tm('t1') - .08, [[2.1, KX - 20, 610], [2.3, KX - 20, 605]], at1);
  shot(tm('o1') - .4, [[1.9, 540, 640], [2.1, 520, 640]], at1); ev(tm('o1') - .35, 'creak'); ev(te('o1') + .22, 'slam');
  // the second, the third, the fourth
  const u = (tm('a7') - tm('a6')) / 3, a6 = tm('a6') - .1;
  shot(a6, [[1.8, 1500, 650], [1.9, 1500, 650]], (c, t, camX) => square(c, t, 'cold', camX, { door2: .8 * (1 - seg(t, a6 + .35, a6 + .5)), figs: c3 => P(c3, TR, 1400, { raise: .5 * (1 - seg(t, a6 + .3, a6 + .6)), head: .25 * seg(t, a6 + .4, a6 + .7) }) })); ev(a6 + .45, 'slam');
  shot(a6 + u, [[2.3, 258, 640], [2.4, 258, 640]], (c, t, camX) => square(c, t, 'cold', camX, { win: i => i < 2 ? 1 - seg(t, a6 + u + .3, a6 + u + .42 + i * .12) : 0, heads: () => 1 })); ev(a6 + u + .36, 'slam');
  shot(a6 + 2 * u, [[2.2, 1700, 600], [2.3, 1700, 600]], (c, t, camX) => square(c, t, 'cold', camX, { win: i => i > 1 ? 1 - seg(t, a6 + 2 * u + .25, a6 + 2 * u + .37 + (i % 3) * .1) : 0, heads: () => 1 })); ev(a6 + 2 * u + .3, 'slam');
  const sit = t => eio(seg(t, tm('a8') - .2, tm('a8') + 1.4));
  shot(tm('a7') - .1, [[1.3, 900, 620], [1.45, 900, 630]], (c, t, camX) => square(c, t, 'cold', camX, { figs: c3 => P(c3, TR, 900, { staff: true, stoop: .2, head: .35 }) }));
  shot(tm('a7b') - .1, [[2.3, 262, 640], [2.6, 262, 645]], (c, t, camX) => square(c, t, 'cold', camX, { win: i => i < 2 ? .5 : 0, heads: () => 1 }));
  shot(tm('a7b') + 1.9, [[1.25, 960, 600], [1.35, 940, 610]], (c, t, camX) => square(c, t, 'cold', camX, { win: i => .35, heads: () => 1, figs: c3 => P(c3, TR, 900, { staff: true, stoop: .2, head: .35 }) }));
  shot(tm('a8') - .1, [[1.6, 900, 680], [1.9, 900, 690]], (c, t, camX) => square(c, t, 'cold', camX, { win: i => .35 * (1 - seg(t, tm('a9'), tm('a9') + 1.5)), heads: () => 1, figs: c3 => P(c3, TR, 900, { stoop: .2 + .1 * sit(t), kneel: sit(t) * .85, head: .35 }) }));
  shot(tm('a9') - .08, [[2.2, 1700, 610], [2.4, 1690, 615]], (c, t, camX) => square(c, t, 'cold', camX, { win: i => i > 1 ? .5 * (1 - seg(t, tm('a9') + 1.2, tm('a9') + 2.2)) : 0, heads: () => 1 })); ev(tm('a9') + 1.7, 'slam'); }
// --- the turn: a fire, a pot, a stone ---
const tB = S[2];
{ const up = t => 1 - eio(seg(t, tB + .1, tB + 1.4));
  shot(tB, [[2.0, 900, 660], [2.2, 900, 600]], (c, t, camX) => square(c, t, 'cold', camX, { figs: c3 => P(c3, TR, 900, { kneel: .85 * up(t), stoop: .3 * up(t), head: .35 * up(t) - .1 * (1 - up(t)) }) }));
  const fire = t => eo(seg(t, tm('b2') + 1.0, tm('b2') + 2.2)) * .8, potk = t => seg(t, tm('b3') + .2, tm('b3') + 1.1), w = t => mv(t, [[tm('b2') - .2, 900], [tm('b2') + .5, TX]]);
  const kn = t => env(t, tm('b2') + .5, tm('b2') + 2.3, .4, .4) * .7;
  const cook = (c, t, camX, o = {}) => { const q = w(t), held = t > tm('b4') + 1.7 && t < tm('b6') + 1.0, fall = eio(seg(t, tm('b6') + 1.0, tm('b6') + 1.45)), ra = t > tm('b7') - .3 ? stirRa(t, 2.2) : Math.max(kn(t) * .8, pulse(t, tm('b3'), tm('b3') + 1.4) * .7, seg(t, tm('b4') + 1.2, tm('b4') + 1.8) * .9 * (1 - seg(t, tm('b6') + 1.5, tm('b6') + 1.9)));
    const hp = hand(TX, GY, TR.s, -1, .9), sy = lerp(hp[1], GY - 190, fall), sh = held || (fall > 0 && fall < 1);
    square(c, t, 'cold', camX, { logs: 1, pot: potk(t), fire: fire(t), steam: seg(t, tm('b7'), tm('b7') + 2) * .7, soup: .1 * seg(t, tm('b3') + 1, tm('b3') + 2), win: o.win, heads: () => 1,
      figs: c3 => { P(c3, TR, q.x, { dir: q.d > 0 ? 1 : -1, walk: q.walk, kneel: kn(t), raise: ra, head: held ? -.1 : 0 }); if (t > tm('b7') - .3) stir(c3, t, ra, 2.2); if (sh) ITEM.stone(c3, hp[0], sy, 1); },
      em3: e => { if (sh) glowAt(e, hp[0], sy, 120, 'rgba(255,250,230,A)', .07); splash(e, t, tm('b6') + 1.42); } }); };
  shot(tm('b2') - .2, [[1.4, 1000, 660], [1.7, 980, 720]], cook); ev(tm('b2') + 1.0, 'fire');
  shot(tm('b3') - .08, [[1.75, PX + 30, 700], [1.6, PX + 50, 660]], cook); ev(tm('b3') + .9, 'pour');
  shot(tm('b4') - .08, [[1.9, TX - 20, 600], [2.3, TX - 90, 590]], cook); ev(tm('b4') + 1.75, 'shimmer');
  shot(tm('b5') - .1, [[3.3, 952, 597], [3.8, 952, 597]], cook);
  shot(tm('b6') - .08, [[1.9, PX + 20, 650], [2.1, PX, 690]], cook); ev(tm('b6') + 1.42, 'plop');
  shot(tm('b7') - .08, [[1.5, 1040, 640], [1.7, 1050, 630]], cook);
  shot(tm('b8') - .08, [[1.35, 1000, 620], [1.12, 960, 580]], (c, t, camX) => cook(c, t, camX, { win: i => i === 0 ? seg(t, te('b8') - .6, te('b8') + .2) : 0 })); }
// --- the little girl and the carrot ---
const tC = S[3], GX = 800;
const st = { pot: 1, logs: 1, fire: .85, steam: .8, heads: () => 1 };
{ const wC = (t, i) => i === 0 ? 1 : i === 1 ? seg(t, tm('c1') + .5, tm('c1') + .7) : i === 2 ? seg(t, tm('c1') + 1.25, tm('c1') + 1.45) : i === 3 ? seg(t, tm('c2') + 1, tm('c2') + 1.3) : seg(t, tm('t2'), tm('t2') + 1);
  const g = t => mv(t, [[tm('c2') - .1, 500], [te('c2') + .2, GX], [tm('c4') + .1, GX], [tm('c4') + 1.0, 500], [tm('c4') + 1.35, 500], [te('c4') - .3, GX]]), has = t => t > tm('c4') + 1.1 && t < tm('c5') + .15;
  const d1 = t => Math.max(env(t, tm('c2') - .2, te('c2') + .6, .3, .5), env(t, tm('c4') + .6, tm('c4') + 1.7, .3, .3)) * .9;
  const sip = t => env(t, tm('c3') + .2, te('t3') - .2, .5, .5), sip2 = t => env(t, tm('c6') + .9, te('c6') + .1, .4, .3);
  const trO = t => { const s1 = Math.max(sip(t), sip2(t)); return { dir: -1, raise: Math.max(stirRa(t, 2.2) * (1 - s1), s1 * 1.25, talk(t, 't2', .95), talk(t, 't4', .7)), raise2: talk(t, 't2', .8), head: -.08 * s1 + .12 * env(t, tm('t4'), te('t4'), .4, .4) + .12 * pulse(t, te('c6') - .7, te('c6') + .1), stoop: env(t, tm('t4'), te('t4'), .5, .5) * .14 }; };
  const giO = t => { const q = g(t); return { x: q.x, o: { dir: q.d < 0 ? -1 : 1, walk: q.walk != null ? q.x / 26 : null, raise: Math.max(talk(t, 'g1', .8), talk(t, 'g2', .5), has(t) ? .8 : 0), head: q.walk == null ? -.22 : 0 } }; };
  const sc = (c, t, camX, o = {}) => { const gi = giO(t), tr = trO(t), s1 = Math.max(sip(t), sip2(t)), ghost = env(t, tm('t4') + 1.0, te('t4') + .3, .3, .4), ca = tm('c5') + .1;
    square(c, t, 'cold', camX, { ...st, soup: .15 + .15 * seg(t, ca + .7, ca + 1.2), win: i => wC(t, i), door1: d1(t), far: .25 * seg(t, tm('c4'), te('c4')),
      figs: c3 => { P(c3, TR, TX, tr); if (s1 < .3) stir(c3, t, tr.raise, 2.2); else { const h = hand(TX, GY, TR.s, -1, tr.raise); c3.lineWidth = 9; c3.beginPath(); c3.moveTo(h[0], h[1]); c3.lineTo(h[0] + 26, h[1] - 60); c3.stroke(); c3.beginPath(); c3.arc(h[0] + 28, h[1] - 66, 15, 0, TAU); c3.fill(); }
        P(c3, GI, gi.x, gi.o); if (has(t)) { const h = hand(gi.x, GY, GI.s, gi.o.dir, .8); ITEM.carrot(c3, h[0], h[1] - 22, .8); } fly(c3, 'carrot', t, ca, hand(GX, GY, GI.s, 1, .8), 1, .7, 150); if (ghost > 0) { c3.save(); c3.globalAlpha *= ghost; ITEM.carrot(c3, PX - 10, 520 + Math.sin(t * 3) * 8, 1.5); c3.restore(); } },
      em3: e => { splash(e, t, ca + .68); if (ghost > 0) glowAt(e, PX - 10, 520, 190, 'rgba(255,200,120,A)', .1 * ghost); } }); };
  shot(tC, [[2.2, 262, 640], [2.4, 262, 640]], sc); ev(tm('c1') + .5, 'shutter'); ev(tm('c1') + 1.25, 'shutter');
  shot(tm('c1') + 1.1, [[2.7, 1700, 650], [2.8, 1700, 650]], sc);
  shot(tm('c2') - .1, t => [1.6, clamp(g(t).x + 150, 600, 900), 690], sc); ev(tm('c2') - .2, 'creak'); ev(tm('c2'), 'steps', { d: 1.5, fast: 1 });
  shot(tm('g1') - .08, [[2.5, GX + 10, 730], [2.7, GX + 10, 725]], sc);
  shot(tm('t2') - .08, [[1.85, TX - 40, 610], [2.0, TX - 40, 600]], sc);
  shot(tm('g2') - .08, [[2.7, GX + 10, 725], [2.9, GX + 10, 722]], sc);
  shot(tm('c3') - .08, [[1.9, TX - 60, 610], [2.3, TX - 70, 590]], sc); ev(tm('c3') + .8, 'sip');
  shot(tm('t4') - .08, [[1.5, 960, 650], [1.65, 950, 640]], sc); ev(tm('t4') + 1.0, 'shimmer');
  shot(tm('c4') - .08, t => [1.7, clamp(g(t).x + 100, 560, 900), 700], sc); ev(tm('c4') + .1, 'steps', { d: 2.3, fast: 1 });
  shot(tm('c5') - .08, [[2.0, PX - 30, 670], [2.2, PX, 690]], sc); ev(tm('c5') + .78, 'plop');
  shot(tm('c6') - .08, [[1.5, 980, 650], [1.6, 1000, 640]], sc); ev(tm('c6') + 1.2, 'sip');
  shot(tm('t4b') - .08, [[2.0, TX - 40, 610], [2.2, TX - 40, 600]], sc); }
// --- the neighbours: onions, a cabbage, potatoes, beans, salt, and the bread ---
const tD = S[4];
// who brings what: [preset, where they stand, side they come from, when they arrive, what, when it flies]
const GIVE = [[WOM, 700, -1, tm('d2') + .6, 'cabbage', tm('d3') + .25, 1], [MAN2, 1420, 1, tm('d3'), 'potato', tm('d4') + .1, .9], [BOY, 1640, 1, tm('d4') - .3, 'beans', tm('d5') + .3, 1], [WOM2, 1530, 1, tm('d5') - .2, 'salt', tm('d6') + .15, 1]];
const EXTRA = [[MAN, 310, -1, 0, 'onion'], [WOM, 1750, 1, .5, 'potato'], [MAN2, 1860, 1, 1.4, 'cabbage']];
const soupD = t => .3 + .1 * seg(t, te('d2') - .2, te('d2')) + .1 * seg(t, tm('d3'), te('d3')) + .1 * seg(t, tm('d4'), te('d4')) + .1 * seg(t, tm('d5'), te('d5')) + .1 * seg(t, tm('d6'), te('d6')) + .2 * seg(t, tm('d6b'), te('d6c'));
{ const man = t => mv(t, [[tD, 1700], [tm('d1') + 1.2, 1320], [tm('d2') - .1, 1320], [tm('d2') + .9, 1560], [tm('d2') + 1.2, 1560], [te('d2') - .7, 1300]]), mHas = t => t > tm('d2') + 1.0 && t < te('d2') - .45, oa = te('d2') - .45;
  const old = t => mv(t, [[tm('d7') + 1.0, 452], [tm('d8') + .2, 470], [te('d8') - .9, 530]]), d1 = t => seg(t, tm('d7') + .3, tm('d7') + .9);
  const sd = (key, o = {}) => (c, t, camX) => { const m = man(t), ow = old(t), warm = key === 'warm';
    square(c, t, key, camX, { ...st, fire: 1, steam: .8 + .2 * soupD(t), drift: o.drift, soup: soupD(t), win: ALLW, far: .3 + .7 * seg(t, tm('d2'), tm('d6c')), door1: d1(t), door2: env(t, tm('d2') + .6, te('d2') - .2, .3, .5) * .9, lamps: 0,
      figs: c3 => { const talkR = Math.max(talk(t, 't5', .7), 0);
        P(c3, TR, TX, { dir: -1, raise: Math.max(stirRa(t, 2.4), talkR), raise2: talk(t, 't5', .5), head: .1 * env(t, tm('t5') + 1.6, te('t5'), .4, .4) }); stir(c3, t, Math.max(stirRa(t, 2.4), talkR), 2.4);
        P(c3, GI, GX - 10, { raise: .3 + .15 * Math.sin(t * 4), head: -.2 });
        P(c3, MAN, m.x, { dir: m.d > 0 ? 1 : -1, walk: m.walk, raise: mHas(t) ? .7 : t > oa && t < oa + .5 ? .9 : 0 }); if (mHas(t)) { const h = hand(m.x, GY, MAN.s, m.d > 0 ? 1 : -1, .7); ITEM.onion(c3, h[0], h[1] - 20, .8); } fly(c3, 'onion', t, oa, hand(1300, GY, MAN.s, -1, .8), 1, .7, 190);
        for (const [pre, x, side, ta, it, tf, sc_] of GIVE) { if (t < ta) continue; const q = mv(t, [[ta, side < 0 ? -160 : 2080], [ta + (tf - ta) * .8, x]]), dir = -side, hh = t < tf; P(c3, pre, q.x, { dir, walk: q.walk, raise: hh ? .7 : .25 + .1 * Math.sin(t * 3 + x) }); if (hh) { const h = hand(q.x, GY, pre.s, dir, .7); ITEM[it](c3, h[0], h[1] - 20, .7 * sc_); } fly(c3, it, t, tf, hand(x, GY, pre.s, dir, .7), sc_, .7, 200); }
        EXTRA.forEach(([pre, x, side, dl, it]) => { const ta = tm('d6b') + dl; if (t < ta) return; const q = mv(t, [[ta, side < 0 ? -160 : 2080], [ta + 2.2, x]]), dir = -side, h = hand(q.x, GY, pre.s, dir, .7); P(c3, pre, q.x, { dir, walk: q.walk, raise: .7 }); ITEM[it](c3, h[0], h[1] - 20, .7); });
        if (t > tm('d7') + .6) { P(c3, OW, ow.x, { walk: ow.walk, stoop: .16, raise: .55, raise2: .2 }); const h = hand(ow.x, GY, OW.s, 1, .55, 0, .16); ITEM.bread(c3, h[0] + 6, h[1] - 26, .95); } },
      em3: e => { splash(e, t, oa + .68); for (const g of GIVE) splash(e, t, g[5] + .68); if (t > tm('d7') + .6) { const h = hand(ow.x, GY, OW.s, 1, .55, 0, .16); glowAt(e, h[0] + 6, h[1] - 26, 150, 'rgba(255,214,140,A)', .08); } } }); };
  shot(tD, [[1.12, 960, 600], [1.25, 1000, 620]], sd('cold')); ev(tD + .2, 'shutter'); ev(tD + .7, 'shutter');
  shot(tm('t5') - .08, [[1.85, TX - 40, 610], [2.0, TX - 40, 600]], sd('cold'));
  shot(tm('t5') + 1.65, [[1.5, 1150, 650], [1.6, 1180, 650]], sd('cold'));
  shot(tm('d2') - .1, t => [1.55, clamp(man(t).x - 60, 1100, 1400), 680], sd('warm'), .8); ev(tm('d2'), 'steps', { d: 2.2, fast: 1 }); ev(oa + .68, 'plop');
  shot(tm('d3') - .08, [[1.75, 850, 660], [1.9, 880, 670]], sd('warm')); shot(tm('d4') - .08, [[1.85, 1110, 660], [2.0, 1080, 670]], sd('warm')); shot(tm('d5') - .08, [[1.7, 1300, 680], [1.9, 1150, 680]], sd('warm')); shot(tm('d6') - .08, [[1.9, 1150, 660], [2.3, 1000, 670]], sd('warm'));
  for (const g of GIVE) ev(g[5] + .68, 'plop');
  shot(tm('d6b') - .08, [[1.2, 960, 620], [1.12, 960, 600]], sd('warm')); ev(tm('d6b'), 'steps', { d: 4 }); shot(tm('d6c') - .08, [[1.6, 600, 660], [1.4, 760, 650]], sd('warm'));
  shot(tm('d7') - .08, [[1.9, 480, 650], [2.2, 470, 640]], sd('warm')); ev(tm('d7') + .3, 'creak');
  shot(tm('d8') - .08, t => [1.75, clamp(old(t).x + 60, 500, 700), 660], sd('warm')); shot(te('d8') - 1.3, [[2.6, 610, 640], [2.9, 620, 650]], sd('warm')); ev(te('d8') - 1.2, 'shimmer');
  shot(tm('d9') - .08, [[2.1, PX, 660], [2.3, PX, 620]], sd('warm')); shot(tm('d9') + 1.3, [[1.5, 1000, 520], [1.12, 1000, 500]], sd('warm', { drift: 1.4 })); }
// --- the feast ---
const tE = S[5];
{ const lampK = t => eo(seg(t, tm('e2') + 1.5, tm('e2') + 2.3)), tb = t => mv(t, [[tm('e2') - .1, 2100], [tm('e2') + 1.4, 1420]]);
  const FOLK = [[BOY, 310, 1], [WOM, 430, 1], [MAN, 560, -1], [GI, 800, 1], [MAN2, 1290, 1], [WOM2, 1420, -1], [MAN, 1560, -1], [WOM, 1690, -1]];
  const feast = (c, t, camX) => { const q = tb(t), ow = 680, laugh = seg(t, tm('e3'), tm('e3') + .6);
    square(c, t, 'eve', camX, { ...st, fire: 1, steam: 1, soup: 1, win: ALLW, far: 1, door1: .9, door2: .9, lamps: lampK(t), stoneIn: env(t, tm('e4b') - .1, te('e4b') + .9, .5, .5),
      figs: c3 => { table(c3, 520, GY, 320); if (t > tm('e2') - .1) table(c3, q.x, GY - (q.walk != null ? 40 : 0), 320);
        FOLK.forEach(([pre, x, dir], i) => { if ((i === 5 || i === 7) && t < tm('e2') + 1.42) return; if (i > 3 && t < tm('e2') + 1.4) x += q.x - 1420; const ra = .55 + .25 * Math.sin(t * (4 + laugh * 4) + i * 1.7) * (.4 + .6 * laugh); P(c3, pre, x, { dir, raise: ra, head: -.1 * laugh * Math.sin(t * 8 + i), walk: i > 3 && q.walk != null ? q.walk + i : null }); bowl(c3, hand(x, GY, pre.s, dir, ra)); });
        const pour = env(t, tm('e3b') + .2, te('e3b'), .4, .4), tr = { dir: -1, raise: Math.max(.5 + .3 * pour, 0), head: -.06 }; P(c3, TR, TX, tr); const h = hand(TX, GY, TR.s, -1, tr.raise); c3.lineWidth = 9; c3.lineCap = 'round'; c3.beginPath(); c3.moveTo(h[0], h[1]); c3.lineTo(h[0] - 56, h[1] + 8); c3.stroke(); c3.beginPath(); c3.arc(h[0] - 62, h[1] + 6, 17, 0, Math.PI); c3.fill();
        const or = Math.max(.55, talk(t, 'o2', 1.0)); P(c3, OW, ow, { stoop: .12, raise: or, raise2: talk(t, 'o2', .6) }); bowl(c3, hand(ow, GY, OW.s, 1, or, 0, .12)); } }); };
  shot(tE, [[1.12, 960, 600], [1.3, 960, 630]], feast, .9); ev(tE + .2, 'cheer');
  shot(tm('e2') - .08, t => [1.6, clamp(tb(t).x - 100, 1150, 1400), 690], feast); ev(tm('e2'), 'steps', { d: 1.4 }); ev(tm('e2') + 1.4, 'thud');
  shot(tm('e2') + 1.42, [[2.4, 330, 250], [2.0, 420, 330]], feast); ev(tm('e2') + 1.6, 'shimmer');
  shot(tm('e3') - .08, [[1.75, 560, 680], [1.75, 760, 680]], feast); shot(tm('e3') + 2.1, [[1.75, 1560, 680], [1.75, 1400, 680]], feast); ev(tm('e3') + .5, 'cheer');
  shot(tm('e3b') - .08, [[1.9, 1000, 650], [2.1, 1010, 640]], feast); ev(tm('e3b') + .5, 'pour');
  shot(tm('o2') - .08, [[2.2, 710, 640], [2.4, 715, 635]], feast);
  shot(tm('e4') - .08, [[2.2, TX - 30, 600], [2.5, TX - 20, 590]], feast);
  shot(tm('e4b') - .1, [[2.3, PX, 720], [2.7, PX, 740]], feast); ev(tm('e4b') + .2, 'shimmer');
  // dawn: the stone changes hands
  const lift0 = tm('e5') + 1.2, lift1 = tm('e5') + 2.6, give1 = te('e5') - .6, gh = hand(GX - 60, GY, GI.s, 1, .8), th = hand(TX, GY, TR.s, -1, .9);
  const stoneAt = t => t < lift0 ? null : t < lift1 ? arc([PX, GY - 190], th, eio(seg(t, lift0, lift1)), 30) : arc(th, [gh[0], gh[1] - 20], eio(seg(t, lift1 + .3, give1)), 70);
  const dawn = (c, t, camX) => { const s = stoneAt(t), giv = seg(t, lift1 + .3, give1);
    square(c, t, 'warm', camX, { pot: 1, logs: 1, fire: .12, steam: .25, soup: .1, win: i => .3, far: .2,
      figs: c3 => { P(c3, TR, TX, { dir: -1, staff: t > te('t6') - .3, raise: Math.max(seg(t, lift0 - .5, lift0 + .2) * .9 * (1 - seg(t, give1, give1 + .6)), talk(t, 't6', .45)), stoop: giv * .22 * (1 - seg(t, te('t6'), te('t6') + .5)), head: giv * .12 }); P(c3, GI, GX - 60, { raise: Math.max(.8 * seg(t, lift1, lift1 + .5), 0), head: -.25 }); if (s) ITEM.stone(c3, s[0], s[1], t > give1 ? .8 : .95); },
      em3: e => { if (s) glowAt(e, s[0], s[1], 150, 'rgba(255,250,230,A)', .07); } }); };
  shot(tm('e5') - .5, [[1.3, 980, 620], [1.5, 990, 640]], dawn, 1.0); ev(lift0, 'drip'); ev(tm('e5') - .4, 'birds');
  shot(lift1 + .1, [[2.2, 920, 640], [2.8, 860, 690]], dawn); ev(give1, 'shimmer');
  shot(tm('t6') - .08, [[1.9, TX - 60, 610], [2.05, TX - 70, 605]], dawn);
  shot(tm('t6') + 1.0, [[2.6, GX - 30, 720], [2.8, GX - 30, 715]], dawn);
  // the road again
  const a6 = tm('e6') - .1, wx = t => 760 + (t - a6) * 95;
  const leave = (c, t, camX) => { const x = wx(t), gp = hand(520, gyF(520), GI.s, 1, 1.0); road(c, t, 'warm', camX, { sunx: 1400, figs: c3 => { P(c3, TR, x, { walk: x / 44, staff: true }, gyF(x)); P(c3, GI, 520, { raise: 1.0, raise2: .5 + .4 * Math.sin(t * 6) }, gyF(520)); ITEM.stone(c3, gp[0], gp[1] - 18, .8); }, em3: e => glowAt(e, gp[0], gp[1] - 18, 140, 'rgba(255,250,230,A)', .07) }); };
  shot(a6, t => [1.4, clamp(wx(t) - 60, 700, 1200), 620], leave, .5); ev(a6, 'steps', { d: 3 });
  // --- the moral ---
  shot(S[6], [[2.0, 600, 640], [2.3, 600, 640]], leave);
  shot(tm('m2') - .1, [[1.5, 960, 640], [1.15, 960, 600]], (c, t, camX) => square(c, t, 'warm', camX, { ...st, fire: 1, steam: 1, soup: 1, win: ALLW, far: 1, door1: .9, door2: .9, lamps: 1,
    figs: c3 => { table(c3, 520, GY, 320); table(c3, 1420, GY, 320); FOLK.forEach(([pre, x, dir], i) => { const ra = .55 + .15 * Math.sin(t * 4 + i * 1.7); P(c3, pre, x, { dir, raise: ra }); bowl(c3, hand(x, GY, pre.s, dir, ra)); }); P(c3, OW, 680, { stoop: .12, raise: .6 }); } }), .8); }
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
  strip(ctx, 84, 100, 'Stone Soup', 46, tk(0), {}); strip(ctx, 84, 172, 'an old folk tale from Europe', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(84, 212, 34, 34); ctx.restore(); }
  strip(ctx, W / 2, 846, 'Alone, each of us has a little. Together, we have a feast.', 54, seg(t, T.moral, T.moral + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 964, 'What would you have put in the pot?', 66, seg(t, T.q, T.q + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = seg(t, DUR - .55, DUR - .05); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
