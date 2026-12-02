// Jointed paper silhouettes for "The Man Who Cut a Mountain": villagers of Gehlaur. Everything is drawn in the current fill/stroke colour.
import { TAU } from './lib.js';
const limb = (x, x0, y0, a1, l1, a2, l2, w) => { const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke(); return [x2, y2]; };
// o: dir, walk (phase or null), kneel 0..1, raise 0..1 (front arm: 0 hangs, .55 points, 1 overhead), tool: 'hammer', kind: 'man' | 'woman' | 'child', pot
export function person(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, kn = o.kneel || 0, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * .5, ra = o.raise || 0, wom = o.kind === 'woman';
  x.save(); x.translate(px, gy); x.scale(s * dir, s);
  const hipY = -150 + kn * 62, lean = kn * .42 + (ph == null ? 0 : .04);
  if (kn > .02) { limb(x, 4, hipY, 1.25 * kn + .1, 78, -.35 * kn - .2, 76, 30); limb(x, -6, hipY, -.2, 76, -1.35 * kn, 70, 30); }
  else { const q = wom ? .55 : 1; limb(x, 2, hipY, sw * q, 78, sw * .5 * q - Math.max(0, -sw) * .7 * q, 76, 28); limb(x, -2, hipY, -sw * q, 78, -sw * .5 * q - Math.max(0, sw) * .7 * q, 76, 28); }
  if (wom) { x.beginPath(); x.moveTo(-30, hipY - 6); x.lineTo(32, hipY - 6); x.lineTo(52 + sw * 10, -16); x.lineTo(-46 + sw * 10, -16); x.closePath(); x.fill(); }
  x.save(); x.translate(0, hipY); x.rotate(lean);
  x.beginPath(); x.moveTo(-34, -10); x.lineTo(36, -10); x.lineTo(42, 62 - kn * 30); x.lineTo(-40, 62 - kn * 30); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-38, -112); x.quadraticCurveTo(0, -124, 38, -112); x.lineTo(28, 0); x.lineTo(-28, 0); x.closePath(); x.fill();
  limb(x, -30, -104, -.25 - sw * .9, 60, -.1 - sw * .5 + kn * .6, 56, 19);
  const a1 = .25 + sw * .9 + ra * 2.3 + kn * .3, a2 = .5 + sw * .5 + ra * 2.4 + kn * .3, [hx, hy] = limb(x, 30, -104, a1, 60, a2, 56, 19);
  if (o.tool === 'hammer') { const ex = hx + Math.sin(a2) * 66, ey = hy + Math.cos(a2) * 66; x.lineWidth = 10; x.beginPath(); x.moveTo(hx, hy); x.lineTo(ex, ey); x.stroke(); x.save(); x.translate(ex, ey); x.rotate(-a2); x.fillRect(-27, -6, 54, 30); x.restore(); }
  x.beginPath(); x.rect(-10, -128, 22, 22); x.fill(); x.save(); x.translate(4, -146);
  x.beginPath(); x.arc(0, 0, 25, 0, TAU); x.fill(); x.beginPath(); x.moveTo(20, -8); x.lineTo(33, 4); x.lineTo(20, 10); x.closePath(); x.fill();
  if (wom) { x.beginPath(); x.arc(-22, -6, 14, 0, TAU); x.fill(); x.beginPath(); x.moveTo(6, -26); x.quadraticCurveTo(-34, -30, -40, 20); x.quadraticCurveTo(-48, 70, -40, 112); x.lineTo(-22, 96); x.quadraticCurveTo(-24, 30, -12, 10); x.closePath(); x.fill();
    if (o.pot) { x.beginPath(); x.ellipse(0, -52, 32, 25, 0, 0, TAU); x.fill(); x.fillRect(-13, -84, 26, 12); x.fillRect(-19, -90, 38, 8); } }
  else if (o.kind === 'child') { x.beginPath(); x.arc(-4, -10, 24, Math.PI, 0); x.fill(); }
  else { x.beginPath(); x.ellipse(-1, -13, 31, 19, 0, Math.PI, 0); x.fill(); x.beginPath(); x.arc(-25, -12, 11, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-30, -8); x.lineTo(-40, 26); x.lineTo(-22, 8); x.closePath(); x.fill(); }
  x.restore(); x.restore(); x.restore();
}
