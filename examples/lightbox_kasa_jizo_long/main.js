// "Why Did 6 Stone Statues Visit a Poor Man on New Year's Eve?": Kasa Jizo (the straw-hat Jizo), a New Year folk tale from the snow country of Japan, as a paper-cut lightbox film. 1920x1080, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json), not by number.
// Four stacks: the snowy road (ROAD), the same road with the hut (HOME), the town (TOWN) and the inside of the hut (INSIDE).
// The ground sheet is pale (snow) and the figures on it are dark, so the frame stays bright. The Jizo statues are plain stone silhouettes with a red bib and no face.
import { clamp, lerp, seg, eio, eo, back, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 886, RED = '#d8402c';
// ---------- helpers ----------
const mv = (t, keys) => { if (t <= keys[0][0]) return { x: keys[0][1], walk: null, d: 0 }; for (let i = 0; i + 1 < keys.length; i++) if (t < keys[i + 1][0]) { const [a, x0] = keys[i], [b, x1] = keys[i + 1], x = lerp(x0, x1, (t - a) / (b - a)); return { x, walk: x0 !== x1 ? x / 40 : null, d: Math.sign(x1 - x0) }; } return { x: keys[keys.length - 1][1], walk: null, d: 0 }; };
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b)), pulse = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI);
const talk = (t, id, amp = .6) => env(t, tm(id) - .1, te(id) + .2) * (amp * .7 + amp * .3 * Math.sin(t * 7));
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
const hand = (px, gy, s, dir, ra = 0, kn = 0, lean = 0) => { const a1 = .25 + ra * 1.5 + kn * .4, a2 = .5 + ra * 1.1 + kn * .4, hx = 30 + Math.sin(a1) * 60 + Math.sin(a2) * 56, hy = -104 + Math.cos(a1) * 60 + Math.cos(a2) * 56, L = kn * .42 + lean; return [px + dir * s * (hx * Math.cos(L) - hy * Math.sin(L)), gy + s * (-150 + kn * 62 + hx * Math.sin(L) + hy * Math.cos(L))]; };
const headPos = (px, gy, s, dir = 1, kn = 0, lean = 0) => { const L = kn * .42 + lean, lx = 4 * Math.cos(L) + 146 * Math.sin(L), ly = 4 * Math.sin(L) - 146 * Math.cos(L); return [px + dir * s * lx, gy + s * (-150 + kn * 62 + ly)]; };
const col = (c, f, a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = c.strokeStyle = f; fn(); c.restore(); };
const flame = (e, x, y, s, t, a = 1) => { if (a <= 0) return; const f = .85 + .15 * Math.sin(t * 11 + x) * Math.sin(t * 4.3 + x * .7); glowAt(e, x, y - 8 * s, 70 * s, 'rgba(255,190,100,A)', .5 * a * f); e.fillStyle = `rgba(255,236,170,${a})`; e.beginPath(); e.moveTo(x - 6 * s, y); e.quadraticCurveTo(x - 7 * s, y - 12 * s, x + Math.sin(t * 7 + x) * 2 * s, y - 24 * s * f); e.quadraticCurveTo(x + 7 * s, y - 12 * s, x + 6 * s, y); e.closePath(); e.fill(); };
// ---------- things drawn in their own colours ----------
const STRAW = '#efc468', STRAW2 = '#a87a2c', CLOTH = '#3f86d8', CLOTH2 = '#e8f2ff', SNOW = '#f6f9ff';
// a straw hat (kasa): the brim line passes through (x, y)
function kasa(c, x, y, s, a = 1, rot = 0) { if (a <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  col(c, STRAW, a, () => { c.beginPath(); c.moveTo(-80, 0); c.quadraticCurveTo(-30, -16, 0, -50); c.quadraticCurveTo(30, -16, 80, 0); c.quadraticCurveTo(0, 14, -80, 0); c.fill(); });
  col(c, STRAW2, a, () => { c.lineWidth = 3; c.lineCap = 'round'; for (const d of [-48, -22, 0, 22, 48]) { c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(d * .4, -20, d, 3); c.stroke(); } c.lineWidth = 4; c.beginPath(); c.moveTo(-78, 1); c.quadraticCurveTo(0, 15, 78, 1); c.stroke(); }); c.restore(); }
const hatStack = (c, x, y, s, n) => { for (let i = 0; i < n; i++) kasa(c, x, y - i * 17 * s, s * .82); };
// the old man's head cloth, on his own head (hx, hy = centre of the head)
function clothHead(c, hx, hy, s, dir) { col(c, CLOTH, 1, () => { c.beginPath(); c.arc(hx, hy - 3 * s, 29 * s, Math.PI * 1.02, -.02 * Math.PI); c.closePath(); c.fill(); c.fillRect(hx - 29 * s, hy - 8 * s, 58 * s, 9 * s); c.beginPath(); c.moveTo(hx - dir * 24 * s, hy - 6 * s); c.lineTo(hx - dir * 46 * s, hy + 18 * s); c.lineTo(hx - dir * 30 * s, hy + 16 * s); c.lineTo(hx - dir * 20 * s, hy + 2 * s); c.closePath(); c.fill(); });
  col(c, CLOTH2, 1, () => { for (const d of [-14, 2, 16]) { c.beginPath(); c.arc(hx + d * s, hy - 18 * s + Math.abs(d) * .3 * s, 3 * s, 0, TAU); c.fill(); } }); }
// the cloth in a hand
function clothHang(c, x, y, s) { col(c, CLOTH, 1, () => { c.beginPath(); c.moveTo(x - 9 * s, y - 6 * s); c.lineTo(x + 9 * s, y - 6 * s); c.lineTo(x + 13 * s, y + 52 * s); c.lineTo(x, y + 44 * s); c.lineTo(x - 13 * s, y + 54 * s); c.closePath(); c.fill(); }); col(c, CLOTH2, 1, () => { for (const d of [10, 26, 40]) { c.beginPath(); c.arc(x + (d % 3 - 1) * 3 * s, y + d * s, 2.6 * s, 0, TAU); c.fill(); } }); }
// a Jizo statue: a rounded stone figure with a red bib. o: tone, rim, tilt, snow 0..1, hat 0..1, cloth 0..1, carry ('bale' | 'mochi' | 'veg')
function statue(c, x, gy, s, o = {}) { c.save(); c.translate(x, gy); c.rotate(o.tilt || 0); c.scale(s, s);
  col(c, o.tone || '#4c4a72', 1, () => { c.beginPath(); c.moveTo(-60, 0); c.lineTo(-52, -160); c.quadraticCurveTo(-46, -204, 0, -206); c.quadraticCurveTo(46, -204, 52, -160); c.lineTo(60, 0); c.closePath(); c.fill(); c.beginPath(); c.arc(0, -240, 44, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-44, -238, 7, 16, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(44, -238, 7, 16, 0, 0, TAU); c.fill(); });
  col(c, o.rim || 'rgba(255,255,255,.55)', 1, () => { c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, -240, 41, Math.PI * 1.02, Math.PI * 1.62); c.stroke(); c.beginPath(); c.moveTo(-50, -158); c.lineTo(-56, -12); c.stroke(); });
  col(c, RED, 1, () => { c.beginPath(); c.moveTo(-40, -202); c.quadraticCurveTo(0, -214, 40, -202); c.quadraticCurveTo(34, -150, 0, -142); c.quadraticCurveTo(-34, -150, -40, -202); c.fill(); });
  col(c, o.rim || 'rgba(255,255,255,.55)', .7, () => { c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, -120); c.lineTo(0, -132); c.lineTo(8, -120); c.stroke(); });
  if (o.carry === 'bale') bale(c, 8, -44, .62); if (o.carry === 'mochi') mochi(c, 4, -50, .7); if (o.carry === 'veg') veg(c, 4, -52, .7);
  if (o.snow > 0) col(c, SNOW, 1, () => { const k = o.snow; c.beginPath(); c.ellipse(0, -280, 42 * k, 26 * k, 0, Math.PI, 0); c.lineTo(42 * k, -272); c.quadraticCurveTo(0, -262, -42 * k, -272); c.closePath(); c.fill(); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 44, -176, 16 * k, 10 * k, 0, 0, TAU); c.fill(); } });
  if (o.cloth > 0) { const k = o.cloth; col(c, CLOTH, k, () => { c.beginPath(); c.arc(0, -242, 48, Math.PI, 0); c.lineTo(48, -232); c.lineTo(-48, -232); c.closePath(); c.fill(); c.beginPath(); c.arc(-50, -236, 10, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-52, -232); c.lineTo(-74, -196); c.lineTo(-58, -200); c.lineTo(-46, -226); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-56, -238); c.lineTo(-84, -222); c.lineTo(-70, -214); c.lineTo(-50, -230); c.closePath(); c.fill(); }); col(c, CLOTH2, k, () => { for (const d of [-22, 0, 22]) { c.beginPath(); c.arc(d, -268 + Math.abs(d) * .4, 4, 0, TAU); c.fill(); } }); }
  if (o.hat > 0) kasa(c, 0, -264 + (1 - Math.min(1, o.hat)) * -40, .98 * back(o.hat), Math.min(1, o.hat * 2));
  c.restore(); }
