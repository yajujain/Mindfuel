// "How 1 Handful of Weeds Became the Flower of Christmas": the legend of the poinsettia (Pepita and the Flores de Noche Buena, a Christmas legend from Mexico) as a paper-cut lightbox film. 1920x1080, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json), not by number.
// Two stacks: the road to the church at dusk (hills and the church, a far village, a hut with cactus, the ground, agave in front) and the inside of the church (a wall with windows cut out, an arcade, the stable and manger, the floor, a frame with lanterns).
// The Christ child is never drawn: the manger only gives light.
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 886, RED = '#c8382c';
// ---------- helpers ----------
const mv = (t, keys) => { if (t <= keys[0][0]) return { x: keys[0][1], walk: null, d: 0 }; for (let i = 0; i + 1 < keys.length; i++) if (t < keys[i + 1][0]) { const [a, x0] = keys[i], [b, x1] = keys[i + 1], x = lerp(x0, x1, (t - a) / (b - a)); return { x, walk: x0 !== x1 ? x / 40 : null, d: Math.sign(x1 - x0) }; } return { x: keys[keys.length - 1][1], walk: null, d: 0 }; };
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b)), pulse = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI);
const talk = (t, id, amp = .6) => env(t, tm(id) - .1, te(id) + .2) * (amp * .7 + amp * .3 * Math.sin(t * 7));
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
const hand = (px, gy, s, dir, ra = 0, kn = 0, lean = 0) => { const a1 = .25 + ra * 1.5 + kn * .4, a2 = .5 + ra * 1.1 + kn * .4, hx = 30 + Math.sin(a1) * 60 + Math.sin(a2) * 56, hy = -104 + Math.cos(a1) * 60 + Math.cos(a2) * 56, L = kn * .42 + lean; return [px + dir * s * (hx * Math.cos(L) - hy * Math.sin(L)), gy + s * (-150 + kn * 62 + hx * Math.sin(L) + hy * Math.cos(L))]; };
const col = (c, f, a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = c.strokeStyle = f; fn(); c.restore(); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
const flame = (e, x, y, s, t, a = 1) => { if (a <= 0) return; const f = .85 + .15 * Math.sin(t * 11 + x) * Math.sin(t * 4.3 + x * .7); glowAt(e, x, y - 8 * s, 70 * s, 'rgba(255,190,100,A)', .5 * a * f); e.fillStyle = `rgba(255,236,170,${a})`; e.beginPath(); e.moveTo(x - 6 * s, y); e.quadraticCurveTo(x - 7 * s, y - 12 * s, x + Math.sin(t * 7 + x) * 2 * s, y - 24 * s * f); e.quadraticCurveTo(x + 7 * s, y - 12 * s, x + 6 * s, y); e.closePath(); e.fill(); };
// ---------- the plant: a tall green weed whose top leaves can turn into a red star ----------
const GREEN = '#5c9a3e', GREEN2 = '#3f7430', RED1 = '#ee2a1e', RED2 = '#c2121c';
const leaf = (c, x, y, ang, len, w) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .45, -w, len, 0); c.quadraticCurveTo(len * .45, w, 0, 0); c.fill(); c.restore(); };
const ptop = (x, y, s, o = {}) => { const h = (o.h || 160) * s, l = o.lean || 0; return [x + Math.sin(l) * h, y - Math.cos(l) * h]; };
function plant(c, x, y, s, o = {}) {
  const red = clamp(o.red || 0), l = o.lean || 0, g = o.grow || 1, [tx, ty] = ptop(x, y, s, o), up = l - Math.PI / 2;
  col(c, GREEN2, 1, () => { c.lineWidth = 8 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke(); });
  col(c, GREEN, 1, () => { for (const [u, sd] of [[.3, -1], [.44, 1], [.6, -1], [.74, 1]]) leaf(c, lerp(x, tx, u), lerp(y, ty, u), up + sd * 1.0, 62 * s, 16 * s); });
  const n = 8; for (let k = 0; k < n; k++) { const a0 = up + (k - (n - 1) / 2) * .36, a1 = up + (k + .5) / n * TAU, a = lerp(a0, a1, eio(red)); col(c, mix(k % 2 ? GREEN : GREEN2, k % 2 ? RED1 : RED2, red * 1.3), 1, () => leaf(c, tx, ty, a, lerp(44, 84 * g, red) * s, lerp(12, 21 * g, red) * s)); }
  if (red > .5) { const q = (red - .5) * 2; for (let k = 0; k < 5; k++) col(c, '#ff5a3c', q, () => leaf(c, tx, ty, up + k / 5 * TAU + .3, 46 * g * s, 13 * g * s)); col(c, '#ffd84a', q, () => { for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(tx + Math.cos(k * 1.26) * 7 * s, ty + Math.sin(k * 1.26) * 7 * s, 4.5 * s, 0, TAU); c.fill(); } }); }
}
const BH = [132, 160, 188, 166, 136], BORD = [0, 4, 1, 3, 2];
const bItem = (i, x, y, s, o = {}) => [x + (i - 2) * 7 * s, y, s, { lean: (o.tilt || 0) + (i - 2) * .2 * (o.spread || 1), h: BH[i], red: o.reds ? o.reds[i] : 0, grow: o.grow }];
function bunch(c, x, y, s, o = {}) { for (const i of BORD) { if (o.n != null && i >= o.n) continue; plant(c, ...bItem(i, x, y, s, o)); } }
function bunchGlow(e, x, y, s, o, t) { if (!o.reds) return; for (const i of BORD) { const r = o.reds[i]; if (r <= 0) continue; const [px, py, ps, po] = bItem(i, x, y, s, o), [tx, ty] = ptop(px, py, ps, po); glowAt(e, tx, ty, 150 * s * (o.grow || 1), 'rgba(255,80,40,A)', .16 * r * (.9 + .1 * Math.sin(t * 5 + i))); } }
// gifts, each drawn in its own colours with its foot at (x, y)
const basket = (c, x, y, s = 1) => { col(c, '#ffa23a', 1, () => { for (const [dx, dy] of [[-16, -8], [14, -10], [0, -20]]) { c.beginPath(); c.arc(x + dx * s, y - 30 * s + dy * s, 13 * s, 0, TAU); c.fill(); } }); col(c, '#e0261c', 1, () => { c.beginPath(); c.arc(x - 2 * s, y - 34 * s, 12 * s, 0, TAU); c.fill(); }); col(c, '#9a6a34', 1, () => { c.beginPath(); c.moveTo(x - 40 * s, y - 32 * s); c.lineTo(x + 40 * s, y - 32 * s); c.lineTo(x + 28 * s, y); c.lineTo(x - 28 * s, y); c.closePath(); c.fill(); c.lineWidth = 5 * s; c.beginPath(); c.ellipse(x, y - 32 * s, 36 * s, 40 * s, 0, Math.PI, 0); c.stroke(); }); };
const candles = (c, x, y, s = 1) => col(c, '#fff4dc', 1, () => { for (const [dx, h] of [[-16, 62], [0, 78], [16, 56]]) c.fillRect(x + dx * s - 5 * s, y - h * s, 10 * s, h * s); });
const candleFl = (e, x, y, s, t) => { for (const [dx, h] of [[-16, 62], [0, 78], [16, 56]]) flame(e, x + dx * s, y - h * s - 2, s * .9, t); };
const cloth = (c, x, y, s = 1) => { ['#d6336c', '#1fa3a3', '#ffd23a', '#d6336c', '#7a4fd0'].forEach((f, k) => col(c, f, 1, () => c.fillRect(x - 40 * s, y - (k + 1) * 9 * s, 80 * s, 9 * s))); };
const GIFT = { basket, candles, cloth };
// character presets
const PEP = { s: .86, robe: true, braid: true }, PED = { s: .92, brim: true }, MAN = { s: 1.1, brim: true, beard: true }, WOM = { s: 1.02, robe: true, veil: true }, WOM2 = { s: 1.0, robe: true, tiara: true }, OLD = { s: 1.04, hat: true, beard: true, cloak: true }, MAN2 = { s: 1.12, brim: true };
const P = (c, pre, x, o = {}, gy = GY) => person(c, x, gy, pre.s, { ...pre, ...o });
// ---------- the road ----------
const hills = x => { x.beginPath(); x.moveTo(X(-260), H); [[-260, 540], [40, 430], [250, 520], [520, 370], [820, 540], [1080, 470], [1380, 560], [1700, 430], [1980, 530], [2180, 470]].forEach(([a, b]) => x.lineTo(X(a), b)); x.lineTo(X(2180), H); x.closePath(); x.fill(); };
const CH = [1500, 392];                    // the bell in the church tower
const cactus = (x, px, by, h, arms = true) => { x.lineCap = 'round'; x.lineWidth = 44; x.beginPath(); x.moveTo(X(px), by); x.lineTo(X(px), by - h); x.stroke(); if (arms) { x.lineWidth = 30; x.beginPath(); x.moveTo(X(px), by - h * .42); x.lineTo(X(px) - 62, by - h * .42); x.lineTo(X(px) - 62, by - h * .78); x.stroke(); x.beginPath(); x.moveTo(X(px), by - h * .56); x.lineTo(X(px) + 58, by - h * .56); x.lineTo(X(px) + 58, by - h * .92); x.stroke(); } };
const agave = (x, px, by, r, R) => { for (let k = 0; k < 9; k++) { const a = -Math.PI + (k + .5) / 9 * Math.PI, l = r * (.75 + R() * .4); x.beginPath(); x.moveTo(X(px) - 22, by); x.quadraticCurveTo(X(px) + Math.cos(a) * l * .5, by + Math.sin(a) * l * .7, X(px) + Math.cos(a) * l, by + Math.sin(a) * l); x.quadraticCurveTo(X(px) + Math.cos(a) * l * .4 + 16, by + Math.sin(a) * l * .5, X(px) + 22, by); x.closePath(); x.fill(); } };
const HUT = [70, 430, 612], HW = [300, 668, 70, 70], HD = [130, 690, 84, 150];
const ROAD = makeStack([
  x => { hills(x); x.fillRect(X(1468), 356, 66, 340); x.beginPath(); x.moveTo(X(1458), 360); x.lineTo(X(1501), 262); x.lineTo(X(1544), 360); x.closePath(); x.fill(); x.fillRect(X(1498), 226, 7, 44); x.fillRect(X(1486), 238, 31, 7);
    x.fillRect(X(1534), 478, 190, 220); x.beginPath(); x.moveTo(X(1526), 482); x.lineTo(X(1629), 420); x.lineTo(X(1734), 482); x.closePath(); x.fill();
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(X(1486), 420); x.lineTo(X(1486), 388); x.arc(X(1501), 388, 15, Math.PI, 0); x.lineTo(X(1516), 420); x.closePath(); x.fill(); x.globalCompositeOperation = 'source-over'; },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), 676 - 70 * Math.exp(-(((px - 1480) / 420) ** 2))); x.lineTo(LW, H); x.closePath(); x.fill();
    const R = mulberry(41); for (let k = 0; k < 9; k++) { const px = 1160 + k * 74, w = 56 + R() * 20, top = 566 + Math.abs(k - 4) * 9 + R() * 12; x.fillRect(X(px), top, w, 90); x.fillRect(X(px) - 6, top - 6, w + 12, 10); } },
  x => { x.fillRect(0, 826, LW, H); const R = mulberry(43); for (let px = -260; px < 2200; px += 46) { x.beginPath(); x.ellipse(X(px) + 23, 826, 27, 16 + R() * 16, 0, Math.PI, 0); x.fill(); }
    x.fillRect(X(HUT[0]), HUT[2], HUT[1] - HUT[0], H); x.fillRect(X(HUT[0]) - 22, HUT[2] - 16, HUT[1] - HUT[0] + 44, 26); for (let k = 0; k < 5; k++) x.fillRect(X(HUT[0]) + 30 + k * 72, HUT[2] + 16, 16, 12);
    cactus(x, 760, 830, 250); cactus(x, 1030, 830, 170, false); cactus(x, 1088, 830, 120, false); cactus(x, 1760, 830, 280); cactus(x, 1960, 830, 150, false); },
  x => { x.fillRect(0, 880, LW, H); },
  x => { const R = mulberry(27); agave(x, -150, H + 20, 330, R); agave(x, 2090, H + 20, 350, R); agave(x, 40, H + 40, 170, R); agave(x, 1900, H + 40, 180, R);
    x.lineWidth = 8; x.lineCap = 'round'; for (let k = 0; k < 60; k++) { const px = R() < .5 ? -260 + R() * 420 : 1760 + R() * 420, h = 30 + R() * 60; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 30), H - h * .6, X(px + (R() - .5) * 70), H - h); x.stroke(); } },
]);
// ---------- the church ----------
const MX = 1400, PLY = GY - 34, WINS = [[250, 300, 150, 360], [770, 300, 150, 360], [2010, 300, 150, 360]], COLS = [-200, 510, 1045, 1755, 2150], LAMPS = [330, 1600], STICKS = [1160, 1688];
const SCONCE = [[510, 450], [1045, 450], [1755, 450]];
const CHURCH = makeStack([
  x => { x.fillRect(0, 0, LW, H); x.globalCompositeOperation = 'destination-out'; for (const [a, top, w, h] of WINS) { x.beginPath(); x.moveTo(X(a) - w / 2, top + h); x.lineTo(X(a) - w / 2, top); x.arc(X(a), top, w / 2, Math.PI, 0); x.lineTo(X(a) + w / 2, top + h); x.closePath(); x.fill(); } x.beginPath(); x.arc(X(MX), 232, 96, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over';
    for (const [a, top, w, h] of WINS) { x.fillRect(X(a) - 4, top - w / 2, 8, h + w / 2); x.fillRect(X(a) - w / 2, top + h * .4, w, 8); } for (let k = 0; k < 4; k++) { x.save(); x.translate(X(MX), 232); x.rotate(k * Math.PI / 4); x.fillRect(-98, -4, 196, 8); x.restore(); } x.beginPath(); x.arc(X(MX), 232, 22, 0, TAU); x.fill(); },
  x => { x.fillRect(0, 0, LW, 150); for (const cx of COLS) { x.fillRect(X(cx) - 34, 0, 68, H); x.fillRect(X(cx) - 50, 150, 100, 26); x.fillRect(X(cx) - 50, 820, 100, 80); x.fillRect(X(cx) - 44, 462, 88, 10); }
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i + 1 < COLS.length; i++) { const a = COLS[i] + 34, b = COLS[i + 1] - 34; x.beginPath(); x.ellipse(X((a + b) / 2), 152, (b - a) / 2, 112, 0, Math.PI, 0); x.fill(); } x.globalCompositeOperation = 'source-over'; },
  x => { x.fillRect(X(1120), PLY, 620, H); x.fillRect(X(1090), PLY + 18, 680, H);
    for (const d of [-1, 1]) x.fillRect(X(MX + d * 200) - 11, 470, 22, PLY - 470); x.beginPath(); x.moveTo(X(MX - 262), 488); x.lineTo(X(MX), 352); x.lineTo(X(MX + 262), 488); x.closePath(); x.fill();
    for (let k = 0; k < 26; k++) { x.beginPath(); x.moveTo(X(MX - 262 + k * 20.2), 486); x.lineTo(X(MX - 252 + k * 20.2), 510); x.lineTo(X(MX - 242 + k * 20.2), 486); x.closePath(); x.fill(); }
    x.lineWidth = 14; x.lineCap = 'round'; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(X(MX + d * 72), PLY - 96); x.lineTo(X(MX - d * 56), PLY - 4); x.stroke(); }
    x.beginPath(); x.moveTo(X(MX - 96), PLY - 108); x.lineTo(X(MX + 96), PLY - 108); x.lineTo(X(MX + 70), PLY - 56); x.lineTo(X(MX - 70), PLY - 56); x.closePath(); x.fill();
    x.lineWidth = 5; const R = mulberry(5); for (let k = 0; k < 16; k++) { const px = MX - 86 + k * 11.5; x.beginPath(); x.moveTo(X(px), PLY - 106); x.lineTo(X(px + (R() - .5) * 26), PLY - 122 - R() * 16); x.stroke(); }
    for (const cx of STICKS) { x.fillRect(X(cx) - 5, PLY - 200, 10, 200); x.fillRect(X(cx) - 24, PLY - 12, 48, 12); x.fillRect(X(cx) - 18, PLY - 206, 36, 8); x.fillRect(X(cx) - 6, PLY - 250, 12, 46); } },
  x => { x.fillRect(0, 880, LW, H); },
  x => { for (const [px, w] of [[-270, 190], [2000, 190]]) { x.fillRect(X(px), 0, w, H); x.fillRect(X(px) - 24, 0, w + 48, 60); x.fillRect(X(px) - 24, H - 90, w + 48, 90); }
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 56); for (let px = -260; px < 2200; px += 240) x.quadraticCurveTo(X(px) + 120, 128, X(px) + 240, 56); x.lineTo(LW, 0); x.closePath(); x.fill();
    for (const lx of LAMPS) { x.fillRect(X(lx) - 3, 0, 6, 212); x.beginPath(); x.roundRect(X(lx) - 30, 208, 60, 76, 12); x.fill(); x.fillRect(X(lx) - 38, 204, 76, 8); x.fillRect(X(lx) - 20, 284, 40, 8); } },
]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  dusk: { sky: ['#ee8d5c', '#ffe6ae'], layers: ['#dba27c', '#bb7458', '#8a473a', '#522622', '#1c0c0a'], fig: { 3: '#35150f', 2: '#5a2a1e' }, light: 'rgba(255,240,200,1)', rim: 'rgba(255,240,206,.95)', glow: .8, blur: BL },
  day: { sky: ['#7fbde8', '#fdf0cc'], layers: ['#a9c6b4', '#8cb184', '#b98a58', '#6e4426', '#22140a'], fig: { 3: '#3a2212', 2: '#5a3a1e' }, light: 'rgba(255,250,228,1)', rim: 'rgba(255,250,232,.95)', glow: .9, blur: BL },
  eve: { sky: ['#35286c', '#e58e6c'], layers: ['#c08fa6', '#74508a', '#4b3168', '#24163c', '#0c0718'], fig: { 3: '#170d2a', 2: '#33214e' }, light: 'rgba(255,214,150,1)', rim: 'rgba(255,226,190,.92)', glow: .85, blur: BL },
  nave: { sky: ['#2b2f86', '#8a66b8'], layers: ['#d99a58', '#b06c36', '#7a3c1a', '#4a2110', '#180a05'], fig: { 3: '#2c1209', 2: '#643218' }, light: 'rgba(255,226,160,1)', rim: 'rgba(255,238,200,.95)', glow: 1, blur: BL },
};
for (const k of ['dusk', 'day', 'eve']) ladderOf(ROAD, k, LAD[k]); ladderOf(CHURCH, 'nave', LAD.nave);
// road: o = { figs(c3), mid(c2), em3(e), em2(e), bell 0..1, win 0..1 (the hut window), far 0..1 (lit windows in the village), star 0..1 }
function road(c, t, key, camX, o = {}) {
  const L = LAD[key], eve = key === 'eve', sx = key === 'day' ? 1180 : 960, sy = key === 'day' ? 250 : eve ? 200 : 452, sr = key === 'day' ? 60 : eve ? 38 : 84;
  drawStack(c, ROAD, { key, L, camX, light: [sx, sy + 60, 1150],
    emitBack: e => { glowAt(e, sx - camX * .06, sy, sr * 4, 'rgba(255,244,210,A)', .5); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx - camX * .06, sy, sr, 0, TAU); e.fill();
      if (eve || o.star) { const R = mulberry(31), a0 = eve ? 1 : o.star; for (let k = 0; k < 60; k++) { const a = .35 + R() * .5 * (.7 + .3 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,244,220,${a * .8 * a0})`; e.beginPath(); e.arc(R() * W, R() * 300, 1.3 + R() * 2, 0, TAU); e.fill(); } } },
    dyn: { 2: c2 => { col(c2, 'rgba(0,0,10,.3)', 1, () => c2.fillRect(HD[0], HD[1], HD[2], HD[3])); if (o.win) col(c2, '#ffd27a', o.win, () => c2.fillRect(HW[0], HW[1], HW[2], HW[3])); else col(c2, 'rgba(0,0,10,.3)', 1, () => c2.fillRect(HW[0], HW[1], HW[2], HW[3])); if (o.mid) o.mid(c2); }, 3: o.figs },
    emitAt: { 0: e => { const b = o.bell || 0; if (b > 0) { glowAt(e, CH[0], CH[1], 110, 'rgba(255,214,120,A)', .32 * b); e.fillStyle = `rgba(255,236,170,${b})`; e.beginPath(); e.arc(CH[0], CH[1] + 4, 9, 0, TAU); e.fill(); } },
      1: e => { if (o.far) { const R = mulberry(41); for (let k = 0; k < 9; k++) { const px = 1160 + k * 74, w = 56 + R() * 20, top = 566 + Math.abs(k - 4) * 9 + R() * 12; e.fillStyle = `rgba(255,214,130,${.9 * o.far})`; e.fillRect(px + w * .3, top + 30, 18, 24); glowAt(e, px + w * .3 + 9, top + 42, 50, 'rgba(255,190,100,A)', .3 * o.far); } } },
      2: e => { if (o.win) glowAt(e, HW[0] + 35, HW[1] + 35, 170, 'rgba(255,190,100,A)', .14 * o.win); if (o.em2) o.em2(e); }, 3: o.em3 } });
}
// church: o = { figs(c3), back(c2), em3(e), em2(e), mg (the light of the manger, 0..1.5) }
function church(c, t, camX, o = {}) {
  const L = LAD.nave, mg = o.mg ?? 1;
  drawStack(c, CHURCH, { key: 'nave', L, camX, light: [MX, 560, 1250],
    emitBack: e => { const R = mulberry(31); for (let k = 0; k < 90; k++) { const a = .4 + R() * .5 * (.7 + .3 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,244,220,${a})`; e.beginPath(); e.arc(R() * W, 120 + R() * 560, 1.5 + R() * 2.2, 0, TAU); e.fill(); } e.fillStyle = '#fff6da'; e.beginPath(); e.arc(MX - camX * .06 - 4, 232, 30, 0, TAU); e.fill(); glowAt(e, MX - camX * .06, 232, 150, 'rgba(255,244,210,A)', .5); },
    dyn: { 2: o.back, 3: o.figs },
    emitAt: { 1: e => { for (const [sx, sy] of SCONCE) for (const d of [-26, 0, 26]) flame(e, sx + d, sy + (d ? 0 : -8), .8, t); },
      2: e => { for (const sx of STICKS) flame(e, sx, PLY - 252, 1, t); const f = .92 + .08 * Math.sin(t * 3.1);
        glowAt(e, MX, PLY - 130, 300, 'rgba(255,226,150,A)', .17 * mg * f); glowAt(e, MX, PLY - 124, 80, 'rgba(255,250,225,A)', .3 * mg); e.fillStyle = `rgba(255,248,220,${.9 * Math.min(1, mg)})`; e.beginPath(); e.ellipse(MX, PLY - 110, 70, 10, 0, 0, TAU); e.fill();
        e.lineCap = 'round'; for (let k = 0; k < 9; k++) { const a = -Math.PI + (k + .5) / 9 * Math.PI, r0 = 60, r1 = 150 + 40 * Math.sin(t * 1.7 + k * 2); e.strokeStyle = `rgba(255,240,200,${.1 * mg})`; e.lineWidth = 6; e.beginPath(); e.moveTo(MX + Math.cos(a) * r0, PLY - 118 + Math.sin(a) * r0); e.lineTo(MX + Math.cos(a) * r1, PLY - 118 + Math.sin(a) * r1); e.stroke(); }
        if (o.em2) o.em2(e); },
      3: o.em3,
      4: e => { for (const lx of LAMPS) { const a = .9 + .1 * Math.sin(t * 9 + lx) * Math.sin(t * 3.3 + lx); glowAt(e, lx, 246, 230, 'rgba(255,190,100,A)', .5 * a); e.fillStyle = `rgba(255,226,160,${a})`; e.beginPath(); e.roundRect(lx - 22, 216, 44, 60, 8); e.fill(); } } } });
}
// ---------- the shots ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const face = (pre, x, gy = GY) => [x, gy - pre.s * 296];
// ===== inside the church: one state for the hook, the offering, the miracle and the ending =====
const VILL = [[MAN, 120, 0], [WOM, 260, 1], [WOM2, 400, 0], [OLD, 560, 0]], BGY = GY - 8;
const REST = [1232, PLY + 2], PST = 860, PKC = 1000, GIFTS = [['cloth', 1498, 1.1], ['basket', 1574, 1.2], ['candles', 1640, .9]];
const tC = S[3], tD = S[4], tE = S[5], tM = S[6];
const d1 = tm('d1'), d2 = tm('d2'), d3 = tm('d3');
const layA = tm('c6') + 2.0, layB = tm('c6') + 3.3;
const cState = t => {
  const q = mv(t, [[tm('c3') - .1, -140], [te('c3') - .3, PST], [tm('c5') + 1.3, PST], [te('c5') + .4, PKC]]);
  const kn = .88 * eio(seg(t, tm('c6') + .2, tm('c6') + 1.3)) * (1 - eio(seg(t, tm('d5') - .2, tm('d5') + 1.1)));
  const lay = eio(seg(t, layA, layB)), shake = env(t, tm('c4') + .6, te('c4') + .3, .2, .3);
  const reds = [seg(t, d3 + .55, d3 + 1.4), seg(t, d2 + .1, d2 + .9), seg(t, d1 + .5, d1 + 1.5), seg(t, d2 + .75, d2 + 1.5), seg(t, d3 + .75, d3 + 1.6)].map(eio), grow = 1 + .3 * eo(seg(t, d3 + .6, d3 + 2.4));
  const ped = mv(t, [[tm('c3') + .6, -300], [te('c3') + .4, 700], [tm('e1'), 700], [tm('e1') + 3.2, 880]]);
  const whisper = env(t, tm('c3') + 2.2, te('c4') - .4, .5, .6), awe = eio(seg(t, d3 + .6, d3 + 1.3)), look = seg(t, tm('c3'), tm('c3') + 1.2);
  const up = eio(seg(t, d1 + .6, d1 + 1.3));
  return { x: q.x + Math.sin(t * 31) * 2.2 * shake, walk: q.walk, kn, lay, reds, grow, ped, whisper, awe, look,
    raise: lay < 1 ? Math.max(.72 - .25 * kn - .2 * seg(t, layA, layB), .35 * pulse(t, layA, layB)) + .04 * Math.sin(t * 33) * shake : .12 + .12 * awe,
    head: t < d1 ? .22 * env(t, tm('c4') - .2, te('c4') + .6, .4, .5) + .3 * kn * (1 - up) + talk(t, 'g2', .06) : -.22 * up + .1 * seg(t, tE, tE + 1),
    giver: mv(t, [[te('c2b') - .5, 1085], [te('c2b') + 5.5, 2200]]), gkn: .85 * env(t, tC - 1, te('c2b') - .4, .1, .8), mg: 1 + .3 * awe };
};
function nave(st, o = {}) { return (c, t, camX) => { const s = st(t), hp = hand(s.x, GY, PEP.s, 1, s.raise, s.kn), bs = .78 * (1 + .14 * (s.grow - 1) / .3), bo = { reds: s.reds, grow: s.grow, tilt: lerp(.2, -.06, s.lay), spread: lerp(.8, 1.25, s.lay) };
    const bx = lerp(hp[0] + 4, REST[0], s.lay), by = lerp(hp[1] + 26, REST[1], s.lay) - Math.sin(s.lay * Math.PI) * 30, bsc = lerp(.62, bs, s.lay);
    const sparkle = seg(t, d3 + .6, d3 + 3.2);
    church(c, t, camX, { mg: s.mg,
      back: c2 => { VILL.forEach(([pre, x, cand], i) => { const sp = i === 1, to = i === 2, w = s.whisper, aw = s.awe;
          const ra = cand ? .38 : sp ? .95 * w : .1 + .12 * w; P(c2, pre, x, { dir: sp && w > .3 ? 1 : 1, raise: Math.max(ra * (1 - aw * (cand ? 0 : 1)), cand ? 0 : .75 * aw * pulse(t, d3 + .6, d3 + 4.5)), stoop: sp ? .14 * w : to ? -.05 * w : 0, head: (sp ? .12 : -.1) * w * (1 + .3 * Math.sin(t * 6 + i)) - .12 * aw + .08 * s.look * (1 - w) * (1 - aw) }, BGY);
          if (cand && !s.nocand) { const h = hand(x, BGY, pre.s, 1, .38); col(c2, '#fff4dc', 1, () => c2.fillRect(h[0] - 5, h[1] - 44, 10, 50)); } }); if (o.back) o.back(c2, t); },
      figs: c3 => { for (const [g, x, sc] of GIFTS) GIFT[g](c3, x, PLY + 2, sc);
        if (s.giver.x < 2100 && t < tD) { P(c3, MAN, s.giver.x, { dir: 1, walk: s.giver.walk, kneel: s.gkn, raise: .5 * s.gkn }); }
        if (s.ped.x > -200) P(c3, PED, s.ped.x, { walk: s.ped.walk, head: -.08 - .14 * s.awe, raise: .5 * s.awe * pulse(t, d3 + .6, d3 + 5) });
        if (s.lay >= 1) bunch(c3, bx, by, bsc, bo);
        if (s.x > -130) P(c3, PEP, s.x, { walk: s.walk, kneel: s.kn, raise: s.raise, head: s.head, stoop: .08 * s.kn });
        if (s.lay < 1 && s.x > -130) bunch(c3, bx, by, bsc, bo); },
      em2: e => { VILL.forEach(([pre, x, cand]) => { if (cand && !s.nocand) { const h = hand(x, BGY, pre.s, 1, .38); flame(e, h[0], h[1] - 46, .8, t); } }); },
      em3: e => { candleFl(e, 1640, PLY + 2, .9, t); bunchGlow(e, bx, by, bsc, bo, t);
        const pre = o.pre ? o.pre(t) : 0; if (pre > 0) glowAt(e, REST[0], REST[1] - 150, 200, 'rgba(255,214,150,A)', .3 * pre);
        if (s.awe > 0) { glowAt(e, REST[0], REST[1] - 170, 520, 'rgba(255,90,50,A)', .09 * s.awe * (.9 + .1 * Math.sin(t * 4))); }
        if (sparkle > 0 && sparkle < 1) { const R = mulberry(77); for (let k = 0; k < 34; k++) { const a = R() * TAU, r = (60 + R() * 330) * eo(sparkle), ph = R() * 6, al = (1 - sparkle) * (.6 + .4 * Math.sin(t * 12 + ph)); e.fillStyle = `rgba(255,236,190,${Math.max(0, al)})`; e.beginPath(); e.arc(REST[0] + Math.cos(a) * r, REST[1] - 170 + Math.sin(a) * r * .8 - 40 * sparkle, 3 + R() * 3.5, 0, TAU); e.fill(); } } } }); }; }
