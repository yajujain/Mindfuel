// Five woodblock sheets for "The Monkey and the Crocodile". Static colour blocks + a key block per sheet; figures are drawn live in main.js.
import { W, H, FR, PAL, mk, bokashi, fillPath, line, wob, kasumi, smooth } from './print.js';
import { mulberry, vnoise, TAU } from './lib.js';
const B = 0, R = 3, G = 1, O = 2;                      // blocks, stacked in the order B, R, G, O (O is on top)
const ridgePts = (y, amp, seed, f = .004) => { const p = []; for (let X = -20; X <= W + 20; X += 40) p.push([X, y + (vnoise(X * f + seed) - .5) * 2 * amp + (vnoise(X * f * 4 + seed * 3) - .5) * amp * .5]); return p; };
const it = {
  bok: (b, y0, y1, col, a0, a1, o) => ({ b, fill: x => bokashi(x, 0, y0, W, y1, col, a0, a1, o) }),
  poly: (b, pts, col, key = true, seed = 1) => { const p = wob(pts, 3, seed); return { b, fill: x => fillPath(x, p, col), key: key ? x => line(x, p, 2.8, PAL.sumi, true) : null }; },
  ridge: (b, y, amp, seed, col, key = true) => { const p = ridgePts(y, amp, seed); return { b, fill: x => { x.fillStyle = col; x.beginPath(); smooth(x, p); x.lineTo(W + 20, H); x.lineTo(-20, H); x.closePath(); x.fill(); }, key: key ? x => line(x, p, 2.6, PAL.sumi) : null }; },
  sun: (cx, cy, r, col = PAL.beni) => ({ b: R, fill: x => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); } }),
  mist: (cx, cy, w, h, a = .95) => ({ mist: x => kasumi(x, cx, cy, w, h, PAL.paper, a) }),
  tree: (cx, base, h, s, col, seed, trunk = PAL.wood) => { const Rn = mulberry(seed), pads = []; for (let i = 0; i < 5 + (s > 1.2 ? 3 : 0); i++) pads.push([cx + (Rn() - .5) * 190 * s, base - h + (Rn() - .35) * 150 * s, (70 + Rn() * 60) * s, (26 + Rn() * 14) * s]);
    const tp = [[cx - 16 * s, base], [cx - 10 * s, base - h * .5], [cx - 20 * s, base - h], [cx + 16 * s, base - h], [cx + 10 * s, base - h * .5], [cx + 20 * s, base]];
    return { b: G, fill: x => { fillPath(x, tp, trunk); x.fillStyle = col; for (const [px, py, rx, ry] of pads) { x.beginPath(); x.ellipse(px, py, rx, ry, 0, Math.PI, 0); x.lineTo(px + rx, py + ry * .25); x.lineTo(px - rx, py + ry * .25); x.closePath(); x.fill(); } },
      key: x => { line(x, tp.slice(0, 3), 2.6); line(x, tp.slice(3), 2.6); for (const [px, py, rx, ry] of pads) { x.strokeStyle = PAL.sumi; x.lineWidth = 2.6; x.beginPath(); x.ellipse(px, py, rx, ry, 0, Math.PI, 0); x.lineTo(px + rx, py + ry * .25); x.lineTo(px - rx, py + ry * .25); x.closePath(); x.stroke(); for (let k = -2; k <= 2; k++) line(x, [[px + k * rx * .3, py - ry * .35], [px + k * rx * .32, py + ry * .1]], 1.6); } } }; },
  grass: (y0, y1, n, seed) => ({ key: x => { const Rn = mulberry(seed); for (let i = 0; i < n; i++) { const px = FR.x0 + Rn() * (FR.x1 - FR.x0), py = y0 + Rn() * (y1 - y0), s = 8 + Rn() * 10; line(x, [[px - s * .5, py], [px - s * .2, py - s]], 1.8); line(x, [[px, py], [px + s * .1, py - s * 1.2]], 1.8); line(x, [[px + s * .5, py], [px + s * .4, py - s * .9]], 1.8); } } }),
  // cracks in dried mud: short branching key lines
  cracks: (y0, y1, n, seed) => ({ key: x => { const Rn = mulberry(seed); for (let i = 0; i < n; i++) { let px = FR.x0 + Rn() * (FR.x1 - FR.x0), py = y0 + Rn() * (y1 - y0); const p = [[px, py]]; for (let k = 0; k < 3; k++) { px += (Rn() - .5) * 150; py += 14 + Rn() * 34; p.push([px, py]); } line(x, p, 2.2); if (Rn() > .4) line(x, [p[1], [p[1][0] + (Rn() - .5) * 120, p[1][1] + 26]], 1.8); } } }),
  reeds: (cx, base, n, h, seed, col = PAL.straw) => { const Rn = mulberry(seed), r = []; for (let i = 0; i < n; i++) r.push([cx + (Rn() - .5) * 150, h * (.6 + Rn() * .5), (Rn() - .5) * 60]); return { b: O, fill: x => { for (const [px, hh, lean] of r) { x.strokeStyle = col; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, base); x.quadraticCurveTo(px + lean * .3, base - hh * .6, px + lean, base - hh); x.stroke(); } }, key: x => { for (const [px, hh, lean] of r) { x.strokeStyle = PAL.sumi; x.lineWidth = 1.8; x.beginPath(); x.moveTo(px + 4, base); x.quadraticCurveTo(px + 4 + lean * .3, base - hh * .6, px + lean, base - hh); x.stroke(); } } }; },
  house: (x0, base, w, h, roof = '#b9744a', wall = PAL.plaster) => { const rp = [[x0 - 22, base - h], [x0 + w * .16, base - h - w * .34], [x0 + w * .84, base - h - w * .34], [x0 + w + 22, base - h]];
    return { b: O, fill: x => { x.fillStyle = wall; x.fillRect(x0, base - h, w, h); x.fillStyle = roof; x.beginPath(); rp.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); x.fillStyle = '#4a3a2e'; x.fillRect(x0 + w * .38, base - h * .62, w * .24, h * .62); },
      key: x => { x.strokeStyle = PAL.sumi; x.lineWidth = 2.8; x.lineJoin = 'round'; x.strokeRect(x0, base - h, w, h); x.beginPath(); rp.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.stroke(); x.lineWidth = 1.6; for (let k = 1; k < 4; k++) { const yy = base - h - w * .34 * k / 4; x.beginPath(); x.moveTo(x0 - 22 + (w * .16 + 22) * (1 - k / 4) + 4, yy); x.lineTo(x0 + w + 22 - (w * .16 + 22) * (1 - k / 4) - 4, yy); x.stroke(); } x.lineWidth = 2.4; x.strokeRect(x0 + w * .38, base - h * .62, w * .24, h * .62); } }; },
  // a great trunk that runs off the top of the sheet, with roots, bark strokes and canopy pads at the top
  trunk: (x0, x1, base, seed, col = PAL.wood) => { const Rn = mulberry(seed), L = [], Rr = []; for (let y = base; y >= -40; y -= 120) { L.push([x0 + (Rn() - .5) * 14 - (y > base - 100 ? 46 : 0), y]); Rr.push([x1 + (Rn() - .5) * 14 + (y > base - 100 ? 46 : 0), y]); }
    const bark = []; for (let i = 0; i < 40; i++) { const bx = x0 + 16 + Rn() * (x1 - x0 - 32), by = Rn() * (base - 60); bark.push([[bx, by], [bx + (Rn() - .5) * 14, by + 40 + Rn() * 50]]); }
    const pads = []; for (let i = 0; i < 6; i++) pads.push([(x0 + x1) / 2 + (Rn() - .5) * 900, 70 + Rn() * 230, 190 + Rn() * 130, 54 + Rn() * 26]);
    const pad = (x, [px, py, rx, ry]) => { x.beginPath(); x.ellipse(px, py, rx, ry, 0, Math.PI, 0); x.lineTo(px + rx, py + ry * .3); x.lineTo(px - rx, py + ry * .3); x.closePath(); };
    return { b: O, fill: x => { x.fillStyle = col; x.beginPath(); L.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); Rr.slice().reverse().forEach(p => x.lineTo(p[0], p[1])); x.closePath(); x.fill(); x.fillStyle = PAL.greenD; for (const p of pads) { pad(x, p); x.fill(); } },
      key: x => { line(x, L, 3.2); line(x, Rr, 3.2); for (const bk of bark) line(x, bk, 2); x.strokeStyle = PAL.sumi; x.lineWidth = 2.8; for (const p of pads) { pad(x, p); x.stroke(); for (let k = -3; k <= 3; k++) line(x, [[p[0] + k * p[2] * .25, p[1] - p[3] * .4], [p[0] + k * p[2] * .26, p[1] + p[3] * .1]], 1.6); } } }; },
  // a round house with a cone of thatch
  hut: (cx, base, w, h, wall = PAL.plaster) => { const rp = [[cx - w * .68, base - h], [cx, base - h - w * .62], [cx + w * .68, base - h]];
    return { b: O, fill: x => { x.fillStyle = wall; x.fillRect(cx - w / 2, base - h, w, h); x.fillStyle = PAL.straw; x.beginPath(); rp.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); x.fillStyle = '#4a3a2e'; x.fillRect(cx - w * .12, base - h * .7, w * .24, h * .7); },
      key: x => { x.strokeStyle = PAL.sumi; x.lineWidth = 2.8; x.lineJoin = 'round'; x.strokeRect(cx - w / 2, base - h, w, h); x.beginPath(); rp.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.stroke(); for (let k = -2; k <= 2; k++) line(x, [[cx + k * w * .1, base - h - w * .5], [cx + k * w * .25, base - h - 4]], 1.6); } }; },
  waves: (y0, y1, n, seed) => ({ key: x => { const Rn = mulberry(seed); for (let i = 0; i < n; i++) { const px = FR.x0 + Rn() * (FR.x1 - FR.x0 - 120), py = y0 + Rn() * (y1 - y0), w = 60 + Rn() * 90; line(x, [[px, py], [px + w * .5, py - 7], [px + w, py]], 2, PAL.paper); } } }),
  water: (y, seed) => ({ b: G, fill: x => { x.fillStyle = PAL.prusL; x.fillRect(-40, y, W + 80, H - y); bokashi(x, 0, y, W, y + 380, PAL.skyL, .6, 0, { seed }); }, key: x => line(x, [[-20, y], [W + 20, y]], 2.4) }),
  // a bough reaching out over the water, with clusters of plums hanging under it
  bough: (x0, y0, x1, y1, seed) => { const p = wob([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 8], [x1, y1], [x1 + 30, y1 + 10], [x1, y1 + 30], [(x0 + x1) / 2, (y0 + y1) / 2 + 48], [x0, y0 + 84]], 3, seed), Rn = mulberry(seed), fr = [];
    for (const k of [.14, .32, .97]) { const bx = lerp_(x0, x1, k), by = lerp_(y0, y1, k) + 44; for (let i = 0; i < 4; i++) fr.push([bx + (Rn() - .5) * 46, by + 26 + Rn() * 50, bx, by]); }
    return { b: O, fill: x => { fillPath(x, p, PAL.wood); for (const [fx, fy] of fr) { x.fillStyle = '#5d3b7a'; x.beginPath(); x.ellipse(fx, fy, 12, 15, 0, 0, TAU); x.fill(); } },
      key: x => { line(x, p, 3, PAL.sumi, true); for (const [fx, fy, bx, by] of fr) { line(x, [[bx, by], [fx, fy - 14]], 1.8); x.strokeStyle = PAL.sumi; x.lineWidth = 2.4; x.beginPath(); x.ellipse(fx, fy, 12, 15, 0, 0, TAU); x.stroke(); } } }; },
};
const lerp_ = (a, b, t) => a + (b - a) * t;
const GROUND = '#dcb86c';
export const VIEWS = [
  { name: 'midstream', order: [B, R, G, O], items: [it.bok(B, 42, 800, PAL.skyL, .95, 0, { seed: 5 }), it.bok(R, 380, 880, PAL.beniP, 0, .95, { seed: 6 }), it.sun(250, 560, 150),
      it.ridge(G, 820, 36, 21, PAL.greenL), it.tree(880, 850, 150, .6, PAL.greenD, 22), it.tree(700, 846, 110, .5, PAL.green, 23, PAL.woodL), it.water(872, 7), it.waves(900, 1860, 70, 5), it.mist(540, 868, 1500, 26, .8)] },
  { name: 'the plum tree', order: [B, R, G, O], items: [it.bok(B, 42, 1000, PAL.sky, .98, .1, { seed: 7 }), it.sun(850, 400, 115), it.ridge(G, 940, 36, 31, PAL.greenL), it.tree(940, 970, 150, .6, PAL.pine, 42),
      it.water(1000, 9), it.waves(1030, 1860, 60, 6),
      it.poly(O, [[-40, 1070], [290, 1076], [430, 1150], [410, 1330], [340, 1920], [-40, 1920]], GROUND, true, 6), it.trunk(100, 250, 1190, 11), it.bough(236, 692, 800, 642, 5), it.grass(1240, 1860, 14, 9), it.mist(760, 990, 700, 30, .8)] },
  { name: 'the deep water', order: [B, R, G, O], items: [it.bok(B, 42, 820, PAL.sky, .95, 0, { seed: 9 }), it.bok(R, 500, 880, PAL.beniP, 0, .8, { seed: 10 }), it.sun(860, 480, 130),
      it.ridge(G, 830, 30, 51, PAL.greenL), it.tree(150, 856, 140, .6, PAL.greenD, 52), it.water(872, 11), it.waves(900, 1860, 70, 15), it.mist(300, 866, 900, 26, .8)] },
  { name: 'back at the tree', order: [B, R, G, O], items: [it.bok(B, 42, 1000, PAL.sky, .98, .1, { seed: 13 }), it.bok(R, 600, 1000, PAL.beniP, 0, .85, { seed: 14 }), it.sun(880, 520, 120), it.ridge(G, 940, 36, 61, PAL.greenL), it.tree(930, 972, 140, .6, PAL.greenD, 62),
      it.water(1000, 13), it.waves(1030, 1860, 60, 16),
      it.poly(O, [[-40, 1070], [290, 1076], [430, 1150], [410, 1330], [340, 1920], [-40, 1920]], GROUND, true, 8), it.trunk(100, 250, 1190, 13), it.bough(236, 692, 800, 642, 7), it.grass(1240, 1860, 14, 19), it.mist(780, 992, 700, 30, .8)] },
  { name: 'evening', order: [B, R, G, O], items: [it.bok(B, 42, 820, PAL.sky, .9, 0, { seed: 17 }), it.bok(R, 500, 1000, PAL.beniP, 0, .95, { seed: 18 }), it.sun(720, 900, 200),
      it.ridge(G, 950, 50, 71, PAL.ai), it.water(1010, 19), it.waves(1040, 1860, 50, 25),
      it.poly(O, [[-40, 1262], [300, 1250], [520, 1266], [640, 1360], [600, 1920], [-40, 1920]], GROUND, true, 12), it.trunk(40, 170, 1290, 17), it.grass(1400, 1860, 22, 17), it.mist(540, 1004, 1500, 34, .8)] },
];
