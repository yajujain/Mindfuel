'use strict';
// "The Boy Who Became the Pole Star": props and places added to the Half-Golden Mongoose set (scenes.js).
// a throne of gold leaf with a red cushion. (x, y) floor centre; the seat is at y - 180 k
function throne(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k);
  const back = P2(q => { q.moveTo(-190, -150); q.lineTo(-190, -520); q.quadraticCurveTo(0, -740, 190, -520); q.lineTo(190, -150); q.closePath(); }); leaf(g, back, [-190, -700, 380, 560], { lw: 2.8 });
  paint(g, P2(q => { q.moveTo(-140, -170); q.lineTo(-140, -500); q.quadraticCurveTo(0, -660, 140, -500); q.lineTo(140, -170); q.closePath(); }), '#c8321f', '#8e1e12', 12, 2.6); pearlLine(g, catmull([[-120, -480], [0, -610], [120, -480]], 8), 34, 6);
  const base = rect(-240, -130, 480, 130); leaf(g, base, [-240, -130, 480, 130], { lw: 2.8 }); paint(g, P2(q => q.roundRect(-225, -186, 450, 60, 22)), '#d8324a', '#96182c', 9, 2.6);
  for (const d of [-1, 1]) { const ar = rect(d * 225 - 28, -300, 56, 170); leaf(g, ar, [d * 225 - 28, -300, 56, 170], { lw: 2.4 }); paint(g, circ(d * 225, -312, 26), VERM, VERM_D, 4, 2); }
  g.restore(); gpush(x, y - 640 * k, 260 * k, 1.1); gpush(x - 225 * k, y - 240 * k, 120 * k, .8); gpush(x + 225 * k, y - 240 * k, 120 * k, .8); }
// a conch shell of gold leaf, mouth to the right, point to the left
function conch(g, x, y, k = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  const p = P2(q => { q.moveTo(-150, 0); q.lineTo(-70, -26); q.bezierCurveTo(-20, -90, 90, -80, 100, 0); q.bezierCurveTo(90, 80, -20, 90, -70, 26); q.closePath(); }); leaf(g, p, [-150, -90, 250, 180], { lw: 2.4 });
  g.strokeStyle = 'rgba(110,70,0,.6)'; g.lineWidth = 3; for (const r of [26, 46, 66]) { g.beginPath(); g.arc(30, 0, r, -1.2, 1.2); g.stroke(); } g.restore(); gpush(x, y, 90 * k, 1); }
// the Lord as a figure of gold light: a respectful silhouette with no face. (x, y) feet. o.rise 0..1 lifts the blessing hand
function lord(g, x, y, s = 1, o = {}) { g.save(); g.translate(x, y); g.scale(s, s);
  paint(g, circ(0, -600, 250), '#fffbe6', '#ffe08a', 24, 2.2);
  const L = (pp, box) => leaf(g, pp, box, { lw: 2.6 });
  const tube = (pts, w) => { const c = catmull(pts, 5), xs = c.map(q => q[0]), ys = c.map(q => q[1]); L(tubePath(c, c.map((_, i) => w * (1 - i / c.length * .25))), [Math.min(...xs) - w, Math.min(...ys) - w, Math.max(...xs) - Math.min(...xs) + 2 * w, Math.max(...ys) - Math.min(...ys) + 2 * w]); };
  tube([[-104, -452], [-190, -520], [-205, -640]], 44); tube([[104, -452], [190, -520], [205, -640]], 44);
  const disc = P2(q => { q.arc(205, -700, 54, 0, TAU); q.moveTo(229, -700); q.arc(205, -700, 24, 0, TAU, true); }); leaf(g, disc, [151, -754, 108, 108], { lw: 2.2, rule: 'evenodd' });
  g.save(); g.translate(-205, -716); g.rotate(-Math.PI / 2); g.scale(.6, .6); const cp = P2(q => { q.moveTo(-150, 0); q.lineTo(-70, -26); q.bezierCurveTo(-20, -90, 90, -80, 100, 0); q.bezierCurveTo(90, 80, -20, 90, -70, 26); q.closePath(); }); leaf(g, cp, [-150, -90, 250, 180], { lw: 2.2 }); g.restore();
  tube([[-108, -430], [-166, -330], [-172, -220]], 44);
  L(P2(q => { q.moveTo(-98, -300); q.lineTo(98, -300); q.quadraticCurveTo(120, -120, 150, 0); q.lineTo(-150, 0); q.quadraticCurveTo(-120, -120, -98, -300); q.closePath(); }), [-150, -300, 300, 300]);
  L(P2(q => { q.moveTo(-128, -462); q.quadraticCurveTo(0, -506, 128, -462); q.quadraticCurveTo(96, -380, 92, -290); q.lineTo(-92, -290); q.quadraticCurveTo(-96, -380, -128, -462); q.closePath(); }), [-128, -506, 256, 216]);
  const r = o.rise ?? 1, hx = lerp(176, 232, r), hy = lerp(-230, -470, r); tube([[108, -430], [170, lerp(-330, -370, r)], [hx, hy]], 44); L(P2(q => q.ellipse(hx, hy - 26, 30, 40, 0, 0, TAU)), [hx - 30, hy - 66, 60, 80]);
  L(circ(0, -556, 68), [-68, -624, 136, 136]);
  L(P2(q => { q.moveTo(-64, -598); q.lineTo(-56, -676); q.lineTo(-42, -676); q.lineTo(-36, -738); q.lineTo(-22, -738); q.lineTo(-14, -792); q.lineTo(0, -836); q.lineTo(14, -792); q.lineTo(22, -738); q.lineTo(36, -738); q.lineTo(42, -676); q.lineTo(56, -676); q.lineTo(64, -598); q.quadraticCurveTo(0, -630, -64, -598); q.closePath(); }), [-64, -836, 128, 240]);
  pearlLine(g, catmull([[-84, -452], [0, -310], [84, -452]], 8), 22, 6); pearlLine(g, [[-52, -676], [52, -676]], 20, 5); paint(g, circ(0, -706, 11), VERM, VERM_D, 3, 1.8);
  g.restore(); gpush(x, y - 600 * s, 300 * s, 1.3); gpush(x + 205 * s, y - 700 * s, 120 * s, 1); gpush(x, y - 200 * s, 200 * s, .9); }
