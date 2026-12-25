'use strict';
// "Ali Cogia and the Jar of Olives" (Arabian Nights; Galland's tale, told in English by Andrew Lang as The Story of Ali Cogia, Merchant of Bagdad) as a gilded miniature Short, 1080 x 1920, 30 fps.
// One painted world on a night of ultramarine: Ali Cogia's house in Baghdad (left), the road (middle), the court by the lantern gate (right).
// Built shot by shot (SHOTS): each shot is only a camera on the same world; the figures follow the clock in state(t). New here: a jar that holds coins under olives, a tipped jar, a child, a kneeling figure.
const HOR = 1200, MS = 1.4, BS = 1.05, GX = 3900, JB = 760, AX = 500, CJ = 3760, BX = 3500, THX = 3970, JUX = 4230, CAX = 3340, LABEL = 'ONE OLIVE';
let META, S = [], DUR = 0, T = {}, CUES = [], STARS = [], EV = [], SHOTS = [];
const M_ = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end;
const SKIN = '#e0b08a', SKIN_D = '#b07f5c', SAND_L = '#e9e0f4', SAND_D = '#a99cc8', CLAY_L = '#f3dcd2', CLAY_D = '#c9a297', STONE_D = '#cfc8dc', MOONS = [[190, 400], [2330, 520]];
const circ = (x, y, r) => P2(p => p.arc(x, y, r, 0, TAU));
const ell = (x, y, rx, ry, rot = 0) => P2(p => p.ellipse(x, y, rx, Math.max(.1, ry), rot, 0, TAU));
function scallopTop(x0, x1, y, r, bottom) { return P2(p => { p.moveTo(x0, bottom); p.lineTo(x0, y); for (let x = x0; x < x1; x += r * 2) p.arc(x + r, y, r, Math.PI, 0); p.lineTo(x1, bottom); p.closePath(); }); }
function cloudPath(cx, cy, w, h, seed) { const R = mulberry(seed), n = 7; return P2(p => { p.moveTo(cx - w / 2, cy); for (let i = 0; i < n; i++) { const x = cx - w / 2 + (i + .5) * w / n, r = w / n * (.62 + R() * .2), hy = Math.sin((i + .5) / n * Math.PI) * h; p.arc(x, cy - hy * .5, r, Math.PI, 0); } p.lineTo(cx + w / 2, cy); for (let i = n - 1; i >= 0; i--) { const x = cx - w / 2 + (i + .5) * w / n; p.arc(x, cy, w / n * .56, 0, Math.PI); } p.closePath(); }); }
let VR = [0, 0, 0, 0]; const vis = (x, y, m) => x > VR[0] - m && x < VR[2] + m && y > VR[1] - m && y < VR[3] + m;
function build() { const R = mulberry(12); for (let i = 0; i < 200; i++) { const x = -500 + R() * 5600, y = -260 + R() * (HOR - 60); if (MOONS.some(m => Math.hypot(x - m[0], y - m[1]) < 190)) continue; STARS.push({ x, y, r: 13 + R() * 16, rot: R() * TAU }); } }
// ---------------------------------------------------------------- sky and ground
function drawSky(g) { if (!g.__paint) g.__paint = g.createPattern(PAINTC, 'repeat'); g.fillStyle = g.__paint; g.fillRect(-900, -900, 6600, HOR + 920); }
function drawStars(g) { for (const s of STARS) { if (!vis(s.x, s.y, 40)) continue; const p = P2(q => star8(q, s.x, s.y, s.r, .42, s.rot)); leaf(g, p, [s.x - s.r, s.y - s.r, s.r * 2, s.r * 2], { lw: 1.6, rimW: 2 }); gpush(s.x, s.y, s.r * 3.2, .9); } }
function drawMoon(g, x, y) { const r = 96; if (!vis(x, y, 120)) return; const p = P2(q => { q.arc(x, y, r, .5, TAU - .9); q.arc(x + 44, y - 26, r * .78, TAU - 1.25, .82, true); q.closePath(); }); leaf(g, p, [x - r, y - r, r * 2, r * 2], { lw: 2.4 }); gpush(x - 40, y + 20, 150, 1); }
function drawClouds(g, t) { for (const [cx, cy, w, h, sd] of [[-80, 700, 320, 70, 7], [1900, 330, 380, 80, 13], [2640, 760, 300, 70, 15], [1650, 640, 300, 64, 11], [2700, 300, 260, 60, 17], [3300, 330, 340, 70, 19], [4300, 300, 300, 66, 21]]) { const x = cx + t * 5; if (!vis(x, cy, w)) continue; const p = cloudPath(x, cy, w, h, sd); paint(g, p, LILAC_L, LILAC, 12, 2.2); for (let i = 0; i < 5; i++) hiLine(g, [[x - w * .36 + i * w * .18, cy - h * .32 - Math.sin((i + .9) / 5 * Math.PI) * h * .22], [x - w * .3 + i * w * .18, cy - h * .46 - Math.sin((i + .9) / 5 * Math.PI) * h * .22]], 2.2, .9); } }
function farDunes(g) { if (VR[2] < 1450 || VR[0] > 2950) return; const a = Math.max(1500, Math.floor((VR[0] - 600) / 520) * 520 + 460), b = Math.min(2900, VR[2] + 600); paint(g, scallopTop(a, b, HOR + 40, 260, HOR + 60), LILAC, LILAC_D, 14, 2.4); paint(g, scallopTop(a - 170, b, HOR + 60, 170, HOR + 80), LILAC_L, LILAC, 12, 2.2); }
function ground(g) { const x0 = VR[0] - 300, x1 = VR[2] + 300; paint(g, P2(q => q.rect(x0, HOR, x1 - x0, 1700)), SAND_L, SAND_D, 8, 2.4);
  const rows = [[CLAY_L, CLAY_D], [SAND_L, SAND_D], [LILAC_L, LILAC], [CLAY_L, CLAY_D], [SAND_L, SAND_D], [LILAC_L, LILAC], [CLAY_L, CLAY_D], [SAND_L, SAND_D]];
  rows.forEach(([c, cd], i) => { const y = HOR + 190 + i * 150; if (y - 120 > VR[3]) return; const r = 64 + i * 8, a = Math.floor((VR[0] - 300) / (r * 2)) * r * 2 - (i % 2) * r; paint(g, scallopTop(a, x1 + r * 2, y, r, y + 320), c, cd, 10, 2); for (let x = a; x < x1; x += r * 2) hiLine(g, [[x + r * .45, y - r * .82], [x + r, y - r * .98], [x + r * 1.5, y - r * .84]], 2, .8); }); }
