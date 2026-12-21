// Jointed paper silhouettes for "The Secret Kingdom" (Nek Chand's Rock Garden): people, a bicycle, statues, forest. Everything is drawn in the current fill/stroke colour.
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
  else if (o.kind === 'official') { x.fillRect(-27, -31, 54, 17); x.fillRect(-21, -42, 42, 13); x.beginPath(); x.moveTo(20, -17); x.lineTo(50, -11); x.lineTo(20, -8); x.closePath(); x.fill(); }
  else if (o.kind === 'child') { x.beginPath(); x.arc(-4, -10, 24, Math.PI, 0); x.fill(); }
  else { x.beginPath(); x.ellipse(-1, -13, 31, 19, 0, Math.PI, 0); x.fill(); x.beginPath(); x.arc(-25, -12, 11, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-30, -8); x.lineTo(-40, 26); x.lineTo(-22, 8); x.closePath(); x.fill(); }
  x.restore(); x.restore(); x.restore();
}
// ---------- added for "The Forest Man": plants and animals. All drawn in the current fill/stroke colour. ----------
const leaf = (x, px, py, a, l, w = .3) => { x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * w, -l * .5, 0, -l); x.quadraticCurveTo(-l * w, -l * .5, 0, 0); x.closePath(); x.fill(); x.restore(); };
// a seedling: k 0..1 is how far it has come up
export function sapling(x, px, gy, s, k = 1) { if (k <= 0) return; x.save(); x.translate(px, gy); x.scale(s * (.35 + .65 * k), s * k); x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 6); x.quadraticCurveTo(7, -50, 0, -100); x.stroke();
  for (const [y, a, l] of [[-40, -1.1, 54], [-58, 1.05, 60], [-84, -.75, 56], [-96, .7, 58], [-100, 0, 50]]) leaf(x, 0, y, a, l, .34); x.restore(); }
// one bamboo stalk: h full height, k 0..1 grown, lean in px at the top
export function bamboo(x, px, gy, h, k = 1, lean = 0, seed = 1) { if (k <= 0) return; const R = mulberry_(seed), hh = h * k, at = y => px + lean * (y / h) * (y / h); x.lineCap = 'butt';
  for (let y = 0, i = 0; y < hh; y += 78, i++) { const y1 = Math.min(hh, y + 74), w = 20 - 9 * (y / h); x.lineWidth = w; x.beginPath(); x.moveTo(at(y), gy - y); x.lineTo(at(y1), gy - y1); x.stroke(); x.fillRect(at(y) - w / 2 - 3, gy - y - 3, w + 6, 6);
    if (i > 1 && y1 - y > 60) { const d = i % 2 ? 1 : -1; leaf(x, at(y1), gy - y1 + 6, d * (1.0 + R() * .4), 70 + R() * 30, .16); leaf(x, at(y1), gy - y1 + 6, d * (1.5 + R() * .3), 60 + R() * 20, .16); } }
  for (const a of [-.9, -.4, .1, .55, 1.0]) leaf(x, at(hh), gy - hh, a, 74 * Math.min(1, k * 1.5), .17); }
const mulberry_ = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// a tree: h full height, k 0..1 grown, kind 0 round crown, 1 tall crown; sway in radians
export function tree(x, px, gy, h, k = 1, seed = 1, kind = 0, sway = 0) { if (k <= 0) return; const R = mulberry_(seed), w = h * .045 + 8; x.save(); x.translate(px, gy); x.rotate(sway * .4); x.scale(.25 + .75 * k, k);
  x.beginPath(); x.moveTo(-w * 1.5, 6); x.quadraticCurveTo(-w * .7, -h * .1, -w * .5, -h * .62); x.lineTo(w * .5, -h * .62); x.quadraticCurveTo(w * .7, -h * .1, w * 1.5, 6); x.closePath(); x.fill();
  x.lineCap = 'round'; x.lineWidth = w * .7; x.beginPath(); x.moveTo(0, -h * .42); x.lineTo(-h * .15, -h * .62); x.moveTo(0, -h * .5); x.lineTo(h * .14, -h * .68); x.stroke();
  x.translate(0, -h * .74); x.rotate(sway); x.beginPath();
  if (kind === 1) for (let i = 0; i < 6; i++) { const cy = h * (.2 - i * .085), r = h * (.17 - i * .016); x.moveTo(r, cy); x.ellipse((R() - .5) * h * .05, cy, r, r * .8, 0, 0, TAU); }
  else for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i ? h * (.12 + R() * .06) : 0, r = h * (.12 + R() * .06); x.moveTo(Math.cos(a) * d + r, Math.sin(a) * d * .8); x.arc(Math.cos(a) * d, Math.sin(a) * d * .8, r, 0, TAU); }
  x.fill(); x.restore(); }
