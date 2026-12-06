'use strict';
// Sunlit Miniature figures: flat bright pigment, ink outline, big readable faces. Drawn with the Gilded engine's paint() and leaf().
const circ = (x, y, r) => P2(p => p.arc(x, y, r, 0, TAU));
const ell = (x, y, rx, ry, rot = 0) => P2(p => p.ellipse(x, y, rx, ry, rot, 0, TAU));
const rect = (x, y, w, h) => P2(p => p.rect(x, y, w, h));
const SK = { sudama: ['#d39a68', '#a06a3e'], krishna: ['#4f93e0', '#2c63ad'] };
function limb(g, sx, sy, hand, col, cold, w = 30) { const hx = sx + hand[0], hy = sy + hand[1], mx = (sx + hx) / 2 + (hand[2] ?? 0), my = (sy + hy) / 2 + (hand[3] ?? 24);
  const pts = catmull([[sx, sy], [mx, my], [hx, hy]], 6); paint(g, tubePath(pts, pts.map((_, i) => w * (1 - i / pts.length * .28))), col, cold, w * .26, 2.4); paint(g, circ(hx, hy, w * .62), col, cold, 4, 2.2); return [hx, hy]; }
function face(g, f = {}, dark = INK) { const sm = f.smile ?? .5, br = f.brow ?? 0, lx = f.look ?? 0, ly = f.lookY ?? 0;
  for (const d of [-1, 1]) { const ex = d * 25 + 3, ey = -528;
    if (f.closed) { g.strokeStyle = dark; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey + 3, 12, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
    else { paint(g, ell(ex, ey, 14.5, 10.5 + (f.wide ?? 0) * 4), '#fffaf0', '#e6dcc8', 2, 2); g.fillStyle = dark; g.beginPath(); g.arc(ex + lx * 5, ey + ly * 4, 6.2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lx * 5 + 2, ey + ly * 4 - 2, 1.9, 0, TAU); g.fill(); }
    g.strokeStyle = dark; g.lineWidth = 4.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - d * 15, ey - 19 - br * d * -5 - (f.raise ?? 0) * 7); g.quadraticCurveTo(ex, ey - 25 - (f.raise ?? 0) * 8, ex + d * 15, ey - 19 + br * d * -5 - (f.raise ?? 0) * 7); g.stroke(); }
  g.strokeStyle = dark; g.lineWidth = 3.4; g.beginPath(); g.moveTo(5, -516); g.quadraticCurveTo(13, -500, 3, -498); g.stroke();
  const mo = f.mouth ?? 0; if (mo > .05) paint(g, P2(q => { q.moveTo(-17, -482); q.quadraticCurveTo(3, -486 + sm * 4, 23, -482); q.quadraticCurveTo(3, -480 + mo * 30 + sm * 8, -17, -482); q.closePath(); }), '#7a1d18', '#4a0e0b', 3, 2.2);
  else { g.lineWidth = 4.4; g.beginPath(); g.moveTo(-17, -482 - sm * 3); g.quadraticCurveTo(3, -482 + sm * 15, 23, -482 - sm * 3); g.stroke(); }
  if (f.blush !== 0) { g.fillStyle = 'rgba(230,90,80,.22)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 40 + 3, -500, 11, 7, 0, 0, TAU); g.fill(); } }
  if (f.tear) { g.fillStyle = 'rgba(200,235,255,.95)'; g.beginPath(); g.ellipse(-30, -508 + f.tear * 14, 4.5, 7, 0, 0, TAU); g.fill(); } }
// o: kind 'sudama'|'krishna', x, y (feet), s, flip, lean, arms {L:[dx,dy,bx,by], R:[...]}, face {...}, child, hold ('bundle' in R hand), crown (krishna, default true)
function person(g, o) { const s = o.s || 1, isK = o.kind === 'krishna', [skin, skinD] = SK[o.kind], A = o.arms || {}, L = A.L || [-26, 196], R = A.R || [26, 196], shX = 76, shY = -428;
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * s, s); if (o.lean) g.rotate(o.lean);
  if (isK) { paint(g, P2(q => { q.moveTo(-62, -560); q.bezierCurveTo(-96, -520, -92, -450, -70, -416); q.lineTo(-30, -430); q.lineTo(-40, -540); q.closePath(); }), '#1d1a2e', '#0c0a18', 5, 2.2); }   // hair falling behind
  else { paint(g, P2(q => { q.moveTo(-shX - 10, shY + 6); q.quadraticCurveTo(-120, -330, -96, -210); q.lineTo(-58, -214); q.quadraticCurveTo(-70, -330, -40, shY - 6); q.closePath(); }), '#d98a3a', '#a85f1c', 8, 2.4); }   // Sudama's worn shawl, behind
  const handL = limb(g, -shX, shY, L, skin, skinD, 30); if (o.hold === 'back') bundle(g, handL[0] - 8, handL[1] - 6, .4);
  const dh = isK ? ['#f7cb3a', '#c98f17'] : ['#f7f2e6', '#cdc3aa'];
  for (const d of [-1, 1]) paint(g, ell(d * 46 + 8, -6, 30, 13), skin, skinD, 4, 2.2);
  paint(g, P2(q => { q.moveTo(-84, -252); q.quadraticCurveTo(0, -272, 84, -252); q.lineTo(102, -26); q.quadraticCurveTo(0, -8, -102, -26); q.closePath(); }), dh[0], dh[1], 13, 2.6);
  g.strokeStyle = 'rgba(60,40,20,.45)'; g.lineWidth = 2.6; for (const fx of [-44, -6, 34]) { g.beginPath(); g.moveTo(fx * .6, -236); g.quadraticCurveTo(fx, -130, fx * 1.25, -30); g.stroke(); }
  paint(g, P2(q => { q.moveTo(-shX - 8, shY + 10); q.quadraticCurveTo(0, shY - 24, shX + 8, shY + 10); q.lineTo(74, -246); q.quadraticCurveTo(0, -232, -74, -246); q.closePath(); }), skin, skinD, 13, 2.6);
  if (isK) { paint(g, P2(q => { q.moveTo(-86, -268); q.quadraticCurveTo(0, -288, 86, -268); q.lineTo(88, -232); q.quadraticCurveTo(0, -214, -88, -232); q.closePath(); }), VERM, VERM_D, 6, 2.2); pearlLine(g, [[-78, -250], [0, -264], [78, -250]], 17, 3.4);
    const gar = catmull([[-58, -420], [-46, -330], [0, -292], [46, -330], [58, -420]], 8); for (let i = 0; i < gar.length; i += 3) paint(g, circ(gar[i][0], gar[i][1], 10), i % 2 ? '#fff4e0' : '#ff8fa6', i % 2 ? '#d8c8a8' : '#d05a78', 2.5, 1.6);
    for (const d of [-1, 1]) { const b = rect(d * (shX + 4) - 17, shY + 44, 34, 15); leaf(g, b, [d * (shX + 4) - 17, shY + 44, 34, 15], { lw: 1.8, rimW: 2 }); } }
  else { g.strokeStyle = '#fbf6ea'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(-58, shY + 4); g.quadraticCurveTo(10, -330, 62, -252); g.stroke(); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 1.4; g.stroke();
    g.strokeStyle = 'rgba(90,50,25,.35)'; g.lineWidth = 2.4; for (const ry of [-372, -344, -318]) { g.beginPath(); g.moveTo(-26, ry); g.quadraticCurveTo(0, ry + 7, 26, ry); g.stroke(); } }   // sacred thread, thin ribs
  const hand = limb(g, shX, shY, R, skin, skinD, 30);
  if (o.hold === 'bundle') bundle(g, hand[0] + 6, hand[1] - 20, .36);
  paint(g, rect(-21, -474, 42, 50), skin, skinD, 5, 2.2);
  g.save(); g.translate(0, -470); g.scale(1.26, 1.26); g.translate(0, 470);   // a big head reads on a phone
  for (const d of [-1, 1]) paint(g, ell(d * 63 + 3, -520, 12, 18), skin, skinD, 3, 2);
  paint(g, ell(3, -522, 63, 69), skin, skinD, 11, 2.8); hiLine(g, [[36, -574], [52, -548]], 2.6, .5);
  if (isK) { paint(g, P2(q => { q.moveTo(-62, -520); q.bezierCurveTo(-74, -610, 78, -616, 68, -520); q.bezierCurveTo(58, -556, 30, -566, 3, -562); q.bezierCurveTo(-24, -566, -52, -556, -62, -520); q.closePath(); }), '#1d1a2e', '#0c0a18', 6, 2.4);
    if (o.crown !== false) { const cr = P2(q => { q.moveTo(-58, -566); q.lineTo(-64, -628); q.lineTo(-34, -602); q.lineTo(-16, -664); q.lineTo(3, -612); q.lineTo(22, -664); q.lineTo(40, -602); q.lineTo(70, -628); q.lineTo(64, -566); q.quadraticCurveTo(3, -586, -58, -566); q.closePath(); }); leaf(g, cr, [-66, -666, 138, 104], { lw: 2.6 }); paint(g, circ(3, -590, 8), VERM, VERM_D, 2.5, 1.8); pearlLine(g, [[-50, -574], [3, -584], [56, -574]], 13, 2.8); }
    else { paint(g, P2(q => { q.moveTo(-60, -572); q.quadraticCurveTo(3, -590, 66, -572); q.lineTo(66, -558); q.quadraticCurveTo(3, -576, -60, -558); q.closePath(); }), '#f7cb3a', '#c98f17', 3, 2); }
    const fx = -8, fy = o.crown !== false ? -656 : -590; g.strokeStyle = '#2f6b3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(fx, fy + 40); g.quadraticCurveTo(fx - 16, fy - 10, fx - 34, fy - 52); g.stroke();
    g.save(); g.translate(fx - 36, fy - 62); g.rotate(-.42); paint(g, ell(0, 0, 21, 34), '#3fa56f', '#237a4b', 5, 2); paint(g, ell(0, 4, 13, 20), '#2c58d0', '#1b3a96', 3, 1.6); paint(g, ell(0, 8, 6.5, 9.5), '#1d1a2e', null, 0, 1.2); g.restore();
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.ellipse(3, -548, 3.4, 8, 0, 0, TAU); g.fill(); }
  else { paint(g, ell(-26, -592, 13, 9, -.5), '#3a2a22', '#1e1410', 2.5, 2); g.strokeStyle = 'rgba(60,35,20,.3)'; g.lineWidth = 2.4; g.beginPath(); g.arc(3, -522, 63, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    g.fillStyle = '#fbf3df'; for (const ty of [-560, -553, -546]) g.fillRect(-13, ty, 32, 2.6); }
  face(g, o.face, isK ? '#141228' : INK); g.restore(); g.restore(); }
// the gift: a small knotted cloth of beaten rice. k = scale; open > 0 shows the grains
function bundle(g, x, y, k = 1, open = 0) { g.save(); g.translate(x, y); g.scale(k, k);
  for (const d of [-1, 1]) paint(g, P2(q => { q.moveTo(d * 10, -104); q.quadraticCurveTo(d * 96, -200, d * 104, -128); q.quadraticCurveTo(d * 60, -112, d * 14, -84); q.closePath(); }), '#f3e9d2', '#c9b994', 7, 2.6);
  paint(g, P2(q => { q.moveTo(-28, -100); q.bezierCurveTo(-190, -70, -180, 130, 0, 132); q.bezierCurveTo(180, 130, 190, -70, 28, -100); q.closePath(); }), '#f7efdc', '#cdbd98', 16, 3);
  g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = 3; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(d * 12, -92); g.quadraticCurveTo(d * 90, -10, d * 70, 100); g.stroke(); }
  paint(g, ell(0, -98, 30, 18), '#e7d9b8', '#b9a67c', 5, 2.4);
  if (open > 0) { const R = mulberry(7); g.globalAlpha = open; paint(g, ell(0, -112, 86, 30), '#fffdf4', '#e2d8bc', 6, 2.4); for (let i = 0; i < 26; i++) { const a = R() * TAU, r = R() * 70; paint(g, ell(Math.cos(a) * r, -116 + Math.sin(a) * r * .3, 9, 4.5, R() * 3), '#fffef8', '#d9cfb4', 1.5, 1.2); } }
  g.restore(); }