function river(g, y, tt, h = 80) { paint(g, rect(-1500, y, 5000, h), '#6fc3f2', '#3a8fd0', 10, 2.6); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.lineCap = 'round'; const R = mulberry(12); for (let i = 0; i < 34; i++) { const x = -1400 + ((R() * 4800 + tt * 60) % 4800), yy = y + 14 + R() * (h - 28); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 50 + R() * 50, yy); g.stroke(); } }
function forestBG(g, tt, o = {}) { const k = o.k || 1, cx = o.cx ?? 960; g.save(); g.translate(cx, 830); g.scale(k, k); g.translate(-cx, -830);
  plainBG(g, tt, 0, { gy: 800, sun: false, hy: 640 }); if (o.river !== false) river(g, 722, tt);
  for (const [x, sc, sd] of (o.trees || [[-560, 1.5, 2], [-80, 1.7, 3], [430, 1.35, 5], [1500, 1.45, 4], [1990, 1.75, 6], [2480, 1.5, 7]])) tree(g, x, 850, sc, sd); g.restore(); }
function roadBG(g, tt, o = {}) { plainBG(g, tt, 0, { gy: 800 }); if (o.px !== null) palace(g, o.px ?? 380, 800, o.pk ?? .85); if (o.tx != null) tree(g, o.tx, 830, 1.3, 4);
  paint(g, rect(-1500, 880, 5000, 150), '#f0d49a', '#c9a468', 12, 2.6); }
function glowBG(g, tt, x = 960, y = 400) { skyW(g, '#ffd766', '#fff3c4'); rays(g, x, y, 2400, 16, tt * .2, 'rgba(255,255,255,.42)'); rays(g, x, y, 2400, 16, -tt * .15 + .2, 'rgba(255,190,70,.3)'); }
// a clear dusk sky that turns around one point (cx, cy)
function nightBG(g, t, o = {}) { const cx = o.cx ?? 960, cy = o.cy ?? 300; skyW(g, '#1b2a78', '#8a78d6', 1000); const gr = g.createLinearGradient(0, 520, 0, 1000); gr.addColorStop(0, 'rgba(255,176,96,0)'); gr.addColorStop(1, 'rgba(255,176,96,.8)'); g.fillStyle = gr; g.fillRect(-1500, 520, 5000, 600);
  const R = mulberry(21), rot = o.rot ?? t * .1; for (let i = 0; i < 110; i++) { const r = 150 + R() * 1700, a = R() * TAU + rot, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, k = 3 + R() * 5; g.fillStyle = `rgba(255,250,225,${.6 + .35 * Math.sin(t * 3 + i)})`; g.beginPath(); g.arc(x, y, k, 0, TAU); g.fill();
    if (o.trail) { g.strokeStyle = 'rgba(255,250,225,.22)'; g.lineWidth = k; g.beginPath(); g.arc(cx, cy, r, a - o.trail, a); g.stroke(); } }
  if (o.hills !== false) hills(g, o.hy ?? 930, ['#33568f', '#1c3160'], 110, 4, -1500, 3000); }