// a snake lying on the sand: len, ph (wriggle phase), limp 0..1 (it goes slack)
export function snake(x, px, py, len, ph = 0, limp = 0, lw = 20) { const amp = 34 * (1 - .45 * limp); x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); let ex = px, ey = py;
  for (let u = 0; u <= 1.001; u += .04) { ex = px + u * len; ey = py + Math.sin(u * TAU * 1.3 + ph) * amp * (.35 + .65 * Math.sin(u * Math.PI)); u ? x.lineTo(ex, ey) : x.moveTo(ex, ey); } x.stroke();
  x.beginPath(); x.ellipse(ex + lw * .5, ey, lw * 1.0, lw * .68, 0, 0, TAU); x.fill(); }
// a small bird in the sky: flap -1..1
export function flyer(x, px, py, s, flap = 0) { x.lineWidth = 7 * s; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(px - 44 * s, py - flap * 22 * s); x.quadraticCurveTo(px - 20 * s, py - 16 * s - flap * 8 * s, px, py); x.quadraticCurveTo(px + 20 * s, py - 16 * s - flap * 8 * s, px + 44 * s, py - flap * 22 * s); x.stroke(); }
// a tiger. o: dir, walk (phase or null), head (pitch), tail, only: 'stripes' draws just the cut-out stripes and the eye (for the glow sheet)
export function tiger(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * .7, sw2 = ph == null ? 0 : Math.sin(ph + 1.7) * .7, bob = ph == null ? 0 : Math.abs(Math.cos(ph)) * 4, st = ph == null ? .2 : .06;
  x.save(); x.translate(px, gy - bob * s); x.scale(s * dir, s);
  if (o.only !== 'stripes') {
    for (const [hx, a, f, k] of [[-122, sw, 0, -1], [-84, -sw, 0, 1], [80, sw2, 1, -1], [120, -sw2, 1, 1]]) { const [fx, fy] = limb(x, hx, -116 + bob, a * .7 + k * st + (f ? 0 : -.08), 62, a * .35 - Math.max(0, a) * .45 + k * st * .4 + (f ? 0 : .2), 58, 30); x.beginPath(); x.ellipse(fx + 8, fy + 2, 22, 13, 0, 0, TAU); x.fill(); }
    x.beginPath(); x.moveTo(-144, -150); x.bezierCurveTo(-126, -200, -20, -186, 40, -192); x.bezierCurveTo(92, -202, 150, -204, 176, -176); x.bezierCurveTo(170, -112, 112, -84, 60, -86); x.bezierCurveTo(0, -80, -60, -84, -110, -90); x.bezierCurveTo(-144, -98, -150, -130, -144, -150); x.closePath(); x.fill();
    const tw = Math.sin((o.tail ?? 0)) * 26; x.lineWidth = 17; x.lineCap = 'round'; x.beginPath(); x.moveTo(-136, -152); x.bezierCurveTo(-200, -164, -222, -118, -236, -82); x.bezierCurveTo(-248, -50, -278 - tw * .4, -52 + tw * .3, -290 - tw, -92 + tw); x.stroke();
  }
  x.translate(176, -168); x.rotate(o.head || 0);
  if (o.only !== 'stripes') { x.beginPath(); x.ellipse(18, -2, 52, 46, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(30, -34); x.quadraticCurveTo(84, -30, 100, 2); x.quadraticCurveTo(106, 22, 92, 30); x.quadraticCurveTo(60, 46, 24, 40); x.closePath(); x.fill();
    for (const ex of [-22, 14]) { x.beginPath(); x.moveTo(ex, -30); x.quadraticCurveTo(ex + 2, -76, ex + 18, -72); x.quadraticCurveTo(ex + 34, -66, ex + 36, -34); x.closePath(); x.fill(); }
    x.beginPath(); x.moveTo(-28, 6); x.lineTo(-44, 40); x.lineTo(-18, 34); x.lineTo(-22, 58); x.lineTo(6, 44); x.lineTo(40, 52); x.lineTo(50, 30); x.closePath(); x.fill(); }
  else { x.beginPath(); x.ellipse(50, -10, 9, 5, -.35, 0, TAU); x.fill();
    for (const [a, b, c2, d, w] of [[4, -36, 12, -14, 6], [-12, -26, -2, -6, 6], [-26, 0, -6, 6, 5], [-20, 24, 0, 22, 5], [86, 20, 62, 24, 3]]) { x.beginPath(); x.moveTo(a - w * .5, b); x.lineTo(a + w * .5, b); x.lineTo(c2, d); x.closePath(); x.fill(); }
    x.rotate(-(o.head || 0)); x.translate(-176, 168);
    [-124, -104, -84, -62, -42, -20, 2, 24, 46, 68, 90, 112, 134].forEach((sx, i) => { const L = [58, 34, 66, 40, 70, 36, 68, 42, 70, 38, 66, 40, 50][i], top = -180 + (sx < -100 ? 16 : sx < -70 ? 6 : 0), k = i % 2 ? -5 : 5; x.beginPath(); x.moveTo(sx - 5, top); x.lineTo(sx + 5, top); x.quadraticCurveTo(sx + 4 + k * .5, top + L * .5, sx + k, top + L); x.quadraticCurveTo(sx - 4 + k * .3, top + L * .5, sx - 5, top); x.closePath(); x.fill(); });
    [-108, -74, -40, -6, 28, 62, 96].forEach((sx, i) => { x.beginPath(); x.moveTo(sx - 4, -94); x.lineTo(sx + 4, -94); x.lineTo(sx + 3, -94 - (i % 2 ? 26 : 18)); x.closePath(); x.fill(); }); }
  x.restore();
}
// an elephant. o: dir, walk, trunk (swing), only: 'tusk' draws just the tusk and the eye (for the glow sheet)
export function elephant(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * .34, sw2 = ph == null ? 0 : Math.sin(ph + 1.7) * .34, tr = o.trunk || 0;
  x.save(); x.translate(px, gy); x.scale(s * dir, s);
  if (o.only !== 'tusk') {
    for (const [hx, a] of [[-128, sw], [-66, -sw], [72, sw2], [132, -sw2]]) limb(x, hx, -196, a * .6, 102, a * .25 - Math.max(0, a) * .3, 92, 80);
    x.beginPath(); x.ellipse(0, -258, 208, 128, 0, 0, TAU); x.fill();
    x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(-198, -290); x.quadraticCurveTo(-236, -240, -226, -160); x.stroke();
    x.beginPath(); x.arc(206, -292, 100, 0, TAU); x.moveTo(300, -336); x.arc(236, -336, 64, 0, TAU); x.moveTo(230, -270); x.ellipse(150, -270, 78, 104, .25, 0, TAU); x.fill();
    x.lineWidth = 50; x.beginPath(); x.moveTo(280, -280); x.bezierCurveTo(330, -220, 322 + tr * 30, -120, 300 + tr * 50, -60); x.stroke(); x.lineWidth = 36; x.beginPath(); x.moveTo(300 + tr * 50, -60); x.quadraticCurveTo(300 + tr * 70, -14, 346 + tr * 90, -30 - tr * 20); x.stroke();
  } else { x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(262, -226); x.quadraticCurveTo(300, -170, 368, -196); x.stroke(); x.beginPath(); x.arc(246, -306, 7, 0, TAU); x.fill(); }
  x.restore();
}

// ---------- added for "The Secret Kingdom": statues, a bicycle with its rider, a sack, a signpost ----------
// a statue made of scrap. kind: 'dancer' | 'monkey' | 'king'. o: k 0..1 (it rises), only: 'mosaic' draws just the coloured chips (for the glow sheet)
export function statue(x, px, gy, s, kind, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return; x.save(); x.translate(px, gy); x.scale(s * (.55 + .45 * k), s * k);
  if (o.only === 'mosaic') { const PAL = ['rgba(255,214,96,.95)', 'rgba(126,222,255,.95)', 'rgba(255,140,116,.95)', 'rgba(176,255,176,.95)']; let i = (px | 0) % 4;
    const chip = (cx, cy, r = 5) => { x.fillStyle = PAL[i++ % 4]; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); };
    if (kind === 'monkey') { for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) chip(c * 17, -38 - r * 21); chip(-10, -134, 4.5); chip(10, -134, 4.5); }
    else { for (let r = 0; r < 5; r++) for (let c = -1; c <= 1; c++) chip(c * (14 - r), -34 - r * 18); chip(-9, -150, 4.5); chip(9, -150, 4.5);
      if (kind === 'king') for (const cx of [-22, -11, 0, 11, 22]) chip(cx, -173, 4); else for (let c = -2; c <= 2; c++) chip(c * 17, -20, 4); }
    x.restore(); return; }
  x.lineCap = 'round'; x.lineJoin = 'round'; x.fillRect(-50, -12, 100, 18);
  if (kind === 'monkey') { x.beginPath(); x.ellipse(0, -58, 44, 56, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(0, -132, 29, 0, TAU); x.fill();
    for (const d of [-1, 1]) { x.beginPath(); x.arc(d * 30, -142, 13, 0, TAU); x.fill(); }
    x.lineWidth = 17; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 34, -92); x.lineTo(d * 54, -50); x.lineTo(d * 30, -16); x.stroke(); }
    x.lineWidth = 12; x.beginPath(); x.moveTo(36, -22); x.bezierCurveTo(96, -20, 104, -84, 78, -112); x.bezierCurveTo(66, -124, 56, -108, 68, -100); x.stroke(); }
  else { x.beginPath(); x.moveTo(-32, -12); x.lineTo(-23, -122); x.lineTo(23, -122); x.lineTo(32, -12); x.closePath(); x.fill();
    x.fillRect(-9, -132, 18, 14); x.beginPath(); x.arc(0, -150, 24, 0, TAU); x.fill(); x.lineWidth = 16;
    if (kind === 'king') { x.fillRect(-38, -124, 76, 22); for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 36, -112); x.lineTo(d * 42, -52); x.stroke(); }
      x.beginPath(); x.moveTo(-25, -164); x.lineTo(-27, -200); x.lineTo(-13, -181); x.lineTo(0, -206); x.lineTo(13, -181); x.lineTo(27, -200); x.lineTo(25, -164); x.closePath(); x.fill(); }
    else { x.beginPath(); x.moveTo(-52, -12); x.lineTo(52, -12); x.lineTo(24, -70); x.lineTo(-24, -70); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(-22, -112); x.lineTo(-62, -140); x.lineTo(-48, -192); x.stroke(); x.beginPath(); x.moveTo(22, -112); x.lineTo(64, -128); x.lineTo(84, -84); x.stroke();
      x.beginPath(); x.arc(-8, -176, 11, 0, TAU); x.fill(); } }
  x.restore(); }