function rays(g, cx, cy, r, n, rot, col) { g.save(); g.fillStyle = col; for (let i = 0; i < n; i++) { const a = rot + i * TAU / n, w = TAU / n * .25; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - w) * r, cy + Math.sin(a - w) * r); g.lineTo(cx + Math.cos(a + w) * r, cy + Math.sin(a + w) * r); g.closePath(); g.fill(); } g.restore(); }
function cloud(g, cx, cy, w, sd = 1) { const R = mulberry(sd), n = 5; const p = P2(q => { q.moveTo(cx - w / 2, cy); for (let i = 0; i < n; i++) { const x = cx - w / 2 + (i + .5) * w / n; q.arc(x, cy - Math.sin((i + .5) / n * Math.PI) * w * .1, w / n * (.62 + R() * .16), Math.PI, 0); } q.lineTo(cx + w / 2, cy); q.closePath(); }); paint(g, p, '#ffffff', '#d6e8f6', 10, 2.2); }
function dome(g, cx, by, w, h, gx = true) { const p = P2(q => { q.moveTo(cx - w * .42, by); q.bezierCurveTo(cx - w * .72, by - h * .5, cx - w * .2, by - h * .78, cx, by - h); q.bezierCurveTo(cx + w * .2, by - h * .78, cx + w * .72, by - h * .5, cx + w * .42, by); q.closePath(); }); leaf(g, p, [cx - w * .6, by - h, w * 1.2, h], { lw: 2.8 });
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, by - h); g.lineTo(cx, by - h - h * .22); g.stroke(); paint(g, circ(cx, by - h - h * .25, w * .05 + 4), VERM, VERM_D, 3, 2); if (gx) gpush(cx - w * .1, by - h * .55, w * 1.1, 1); }
// a palace of cream stone and gold. (cx, by) base centre, sc scale
function palace(g, cx, by, sc = 1) { g.save(); g.translate(cx, by); g.scale(sc, sc); const W1 = ['#fbeccb', '#dcc08a'], W2 = ['#f6dfae', '#cfae72'];
  for (const d of [-1, 1]) { paint(g, rect(d * 330 - 70, -520, 140, 520), W2[0], W2[1], 12, 2.8); dome(g, d * 330, -520, 170, 170, false); for (const wy of [-430, -300, -170]) paint(g, P2(q => { q.moveTo(d * 330 - 24, wy + 70); q.lineTo(d * 330 - 24, wy + 20); q.arc(d * 330, wy + 20, 24, Math.PI, 0); q.lineTo(d * 330 + 24, wy + 70); q.closePath(); }), '#7a4b8e', '#55306a', 5, 2.2); }
  paint(g, rect(-270, -400, 540, 400), W1[0], W1[1], 14, 3); const band = rect(-270, -412, 540, 34); leaf(g, band, [-270, -412, 540, 34], { lw: 2.2 });
  dome(g, 0, -412, 330, 330, false); for (const d of [-1, 1]) dome(g, d * 190, -412, 130, 150, false);
  const door = P2(q => { q.moveTo(-84, 0); q.lineTo(-84, -190); q.bezierCurveTo(-84, -270, -20, -300, 0, -330); q.bezierCurveTo(20, -300, 84, -270, 84, -190); q.lineTo(84, 0); q.closePath(); }); leaf(g, door, [-90, -332, 180, 332], { lw: 2.8 }); paint(g, P2(q => { q.moveTo(-58, 0); q.lineTo(-58, -180); q.bezierCurveTo(-58, -240, -14, -262, 0, -286); q.bezierCurveTo(14, -262, 58, -240, 58, -180); q.lineTo(58, 0); q.closePath(); }), '#8e2b3a', '#5f1826', 8, 2.4);
  for (const wx of [-190, 190]) paint(g, P2(q => { q.moveTo(wx - 36, -110); q.lineTo(wx - 36, -200); q.arc(wx, -200, 36, Math.PI, 0); q.lineTo(wx + 36, -110); q.closePath(); }), '#7a4b8e', '#55306a', 6, 2.2);
  pearlLine(g, [[-256, -372], [256, -372]], 26, 4.5);
  paint(g, P2(q => { q.moveTo(-330, 0); q.lineTo(330, 0); q.lineTo(400, 70); q.lineTo(-400, 70); q.closePath(); }), '#f3d9a8', '#c9a468', 10, 2.6); g.strokeStyle = 'rgba(90,60,20,.5)'; g.lineWidth = 2.4; for (const sy of [24, 47]) { g.beginPath(); g.moveTo(-330 - sy, sy); g.lineTo(330 + sy, sy); g.stroke(); }
  g.restore(); gpush(cx, by - 560 * sc, 420 * sc, 1.2); gpush(cx - 330 * sc, by - 620 * sc, 200 * sc, .9); gpush(cx + 330 * sc, by - 620 * sc, 200 * sc, .9); gpush(cx, by - 170 * sc, 220 * sc, .8); }
