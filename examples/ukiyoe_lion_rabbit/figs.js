// Flat woodblock figures for "The Lion and the Rabbit": original drawings, flat fills under a sumi key line
import { PAL, smooth } from './print.js';
import { TAU } from './lib.js';
const K = (x, w = 3) => { x.lineWidth = w; x.strokeStyle = PAL.sumi; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); };
const blob = (x, pts, fill, w = 3) => { x.beginPath(); smooth(x, pts, true); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const ell = (x, cx, cy, rx, ry, fill, w = 3, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) K(x, w); };
const ln = (x, pts, w = 3, col = PAL.sumi) => { x.beginPath(); smooth(x, pts); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
// o: dir (1 faces right), walk (phase), head (rad, + looks down), mouth (0..1), sit, rot, tail
export function lion(x, cx, cy, s, o = {}) {
  const BODY = '#d79a3e', MANE = '#7a4a26', FACE = '#e6b765', ph = o.walk ?? null, sw = k => ph === null ? 0 : Math.sin(ph + k) * 16;
  x.save(); x.translate(cx, cy); x.scale(s * (o.dir ?? 1), s); x.rotate(o.rot || 0);
  const tw = Math.sin(o.tail || 0) * 14;
  ln(x, [[-92, -18], [-128, -30], [-150, -62 + tw], [-140, -96 + tw]], 9, PAL.sumi); ln(x, [[-92, -18], [-128, -30], [-150, -62 + tw], [-140, -96 + tw]], 5, BODY);
  ell(x, -138, -104 + tw, 11, 17, MANE, 3, .3);
  if (o.sit) { blob(x, [[-100, 40], [-104, -6], [-60, -40], [0, -62], [56, -60], [70, -20], [58, 20], [40, 62], [-40, 66], [-92, 64]], BODY); ell(x, -62, 50, 42, 24, BODY); for (const lx of [36, 60]) { x.beginPath(); x.roundRect(lx - 11, -6, 22, 76, 9); x.fillStyle = BODY; x.fill(); K(x); } }
  else { for (const [lx, k] of [[-74, 0], [56, Math.PI]]) { x.beginPath(); x.roundRect(lx - 11 + sw(k) * .9, 16, 22, 66, 9); x.fillStyle = '#c4892f'; x.fill(); K(x); }
    blob(x, [[-104, -8], [-88, -48], [-30, -58], [34, -58], [78, -36], [80, 10], [42, 34], [-52, 34], [-100, 20]], BODY);
    for (const [lx, k] of [[-52, Math.PI], [76, 0]]) { x.beginPath(); x.roundRect(lx - 11 + sw(k) * .9, 14, 22, 68, 9); x.fillStyle = BODY; x.fill(); K(x); } }
  x.save(); x.translate(58, -42); x.rotate(o.head || 0);
  const m = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 66 : 54; m.push([24 + Math.cos(a) * r, -16 + Math.sin(a) * r]); } blob(x, m, MANE);
  for (const ex of [14, 56]) ell(x, ex, -52, 11, 12, FACE);
  ell(x, 36, -14, 37, 35, FACE);
  const mo = o.mouth || 0;
  if (mo > .05) { x.beginPath(); x.moveTo(40, 0); x.lineTo(78, -6 - mo * 4); x.lineTo(76, 14 + mo * 22); x.lineTo(44, 14 + mo * 14); x.closePath(); x.fillStyle = PAL.beni; x.fill(); K(x); x.beginPath(); x.moveTo(60, -4); x.lineTo(64, 6); x.lineTo(68, -5); x.fillStyle = PAL.white; x.fill(); K(x, 2); }
  ell(x, 62, -8 - mo * 4, 20, 13, PAL.white); ell(x, 76, -13 - mo * 4, 6, 5, PAL.sumi, 0);
  ln(x, [[24, -30], [38, -24], [48, -27]], 4.5); ell(x, 38, -19, 3.4, 3.4, PAL.sumi, 0);
  x.restore(); x.restore();
}
// o: dir, bow (0..1), ear (rad), sit
export function rabbit(x, cx, cy, s, o = {}) {
  const C = PAL.white, bow = o.bow || 0;
  x.save(); x.translate(cx, cy); x.scale(s * (o.dir ?? 1), s);
  ell(x, -36, -8, 9, 9, C); for (const lx of [-18, 16]) ell(x, lx + (o.hop || 0) * 8, 22, 15, 7, C);
  ell(x, 0, 0, 36, 25, C, 3, -.1 + bow * .25);
  x.save(); x.translate(26, -16 + bow * 20); x.rotate(bow * .9);
  for (const [a, k] of [[-.5, 0], [-.15, 1]]) { x.save(); x.rotate(a + (o.ear || 0) * (k ? 1 : .7)); ell(x, 0, -36, 7, 25, C); ell(x, 0, -34, 2.5, 15, PAL.beniL, 0); x.restore(); }
  ell(x, 6, 0, 18, 16, C); ell(x, 13, -3, 2.6, 2.6, PAL.sumi, 0); ell(x, 23, 3, 2.4, 2, PAL.beni, 0);
  x.restore(); x.restore();
}
export function deer(x, cx, cy, s, o = {}) {
  const C = '#c98b4a', ph = o.walk ?? null, sw = k => ph === null ? 0 : Math.sin(ph + k) * 9;
  x.save(); x.translate(cx, cy); x.scale(s * (o.dir ?? 1), s);
  for (const [lx, k] of [[-26, 0], [22, Math.PI], [-18, Math.PI], [30, 0]]) ln(x, [[lx, 10], [lx + sw(k) * .5, 36], [lx + sw(k), 62]], 5);
  blob(x, [[-42, -6], [-30, -24], [20, -26], [40, -14], [38, 12], [-10, 18], [-40, 12]], C);
  for (const [dx, dy] of [[-18, -10], [-2, -14], [12, -8], [-8, 0]]) ell(x, dx, dy, 3, 3, PAL.white, 0);
  const h = o.graze ? 40 : 0; blob(x, [[28, -18], [44, -52 + h], [58, -56 + h], [46, -2]], C); ell(x, 58, -60 + h, 15, 10, C, 3, -.3); ell(x, 62, -62 + h, 2, 2, PAL.sumi, 0);
  if (!o.doe) { ln(x, [[52, -68 + h], [48, -92 + h], [38, -104 + h]], 3.5); ln(x, [[49, -86 + h], [60, -98 + h]], 3.5); }
  ell(x, -44, -8, 6, 8, PAL.white); x.restore();
}
export function crane(x, cx, cy, s, o = {}) {
  const ph = o.walk ?? null, sw = k => ph === null ? 0 : Math.sin(ph + k) * 8;
  x.save(); x.translate(cx, cy); x.scale(s * (o.dir ?? 1), s);
  for (const k of [0, Math.PI]) ln(x, [[sw(k) * .2, 8], [sw(k) * .6, 34], [sw(k), 60]], 3.5);
  blob(x, [[-40, -4], [-10, -22], [22, -14], [26, 4], [0, 14], [-30, 8]], PAL.white); ln(x, [[-40, -4], [-56, 4]], 8); ln(x, [[20, -12], [34, -40], [30, -64], [40, -78]], 9, PAL.sumi); ln(x, [[20, -12], [34, -40], [30, -64], [40, -78]], 5, PAL.white);
  ell(x, 42, -80, 9, 7, PAL.white); ell(x, 41, -86, 5, 3, PAL.beni, 0); ln(x, [[50, -79], [70, -74]], 4); x.restore();
}