// gifts: a straw rice bale, round rice cakes on a stand, white radishes
function bale(c, x, y, s) { col(c, STRAW, 1, () => { c.beginPath(); c.roundRect(x - 70 * s, y - 76 * s, 140 * s, 76 * s, 34 * s); c.fill(); }); col(c, STRAW2, 1, () => { c.lineWidth = 5 * s; for (const d of [-34, 0, 34]) { c.beginPath(); c.moveTo(x + d * s, y - 75 * s); c.lineTo(x + d * s, y - 1 * s); c.stroke(); } c.lineWidth = 3 * s; c.beginPath(); c.ellipse(x + 56 * s, y - 38 * s, 10 * s, 28 * s, 0, 0, TAU); c.stroke(); }); }
function mochi(c, x, y, s) { col(c, '#a8632c', 1, () => { c.fillRect(x - 46 * s, y - 14 * s, 92 * s, 14 * s); c.fillRect(x - 30 * s, y - 4 * s, 60 * s, 4 * s); }); col(c, '#fffdf4', 1, () => { c.beginPath(); c.ellipse(x, y - 32 * s, 46 * s, 20 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y - 60 * s, 33 * s, 16 * s, 0, 0, TAU); c.fill(); }); col(c, '#ff9a2e', 1, () => { c.beginPath(); c.arc(x, y - 84 * s, 13 * s, 0, TAU); c.fill(); }); col(c, '#4f9a3c', 1, () => { c.beginPath(); c.ellipse(x + 10 * s, y - 97 * s, 10 * s, 4 * s, -.5, 0, TAU); c.fill(); }); }
function veg(c, x, y, s) { for (const [dx, r] of [[-18, -.18], [24, .14]]) { c.save(); c.translate(x + dx * s, y); c.rotate(r); col(c, '#fbfbf2', 1, () => { c.beginPath(); c.moveTo(-15 * s, -70 * s); c.quadraticCurveTo(-19 * s, -24 * s, 0, 0); c.quadraticCurveTo(19 * s, -24 * s, 15 * s, -70 * s); c.closePath(); c.fill(); }); col(c, '#58a83e', 1, () => { for (const a of [-.5, 0, .5]) { c.beginPath(); c.ellipse(Math.sin(a) * 22 * s, -70 * s - Math.cos(a) * 24 * s, 7 * s, 26 * s, a, 0, TAU); c.fill(); } }); c.restore(); } }
// character presets
const OLD = { s: 1.0, beard: true }, WIFE = { s: .94, robe: true, hat: true }, T1 = { s: 1.06, brim: true, cloak: true }, T2 = { s: .98, robe: true, hat: true, pack: true }, T3 = { s: 1.0, brim: true, pack: true }, T4 = { s: .96, robe: true, veil: true };
const P = (c, pre, x, o = {}, gy = GY) => person(c, x, gy, pre.s, { ...pre, ...o });
// the old man with what he wears and carries. o: dir, walk, kneel, raise, raise2, head, stoop, cloth (on his head), hats (on his back), inHand ('hat' | 'cloth'), snowy 0..1
function man(c, x, o = {}, gy = GY) { const s = OLD.s, dir = o.dir ?? 1, kn = o.kneel || 0, lean = (o.stoop || 0) + (o.walk == null ? 0 : .04);
  if (o.hats > 0) { col(c, STRAW2, 1, () => { c.lineWidth = 6; c.beginPath(); c.moveTo(x - dir * 20 * s, gy + s * (-256 + kn * 62)); c.lineTo(x - dir * 58 * s, gy + s * (-190 + kn * 62)); c.stroke(); }); for (let i = 0; i < o.hats; i++) kasa(c, x - dir * (64 + i * 9) * s, gy + s * (-208 + kn * 62), s * .8, 1, -dir * 1.25); }
  P(c, OLD, x, o, gy); const hp = headPos(x, gy, s, dir, kn, lean);
  if (o.cloth) clothHead(c, hp[0], hp[1], s, dir);
  if (o.snowy > 0) col(c, SNOW, o.snowy, () => { for (const [dx, dy, r] of [[-12, -24, 6], [2, -28, 7], [14, -22, 5], [-20, -14, 4], [-44, 40, 6], [40, 42, 6]]) { c.beginPath(); c.arc(hp[0] + dir * dx * s, hp[1] + dy * s, r * s, 0, TAU); c.fill(); } });
  const hd = hand(x, gy, s, dir, o.raise || 0, kn, lean);
  if (o.inHand === 'hat') kasa(c, hd[0] + dir * 6, hd[1] - 4, s * .82, 1, dir * .12); if (o.inHand === 'cloth') clothHang(c, hd[0], hd[1], s); return hd; }
