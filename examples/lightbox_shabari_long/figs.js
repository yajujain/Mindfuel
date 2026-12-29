// Paper silhouettes for "Why Did Rama Eat 1 Old Woman's Half-Eaten Berries?" (Shabari, Ramayana): person() gains noArm1 (leaves the front arm out so main.js can draw an arm that reaches any point: picking, biting, offering). warrior, bird and squirrel are kept from earlier films.
// Everything is drawn in the current fill/stroke colour. Revered figures are plain, upright silhouettes.
import { TAU, clamp, lerp } from './lib.js';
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
  if (!o.noArm2) limb(x, -30, -104, -.25 - sw * .9 - ra2 * 2.5, 60, -.1 - sw * .5 - ra2 * .7 + kn * .6, 56, 20);
  const hd = o.noArm1 ? [0, 0] : limb(x, 30, -104, .25 + sw * .9 + ra * 1.5 + kn * .4, 60, .5 + sw * .5 + ra * 1.1 + kn * .4, 56, 20);
  if (o.staff && !o.noArm1) { x.lineWidth = 9; x.beginPath(); x.moveTo(hd[0] - 8, hd[1] - 170); x.lineTo(hd[0] + 12, -hipY + 4); x.stroke(); }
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
// o: dir, walk (phase or null), kneel 0..1, fall 0..1, raise 0..1 (front arm), up 0..1 (both arms overhead), tilt (lean, radians), trail 0..1 (legs streaming back in flight), tail (a vanara), kind: 'bow' | 'crown' | 'plain', big
export const HAND_UP = 366;          // height of the raised hands above the feet, at scale 1
export function warrior(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, kn = o.kneel || 0, fall = o.fall || 0, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * .5, bw = o.bw || (o.big ? 1.22 : 1), up = o.up || 0, tr = o.trail || 0;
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
  if (o.bear) { x.beginPath(); x.moveTo(16, -14); x.lineTo(46, 0); x.lineTo(44, 12); x.lineTo(16, 16); x.closePath(); x.fill(); for (const [a, b] of [[-16, -22], [10, -25]]) { x.beginPath(); x.arc(a, b, 12, 0, TAU); x.fill(); } x.beginPath(); x.arc(-8, 0, 27, 0, TAU); x.fill(); }
  else if (o.kind === 'crown') { x.beginPath(); x.moveTo(-24, -12); x.lineTo(-26, -40); x.lineTo(-13, -26); x.lineTo(-2, -52); x.lineTo(9, -26); x.lineTo(22, -40); x.lineTo(22, -12); x.closePath(); x.fill(); }
  else { x.beginPath(); x.arc(-10, -26, 13, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-26, -6); x.quadraticCurveTo(-34, 16, -22, 30); x.lineTo(-12, 12); x.closePath(); x.fill(); }
  x.restore(); x.restore(); x.restore();
}
// A great vulture as a paper cut-out seen from the front: body upright, head turned to one side, a wing to each side.
// The same figure perches (legs: true), soars and climbs (head up = flying up the screen), and loses and regrows its wings.
// o: look (-1 | 1: the side the beak points), grow 0..1 (wing size; under .12 the wings are burnt stubs), open (radians: -1.3 folded down, 0 level, .4 raised),
//    neck 0..1 (0 tucked into the ruff, 1 raised), head (radians, nod), rot (whole bird), legs, only: 'wings' (draw just the wings, for a glow) | 'body' (everything but the wings)
export function wing(x, sd, grow, ang) {
  x.save(); x.translate(sd * 40, -52); x.scale(sd, 1); x.rotate(-ang); x.beginPath();
  if (grow < .12) [[0, -20], [44, -30], [30, -8], [58, 6], [30, 14], [42, 38], [0, 44]].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b));
  else { const L = 340 * grow * (.6 + .4 * clamp((ang + 1.3) / 1.0)), c = 130 * (.4 + .6 * grow);
    x.moveTo(0, -22); x.quadraticCurveTo(L * .45, -44, L * .82, -24);
    for (let k = 0; k < 5; k++) { x.lineTo(L * (1 - .045 * k), -12 + k * c * .2); x.lineTo(L * (.84 - .05 * k), 2 + k * c * .2 + c * .06); }
    x.quadraticCurveTo(L * .5, c * 1.05, L * .22, c * .82); x.quadraticCurveTo(L * .1, c * .9, 0, 56); }
  x.closePath(); x.fill(); x.restore();
}
export const BIRD_FEET = 176;       // the feet are this far below the centre of the body, at scale 1
export function bird(x, px, py, s, o = {}) {
  const look = o.look ?? 1, grow = o.grow ?? 1, open = o.open ?? -1.3, nk = o.neck ?? 1;
  x.save(); x.translate(px, py); x.rotate(o.rot || 0); x.scale(s, s);
  if (o.only === 'wings') { for (const sd of [-1, 1]) wing(x, sd, grow, open); x.restore(); return; }
  x.beginPath(); x.moveTo(-30, 60); x.lineTo(-56, 150); x.lineTo(-28, 142); x.lineTo(-14, 166); x.lineTo(0, 150); x.lineTo(14, 166); x.lineTo(28, 142); x.lineTo(56, 150); x.lineTo(30, 60); x.closePath(); x.fill();
  if (o.legs) for (const d of [-1, 1]) { x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(d * 24, 70); x.lineTo(d * 30, 164); x.stroke(); x.lineWidth = 9; for (const a of [-28, 0, 28]) { x.beginPath(); x.moveTo(d * 30, 162); x.lineTo(d * 30 + a, 174); x.stroke(); } }
  if (o.only !== 'body') for (const sd of [-1, 1]) wing(x, sd, grow, open);
  x.beginPath(); x.ellipse(0, 0, 56, 98, 0, 0, TAU); x.fill();
  for (const [a, b, r] of [[-30, -78, 24], [0, -90, 26], [30, -78, 24]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }
  const hx = look * 26 * nk, hy = -96 - 62 * nk; x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -84); x.quadraticCurveTo(-look * 10 * nk, -84 - 40 * nk, hx, hy); x.stroke();
  x.translate(hx, hy); x.scale(look >= 0 ? 1 : -1, 1); x.rotate(o.head || 0);
  x.beginPath(); x.arc(0, 0, 22, 0, TAU); x.fill();
  x.beginPath(); x.moveTo(8, -18); x.quadraticCurveTo(46, -16, 56, 4); x.quadraticCurveTo(58, 22, 46, 26); x.quadraticCurveTo(48, 8, 30, 12); x.lineTo(10, 18); x.closePath(); x.fill();
  x.restore();
}
// where the bird's head is on screen (matches bird(); ignores rot)
export const birdHead = (px, py, s, o = {}) => { const look = o.look ?? 1, nk = o.neck ?? 1; return [px + s * look * 26 * nk, py + s * (-96 - 62 * nk)]; };

