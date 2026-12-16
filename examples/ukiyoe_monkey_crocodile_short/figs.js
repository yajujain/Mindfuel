// Flat woodblock figures for "The Monkey and the Crocodile": original drawings, flat fills under a sumi key line
import { PAL, smooth } from './print.js';
import { TAU } from './lib.js';
const K = (x, w = 3) => { x.lineWidth = w; x.strokeStyle = PAL.sumi; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); };
const blob = (x, pts, fill, w = 3) => { x.beginPath(); smooth(x, pts, true); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const poly = (x, pts, fill, w = 3) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const ell = (x, cx, cy, rx, ry, fill, w = 3, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) K(x, w); };
const ln = (x, pts, w = 3, col = PAL.sumi) => { x.beginPath(); smooth(x, pts); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
const FUR = '#a06e40', FACE = '#ecd0a0', CG = '#7d9a4e', CGD = '#4f6e38', CB = '#ddd29a', PLUM = '#5d3b7a';
const mixc = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const leg = (x, pts, col, w = 13) => { ln(x, pts, w, PAL.sumi); ln(x, pts, w - 6, col); };

// a monkey seen from the front, sitting; origin under the seat. o: dir, rot, bob, look [x, y], worry 0..1, mouth 0..1, smile 0..1,
// armL / armR: hand positions (local units, left = negative x), legL / legR: foot positions, tail (-1..1 wag), hold ('fruit' in the right hand)
export function monkey(x, cx, cy, s, o = {}) {
  const bob = o.bob || 0, tw = o.tail || 0, look = o.look || [0, 0], wr = o.worry || 0, mo = o.mouth || 0, sm = o.smile || 0;
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(s * (o.dir ?? 1), s);
  const tp = [[-30, -16], [-86, -8], [-116, -48 + tw * 10], [-100, -98 + tw * 14], [-72, -86 + tw * 10]]; ln(x, tp, 16, PAL.sumi); ln(x, tp, 10, FUR);
  const fL = o.legL || [-46, 34], fR = o.legR || [46, 34];
  for (const [d, f] of [[-1, fL], [1, fR]]) { leg(x, [[d * 26, -24], [d * 54, -4], f], FUR, 15); ell(x, f[0] + d * 6, f[1] + 2, 13, 8, FACE, 2.4); }
  blob(x, [[-38, -114 + bob], [-55, -60], [-48, -10], [0, 3], [48, -10], [55, -60], [38, -114 + bob]], FUR, 3.2); ell(x, 0, -50, 27, 36, FACE, 2.2);
  const aL = o.armL || [-60, -28], aR = o.armR || [60, -28];
  for (const [d, a] of [[-1, aL], [1, aR]]) { const sx = d * 38, sy = -100 + bob, mx = (sx + a[0]) / 2 + d * 18, my = (sy + a[1]) / 2 + (a[1] < sy ? 16 : -6); leg(x, [[sx, sy], [mx, my], a], FUR, 15); ell(x, a[0], a[1], 10, 10, FACE, 2.4); }
  if (o.hold === 'fruit') fruit(x, aR[0] + 4, aR[1] - 12, 1.1);
  const hy = -152 + bob;
  for (const d of [-1, 1]) { ell(x, d * 47, hy - 4, 17, 17, FUR, 3); ell(x, d * 47, hy - 4, 8, 8, FACE, 0); }
  ell(x, 0, hy, 47, 43, FUR, 3.2);
  blob(x, [[-31, hy - 20], [-35, hy + 6], [-23, hy + 28], [0, hy + 34], [23, hy + 28], [35, hy + 6], [31, hy - 20], [13, hy - 27], [0, hy - 17], [-13, hy - 27]], FACE, 2.2);
  for (const d of [-1, 1]) { const ex = d * 15, ey = hy - 5, r = 11 + wr * 2; ell(x, ex, ey, r, r, PAL.white, 2.4); ell(x, ex + look[0] * r * .42, ey + look[1] * r * .42, r * .46, r * .46, PAL.sumi, 0);
    if (wr > .05) ln(x, [[ex + d * r * 1.1, ey - r * (1.0 + wr * .1)], [ex - d * r * .6, ey - r * (1.2 + wr * .6)]], 4); }
  ell(x, -4, hy + 10, 2, 2, PAL.sumi, 0); ell(x, 4, hy + 10, 2, 2, PAL.sumi, 0);
  const my = hy + 21;
  if (mo > .08) ell(x, 0, my, 7 + mo * 4, 3 + mo * 8, PAL.beni, 2.2); else ln(x, [[-11, my - 1 - sm * 3], [0, my + 2 + sm * 4], [11, my - 1 - sm * 3]], 2.8);
  x.restore();
}
// a crocodile in profile, facing right; origin on the waterline under the middle of the body. o: dir, rot, mouth 0..1, swish (phase), look [x, y], sly 0..1
export function croc(x, cx, cy, s, o = {}) {
  const mo = o.mouth || 0, ty = Math.sin(o.swish || 0) * 14, look = o.look || [0, 0];
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(s * (o.dir ?? 1), s);
  blob(x, [[-150, -46], [-230, -34 + ty * .4], [-300, -22 + ty * .8], [-372, -12 + ty], [-300, 8 + ty * .8], [-230, 22 + ty * .4], [-150, 36]], CG, 3.2);
  for (let i = 0; i < 4; i++) { const sx = -196 - i * 38, by = -40 + i * 7 + ty * (.25 + i * .18); poly(x, [[sx - 12, by], [sx, by - 20 + i * 2], [sx + 12, by + 2]], CGD, 2.6); }
  const ua = -mo * .3, la = mo * .42;
  if (mo > .05) poly(x, [[160, -8], [176 + 176 * Math.cos(ua), -6 + 176 * Math.sin(ua)], [176 + 176 * Math.cos(la), 4 + 176 * Math.sin(la)]], PAL.beni, 0);
  x.save(); x.translate(176, 2); x.rotate(la);
  for (let tx = 44; tx < 176; tx += 26) poly(x, [[tx - 6, 2], [tx, -11], [tx + 6, 2]], PAL.white, 2);
  blob(x, [[-14, -2], [90, 0], [186, 0], [182, 14], [90, 24], [-14, 36]], CB, 3); x.restore();
  blob(x, [[-170, -44], [-90, -60], [20, -62], [120, -54], [182, -42], [192, 0], [170, 38], [0, 48], [-170, 38], [-186, 0]], CG, 3.4);
  ln(x, [[-150, 18], [-40, 30], [80, 28], [170, 16]], 2.4, CGD);
  for (let i = 0; i < 9; i++) { const sx = -150 + i * 36, by = -56 - Math.sin((i + .5) / 9 * Math.PI) * 5; poly(x, [[sx - 13, by + 2], [sx, by - 24], [sx + 13, by + 2]], CGD, 2.6); }
  x.save(); x.translate(176, -10); x.rotate(ua);
  for (let tx = 44; tx < 180; tx += 26) poly(x, [[tx - 6, 6], [tx, 19], [tx + 6, 6]], PAL.white, 2);
  blob(x, [[-24, -34], [8, -60], [44, -58], [66, -34], [130, -24], [174, -32], [198, -18], [192, 6], [100, 10], [-14, 14]], CG, 3.2);
  ell(x, 30, -42, 14, 14, PAL.white, 2.6); ell(x, 30 + look[0] * 6, -42 + look[1] * 6, 6.5, 6.5, PAL.sumi, 0);
  if (o.sly) ln(x, [[12, -60 + o.sly * 4], [48, -50 + o.sly * 8]], 5);
  ell(x, 184, -20, 3.4, 3.4, PAL.sumi, 0); ln(x, [[90, -6], [130, -10], [170, -8]], 2.2, CGD);
  x.restore(); x.restore();
}
// a rose-apple (jamun): a small dark plum
export function fruit(x, cx, cy, s = 1, rot = 0) { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); ell(x, 0, 0, 11, 14, PLUM, 2.4); ell(x, -3, -5, 3, 4, '#9b7fb5', 0); ln(x, [[0, -14], [2, -21]], 2.4); x.restore(); }
// a small red heart, origin at its centre
export function heart(x, cx, cy, s = 1, a = 1) { if (s <= 0 || a <= 0) return; x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.scale(s, s); x.beginPath(); x.moveTo(0, 26); x.bezierCurveTo(-46, -6, -30, -44, 0, -18); x.bezierCurveTo(30, -44, 46, -6, 0, 26); x.closePath(); x.fillStyle = PAL.beni; x.fill(); K(x, 3.4); x.restore(); }
