// Flat woodblock figures for "The Tortoise and the Geese": original drawings, flat fills under a sumi key line
import { PAL, smooth } from './print.js';
import { TAU } from './lib.js';
const K = (x, w = 3) => { x.lineWidth = w; x.strokeStyle = PAL.sumi; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); };
const blob = (x, pts, fill, w = 3) => { x.beginPath(); smooth(x, pts, true); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const poly = (x, pts, fill, w = 3) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const ell = (x, cx, cy, rx, ry, fill, w = 3, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) K(x, w); };
const ln = (x, pts, w = 3, col = PAL.sumi) => { x.beginPath(); smooth(x, pts); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
const BEAK = '#d98a2b';
// goose, origin at the body centre, facing right. o: dir, flap (-1..1, null = folded wing), carry (head bent down to hold the stick), talk (0..1), stand, bowed (0..1)
// when carrying, the beak tip is at (95, 121) * s from the origin
export function goose(x, cx, cy, s, o = {}) {
  const C = PAL.white, f = o.flap ?? null, bow = o.bowed || 0;
  x.save(); x.translate(cx, cy); x.scale(s * (o.dir ?? 1), s);
  if (o.stand) for (const lx of [-14, 12]) { ln(x, [[lx, 26], [lx + 2, 72]], 5, BEAK); ln(x, [[lx - 10, 76], [lx + 2, 72], [lx + 16, 76]], 5, BEAK); }
  if (f !== null && f < 0) poly(x, [[28, -4], [-36, -8 - 120 * f], [-70, -4 - 62 * f], [-40, -2]], C);       // wing on the down-stroke sits behind the body
  poly(x, [[-58, -14], [-104, -24], [-98, 8], [-60, 14]], C);
  blob(x, [[-70, 0], [-40, -30], [20, -34], [66, -14], [62, 16], [10, 34], [-44, 26]], C);
  const [hx, hy] = o.carry ? [95, 92] : [112 + bow * 14, -52 + bow * 60], nk = o.carry ? [[52, -8], [88, 10], [98, 50], [hx, hy]] : [[50, -12], [84, -18], [100 + bow * 10, -30 + bow * 30], [hx, hy]];
  ln(x, nk, 26, PAL.sumi); ln(x, nk, 20, C);
  const tk = o.talk || 0;
  if (o.carry) { poly(x, [[hx - 9, hy + 8], [hx + 9, hy + 8], [hx, hy + 34]], BEAK); }
  else { poly(x, [[hx + 10, hy - 8], [hx + 46, hy - 2 - tk * 9], [hx + 12, hy + 2]], BEAK); poly(x, [[hx + 10, hy + 1], [hx + 42, hy + 3 + tk * 12], [hx + 10, hy + 9]], BEAK); }
  ell(x, hx, hy, 18, 15, C); ell(x, hx + 5, hy - 3, 3.2, 3.2, PAL.sumi, 0);
  if (f === null) { blob(x, [[-62, -6], [-20, -26], [34, -16], [20, 10], [-40, 14]], C); ln(x, [[-48, 4], [-10, 0], [16, -6]], 2.4, PAL.grey); ln(x, [[-44, -6], [-10, -10], [14, -14]], 2.4, PAL.grey); }
  else if (f >= 0) { poly(x, [[28, -18], [-36, -22 - 130 * f], [-74, -14 - 66 * f], [-40, -10]], C); ln(x, [[-36, -22 - 130 * f], [-20, -16 - 50 * f]], 2.4, PAL.grey); ln(x, [[-56, -18 - 96 * f], [-32, -12 - 36 * f]], 2.4, PAL.grey); }
  x.restore();
}
// tortoise, facing right. o: dir, rot, mouth (0..1), kick (phase), droop (0..1 head lowered), look (-1..1 eye), byMouth (place the mouth, not the body, at cx, cy)
export const TMOUTH = [150, -20];
export function tortoise(x, cx, cy, s, o = {}) {
  const SK = '#b7ae62', SH = '#5c7a44', SHL = '#7f9a55', kick = o.kick ?? null, sw = k => kick === null ? 0 : Math.sin(kick + k) * 9, dr = o.droop || 0, mo = o.mouth || 0;
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(s * (o.dir ?? 1), s); if (o.byMouth) x.translate(-TMOUTH[0], -TMOUTH[1]);
  poly(x, [[-78, 14], [-104, 26], [-78, 30]], SK);
  for (const [lx, k] of [[-46, 0], [42, Math.PI]]) { x.beginPath(); x.roundRect(lx - 15 + sw(k), 18, 30, 44, 12); x.fillStyle = SK; x.fill(); K(x); }
  const hx = 124, hy = -26 + dr * 34, nk = [[62, 6], [92, -2 + dr * 14], [hx - 8, hy + 4]];
  ln(x, nk, 30, PAL.sumi); ln(x, nk, 24, SK);
  if (mo > .05) { poly(x, [[hx - 2, hy + 2], [hx + 28, hy - 4 - mo * 6], [hx + 26, hy + 12 + mo * 16], [hx, hy + 12 + mo * 8]], PAL.beni, 2.4); }
  blob(x, [[hx - 22, hy], [hx - 10, hy - 20], [hx + 14, hy - 20], [hx + 28, hy - 6 - mo * 5], [hx + 6, hy + 4], [hx - 12, hy + 14]], SK);
  if (mo <= .05) ln(x, [[hx + 26, hy + 6], [hx + 8, hy + 5]], 2.6);
  ell(x, hx + 6, hy - 8, 6.5, 6.5, PAL.white, 2); ell(x, hx + 7 + (o.look || 0) * 2.5, hy - 7 + Math.abs(o.look || 0) * 2, 3, 3, PAL.sumi, 0);
  x.beginPath(); x.moveTo(-84, 20); x.ellipse(0, 20, 84, 66, 0, Math.PI, 0); x.closePath(); x.fillStyle = SH; x.fill(); K(x, 3.4);
  x.save(); x.beginPath(); x.ellipse(0, 20, 84, 66, 0, Math.PI, 0); x.clip();
  poly(x, [[-22, -42], [22, -42], [36, -12], [22, 20], [-22, 20], [-36, -12]], SHL, 2.4); for (const [a, b] of [[[-22, -42], [-34, -70]], [[22, -42], [34, -70]], [[36, -12], [90, -16]], [[-36, -12], [-90, -16]]]) ln(x, [a, b], 2.4);
  x.restore();
  x.beginPath(); x.roundRect(-90, 12, 180, 17, 8); x.fillStyle = '#ddd29a'; x.fill(); K(x);
  x.restore();
}
// a child, origin at the feet. o: dir, col, arm (rad above horizontal for the pointing arm, null = both down), jump, mouth
export function child(x, cx, cy, s, o = {}) {
  const col = o.col || PAL.beni, arm = o.arm ?? null;
  x.save(); x.translate(cx, cy - (o.jump || 0)); x.scale(s * (o.dir ?? 1), s);
  for (const lx of [-9, 9]) ln(x, [[lx, -46], [lx, 0], [lx + 9, 0]], 7, PAL.sumi);
  ln(x, [[-14, -98], [-24, -62]], 9, PAL.sumi); ln(x, [[-14, -98], [-24, -62]], 5, PAL.skin);
  poly(x, [[-17, -106], [17, -106], [24, -42], [-24, -42]], col);
  if (arm !== null) { const p = [[14, -98], [14 + Math.cos(arm) * 52, -98 - Math.sin(arm) * 52]]; ln(x, p, 9, PAL.sumi); ln(x, p, 5, PAL.skin); } else { ln(x, [[14, -98], [24, -62]], 9, PAL.sumi); ln(x, [[14, -98], [24, -62]], 5, PAL.skin); }
  ell(x, 2, -126, 21, 21, PAL.skin); x.beginPath(); x.ellipse(0, -131, 22, 17, 0, Math.PI * .95, TAU * 1.02); x.fillStyle = PAL.sumi; x.fill();
  ell(x, 10, -126, 2.6, 2.6, PAL.sumi, 0); if (o.mouth) ell(x, 12, -116, 4, 5, PAL.beni, 1.5); else ln(x, [[8, -116], [15, -117]], 2);
  x.restore();
}
export function stick(x, x0, y0, x1, y1) { ln(x, [[x0, y0], [x1, y1]], 17, PAL.sumi); ln(x, [[x0, y0], [x1, y1]], 11, PAL.woodL); }
