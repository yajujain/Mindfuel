// Six woodblock sheets for "The Lion and the Rabbit". Static colour blocks + a key block per sheet; figures are drawn live in main.js.
import { W, H, FR, PAL, mk, bokashi, fillPath, line, wob, kasumi, smooth } from './print.js';
import { mulberry, vnoise, TAU } from './lib.js';
const B = 0, R = 3, G = 1, O = 2;                      // blocks: blue, green, ochre/brown, red/dark
const ridgePts = (y, amp, seed, f = .004) => { const p = []; for (let X = -20; X <= W + 20; X += 40) p.push([X, y + (vnoise(X * f + seed) - .5) * 2 * amp + (vnoise(X * f * 4 + seed * 3) - .5) * amp * .5]); return p; };
const it = {
  bok: (b, y0, y1, col, a0, a1, o) => ({ b, fill: x => bokashi(x, 0, y0, W, y1, col, a0, a1, o) }),
  poly: (b, pts, col, key = true, seed = 1) => { const p = wob(pts, 3, seed); return { b, fill: x => fillPath(x, p, col), key: key ? x => line(x, p, 2.8, PAL.sumi, true) : null }; },
  ridge: (b, y, amp, seed, col, key = true) => { const p = ridgePts(y, amp, seed); return { b, fill: x => { x.fillStyle = col; x.beginPath(); smooth(x, p); x.lineTo(W + 20, H); x.lineTo(-20, H); x.closePath(); x.fill(); }, key: key ? x => line(x, p, 2.6, PAL.sumi) : null }; },
  sun: (cx, cy, r, col = PAL.beni) => ({ b: R, fill: x => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); } }),
  mist: (cx, cy, w, h, a = .95) => ({ mist: x => kasumi(x, cx, cy, w, h, PAL.paper, a) }),
  // a tree: trunk + flat-topped foliage pads
  tree: (cx, base, h, s, col, seed, trunk = PAL.wood) => { const Rn = mulberry(seed), pads = []; for (let i = 0; i < 5 + (s > 1.2 ? 3 : 0); i++) pads.push([cx + (Rn() - .5) * 190 * s, base - h + (Rn() - .35) * 150 * s, (70 + Rn() * 60) * s, (26 + Rn() * 14) * s]);
    const tp = [[cx - 16 * s, base], [cx - 10 * s, base - h * .5], [cx - 20 * s, base - h], [cx + 16 * s, base - h], [cx + 10 * s, base - h * .5], [cx + 20 * s, base]];
    return { b: G, fill: x => { fillPath(x, tp, trunk); x.fillStyle = col; for (const [px, py, rx, ry] of pads) { x.beginPath(); x.ellipse(px, py, rx, ry, 0, Math.PI, 0); x.lineTo(px + rx, py + ry * .25); x.lineTo(px - rx, py + ry * .25); x.closePath(); x.fill(); } },
      key: x => { line(x, tp.slice(0, 3), 2.6); line(x, tp.slice(3), 2.6); for (const [px, py, rx, ry] of pads) { x.strokeStyle = PAL.sumi; x.lineWidth = 2.6; x.beginPath(); x.ellipse(px, py, rx, ry, 0, Math.PI, 0); x.lineTo(px + rx, py + ry * .25); x.lineTo(px - rx, py + ry * .25); x.closePath(); x.stroke(); for (let k = -2; k <= 2; k++) line(x, [[px + k * rx * .3, py - ry * .35], [px + k * rx * .32, py + ry * .1]], 1.6); } } }; },
  grass: (y0, y1, n, seed) => ({ key: x => { const Rn = mulberry(seed); for (let i = 0; i < n; i++) { const px = FR.x0 + Rn() * (FR.x1 - FR.x0), py = y0 + Rn() * (y1 - y0), s = 8 + Rn() * 10; line(x, [[px - s * .5, py], [px - s * .2, py - s]], 1.8); line(x, [[px, py], [px + s * .1, py - s * 1.2]], 1.8); line(x, [[px + s * .5, py], [px + s * .4, py - s * .9]], 1.8); } } }),
  path: (pts, w, col) => ({ b: O, fill: x => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); smooth(x, pts); x.stroke(); } }),
  cave: (cx, cy, rx, ry) => ({ b: O, fill: x => { x.fillStyle = '#2b2622'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, Math.PI, 0); x.lineTo(cx + rx, cy + ry * .12); x.lineTo(cx - rx, cy + ry * .12); x.closePath(); x.fill(); } }),
  strata: (pts, seed) => ({ key: x => { for (const p of pts) line(x, wob(p, 4, seed), 2.2); } }),
};
export const PATH_B = [[150, 1878], [300, 1640], [560, 1470], [720, 1290], [470, 1130], [560, 990], [760, 930]];
export const WELL = { cx: 540, cy: 1320, rx: 240, ry: 84, irx: 186, iry: 60, h: 200 };
export const VIEWS = [
  { name: 'the tyrant', order: [B, R, G, O], items: [it.bok(B, 42, 1050, PAL.prus, .92, 0, { seed: 3 }), it.sun(330, 650, 175), it.ridge(G, 1010, 60, 5, PAL.greenL), it.ridge(G, 1190, 80, 9, PAL.green),
      it.tree(150, 1260, 260, 1, PAL.pine, 11), it.tree(420, 1215, 200, .8, PAL.greenD, 12),
      it.poly(O, [[1100, 742], [960, 738], [820, 750], [700, 790], [640, 880], [612, 1060], [566, 1300], [520, 1560], [470, 1900], [1100, 1900]], '#c99a52', true, 2), it.strata([[[660, 900], [800, 880], [1040, 900]], [[630, 1080], [820, 1050], [1040, 1085]], [[590, 1290], [780, 1260], [1040, 1300]], [[540, 1540], [760, 1500], [1040, 1540]]], 4),
      it.ridge(G, 1590, 36, 13, PAL.greenD), it.path([[30, 1560], [180, 1480], [330, 1440], [480, 1436]], 70, PAL.ochreL), it.grass(1620, 1860, 46, 7), it.mist(540, 1105, 1500, 54)] },
  { name: 'the bargain', order: [B, R, G, O], items: [it.bok(B, 42, 720, PAL.sky, .95, 0, { seed: 5 }), it.ridge(G, 650, 50, 21, PAL.greenL), it.tree(140, 800, 170, .8, PAL.greenL, 21, PAL.woodL), it.tree(400, 780, 150, .7, PAL.greenL, 22, PAL.woodL),
      it.poly(O, [[1100, 520], [880, 512], [720, 570], [640, 700], [610, 940], [1100, 960]], '#c99a52', true, 3), it.cave(830, 900, 120, 170), it.strata([[[700, 640], [860, 610], [1040, 640]], [[650, 760], [700, 740]], [[960, 760], [1040, 770]]], 6),
      it.ridge(G, 930, 26, 31, PAL.green), it.path(PATH_B, 96, PAL.ochreL), it.tree(120, 1190, 230, 1.05, PAL.greenD, 23), it.tree(930, 1330, 250, 1.1, PAL.pine, 24), it.tree(120, 1730, 280, 1.3, PAL.pine, 25),
      it.grass(1000, 1860, 60, 9), it.mist(540, 985, 1500, 44)] },
  { name: 'the long way', order: [B, R, G, O], items: [it.bok(B, 42, 900, PAL.skyL, .9, 0, { seed: 7 }), it.bok(R, 700, 1010, PAL.beniP, 0, .8, { seed: 8 }), it.sun(560, 350, 84), it.ridge(G, 1010, 44, 41, PAL.greenL), it.ridge(G, 1170, 30, 43, PAL.green),
      it.path([[-40, 1380], [300, 1320], [640, 1360], [1120, 1290]], 110, PAL.ochreL), it.tree(230, 1330, 620, 1.7, PAL.greenD, 41), it.tree(900, 1120, 190, .8, PAL.greenL, 42, PAL.woodL),
      it.ridge(G, 1690, 30, 45, PAL.greenD), it.grass(1200, 1860, 70, 11), it.mist(540, 1075, 1500, 46)] },
  { name: 'another king', order: [B, R, G, O], items: [it.bok(B, 42, 1050, PAL.prus, .85, 0, { seed: 9 }), it.ridge(G, 980, 50, 51, PAL.greenL), it.tree(900, 1100, 230, 1, PAL.greenD, 51),
      it.poly(O, [[-40, 330], [420, 290], [640, 400], [740, 640], [760, 1000], [720, 1320], [-40, 1380]], '#c99a52', true, 5), it.cave(350, 1290, 270, 520), it.strata([[[60, 470], [330, 430], [600, 480]], [[640, 700], [730, 720]], [[650, 1000], [745, 1010]]], 8),
      it.ridge(G, 1340, 22, 53, PAL.green), it.ridge(G, 1660, 30, 55, PAL.greenD), it.grass(1380, 1860, 60, 13)] },
  { name: 'the well', order: [B, R, G, O], items: [it.bok(B, 42, 1150, PAL.prusD, .96, .1, { seed: 11 }), it.ridge(G, 1030, 40, 61, PAL.pine), it.tree(130, 1110, 330, 1.3, PAL.pine, 61, PAL.woodD), it.tree(960, 1090, 300, 1.2, PAL.pine, 62, PAL.woodD),
      it.ridge(G, 1140, 24, 63, PAL.greenD), it.ridge(G, 1640, 30, 65, '#3e5a3a'), it.grass(1170, 1860, 50, 15), { mist: x => { x.fillStyle = PAL.paper; x.beginPath(); x.arc(800, 350, 92, 0, TAU); x.fill(); x.strokeStyle = PAL.sumi; x.lineWidth = 2.6; x.stroke(); } }, it.mist(540, 760, 1500, 44, .9)] },
  { name: 'morning', order: [B, R, G, O], items: [it.bok(B, 42, 860, PAL.sky, .9, 0, { seed: 13 }), it.bok(R, 760, 1010, PAL.beniP, 0, .9, { seed: 14 }), it.sun(540, 1000, 200), it.ridge(G, 990, 44, 71, PAL.greenL), it.ridge(G, 1160, 30, 73, PAL.green),
      it.tree(150, 1180, 240, 1, PAL.greenD, 71), it.tree(930, 1210, 260, 1.1, PAL.greenD, 72), it.poly(O, [[380, 1620], [420, 1500], [520, 1450], [640, 1470], [700, 1560], [720, 1640]], PAL.greyL, true, 7),
      it.ridge(G, 1630, 30, 75, PAL.greenD), it.grass(1200, 1860, 70, 17), it.mist(540, 1090, 1500, 44)] },
];
