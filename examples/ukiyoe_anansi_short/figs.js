// Flat woodblock figures for "Anansi and the Pot of Wisdom": original drawings, flat fills under a sumi key line
import { PAL, smooth } from './print.js';
import { TAU } from './lib.js';
const K = (x, w = 3) => { x.lineWidth = w; x.strokeStyle = PAL.sumi; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); };
const blob = (x, pts, fill, w = 3) => { x.beginPath(); smooth(x, pts, true); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const poly = (x, pts, fill, w = 3) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); if (w) K(x, w); };
const ell = (x, cx, cy, rx, ry, fill, w = 3, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) K(x, w); };
const ln = (x, pts, w = 3, col = PAL.sumi) => { x.beginPath(); smooth(x, pts); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
const GOLD = '#f2c033', CLAY = '#b9744a', CLAYD = '#8f5636';
const mixc = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const leg = (x, pts, col, w = 13) => { ln(x, pts, w, PAL.sumi); ln(x, pts, w - 6, col); };
// face parts shared by both spider poses. e: [[x, y, r], ...] eyes; look [lx, ly] in -1..1; angry 0..1; mouth 0..1 (open); mp: mouth position
function face(x, e, look, angry, mouth, mp, smile = 0) {
  for (const [ex, ey, r] of e) { ell(x, ex, ey, r, r, PAL.white, 2.4); ell(x, ex + look[0] * r * .42, ey + look[1] * r * .42, r * .46, r * .46, PAL.sumi, 0); }
  if (angry > .05) for (const [ex, ey, r] of e) { const d = ex < mp[0] ? 1 : -1; ln(x, [[ex - d * r * 1.1, ey - r * (1.0 + angry * .5)], [ex + d * r * .9, ey - r * (1.0 - angry * .55)]], 4.5); }
  if (mouth > .08) ell(x, mp[0], mp[1], 7 + mouth * 3, 3 + mouth * 8, PAL.beni, 2.2);
  else if (angry > .4) ln(x, [[mp[0] - 10, mp[1] + 3], [mp[0], mp[1] - 2], [mp[0] + 10, mp[1] + 3]], 2.8);
  else ln(x, [[mp[0] - 10, mp[1] - 1 - smile * 2], [mp[0], mp[1] + 2 + smile * 3], [mp[0] + 10, mp[1] - 1 - smile * 2]], 2.8);
}
function stripes(x, cx, cy, rx, ry, col) { x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.clip(); for (const k of [-.45, .05, .5]) { x.beginPath(); x.ellipse(cx, cy + k * ry * 1.5 - ry * 1.2, rx * 1.3, ry * 1.2, 0, .1 * Math.PI, .9 * Math.PI); x.lineWidth = 9; x.strokeStyle = col; x.stroke(); } x.restore(); }
// a spider seen from the front, origin between the feet. o: col (abdomen), band, head, legc, dir, step (phase, legs shuffle), look [x, y], angry, mouth, smile,
// armL / armR: hand position in local units (left = negative x), bob
export function spider(x, cx, cy, s, o = {}) {
  const col = o.col || PAL.ai, head = o.head || PAL.ochreL, lc = o.legc || PAL.woodD, st = o.step ?? null, w = (k) => st === null ? 0 : Math.sin(st + k * 2.1) * 7, bob = o.bob || 0;
  x.save(); x.translate(cx, cy); x.scale(s, s);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) leg(x, [[d * 46, -104 + i * 14 + bob], [d * (104 - i * 8), -182 + i * 38 + w(i + d) + bob * .5], [d * (120 - i * 25) + w(i * d), 0]], lc);
  ell(x, 0, -118 + bob, 66, 58, col, 3.4); stripes(x, 0, -118 + bob, 66, 58, o.band || PAL.ochre); ell(x, 0, -118 + bob, 66, 58, null, 3.4);
  const aL = o.armL || [-56, -6], aR = o.armR || [56, -6];
  for (const [d, a] of [[-1, aL], [1, aR]]) { const sx = d * 34, sy = -56 + bob, mx = (sx + a[0]) / 2 + d * 20, my = (sy + a[1]) / 2 + (a[1] < sy ? 14 : -12); leg(x, [[sx, sy], [mx, my], a], lc, 12); }
  ell(x, 0, -62 + bob, 44, 38, head, 3.2);
  face(x, [[-17, -68 + bob, 13], [17, -68 + bob, 13]], o.look || [0, 0], o.angry || 0, o.mouth || 0, [0, -42 + bob], o.smile || 0);
  x.restore();
}
// the same spider clinging to a trunk, in profile, head up. The trunk's edge is at local x = 0 and the trunk lies at x < 0 (dir -1 mirrors it).
// o: crawl (phase), pot ('belly' | 'up' | null), potRot, look, angry, mouth, shake, plus the colours of spider()
export function climber(x, cx, cy, s, o = {}) {
  const col = o.col || PAL.ai, head = o.head || PAL.ochreL, lc = o.legc || PAL.woodD, cr = o.crawl || 0, sh = o.shake || 0;
  x.save(); x.translate(cx + sh, cy); x.scale(s * (o.dir ?? 1), s);
  if (o.pot === 'belly') { pot(x, 50, 22, .62, { lid: true, rot: .08 }); ln(x, [[92, 4], [150, -14], [186, 10]], 5, PAL.straw); }
  ell(x, 135, 40, 52, 66, col, 3.4); stripes(x, 135, 40, 52, 66, o.band || PAL.ochre); ell(x, 135, 40, 52, 66, null, 3.4);
  if (o.pot === 'belly') ln(x, [[86, 30], [120, 44], [186, 40]], 5, PAL.straw);
  ell(x, 112, -52, 37, 34, head, 3.2);
  face(x, [[97, -60, 13], [127, -62, 11]], o.look || [0, 0], o.angry || 0, o.mouth || 0, [106, -34], 0);
  const up = o.pot === 'up';
  for (let i = 0; i < 4; i++) { const hx = 112, hy = -12 + i * 24;
    if (up && i < 2) { const tx = 96 + i * 50, ty = -150; leg(x, [[hx, hy], [hx + (i ? 62 : -40), hy - 62], [tx, ty]], lc); continue; }
    const fy = -92 + i * 62 + Math.sin(cr + i * 1.7) * 13; leg(x, [[hx, hy], [hx - 50 + (i - 1.5) * 6, hy - 46 + i * 6], [-6, fy]], lc); }
  if (up) pot(x, 120, -196, .7, { lid: true, rot: o.potRot || 0 });
  x.restore();
}
// a clay pot, origin at the middle of its belly. o: rot, lid (a tied cloth cover), glow
export function pot(x, cx, cy, s, o = {}) {
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(s, s);
  blob(x, [[-40, -64], [-66, -32], [-73, 8], [-58, 48], [-22, 66], [22, 66], [58, 48], [73, 8], [66, -32], [40, -64]], CLAY, 3.4);
  x.save(); x.beginPath(); smooth(x, [[-40, -64], [-66, -32], [-73, 8], [-58, 48], [-22, 66], [22, 66], [58, 48], [73, 8], [66, -32], [40, -64]], true); x.clip();
  x.fillStyle = PAL.ochreL; x.fillRect(-80, -20, 160, 40); const z = []; for (let i = 0; i <= 12; i++) z.push([-78 + i * 13, i % 2 ? -12 : 12]); x.beginPath(); z.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.lineWidth = 6; x.strokeStyle = CLAYD; x.lineJoin = 'miter'; x.stroke();
  for (const yy of [-20, 20]) { x.beginPath(); x.moveTo(-80, yy); x.lineTo(80, yy); x.lineWidth = 2.6; x.strokeStyle = PAL.sumi; x.stroke(); } x.restore();
  x.beginPath(); x.rect(-38, -84, 76, 24); x.fillStyle = CLAY; x.fill(); K(x);
  x.beginPath(); x.roundRect(-48, -96, 96, 16, 7); x.fillStyle = CLAYD; x.fill(); K(x);
  if (o.lid) { x.beginPath(); x.moveTo(-52, -86); x.quadraticCurveTo(-46, -122, 0, -124); x.quadraticCurveTo(46, -122, 52, -86); x.quadraticCurveTo(0, -78, -52, -86); x.closePath(); x.fillStyle = PAL.beni; x.fill(); K(x); ln(x, [[-50, -90], [0, -84], [50, -90]], 4, PAL.straw); }
  else ell(x, 0, -92, 38, 7, PAL.sumi, 0);
  x.restore();
}
export function shard(x, cx, cy, s, rot, k = 0) { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); const P = [[[-30, -18], [24, -26], [34, 10], [-8, 24]], [[-22, -20], [26, -8], [6, 26]], [[-28, -8], [0, -26], [30, 4], [10, 22], [-18, 18]]][k % 3]; poly(x, P, k % 2 ? CLAYD : CLAY, 3); if (k % 3 === 0) ln(x, [[-20, 0], [-4, -8], [12, 4], [26, -4]], 3.4, PAL.ochreL); x.restore(); }
// a spark of wisdom: a small four-pointed gold star
export function spark(x, cx, cy, r, rot = 0, a = 1) { if (a <= 0 || r <= 0) return; x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.rotate(rot); x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, rr = i % 2 ? r * .36 : r; i ? x.lineTo(Math.cos(q) * rr, Math.sin(q) * rr) : x.moveTo(Math.cos(q) * rr, Math.sin(q) * rr); } x.closePath(); x.fillStyle = GOLD; x.fill(); x.lineWidth = Math.max(1.4, r * .11); x.strokeStyle = PAL.sumi; x.lineJoin = 'round'; x.stroke(); x.restore(); }