const sC = nave(cState);
// --- the hook: she walks in with weeds; people stare; the weeds begin to glow ---
{ const h3a = tm('h3') - .1, tH = t => ({ ...cState(tC - 2), x: lerp(330, 640, t / (tm('h2') - .1)), walk: lerp(330, 640, t / (tm('h2') - .1)) / 40, kn: 0, lay: 0, raise: .72, head: .16, reds: [0, 0, 0, 0, 0], grow: 1, ped: { x: -400 }, whisper: seg(t, 1.6, 2.6), awe: 0, look: 1, giver: { x: 3000 }, gkn: 0, mg: 1, nocand: true });
  const tH3 = t => ({ ...tH(t), x: PKC, walk: null, kn: .88, lay: 1, raise: .12, head: .3, whisper: 0, reds: [0, 0, .3 * seg(t, h3a + 1.6, S[1]), 0, 0], mg: 1 + .25 * seg(t, h3a + .8, S[1]) });
  const hk = nave(tH), hk3 = nave(tH3, { pre: t => seg(t, h3a + .6, S[1]) });
  shot(0, t => [2.25, lerp(330, 640, t / (tm('h2') - .1)) + 60, 690], hk); ev(.05, 'steps', { d: tm('h2') - .4, gap: .5 });
  shot(tm('h1') + 2.3, t => [3.3, lerp(330, 640, t / (tm('h2') - .1)) + 50, 640], hk);
  shot(tm('h2') - .1, [[1.95, 420, 640], [2.15, 400, 632]], hk); ev(tm('h2'), 'whisper', { d: 1.3 });
  shot(h3a, [[2.4, 1200, 700], [3.4, 1222, 668]], hk3); ev(h3a + .9, 'shimmer'); }
