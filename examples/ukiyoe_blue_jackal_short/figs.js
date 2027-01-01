// Flat woodblock figures for "The Blue Jackal": original drawings, flat fills under a sumi key line
import { PAL, smooth } from './print.js';
import { TAU } from './lib.js';
const K = (x, w = 3) => { x.lineWidth = w; x.strokeStyle = PAL.sumi; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); };
const blob = (x, pts, fill, w = 3) => { x.beginPath(); smooth(x, pts, true); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const ell = (x, cx, cy, rx, ry, fill, w = 3, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) K(x, w); };
const ln = (x, pts, w = 3, col = PAL.sumi) => { x.beginPath(); smooth(x, pts); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
// o: dir (1 faces right), walk (phase), head (rad, + looks down), mouth (0..1), sit, rot, tail
export function lion(x, cx, cy, s, o = {}) {
  const TG = !!o.tiger, BODY = TG ? '#e0872c' : '#d79a3e', MANE = '#7a4a26', FACE = TG ? '#eba04a' : '#e6b765', ph = o.walk ?? null, sw = k => ph === null ? 0 : Math.sin(ph + k) * 16;
  x.save(); x.translate(cx, cy); x.scale(s * (o.dir ?? 1), s); x.rotate(o.rot || 0);
  const tw = Math.sin(o.tail || 0) * 14;
  ln(x, [[-92, -18], [-128, -30], [-150, -62 + tw], [-140, -96 + tw]], 9, PAL.sumi); ln(x, [[-92, -18], [-128, -30], [-150, -62 + tw], [-140, -96 + tw]], 5, BODY);
  ell(x, -138, -104 + tw, 11, 17, MANE, 3, .3);
  if (o.sit) { blob(x, [[-100, 40], [-104, -6], [-60, -40], [0, -62], [56, -60], [70, -20], [58, 20], [40, 62], [-40, 66], [-92, 64]], BODY); ell(x, -62, 50, 42, 24, BODY); for (const lx of [36, 60]) { x.beginPath(); x.roundRect(lx - 11, -6, 22, 76, 9); x.fillStyle = BODY; x.fill(); K(x); } }
  else { for (const [lx, k] of [[-74, 0], [56, Math.PI]]) { x.beginPath(); x.roundRect(lx - 11 + sw(k) * .9, 16, 22, 66, 9); x.fillStyle = '#c4892f'; x.fill(); K(x); }
    blob(x, [[-104, -8], [-88, -48], [-30, -58], [34, -58], [78, -36], [80, 10], [42, 34], [-52, 34], [-100, 20]], BODY); if (TG) for (const q of [-78, -50, -22, 6, 34]) ln(x, [[q, -50], [q + 8, -30], [q + 2, -8]], 7);
    for (const [lx, k] of [[-52, Math.PI], [76, 0]]) { x.beginPath(); x.roundRect(lx - 11 + sw(k) * .9, 14, 22, 68, 9); x.fillStyle = BODY; x.fill(); K(x); } }
  x.save(); x.translate(58, -42); x.rotate(o.head || 0);
  const m = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 66 : 54; m.push([24 + Math.cos(a) * r, -16 + Math.sin(a) * r]); } if (!TG) blob(x, m, MANE);
  for (const ex of [14, 56]) ell(x, ex, -52, 11, 12, FACE);
  ell(x, 36, -14, 37, 35, FACE);
  const mo = o.mouth || 0;
  if (mo > .05) { x.beginPath(); x.moveTo(40, 0); x.lineTo(78, -6 - mo * 4); x.lineTo(76, 14 + mo * 22); x.lineTo(44, 14 + mo * 14); x.closePath(); x.fillStyle = PAL.beni; x.fill(); K(x); x.beginPath(); x.moveTo(60, -4); x.lineTo(64, 6); x.lineTo(68, -5); x.fillStyle = PAL.white; x.fill(); K(x, 2); }
  ell(x, 62, -8 - mo * 4, 20, 13, PAL.white); ell(x, 76, -13 - mo * 4, 6, 5, PAL.sumi, 0);
  if (TG) { ln(x, [[22, -46], [28, -36]], 6); ln(x, [[38, -49], [40, -38]], 6); ln(x, [[4, -18], [14, -14]], 6); ln(x, [[6, -2], [16, -2]], 6); } if (o.wide) { ell(x, 38, -22, 9, 9, PAL.white, 2.4); ell(x, 40, -22, 4, 4, PAL.sumi, 0); x.restore(); x.restore(); return; } ln(x, [[24, -30], [38, -24], [48, -27]], 4.5); ell(x, 38, -19, 3.4, 3.4, PAL.sumi, 0);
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

const GOLD = '#e0b040';
export const TAWNY = { body: '#c79a5a', belly: '#ecdcb4', dark: '#8a6238' }, BLUE = { body: '#2f74c0', belly: '#9cc3ea', dark: '#1d4f8f' }, DOGC = { body: '#9a7b62', belly: '#d8c6ac', dark: '#5e4631' }, DOGD = { body: '#6f675e', belly: '#c9c2b4', dark: '#3f3a35' };
export const DYE = '#2f74c0';
const poly = (x, pts, fill, w = 3) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
// a small gold crown; origin at the middle of its base, about 56 wide and 42 tall
export function crown(x, cx, cy, s, rot = 0) { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); poly(x, [[-28, 0], [-32, -36], [-14, -18], [0, -42], [14, -18], [32, -36], [28, 0]], GOLD, 3); ell(x, 0, -9, 5, 5, PAL.beni, 2); x.restore(); }
// a jackal (or a dog) in profile, facing right; origin at the body centre, feet at y = 78.
// o: dir, col (TAWNY, BLUE, DOGC), run (phase or null), sit, head (radians, negative lifts the muzzle), mouth 0..1, look [x, y], worry 0..1, sly, shut (eyes closed),
// crown, dog (floppy ears), tail, rot. Sitting, the head turns about (40, -60); standing, about (52, -34).
export function jackal(x, cx, cy, s, o = {}) {
  const C = o.col || TAWNY, ph = o.run ?? null, mo = o.mouth || 0, look = o.look || [0, 0], wr = o.worry || 0, tw = Math.sin(o.tail || 0) * 12;
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(s * (o.dir ?? 1), s);
  const leg = (lx, k, col) => { const a = ph === null ? 0 : Math.sin(ph + k), p = [[lx, 12], [lx + a * 20, 46], [lx + a * 38, 78 - (ph === null ? 0 : Math.max(0, Math.cos(ph + k)) * 18)]]; ln(x, p, 17, PAL.sumi); ln(x, p, 11, col); };
  if (o.sit) { blob(x, [[-70, 52], [-118, 40 + tw], [-152, 58 + tw * .5], [-124, 80], [-70, 78]], C.body); ell(x, -140, 62 + tw * .6, 12, 10, C.dark, 0);
    blob(x, [[-84, 78], [-90, 30], [-60, -12], [-10, -46], [40, -52], [64, -22], [56, 30], [46, 78]], C.body); blob(x, [[34, -38], [58, -18], [52, 30], [36, 62], [22, 10]], C.belly, 0);
    ell(x, -48, 60, 40, 21, C.body); for (const lx of [24, 46]) { x.beginPath(); x.roundRect(lx - 8, 6, 17, 74, 8); x.fillStyle = C.body; x.fill(); K(x); } }
  else { blob(x, [[-70, -24], [-112, -34 + tw], [-154, -10 + tw], [-142, 20 + tw], [-100, 8], [-70, 2]], C.body); ell(x, -146, 4 + tw, 12, 14, C.dark, 0);
    leg(-56, 0, C.dark); leg(44, Math.PI, C.dark);
    blob(x, [[-80, -8], [-68, -40], [-20, -46], [30, -44], [64, -30], [66, 6], [36, 26], [-40, 26], [-76, 14]], C.body); blob(x, [[-46, 22], [36, 23], [58, 6], [10, 12], [-52, 12]], C.belly, 0);
    leg(-40, Math.PI, C.body); leg(58, 0, C.body); }
  const pv = o.sit ? [40, -60] : [52, -34];
  x.save(); x.translate(pv[0], pv[1]); x.rotate(o.head || 0);
  ln(x, [[-16, 22], [8, -10]], 48, PAL.sumi); ln(x, [[-16, 22], [8, -10]], 42, C.body);
  for (const ex of [0, 22]) { if (o.dog) ell(x, ex - 10, -26, 13, 26, C.dark, 3, .5); else { poly(x, [[ex - 14, -36], [ex + 2, -96], [ex + 18, -38]], C.body); poly(x, [[ex - 6, -42], [ex + 2, -80], [ex + 10, -42]], PAL.beniL, 0); } }
  if (mo > .05) { poly(x, [[36, 6], [94, 4], [84, 10 + mo * 30], [38, 16 + mo * 6]], PAL.beni, 0); poly(x, [[30, 12 + mo * 6], [86, 10 + mo * 32], [80, 20 + mo * 36], [28, 24 + mo * 10]], C.body, 3); }
  blob(x, [[-16, -34], [16, -46], [44, -36], [64, -20], [100, -12], [106, -2], [98, 8], [60, 10], [30, 20], [-8, 14], [-20, -8]], C.body);
  blob(x, [[44, -6], [96, -4], [98, 6], [60, 8], [36, 14]], C.belly, 0); if (mo <= .05) ln(x, [[56, 9], [82, 8], [96, 2]], 2.6);
  ell(x, 103, -7, 8, 7, PAL.sumi, 0);
  if (o.shut) ln(x, [[30, -24], [40, -18], [50, -24]], 4); else { const r = 9.5 + wr * 2.5; ell(x, 40, -22, r, r, PAL.white, 2.4); ell(x, 40 + look[0] * 4, -22 + look[1] * 4, 4.8, 4.8, PAL.sumi, 0); }
  if (wr > .05) ln(x, [[26, -36 - wr * 8], [52, -36 + wr * 3]], 4); else if (o.sly) ln(x, [[26, -31], [54, -39]], 4);
  if (o.crown) crown(x, 12, -42, 1.05, -.12);
  x.restore(); x.restore();
}
// the dyer's vat, 300 wide and 220 tall at s = 1; origin at the middle of its base. Draw part 'back', then whatever is inside, then part 'front'.
export function vat(x, cx, cy, s, part, lvl = 0) { x.save(); x.translate(cx, cy); x.scale(s, s);
  if (part === 'back') { ell(x, 0, -220, 150, 36, PAL.woodD, 3); ell(x, 0, -212 - lvl * 6, 136, 28, DYE, 2); }
  else { x.beginPath(); x.moveTo(-150, -220); x.ellipse(0, -220, 150, 36, 0, Math.PI, 0, true); x.lineTo(122, 0); x.ellipse(0, 0, 122, 22, 0, 0, Math.PI); x.closePath(); x.fillStyle = PAL.wood; x.fill(); K(x, 3.2);
    for (const q of [-150, -60]) { x.beginPath(); const r = 150 - (220 + q) * .127 - 28 * (q > -100 ? 0 : 0); x.ellipse(0, q - 0, 146 - (220 + q) * .11, 34, 0, .12, Math.PI - .12); x.lineWidth = 9; x.strokeStyle = PAL.sumi; x.stroke(); x.lineWidth = 5; x.strokeStyle = PAL.ochre; x.stroke(); }
    for (const q of [-90, -30, 30, 90]) ln(x, [[q, -180 + Math.abs(q) * -.02], [q * .84, 8]], 1.8, PAL.woodD);
    ln(x, [[-96, -196], [-100, -120], [-92, -80]], 7, DYE); ln(x, [[60, -190], [62, -150]], 7, DYE); }
  x.restore(); }
// drops of dye thrown up from (cx, cy); k runs 0..1
export function splash(x, cx, cy, k, s = 1, n = 11) { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * .24, v = (230 + (i * 53 % 90)) * s, px = cx + Math.cos(a) * v * k, py = cy + Math.sin(a) * v * k + 520 * s * k * k; x.save(); x.translate(px, py); x.rotate(a + Math.PI / 2 + k * 2 * Math.cos(a)); ell(x, 0, 0, 9 * s, 15 * s, DYE, 2.4); x.restore(); } }
export function drop(x, cx, cy, s = 1) { ell(x, cx, cy, 6 * s, 10 * s, DYE, 2); }
// a leaf plate of fruit
export function platter(x, cx, cy, s) { ell(x, cx, cy, 58 * s, 15 * s, PAL.greenD, 3); for (const [dx, dy, c] of [[-26, -14, PAL.beni], [2, -20, PAL.ochre], [28, -13, '#5d3b7a'], [-10, -34, PAL.ochre]]) ell(x, cx + dx * s, cy + dy * s, 15 * s, 15 * s, c, 2.6); }