// ---------------------------------------------------------------- people
function arm(g, x0, y0, x1, y1, x2, y2, w, col, cold) { const p = tubePath(catmull([[x0, y0], [x1, y1], [x2, y2]], 6), new Array(13).fill(0).map((_, i) => w * (1 - i / 12 * .25))); paint(g, p, col, cold, w * .28, 2); paint(g, circ(x2, y2, 13), SKIN, SKIN_D, 3, 1.8); }
function man(g, o) { const x = o.x, y = o.y, s = o.s || 1, [RC, RD] = o.robe || [VERM, VERM_D], brow = o.brow || 0; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale((o.flip ? -1 : 1) * s, s); g.translate(-x, -y);
  if (!o.nolegs) for (const d of [-1, 1]) { const ph = (o.walk || 0) + (d > 0 ? 0 : Math.PI), wk = o.walk === undefined ? 0 : Math.sin(ph) * 30, up = o.walk === undefined ? 0 : Math.max(0, Math.cos(ph)) * 14; paint(g, P2(q => { q.moveTo(x + d * 30 - 20, y - 96); q.lineTo(x + d * 30 + 20, y - 96); q.lineTo(x + d * 34 + 16 + wk, y - 10 - up); q.lineTo(x + d * 34 - 16 + wk, y - 10 - up); q.closePath(); }), LILAC_L, LILAC, 6, 2); paint(g, ell(x + d * 36 + 6 + wk, y - 4 - up, 22, 10), SKIN, SKIN_D, 3, 1.8); }
  if (o.near) arm(g, x - 34, y - 186, x - 70 + o.near[0] * .5, y - 150 + o.near[1] * .5, x + o.near[0], y - 190 + o.near[1], 24, RC, RD);
  const body = P2(q => { q.moveTo(x - 50, y - 196); q.quadraticCurveTo(x, y - 214, x + 50, y - 196); q.lineTo(x + 68, y - 50); q.quadraticCurveTo(x, y - 34, x - 68, y - 50); q.closePath(); }); paint(g, body, RC, RD, 10, 2.4);
  hiLine(g, [[x + 40, y - 190], [x + 48, y - 96]], 2.2, .8); leafCord(g, P2(q => { q.moveTo(x - 56, y - 104); q.quadraticCurveTo(x, y - 92, x + 56, y - 104); }), 9); pearlLine(g, [[x - 30, y - 150], [x - 34, y - 112]], 14, 3);
  const hx = x + 6, hy = y - 232; paint(g, P2(q => q.rect(hx - 12, hy + 14, 24, 22)), SKIN, SKIN_D, 3, 1.8); paint(g, circ(hx, hy, 30), SKIN, SKIN_D, 5, 2.2);
  const [BC, BD] = o.beard || ['#4a2c15', '#2a1a10']; if (!o.nobeard) paint(g, P2(q => { q.moveTo(hx - 18, hy + 12); q.quadraticCurveTo(hx + 4, hy + 46, hx + 27, hy + 8); q.quadraticCurveTo(hx + 4, hy + 22, hx - 18, hy + 12); }), BC, BD, 3, 1.8);
  const mo = o.mouth || 0; if (mo > 0) { g.fillStyle = '#3a0c08'; g.beginPath(); g.ellipse(hx + 15, hy + 13, 7, 2 + 7 * mo, 0, 0, TAU); g.fill(); } if (o.smile) { g.strokeStyle = '#fbf6ea'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(hx + 14, hy + 8, 9, .25, 2.4); g.stroke(); }
  const [TC, TD] = o.turban || [WHITE, '#cfc8dc']; paint(g, P2(q => { q.moveTo(hx - 36, hy - 6); q.bezierCurveTo(hx - 44, hy - 50, hx + 44, hy - 56, hx + 38, hy - 8); q.quadraticCurveTo(hx, hy - 22, hx - 36, hy - 6); }), TC, TD, 5, 2.2); hiLine(g, [[hx - 22, hy - 30], [hx + 16, hy - 36]], 2, .9); leaf(g, circ(hx + 2, hy - 30, 6), [hx - 4, hy - 36, 12, 12], { lw: 1.2, rimW: 1 });
  const wide = o.wide || 0; if (wide > 0) { g.fillStyle = WHITE; g.beginPath(); g.arc(hx + 14, hy - 2, 3.4 + 4 * wide, 0, TAU); g.fill(); } g.fillStyle = INK; g.beginPath(); g.arc(hx + 14 + wide, hy - 2, 3.4, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(hx + 6, hy - 10 - brow * 5 - wide * 4); g.lineTo(hx + 22, hy - 9 + brow * 4 - wide * 5); g.stroke();
  if (o.far) arm(g, x + 36, y - 186, x + 60 + o.far[0] * .5, y - 150 + o.far[1] * .5, x + 40 + o.far[0], y - 190 + o.far[1], 24, RC, RD);
  g.restore(); }
function palm(g, x, y, h, lean, sway, seed) { const tx = x + lean * h + sway * 30, ty = y - h, tr = tubePath(catmull([[x, y + 6], [x + lean * h * .3, y - h * .5], [tx, ty]], 6), new Array(13).fill(0).map((_, i) => 26 - i * .9), false, true); paint(g, tr, WOOD, WOOD_D, 6, 2.2); for (let k = 1; k < 6; k++) { const u = k / 6, px = lerp(x, tx, u) + lean * h * .1 * Math.sin(u * 3), py = lerp(y, ty, u); hiLine(g, [[px - 9, py], [px + 9, py - 3]], 1.8, .55); }
  const R = mulberry(seed); for (let k = 0; k < 7; k++) { const a = -Math.PI * (.02 + k / 6 * .96) + (R() - .5) * .2 + sway * .12, L = h * (.5 + R() * .16), ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .7 + L * .34, mx = tx + Math.cos(a) * L * .55, my = ty + Math.sin(a) * L * .62 - 14; const p = P2(q => { q.moveTo(tx, ty); q.quadraticCurveTo(mx, my - 22, ex, ey); q.quadraticCurveTo(mx, my + 20, tx, ty); }); paint(g, p, k % 2 ? VERD_L : VERD, VERD_D, 5, 2); } triad(g, tx, ty + 4, 4.5, .9); }
function olive(g, x, y, r, rot = .4) { paint(g, ell(x, y, r * 1.3, r, rot), '#9cc04a', '#3f6a1c', r * .28, 1.8); hiLine(g, [[x - r * .5, y - r * .4], [x + r * .1, y - r * .58]], 1.6, .8); }
function coinsPile(g, x, y, k) { const R = mulberry(17), n = Math.round(26 * k); for (let i = 0; i < n; i++) { const h = R(), cx = x + (R() - .5) * 190 * (1 - h * .8), cy = y - 16 - h * 96, r = 17 + R() * 4, p = circ(cx, cy, r); leaf(g, p, [cx - r, cy - r, r * 2, r * 2], { lw: 1.8, rimW: 2 }); if (i % 3 === 0) gpush(cx, cy, 70, 1.1); } gpush(x, y - 60, 220, 1.3); }
function spark(g, x, y, s, t) { if (s < 2) return; const p = P2(q => star8(q, x, y, s, .34, t * .9)); leaf(g, p, [x - s, y - s, s * 2, s * 2], { lw: 1.6, rimW: 2 }); gpush(x, y, s * 4, 1.2); }
function pot(g, x, y, s, coins, t, olv = 0, top = 0) { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-x, -y);
  const body = P2(q => { q.moveTo(x - 62, y - 150); q.bezierCurveTo(x - 128, y - 112, x - 112, y - 12, x - 52, y); q.lineTo(x + 52, y); q.bezierCurveTo(x + 112, y - 12, x + 128, y - 112, x + 62, y - 150); q.closePath(); });
  if (coins > 0) { const R = mulberry(9), n = Math.round(22 * coins); for (let i = 0; i < n; i++) { const h = R(), cx = x + (R() - .5) * 150 * (1 - h * .75), cy = y - 160 - h * 78, r = 17 + R() * 5, p = circ(cx, cy, r); leaf(g, p, [cx - r, cy - r, r * 2, r * 2], { lw: 1.8, rimW: 2 }); if (i % 3 === 0) gpush(cx, cy, 70, 1.1); } gpush(x, y - 200, 240, 1.4); }
  if (olv > 0) { const R = mulberry(5), n = Math.round(34 * olv); for (let i = 0; i < n; i++) { const h = R(), cx = x + (R() - .5) * 190 * (1 - h * .7), cy = y - 150 - h * 104 * olv, r = 15 + R() * 4; olive(g, cx, cy, r, R() * 3); } }
  if (top > 0) { const R = mulberry(21), n = Math.round(16 * top); for (let i = 0; i < n; i++) { const h = R(), cx = x + (R() - .5) * 150 * (1 - h * .7), cy = y - 222 - h * 70, r = 17 + R() * 5, p = circ(cx, cy, r); leaf(g, p, [cx - r, cy - r, r * 2, r * 2], { lw: 1.8, rimW: 2 }); if (i % 3 === 0) gpush(cx, cy, 70, 1.1); } gpush(x, y - 250, 240, 1.4); }
  paint(g, body, VERDI, VERDI_D, 12, 2.6); hiLine(g, [[x - 84, y - 104], [x - 88, y - 50]], 2.4, .7); leafCord(g, P2(q => { q.moveTo(x - 110, y - 82); q.quadraticCurveTo(x, y - 66, x + 110, y - 82); }), 13); pearlLine(g, [[x - 92, y - 44], [x + 92, y - 44]], 23, 4);
  paint(g, P2(q => q.roundRect(x - 74, y - 174, 148, 28, 10)), VERM, VERM_D, 5, 2.2); g.restore(); }