// ===== the village at dusk: Pepita, the bells, the gifts =====
const tA = S[1], PX0 = 560;
const WGY = 850, WRA = .42, WK = [[WOM, 0, 'basket', 1.0], [MAN, -290, 'candles', .8], [WOM2, -580, 'cloth', .9]], wkx = (t, i) => 1090 + WK[i][1] + 112 * (t - tm('a6'));
{ const bell = t => { let b = 0; for (let k = 0; k < 5; k++) b = Math.max(b, 1 - seg(t, tm('a5') + .3 + k * 1.1, tm('a5') + 1.3 + k * 1.1) - (t < tm('a5') + .3 + k * 1.1 ? 1 : 0)); return clamp(b); };
  for (let k = 0; k < 5; k++) ev(tm('a5') + .3 + k * 1.1, 'bell', { g: 1 - k * .12 });
  const down = t => eio(seg(t, tm('a7') - .2, tm('a7') + 1.0));
  const sA = (c, t, camX) => road(c, t, 'dusk', camX, { bell: bell(t), win: .55, star: .0,
    mid: c2 => WK.forEach(([pre, , g, sc], i) => { const x = wkx(t, i); if (x < -200 || x > 2150) return; P(c2, pre, x, { walk: x / 40, raise: WRA }, WGY); const h = hand(x, WGY, pre.s, 1, WRA); GIFT[g](c2, h[0] + 6, h[1] + 4, sc); }),
    figs: c3 => { const r = .5 * down(t); P(c3, PEP, PX0, { raise: r, raise2: .12 * down(t), head: .28 * down(t) + .1 * env(t, tm('a3'), te('a3'), .5, .5) - .12 * env(t, tm('a5') + 2, tm('a6'), .5, .4), stoop: .06 * down(t) }); },
    em2: e => { WK.forEach(([pre, , g, sc], i) => { if (g !== 'candles') return; const x = wkx(t, i), h = hand(x, WGY, pre.s, 1, WRA); candleFl(e, h[0] + 6, h[1] + 4, sc, t); }); } });
  shot(tA, [[1.25, 700, 600], [1.5, 620, 650]], sA, .5);
  shot(tm('a2') - .1, [[1.5, 560, 660], [2.0, 540, 680]], sA);
  shot(tm('a2') + 2.6, [[2.9, PX0 + 20, 690], [3.2, PX0 + 20, 684]], sA);
  shot(tm('a3') - .1, [[2.0, 330, 700], [2.2, 380, 700]], sA);
  shot(tm('a3') + 1.7, [[3.0, PX0 + 10, 692], [3.3, PX0 + 10, 688]], sA);
  shot(tm('a4') - .1, [[1.5, 1300, 480], [2.5, 1500, 440]], sA);
  shot(tm('a5') - .1, [[3.0, 1500, 420], [3.4, 1500, 410]], sA);
  shot(tm('a5') + 1.9, t => [1.45, clamp(wkx(t, 1) + 40, 500, 1300), 640], sA); ev(tm('a5') + 1.9, 'steps', { d: 3.4, gap: .36 });
  shot(tm('a5') + 3.9, t => [2.0, wkx(t, 1) + 60, 660], sA);
  [['a6', 0], ['a6b', 1], ['a6c', 2]].forEach(([id, i]) => shot(tm(id) - .1, t => { const x = wkx(t, i), h = hand(x, WGY, WK[i][0].s, 1, WRA); return [2.9, h[0] - 30, h[1] - 60]; }, sA)); ['a6', 'a6b', 'a6c'].forEach((id, k) => ev(tm(id) + .1, 'ting', { n: k }));
  shot(tm('a7') - .1, [[2.6, PX0 + 30, 700], [3.2, PX0 + 40, 706]], sA);
  { const h = hand(PX0, GY, PEP.s, 1, .5); shot(tm('a8') - .25, [[4.0, h[0] - 20, h[1] - 10], [4.5, h[0] - 14, h[1] - 6]], sA); }; ev(tm('a8'), 'low'); }