function pole(g, x, y, r, t) { rays(g, x, y, r * 7, 12, t * .15, 'rgba(255,240,180,.17)'); rays(g, x, y, r * 4, 12, -t * .1 + .3, 'rgba(255,255,255,.14)'); const p = P2(q => star8(q, x, y, r, .42, 0, 8)); leaf(g, p, [x - r, y - r, r * 2, r * 2], { lw: 2.4 }); gpush(x, y, r * 3, 1.4); }
function gstar(g, x, y, r, rot = 0) { const p = P2(q => star8(q, x, y, r, .45, rot, 5)); leaf(g, p, [x - r, y - r, r * 2, r * 2], { lw: 1.8, rimW: 2 }); gpush(x, y, r * 2.4, .8); }
function moon(g, x, y, r) { paint(g, circ(x, y, r), '#fff8e0', '#e6d8a8', r * .16, 2.4); g.fillStyle = 'rgba(200,180,120,.35)'; for (const [dx, dy, k] of [[-.3, -.2, .2], [.25, .1, .26], [-.1, .4, .15]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, k * r, 0, TAU); g.fill(); } }
// a chariot on the ground (no horses in frame): gold body, two wheels, a flag
function rath(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k);
  paint(g, rect(-10, -640, 16, 420), '#8a5a34', '#5e3a1c', 4, 2.2); paint(g, P2(q => { q.moveTo(6, -640); q.lineTo(170, -600); q.lineTo(6, -550); q.closePath(); }), VERM, VERM_D, 6, 2.2);
  const body = P2(q => { q.moveTo(-300, -330); q.quadraticCurveTo(-320, -120, -200, -90); q.lineTo(230, -90); q.quadraticCurveTo(330, -120, 300, -250); q.quadraticCurveTo(0, -200, -300, -330); q.closePath(); }); leaf(g, body, [-320, -332, 650, 244], { lw: 2.8 });
  pearlLine(g, catmull([[-260, -200], [0, -150], [270, -180]], 8), 40, 7);
  for (const wx of [-170, 190]) { const w = P2(q => { q.arc(wx, -104, 104, 0, TAU); q.moveTo(wx + 70, -104); q.arc(wx, -104, 70, 0, TAU, true); }); leaf(g, w, [wx - 104, -208, 208, 208], { lw: 2.4, rule: 'evenodd' }); g.strokeStyle = '#c98f17'; g.lineWidth = 9; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.moveTo(wx, -104); g.lineTo(wx + Math.cos(a) * 72, -104 + Math.sin(a) * 72); g.stroke(); } paint(g, circ(wx, -104, 20), VERM, VERM_D, 4, 2); }
  g.restore(); gpush(x, y - 220 * k, 260 * k, 1); }
function fruitPlate(g, x, y, k = 1) { plate(g, x, y, k, 0); for (const [dx, dy, c] of [[-40, -22, ['#e0364a', '#9a1626']], [20, -30, ['#ffb02e', '#c9781a']], [-6, -58, ['#f2cf5a', '#b88a1e']], [58, -14, ['#e0364a', '#9a1626']]]) paint(g, circ(x + dx * k, y + dy * k, 30 * k), c[0], c[1], 6 * k, 2.2); }
function dryLeaves(g, x, y, k = 1, tt = 0) { const R = mulberry(31); for (let i = 0; i < 9; i++) { const dx = (R() - .5) * 260 * k, dy = -R() * 50 * k, r = R() * 3; paint(g, ell(x + dx, y + dy, 44 * k, 17 * k, r), i % 2 ? '#c9903a' : '#b5722a', '#7f4d18', 4, 2); } }
function swirl(g, x, y, r, tt) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = tt * 2 + i * 2.1; g.beginPath(); g.arc(x + Math.cos(a) * r * .4, y + i * 46 - 46, r * (.5 + .16 * i), a, a + 2.4); g.stroke(); } }
function cracks(g, k) { if (k <= 0) return; g.strokeStyle = 'rgba(70,40,14,.85)'; g.lineWidth = 9; g.lineJoin = 'round'; const R = mulberry(17); for (let i = 0; i < 7; i++) { let x = 100 + i * 290 + R() * 80, y = 880 + R() * 40; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (R() - .5) * 150 * k; y += 44 * k; g.lineTo(x, y); } g.stroke(); } }