function house(g, t) { if (!vis(850, 760, 1000)) return; const x0 = 200, x1 = 1500, y0 = 560;
  const dome = P2(q => { q.moveTo(630, y0 + 10); q.bezierCurveTo(580, 400, 760, 330, 850, 262); q.bezierCurveTo(940, 330, 1120, 400, 1070, y0 + 10); q.closePath(); }); leaf(g, dome, [580, 250, 540, 330], { lw: 2.6 }); gpush(850, 420, 280, 1); gpush(720, 470, 160, .8);
  paint(g, P2(q => q.rect(843, 200, 14, 66)), WOOD, WOOD_D, 3, 1.8); { const p = circ(850, 196, 18); leaf(g, p, [832, 178, 36, 36], { lw: 1.8, rimW: 2 }); gpush(850, 196, 80, 1); }
  for (let x = x0; x < x1; x += 100) paint(g, P2(q => q.rect(x + 14, y0 - 50, 72, 60)), WHITE, STONE_D, 6, 2.2);
  paint(g, P2(q => q.rect(x0, y0, x1 - x0, HOR - y0 + 6)), WHITE, STONE_D, 16, 2.8);
  paint(g, P2(q => q.rect(x0 + 8, y0 + 64, x1 - x0 - 16, 30)), VERM, VERM_D, 5, 2); leafCord(g, P2(q => { q.moveTo(x0 + 10, y0 + 122); q.lineTo(x1 - 10, y0 + 122); }), 14); pearlLine(g, [[x0 + 40, y0 + 160], [x1 - 40, y0 + 160]], 46, 5);
  const win = P2(q => { q.moveTo(340, 930); q.lineTo(340, 810); q.arc(420, 810, 80, Math.PI, 0); q.lineTo(500, 930); q.closePath(); }); leaf(g, win, [340, 730, 160, 200], { lw: 2.6 }); g.save(); g.clip(win); g.strokeStyle = INK; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(420 + i * 34 - 110, 720); g.lineTo(420 + i * 34 + 110, 940); g.moveTo(420 + i * 34 + 110, 720); g.lineTo(420 + i * 34 - 110, 940); g.stroke(); } g.restore(); gpush(420, 830, 200, 1.1);
  const door = P2(q => { q.moveTo(1170, HOR + 4); q.lineTo(1170, 900); q.arc(1290, 900, 120, Math.PI, 0); q.lineTo(1410, HOR + 4); q.closePath(); }); paint(g, door, LAPIS, LAPIS_D, 16, 2.8); leafCord(g, P2(q => { q.moveTo(1170, HOR); q.lineTo(1170, 900); q.arc(1290, 900, 120, Math.PI, 0); q.lineTo(1410, HOR); }), 16); pearls(g, 1290, 900, 84, 9, 5, .9, Math.PI, TAU); }