// ===== the road: the tear, Pedro's words, the weeds =====
const tB = S[2], WX = [1330, 1385, 1440, 1495, 1550], PSTOP = 1080, PKN = 1262;
{ const pq = t => mv(t, [[tB, 520], [tm('b2') - .3, PSTOP], [tm('b6') - .1, PSTOP], [tm('b6') + 1.0, PKN]]), dq = t => mv(t, [[tB, 330], [tm('b2') - .1, PSTOP - 190], [tm('b6') + .3, PSTOP - 190], [tm('b6') + 1.6, PSTOP - 40]]);
  const pickT = i => tm('b6') + 1.25 + i * .62, nPick = t => WX.filter((_, i) => t >= pickT(i) + .3).length;
  const kn = t => .88 * eio(seg(t, tm('b6') + .9, tm('b6') + 1.5)) * (1 - eio(seg(t, tm('b7') - .3, tm('b7') + .6)));
  const back = t => t > tm('p1') - .3 && t < tm('b4') - .2, tear = t => seg(t, tm('b2') + .2, tm('b2') + 1.5);
  WX.forEach((_, i) => ev(pickT(i) + .1, 'rustle', { n: i })); ev(tB, 'steps', { d: tm('b2') - tB - .4, gap: .5 }); ev(tm('b6') - .1, 'steps', { d: 1.0, gap: .34 });
  const sB = (c, t, camX) => { const p = pq(t), d = dq(t), k = kn(t), n = nPick(t), reach = Math.max(...WX.map((_, i) => pulse(t, pickT(i) - .15, pickT(i) + .45)));
    const dir = back(t) ? -1 : 1, hold = n > 0 && t > tm('b6b') - .2, ra = hold && reach < .1 ? .7 * seg(t, tm('b6b') - .2, tm('b6b') + .5) + .0 : Math.max(.45 * reach, talk(t, 'g1', .3));
    const hp = hand(p.x, GY, PEP.s, 1, ra, k), sw = Math.sin(t * 1.3) * .03;
    road(c, t, 'dusk', camX, { win: .55, bell: .25 + .15 * Math.sin(t * 2),
      figs: c3 => { WX.forEach((x, i) => { if (t >= pickT(i) + .3) return; const lift = seg(t, pickT(i), pickT(i) + .3); plant(c3, x, GY + 2 - lift * 20, 1, { h: BH[i] + 20, lean: (i - 2) * .05 + sw + Math.sin(i * 2.2) * .06 + .25 * lift * (i < 3 ? -1 : -1) }); });
        P(c3, PED, d.x, { walk: d.walk, raise: Math.max(talk(t, 'p1', .7), talk(t, 'p2', .85)), raise2: talk(t, 'p2', .35), head: .16 * env(t, tm('b3') + .2, tm('b3') + 2.2, .4, .4) - .06 * env(t, tm('p2'), te('p2'), .3, .3), stoop: .05 * env(t, tm('p2'), te('p2'), .4, .4) });
        P(c3, PEP, p.x, { dir, walk: p.walk, kneel: k, raise: ra, head: back(t) ? .26 - .2 * seg(t, tm('p2') + 1.5, te('p2')) + talk(t, 'g1', .05) : t < tm('p1') ? .26 * seg(t, tB + 1, tB + 2.5) : .12 * k - .1 * env(t, tm('b4'), te('b4'), .4, .5) + .14 * seg(t, tm('b7'), tm('b7') + .8), stoop: back(t) ? .06 : .05 * seg(t, tB + 1, tB + 2.5) * (t < tm('p1') ? 1 : 0) });
        if (n > 0) bunch(c3, hp[0] + 4, hp[1] + 26, .62, { n, tilt: .2, spread: .8 }); },
      em3: e => { const k2 = tear(t); if (k2 > 0 && k2 < 1) { const f = face(PEP, p.x); e.fillStyle = `rgba(235,248,255,${.95 * Math.min(1, (1 - k2) * 3)})`; e.beginPath(); e.arc(f[0] + 17, f[1] + 2 + k2 * 26, 4, 0, TAU); e.fill(); glowAt(e, f[0] + 17, f[1] + 2 + k2 * 26, 14, 'rgba(235,248,255,A)', .3 * (1 - k2)); } } }); };
  shot(tB, t => [1.75, clamp(pq(t).x - 40, 500, 1200), 660], sB, .6);
  shot(tm('b1') + 2.1, t => [2.5, pq(t).x - 80, 680], sB);
  shot(tm('b2') - .1, t => [4.0, pq(t).x + 14, face(PEP, 0)[1] + 16], sB); ev(tm('b2') + 1.4, 'drop');
  shot(tm('p1') - .1, [[2.7, PSTOP - 180, 660], [2.9, PSTOP - 176, 656]], sB);
  shot(tm('g1') - .1, [[3.2, PSTOP - 10, 690], [3.5, PSTOP - 12, 686]], sB);
  shot(tm('b3') - .1, [[2.1, PSTOP - 95, 680], [2.3, PSTOP - 95, 676]], sB);
  shot(tm('b3') + 2.1, [[3.0, PSTOP - 180, 650], [3.2, PSTOP - 178, 648]], sB);
  shot(tm('p2') - .1, [[2.9, PSTOP - 176, 654], [3.2, PSTOP - 172, 650]], sB);
  shot(tm('p2') + 2.0, [[2.2, PSTOP - 95, 680], [2.5, PSTOP - 60, 684]], sB); ev(te('p2') - .5, 'shimmer', { g: .5 });
  shot(tm('b4') - .1, [[3.0, PSTOP, 690], [3.2, PSTOP + 10, 688]], sB);
  shot(tm('b4') + 1.6, [[1.9, 1160, 700], [2.2, 1400, 720]], sB);
  shot(tm('b5') - .1, [[2.9, 1400, 740], [3.2, 1440, 730]], sB); shot(tm('b5') + 1.7, [[3.6, 1470, 730], [3.9, 1480, 726]], sB);
  shot(tm('b6') - .1, t => [2.0, clamp(pq(t).x + 90, 1100, 1400), 700], sB);
  shot(tm('b6') + 1.15, [[2.7, 1380, 760], [2.9, 1400, 756]], sB);
  shot(tm('b6b') - .1, t => { const h = hand(PKN, GY, PEP.s, 1, .7 * seg(t, tm('b6b') - .2, tm('b6b') + .5), kn(t)); return [3.6, h[0] + 6, h[1] - 30]; }, sB);
  shot(tm('b7') - .15, [[2.5, PKN + 10, 690], [3.0, PKN + 14, 676]], sB); ev(tm('b7'), 'low'); }