// ---------- the sheets ----------
const mountains = x => { x.beginPath(); x.moveTo(X(-260), H); [[-260, 520], [-40, 400], [150, 500], [380, 330], [560, 470], [760, 380], [980, 520], [1180, 420], [1420, 300], [1640, 480], [1840, 390], [2040, 500], [2180, 440]].forEach(([a, b]) => x.lineTo(X(a), b)); x.lineTo(X(2180), H); x.closePath(); x.fill(); };
const pine = (x, px, by, h, w) => { x.fillRect(X(px) - w * .06, by - h * .2, w * .12, h * .2 + 4); for (let k = 0; k < 4; k++) { const y0 = by - h * (.14 + k * .2), ww = w * (1 - k * .2); x.beginPath(); x.moveTo(X(px) - ww / 2, y0); x.lineTo(X(px), y0 - h * .36); x.lineTo(X(px) + ww / 2, y0); x.closePath(); x.fill(); } };
const hillY = px => 690 - 46 * Math.sin(px / 310 + 1) - 20 * Math.sin(px / 130);
const pineHill = x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), hillY(px)); x.lineTo(LW, H); x.closePath(); x.fill(); const R = mulberry(12); for (let px = -240; px < 2180; px += 74 + R() * 70) { const h = 110 + R() * 90; pine(x, px, hillY(px) + 10, h, h * .52); } };
const bankY = px => 818 + 12 * Math.sin(px / 190);
const bank = (x, trees) => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), bankY(px)); x.lineTo(LW, H); x.closePath(); x.fill(); for (const [px, h] of trees) pine(x, px, bankY(px) + 8, h, h * .5); };
const frontPines = x => { pine(x, -190, H + 60, 900, 420); pine(x, 2110, H + 60, 960, 440); pine(x, -40, H + 80, 380, 200); pine(x, 1960, H + 90, 420, 210); x.beginPath(); x.ellipse(X(-120), H + 10, 330, 70, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(X(2040), H + 10, 330, 70, 0, 0, TAU); x.fill(); };
const ROAD = makeStack([mountains, pineHill, x => bank(x, [[240, 300], [420, 210], [640, 260], [1840, 290], [2020, 220], [-120, 260]]), x => x.fillRect(0, 880, LW, H), frontPines]);
const HUT = { x0: 110, x1: 470, top: 640, peak: [290, 420], door: [318, 704, 104, 180], win: [156, 716, 96, 72] };
const HOME = makeStack([mountains, pineHill, x => { bank(x, [[720, 280], [900, 200], [1500, 300], [1700, 230], [2000, 280], [-140, 300]]); x.fillRect(X(HUT.x0), HUT.top, HUT.x1 - HUT.x0, H); x.beginPath(); x.moveTo(X(HUT.x0 - 70), HUT.top + 26); x.lineTo(X(HUT.peak[0] - 30), HUT.peak[1]); x.lineTo(X(HUT.peak[0] + 30), HUT.peak[1]); x.lineTo(X(HUT.x1 + 70), HUT.top + 26); x.closePath(); x.fill(); x.fillRect(X(HUT.peak[0]) - 44, HUT.peak[1] - 12, 88, 16); }, x => x.fillRect(0, 880, LW, H), frontPines]);
const HOUSES = [0, 1, 2, 3, 4, 5].map(k => ({ x0: -230 + k * 420, w: 372, top: 560 + (k % 2) * 34 }));
const TOWN = makeStack([mountains,
  x => { x.fillRect(0, 700, LW, H); const R = mulberry(5); for (let px = -260; px < 2180; px += 150) { const top = 600 + R() * 50, w = 130 + R() * 30; x.fillRect(X(px), top, w, 200); x.beginPath(); x.moveTo(X(px) - 16, top + 6); x.lineTo(X(px) + w / 2, top - 46); x.lineTo(X(px) + w + 16, top + 6); x.closePath(); x.fill(); } },
  x => { for (const h of HOUSES) { x.fillRect(X(h.x0), h.top, h.w, H); x.beginPath(); x.moveTo(X(h.x0) - 38, h.top + 16); x.lineTo(X(h.x0) + 34, h.top - 74); x.lineTo(X(h.x0) + h.w - 34, h.top - 74); x.lineTo(X(h.x0) + h.w + 38, h.top + 16); x.closePath(); x.fill(); x.fillRect(X(h.x0) - 30, h.top + 96, h.w + 60, 14); } },
  x => x.fillRect(0, 880, LW, H),
  x => { x.fillRect(X(-270), 0, 130, H); x.fillRect(X(-270), 0, 420, 90); x.beginPath(); x.moveTo(X(-270), 90); x.lineTo(X(190), 90); x.lineTo(X(150), 130); x.lineTo(X(-270), 130); x.closePath(); x.fill(); x.fillRect(X(2060), 0, 130, H); x.fillRect(X(1790), 0, 420, 90); x.beginPath(); x.moveTo(X(1750), 90); x.lineTo(X(2190), 90); x.lineTo(X(2190), 130); x.lineTo(X(1790), 130); x.closePath(); x.fill(); x.beginPath(); x.ellipse(X(-120), H + 10, 330, 60, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(X(2040), H + 10, 330, 60, 0, 0, TAU); x.fill(); },
]);
const FIRE = [1250, 858], WINI = [330, 300, 300, 230];
const INSIDE = makeStack([
  x => { x.fillRect(0, 0, LW, H); x.globalCompositeOperation = 'destination-out'; x.fillRect(X(WINI[0]), WINI[1], WINI[2], WINI[3]); x.globalCompositeOperation = 'source-over'; for (let k = 1; k < 5; k++) x.fillRect(X(WINI[0]) + k * WINI[2] / 5 - 4, WINI[1], 8, WINI[3]); x.fillRect(X(WINI[0]), WINI[1] + WINI[3] / 2 - 4, WINI[2], 8); },
  x => { x.fillRect(0, 0, LW, 120); for (const px of [-220, 180, 1500, 2150]) x.fillRect(X(px) - 28, 0, 56, H); x.fillRect(X(1560), 560, 380, 14); for (const [px, w, h] of [[1600, 50, 70], [1680, 70, 50], [1790, 44, 86], [1860, 60, 44]]) { x.beginPath(); x.roundRect(X(px), 560 - h, w, h, 12); x.fill(); } },
  x => { x.fillRect(X(FIRE[0]) - 5, 0, 10, 660); x.beginPath(); x.ellipse(X(FIRE[0]) + 8, 470, 60, 15, -.12, 0, TAU); x.fill(); x.beginPath(); x.ellipse(X(FIRE[0]), 716, 74, 58, 0, 0, TAU); x.fill(); x.fillRect(X(FIRE[0]) - 82, 664, 164, 16); x.lineWidth = 8; x.beginPath(); x.arc(X(FIRE[0]), 668, 62, Math.PI, 0); x.stroke();
    x.fillRect(X(FIRE[0]) - 170, 850, 340, 40); x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(FIRE[0]) - 70, 852); x.lineTo(X(FIRE[0]) + 50, 836); x.stroke(); x.beginPath(); x.moveTo(X(FIRE[0]) + 70, 852); x.lineTo(X(FIRE[0]) - 40, 838); x.stroke();
    for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(X(1680 + k * 110), 520); x.lineTo(X(1735 + k * 110), 500); x.lineTo(X(1790 + k * 110), 520); x.lineTo(X(1790 + k * 110), H); x.lineTo(X(1680 + k * 110), H); x.closePath(); x.fill(); } },
  x => x.fillRect(0, 880, LW, H),
  x => { x.fillRect(X(-270), 0, 150, H); x.fillRect(X(-270), 0, 2460, 44); x.fillRect(X(2050), 0, 150, H); for (let px = -260; px < 2200; px += 60) { x.beginPath(); x.moveTo(X(px), 44); x.lineTo(X(px) + 12, 86 + (px % 120 ? 0 : 22)); x.lineTo(X(px) + 24, 44); x.closePath(); x.fill(); } },
]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  snow: { sky: ['#6f95d2', '#e6eef8'], layers: ['#b4c6e4', '#8ea6cf', '#6a82b0', '#e2ebf6', '#141a30'], fig: { 3: '#1c2238', 2: '#34406a' }, light: 'rgba(255,255,255,1)', rim: 'rgba(255,255,255,.95)', glow: .7, blur: BL },
  dusk: { sky: ['#3a3c8c', '#f4a878'], layers: ['#b79cc6', '#8274b2', '#56508e', '#d3d4ee', '#110c26'], fig: { 3: '#1a1432', 2: '#2e2a58' }, light: 'rgba(255,214,160,1)', rim: 'rgba(255,236,214,.95)', glow: .85, blur: BL },
  night: { sky: ['#101c54', '#5878c0'], layers: ['#7890cc', '#5670b4', '#3a5296', '#c2d0f0', '#070a1e'], fig: { 3: '#0e1434', 2: '#1e2c5e' }, light: 'rgba(214,228,255,1)', rim: 'rgba(236,244,255,.95)', glow: .85, blur: BL },
  inside: { sky: ['#7fa6dc', '#e6eef8'], layers: ['#d2954e', '#a86a30', '#78421c', '#4c2812', '#180a05'], fig: { 3: '#2c1309', 2: '#5e3218' }, light: 'rgba(255,226,160,1)', rim: 'rgba(255,238,200,.95)', glow: 1, blur: BL },
  insideN: { sky: ['#14205c', '#5a78c0'], layers: ['#c4853f', '#985c28', '#6c3a18', '#44220f', '#150804'], fig: { 3: '#280f07', 2: '#562c14' }, light: 'rgba(255,214,140,1)', rim: 'rgba(255,232,190,.95)', glow: 1, blur: BL },
};
for (const k of ['snow', 'dusk', 'night']) { ladderOf(ROAD, k, LAD[k]); ladderOf(HOME, k, LAD[k]); } for (const k of ['snow', 'dusk']) ladderOf(TOWN, k, LAD[k]); for (const k of ['inside', 'insideN']) ladderOf(INSIDE, k, LAD[k]);
const WALL = { snow: '#8a6a52', dusk: '#5a4058', night: '#3c3058' };
const TONE = { snow: ['#59627e', 'rgba(255,255,255,.7)'], dusk: ['#4a4474', 'rgba(255,226,200,.6)'], night: ['#27326a', 'rgba(214,230,255,.7)'] };
const FL = Array.from({ length: 260 }, (_, k) => { const R = mulberry(900 + k); return [R(), R(), R(), R(), R()]; });
function snowfall(e, t, amt = 1, wind = 1) { const n = Math.round(150 * amt); for (let k = 0; k < n; k++) { const f = FL[k], x = (((f[0] * (W + 200) - t * (50 * wind + 40 * f[2])) % (W + 200)) + W + 200) % (W + 200) - 100, y = (f[1] * H + t * (70 + 110 * f[3])) % H, r = 1.6 + 2.8 * f[4]; e.fillStyle = `rgba(255,255,255,${.55 + .4 * f[2]})`; e.beginPath(); e.arc(x + Math.sin(t * 1.3 + k) * 8, y, r, 0, TAU); e.fill(); } }
// outdoors: o = { stack, figs(c3), mid(c2), em3(e), em2(e), snow (amount), wind, hut: { win, open } }
function outdoors(c, t, key, camX, o = {}) {
  const L = LAD[key], stack = o.stack || ROAD, night = key === 'night', dusk = key === 'dusk', sx = night ? 1420 : dusk ? 360 : 1180, sy = night ? 190 : dusk ? 560 : 250, sr = night ? 74 : dusk ? 70 : 60;
  drawStack(c, stack, { key, L, camX, light: [sx, sy + 80, 1250],
    emitBack: e => { glowAt(e, sx - camX * .06, sy, sr * (night ? 3 : 4.5), 'rgba(255,248,224,A)', night ? .3 : .45); e.fillStyle = night ? '#fdfbe8' : '#fff6da'; e.beginPath(); e.arc(sx - camX * .06, sy, sr, 0, TAU); e.fill();
      if (night) { const R = mulberry(31); for (let k = 0; k < 70; k++) { const a = .35 + R() * .5 * (.7 + .3 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,248,230,${a * .8})`; e.beginPath(); e.arc(R() * W, R() * 380, 1.3 + R() * 2, 0, TAU); e.fill(); } } },
    dyn: { 2: c2 => { if (o.hut) { const h = HUT, [dx, dy, dw, dh] = h.door, [wx, wy, ww, wh] = h.win;
          col(c2, WALL[key], 1, () => c2.fillRect(h.x0, h.top + 24, h.x1 - h.x0, 880 - h.top - 24));
          col(c2, SNOW, 1, () => { c2.beginPath(); c2.moveTo(h.x0 - 74, h.top + 22); c2.lineTo(h.peak[0] - 32, h.peak[1] - 8); c2.lineTo(h.peak[0] + 32, h.peak[1] - 8); c2.lineTo(h.x1 + 74, h.top + 22); c2.lineTo(h.x1 + 40, h.top + 8); c2.lineTo(h.peak[0] + 22, h.peak[1] + 36); c2.lineTo(h.peak[0] - 22, h.peak[1] + 36); c2.lineTo(h.x0 - 40, h.top + 8); c2.closePath(); c2.fill(); });
          col(c2, 'rgba(0,0,14,.42)', 1, () => { c2.fillRect(dx, dy, dw, dh); c2.fillRect(wx, wy, ww, wh); });
          if (o.hut.win) col(c2, '#ffd27a', o.hut.win, () => c2.fillRect(wx, wy, ww, wh)); col(c2, 'rgba(60,30,10,.8)', 1, () => { c2.fillRect(wx + ww / 2 - 3, wy, 6, wh); c2.fillRect(wx, wy + wh / 2 - 3, ww, 6); });
          if (o.hut.open > 0) col(c2, '#ffd27a', 1, () => c2.fillRect(dx, dy, dw * o.hut.open, dh)); }
        if (o.mid) o.mid(c2); }, 3: o.figs },
    emitAt: { 2: e => { if (o.hut) { const h = HUT; if (o.hut.win) glowAt(e, h.win[0] + 48, h.win[1] + 36, 190, 'rgba(255,190,100,A)', .2 * o.hut.win); if (o.hut.open > 0) glowAt(e, h.door[0] + 52, h.door[1] + 100, 330, 'rgba(255,190,100,A)', .2 * o.hut.open); } if (o.em2) o.em2(e); },
      3: e => { if (o.em3) o.em3(e); }, 4: e => snowfall(e, t, o.snow ?? 1, o.wind ?? 1) } });
}
function inside(c, t, key, camX, o = {}) { const fire = o.fire ?? 1;
  drawStack(c, INSIDE, { key, L: LAD[key], camX, light: [FIRE[0], 720, 1150],
    dyn: { 3: o.figs },
    emitAt: { 0: e => { if (key === 'insideN') { glowAt(e, WINI[0] + 150, WINI[1] + 110, 260, 'rgba(190,214,255,A)', .16); } snowfall(e, t, .0, 1); },
      2: e => { for (const [d, s] of [[-26, 1.7], [0, 2.4], [24, 1.6]]) flame(e, FIRE[0] + d, FIRE[1] - 6, s * (.5 + .5 * fire), t, .5 + .5 * fire); glowAt(e, FIRE[0], FIRE[1] - 30, 330, 'rgba(255,170,80,A)', .2 * fire); }, 3: o.em3 } });
}
// ---------- the shots ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const at = (fn, f) => (c, t, camX) => fn(c, f(t), camX);
const JX = [700, 890, 1080, 1270, 1460, 1650], SS = .98, HEADY = GY - 240 * SS;   // the statues, left to right; he starts at the right end
const glide = (t, k) => [Math.sin(t * 4.4 + k * 1.7) * .04, Math.abs(Math.sin(t * 4.4 + k * 1.7)) * -5];
// ===== the statues walking at night (the hook, the visit, the way back) =====
const CARRY = ['bale', 'mochi', 'bale', 'veg', 'bale', null];
function march(key, xs, o = {}) { return (c, t, camX) => outdoors(c, t, key, camX, { stack: o.stack, hut: o.hut ? o.hut(t) : null, snow: o.snow ?? .8,
  figs: c3 => { const x = xs(t); for (let k = 5; k >= 0; k--) { if (x[k] < -200 || x[k] > 2150) continue; const [tilt, bob] = glide(t, k); statue(c3, x[k], GY + bob, SS, { tone: TONE[key][0], rim: TONE[key][1], tilt, hat: k > 0 ? 1 : 0, cloth: k === 0 ? 1 : 0, carry: o.carry ? CARRY[k] : null }); } if (o.figs) o.figs(c3, t); }, em3: o.em3 ? e => o.em3(e, t) : null }); }
const hkX = t => JX.map((_, k) => 1180 + k * 150 - 62 * t), sH1 = march('night', hkX, { carry: true });
shot(0, t => [2.0, hkX(t)[2] - 20, 660], sH1); ev(.05, 'march', { d: 4.4 });
shot(2.3, t => [3.3, hkX(t)[1] + 10, 610], sH1);
// ===== the hut from outside: day, and the night of the visit =====
const tThud = tm('e3') + 1.55, tOpen = tm('e4') + .9, tOut = tm('e5') - .25;
const appX = t => { const lead = Math.max(1060, 1750 - 110 * (t - tm('e2'))); return JX.map((_, k) => lead + k * 148); };
const GIFTS = t => { const k = eo(seg(t, tThud - .22, tThud)), dy = -420 * (1 - k) * (1 - k); return { on: t > tThud - .22, dy }; };
const homeNight = (c, t, camX) => { const g = GIFTS(t), open = eio(seg(t, tOpen, tOpen + 1.1)), gone = t > tThud - .5, away = eio(seg(t, tThud - .5, tThud + 2.2));
  const xs = appX(t).map(x => x + away * 1700), out = eio(seg(t, tOut, tOut + .9)), wout = eio(seg(t, tOut + 1.2, tOut + 2.1)), joy = env(t, tm('e5') + 3.9, te('e5') + .8, .4, .5), bow = eio(seg(t, tm('m2') - .2, tm('m2') + 1.2));
  outdoors(c, t, 'night', camX, { stack: HOME, hut: { win: .9, open }, snow: .7,
    mid: c2 => { if (open > .35 && out < .05) { c2.save(); c2.beginPath(); c2.rect(HUT.door[0], HUT.door[1], HUT.door[2] * open, HUT.door[3]); c2.clip(); col(c2, '#2a1208', 1, () => P(c2, { s: .86, beard: true }, HUT.door[0] + 50, { dir: 1, head: .12 }, 884)); c2.restore(); } },
    figs: c3 => { if (!gone || away < 1) for (let k = 5; k >= 0; k--) { if (xs[k] > 2150) continue; const [tilt, bob] = glide(t, k); statue(c3, xs[k], GY + bob, SS, { tone: TONE.night[0], rim: TONE.night[1], tilt, hat: k > 0 ? 1 : 0, cloth: k === 0 ? 1 : 0, carry: gone ? null : CARRY[k] }); }
      if (out > 0) man(c3, lerp(HUT.door[0] + 50, 510, out), { dir: 1, walk: out < 1 ? out * 6 : null, raise: 1.0 * joy + .1, raise2: .7 * joy, head: -.12 * joy + .1 * (1 - joy), stoop: .3 * bow });
      if (wout > 0) P(c3, WIFE, lerp(HUT.door[0] + 40, 380, wout), { dir: 1, walk: wout < 1 ? wout * 5 : null, raise: .6 * joy, head: -.1 * joy, stoop: .3 * bow });
      if (g.on) { bale(c3, 590, GY + 4 + g.dy, 1); bale(c3, 716, GY + 4 + g.dy * 1.1, 1); bale(c3, 652, GY - 66 + g.dy * 1.25, 1); mochi(c3, 850, GY + 4 + g.dy * .9, 1.15); veg(c3, 960, GY + 2 + g.dy * 1.05, 1.1); } },
    em3: e => { if (g.on && t > tThud) { const k = env(t, tThud, tThud + 1.2, .05, 1); glowAt(e, 700, GY - 30, 420, 'rgba(255,255,255,A)', .14 * k); const w = seg(t, tm('e5') - .2, tm('e5') + .8); glowAt(e, 740, GY - 60, 460, 'rgba(255,214,150,A)', .1 * w); } } }); };
shot(tm('h2') - .1, [[1.7, 420, 640], [2.0, 380, 670]], at(homeNight, t => tm('e2') + 6.6 + (t - tm('h2')) * 1.2));
shot(tm('h2') + 1.6, [[2.9, 250, 700], [3.2, 240, 720]], at(homeNight, t => tm('e2') + 8.4 + (t - tm('h2'))));
// ===== the road by day: five hats on his back =====
const tA = S[1], tB = S[2], tC = S[3], tD = S[4], tE = S[5], tM = S[6];
const walkDay = t => 520 + 104 * (t - tB);
const sWalk = (c, t, camX) => outdoors(c, t, 'snow', camX, { snow: .7, figs: c3 => { const x = walkDay(t); man(c3, x, { dir: 1, walk: x / 40, cloth: true, hats: 5, stoop: .05 }); } });
{ const f = t => tB + 4.4 + (t - tm('h3')) * .8; shot(tm('h3') - .1, t => [3.3, walkDay(f(t)) - 66, 668], at(sWalk, f)); ev(tm('h3'), 'steps', { d: 2.8, gap: .5 }); ev(tm('h3') + .2, 'shimmer', { g: .5 }); }
// ===== inside the hut =====
const MXI = 760, WXI = 1010, PILE = 885;
const tUp = tm('w1') + 1.5, tPack = tUp + .9, tGo = tPack + .5, tSleep = tm('d3') + 2.7, tWake = tm('e1') + 1.55;
const inState = t => {
  if (t < tD - 1) { const made = Math.floor(5 * seg(t, tm('a5') + .15, te('a5') - .25) + .001), weave = env(t, tm('a5') - .2, te('a5') + .1, .3, .3), up = eio(seg(t, tUp, tUp + .8)), go = mv(t, [[tGo, MXI], [tGo + 2.4, MXI - 300]]);
    return { key: 'inside', fire: .75, mx: go.x, mwalk: go.walk, mdir: t > tGo - .25 ? -1 : 1, mkn: .88 * (1 - up), mra: weave * (.4 + .22 * Math.sin(t * 9)) + .5 * pulse(t, tPack - .5, tPack + .3), mra2: weave * (.15 + .15 * Math.sin(t * 9 + 2)), mhead: .2 * env(t, tm('a3') - .3, te('a4'), .5, .5) + .1 * weave, cloth: true, hats: t > tPack ? 5 : 0, snowy: 0,
      wx: WXI, wdir: -1, wkn: .88 * (1 - .0), wra: weave * (.4 + .22 * Math.sin(t * 9 + 1)) + talk(t, 'w1', .7), whead: .16 * env(t, tm('a3') + 1.2, te('a4'), .5, .5) + .08 * weave - .1 * up, pile: t > tPack ? 0 : made, straw: t < tPack, bowls: t < tm('a5') - .3, sleep: 0 }; }
  const q = mv(t, [[tD + .1, -120], [tm('d1') + 2.5, 700]]), kn = .88 * eio(seg(t, tm('d3') + .2, tm('d3') + 1.1)), bowed = env(t, te('d2') - 1.6, tm('w2') + .9, .5, .6), step = eio(seg(t, tm('w2') + .2, tm('w2') + 1.2));
  const sleep = t >= tSleep && t < tWake ? 1 : 0, awake = t >= tWake;
  return { key: 'insideN', fire: sleep ? .3 : awake ? .4 : .9, mx: awake ? 800 : q.x, mwalk: q.walk, mdir: awake ? -1 : 1, mkn: awake ? .7 : kn, mra: awake ? .1 : talk(t, 'd2', .55) * (1 - bowed) + .5 * pulse(t, tm('d3') + 1.5, tm('d3') + 2.5), mra2: 0, mhead: awake ? -.16 + .05 * Math.sin(t * 2) : .32 * bowed - .08 * step, cloth: false, hats: 0, snowy: 1 - seg(t, tm('d2'), tm('d3')),
    wx: awake ? 1010 : lerp(WXI, WXI - 110, step), wwalk: step > 0 && step < 1 ? step * 5 : null, wdir: -1, wkn: awake ? .7 : kn, wra: awake ? .2 : talk(t, 'w2', .75) + .5 * pulse(t, tm('d3') + 1.7, tm('d3') + 2.6), whead: awake ? -.14 : -.06 * step + .1 * env(t, tm('d1'), tm('d2'), .5, .5), pile: 0, straw: false, bowls: false, cups: t > tm('d3') + .9 && !sleep && !awake, sleep, awake };
};
const sIn = (c, t, camX) => { const s = inState(t); inside(c, t, s.key, camX, { fire: s.fire,
  figs: c3 => { if (s.sleep) { for (const [x0, beard] of [[330, 1], [760, 0]]) { c3.beginPath(); c3.roundRect(x0 - 10, GY - 30, 90, 32, 12); c3.fill(); c3.beginPath(); c3.arc(x0 + 40, GY - 52, 27, 0, TAU); c3.fill(); if (!beard) { c3.beginPath(); c3.arc(x0 + 12, GY - 60, 15, 0, TAU); c3.fill(); }
      col(c3, '#8a3b2a', 1, () => { c3.beginPath(); c3.moveTo(x0 + 62, GY + 4); c3.quadraticCurveTo(x0 + 70, GY - 74, x0 + 130, GY - 76); c3.lineTo(x0 + 330, GY - 66); c3.quadraticCurveTo(x0 + 380, GY - 60, x0 + 390, GY + 4); c3.closePath(); c3.fill(); }); col(c3, '#c9683a', 1, () => { for (let k = 0; k < 4; k++) c3.fillRect(x0 + 110 + k * 66, GY - 74 + k * 2, 14, 78 - k * 2); }); } return; }
    if (s.straw) col(c3, STRAW, 1, () => { c3.lineWidth = 5; c3.lineCap = 'round'; for (let k = 0; k < 9; k++) { c3.beginPath(); c3.moveTo(600 + k * 5, GY - 2); c3.lineTo(540 + k * 14, GY - 12 - (k % 3) * 4); c3.stroke(); } });
    if (s.bowls) col(c3, '#e8d9b8', 1, () => { for (const d of [-36, 36]) { c3.beginPath(); c3.arc(PILE + d, GY - 26, 26, 0, Math.PI); c3.fill(); c3.fillRect(PILE + d - 10, GY - 4, 20, 5); } });
    if (s.awake) col(c3, '#8a3b2a', 1, () => { c3.beginPath(); c3.roundRect(700, GY - 40, 420, 46, 22); c3.fill(); });
    P(c3, WIFE, s.wx, { dir: s.wdir, walk: s.wwalk, kneel: s.wkn, raise: s.wra, head: s.whead });
    const hd = man(c3, s.mx, { dir: s.mdir, walk: s.mwalk, kneel: s.mkn, raise: s.mra, raise2: s.mra2, head: s.mhead, cloth: s.cloth, hats: s.hats, snowy: s.snowy });
    if (s.cups) { const wh = hand(s.wx, GY, WIFE.s, -1, s.wra, s.wkn); col(c3, '#f1e6cc', 1, () => { c3.fillRect(hd[0] - 9, hd[1] - 16, 18, 18); c3.fillRect(wh[0] - 9, wh[1] - 16, 18, 18); }); }
    if (s.pile) hatStack(c3, PILE, GY, 1, s.pile); } }); };
shot(tm('h3') + 1.75, [[3.0, PILE, 780], [3.4, PILE, 770]], at(sIn, t => te('a5') - .4 + (t - tm('h3')) * .1));
// ===== A: the hut, the couple, the hats =====
const homeDay = (c, t, camX) => outdoors(c, t, 'snow', camX, { stack: HOME, hut: { win: .35, open: 0 }, snow: .8 });
shot(tA, [[1.25, 760, 600], [1.6, 480, 650]], homeDay, .5);
shot(tm('a2') - .1, [[2.0, 330, 650], [2.4, 300, 690]], homeDay);
shot(tm('a2') + 2.5, [[1.9, 900, 690], [2.1, 890, 700]], sIn);
shot(tm('a3') - .1, [[3.2, MXI + 10, 720], [3.5, MXI + 14, 716]], sIn);
shot(tm('a3') + 1.6, [[3.2, WXI - 10, 730], [3.5, WXI - 14, 726]], sIn);
shot(tm('a4') - .1, [[2.8, FIRE[0], 720], [3.2, FIRE[0], 730]], sIn); ev(tm('a4'), 'low');
shot(tm('a4') + 1.9, [[3.6, PILE, 840], [4.0, PILE, 836]], sIn);
shot(tm('a5') - .1, [[2.1, 890, 720], [2.3, 890, 730]], sIn); for (let k = 0; k < 5; k++) ev(tm('a5') + .3 + k * .5, 'rustle', { n: k }); for (let k = 0; k < 5; k++) ev(tm('a5') + .15 + (k + 1) / 5 * (te('a5') - tm('a5') - .4), 'ting', { n: k });
shot(tm('a5') + 1.5, [[3.2, PILE, 790], [3.5, PILE, 780]], sIn);
shot(tm('w1') - .1, [[3.0, WXI - 20, 730], [3.3, WXI - 24, 724]], sIn);
shot(tUp - .1, t => [2.0, clamp(inState(t).mx + 60, 640, 900), 690], sIn); ev(tGo, 'steps', { d: 1.6, gap: .46 });
// ===== B: the walk, the town =====
shot(tB, t => [2.0, walkDay(t) + 90, 680], sWalk, .5); ev(tB, 'steps', { d: te('b1b') - tB, gap: .5 });
shot(tm('b1') + 1.9, t => [3.0, walkDay(t) + 20, 620], sWalk);
shot(tm('b1b') - .1, t => [3.3, walkDay(t) - 66, 668], sWalk);
shot(tm('b1b') + 1.8, t => [1.6, walkDay(t) + 160, 660], sWalk);
const TMX = 870, tb3 = tm('b3');
const PASS = [[T1, t => 520 + 250 * (t - tb3), 3], [T2, t => 1480 - 270 * (t - tb3 - .3), 3], [T3, t => 150 + 210 * (t - tb3 + 1.6), 2], [T4, t => 1900 - 230 * (t - tb3 + 1.2), 2], [T1, t => 2300 - 240 * (t - tb3 - .9), 3]];
const townDraw = key => (c, t, camX) => { const down = eio(seg(t, tm('b4') - .4, tm('b4') + .8)), call = Math.max(talk(t, 'o1', 1), .5 * env(t, tm('b2'), tm('o1'), .4, .2)), lit = key === 'dusk' ? 1 : .25;
  drawStack(c, TOWN, { key, L: LAD[key], camX, light: key === 'dusk' ? [360, 640, 1250] : [1180, 330, 1250],
    emitBack: e => { const sx = key === 'dusk' ? 360 : 1180, sy = key === 'dusk' ? 560 : 250; glowAt(e, sx, sy, 300, 'rgba(255,248,224,A)', .45); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx, sy, 64, 0, TAU); e.fill(); },
    dyn: { 2: c2 => { for (const h of HOUSES) { col(c2, SNOW, 1, () => { c2.beginPath(); c2.moveTo(h.x0 - 40, h.top + 12); c2.lineTo(h.x0 + 32, h.top - 80); c2.lineTo(h.x0 + h.w - 32, h.top - 80); c2.lineTo(h.x0 + h.w + 40, h.top + 12); c2.lineTo(h.x0 + h.w + 10, h.top - 2); c2.lineTo(h.x0 + h.w - 44, h.top - 54); c2.lineTo(h.x0 + 44, h.top - 54); c2.lineTo(h.x0 - 10, h.top - 2); c2.closePath(); c2.fill(); });
          col(c2, '#ffd27a', lit, () => c2.fillRect(h.x0 + 60, 690, 150, 190)); col(c2, 'rgba(0,0,14,.4)', 1 - lit, () => c2.fillRect(h.x0 + 60, 690, 150, 190));
          col(c2, '#2c4f9a', 1, () => { for (let k = 0; k < 3; k++) c2.fillRect(h.x0 + 60 + k * 51, 690, 48, 70); }); col(c2, '#f08a3a', 1, () => { c2.beginPath(); c2.ellipse(h.x0 + 24, h.top + 150, 20, 28, 0, 0, TAU); c2.fill(); }); }
        for (const [pre, fx, ly] of PASS) if (ly === 2) { const x = fx(t); if (x > -200 && x < 2150) P(c2, pre, x, { dir: Math.sign(fx(t + 1) - x), walk: x / 34 }, 866); } },
      3: c3 => { man(c3, TMX, { dir: 1, cloth: true, hats: 4, raise: lerp(.6 + .35 * call, .12, down), inHand: 'hat', head: .3 * down - .08 * call, stoop: .08 * down });
        for (const [pre, fx, ly] of PASS) if (ly === 3) { const x = fx(t); if (x > -200 && x < 2150) P(c3, pre, x, { dir: Math.sign(fx(t + 1) - x), walk: x / 34 }, GY + 6); } } },
    emitAt: { 2: e => { for (const h of HOUSES) { glowAt(e, h.x0 + 24, h.top + 150, 60, 'rgba(255,150,60,A)', .2 + .2 * lit); if (lit > .5) glowAt(e, h.x0 + 135, 790, 240, 'rgba(255,190,100,A)', .16); } }, 4: e => snowfall(e, t, key === 'dusk' ? 1 : .7, 1) } }); };
const sTown = townDraw('snow'), sTownD = townDraw('dusk');
shot(tm('b2') - .1, [[1.5, 900, 620], [1.8, 880, 660]], sTown, .4);
shot(tm('o1') - .1, [[2.9, TMX + 20, 640], [3.2, TMX + 24, 630]], sTown);
shot(tb3 - .1, [[1.7, 900, 680], [1.9, 880, 690]], sTown); ev(tb3 - .1, 'crowd', { d: 3.2 });
shot(tb3 + 1.5, [[2.7, TMX + 10, 650], [2.9, TMX + 10, 646]], sTown);
shot(tm('b4') - .1, [[1.9, 900, 680], [2.4, 880, 700]], sTownD, .8); ev(tm('b4') + .2, 'low');
shot(tm('b4') + 1.9, [[3.3, TMX - 10, 690], [3.6, TMX - 14, 684]], sTownD);
// ===== C: the six statues =====
const PK = k => JX[5 - k], hatT = [tm('c6') + 2.5, tm('c7') + .25, tm('c7') + 1.0, tm('c7') + 1.72, tm('c7') + 2.45], c5a = tm('c5') + .1, c5b = te('c5') + .1;
const brushT = k => lerp(c5a, c5b, (k + .6) / 6.4), tUntie = tm('c10') + 1.7, tWrap = tm('c10') + 3.6;
const jState = t => {
  const keys = [[tm('c2') - .5, 2000], [te('c2') - .7, 1790], [c5a - .2, 1790]]; for (let k = 0; k < 6; k++) keys.push([brushT(k), PK(k) + 92]); keys.push([c5b + .15, PK(5) + 92], [tm('c6') + 1.3, PK(0) + 96], [hatT[0] + .25, PK(0) + 96]);
  for (let k = 1; k < 5; k++) keys.push([hatT[k] - .12, PK(k) + 96], [hatT[k] + .12, PK(k) + 96]); keys.push([tm('c8') + .5, PK(4) + 96], [tm('c8') + 1.5, PK(5) + 104]);
  const q = mv(t, keys), placed = hatT.filter(h => t >= h).length, reach = Math.max(...hatT.map(h => pulse(t, h - .3, h + .3)), ...[0, 1, 2, 3, 4, 5].map(k => .8 * pulse(t, brushT(k) - .2, brushT(k) + .2)));
  const untie = pulse(t, tm('c10') + .5, tUntie + .5), wrap = pulse(t, tWrap - .7, tWrap + .5), still = env(t, tm('c9') - .2, tm('c10') + .4, .4, .4);
  return { x: q.x, walk: q.walk, dir: q.d > 0 ? 1 : -1, placed, cloth: t < tUntie, inHand: t >= tUntie && t < tWrap ? 'cloth' : null, hats: 5 - placed,
    raise: Math.max(.85 * reach, 1.25 * untie * (t < tUntie + .5 ? 1 : 0), .8 * wrap, talk(t, 'o2', .35), talk(t, 'o3', .3), .3 * env(t, tm('c8') + 1.6, tm('c9') + .6, .4, .5)),
    head: .1 * seg(t, tC, tC + 1) * (1 - seg(t, te('c1'), tm('c2') + .5)) + .26 * still - .06 * env(t, tm('o3'), te('o3') + 1, .3, .5), stoop: .05 + .05 * seg(t, tC, tC + 1) * (1 - seg(t, tm('c2'), tm('c2') + 1)),
    snow: k => 1 - seg(t, brushT(k) - .05, brushT(k) + .25), hat: k => k < 5 ? (t >= hatT[k] ? Math.min(1, (t - hatT[k]) / .3 + .01) : 0) : 0, wrapped: eio(seg(t, tWrap - .1, tWrap + .4)), storm: seg(t, tC + 1.2, tC + 3.5) };
};
const sJ = (c, t, camX) => { const s = jState(t); outdoors(c, t, 'dusk', camX, { snow: .8 + .7 * s.storm, wind: 1 + 1.4 * s.storm,
  figs: c3 => { for (let k = 0; k < 6; k++) statue(c3, PK(k), GY, SS, { tone: TONE.dusk[0], rim: TONE.dusk[1], snow: s.snow(k), hat: s.hat(k), cloth: k === 5 ? s.wrapped : 0 });
    man(c3, s.x, { dir: s.dir, walk: s.walk, raise: s.raise, head: s.head, stoop: s.stoop, cloth: s.cloth, hats: s.hats, inHand: s.inHand, snowy: .8 * (1 - (s.cloth ? 1 : 0)) * seg(t, tUntie + 1, tUntie + 4) }); },
  em3: e => { if (s.wrapped > 0) glowAt(e, PK(5), HEADY, 200, 'rgba(255,226,170,A)', .16 * env(t, tWrap, tWrap + 2.5, .3, 1.5)); } }); };
const homeX = t => 1560 - 96 * (t - tC), sC1 = (c, t, camX) => { const st = seg(t, tC + 1.2, tC + 3.5); outdoors(c, t, 'dusk', camX, { snow: .8 + .7 * st, wind: 1 + 1.4 * st, figs: c3 => man(c3, homeX(t), { dir: -1, walk: homeX(t) / 40, cloth: true, hats: 5, stoop: .06 + .08 * st, head: .12 * st }) }); };
shot(tC, t => [1.9, homeX(t) - 120, 670], sC1, .6); ev(tC, 'steps', { d: te('c2') - tC - .6, gap: .52 }); ev(tC + 1.2, 'gust');
shot(tm('c1') + 2.0, t => [3.0, homeX(t) - 30, 630], sC1);
shot(tm('c2') - .1, [[1.7, 1500, 660], [1.35, 1209, 640]], sJ);
shot(tm('c3') - .1, [[3.0, 1650, 640], [3.0, 800, 640]], sJ); ev(tm('c3') + .8, 'bell', { g: .5 });
shot(tm('c3') + 2.9, [[1.5, 1200, 650], [1.6, 1180, 650]], sJ);
shot(tm('c4') - .1, [[3.5, 1300, 590], [3.8, 1180, 588]], sJ);
shot(tm('c4') + 2.0, [[3.0, 1770, 640], [3.3, 1766, 632]], sJ);
shot(tm('o2') - .1, [[2.4, 1700, 660], [2.7, 1694, 650]], sJ);
shot(tm('c5') - .1, t => [2.6, jState(t).x - 60, 640], sJ); for (let k = 0; k < 6; k++) ev(brushT(k) - .1, 'brush', { n: k });
shot(tm('c6') - .1, t => [2.4, jState(t).x - 60, 650], sJ); ev(tm('c6') + .1, 'steps', { d: 1.1, gap: .3 });
shot(hatT[0] - .7, [[3.0, PK(0) + 30, 630], [3.4, PK(0) + 20, 616]], sJ);
for (let k = 0; k < 5; k++) { ev(hatT[k], 'ting', { n: k }); if (k) shot(hatT[k] - .2, [[3.2, PK(k) + 26, 620], [3.4, PK(k) + 22, 614]], sJ); }
shot(tm('c8') - .1, [[1.5, 1200, 650], [1.65, 1160, 650]], sJ); ev(tm('c8') + 1.4, 'low');
shot(tm('c8') + 1.9, [[3.6, PK(5), 600], [4.0, PK(5), 596]], sJ);
shot(tm('c9') - .1, t => [3.0, jState(t).x - 10, 640], sJ);
shot(tm('c10') - .1, [[3.2, PK(5) + 104, 620], [3.5, PK(5) + 104, 610]], sJ);
shot(tUntie + .7, [[2.9, PK(5) + 46, 630], [3.3, PK(5) + 30, 616]], sJ); ev(tWrap, 'shimmer', { g: .6 });
shot(tm('o3') - .1, [[2.6, PK(5) + 50, 650], [2.9, PK(5) + 40, 640]], sJ);
shot(tm('o3') + 1.5, [[1.6, 1200, 650], [1.4, 1200, 640]], sJ);
// ===== D: home with nothing =====
shot(tD, t => [2.0, clamp(inState(t).mx + 140, 640, 900), 690], sIn, .6); ev(tD + .2, 'slide'); ev(tD + .4, 'steps', { d: 2.2, gap: .5 });
shot(tm('d1') + 2.4, [[3.2, 710, 620], [3.5, 712, 612]], sIn);
shot(tm('d2') - .1, [[2.1, 850, 690], [2.3, 850, 696]], sIn);
shot(tm('d2') + 2.4, [[3.2, 710, 630], [3.5, 712, 626]], sIn);
shot(tm('w2') - .1, [[3.0, WXI - 30, 640], [3.3, WXI - 70, 634]], sIn);
shot(tm('w2') + 1.3, [[2.3, 820, 680], [2.5, 815, 676]], sIn); ev(tm('w2') + 1.4, 'shimmer', { g: .4 });
shot(tm('d3') - .1, [[1.8, 900, 700], [2.0, 880, 720]], sIn);
shot(tSleep, [[1.7, 800, 740], [2.0, 760, 770]], sIn, .6); ev(tSleep + .3, 'bell', { g: .7 });
// ===== E: the night =====
shot(tE, [[2.3, 660, 780], [2.6, 620, 786]], sIn, .4); ev(tE + .2, 'bell', { g: .6 });
shot(tWake, [[2.2, 900, 720], [2.4, 890, 712]], sIn);
shot(tm('e2') - .1, [[1.35, 1100, 620], [1.55, 1000, 640]], homeNight); ev(tm('e2'), 'sing', { d: tThud - tm('e2') - .5 }); ev(tm('e2'), 'march', { d: tThud - tm('e2') - .6 });
shot(tm('e2') + 2.3, t => [2.5, appX(t)[1] - 10, 650], homeNight);
shot(tm('j1') - .1, t => [3.2, appX(t)[0] + 60, 610], homeNight);
shot(tm('j1') + 2.0, [[2.8, 900, 690], [3.1, 890, 684]], sIn);
shot(tm('e3') - .1, t => [1.9, 720, 700 + 16 * Math.sin(t * 70) * env(t, tThud, tThud + .5, .02, .45)], homeNight); ev(tThud, 'thud');
shot(tm('e4') - .1, [[2.8, HUT.door[0] + 60, 740], [3.2, HUT.door[0] + 56, 730]], homeNight); ev(tOpen, 'slide');
shot(tm('e5') - .1, [[2.5, 650, 790], [2.8, 650, 780]], homeNight); ev(tm('e5') + .2, 'shimmer'); for (let k = 0; k < 3; k++) ev(tm('e5') + [.4, 2.5, 3.4][k], 'ting', { n: k + 1 });
shot(tm('e5') + 2.35, [[3.6, 850, 820], [3.9, 850, 814]], homeNight);
shot(tm('e5') + 3.3, [[3.6, 960, 824], [3.9, 960, 818]], homeNight);
shot(tm('e5') + 4.15, [[1.7, 660, 700], [1.9, 660, 706]], homeNight);
const awX = t => JX.map((_, k) => 760 + k * 150 + 34 * (t - tm('e6'))), sAway = march('night', awX, { snow: .6 });
shot(tm('e6') - .1, [[1.45, 1250, 640], [1.7, 1400, 650]], sAway, .6); ev(tm('e6'), 'march', { d: te('e7') - tm('e6') });
shot(tm('e6') + 2.3, t => [2.4, awX(t)[3], 650], sAway);
shot(tm('e7') - .1, t => [3.0, lerp(awX(t)[5], awX(t)[1] - 30, eio(seg(t, tm('e7'), tm('e7') + 1.7))), 620], sAway);
shot(tm('e7') + 1.8, t => [3.5, awX(t)[0] + 6, 612], sAway); ev(tm('e7') + 1.9, 'shimmer', { g: .5 });
// ===== the moral =====
shot(tM, [[2.8, PK(5) + 50, 640], [3.1, PK(5) + 40, 630]], at(sJ, t => tUntie + .9 + (t - tM) * .8), .6);
shot(tm('m1') + 2.0, [[3.4, PK(5) + 6, 606], [3.8, PK(5) + 4, 600]], at(sJ, t => tWrap + .6 + (t - tm('m1') - 2) * .5));
shot(tm('m2') - .1, [[2.0, 620, 700], [1.8, 640, 690]], homeNight, .5);
const T = { pull: tm('m3') - 2.3, moral: tm('m3') - .1, m4: tm('m4') - .1, q: tm('m5') - .1 }; ev(T.pull, 'pull'); ev(S[1] + .4, 'strip'); ev(T.moral, 'strip'); ev(T.m4, 'strip'); ev(T.q, 'strip'); ev(T.q + .2, 'end');
SHOTS.sort((a, b) => a.a - b.a); SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : DUR; if (i && s.a > 12) ev(s.a, 'cut'); });
// ---------- paper strips, subtitles ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const bare = s => s.replace(/\*/g, '');
const split = s => { if (bare(s).length <= 34) return [s]; const mid = s.length / 2; let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) && (/[,.:;!?…]/.test(s[i - 1]) || best < 0 || !/[,.:;!?…]/.test(s[best - 1]))) best = i; return [...split(s.slice(0, best)), ...split(s.slice(best + 1))]; };
const CUES = []; META.forEach((m, i) => m.marks.forEach(mk_ => { if (['m3', 'm4', 'm5'].includes(mk_.id)) return; const parts = split(mk_.cap), tot = parts.reduce((a, p) => a + bare(p).length, 0); let a = S[i] + mk_.start; parts.forEach((p, k) => { const d = (mk_.end - mk_.start) * bare(p).length / tot; CUES.push({ a, b: k === parts.length - 1 ? a + d + .35 : a + d, s: bare(p), words: capWords(p) }); a += d; }); }));
function subs(c, t) { const q = CUES.find(q => t >= q.a - .08 && t < q.b); if (!q) return; const k = Math.min(seg(t, q.a - .08, q.a + .1), 1 - seg(t, q.b - .1, q.b)); c.save(); c.globalAlpha = k; c.font = '600 88px "Crimson Text"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(q.s).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 120, 0, W / 2 + tw / 2 + 120, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.18, 'rgba(0,0,8,.62)'); g.addColorStop(.82, 'rgba(0,0,8,.62)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 120, 940, tw + 240, 128); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.shadowOffsetY = 2; capDraw(c, q.words, W / 2, 1004, { font: '600 88px "Crimson Text"', fill: '#fbeed2', hi: '#ffd23a', maxw: 1800 }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = { ...T, ids: ID }; window.CUES = CUES; window.SHOTS = SHOTS.map(s => s.a);
// ---------- render ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 22 + Math.sin(t * .11 + 1) * 12;
const camOf = (s, t) => { if (typeof s.cam === 'function') return s.cam(t); const k = seg(t, s.a, s.b), e = .5 * k + .5 * eo(k); return s.cam[0].map((v, i) => lerp(v, s.cam[1][i], e)); };
const place = (z, cx, cy) => { const tx = clamp(W / 2 - cx * z, W - W * z, 0), ty = clamp(H / 2 - cy * z, H - H * z, 0); ctx.setTransform(z, 0, 0, z, tx, ty); };
function paint(s, t, alpha, camX) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over'; s.draw(bx, t, camX); bloom(bx); const [z, cx, cy] = camOf(s, t); place(Math.max(1, z), cx, cy); ctx.globalAlpha = alpha; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; }
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].a) i++; const s = SHOTS[i], pull = eio(seg(t, T.pull, T.pull + 3.4)), camX = camDrift(t) * (1 - pull);
  if (pull > 0) {
    ctx.fillStyle = '#0a0d1c'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * .5, 100, W / 2, H * .5, 900); g.addColorStop(0, 'rgba(70,90,150,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; s.draw(bx, t, camX); bloom(bx); const [z0, cx, cy] = camOf(s, t), z = lerp(z0, .66, pull), fx = lerp(cx, W / 2, pull), fy = lerp(cy, H / 2 + 70, pull);
    const tx = z >= 1 ? clamp(W / 2 - fx * z, W - W * z, 0) : W / 2 - fx * z, ty = z >= 1 ? clamp(H / 2 - fy * z, H - H * z, 0) : H / 2 - 70 - (fy - 70) * z; ctx.setTransform(z, 0, 0, z, tx, ty);
    ctx.drawImage(buf, 0, 0); ctx.lineWidth = 64; ctx.strokeStyle = '#2a170c'; ctx.strokeRect(-32, -32, W + 64, H + 64); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,200,140,.28)'; ctx.strokeRect(-3, -3, W + 6, H + 6); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(-64, -64, W + 128, H + 128);
  } else {
    const mix_ = s.xf && i > 0 ? seg(t, s.a, s.a + s.xf) : 1; if (mix_ < 1) paint(SHOTS[i - 1], t, 1, camX); paint(s, t, mix_, camX);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pull <= 0) finish(ctx);
  // paper words: the title slip, the moral and the question
  const tk = o => seg(t, S[1] + .4 + o, S[1] + 1 + o) * (1 - seg(t, S[1] + 6.4, S[1] + 6.9));
  strip(ctx, 84, 100, 'Kasa Jizo: The Statues in Straw Hats', 46, tk(0), {}); strip(ctx, 84, 172, 'an old New Year tale from Japan', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(84, 212, 34, 34); ctx.restore(); }
  strip(ctx, W / 2, 850, 'Kindness given freely', 50, seg(t, T.moral, T.moral + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 928, 'always finds its way home.', 50, seg(t, T.m4, T.m4 + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 1012, 'Who will you be kind to this year?', 60, seg(t, T.q, T.q + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = seg(t, DUR - .55, DUR - .05); if (f > 0) { ctx.fillStyle = `rgba(246,236,214,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