function cairoWall(g, t) { if (!vis(3800, 760, 1300)) return; const x0 = 2850, x1 = 4750, y0 = 520;
  paint(g, P2(q => q.rect(4440, 150, 90, 380)), WHITE, STONE_D, 8, 2.4); paint(g, P2(q => q.rect(4420, 300, 130, 26)), VERM, VERM_D, 4, 2); { const p = P2(q => { q.moveTo(4436, 152); q.bezierCurveTo(4420, 90, 4470, 60, 4485, 20); q.bezierCurveTo(4500, 60, 4550, 90, 4534, 152); q.closePath(); }); leaf(g, p, [4420, 20, 130, 134], { lw: 2.2 }); gpush(4485, 90, 120, 1); }
  for (const [cx, r] of [[GX, 230], [3250, 150]]) { const p = P2(q => { q.moveTo(cx - r, y0 + 10); q.bezierCurveTo(cx - r * 1.15, y0 - r * .7, cx - r * .4, y0 - r * 1.0, cx, y0 - r * 1.35); q.bezierCurveTo(cx + r * .4, y0 - r * 1.0, cx + r * 1.15, y0 - r * .7, cx + r, y0 + 10); q.closePath(); }); leaf(g, p, [cx - r * 1.2, y0 - r * 1.4, r * 2.4, r * 1.5], { lw: 2.6 }); gpush(cx, y0 - r * .6, r, 1); }
  for (let x = x0; x < x1; x += 100) paint(g, P2(q => q.rect(x + 14, y0 - 50, 72, 60)), CLAY_L, CLAY_D, 6, 2.2);
  paint(g, P2(q => q.rect(x0, y0, x1 - x0, HOR - y0 + 6)), CLAY_L, CLAY_D, 16, 2.8);
  for (const yy of [y0 + 50, y0 + 128]) paint(g, P2(q => q.rect(x0 + 8, yy, x1 - x0 - 16, 26)), VERM, VERM_D, 5, 2); leafCord(g, P2(q => { q.moveTo(x0 + 10, y0 + 102); q.lineTo(x1 - 10, y0 + 102); }), 14);
  const gate = P2(q => { q.moveTo(GX - 200, HOR + 4); q.lineTo(GX - 200, 900); q.arc(GX, 900, 200, Math.PI, 0); q.lineTo(GX + 200, HOR + 4); q.closePath(); }); paint(g, gate, '#1c2262', '#10143e', 18, 2.8); leafCord(g, P2(q => { q.moveTo(GX - 200, HOR); q.lineTo(GX - 200, 900); q.arc(GX, 900, 200, Math.PI, 0); q.lineTo(GX + 200, HOR); }), 20); pearls(g, GX, 900, 156, 13, 6, .9, Math.PI, TAU);
  for (const lx of [GX - 230, GX + 230]) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(lx, 700); g.lineTo(lx, 770); g.stroke(); const p = P2(q => { q.moveTo(lx - 30, 770); q.lineTo(lx + 30, 770); q.lineTo(lx + 22, 850); q.quadraticCurveTo(lx, 872, lx - 22, 850); q.closePath(); }); leaf(g, p, [lx - 30, 770, 60, 100], { lw: 2 }); gpush(lx, 810, 130, 1.2); }
  }