function hut(g, cx, by, sc = 1) { g.save(); g.translate(cx, by); g.scale(sc, sc); paint(g, rect(-150, -170, 300, 170), '#c98a55', '#96602f', 12, 2.8); paint(g, rect(-34, -112, 68, 112), '#4a2c15', '#2c180a', 6, 2.4);
  paint(g, P2(q => { q.moveTo(-210, -150); q.quadraticCurveTo(-60, -330, 0, -340); q.quadraticCurveTo(60, -330, 210, -150); q.quadraticCurveTo(0, -196, -210, -150); q.closePath(); }), '#d9b45a', '#a8822c', 14, 3);
  g.strokeStyle = 'rgba(90,60,10,.5)'; g.lineWidth = 2.6; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 8, -332); g.quadraticCurveTo(i * 26, -250, i * 38, -168 - Math.abs(i) * 2); g.stroke(); }
  paint(g, ell(206, -22, 34, 30), '#b5623a', '#7f3d20', 7, 2.4); paint(g, ell(206, -50, 18, 7), '#7f3d20', null, 0, 2); g.restore(); }
function tree(g, x, by, sc = 1, sd = 3) { const R = mulberry(sd); g.save(); g.translate(x, by); g.scale(sc, sc); paint(g, P2(q => { q.moveTo(-34, 0); q.quadraticCurveTo(-18, -200, -30, -380); q.lineTo(30, -380); q.quadraticCurveTo(16, -200, 40, 0); q.closePath(); }), '#8a5a34', '#5e3a1c', 9, 2.8);
  for (const [cx, cy, r] of [[-150, -420, 120], [140, -440, 130], [0, -560, 150], [-70, -470, 110], [80, -360, 100], [-170, -330, 90], [190, -330, 86]]) { paint(g, circ(cx, cy, r), R() > .5 ? '#55b05a' : '#6cc266', '#2f8040', 14, 2.8); triad(g, cx + r * .2, cy - r * .2, 6); triad(g, cx - r * .4, cy + r * .2, 5); } g.restore(); }
