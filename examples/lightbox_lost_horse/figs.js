// Jointed paper silhouettes: villagers (old man, son, neighbours, archers) and horses. Everything is drawn in the current fill/stroke colour.
import { TAU, clamp } from './lib.js';
const limb = (x, x0, y0, a1, l1, a2, l2, w) => { const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke(); return [x2, y2]; };
// o: dir, walk (phase or null), fall 0..1, raise 0..1 (front arm), raise2 0..1 (back arm), stoop (radians), robe (long robe), beard, staff, crutch, hat, kind: 'bow' | 'plain'
export function person(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, fall = o.fall || 0, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * .5, ra = o.raise || 0, ra2 = o.raise2 || 0;
  x.save(); x.translate(px, gy); x.scale(s * dir, s); x.rotate(fall * Math.PI / 2 * .98 + (o.tilt || 0)); if (fall > 0) x.translate(0, -fall * 16);
  const hipY = -150, lean = (o.stoop || 0) + (ph == null ? 0 : .04);
  limb(x, 2, hipY, sw, 78, sw * .5 - Math.max(0, -sw) * .7, 76, 30); limb(x, -2, hipY, -sw, 78, -sw * .5 - Math.max(0, sw) * .7, 76, 30);
  x.save(); x.translate(0, hipY); x.rotate(lean);
  const hem = o.robe ? 126 : 62, fl = o.robe ? 12 + Math.abs(sw) * 26 : 0;
  x.beginPath(); x.moveTo(-34, -10); x.lineTo(36, -10); x.lineTo(42 + fl, hem); x.lineTo(-40 - fl, hem); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-40, -112); x.quadraticCurveTo(0, -124, 40, -112); x.lineTo(28, 0); x.lineTo(-28, 0); x.closePath(); x.fill();
  if (o.kind === 'bow') { x.lineWidth = 8; x.beginPath(); x.moveTo(-30, -190); x.quadraticCurveTo(-112, -70, -34, 44); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.moveTo(-30, -190); x.lineTo(-34, 44); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(-12, -130); x.lineTo(-52, -176); x.stroke(); }
  x.lineCap = 'round';
  if (o.staff) { x.lineWidth = 9; x.beginPath(); x.moveTo(66, -176); x.lineTo(72, 148); x.stroke(); }
  if (o.crutch) { x.lineWidth = 10; x.beginPath(); x.moveTo(46, -96); x.lineTo(58, 148); x.moveTo(24, -98); x.lineTo(66, -98); x.stroke(); }
  limb(x, -30, -104, -.25 - sw * .9 - ra2 * 2.5, 60, -.1 - sw * .5 - ra2 * .7, 56, 20);
  limb(x, 30, -104, .25 + sw * .9 * (o.staff || o.crutch ? .2 : 1) + ra * 1.5, 60, .5 + sw * .5 * (o.staff || o.crutch ? .2 : 1) + ra * 1.1, 56, 20);
  x.beginPath(); x.rect(-10, -128, 22, 22); x.fill(); x.save(); x.translate(4, -146); x.rotate(o.head || 0);
  x.beginPath(); x.arc(0, 0, 25, 0, TAU); x.fill(); x.beginPath(); x.moveTo(20, -8); x.lineTo(34, 4); x.lineTo(20, 10); x.closePath(); x.fill();
  if (o.beard) { x.beginPath(); x.moveTo(2, 14); x.lineTo(27, 12); x.lineTo(24, 66); x.closePath(); x.fill(); } else { x.beginPath(); x.moveTo(10, 18); x.lineTo(24, 20); x.lineTo(12, 28); x.closePath(); x.fill(); }
  if (o.hat) { x.beginPath(); x.moveTo(-50, -8); x.lineTo(2, -54); x.lineTo(54, -8); x.closePath(); x.fill(); }
  else { x.beginPath(); x.arc(-8, -28, 13, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-26, -6); x.quadraticCurveTo(-34, 16, -22, 30); x.lineTo(-12, 12); x.closePath(); x.fill(); }
  x.restore(); x.restore(); x.restore();
}
// o: dir, gallop (phase or null), walk (phase or null), rear 0..1, graze 0..1, rider (true), accent (a colour for the neck band)
export function horse(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, ph = o.gallop, wk = o.walk, rear = o.rear || 0, gz = o.graze || 0;
  x.save(); x.translate(px, gy); x.scale(s * dir, s);
  if (ph != null) { x.translate(0, -Math.abs(Math.sin(ph)) * 16 - 4); x.translate(0, -150); x.rotate(Math.sin(ph) * .07); x.translate(0, 150); }
  if (rear > 0) { x.translate(-62, 0); x.rotate(-rear * .72); x.translate(62, 0); }
  let legs;
  if (ph != null) { const f = p => { const u = .15 + .85 * Math.sin(p); return [u, u - .2 - .9 * Math.max(0, Math.cos(p))]; }, h = p => { const u = -.15 - .85 * Math.sin(p); return [u, u + .25 + .8 * Math.max(0, -Math.cos(p))]; }; legs = [[58, ...f(ph)], [70, ...f(ph - .45)], [-66, ...h(ph)], [-54, ...h(ph - .4)]]; }
  else if (wk != null) { const f = p => { const u = .3 * Math.sin(p); return [u, u - .3 * Math.max(0, Math.cos(p))]; }; legs = [[58, ...f(wk)], [70, ...f(wk + Math.PI)], [-66, ...f(wk + Math.PI / 2)], [-54, ...f(wk + Math.PI * 1.5)]]; }
  else legs = [[58, .04, 0], [72, -.03, 0], [-68, -.1, .1], [-54, -.02, .12]];
  legs.forEach(([hx, u, l], i) => { if (i < 2 && rear > 0) { u = u + (1.25 - i * .3 - u) * rear; l = l + (-.5 - l) * rear; } limb(x, hx, -140, u, 72, l, 70, 18); });
  x.beginPath(); x.ellipse(0, -152, 98, 44, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(60, -158, 46, 0, TAU); x.fill(); x.beginPath(); x.arc(-60, -156, 46, 0, TAU); x.fill();
  const na = .62 + (2.5 - .62) * gz - (ph != null ? .1 * Math.sin(ph) : 0) - rear * .2, B = [74, -178], up = [Math.sin(na), -Math.cos(na)], Hd = [B[0] + up[0] * 104, B[1] + up[1] * 104], pr = [-up[1], up[0]];
  x.lineCap = 'round'; x.lineWidth = 46; x.beginPath(); x.moveTo(B[0], B[1]); x.lineTo(Hd[0], Hd[1]); x.stroke();
  x.lineWidth = 12; x.beginPath(); x.moveTo(B[0] - pr[0] * 26 - 8, B[1] - pr[1] * 26); x.lineTo(Hd[0] - pr[0] * 22, Hd[1] - pr[1] * 22); x.stroke();
  const ha = na + .95; x.lineWidth = 30; x.beginPath(); x.moveTo(Hd[0], Hd[1]); x.lineTo(Hd[0] + Math.sin(ha) * 54, Hd[1] - Math.cos(ha) * 54); x.stroke();
  x.beginPath(); x.moveTo(Hd[0] - pr[0] * 14, Hd[1] - pr[1] * 14); x.lineTo(Hd[0] + up[0] * 36 - pr[0] * 8, Hd[1] + up[1] * 36 - pr[1] * 8); x.lineTo(Hd[0] + pr[0] * 6, Hd[1] + pr[1] * 6); x.closePath(); x.fill();
  const fly = ph != null ? .8 + .2 * Math.sin(ph * 2) : rear * .5; x.lineWidth = 17; x.beginPath(); x.moveTo(-98, -172); x.quadraticCurveTo(-150 - fly * 40, -160 + (1 - fly) * 40, -150 - fly * 70, -70 - fly * 80); x.stroke();
  if (o.accent) { x.save(); x.strokeStyle = o.accent; x.lineCap = 'butt'; x.lineWidth = 13; const m = [B[0] + up[0] * 46, B[1] + up[1] * 46]; x.beginPath(); x.moveTo(m[0] - pr[0] * 24, m[1] - pr[1] * 24); x.lineTo(m[0] + pr[0] * 24, m[1] + pr[1] * 24); x.stroke(); x.restore(); }
  if (o.rider) { x.save(); x.translate(-4, -192); x.rotate(ph != null ? .28 : .08); limb(x, 6, 2, .4, 62, -.25, 52, 24);
    x.beginPath(); x.moveTo(-26, 6); x.lineTo(26, 6); x.lineTo(36, -100); x.quadraticCurveTo(0, -112, -36, -100); x.closePath(); x.fill(); limb(x, 26, -92, 1.0, 52, 1.35, 44, 18);
    x.beginPath(); x.rect(-8, -116, 20, 18); x.fill(); x.beginPath(); x.arc(4, -134, 24, 0, TAU); x.fill(); x.beginPath(); x.moveTo(24, -142); x.lineTo(37, -130); x.lineTo(23, -124); x.closePath(); x.fill(); x.beginPath(); x.arc(-5, -161, 12, 0, TAU); x.fill(); x.restore(); }
  x.restore();
}