function dust(g, x, y, u, seed, dir) { if (u <= 0 || u >= 1) return; const R = mulberry(seed); for (let i = 0; i < 5; i++) { const r = (16 + R() * 22) * (1 - u * .5), px = x + dir * (20 + R() * 90) * u, py = y - (10 + R() * 60) * u; paint(g, circ(px, py, r), SAND_L, SAND_D, 4, 1.8); } }
// ---------------------------------------------------------------- the world in order, back to front
const ALI = {}, THIEF = { robe: [VERD_L, VERD], turban: [VERM, VERM_D], beard: ['#2a2018', '#120c08'] }, JUDGE = { robe: [LAPIS_L, LAPIS], beard: ['#eeeaf6', '#a9a2c2'] }, BOY = { robe: [AZUR_L, AZUR], turban: ['#f2c14e', '#b8862a'], nobeard: true };
function fall(g, x, y0, y1, t, n, kind) { for (let i = 0; i < n; i++) { const ph = (t * 1.9 + i / n) % 1, xx = x + Math.sin(i * 2.3) * 16, yy = lerp(y0, y1, ph * ph); if (kind === 'coin') { const p = circ(xx, yy, 17); leaf(g, p, [xx - 17, yy - 17, 34, 34], { lw: 1.8, rimW: 2 }); gpush(xx, yy, 70, 1.1); } else olive(g, xx, yy, 17, t * 3 + i); } }
function drawWorld(g, st, t) { GP = []; drawSky(g); drawStars(g); for (const m of MOONS) drawMoon(g, m[0], m[1]); drawClouds(g, t); farDunes(g);
  if (vis(1660, 900, 500)) palm(g, 1660, HOR + 10, 430, -.1, Math.sin(t * 1.4) * .5, 3); if (vis(2620, 900, 500)) palm(g, 2620, HOR + 10, 380, .14, -Math.sin(t * 1.4) * .5, 5);
  house(g, t); if (vis(60, 900, 500)) palm(g, 80, HOR + 10, 470, .08, Math.sin(t * 1.3) * .5, 8); cairoWall(g, t); ground(g);
  const ph = st.ph, hx = 700, hy = HOR - 1.4 * 232;
  // Baghdad: the gold goes into the jar, the olives go over it, the friend takes the key
  if (ph === 1) { pot(g, JB, HOR + 6, 1.3, st.coins, t, st.olv); if (st.dropC) fall(g, hx, hy - 40, HOR - 215, t, 4, 'coin'); if (st.dropO) fall(g, hx, hy - 40, HOR - 215, t, 5, 'olive');
    man(g, { ...ALI, x: AX, y: HOR, s: MS, near: [-30, 92], far: [lerp(24, 103, st.reach), lerp(70, -90, st.reach)], smile: st.fr > .5 });
    if (st.fr > 0) { const mv = st.fr < 1; man(g, { ...THIEF, x: lerp(1300, 1000, st.fr), y: HOR - (mv ? Math.abs(Math.sin(t * 7)) * 8 : 0), s: MS, flip: true, walk: mv ? t * 7 : undefined, near: [lerp(-30, 40, st.fr), lerp(92, -30, st.fr)], far: [24, 70], smile: true, brow: -.4 }); } }
  // the road home
  if (ph === 2 && vis(st.wx, 1000, 500)) { const b = Math.abs(Math.sin(st.wph)) * 10; man(g, { ...ALI, x: st.wx, y: HOR - b, s: MS, flip: true, rot: -.05, walk: st.wph, near: [-30 - Math.sin(st.wph) * 30, 92], far: [24 + Math.sin(st.wph) * 14, 70], smile: true, brow: -.3 }); dust(g, st.wx + 60, HOR, (st.wph / Math.PI) % 1, 5, 1); }
  // the gold is gone: the jar on its side, olives on the ground and nothing else
  if (ph === 2.5) { const k = st.spill; g.save(); g.translate(JB, HOR - 150); g.rotate(1.35 * eo(k) + Math.sin(k * 9) * .04 * (1 - k)); pot(g, 0, 130, 1.3, 0, t, 0); g.restore();
    const R = mulberry(8); for (let i = 0; i < 13; i++) { const x = JB + 150 + R() * 210 * eo(k), y = HOR + 4 - R() * 22; olive(g, x, y - (i % 4 === 0 ? 24 : 0), 19, R() * 3 + k * 6); }
    man(g, { ...ALI, x: AX, y: HOR, s: MS, rot: Math.sin(t * 19) * .02, near: [-74, -128], far: [84, -134], brow: 1, wide: 1, mouth: .7 }); }
  // the night he refilled it
  if (ph === 5) { coinsPile(g, 370, HOR + 14, 1); pot(g, JB, HOR + 6, 1.3, 0, t, st.refill); fall(g, hx, hy - 40, HOR - 215, t, 5, 'olive');
    man(g, { ...THIEF, x: AX, y: HOR, s: MS, rot: .05, near: [-30, 92], far: [103, -90 + Math.sin(t * 9) * 8], brow: 1, smile: true }); }
  // the court by the lantern gate
  if (ph === 0 || ph >= 3 && ph !== 5) {
    if (ph !== 6 && vis(JUX, 900, 500)) man(g, { ...JUDGE, x: JUX, y: HOR, s: 1.5, flip: true, near: st.wave > 0 ? [92 + Math.sin(t * 9) * 16, -66] : [-30, 92], far: [44, 62], brow: ph === 5.5 ? 1 : -.4, wide: ph === 5.5 ? .8 : 0, smile: st.wave > 0 });
    if (ph !== 6) { const kn = ph === 5.5, f = st.fear, tk = st.tmouth; man(g, { ...THIEF, x: kn ? THX + 75 : THX, y: kn ? HOR + 44 : HOR, s: MS, flip: true, nolegs: kn, rot: kn ? -.14 : Math.sin(t * 21) * .02 * f, near: kn ? [64, -14] : [lerp(-60, -80, f) + 30 * st.shrug, lerp(60, -70, f) - 70 * st.shrug], far: kn ? [74, -34] : [lerp(40, 70, f) + 40 * st.shrug, lerp(70, -80, f) - 80 * st.shrug], brow: kn || f > .3 ? 1 : -.5, wide: kn ? .7 : f, mouth: kn ? .5 : Math.max(tk, f * .5) }); }
    if (ph >= 3 && vis(CAX, 900, 500)) { const j = st.joy; man(g, { ...ALI, x: CAX, y: HOR - Math.abs(Math.sin(t * 7)) * 18 * j, s: MS, rot: ph === 3 ? .05 : 0, near: [lerp(-30, -74, j), lerp(92, -128, j)], far: ph === 3 ? [96, -44] : [lerp(24, 84, j), lerp(70, -134, j)], brow: j > .3 ? -.4 : 1, smile: j > .5, mouth: j * .5 }); }
    pot(g, CJ, HOR + 6, 1.2, 0, t, 1, st.gold);
    if (st.gold > 0) { const u = st.burst; if (u > 0 && u < 1) { const R = mulberry(31); for (let i = 0; i < 12; i++) { const vx = (R() - .5) * 460, hh = 150 + R() * 240, x = CJ + vx * u, y = HOR - 280 - hh * 4 * u * (1 - u) + 240 * u * u, r = 19, p = circ(x, y, r); leaf(g, p, [x - r, y - r, r * 2, r * 2], { lw: 1.8, rimW: 2 }); gpush(x, y, 80, 1.2); } } }
    if (ph !== 3) { const up = st.up, ln = st.lean, j = st.joy, bx = st.bx, by = HOR - Math.abs(Math.sin(t * 7.5 + 1)) * 16 * j - (st.bwalk ? Math.abs(Math.sin(t * 8)) * 8 : 0);
      const far = [lerp(lerp(24, 120, ln), 52, up), lerp(lerp(70, -10, ln), -112, up)];
      man(g, { ...BOY, x: bx, y: by, s: BS, rot: .1 * ln * (1 - up), walk: st.bwalk ? t * 8 : undefined, near: [lerp(-30, -70, j), lerp(92, -120, j)], far, mouth: st.bmouth, smile: st.bmouth < .1 && (up > .5 || j > .3), brow: -.5, wide: .3 * up });
      if (up > .5) { const ox = bx + BS * (40 + far[0]) + 4, oy = by + BS * (-190 + far[1]) - 20; olive(g, ox, oy, 25, .5); spark(g, ox + 44, oy - 40, (22 + 8 * Math.sin(t * 6)) * up, t); spark(g, ox - 40, oy - 34, (12 + 6 * Math.sin(t * 5 + 2)) * up, -t); } } } }
