// Four woodblock sheets for "The Tortoise and the Geese". Static colour blocks + a key block per sheet; figures are drawn live in main.js.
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
  waves: (y0, y1, n, seed) => ({ key: x => { const Rn = mulberry(seed); for (let i = 0; i < n; i++) { const px = FR.x0 + Rn() * (FR.x1 - FR.x0 - 120), py = y0 + Rn() * (y1 - y0), w = 60 + Rn() * 90; line(x, [[px, py], [px + w * .5, py - 7], [px + w, py]], 2, PAL.paper); } } }),
};
export const VIEWS = [
  { name: 'above the clouds', order: [B, R, G, O], items: [it.bok(B, 42, 1700, PAL.sky, .98, .12, { seed: 3 }), it.bok(B, 42, 520, PAL.prusL, .55, 0, { seed: 4 }), it.sun(850, 1230, 150),
      it.ridge(G, 1700, 30, 5, PAL.skyL, false), it.ridge(G, 1790, 40, 9, PAL.greenL), it.mist(540, 1690, 1500, 60), it.mist(200, 1480, 700, 46, .9)] },
  { name: 'the dry lake', order: [B, R, G, O], items: [it.bok(B, 42, 760, PAL.skyL, .9, 0, { seed: 5 }), it.bok(R, 380, 900, PAL.beniP, 0, .95, { seed: 6 }), it.sun(770, 470, 165),
      it.ridge(G, 880, 46, 21, '#cdbf86'), it.tree(960, 960, 210, .8, '#a9a05e', 22, PAL.woodL),
      it.poly(O, [[-40, 985], [300, 962], [700, 978], [1120, 960], [1120, 1920], [-40, 1920]], '#dcb86c', true, 3), it.poly(O, [[90, 1052], [250, 1030], [470, 1044], [520, 1068], [330, 1088], [130, 1080]], PAL.sky, true, 4),
      it.cracks(1100, 1840, 24, 7), it.reeds(120, 1010, 6, 190, 31), it.reeds(1000, 1090, 5, 170, 32)] },
  { name: 'over the town', order: [B, R, G, O], items: [it.bok(B, 42, 1100, PAL.sky, .98, .1, { seed: 7 }), it.sun(900, 300, 90), it.ridge(G, 1040, 40, 41, PAL.greenL), it.ridge(G, 1130, 26, 43, PAL.green),
      it.tree(160, 1180, 250, 1, PAL.greenD, 41), it.tree(930, 1170, 230, .95, PAL.pine, 42), it.tree(560, 1150, 170, .7, PAL.greenD, 43),
      it.house(250, 1215, 190, 120), it.house(660, 1205, 200, 125, '#a8683f'), it.house(455, 1195, 160, 100, '#c98a52', '#e6d9b8'),
      it.poly(O, [[-40, 1222], [400, 1212], [800, 1218], [1120, 1210], [1120, 1920], [-40, 1920]], PAL.ochreL, true, 6), it.house(-70, 1420, 240, 220, '#a8683f'), it.house(905, 1430, 260, 230),
      it.grass(1560, 1860, 30, 9), it.mist(540, 1090, 1500, 40, .85)] },
  { name: 'the far lake', order: [B, R, G, O], items: [it.bok(B, 42, 820, PAL.sky, .9, 0, { seed: 13 }), it.bok(R, 560, 960, PAL.beniP, 0, .95, { seed: 14 }), it.sun(540, 900, 200),
      it.ridge(G, 930, 70, 71, PAL.ai), it.poly(G, [[-40, 1010], [1120, 1010], [1120, 1300], [-40, 1300]], PAL.prusL, false, 2), it.waves(1040, 1220, 26, 5),
      it.ridge(G, 1240, 22, 73, PAL.green), it.ridge(G, 1560, 30, 75, PAL.greenD), it.reeds(110, 1260, 7, 230, 51, PAL.greenD), it.reeds(985, 1250, 6, 210, 52, PAL.greenD),
      it.grass(1280, 1860, 60, 17), it.mist(540, 1000, 1500, 40)] },
];
