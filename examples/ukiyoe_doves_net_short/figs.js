// Flat woodblock figures for "The Doves and the Net": original drawings, flat fills under a sumi key line
import { PAL, smooth } from './print.js';
import { TAU } from './lib.js';
const K = (x, w = 3) => { x.lineWidth = w; x.strokeStyle = PAL.sumi; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); };
const blob = (x, pts, fill, w = 3) => { x.beginPath(); smooth(x, pts, true); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const poly = (x, pts, fill, w = 3) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const ell = (x, cx, cy, rx, ry, fill, w = 3, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) K(x, w); };
const ln = (x, pts, w = 3, col = PAL.sumi) => { x.beginPath(); smooth(x, pts); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
const BEAK = '#d98a2b', GOLD = '#e0b040';
export const DOVE = '#f6efdc', DOVEG = '#c9d0cc';
// a dove in profile, facing right; origin at the body centre. o: dir, rot, col, flap (null = folded wing, -1..1), look [x, y], worry 0..1, mouth 0..1,
// peck 0..1 (head down to the ground), stand (legs), king (red collar and a small gold crest). The beak tip is near (106, -49) * s.
export function dove(x, cx, cy, s, o = {}) {
  const C = o.col || DOVE, WG = o.col === DOVEG ? '#aab4b2' : '#e3dcc6', f = o.flap ?? null, look = o.look || [0, 0], mo = o.mouth || 0, pk = o.peck || 0, wr = o.worry || 0;
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(s * (o.dir ?? 1), s);
  if (o.stand) for (const lx of [-10, 14]) { ln(x, [[lx, 26], [lx + 2, 56]], 5, BEAK); ln(x, [[lx - 10, 60], [lx + 2, 56], [lx + 16, 60]], 5, BEAK); }
  if (f !== null && f < 0) poly(x, [[28, -4], [-36, -8 - 120 * f], [-74, -4 - 62 * f], [-40, -2]], WG);
  poly(x, [[-48, -10], [-112, -24], [-120, 2], [-106, 22], [-50, 16]], C); ln(x, [[-112, -8], [-70, -2]], 2.2, PAL.grey); ln(x, [[-108, 10], [-70, 6]], 2.2, PAL.grey);
  blob(x, [[-62, 2], [-36, -32], [14, -40], [52, -26], [60, 6], [30, 34], [-24, 34]], C);
  const hx = 58 + pk * 14, hy = -52 + pk * 84, nk = [[36, -16], [hx - 4, hy + 10]];
  ln(x, nk, 38, PAL.sumi); ln(x, nk, 32, C);
  if (o.king) { const m = [(36 + hx - 4) / 2, (-16 + hy + 10) / 2]; ln(x, [[m[0] - 17, m[1] - 5], [m[0] + 17, m[1] + 7]], 11, PAL.sumi); ln(x, [[m[0] - 16, m[1] - 5], [m[0] + 16, m[1] + 7]], 6, PAL.beni); }
  poly(x, [[hx + 18, hy - 5], [hx + 48, hy + 3 - mo * 8], [hx + 18, hy + 6]], BEAK, 2.6); if (mo > .05) { poly(x, [[hx + 15, hy + 4], [hx + 15, hy + 14 + mo * 4], [hx + 40, hy + 9 + mo * 15]], PAL.beni, 2); poly(x, [[hx + 14, hy + 9 + mo * 4], [hx + 42, hy + 9 + mo * 16], [hx + 12, hy + 15 + mo * 5]], BEAK, 2.6); }
  if (o.king) for (const [a, b] of [[-10, -34], [2, -40], [14, -34]]) { ell(x, hx + a, hy + b + 8, 5, 12, GOLD, 2.2, a * .03); }
  ell(x, hx, hy, 25, 23, C);
  const r = 8.5 + wr * 2; ell(x, hx + 8, hy - 4, r, r, PAL.white, 2.4); ell(x, hx + 8 + look[0] * 3.6, hy - 4 + look[1] * 3.6, 4.4, 4.4, PAL.sumi, 0);
  if (wr > .05) ln(x, [[hx - 6, hy - 14 - wr * 8], [hx + 18, hy - 17 + wr * 3]], 3.6);
  if (f === null) { blob(x, [[-50, -8], [-8, -30], [36, -16], [22, 14], [-32, 18]], WG); ln(x, [[-40, 6], [-8, 2], [14, -4]], 2.4, PAL.grey); ln(x, [[-36, -6], [-8, -10], [14, -14]], 2.4, PAL.grey); }
  else if (f >= 0) { poly(x, [[30, -20], [-30, -26 - 140 * f], [-80, -16 - 74 * f], [-40, -10]], WG); ln(x, [[-30, -26 - 140 * f], [-16, -18 - 52 * f]], 2.4, PAL.grey); ln(x, [[-56, -20 - 104 * f], [-30, -14 - 40 * f]], 2.4, PAL.grey); }
  x.restore();
}
// a net: pts is its outline; the mesh is two sets of diagonals clipped to it, the rim is a rope
export function net(x, pts, o = {}) { const sp = o.sp || 46, w = o.w || 3.2; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  x0 -= 40; x1 += 40; y0 -= 40; y1 += 40; const h = y1 - y0;
  x.save(); x.beginPath(); smooth(x, pts, true); x.fillStyle = 'rgba(138,106,72,.13)'; x.fill(); x.clip();
  x.lineWidth = w; x.strokeStyle = '#6b4a2c'; x.lineCap = 'round'; x.beginPath(); for (let k = Math.floor((x0 - h) / sp) * sp; k < x1 + h; k += sp) { x.moveTo(k, y0); x.lineTo(k + h, y1); x.moveTo(k + h, y0); x.lineTo(k, y1); } x.stroke(); x.restore();
  x.beginPath(); smooth(x, pts, true); x.lineJoin = 'round'; x.lineWidth = w + 6; x.strokeStyle = PAL.sumi; x.stroke(); x.lineWidth = w + 1.5; x.strokeStyle = PAL.straw; x.stroke(); }
// a hunter in profile, facing right; origin at the feet, about 275 tall. o: dir, run (phase or null), arm (radians above the horizontal), slump 0..1, mouth
export function hunter(x, cx, cy, s, o = {}) { const run = o.run ?? null, sl = o.slump || 0, CL = '#e7dcc0';
  x.save(); x.translate(cx, cy); x.scale(s * (o.dir ?? 1), s);
  for (const sg of [-1, 1]) { const a = run === null ? sg * .2 : sg * Math.sin(run), fy = run === null ? 0 : -Math.max(0, -a) * 22, p = [[0, -112], [a * 30 + (run !== null ? 12 : 0), -56], [a * 50, fy]]; ln(x, p, 22, PAL.sumi); ln(x, p, 16, CL); ln(x, [[a * 50 - 4, fy], [a * 50 + 22, fy]], 10, PAL.sumi); }
  const dx = sl * 14, dy = sl * 16;
  poly(x, [[-28, -106], [28, -106], [24 + dx, -214 + dy], [-24 + dx, -214 + dy]], PAL.ai, 3.2); ln(x, [[-27, -124], [27, -124]], 9, PAL.sumi); ln(x, [[-26, -124], [26, -124]], 5, PAL.ochre);
  const sx = 4 + dx, sy = -198 + dy, ar = o.arm ?? -1.2, hd = [sx + Math.cos(ar) * 78, sy - Math.sin(ar) * 78]; ln(x, [[sx, sy], hd], 18, PAL.sumi); ln(x, [[sx, sy], hd], 12, PAL.skin); ell(x, hd[0], hd[1], 10, 10, PAL.skin, 2.6);
  const hx = 6 + sl * 26, hy = -246 + sl * 30; ell(x, hx, hy, 28, 28, PAL.skin, 3);
  blob(x, [[hx - 32, hy - 6], [hx - 26, hy - 32], [hx + 2, hy - 44], [hx + 30, hy - 30], [hx + 32, hy - 8], [hx, hy - 14]], PAL.ochre, 3);
  ell(x, hx + 13, hy - 1, 3.4, 3.4, PAL.sumi, 0); ln(x, [[hx + 4, hy - 10 - sl * 3], [hx + 22, hy - 9 + sl * 5]], 3.2); ln(x, [[hx + 6, hy + 11], [hx + 27, hy + 13 + sl * 4]], 5);
  if (o.mouth) ell(x, hx + 15, hy + 19, 5, 6, PAL.beni, 1.8);
  x.restore(); }
// a mouse in profile, facing right; origin on the ground under the body. o: dir, chew 0..1, tail (-1..1), smile
export function mouse(x, cx, cy, s, o = {}) { const MC = '#b79a7c', MP = '#eab9a4', ch = o.chew || 0;
  x.save(); x.translate(cx, cy); x.scale(s * (o.dir ?? 1), s);
  const tl = [[-70, -18], [-118, -8], [-148, -38 + (o.tail || 0) * 12], [-128, -72 + (o.tail || 0) * 8]]; ln(x, tl, 10, PAL.sumi); ln(x, tl, 5, MP);
  blob(x, [[-80, -4], [-72, -58], [-22, -88], [36, -74], [62, -40], [50, -2], [-20, 4]], MC, 3.2);
  ell(x, -42, 0, 19, 8, MP, 2.4); ell(x, 30, 0, 19, 8, MP, 2.4);
  const hx = 66, hy = -64 + ch * 5;
  ell(x, hx - 24, hy - 36, 25, 27, MC, 3); ell(x, hx - 24, hy - 36, 14, 16, MP, 0);
  blob(x, [[hx - 38, hy - 4], [hx - 24, hy - 32], [hx + 10, hy - 30], [hx + 56, hy], [hx + 52, hy + 14], [hx + 8, hy + 26], [hx - 26, hy + 20]], MC, 3.2);
  ell(x, hx + 55, hy + 6, 7, 6.5, PAL.sumi, 0); ell(x, hx + 12, hy - 8, 7.5, 7.5, PAL.sumi, 0); ell(x, hx + 14, hy - 10, 2.4, 2.4, PAL.white, 0);
  for (const q of [22, 34]) ln(x, [[hx + 42, hy + 9], [hx + 14, hy + q]], 1.8);
  if (ch > .02) { x.fillStyle = PAL.white; x.fillRect(hx + 38, hy + 14, 9, 7 + ch * 5); x.lineWidth = 1.8; x.strokeStyle = PAL.sumi; x.strokeRect(hx + 38, hy + 14, 9, 7 + ch * 5); } else if (o.smile) ln(x, [[hx + 26, hy + 17], [hx + 38, hy + 20], [hx + 48, hy + 14]], 2.6);
  const ar = [[30, -42], [58, -26 + ch * 4], [86, -22 + ch * 3]]; ln(x, ar, 13, PAL.sumi); ln(x, ar, 8, MC); ell(x, 88, -22 + ch * 3, 7, 6, MP, 2);
  x.restore(); }
// a grain of rice
export function grain(x, cx, cy, rot = 0, s = 1) { x.save(); x.translate(cx, cy); x.rotate(rot); ell(x, 0, 0, 9 * s, 4.2 * s, PAL.white, 2); x.restore(); }
