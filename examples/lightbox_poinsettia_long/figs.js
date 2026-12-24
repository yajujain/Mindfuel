// Jointed paper silhouettes for the lightbox films: a girl, a boy, villagers. (The plant, gifts and church are drawn in main.js.)
// Everything is drawn in the current fill/stroke colour. Revered figures are plain, upright silhouettes.
import { TAU } from './lib.js';
const limb = (x, x0, y0, a1, l1, a2, l2, w) => { const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke(); return [x2, y2]; };
// o: dir, walk (phase or null), kneel 0..1, fall 0..1, raise / raise2 0..1 (front / back arm), stoop (radians), head (radians),
//    robe, bark, bow, crown, tiara, veil, jata, beard, hat, brim (wide hat), braid, pack (bundle on the back), cloak, staff
export function person(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, kn = o.kneel || 0, fall = o.fall || 0, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * .5, ra = o.raise || 0, ra2 = o.raise2 || 0;
  x.save(); x.translate(px, gy); x.scale(s * dir, s); x.rotate(fall * Math.PI / 2 * .98); if (fall > 0) x.translate(0, -fall * 16);
  const hipY = -150 + kn * 62, lean = kn * .42 + (o.stoop || 0) + (ph == null ? 0 : .04);
  if (kn > .02) { limb(x, 4, hipY, 1.25 * kn + .1, 78, -.35 * kn - .2, 76, 30); limb(x, -6, hipY, -.2, 76, -1.35 * kn, 70, 30); }
  else { limb(x, 2, hipY, sw, 78, sw * .5 - Math.max(0, -sw) * .7, 76, 30); limb(x, -2, hipY, -sw, 78, -sw * .5 - Math.max(0, sw) * .7, 76, 30); }
  x.save(); x.translate(0, hipY); x.rotate(lean);
  const hem = (o.robe ? 132 : 62) - kn * (o.robe ? 70 : 30), fl = o.robe ? 14 + Math.abs(sw) * 24 : 0;
  x.beginPath(); x.moveTo(-34, -10); x.lineTo(36, -10); x.lineTo(42 + fl, hem);
  if (o.bark) { for (let k = 0; k < 6; k++) { x.lineTo(42 - k * 14 - 7, hem + 13); x.lineTo(42 - (k + 1) * 14, hem); } } else x.lineTo(-40 - fl, hem);
  x.lineTo(-40 - fl, hem); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-40, -112); x.quadraticCurveTo(0, -124, 40, -112); x.lineTo(28, 0); x.lineTo(-28, 0); x.closePath(); x.fill();
  if (o.bow) { x.lineWidth = 8; x.beginPath(); x.moveTo(-30, -190); x.quadraticCurveTo(-112, -70, -34, 44); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.moveTo(-30, -190); x.lineTo(-34, 44); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(-12, -130); x.lineTo(-52, -176); x.stroke(); }
  if (o.cloak) { x.beginPath(); x.moveTo(-30, -116); x.quadraticCurveTo(-66, -40, -58, 92); x.lineTo(-8, 78); x.lineTo(-10, -110); x.closePath(); x.fill(); }
  if (o.pack) { x.beginPath(); x.ellipse(-52, -66, 34, 40, .15, 0, TAU); x.fill(); x.lineWidth = 9; x.beginPath(); x.moveTo(-40, -100); x.lineTo(24, -108); x.stroke(); }
  if (o.veil) { x.beginPath(); x.moveTo(-22, -166); x.quadraticCurveTo(-66, -120, -58, -10); x.quadraticCurveTo(-56, 60, -74, 118); x.lineTo(-30, 96); x.lineTo(-24, -100); x.closePath(); x.fill(); }
  limb(x, -30, -104, -.25 - sw * .9 - ra2 * 2.5, 60, -.1 - sw * .5 - ra2 * .7 + kn * .6, 56, 20);
  const hd = limb(x, 30, -104, .25 + sw * .9 + ra * 1.5 + kn * .4, 60, .5 + sw * .5 + ra * 1.1 + kn * .4, 56, 20);
  if (o.staff) { x.lineWidth = 9; x.beginPath(); x.moveTo(hd[0] - 8, hd[1] - 170); x.lineTo(hd[0] + 12, -hipY + 4); x.stroke(); }
  x.beginPath(); x.rect(-10, -128, 22, 22); x.fill(); x.save(); x.translate(4, -146); x.rotate(o.head || 0);
  x.beginPath(); x.arc(0, 0, 25, 0, TAU); x.fill(); x.beginPath(); x.moveTo(20, -8); x.lineTo(34, 4); x.lineTo(20, 10); x.closePath(); x.fill();
  if (o.beard) { x.beginPath(); x.moveTo(2, 14); x.lineTo(27, 12); x.lineTo(24, 62); x.closePath(); x.fill(); } else { x.beginPath(); x.moveTo(10, 18); x.lineTo(24, 20); x.lineTo(12, 28); x.closePath(); x.fill(); }
  if (o.crown) { x.beginPath(); x.moveTo(-24, -12); x.lineTo(-26, -42); x.lineTo(-13, -27); x.lineTo(-2, -56); x.lineTo(9, -27); x.lineTo(22, -42); x.lineTo(22, -12); x.closePath(); x.fill(); }
  else if (o.tiara) { x.beginPath(); x.ellipse(-4, -14, 27, 17, -.2, 0, TAU); x.fill(); x.beginPath(); x.arc(-24, -2, 19, 0, TAU); x.fill(); x.beginPath(); x.moveTo(8, -26); x.lineTo(14, -44); x.lineTo(20, -24); x.closePath(); x.fill(); }
  else if (o.brim) { x.beginPath(); x.ellipse(-2, -17, 50, 9, -.06, 0, TAU); x.fill(); x.beginPath(); x.arc(-4, -20, 22, Math.PI, 0); x.fill(); x.beginPath(); x.moveTo(-26, -6); x.quadraticCurveTo(-34, 16, -22, 30); x.lineTo(-12, 12); x.closePath(); x.fill(); }
  else if (o.braid) { x.beginPath(); x.arc(-8, -22, 15, 0, TAU); x.fill(); for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(-26 - k * 3, 2 + k * 15, 9 - k, 0, TAU); x.fill(); } }
  else if (o.hat) { x.beginPath(); x.ellipse(-2, -20, 31, 19, -.12, 0, TAU); x.fill(); x.beginPath(); x.arc(-4, -38, 11, 0, TAU); x.fill(); }
  else if (o.jata) { x.beginPath(); x.arc(-4, -32, 19, 0, TAU); x.fill(); x.beginPath(); x.arc(-4, -52, 11, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-24, -10); x.quadraticCurveTo(-44, 26, -30, 70); x.lineTo(-14, 54); x.lineTo(-10, 8); x.closePath(); x.fill(); }
  else { x.beginPath(); x.arc(-10, -26, 13, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-26, -6); x.quadraticCurveTo(-34, 16, -22, 30); x.lineTo(-12, 12); x.closePath(); x.fill(); }
  x.restore(); x.restore(); x.restore();
}
// an iron pot on three short legs; the mouth is at gy - 186 * s
export function pot(x, cx, gy, s = 1) {
  x.save(); x.translate(cx, gy); x.scale(s, s);
  x.beginPath(); x.ellipse(0, -110, 98, 80, 0, 0, TAU); x.fill(); x.beginPath(); x.roundRect(-108, -190, 216, 24, 10); x.fill();
  x.lineWidth = 14; x.lineCap = 'round'; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 58, -52); x.lineTo(d * 86, 0); x.stroke(); x.beginPath(); x.arc(d * 104, -150, 16, 0, TAU); x.stroke(); }
  x.lineWidth = 16; x.beginPath(); x.moveTo(-70, -6); x.lineTo(60, -14); x.stroke(); x.beginPath(); x.moveTo(-50, -16); x.lineTo(74, -4); x.stroke();
  x.restore();
}
// a trestle table with bowls and a loaf on it; the top is at gy - 118
export function table(x, cx, gy, w = 300) {
  x.fillRect(cx - w / 2, gy - 118, w, 14); x.lineWidth = 12; x.lineCap = 'round';
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(cx + d * (w / 2 - 50), gy - 110); x.lineTo(cx + d * (w / 2 - 20), gy); x.stroke(); x.beginPath(); x.moveTo(cx + d * (w / 2 - 50), gy - 110); x.lineTo(cx + d * (w / 2 - 84), gy); x.stroke(); }
  for (const dx of [-w * .3, 0, w * .3]) { x.beginPath(); x.arc(cx + dx, gy - 136, 20, 0, Math.PI); x.fill(); }
  x.beginPath(); x.ellipse(cx + w * .15, gy - 128, 30, 13, 0, Math.PI, 0); x.fill();
}