// ===== inside the church =====
shot(tC, [[1.12, 1000, 560], [1.3, 1040, 600]], sC, .8); ev(tC + .2, 'choir');
shot(tm('c2') - .1, [[2.1, MX + 40, 700], [2.4, MX + 60, 710]], sC);
shot(tm('c2b') - .1, [[1.9, 1130, 700], [2.2, 1100, 710]], sC); shot(tm('c2b') + 1.9, [[1.9, 300, 650], [1.9, 440, 650]], sC);
shot(tm('c3') - .1, t => [1.9, clamp(cState(t).x + 120, 500, 960), 670], sC); ev(tm('c3'), 'steps', { d: te('c3') - tm('c3') - .6, gap: .5 });
shot(tm('c3') + 2.3, [[2.0, 400, 640], [2.2, 340, 636]], sC); ev(tm('c3') + 2.3, 'whisper', { d: te('c4') - tm('c3') - 2.6 });
shot(tm('v1') - .1, [[2.7, 330, 632], [2.9, 330, 628]], sC);
shot(tm('c4') - .1, [[3.4, PST + 6, 680], [3.7, PST + 6, 676]], sC); shot(tm('c4') + 1.1, t => { const s = cState(t), h = hand(s.x, GY, PEP.s, 1, s.raise); return [4.2, h[0] + 8, h[1] - 30]; }, sC);
shot(tm('c5') - .1, [[3.2, PST + 6, 676], [3.4, PST + 12, 672]], sC); shot(tm('c5') + 1.5, t => [2.0, clamp(cState(t).x + 130, 700, 1150), 690], sC); ev(tm('c5') + 1.3, 'steps', { d: 2.0, gap: .46 });
shot(tm('c6') - .1, [[2.0, 1150, 700], [2.2, 1160, 716]], sC); shot(layA - .2, [[2.8, 1140, 760], [3.1, 1180, 760]], sC); ev(layB - .2, 'rustle', { n: 0 });
shot(tm('g2') - .1, [[3.4, PKC + 20, 716], [3.7, PKC + 24, 712]], sC);
shot(tm('g2') + 1.7, [[2.3, 1170, 720], [2.5, 1190, 712]], sC);
shot(tm('c8') - .1, [[2.9, REST[0], 720], [3.2, REST[0], 712]], sC);
// --- the miracle ---
{ const top = i => { const [px, py, ps, po] = bItem(i, REST[0], REST[1], .78, { tilt: -.06, spread: 1.25 }); return ptop(px, py, ps, po); };
  shot(d1 - .1, [[4.6, top(2)[0], top(2)[1] + 12], [5.0, top(2)[0], top(2)[1] + 8]], sC); ev(d1 + .5, 'ting', { n: 0 }); ev(d1 + .5, 'shimmer', { g: .6 });
  shot(d2 - .1, [[3.6, REST[0], top(1)[1] + 30], [3.4, REST[0], top(1)[1] + 30]], sC); ev(d2 + .1, 'ting', { n: 1 }); ev(d2 + .75, 'ting', { n: 2 });
  shot(d3 - .1, [[3.0, REST[0], 690], [2.2, REST[0] - 40, 660]], sC); ev(d3 + .55, 'burst'); ev(d3 + .6, 'sparkle'); ev(d3 + 1.2, 'sparkle');
  shot(tm('d3b') - .1, [[3.2, REST[0], 640], [3.6, REST[0], 630]], sC); shot(tm('d3b') + 1.6, [[3.4, PKC + 6, 690], [3.6, PKC + 6, 684]], sC);
  shot(tm('d4') - .1, [[1.9, 340, 640], [2.1, 400, 636]], sC); ev(tm('d4') - .5, 'gasp');
  shot(tm('d5') - .1, [[1.5, 1100, 640], [1.14, 980, 580]], sC);
  shot(tm('d6') - .1, [[3.0, PKC + 10, 664], [3.4, PKC + 14, 656]], sC); shot(tm('d6') + 1.3, [[2.1, 1120, 660], [2.3, 1130, 652]], sC); }