// ---------------------------------------------------------------- vellum: speech scroll, moral plaque, border
function vellum(g, x, y, w, h, k) { if (k <= 0) return; g.save(); g.beginPath(); g.rect(x + w / 2 - w / 2 * eo(k) - 20, y - 20, w * eo(k) + 40, h + 50); g.clip(); g.shadowColor = 'rgba(20,10,0,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.fillStyle = VELL; g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y + 6); g.lineTo(x + w, y + h - 6); g.quadraticCurveTo(x + w / 2, y + h + 6, x, y + h - 6); g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = 'rgba(120,70,30,.5)'; g.lineWidth = 1.4; g.strokeRect(x + 12, y + 14, w - 24, h - 28);
  for (const ex of [x, x + w]) { g.fillStyle = '#d9c9a2'; g.beginPath(); g.ellipse(ex, y + h / 2, 12, h / 2 - 2, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); } g.restore(); }
function drawBorder(g, k) { if (k <= 0) return; const B = 46, u = eio(k), y0 = Math.max(0, H - (H + 20) * u), fr = P2(q => { for (const [x, y, w, h] of [[0, 0, W, B], [0, H - B, W, B], [0, B, B, H - 2 * B], [W - B, B, B, H - 2 * B]]) { const ya = Math.max(y, y0); if (ya < y + h) q.rect(x, ya, w, y + h - ya); } }); g.save(); g.beginPath(); g.rect(-10, y0, W + 20, H - y0 + 10); g.clip(); leaf(g, fr, [0, 0, W, H], { lw: 3, line: false });
  for (const [x, y] of [[B / 2, B / 2], [W - B / 2, B / 2], [B / 2, H - B / 2], [W - B / 2, H - B / 2]]) { paint(g, circ(x, y, 14), VERM, VERM_D, 4, 2); pearls(g, x, y, 21, 10, 2.6); }
  g.strokeStyle = VERM; g.lineWidth = 6; g.strokeRect(B + 3, B + 3, W - 2 * B - 6, H - 2 * B - 6); g.strokeStyle = INK; g.lineWidth = 2.4; g.strokeRect(B + 7, B + 7, W - 2 * B - 14, H - 2 * B - 14); g.restore(); }
function drawScroll(g, t) { let open = 0; for (const c of CUES) open = Math.max(open, seg(t, c.a - .18, c.a - .02) * (1 - seg(t, c.b, c.b + .2))); for (let n = 1; n < CUES.length; n++) if (t >= CUES[n - 1].b && t < CUES[n].a && CUES[n].a - CUES[n - 1].b < .7) open = 1; if (open <= 0) return; vellum(g, 36, 1366, 1008, 172, open); const q = capAt(CUES, t, .02); if (!q) return;
  const C = q.who === 'C'; capDraw(g, q.words, 540, 1454, { font: C ? 'italic 96px FellI' : '92px Fell', fill: C ? VERM_D : GALL, hi: C ? LAPIS : VERM, maxw: 930, pop: .94 + .06 * eo(seg(t, q.a - .02, q.a + .1)) }); }
function plaque(g, lines, k) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 1.5); lines.forEach((l, i) => capDraw(g, capWords(l), 540, 1216 + i * 100, { font: '80px Fell', fill: GALL, hi: VERM, maxw: 880 })); g.restore(); }
// ---------------------------------------------------------------- the clock
function state(t) { const ph = t < S[1] ? 0 : t < S[2] ? 1 : t < T.gone ? 2 : t < S[3] ? 2.5 : t < S[4] ? 3 : t < S[5] ? 4 : t < T.conf ? 5 : t < S[6] ? 5.5 : 6;
  const talk = (a, b) => seg(t, a, a + .1) * (1 - seg(t, b, b + .12)) * (.35 + .65 * Math.abs(Math.sin(t * 10.5)));
  const walkIn = seg(t, S[4], S[4] + .9), up = ph === 0 ? 1 : ph === 4 ? ss(seg(t, T.b1 - .3, T.b1 - .05)) : ph === 6 ? 1 : 0;
  return { ph, coins: eo(seg(t, T.coins - .5, T.coins + .5)), dropC: t > T.coins - .7 && t < T.olv - .15, olv: ss(seg(t, T.olv, T.olv + .8)), dropO: t >= T.olv - .1 && t < T.olv + .9, reach: ss(seg(t, S[1] + .1, S[1] + .5)) * (1 - ss(seg(t, T.friend - .2, T.friend + .2))), fr: eo(seg(t, T.friend - .25, T.friend + .65)),
    wx: lerp(2600, 2250, seg(t, S[2], T.gone)), wph: t * 6.4, spill: seg(t, T.gone, T.gone + .5),
    shrug: ph === 3 ? ss(seg(t, T.th - .1, T.th + .15)) * (1 - seg(t, T.the + .1, T.the + .4)) : 0, tmouth: ph === 3 ? talk(T.th, T.the) : 0, wave: ph === 3 && t > T.judge - .1 ? 1 : 0,
    bx: ph === 4 ? lerp(BX - 130, BX, eo(walkIn)) : BX, bwalk: ph === 4 && walkIn < 1, lean: ph === 4 ? ss(seg(t, S[4] + .8, S[4] + 1.3)) : 0, up, bmouth: ph === 4 ? talk(T.b1, T.b1e) : 0,
    fear: ph === 0 ? .8 : ph === 4 ? ss(seg(t, T.fresh - .1, T.fresh + .2)) : 0, refill: lerp(.25, 1, seg(t, S[5], T.conf)),
    gold: ph >= 5.5 ? eo(seg(t, T.gold - .12, T.gold + .25)) : 0, burst: seg(t, T.gold + .05, T.gold + 1.3), joy: ph === 6 ? 1 : ph === 5.5 ? ss(seg(t, T.gold + .05, T.gold + .4)) : 0,
    shk: Math.max(Math.sin(seg(t, T.gone, T.gone + .5) * Math.PI) * .9, Math.sin(seg(t, T.fresh, T.fresh + .45) * Math.PI) * .8, Math.sin(seg(t, T.gold, T.gold + .5) * Math.PI) * .7), border: seg(t, S[6] + .2, S[6] + 2.2) }; }
