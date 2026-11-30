// Jointed paper silhouettes: warriors and vanaras, and the herb peak. Everything is drawn in the current fill/stroke colour.
import { TAU, clamp } from './lib.js';
const limb = (x, x0, y0, a1, l1, a2, l2, w) => { const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke(); return [x2, y2]; };
// o: dir, walk (phase or null), kneel 0..1, fall 0..1, raise 0..1 (front arm), up 0..1 (both arms overhead), tilt (lean, radians), trail 0..1 (legs streaming back in flight), tail (a vanara), kind: 'bow' | 'crown' | 'plain', big
export const HAND_UP = 366;          // height of the raised hands above the feet, at scale 1
export function warrior(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, kn = o.kneel || 0, fall = o.fall || 0, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * .5, bw = o.big ? 1.22 : 1, up = o.up || 0, tr = o.trail || 0;
  x.save(); x.translate(px, gy); x.scale(s * dir, s); x.rotate(fall * Math.PI / 2 * .98 + (o.tilt || 0)); if (fall > 0) x.translate(0, -fall * 16);
  const hipY = -150 + kn * 62, lean = kn * .5 * (1 - up) + (ph == null ? 0 : .04);
  if (o.tail) { const w = Math.sin(o.tail) * 14; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.moveTo(-22, hipY + 26); x.bezierCurveTo(-104, hipY + 78 + tr * 60, -160 - tr * 30, hipY - 30 + tr * 110, -124 + w - tr * 70, hipY - 112 + tr * 190); x.quadraticCurveTo(-104 + w - tr * 70, hipY - 150 + tr * 190, -134 + w - tr * 60, hipY - 158 + tr * 200); x.stroke(); }
  if (kn > .02) { limb(x, 4, hipY, 1.25 * kn + .1, 78, -.35 * kn - .2, 76, 30); limb(x, -6, hipY, -.2, 76, -1.35 * kn, 70, 30); }
  else if (tr > 0) { limb(x, 2, hipY, -.3 * tr, 78, -.12 * tr, 76, 30); limb(x, -2, hipY, -.1 * tr, 78, -1.05 * tr, 72, 30); }
  else { limb(x, 2, hipY, sw, 78, sw * .5 - Math.max(0, -sw) * .7, 76, 30); limb(x, -2, hipY, -sw, 78, -sw * .5 - Math.max(0, sw) * .7, 76, 30); }
  x.save(); x.translate(0, hipY); x.rotate(lean);
  x.beginPath(); x.moveTo(-34 * bw, -10); x.lineTo(36 * bw, -10); x.lineTo(42 * bw, 62 - kn * 30); x.lineTo(-40 * bw, 62 - kn * 30); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-40 * bw, -112); x.quadraticCurveTo(0, -124, 40 * bw, -112); x.lineTo(28 * bw, 0); x.lineTo(-28 * bw, 0); x.closePath(); x.fill();
  if (o.kind === 'bow') { x.lineWidth = 8; x.beginPath(); x.moveTo(-30, -190); x.quadraticCurveTo(-112, -70, -34, 44); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.moveTo(-30, -190); x.lineTo(-34, 44); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(-12, -130); x.lineTo(-52, -176); x.stroke(); }
  const ra = o.raise || 0, U = Math.PI - .1, mix = (a, b) => a + (b - a) * up;
  limb(x, -30 * bw, -104, mix(-.25 - sw * .9, -U), 60, mix(-.1 - sw * .5 + kn * .6, -Math.PI - .12), 56, 20);
  limb(x, 30 * bw, -104, mix(.25 + sw * .9 + ra * 1.5 + kn * .5, U), 60, mix(.5 + sw * .5 + ra * 1.1 + kn * .5, Math.PI + .12), 56, 20);
  x.beginPath(); x.rect(-10, -128, 22, 22); x.fill(); x.save(); x.translate(4, -146); x.rotate((o.head || 0));
  x.beginPath(); x.arc(0, 0, 25, 0, TAU); x.fill(); x.beginPath(); x.moveTo(20, -8); x.lineTo(34, 4); x.lineTo(20, 10); x.closePath(); x.fill(); x.beginPath(); x.moveTo(10, 18); x.lineTo(24, 20); x.lineTo(12, 28); x.closePath(); x.fill();
  if (o.kind === 'crown') { x.beginPath(); x.moveTo(-24, -12); x.lineTo(-26, -40); x.lineTo(-13, -26); x.lineTo(-2, -52); x.lineTo(9, -26); x.lineTo(22, -40); x.lineTo(22, -12); x.closePath(); x.fill(); }
  else { x.beginPath(); x.arc(-10, -26, 13, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-26, -6); x.quadraticCurveTo(-34, 16, -22, 30); x.lineTo(-12, 12); x.closePath(); x.fill(); }
  x.restore(); x.restore(); x.restore();
}
// the herb peak: a whole piece of mountain, drawn from the middle of its base
export function peak(x, cx, by, s) {
  x.save(); x.translate(cx, by); x.scale(s, s); x.beginPath();
  [[-190, 0], [-158, -62], [-120, -96], [-92, -150], [-58, -206], [-22, -262], [14, -214], [36, -196], [64, -232], [96, -160], [128, -118], [160, -72], [190, 0], [150, 20], [112, 10], [70, 30], [24, 16], [-14, 38], [-60, 18], [-104, 32], [-150, 12]].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill();
  for (const [a, b, h] of [[-140, -74, 34], [-106, -118, 30], [112, -134, 32], [146, -86, 30], [-74, -176, 26], [82, -196, 24]]) { x.beginPath(); x.moveTo(a - h * .42, b + 6); x.lineTo(a, b - h); x.lineTo(a + h * .42, b + 6); x.closePath(); x.fill(); }
  x.restore();
}
export const PEAK_HERBS = (() => { let sd = 77; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, out = []; while (out.length < 30) { const u = (R() * 2 - 1) * 160, top = 236 * (1 - Math.abs(u) / 190); out.push([u, -10 - R() * top * .8, 3.5 + R() * 3.5, R() * 6.28]); } return out; })();