// ===== ever after: the name, the hillsides, the homes =====
shot(tE, [[2.6, REST[0], 630], [2.9, REST[0], 624]], sC, .5); shot(tm('e1') + 2.4, [[1.7, 1090, 650], [1.85, 1100, 644]], sC); shot(tm('e1b') - .1, [[3.0, REST[0], 628], [3.4, REST[0], 622]], sC); ev(tm('e1b') + .4, 'shimmer', { g: .5 });
{ const R = mulberry(8), HILL = Array.from({ length: 13 }, (_, i) => [130 + i * 138 + R() * 40, 150 + R() * 60, (R() - .5) * .16, .95 + R() * .25]), e2 = tm('e2');
  const FARP = Array.from({ length: 9 }, (_, i) => [200 + i * 200 + R() * 60, 110 + R() * 30, (R() - .5) * .2]);
  const rk = (t, i) => eio(seg(t, e2 + 2.3 + i * .2, e2 + 3.3 + i * .2));
  const sE2 = (c, t, camX) => road(c, t, 'day', camX, { mid: c2 => FARP.forEach(([x, h, l], i) => plant(c2, x, 828, .6, { h, lean: l, red: rk(t, i + 2) })), figs: c3 => HILL.forEach(([x, h, l, s], i) => plant(c3, x, GY + 2, s, { h, lean: l + Math.sin(t * 1.3 + i) * .02, red: rk(t, i), grow: 1.1 })),
    em3: e => HILL.forEach(([x, h, l, s], i) => { const [tx, ty] = ptop(x, GY + 2, s, { h, lean: l }); glowAt(e, tx, ty, 120, 'rgba(255,80,40,A)', .16 * rk(t, i)); }) });
  shot(e2 - .1, [[1.5, 520, 660], [1.5, 900, 660]], sE2, .8); ev(e2 - .1, 'birds', { d: tm('e4') - e2 }); for (let k = 0; k < 6; k++) ev(e2 + 2.4 + k * .42, 'ting', { n: k % 3, g: .6 });
  shot(e2 + 3.0, [[2.2, 980, 700], [1.6, 1200, 660]], sE2);
  shot(tm('e3') - .1, [[3.4, HILL[6][0], 700], [4.0, HILL[6][0], 690]], sE2);
  // the homes: the hut at night, its window lit, the red flower by the door
  const POTS = [[470, 1.0, 150], [560, 1.2, 170], [660, .95, 140]];
  const sE4 = (c, t, camX) => road(c, t, 'eve', camX, { win: 1, far: 1, bell: .6, figs: c3 => POTS.forEach(([x, s, h], i) => { col(c3, '#b8562e', 1, () => { c3.beginPath(); c3.moveTo(x - 34 * s, GY - 52 * s); c3.lineTo(x + 34 * s, GY - 52 * s); c3.lineTo(x + 24 * s, GY + 2); c3.lineTo(x - 24 * s, GY + 2); c3.closePath(); c3.fill(); c3.fillRect(x - 40 * s, GY - 62 * s, 80 * s, 14 * s); }); plant(c3, x, GY - 56 * s, s, { h, lean: (i - 1) * .08, red: 1, grow: 1.15 }); }),
    em3: e => POTS.forEach(([x, s, h], i) => { const [tx, ty] = ptop(x, GY - 56 * s, s, { h, lean: (i - 1) * .08 }); glowAt(e, tx, ty, 150, 'rgba(255,80,40,A)', .28); }) });
  shot(tm('e4') - .1, [[1.7, 520, 660], [2.2, 540, 690]], sE4, .6); shot(tm('e4') + 1.6, [[1.3, 900, 600], [1.2, 1000, 580]], sE4); ev(tm('e4') - .1, 'crickets', { d: tm('e5') - tm('e4') });
  // and it began with weeds
  const sE5 = (c, t, camX) => road(c, t, 'dusk', camX, { win: .55, figs: c3 => WX.forEach((x, i) => plant(c3, x, GY + 2, 1, { h: BH[i] + 20, lean: (i - 2) * .05 + Math.sin(t * 1.3) * .03 + Math.sin(i * 2.2) * .06 })) });
  shot(tm('e5') - .1, [[2.6, 1440, 740], [3.2, 1440, 730]], sE5, .5); ev(tm('e5'), 'low'); }
