'use strict';
// "The Half-Golden Mongoose": the mongoose, the props and the painted places. World is 1920 x 1080; places are painted wider so the camera can move.
// ------------------------------------------------------------------ the mongoose: brown fur, or gold leaf on the head and the front half
const MB = ['#b47c46', '#74481f'];
function ticks(g, pts) { g.strokeStyle = 'rgba(70,40,14,.5)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (const [x, y, a] of pts) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.stroke(); } }
function tail(g, tp) { const n = tp.length; paint(g, tubePath(tp, tp.map((_, i) => 58 * (1 - i / n * .8) + 5)), MB[0], MB[1], 11, 2.6); ticks(g, tp.filter((_, i) => i % 3 === 1 && i < n - 3).map((q, i) => [q[0], q[1] - 6 + (i % 2) * 12, Math.PI + .3])); const tip = tp.slice(-5); paint(g, tubePath(tip, tip.map((_, i) => 15 - i * 2.4)), '#5a3416', '#3a200c', 3, 2.2); }
function fur(g, path, box, gd, lw = 2.6) { if (gd) leaf(g, path, box, { lw }); else paint(g, path, MB[0], MB[1], 10, lw); }
function mhead(g, hx, hy, gd, o) { g.save(); g.translate(hx, hy); g.rotate(o.tilt || 0); const lx = o.look ?? .6, ly = o.lookY ?? 0, br = o.brow ?? 0;
  fur(g, ell(-46, -36, 17, 15, -.5), [-66, -56, 40, 40], gd, 2.2); if (!gd) paint(g, ell(-46, -36, 8, 7, -.5), '#8a5a34', null, 0, 1.4);
  const hp = P2(q => { q.moveTo(-72, 0); q.bezierCurveTo(-74, -60, 10, -68, 60, -32); q.quadraticCurveTo(104, -14, 114, 2); q.quadraticCurveTo(110, 20, 84, 24); q.bezierCurveTo(30, 46, -68, 52, -72, 0); q.closePath(); });
  fur(g, hp, [-76, -68, 194, 122], gd, 2.6);
  const mo = o.talk || 0; if (mo > .05) paint(g, P2(q => { q.moveTo(36, 24); q.quadraticCurveTo(72, 22, 100, 17); q.quadraticCurveTo(74, 24 + mo * 40, 36, 24); q.closePath(); }), '#7a1d18', '#4a0e0b', 2, 2);
  else { g.strokeStyle = INK; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(42, 25 - (o.smile ?? 0) * 5); g.quadraticCurveTo(72, 24 + (o.smile ?? 0) * 8, 100, 17); g.stroke(); }
  paint(g, ell(109, 2, 11, 9), '#2a1a14', null, 0, 1.6);
  g.strokeStyle = 'rgba(40,24,10,.6)'; g.lineWidth = 1.8; for (const a of [-.25, .05, .35]) { g.beginPath(); g.moveTo(84, 12); g.lineTo(84 + Math.cos(a + .9) * 46, 12 + Math.sin(a + .9) * 46); g.stroke(); }
  if (o.closed) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(22, -14, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { paint(g, ell(22, -18, 18, 16 + (o.wide ?? 0) * 4), '#fffaf0', '#e6dcc8', 2, 2); g.fillStyle = '#2f86ea'; g.beginPath(); g.arc(22 + lx * 4, -18 + ly * 4, 11.5, 0, TAU); g.fill(); g.fillStyle = '#0c1a3a'; g.beginPath(); g.arc(22 + lx * 5, -18 + ly * 4, 5.2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(26 + lx * 4, -23 + ly * 4, 3.2, 0, TAU); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(2, -40 - br * 6); g.quadraticCurveTo(22, -46, 42, -38 + br * 6); g.stroke();
  g.restore(); }
// o: x, y (ground), s, flip, pose 'walk' | 'up', gold (0 brown, 1 head and front half gold), t (clock), walk 0..1, talk, look, lookY, brow, smile, arm [dx, dy], tilt
function mong(g, o) { const s = o.s || 1, fx = o.flip ? -1 : 1, gd = o.gold ?? 1, t = o.t || 0, wk = o.walk ?? 0;
  g.save(); g.translate(o.x, o.y); g.scale(fx * s, s);
  if (o.pose === 'up') { const sw = Math.sin(t * 2.4);
    const tp = catmull([[-20, -44], [-150, -30], [-270, -40 + sw * 6], [-370, -84 + sw * 16], [-420, -150 + sw * 22]], 6); tail(g, tp);
    paint(g, ell(-34, -12, 46, 15), MB[0], MB[1], 5, 2.2);
    paint(g, P2(q => { q.moveTo(-74, -110); q.bezierCurveTo(-84, -200, -66, -244, -60, -254); q.lineTo(74, -254); q.bezierCurveTo(90, -200, 96, -140, 76, -90); q.quadraticCurveTo(0, -60, -74, -110); q.closePath(); }), MB[0], MB[1], 12, 2.6);
    paint(g, ell(2, -76, 96, 78), MB[0], MB[1], 12, 2.6); ticks(g, [[-40, -100, 1.9], [-10, -60, 1.8], [30, -110, 1.7], [-30, -170, 1.7], [20, -190, 1.6], [50, -150, 1.6]]); paint(g, ell(46, -12, 50, 16), MB[0], MB[1], 5, 2.2);
    const up = P2(q => { q.moveTo(-62, -238); q.bezierCurveTo(-64, -330, -34, -404, 14, -428); q.lineTo(72, -404); q.bezierCurveTo(90, -330, 84, -280, 76, -238); q.quadraticCurveTo(6, -220, -62, -238); q.closePath(); }); fur(g, up, [-66, -430, 160, 212], gd);
    const A = o.arm || [56, 64]; for (const [sx, k] of [[34, .8], [62, 1]]) { const pts = [[sx, -334], [sx + A[0] * .5 * k, -334 + A[1] * .55 + 10], [sx + A[0] * k, -334 + A[1]]]; fur(g, tubePath(pts, [20, 16, 13]), [sx - 40, -374, 200, 200], gd, 2.2); fur(g, circ(sx + A[0] * k, -334 + A[1], 15), [sx + A[0] * k - 16, -334 + A[1] - 16, 32, 32], gd, 2); }
    mhead(g, 52, -446, gd, o); g.restore(); if (gd) gpush(o.x + fx * s * 30, o.y - s * 340, 150 * s, 1.1); return; }
  const bob = Math.sin(t * 12) * 4 * wk, sw = Math.sin(t * 3);
  const tp = catmull([[-160, -104 + bob], [-270, -124], [-380, -96 + sw * 14], [-480, -118 + Math.sin(t * 3 + 1) * 24]], 6); tail(g, tp);
  const leg = (x, ph, gdd) => { const w = Math.sin(t * 12 + ph) * 24 * wk, pts = [[x, -72 + bob], [x + w * .5, -36], [x + w, -10]]; fur(g, tubePath(pts, [23, 18, 14]), [x - 60, -100, 120, 110], gdd, 2.2); fur(g, ell(x + w + 10, -9, 23, 11), [x + w - 14, -21, 48, 24], gdd, 2); };
  leg(-150, 0, 0); leg(76, Math.PI, gd);
  paint(g, P2(q => { q.moveTo(-4, -160 + bob); q.bezierCurveTo(-90, -176 + bob, -200, -154 + bob, -200, -102 + bob); q.bezierCurveTo(-200, -52 + bob, -90, -42 + bob, -4, -50 + bob); q.closePath(); }), MB[0], MB[1], 12, 2.6); ticks(g, [[-150, -120 + bob, 2.9], [-110, -90 + bob, 2.9], [-70, -128 + bob, 2.9], [-40, -84 + bob, 2.9], [-120, -140 + bob, 2.9]]);
  const front = P2(q => { q.moveTo(-30, -162 + bob); q.bezierCurveTo(40, -172 + bob, 130, -172 + bob, 166, -160 + bob); q.lineTo(176, -96 + bob); q.bezierCurveTo(130, -50 + bob, 40, -44 + bob, -30, -48 + bob); q.quadraticCurveTo(-8, -105 + bob, -30, -162 + bob); q.closePath(); }); fur(g, front, [-34, -176, 214, 136], gd);
  leg(-108, Math.PI, 0); leg(116, 0, gd);
  mhead(g, 204, -152 + bob, gd, o); g.restore(); if (gd) gpush(o.x + fx * s * 120, o.y - s * 120, 150 * s, 1.1); }
// ------------------------------------------------------------------ props
function skyW(g, top, bot, y1 = 900) { const gr = g.createLinearGradient(0, -200, 0, y1); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(-1400, -1000, 4800, 3200); }
function sparkles(g, pts, t, r = 26) { pts.forEach(([x, y], i) => { const k = .5 + .5 * Math.sin(t * 5 + i * 1.7), p = P2(q => star8(q, x, y, r * (.6 + .5 * k), .3, t * .6 + i, 4)); leaf(g, p, [x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4], { lw: 1.4, rimW: 1.5 }); gpush(x, y, r * 3, .6 + k); }); }
function heap(g, x, y, w, h, sd = 1) { const p = P2(q => { q.moveTo(x - w / 2, y); q.bezierCurveTo(x - w * .4, y - h * .7, x - w * .12, y - h * 1.05, x, y - h); q.bezierCurveTo(x + w * .14, y - h * 1.03, x + w * .4, y - h * .6, x + w / 2, y); q.closePath(); });
  leaf(g, p, [x - w / 2, y - h * 1.05, w, h * 1.05], { lw: 2.8 }); const R = mulberry(sd); g.strokeStyle = 'rgba(110,70,0,.55)'; g.lineWidth = 2.2;
  for (let i = 0; i < 30; i++) { const u = .08 + R() * .84, v = R() * (1 - Math.abs(u - .5) * 1.8), cx = x - w / 2 + u * w, cy = y - 10 - v * h * .8; g.beginPath(); g.ellipse(cx, cy, w * .034, w * .016, 0, 0, TAU); g.stroke(); } gpush(x, y - h * .7, w * .6, 1.1); }
function coin(g, x, y, r, rot = 0) { const p = ell(x, y, r, r * (.45 + .5 * Math.abs(Math.cos(rot))), 0); leaf(g, p, [x - r, y - r, r * 2, r * 2], { lw: 1.8, rimW: 2 }); }
function altar(g, x, y, k, tt) { g.save(); g.translate(x, y); g.scale(k, k);
  for (let i = 0; i < 5; i++) { const a = Math.sin(tt * 7 + i * 1.9), hx = (i - 2) * 36, hh = 130 + 46 * a + (2 - Math.abs(i - 2)) * 60; paint(g, P2(q => { q.moveTo(hx - 42, -96); q.quadraticCurveTo(hx - 46, -96 - hh * .5, hx + a * 14, -96 - hh); q.quadraticCurveTo(hx + 46, -96 - hh * .5, hx + 42, -96); q.closePath(); }), i % 2 ? '#ffb02e' : '#ff7a1e', '#e0481a', 8, 2.2); }
  for (let i = 0; i < 3; i++) { const a = Math.sin(tt * 9 + i * 2.3), hx = (i - 1) * 40, hh = 100 + 30 * a; paint(g, P2(q => { q.moveTo(hx - 26, -96); q.quadraticCurveTo(hx - 28, -96 - hh * .5, hx - a * 8, -96 - hh); q.quadraticCurveTo(hx + 28, -96 - hh * .5, hx + 26, -96); q.closePath(); }), '#ffe066', '#ffb02e', 5, 1.8); }
  paint(g, rect(-140, -84, 280, 84), '#d0683e', '#8e3c1e', 10, 2.8); paint(g, rect(-162, -106, 324, 28), '#e8845a', '#a84e28', 6, 2.4);
  g.strokeStyle = 'rgba(90,30,10,.45)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-140, -42); g.lineTo(140, -42); for (const bx of [-70, 0, 70]) { g.moveTo(bx, -78); g.lineTo(bx, -42); g.moveTo(bx + 35, -42); g.lineTo(bx + 35, 0); } g.stroke(); g.restore(); }
function plate(g, x, y, k = 1, full = 1) { g.save(); g.translate(x, y); g.scale(k, k);
  paint(g, P2(q => { q.moveTo(-118, 0); q.quadraticCurveTo(0, -50, 126, -6); q.quadraticCurveTo(0, 50, -118, 0); q.closePath(); }), '#5cb664', '#2f8040', 8, 2.6); g.strokeStyle = 'rgba(20,80,30,.5)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-104, 0); g.lineTo(116, -5); g.stroke();
  if (full > 0) paint(g, P2(q => { q.moveTo(-54, 2); q.quadraticCurveTo(0, -86 * full, 58, 0); q.quadraticCurveTo(0, 18, -54, 2); q.closePath(); }), '#fffdf2', '#dccfa8', 7, 2.4); g.restore(); }
function pot(g, x, y, k = 1, col = ['#cf673c', '#8a3a1e']) { g.save(); g.translate(x, y); g.scale(k, k); paint(g, ell(0, -62, 70, 62), col[0], col[1], 10, 2.6); paint(g, rect(-34, -132, 68, 22), col[0], col[1], 5, 2.2); paint(g, ell(0, -132, 40, 11), col[1], null, 0, 2.2); g.restore(); }
function pigeon(g, x, y, k, peck = 0, flip = false) { g.save(); g.translate(x, y); g.scale(flip ? -k : k, k); g.rotate(peck * .5);
  paint(g, P2(q => { q.moveTo(-60, -40); q.lineTo(-120, -30); q.lineTo(-64, -14); q.closePath(); }), '#8f9bb0', '#5f6b80', 5, 2.2);
  paint(g, ell(-10, -44, 62, 40), '#aab6c8', '#6f7b90', 9, 2.4); paint(g, P2(q => { q.moveTo(-50, -52); q.quadraticCurveTo(-10, -78, 26, -44); q.quadraticCurveTo(-14, -18, -50, -52); q.closePath(); }), '#c8d2e0', '#8f9bb0', 5, 2);
  paint(g, circ(48, -74, 26), '#aab6c8', '#6f7b90', 6, 2.4); paint(g, P2(q => { q.moveTo(70, -80); q.lineTo(96, -70); q.lineTo(70, -64); q.closePath(); }), '#f2b83a', '#c08416', 3, 1.8); g.fillStyle = INK; g.beginPath(); g.arc(54, -80, 4.5, 0, TAU); g.fill();
  g.strokeStyle = '#d0683e'; g.lineWidth = 5; g.beginPath(); g.moveTo(-14, -8); g.lineTo(-14, 6); g.moveTo(8, -8); g.lineTo(8, 6); g.stroke(); g.restore(); }
function barley(g, x, y, k = 1, rot = 0) { g.save(); g.translate(x, y); g.scale(k, k); g.rotate(rot); g.strokeStyle = '#b08a2e'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(6, -110, 0, -210); g.stroke(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
  for (let i = 0; i < 6; i++) for (const d of [-1, 1]) paint(g, ell(d * 15, -214 - i * 24, 10, 19, d * .45), '#f2cf5a', '#b88a1e', 3, 1.8); paint(g, ell(0, -364, 9, 18), '#f2cf5a', '#b88a1e', 3, 1.8);
  g.strokeStyle = 'rgba(150,110,30,.8)'; g.lineWidth = 2; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(d * 8, -370); g.lineTo(d * 30, -440); g.stroke(); } g.restore(); }
function bareTree(g, x, by, sc = 1) { g.save(); g.translate(x, by); g.scale(sc, sc); paint(g, P2(q => { q.moveTo(-34, 0); q.quadraticCurveTo(-18, -200, -30, -380); q.lineTo(30, -380); q.quadraticCurveTo(16, -200, 40, 0); q.closePath(); }), '#9a6a40', '#5e3a1c', 9, 2.8);
  for (const [a, l, w] of [[-2.3, 250, 22], [-.9, 260, 22], [-1.6, 300, 24], [-2.8, 170, 16], [-.3, 180, 16]]) { const pts = [[0, -360], [Math.cos(a) * l * .5, -360 + Math.sin(a) * l * .5 - 20], [Math.cos(a) * l, -360 + Math.sin(a) * l]]; paint(g, tubePath(pts, [w, w * .7, w * .3]), '#9a6a40', '#5e3a1c', 5, 2.4); } g.restore(); }
function flower(g, x, y, r, rot, col = '#ff8fa6') { g.save(); g.translate(x, y); g.rotate(rot); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; paint(g, ell(Math.cos(a) * r * .62, Math.sin(a) * r * .62, r * .5, r * .34, a), col, '#d05a78', 2.5, 1.6); } paint(g, circ(0, 0, r * .3), '#ffe066', '#c98f17', 2, 1.4); g.restore(); }
function petals(g, tt, n = 26, sd = 4, x0 = -100, x1 = 2020) { const R = mulberry(sd); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, R()), sp = 150 + R() * 160, ph = R() * 1300, y = ((tt * sp + ph) % 1300) - 120; flower(g, x + Math.sin(tt * 1.4 + i) * 40, y, 20 + R() * 16, tt * (1 + R()) + i, i % 3 ? '#ff8fa6' : '#fff4e0'); } }
// the chariot from heaven: gold leaf on a cloud. Riders are drawn by the caller between back() and front().
function chariot(g, x, y, k, riders) { g.save(); g.translate(x, y); g.scale(k, k);
  for (const cx of [-300, 0, 300]) cloud(g, cx, 150, 520, 3 + cx);
  for (const px of [-250, 250]) { const pp = rect(px - 12, -620, 24, 560); leaf(g, pp, [px - 12, -620, 24, 560], { lw: 2 }); }
  dome(g, 0, -600, 640, 240, false); const band = rect(-300, -616, 600, 34); leaf(g, band, [-300, -616, 600, 34], { lw: 2.2 }); pearlLine(g, [[-280, -560], [280, -560]], 36, 6);
  if (riders) riders();
  const body = P2(q => { q.moveTo(-380, -210); q.quadraticCurveTo(-400, -40, -250, 10); q.lineTo(250, 10); q.quadraticCurveTo(400, -40, 380, -210); q.quadraticCurveTo(0, -150, -380, -210); q.closePath(); }); leaf(g, body, [-400, -212, 800, 224], { lw: 2.8 });
  paint(g, P2(q => { q.moveTo(-340, -150); q.quadraticCurveTo(0, -96, 340, -150); q.lineTo(332, -116); q.quadraticCurveTo(0, -62, -332, -116); q.closePath(); }), VERM, VERM_D, 6, 2.2); pearlLine(g, catmull([[-320, -86], [0, -34], [320, -86]], 8), 40, 7);
  for (const wx of [-230, 230]) { const w = P2(q => { q.arc(wx, 20, 104, 0, TAU); q.moveTo(wx + 70, 20); q.arc(wx, 20, 70, 0, TAU, true); }); leaf(g, w, [wx - 104, -84, 208, 208], { lw: 2.4, rule: 'evenodd' }); g.strokeStyle = '#c98f17'; g.lineWidth = 9; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.moveTo(wx, 20); g.lineTo(wx + Math.cos(a) * 72, 20 + Math.sin(a) * 72); g.stroke(); } paint(g, circ(wx, 20, 20), VERM, VERM_D, 4, 2); }
  g.restore(); gpush(x, y - 700 * k, 360 * k, 1.2); gpush(x - 230 * k, y + 20 * k, 160 * k, .9); gpush(x + 230 * k, y + 20 * k, 160 * k, .9); gpush(x, y - 120 * k, 300 * k, 1); }
function quern(g, x, y, k, rot) { g.save(); g.translate(x, y); g.scale(k, k); paint(g, ell(0, 30, 250, 70), '#fffdf2', '#dccfa8', 10, 2.4);
  paint(g, P2(q => { q.ellipse(0, 0, 170, 56, 0, 0, Math.PI); q.lineTo(-170, -50); q.ellipse(0, -50, 170, 56, 0, Math.PI, 0, true); q.closePath(); }), '#b9b4aa', '#7f7a70', 12, 2.8); paint(g, ell(0, -50, 170, 56), '#d2cdc2', '#9a958a', 10, 2.6);
  const hx = Math.cos(rot) * 120, hy = -50 + Math.sin(rot) * 38; paint(g, rect(hx - 10, hy - 90, 20, 92), '#8a5a34', '#5e3a1c', 4, 2.2); paint(g, ell(0, -50, 22, 9), '#5a564e', null, 0, 1.8); g.restore(); }
function scale2(g, x, y, k, tilt) { g.save(); g.translate(x, y); g.scale(k, k); const post = rect(-16, -520, 32, 520); leaf(g, post, [-16, -520, 32, 520], { lw: 2.4 }); const base = P2(q => { q.moveTo(-150, 0); q.quadraticCurveTo(0, -70, 150, 0); q.closePath(); }); leaf(g, base, [-150, -40, 300, 40], { lw: 2.4 });
  const L = [-Math.cos(tilt) * 400, -520 - Math.sin(tilt) * 400], R = [Math.cos(tilt) * 400, -520 + Math.sin(tilt) * 400];
  g.save(); g.translate(0, -520); g.rotate(tilt); const beam = rect(-410, -12, 820, 24); leaf(g, beam, [-410, -12, 820, 24], { lw: 2.4 }); g.restore(); paint(g, circ(0, -520, 26), VERM, VERM_D, 5, 2.2);
  for (const [P, side] of [[L, 0], [R, 1]]) { g.strokeStyle = '#8a5a14'; g.lineWidth = 4; g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(P[0] - 150, P[1] + 250); g.moveTo(P[0], P[1]); g.lineTo(P[0] + 150, P[1] + 250); g.stroke();
    if (side === 0) heap(g, P[0], P[1] + 252, 260, 150, 5); else plate(g, P[0], P[1] + 236, 1.15, 1);
    const pan = P2(q => { q.moveTo(P[0] - 170, P[1] + 250); q.quadraticCurveTo(P[0], P[1] + 330, P[0] + 170, P[1] + 250); q.closePath(); }); leaf(g, pan, [P[0] - 170, P[1] + 250, 340, 60], { lw: 2.4 }); }
  g.restore(); gpush(x, y - 520 * k, 200 * k, 1); }
// ------------------------------------------------------------------ places
function pillar(g, x, top = 40, bot = 840) { paint(g, rect(x - 38, top, 76, bot - top), '#fff6de', '#dcc08a', 12, 2.8); for (const y of [top - 4, bot - 40]) { const b = rect(x - 60, y, 120, 44); leaf(g, b, [x - 60, y, 120, 44], { lw: 2.4 }); }
  g.strokeStyle = 'rgba(120,80,20,.35)'; g.lineWidth = 2.4; for (const dx of [-14, 14]) { g.beginPath(); g.moveTo(x + dx, top + 50); g.lineTo(x + dx, bot - 50); g.stroke(); } gpush(x, top + 18, 90, .7); }
// the hall of the sacrifice. k scales it about (cx, 840) for close shots
function hallBG(g, tt, k = 1, cx = 960) { g.save(); g.translate(cx, 840); g.scale(k, k); g.translate(-cx, -840);
  const gr = g.createLinearGradient(0, -200, 0, 840); gr.addColorStop(0, '#ffcf70'); gr.addColorStop(1, '#fff3cc'); g.fillStyle = gr; g.fillRect(-1600, -1400, 5200, 2300);
  for (let x = -1060; x < 2900; x += 480) { paint(g, P2(q => { q.moveTo(x, 20); q.quadraticCurveTo(x + 240, 250, x + 480, 20); q.lineTo(x + 480, -60); q.lineTo(x, -60); q.closePath(); }), '#dc4a30', '#9c2414', 14, 2.8); pearlLine(g, catmull([[x + 30, 70], [x + 240, 164], [x + 450, 70]], 8), 30, 5); }
  paint(g, rect(-1600, -1400, 5200, 1350), '#c8321f', '#8e1e12', 14, 2.8);
  for (let x = -1060; x < 2900; x += 480) pillar(g, x);
  paint(g, rect(-1600, 840, 5200, 1400), '#f2c477', '#c08a36', 18, 2.8); g.strokeStyle = 'rgba(120,70,10,.3)'; g.lineWidth = 2.6; for (let i = -10; i < 28; i++) { g.beginPath(); g.moveTo(i * 160, 840); g.lineTo(i * 160 + (i * 160 - 960) * .5, 1400); g.stroke(); } for (const y of [904, 1000]) { g.beginPath(); g.moveTo(-1600, y); g.lineTo(3600, y); g.stroke(); }
  g.restore(); }
// the plain of Kurukshetra. dry 0 = green, 1 = famine
function plainBG(g, tt, dry = 0, o = {}) { skyW(g, mixHex('#57b6f2', '#ffa64a', dry), mixHex('#d4f0ff', '#ffe9b0', dry), 760); if (o.sun !== false) sun(g, o.sx ?? 1580, o.sy ?? 180, 86 + dry * 50);
  if (dry < .5) { cloud(g, 300 + tt * 8, 210, 320, 3); cloud(g, 1080 + tt * 5, 140, 260, 5); }
  hills(g, o.hy ?? 580, [mixHex('#9bd67a', '#e8bd7c', dry), mixHex('#5fa648', '#b5843e', dry)], 110, 4, -1400, 3000);
  const gy = o.gy ?? 760; paint(g, rect(-1400, gy, 4800, 1400), mixHex('#8fd06a', '#ecc98c', dry), mixHex('#4f9a3c', '#b08444', dry), 18, 2.8);
  const R = mulberry(9); if (dry > .5) { g.strokeStyle = 'rgba(120,80,30,.55)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = -300 + R() * 2500, y = gy + 30 + R() * 280; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + R() * 50, y + 14 * (R() - .5) * 2); g.lineTo(x + 70 + R() * 60, y + 30 + R() * 20); g.moveTo(x + 40, y + 6); g.lineTo(x + 30, y + 40); g.stroke(); } }
  else { g.strokeStyle = mixHex('#3f8a34', '#a8842e', dry); g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 40; i++) { const x = -300 + R() * 2500, y = gy + 40 + R() * 280; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * 9, y - 22); g.stroke(); } } } }
