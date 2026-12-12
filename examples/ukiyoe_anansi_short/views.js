// Four woodblock sheets for "Anansi and the Pot of Wisdom". Static colour blocks + a key block per sheet; figures are drawn live in main.js.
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
};
const GROUND = '#dcb86c';
export const VIEWS = [
  { name: 'the pot of wisdom', order: [B, R, G, O], items: [it.bok(B, 42, 900, PAL.skyL, .95, 0, { seed: 5 }), it.bok(R, 420, 1000, PAL.beniP, 0, .95, { seed: 6 }), it.sun(800, 560, 170),
      it.ridge(G, 960, 40, 21, PAL.greenL), it.tree(170, 1040, 260, 1.0, PAL.greenD, 22), it.tree(930, 1020, 200, .8, PAL.green, 23, PAL.woodL),
      it.hut(520, 1030, 130, 80), it.hut(690, 1040, 110, 70, '#e6d9b8'),
      it.poly(O, [[-40, 1050], [300, 1034], [700, 1046], [1120, 1030], [1120, 1920], [-40, 1920]], GROUND, true, 3), it.grass(1100, 1300, 26, 7), it.grass(1560, 1860, 30, 8)] },
  { name: 'the tall tree', order: [B, R, G, O], items: [it.bok(B, 42, 1100, PAL.sky, .98, .1, { seed: 7 }), it.sun(880, 420, 110), it.ridge(G, 1010, 40, 41, PAL.greenL), it.ridge(G, 1090, 26, 43, PAL.green),
      it.tree(160, 1130, 200, .8, PAL.greenD, 41), it.tree(940, 1120, 170, .7, PAL.pine, 42),
      it.poly(O, [[-40, 1150], [400, 1138], [800, 1146], [1120, 1136], [1120, 1920], [-40, 1920]], GROUND, true, 6), it.trunk(470, 610, 1350, 11), it.grass(1560, 1860, 30, 9), it.mist(200, 760, 620, 44, .85), it.mist(900, 900, 500, 38, .8)] },
  { name: 'from below', order: [B, R, G, O], items: [it.bok(B, 42, 1100, PAL.sky, .98, .1, { seed: 9 }), it.bok(R, 700, 1150, PAL.beniP, 0, .8, { seed: 10 }), it.sun(240, 520, 120), it.ridge(G, 1040, 36, 51, PAL.greenL),
      it.tree(880, 1120, 170, .7, PAL.greenD, 52), it.hut(180, 1120, 130, 80),
      it.poly(O, [[-40, 1150], [400, 1140], [800, 1150], [1120, 1138], [1120, 1920], [-40, 1920]], GROUND, true, 8), it.trunk(560, 700, 1350, 13), it.grass(1560, 1860, 30, 19), it.mist(260, 840, 560, 40, .8)] },
  { name: 'the wide world', order: [B, R, G, O], items: [it.bok(B, 42, 820, PAL.sky, .9, 0, { seed: 13 }), it.bok(R, 560, 1000, PAL.beniP, 0, .95, { seed: 14 }), it.sun(540, 930, 210),
      it.ridge(G, 960, 70, 71, PAL.ai), it.ridge(G, 1040, 30, 73, PAL.green), it.tree(130, 1090, 190, .8, PAL.greenD, 61), it.tree(960, 1080, 170, .7, PAL.pine, 62),
      it.hut(330, 1100, 120, 74), it.hut(520, 1110, 140, 84, '#e6d9b8'), it.hut(730, 1098, 116, 72),
      it.poly(O, [[-40, 1120], [400, 1108], [800, 1118], [1120, 1106], [1120, 1920], [-40, 1920]], GROUND, true, 12), it.grass(1560, 1860, 40, 17), it.mist(540, 1000, 1500, 36, .8)] },
];