// ===== the moral =====
shot(tM, [[2.0, 1100, 660], [2.2, 1110, 654]], sC, .8);
shot(tm('m2') - .1, [[3.0, PKC + 10, 664], [3.3, PKC + 12, 658]], sC);
shot(tm('m2') + 1.7, [[2.0, 1120, 650], [1.3, 1060, 600]], sC);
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
    const mix_ = s.xf && i > 0 ? seg(t, s.a, s.a + s.xf) : 1; if (mix_ < 1) paint(SHOTS[i - 1], t, 1, camX); paint(s, t, mix_, camX);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pull <= 0) finish(ctx);
  // paper words: the title slip, the moral and the question
  const tk = o => seg(t, S[1] + .4 + o, S[1] + 1 + o) * (1 - seg(t, S[1] + 6.4, S[1] + 6.9));
  strip(ctx, 84, 100, 'The Legend of the Poinsettia', 46, tk(0), {}); strip(ctx, 84, 172, 'an old Christmas tale from Mexico', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(84, 212, 34, 34); ctx.restore(); }
  strip(ctx, W / 2, 850, 'A gift is not measured by its price.', 50, seg(t, T.moral, T.moral + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 928, 'It is measured by the heart that gives it.', 50, seg(t, T.m4, T.m4 + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 1012, 'What is the best gift you ever received?', 60, seg(t, T.q, T.q + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = seg(t, DUR - .55, DUR - .05); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