// inside the hut: a mud wall, a window, a bright doorway on the right
function hutIn(g, tt, o = {}) { const k = o.k || 1, cx = o.cx ?? 960; g.save(); g.translate(cx, 800); g.scale(k, k); g.translate(-cx, -800);
  paint(g, rect(-1600, -1400, 5200, 2200), '#fdeabf', '#dcb878', 22, 2.8); paint(g, rect(-1600, 640, 5200, 170), '#efc88c', '#c79a58', 10, 2.6); paint(g, rect(-1600, 590, 5200, 50), '#cf6a3e', '#96401e', 6, 2.4); pearlLine(g, [[-1500, 615], [3500, 615]], 44, 8); g.fillStyle = '#fff6dc'; for (let x = -1480; x < 3500; x += 88) { g.beginPath(); g.moveTo(x - 14, 632); g.lineTo(x, 598); g.lineTo(x + 14, 632); g.closePath(); g.fill(); }
  paint(g, rect(520, 392, 420, 20), '#8a5a34', '#5e3a1c', 5, 2.4); pot(g, 600, 392, .5); pot(g, 730, 392, .62, ['#d9a24a', '#a8742a']); pot(g, 860, 392, .5, ['#b8552e', '#7a3018']);
  g.strokeStyle = 'rgba(170,120,60,.22)'; g.lineWidth = 3; const R = mulberry(5); for (let i = 0; i < 30; i++) { const x = -400 + R() * 2700, y = -100 + R() * 640; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y + 8, x + 60 + R() * 40, y); g.stroke(); }
  const dx = o.doorX ?? 1600; paint(g, rect(dx - 26, 196, 352, 612), '#8a5a34', '#5e3a1c', 10, 2.8); const gr = g.createLinearGradient(0, 220, 0, 800); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(1, '#fff6d8'); g.fillStyle = gr; g.fillRect(dx, 222, 300, 580); g.strokeStyle = INK; g.lineWidth = 2.8; g.strokeRect(dx, 222, 300, 580);
  paint(g, rect(214, 226, 172, 150), '#8a5a34', '#5e3a1c', 8, 2.6); g.fillStyle = '#ffe9a8'; g.fillRect(230, 242, 140, 118); g.strokeStyle = INK; g.lineWidth = 2.2; g.strokeRect(230, 242, 140, 118);
  paint(g, rect(-1600, 800, 5200, 1400), '#d9a66a', '#a87840', 18, 2.8);
  pot(g, 90, 800, 1.1); pot(g, -70, 800, .8, ['#b8552e', '#7a3018']); g.restore(); }