function lightsAt(t, st) { const L = MOONS.map(m => ({ type: 'r', x: m[0], y: m[1], r: 620, a: .5 })), ph = st.ph;
  L.push({ type: 'r', x: 420, y: 830, r: 460, a: .85 + .2 * Math.sin(t * 7) }, { type: 'r', x: 850, y: 420, r: 520, a: .55 });
  if (ph === 1) L.push({ type: 'r', x: JB, y: HOR - 300, r: 520, a: 1.4 * st.coins * (1 - .6 * st.olv) * (.9 + .15 * Math.sin(t * 8)) });
  if (ph === 5) L.push({ type: 'r', x: 370, y: HOR - 80, r: 420, a: 1.3 * (.85 + .2 * Math.sin(t * 7)) });
  for (const lx of [GX - 230, GX + 230]) L.push({ type: 'r', x: lx, y: 810, r: 460, a: .9 + .2 * Math.sin(t * 8 + lx) }); L.push({ type: 'r', x: GX, y: 420, r: 520, a: .5 });
  if (st.up > .5) L.push({ type: 'r', x: BX + 100, y: HOR - 330, r: 380, a: 1.3 * (.85 + .2 * Math.sin(t * 6)) });
  if (st.gold > 0) L.push({ type: 'r', x: CJ, y: HOR - 300, r: 640, a: 1.5 * st.gold * (.9 + .15 * Math.sin(t * 8)) });
  for (const [t0, R, dur, a, x, y] of [[T.gone, 800, .8, 1.2, JB + 100, 1000], [T.fresh, 900, .9, 1.4, BX + 100, 880], [T.gold, 1500, 1.4, 1.7, CJ, HOR - 260]]) { const u = seg(t, t0, t0 + dur); if (u > 0 && u < 1) L.push({ type: 'o', x, y, rad: u * R, w: 90 + u * 60, a: a * (1 - u) }); }
  for (const [a, b] of [[.1, 2.2], [T.coins, T.coins + 1.8], [T.gold + .5, T.gold + 2.4], [S[6] + 1.6, S[6] + 5.0]]) { const sw = seg(t, a, b); if (sw > 0 && sw < 1) L.push({ type: 'b', x: lerp(-200, 1700, sw), y: lerp(-200, 2700, sw), nx: .45, ny: .89, w: 300, a: 1.0 * Math.sin(Math.PI * sw) }); }
  return L; }