// A palm squirrel in profile, about 130 px tall with its tail at scale 1; the feet are at (px, gy).
// o: dir, up 0..1 (sitting upright), run (phase or null: it bounds, the tail streams back), rot (radians, about the middle of the body: rolling, tumbling, climbing), tailw (phase of the tail's flick), head (radians),
//    only: 'stripes' draws just the three stripes along the back in the current stroke colour (k: [a, b, c] the strength of each), for the glow sheet
export function squirrel(x, px, gy, s, o = {}) {
  const dir = o.dir ?? 1, up = o.up || 0, ph = o.run, h = ph == null ? 0 : Math.abs(Math.sin(ph)), w = Math.sin(o.tailw || 0) * 7;
  x.save(); x.translate(px, gy - h * 16 * s); x.scale(s * dir, s); if (o.rot) { x.translate(0, -36); x.rotate(o.rot); x.translate(0, 36); }
  x.lineCap = 'round'; x.lineJoin = 'round';
  const torso = () => { x.translate(-16, -20); x.rotate(-up * .95 - h * .12); x.translate(16, 20); };
  if (o.only === 'stripes') { torso(); for (let j = 0; j < 3; j++) { const k = o.k ? o.k[j] : 1; if (k <= 0) continue; x.save(); x.globalAlpha *= k; x.lineWidth = 4.2; x.beginPath(); x.moveTo(-25, -36 - j * 5.5); x.quadraticCurveTo(4, -42 - j * 8, 29, -40 - j * 5.5); x.stroke(); x.restore(); } x.restore(); return; }
  const tr = h * .8 * (1 - up);
  x.lineWidth = 30; x.beginPath(); x.moveTo(-28, -30); x.bezierCurveTo(lerp(-86, -74, tr) + w * .4, lerp(-26, -40, tr), lerp(-96, -118, tr) + w, lerp(-112, -58, tr), lerp(-54, -140, tr) + w, lerp(-128, -84, tr)); x.stroke();
  x.beginPath(); x.arc(lerp(-50, -140, tr) + w, lerp(-124, -86, tr), 19, 0, TAU); x.fill();
  x.lineWidth = 12; x.beginPath(); x.moveTo(-20, -22); x.lineTo(-12 - h * 14, -4); x.lineTo(6 - h * 20, -4); x.stroke(); x.beginPath(); x.ellipse(-18, -22, 17, 15, 0, 0, TAU); x.fill();
  torso();
  x.beginPath(); x.ellipse(2, -34, 36, 23, -.08, 0, TAU); x.fill();
  x.lineWidth = 9; x.beginPath(); x.moveTo(24, -26); if (up > .3) x.lineTo(45, -22 + 4 * (1 - up)); else x.lineTo(30 + h * 16, -4 - h * 4); x.stroke();
  x.translate(30, -44); x.rotate(up * .8 + (o.head || 0)); x.translate(-30, 44);
  x.beginPath(); x.arc(40, -50, 17, 0, TAU); x.fill();
  x.beginPath(); x.moveTo(50, -62); x.lineTo(67, -46); x.lineTo(50, -38); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(27, -60); x.lineTo(31, -81); x.lineTo(43, -64); x.closePath(); x.fill();
  x.restore();
}