function hills(g, y, cols, amp = 90, sd = 2, x0 = -200, x1 = 1280) { const R = mulberry(sd); const p = P2(q => { q.moveTo(x0, 2100); q.lineTo(x0, y); let x = x0; while (x < x1) { const w = 260 + R() * 220; q.quadraticCurveTo(x + w / 2, y - amp * (.5 + R()), x + w, y + (R() - .5) * 30); x += w; } q.lineTo(x1 + 400, 2100); q.closePath(); }); paint(g, p, cols[0], cols[1], 16, 2.8); }
function sky(g, top, bot) { const gr = g.createLinearGradient(0, 0, 0, 1500); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(-400, -400, 1880, 2700); }
function sun(g, x, y, r) { leaf(g, circ(x, y, r), [x - r, y - r, r * 2, r * 2], { lw: 2.6 }); gpush(x, y, r * 2.6, 1.2); }
// ------------------------------------------------------------------ "Arjuna and the Bird's Eye": a teacher, princes, a bow, a wooden bird
const KIND = {
  drona: { skin: ['#d7a473', '#a5724a'], dhoti: ['#fbf6ea', '#cdc3aa'], hair: ['#f6f3ec', '#c4beb0'], beard: true, thread: true, shawl: ['#e8862e', '#b05a12'] },
  arjuna: { skin: ['#e2a26e', '#ad7042'], dhoti: ['#e8452e', '#a82414'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#f7cb3a', '#c98f17'], gold: true, quiver: true },
  prince: { skin: ['#dc9c6a', '#a86a40'], dhoti: ['#3f8fd6', '#1f5fa0'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#f7cb3a', '#c98f17'], gold: true },
};
// o: kind, x, y (feet), s, flip, lean, arms {L, R}, face, cloth [fill, rim]. Returns the two hands in world units.
function hero(g, o) { const s = o.s || 1, K = Object.assign({}, KIND[o.kind], o.cloth ? { dhoti: o.cloth } : {}), [skin, skinD] = K.skin, A = o.arms || {}, L = A.L || [-26, 196], R = A.R || [26, 196], shX = 76, shY = -428, fx = o.flip ? -1 : 1;
  g.save(); g.translate(o.x, o.y); g.scale(fx * s, s); if (o.lean) g.rotate(o.lean);
  if (K.quiver) { g.save(); g.translate(-78, -420); g.rotate(-.32); for (const [ax, c] of [[-12, '#fff4e0'], [2, '#ff8fa6'], [14, '#fff4e0']]) { g.strokeStyle = '#6a4424'; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, -120); g.lineTo(ax, -190); g.stroke(); paint(g, ell(ax, -196, 8, 20), c, '#c9a0a0', 2, 1.6); } paint(g, rect(-24, -130, 48, 200), '#8a4a22', '#5a2c10', 7, 2.4); const qb = rect(-24, -130, 48, 22); leaf(g, qb, [-24, -130, 48, 22], { lw: 1.8 }); g.restore(); }
  if (K.shawl) paint(g, P2(q => { q.moveTo(-shX - 10, shY + 6); q.quadraticCurveTo(-120, -330, -96, -210); q.lineTo(-58, -214); q.quadraticCurveTo(-70, -330, -40, shY - 6); q.closePath(); }), K.shawl[0], K.shawl[1], 8, 2.4);
  paint(g, P2(q => { q.moveTo(-62, -560); q.bezierCurveTo(-96, -520, -92, -450, -70, -416); q.lineTo(-30, -430); q.lineTo(-40, -540); q.closePath(); }), K.hair[0], K.hair[1], 5, 2.2);
  limb(g, -shX, shY, L, skin, skinD, 30);
  for (const d of [-1, 1]) paint(g, ell(d * 46 + 8, -6, 30, 13), skin, skinD, 4, 2.2);
  paint(g, P2(q => { q.moveTo(-84, -252); q.quadraticCurveTo(0, -272, 84, -252); q.lineTo(102, -26); q.quadraticCurveTo(0, -8, -102, -26); q.closePath(); }), K.dhoti[0], K.dhoti[1], 13, 2.6);
  g.strokeStyle = 'rgba(60,40,20,.45)'; g.lineWidth = 2.6; for (const f of [-44, -6, 34]) { g.beginPath(); g.moveTo(f * .6, -236); g.quadraticCurveTo(f, -130, f * 1.25, -30); g.stroke(); }
  paint(g, P2(q => { q.moveTo(-shX - 8, shY + 10); q.quadraticCurveTo(0, shY - 24, shX + 8, shY + 10); q.lineTo(74, -246); q.quadraticCurveTo(0, -232, -74, -246); q.closePath(); }), skin, skinD, 13, 2.6);
  if (K.sash) { paint(g, P2(q => { q.moveTo(-86, -268); q.quadraticCurveTo(0, -288, 86, -268); q.lineTo(88, -232); q.quadraticCurveTo(0, -214, -88, -232); q.closePath(); }), K.sash[0], K.sash[1], 6, 2.2); }
  if (K.thread) { g.strokeStyle = '#fbf6ea'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(-58, shY + 4); g.quadraticCurveTo(10, -330, 62, -252); g.stroke(); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 1.4; g.stroke(); }
  if (K.quiver) { g.strokeStyle = '#6a3a18'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-60, shY + 2); g.quadraticCurveTo(0, -340, 66, -262); g.stroke(); }
  if (K.gold) { pearlLine(g, catmull([[-44, -420], [0, -384], [44, -420]], 6), 15, 4); for (const d of [-1, 1]) { const b = rect(d * (shX + 4) - 17, shY + 44, 34, 15); leaf(g, b, [d * (shX + 4) - 17, shY + 44, 34, 15], { lw: 1.8, rimW: 2 }); } }
  limb(g, shX, shY, R, skin, skinD, 30);
  paint(g, rect(-21, -474, 42, 50), skin, skinD, 5, 2.2);
  g.save(); g.translate(0, -470); g.scale(1.26, 1.26); g.translate(0, 470);
  for (const d of [-1, 1]) paint(g, ell(d * 63 + 3, -520, 12, 18), skin, skinD, 3, 2);
  paint(g, circ(3, -596, 26), K.hair[0], K.hair[1], 5, 2.2);                                             // topknot
  paint(g, ell(3, -522, 63, 69), skin, skinD, 11, 2.8); hiLine(g, [[36, -574], [52, -548]], 2.6, .5);
  paint(g, P2(q => { q.moveTo(-62, -520); q.bezierCurveTo(-74, -610, 78, -616, 68, -520); q.bezierCurveTo(58, -556, 30, -566, 3, -562); q.bezierCurveTo(-24, -566, -52, -556, -62, -520); q.closePath(); }), K.hair[0], K.hair[1], 6, 2.4);
  if (K.gold) { const bd = P2(q => { q.moveTo(-60, -572); q.quadraticCurveTo(3, -592, 66, -572); q.lineTo(66, -556); q.quadraticCurveTo(3, -576, -60, -556); q.closePath(); }); leaf(g, bd, [-62, -594, 130, 40], { lw: 2 }); paint(g, circ(3, -576, 7), VERM, VERM_D, 2, 1.6); }
  if (K.beard) { paint(g, P2(q => { q.moveTo(-60, -512); q.quadraticCurveTo(-62, -440, 3, -408); q.quadraticCurveTo(68, -440, 66, -512); q.quadraticCurveTo(44, -468, 3, -470); q.quadraticCurveTo(-38, -468, -60, -512); q.closePath(); }), K.hair[0], K.hair[1], 7, 2.4);
    g.fillStyle = '#e8862e'; g.beginPath(); g.ellipse(3, -550, 3.6, 8.5, 0, 0, TAU); g.fill(); }
  face(g, o.face, INK);
  if (K.beard) { g.strokeStyle = K.hair[0]; g.lineWidth = 7; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(3 + d * 4, -493); g.quadraticCurveTo(3 + d * 20, -497, 3 + d * 34, -486); g.stroke(); } }
  g.restore(); g.restore();
  return { L: [o.x + fx * s * (-shX + L[0]), o.y + s * (shY + L[1])], R: [o.x + fx * s * (shX + R[0]), o.y + s * (shY + R[1])] }; }
function arrow(g, x, y, ang, len = 300, k = 1) { g.save(); g.translate(x, y); g.rotate(ang); g.scale(k, k); paint(g, rect(0, -4, len, 8), '#e9d6a6', '#a88a4c', 2, 1.8);
  for (const d of [-1, 1]) paint(g, P2(q => { q.moveTo(4, 0); q.lineTo(-8, d * 22); q.lineTo(46, d * 22); q.lineTo(58, 0); q.closePath(); }), '#fff4e0', '#d05a78', 4, 1.8);
  const hd = P2(q => { q.moveTo(len + 46, 0); q.lineTo(len - 6, -20); q.lineTo(len + 4, 0); q.lineTo(len - 6, 20); q.closePath(); }); paint(g, hd, '#dfe6ee', '#8b98a8', 4, 2); g.restore(); }
// a bow held at (x, y), aimed along ang; pull 0..1 draws the string back; withArrow nocks an arrow
function bow(g, x, y, ang, len = 330, pull = 0, withArrow = false, k = 1) { g.save(); g.translate(x, y); g.rotate(ang); g.scale(k, k); const h = len / 2, d = len * .22, nx = -d - pull * 70;
  g.strokeStyle = '#fff8e8'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-d, -h); g.lineTo(nx, 0); g.lineTo(-d, h); g.stroke(); g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 1.4; g.stroke();
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = 1 - u; pts.push([a * a * -d + 2 * a * u * d + u * u * -d, a * a * -h + u * u * h]); }
  paint(g, tubePath(pts, pts.map((_, i) => 9 + 9 * Math.sin(i / 16 * Math.PI))), '#9a5226', '#5e2c10', 5, 2.4);
  for (const sgn of [-1, 1]) { const t = circ(-d, sgn * h, 11); leaf(g, t, [-d - 11, sgn * h - 11, 22, 22], { lw: 1.6 }); } const gr = rect(-9, -26, 22, 52); leaf(g, gr, [-9, -26, 22, 52], { lw: 1.8 });
  if (withArrow) arrow(g, nx, 0, 0, 300); g.restore(); }