// a man on a bicycle with a sack on the carrier. o: dir, spin (wheel and pedal phase)
export function bicycle(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, sp = o.spin || 0; x.save(); x.translate(px, gy); x.scale(s * dir, s); x.lineCap = 'round'; x.lineJoin = 'round';
  for (const wx of [-88, 88]) { x.lineWidth = 9; x.beginPath(); x.arc(wx, -58, 54, 0, TAU); x.stroke(); x.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = sp + i * Math.PI / 3; x.beginPath(); x.moveTo(wx, -58); x.lineTo(wx + Math.cos(a) * 52, -58 + Math.sin(a) * 52); x.stroke(); } }
  x.lineWidth = 8; x.beginPath(); x.moveTo(-88, -58); x.lineTo(-4, -58); x.lineTo(-32, -142); x.lineTo(-88, -58); x.moveTo(-32, -138); x.lineTo(60, -138); x.lineTo(-4, -58); x.moveTo(60, -138); x.lineTo(88, -58); x.moveTo(60, -138); x.lineTo(54, -170); x.lineTo(36, -174); x.stroke();
  x.beginPath(); x.ellipse(-34, -148, 22, 8, 0, 0, TAU); x.fill(); x.fillRect(-140, -126, 96, 7);
  x.beginPath(); x.ellipse(-96, -160, 44, 36, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-108, -190); x.lineTo(-96, -214); x.lineTo(-76, -208); x.lineTo(-84, -188); x.closePath(); x.fill();
  const leg = a => { const hx = -30, hy = -152, fx = -4 + Math.cos(a) * 24, fy = -58 + Math.sin(a) * 24, dx = fx - hx, dy = fy - hy, d = Math.min(123, Math.hypot(dx, dy)), h = Math.sqrt(62 * 62 - d * d / 4), kx = hx + dx / 2 + (dy / d) * h, ky = hy + dy / 2 - (dx / d) * h; x.lineWidth = 24; x.beginPath(); x.moveTo(hx, hy); x.lineTo(kx, ky); x.lineTo(fx, fy); x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(fx - 12, fy + 4); x.lineTo(fx + 16, fy + 4); x.stroke(); };
  leg(sp + Math.PI); leg(sp);
  x.lineWidth = 58; x.beginPath(); x.moveTo(-28, -158); x.lineTo(10, -236); x.stroke();
  x.lineWidth = 18; x.beginPath(); x.moveTo(16, -244); x.lineTo(52, -206); x.lineTo(42, -174); x.stroke();
  x.save(); x.translate(26, -288); x.beginPath(); x.arc(0, 0, 25, 0, TAU); x.fill(); x.beginPath(); x.moveTo(20, -8); x.lineTo(33, 4); x.lineTo(20, 10); x.closePath(); x.fill();
  x.beginPath(); x.ellipse(-1, -13, 31, 19, 0, Math.PI, 0); x.fill(); x.beginPath(); x.arc(-25, -12, 11, 0, TAU); x.fill(); x.restore();
  x.restore(); }
// a sack lying open on the ground, with stones beside it
export function sack(x, px, gy, s) { x.save(); x.translate(px, gy); x.scale(s, s); x.beginPath(); x.moveTo(-70, 4); x.quadraticCurveTo(-84, -58, -30, -70); x.quadraticCurveTo(30, -84, 60, -40); x.lineTo(96, -34); x.lineTo(90, 4); x.closePath(); x.fill();
  for (const [sx, r] of [[130, 17], [166, 12], [-106, 14]]) { x.beginPath(); x.ellipse(sx, -r * .6, r * 1.3, r, 0, 0, TAU); x.fill(); } x.restore(); }
// a signpost; only: 'mark' draws the crossed ring on the board (for the glow sheet)
export function signpost(x, px, gy, s, only) { x.save(); x.translate(px, gy); x.scale(s, s); x.lineCap = 'round';
  if (only === 'mark') { x.lineWidth = 13; x.beginPath(); x.arc(0, -262, 44, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(-31, -293); x.lineTo(31, -231); x.stroke(); }
  else { x.fillRect(-9, -200, 18, 206); x.beginPath(); x.roundRect(-82, -344, 164, 164, 14); x.fill(); }
  x.restore(); }
