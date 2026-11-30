// Jointed paper silhouettes: warriors, a crane, a deer, the Yaksha. Everything is drawn in the current fill/stroke colour.
import { TAU, clamp } from './lib.js';
const limb = (x, x0, y0, a1, l1, a2, l2, w) => { const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke(); return [x2, y2]; };
// o: dir, walk (phase or null), kneel 0..1, fall 0..1, raise 0..1 (front arm), kind: 'bow' | 'mace' | 'crown' | 'plain', big
export function warrior(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, kn = o.kneel || 0, fall = o.fall || 0, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * .5, bw = o.big ? 1.22 : 1;
  x.save(); x.translate(px, gy); x.scale(s * dir, s); x.rotate(fall * Math.PI / 2 * .98); if (fall > 0) x.translate(0, -fall * 16);
  const hipY = -150 + kn * 62, lean = kn * .5 + (ph == null ? 0 : .04);
  // legs
  if (kn > .02) { limb(x, 4, hipY, 1.25 * kn + .1, 78, -.35 * kn - .2, 76, 30); limb(x, -6, hipY, -.2, 76, -1.35 * kn, 70, 30); }
  else { limb(x, 2, hipY, sw, 78, sw * .5 - Math.max(0, -sw) * .7, 76, 30); limb(x, -2, hipY, -sw, 78, -sw * .5 - Math.max(0, sw) * .7, 76, 30); }
  x.save(); x.translate(0, hipY); x.rotate(lean);
  // dhoti and torso
  x.beginPath(); x.moveTo(-34 * bw, -10); x.lineTo(36 * bw, -10); x.lineTo(42 * bw, 62 - kn * 30); x.lineTo(-40 * bw, 62 - kn * 30); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-40 * bw, -112); x.quadraticCurveTo(0, -124, 40 * bw, -112); x.lineTo(28 * bw, 0); x.lineTo(-28 * bw, 0); x.closePath(); x.fill();
  // weapon on the back
  if (o.kind === 'bow') { x.lineWidth = 8; x.beginPath(); x.moveTo(-30, -190); x.quadraticCurveTo(-112, -70, -34, 44); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.moveTo(-30, -190); x.lineTo(-34, 44); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(-12, -130); x.lineTo(-52, -176); x.stroke(); }
  if (o.kind === 'mace') { x.lineWidth = 12; x.beginPath(); x.moveTo(20, -60); x.lineTo(-58, -196); x.stroke(); x.beginPath(); x.arc(-66, -212, 30, 0, TAU); x.fill(); }
  // arms
  const ra = o.raise || 0; limb(x, -30 * bw, -104, -.25 - sw * .9, 60, -.1 - sw * .5 + kn * .6, 56, 20);
  limb(x, 30 * bw, -104, .25 + sw * .9 + ra * 1.5 + kn * .5, 60, .5 + sw * .5 + ra * 1.1 + kn * .5, 56, 20);
  // neck, head in profile, topknot or crown
  x.beginPath(); x.rect(-10, -128, 22, 22); x.fill(); x.save(); x.translate(4, -146); x.rotate((o.head || 0));
  x.beginPath(); x.arc(0, 0, 25, 0, TAU); x.fill(); x.beginPath(); x.moveTo(20, -8); x.lineTo(34, 4); x.lineTo(20, 10); x.closePath(); x.fill(); x.beginPath(); x.moveTo(10, 18); x.lineTo(24, 20); x.lineTo(12, 28); x.closePath(); x.fill();
  if (o.kind === 'crown') { x.beginPath(); x.moveTo(-24, -12); x.lineTo(-26, -40); x.lineTo(-13, -26); x.lineTo(-2, -52); x.lineTo(9, -26); x.lineTo(22, -40); x.lineTo(22, -12); x.closePath(); x.fill(); }
  else { x.beginPath(); x.arc(-10, -26, 13, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-26, -6); x.quadraticCurveTo(-34, 16, -22, 30); x.lineTo(-12, 12); x.closePath(); x.fill(); }
  x.restore(); x.restore(); x.restore();
}
export function crane(x, px, gy, s, o = {}) {
  x.save(); x.translate(px, gy); x.scale(s * (o.dir ?? 1), s);
  x.lineWidth = 5; x.lineCap = 'round'; for (const lx of [-6, 10]) { x.beginPath(); x.moveTo(lx, -62); x.lineTo(lx + 3, 0); x.lineTo(lx + 16, 2); x.stroke(); }
  x.beginPath(); x.ellipse(0, -84, 50, 28, -.18, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-40, -92); x.lineTo(-92, -64); x.lineTo(-38, -68); x.closePath(); x.fill();
  const h = o.head || 0; x.lineWidth = 11; x.beginPath(); x.moveTo(34, -96); x.bezierCurveTo(70, -120, 30 + h * 20, -150, 56 + h * 30, -178); x.stroke();
  x.beginPath(); x.arc(58 + h * 30, -182, 12, 0, TAU); x.fill(); x.beginPath(); x.moveTo(66 + h * 30, -188); x.lineTo(118 + h * 34, -176 + h * 10); x.lineTo(66 + h * 30, -176); x.closePath(); x.fill(); x.restore();
}
export function deer(x, px, gy, s, o = {}) {
  const j = o.leap || 0; x.save(); x.translate(px, gy - Math.sin(j * Math.PI) * 90 * s); x.scale(s * (o.dir ?? 1), s); x.rotate(-Math.cos(j * Math.PI) * .22);
  x.lineWidth = 7; x.lineCap = 'round'; const f = .9 - j * .2; for (const [lx, a] of [[-40, -f], [-30, -f * .6], [36, f], [46, f * .6]]) { x.beginPath(); x.moveTo(lx, -60); x.lineTo(lx + Math.sin(a) * 40, -22); x.lineTo(lx + Math.sin(a) * 70, 0); x.stroke(); }
  x.beginPath(); x.ellipse(0, -72, 56, 24, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(40, -86); x.lineTo(70, -132); x.lineTo(84, -126); x.lineTo(62, -66); x.closePath(); x.fill(); x.beginPath(); x.ellipse(84, -138, 20, 12, -.3, 0, TAU); x.fill();
  x.lineWidth = 5; for (const d of [0, 1]) { x.beginPath(); x.moveTo(78, -148); x.lineTo(70 - d * 14, -186); x.lineTo(58 - d * 20, -204); x.moveTo(70 - d * 14, -186); x.lineTo(86 - d * 8, -200); x.stroke(); }
  x.beginPath(); x.moveTo(-54, -80); x.lineTo(-70, -92); x.lineTo(-56, -68); x.closePath(); x.fill(); x.restore();
}
// the Yaksha: a tall robed spirit; k = how far it has risen (0..1)
export function yaksha(x, px, gy, s, k, o = {}) {
  if (k <= 0) return; x.save(); x.translate(px, gy); x.scale(s, s * k);
  const sway = o.sway || 0, ar = o.arms ?? .3;
  x.beginPath(); x.moveTo(-150, 0); x.bezierCurveTo(-120, -200, -78, -360, -96, -470); x.quadraticCurveTo(0, -520, 96, -470); x.bezierCurveTo(78, -360, 120, -200, 150, 0); x.closePath(); x.fill();
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 90, -462); x.bezierCurveTo(d * (170 + ar * 70), -440 - ar * 120, d * (230 + ar * 60), -330 - ar * 220, d * (250 + ar * 70), -260 - ar * 260); x.lineTo(d * (214 + ar * 70), -250 - ar * 250); x.bezierCurveTo(d * 170, -300, d * 130, -330, d * 84, -380); x.closePath(); x.fill(); }
  x.beginPath(); x.arc(sway * 10, -548, 58, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-58 + sway * 10, -560); x.lineTo(-74, -664); x.lineTo(-34, -606); x.lineTo(sway * 10, -700); x.lineTo(34, -606); x.lineTo(74, -664); x.lineTo(58 + sway * 10, -560); x.closePath(); x.fill();
  x.beginPath(); x.rect(-30, -500, 60, 40); x.fill(); x.restore();
}