// an archer facing right. o: as hero, plus ang (aim, radians), pull, withArrow. The bow hand is the right hand.
function archer(g, o) { const a = o.ang ?? -.6, p = o.pull ?? 1, G = [60 + Math.cos(a) * 230, -400 + Math.sin(a) * 230], dn = 73 + 70 * p, N = [G[0] - Math.cos(a) * dn, G[1] - Math.sin(a) * dn], s = o.s || 1;
  hero(g, Object.assign({}, o, { arms: { R: [G[0] - 76, G[1] + 428, 0, 14], L: [N[0] + 76, N[1] + 428, -10, 40] } }));
  bow(g, o.x + s * G[0], o.y + s * G[1], a, 330, p, o.withArrow !== false, s); }
// the wooden bird: painted wood, a gold beak, one round eye at local (78, -56). k = scale, rot = tilt about its peg
function wbird(g, x, y, k = 1, rot = 0, stuck = false, flat = false) { g.save(); g.translate(x, y); g.scale(k, k); g.rotate(rot);
  paint(g, rect(-9, 40, 18, 70), '#8a5a34', '#5e3a1c', 4, 2.2);
  paint(g, P2(q => { q.moveTo(-70, -10); q.lineTo(-190, -50); q.lineTo(-176, 4); q.lineTo(-196, 40); q.lineTo(-64, 30); q.closePath(); }), '#2f8f9a', '#1c5f68', 9, 2.6);
  paint(g, ell(0, 0, 104, 66), '#e2542e', '#a82c14', 14, 2.8);
  paint(g, P2(q => { q.moveTo(-64, -22); q.quadraticCurveTo(0, -60, 52, -8); q.quadraticCurveTo(-4, 44, -70, 14); q.closePath(); }), '#f2b83a', '#c08416', 8, 2.4);
  g.strokeStyle = 'rgba(90,40,10,.45)'; g.lineWidth = 2.4; for (const dy of [-10, 6]) { g.beginPath(); g.moveTo(-50, dy); g.quadraticCurveTo(-6, dy - 14, 34, dy + 2); g.stroke(); }
  paint(g, circ(72, -52, 50), '#e2542e', '#a82c14', 10, 2.8);
  const bk = P2(q => { q.moveTo(112, -66); q.lineTo(172, -44); q.lineTo(114, -30); q.closePath(); }); if (flat) paint(g, bk, '#f2b83a', '#c08416', 6, 2.2); else leaf(g, bk, [110, -68, 64, 40], { lw: 2.2 });
  paint(g, circ(78, -56, 19), '#fffaf0', '#d8ccb0', 4, 2.2); g.fillStyle = INK; g.beginPath(); g.arc(78, -56, 10, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(81.5, -59.5, 3.2, 0, TAU); g.fill();
  if (stuck) arrow(g, 78 - 250, -56 + 150, Math.atan2(-150, 250), 250);
  g.restore(); }