function render(t) { t = clamp(t, 0, DUR - 1e-4); const st = state(t); let sh = SHOTS[0]; for (const s_ of SHOTS) if (t >= s_.a) sh = s_; const u = (t - sh.a) / (sh.b - sh.a), cv_ = sh.cam(u, t), jz = sh.still ? 0 : st.shk, c = { x: cv_[0] + jz * Math.sin(t * 43) * 5, y: cv_[1] + jz * Math.sin(t * 37) * 6, z: cv_[2], r: 0 };
  resetCtx(FRg); MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H); MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' };
  const Mx = camMatrix(c); setZoom(c.z); VR = viewRect(c); FRg.setTransform(Mx); drawWorld(FRg, st, t);
  FRg.setTransform(1, 0, 0, 1, 0, 0); if (st.border > 0) { setZoom(1); MK.col = '#f00'; drawBorder(FRg, st.border); } FRg.save(); FRg.globalCompositeOperation = 'multiply'; FRg.globalAlpha = .12; FRg.fillStyle = FRg.createPattern(GRAINC, 'repeat'); FRg.fillRect(0, 0, W, H); FRg.restore(); MK = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(FR, 0, 0);
  const lights = lightsAt(t, st); glintPass(Mx, lights, .46 + .2 * seg(t, S[6] + .6, S[6] + 2.6)); glowPass(.6); flashes(Mx, lights);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; const v = ctx.createRadialGradient(W * .5, H * .45, H * .4, W / 2, H / 2, H * .85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,12,40,.22)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  setZoom(1); const cut = t - sh.a; if (cut < .1 && sh.a > 0) { ctx.fillStyle = `rgba(255,246,220,${.4 * (1 - cut / .1)})`; ctx.fillRect(0, 0, W, H); }
  const pk = seg(t, T.moral - .3, T.moral); vellum(ctx, 60, 1126, 960, 300, pk);
  plaque(ctx, ['Every *lie* leaves', 'a *trace.*'], seg(t, T.moral - .05, T.moral + .2) * (1 - seg(t, T.question - .25, T.question - .1)));
  plaque(ctx, ['What gave', 'him *away?*'], seg(t, T.question - .08, T.question + .15));
  if (pk > 0) { ctx.save(); ctx.globalAlpha = seg(t, T.moral + .2, T.moral + .8); ctx.font = 'italic 34px FellI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = GALL; ctx.fillText('Ali Cogia, Merchant of Baghdad · the Arabian Nights', 540, 1386); ctx.restore(); }
  drawScroll(ctx, t); topLabel(ctx, LABEL, 540, 190, { font: '52px Fell', bg: VELL, fg: GALL, edge: INK, edgeW: 3, r: 8, h: 80, k: 1 });
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(239,226,196,${ss(out) * .92})`; ctx.fillRect(0, 0, W, H); } }
(async () => {
  META = await (await fetch('meta.json')).json(); { let f = 0; for (const m of META) { S.push(f / 30); f += m.frames; } S.push(f / 30); } DUR = S[7];
  const D = (i, j) => ME(i, j) - M_(i, j);
  T = { hThief: M_(0, 0) + D(0, 0) * .5, hOlive: M_(0, 0) + D(0, 0) * .73, coins: M_(1, 0) + D(1, 0) * .2, olv: M_(1, 0) + D(1, 0) * .5, friend: M_(1, 0) + D(1, 0) * .72, home: M_(2, 0) + D(2, 0) * .55, gone: M_(2, 1), goneFace: M_(2, 1) + .95,
    th: M_(3, 0), the: ME(3, 0), judge: ME(3, 0) + .15, b1: M_(4, 1), b1e: ME(4, 1), jarclose: M_(4, 1) + D(4, 1) * .42, fresh: M_(4, 1) + D(4, 1) * .76, refclose: M_(5, 0) + D(5, 0) * .55, conf: M_(5, 1) - .12, gold: M_(5, 1) + D(5, 1) * .7, moral: M_(6, 0), question: M_(6, 1) };
  await Promise.all(['40px Fell', 'italic 40px FellI'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); OCC = cnv(W, H); OCCg = OCC.getContext('2d', { willReadFrequently: true }); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
  build(); CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 16)));
  const L = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), wx = t => lerp(2600, 2250, seg(t, S[2], T.gone));
  const list = [
    [0, u => L([BX + 70, 985, 2.4], [BX + 76, 980, 2.6], u)],                              // the hook: a child holds up one olive
    [T.hThief, u => L([THX - 25, 880, 2.5], [THX - 25, 876, 2.7], u), 1],                    // ...a thief
    [T.hOlive, u => L([BX + 96, 915, 3.3], [BX + 98, 910, 3.7], u), 1],                  // ...one olive
    [S[1], u => L([640, 950, 1.7], [650, 945, 1.8], u)],                                   // Ali Cogia and his jar
    [T.coins, u => L([JB - 20, 1000, 2.3], [JB - 10, 995, 2.5], u)],                        // a thousand gold coins
    [T.olv, u => L([JB, 1000, 2.15], [JB, 995, 2.3], u)],                                   // olives over the gold
    [T.friend, u => L([755, 955, 1.5], [760, 950, 1.56], u)],                              // the friend
    [S[2], (u, t) => [wx(t) - 30, 975, 2.0]],                                              // seven years later
    [T.home, (u, t) => [wx(t) - 60, 955, 1.62]],                                           // he came home
    [T.gone, u => L([700, 1000, 1.55], [705, 995, 1.62], u)],                              // the gold was gone
    [T.goneFace, u => L([AX + 25, 875, 2.7], [AX + 25, 872, 2.95], u), 1],                 // his face
    [S[3], u => L([THX - 30, 885, 2.3], [THX - 30, 880, 2.45], u), 1],                       // "I never touched your jar!"
    [T.judge, u => L([4105, 905, 1.85], [4110, 900, 1.95], u), 1],                         // the judge waves it away
    [S[4], u => L([3600, 1000, 2.15], [3605, 995, 2.25], u), 1],                            // a boy looks in the jar
    [T.b1 - .12, u => L([BX + 70, 985, 2.4], [BX + 76, 980, 2.6], u), 1],                  // "Seven years old?"
    [T.jarclose, u => L([CJ, 1010, 2.4], [CJ, 1005, 2.65], u), 1],                           // these olives
    [T.fresh, u => L([THX - 25, 880, 2.7], [THX - 25, 876, 3.0], eo(u))],                    // FRESH: the thief's face
    [S[5], u => L([570, 960, 1.7], [580, 955, 1.78], u)],                                   // the night he refilled it
    [T.refclose, u => L([JB - 30, 1000, 2.3], [JB - 20, 995, 2.5], u)],                     // new olives
    [T.conf, u => L([3900, 1000, 1.85], [3895, 995, 1.95], u), 1],                         // the thief confessed
    [T.gold - .05, u => L([CJ, 1010, 2.2], [CJ, 1000, 2.45], eo(u))],                        // the gold comes back
    [S[6], u => L([3525, 1090, 1.6], [3530, 1105, 1.46], eo(u)), 1],                       // moral and question
  ];
  SHOTS = list.map(([a, cam, still], i) => ({ a, b: i + 1 < list.length ? list[i + 1][0] : DUR, cam, still }));
  EV = [{ t: T.hOlive, type: 'spark' }, { t: T.coins - .4, type: 'coins' }, { t: T.olv, type: 'olives' }, { t: T.friend, type: 'friend' }, { t: T.gone, type: 'gone' }, { t: T.judge, type: 'judge' }, { t: T.b1 - .2, type: 'spark' }, { t: T.fresh, type: 'fresh' }, { t: S[5], type: 'refill' }, { t: T.conf, type: 'conf' }, { t: T.gold, type: 'gold' }, { t: T.moral - .3, type: 'scroll' }];
  window.DUR = DUR; window.EV = EV; window.S = S; window.T = T; window.SHOTS = SHOTS.map(s => s.a); window.render = render; render(0); window.READY = true;
})();