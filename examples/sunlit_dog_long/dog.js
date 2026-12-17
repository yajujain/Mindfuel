'use strict';
// "The King Who Would Not Leave His Dog": the dog, the snow mountains, small props and the extra kinds of figure. Loaded after figs.js and scenes.js.
Object.assign(KIND, {
  yudh: { skin: ['#dba470', '#a87244'], dhoti: ['#efe2bc', '#b9a271'], hair: ['#a9a9b4', '#6c6c78'], shawl: ['#e8862e', '#b05a12'], thread: true },
  yking: { skin: ['#dba470', '#a87244'], dhoti: ['#f6efe0', '#cfc4a6'], hair: ['#a9a9b4', '#6c6c78'], sash: ['#c8321f', '#8e1e12'], gold: true, crown: true },
  heir: { skin: ['#dfa878', '#aa7448'], dhoti: ['#4aa860', '#2c7a40'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#f7cb3a', '#c98f17'], gold: true },
  bhima: { skin: ['#d39a68', '#a06a3e'], dhoti: ['#c8643a', '#8e3e1c'], hair: ['#3a3640', '#1c1a22'], shawl: ['#efe2bc', '#b9a271'] },
  arjuna: { skin: ['#d7a06c', '#a26c40'], dhoti: ['#5f9fd8', '#3a6fa8'], hair: ['#3a3640', '#1c1a22'], shawl: ['#efe2bc', '#b9a271'] },
  nakula: { skin: ['#dfa878', '#aa7448'], dhoti: ['#6cb878', '#3f8650'], hair: ['#1d1a2e', '#0c0a18'], shawl: ['#efe2bc', '#b9a271'] },
  sahadeva: { skin: ['#dfa878', '#aa7448'], dhoti: ['#a07acc', '#6e4a9a'], hair: ['#1d1a2e', '#0c0a18'], shawl: ['#efe2bc', '#b9a271'] },
  draupadi: { skin: ['#d39a68', '#a06a3e'], dhoti: ['#d8507a', '#9a2c50'], blouse: ['#9a2c50', '#6a1836'], hair: ['#1d1a2e', '#0c0a18'], fem: true },
  indra: { skin: ['#e2a26e', '#ad7042'], dhoti: ['#3f8fd6', '#1f5fa0'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#f7cb3a', '#c98f17'], gold: true, crown: true },
  dharma: { skin: ['#e2a878', '#ad7648'], dhoti: ['#fbf6ea', '#cdc3aa'], hair: ['#f6f3ec', '#c4beb0'], beard: true, shawl: ['#f7cb3a', '#c98f17'], sash: ['#f7cb3a', '#c98f17'], gold: true },
});
const DC = ['#dba25c', '#9a6a30'], DD = ['#8a5a2c', '#5a3616'], DL = ['#f0cf9a', '#b88a4a'];
// the dog's head, centred on the skull. o: look, lookY, brow (worry), smile, tongue, closed, tilt
function dhead(g, hx, hy, gd, o) { g.save(); g.translate(hx, hy); g.rotate(o.tilt || 0); const lx = o.look ?? .6, ly = o.lookY ?? 0, br = o.brow ?? 0;
  const F = (p, box, c = DC, lw = 2.6, rim = 9) => gd ? leaf(g, p, box, { lw }) : paint(g, p, c[0], c[1], rim, lw);
  F(ell(-34, -34, 22, 40, .55), [-70, -80, 70, 90], DD, 2.2, 5);
  F(circ(0, 0, 62), [-62, -62, 124, 124]);
  F(ell(58, 16, 50, 33, -.06), [4, -20, 108, 72], DL, 2.4, 7);
  paint(g, ell(100, 4, 15, 12), '#2a1a14', null, 0, 1.6);
  if (o.tongue) paint(g, ell(66, 50, 13, 20, .1), '#f08a9a', '#c05068', 3, 2);
  g.strokeStyle = INK; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, 36 - (o.smile ?? .4) * 5); g.quadraticCurveTo(66, 40 + (o.smile ?? .4) * 9, 98, 28); g.stroke();
  F(P2(q => { q.moveTo(-30, -56); q.quadraticCurveTo(-92, -30, -62, 46); q.quadraticCurveTo(-22, 22, -4, -46); q.closePath(); }), [-92, -56, 90, 104], DD, 2.4, 6);
  if (o.closed) { g.strokeStyle = INK; g.lineWidth = 4.4; g.beginPath(); g.arc(20, -12, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { paint(g, ell(20, -16, 17, 17 + (o.wide ?? 0) * 3), '#fffaf0', '#e6dcc8', 2, 2); g.fillStyle = '#2a1608'; g.beginPath(); g.arc(20 + lx * 5, -16 + ly * 5, 10.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(24 + lx * 5, -21 + ly * 5, 3.6, 0, TAU); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -38 + br * 7); g.quadraticCurveTo(20, -46, 40, -38 - br * 7); g.stroke();
  g.restore(); }
// o: x, y (ground), s, flip, pose 'walk' | 'sit', t (clock), walk 0..1, wag 0..1, gold 0/1, and the head options. About 330 wide and 330 tall (walking) at s = 1.
function dog(g, o) { const s = o.s || 1, fx = o.flip ? -1 : 1, gd = o.gold ? 1 : 0, t = o.t || 0, wk = o.walk ?? 0, wag = Math.sin(t * 15) * (o.wag ?? 0) * 34;
  const F = (p, box, c = DC, lw = 2.6, rim = 10) => gd ? leaf(g, p, box, { lw }) : paint(g, p, c[0], c[1], rim, lw);
  g.save(); g.translate(o.x, o.y); g.scale(fx * s, s);
  if (o.pose === 'sit') {
    const tp = catmull([[-100, -28], [-180, -22], [-236 + wag * .4, -58 - Math.abs(wag) * .5]], 5); F(tubePath(tp, tp.map((_, i) => 26 - i * .8)), [-260, -100, 180, 100], DC, 2.4, 6);
    F(ell(-36, -74, 98, 74), [-134, -148, 196, 148]); F(ell(26, -14, 52, 17), [-26, -31, 104, 34], DL, 2.2, 5);
    F(P2(q => { q.moveTo(-70, -110); q.bezierCurveTo(-70, -200, -20, -262, 30, -280); q.lineTo(104, -262); q.bezierCurveTo(118, -200, 110, -150, 100, -100); q.quadraticCurveTo(10, -70, -70, -110); q.closePath(); }), [-72, -282, 192, 200]);
    if (!gd) paint(g, ell(64, -170, 30, 62, .08), DL[0], null, 0, 0);
    for (const x of [52, 84]) { const pts = [[x, -170], [x + 4, -84], [x + 6, -14]]; F(tubePath(pts, [25, 21, 17]), [x - 30, -190, 70, 190], DC, 2.2, 6); F(ell(x + 14, -10, 26, 12), [x - 12, -22, 52, 24], DL, 2, 4); }
    dhead(g, 78, -312, gd, o); g.restore(); if (gd) gpush(o.x + fx * s * 30, o.y - s * 200, 260 * s, 1.3); return; }
  const bob = Math.sin(t * 12) * 5 * wk;
  const tp = catmull([[-140, -160 + bob], [-200, -210 + bob], [-222 + wag, -288 + bob]], 5); F(tubePath(tp, tp.map((_, i) => 25 - i * .9)), [-270, -300, 150, 160], DC, 2.4, 6);
  const leg = (x, ph, c) => { const w = Math.sin(t * 12 + ph) * 30 * wk, pts = [[x, -110 + bob], [x + w * .5, -54], [x + w, -14]]; F(tubePath(pts, [25, 20, 16]), [x - 60, -130, 130, 130], c, 2.2, 6); F(ell(x + w + 10, -10, 25, 12), [x + w - 16, -22, 52, 24], DL, 2, 4); };
  leg(-124, 0, DD); leg(66, Math.PI, DD);
  F(P2(q => { q.moveTo(-160, -150 + bob); q.bezierCurveTo(-150, -216 + bob, 60, -222 + bob, 120, -250 + bob); q.lineTo(170, -200 + bob); q.bezierCurveTo(160, -110 + bob, 80, -84 + bob, 0, -92 + bob); q.bezierCurveTo(-80, -84 + bob, -164, -96 + bob, -160, -150 + bob); q.closePath(); }), [-164, -252, 336, 170]);
  if (!gd) paint(g, ell(90, -128 + bob, 44, 26, -.2), DL[0], null, 0, 0);
  leg(-92, Math.PI, DC); leg(98, 0, DC);
  dhead(g, 168, -262 + bob, gd, o); g.restore(); if (gd) gpush(o.x + fx * s * 40, o.y - s * 170, 260 * s, 1.3); }
// ------------------------------------------------------------------ the Himalayas
function peaks(g, gy, list) { for (const [x, w, h] of list) {
    paint(g, P2(q => { q.moveTo(x - w / 2, gy + 10); q.lineTo(x - w * .08, gy - h); q.quadraticCurveTo(x, gy - h - 24, x + w * .1, gy - h + 12); q.lineTo(x + w / 2, gy + 10); q.closePath(); }), '#a9c4ee', '#6f92cc', 16, 2.8);
    paint(g, P2(q => { q.moveTo(x - w * .2, gy - h * .6); q.lineTo(x - w * .08, gy - h); q.quadraticCurveTo(x, gy - h - 24, x + w * .1, gy - h + 12); q.lineTo(x + w * .25, gy - h * .56); q.lineTo(x + w * .12, gy - h * .68); q.lineTo(x + w * .02, gy - h * .52); q.lineTo(x - w * .1, gy - h * .7); q.closePath(); }), '#ffffff', '#d6e6f8', 8, 2.2); } }
// o: k, cx (scale about the ground), glow 0..1 (a golden sky), sun, gx/gy (where the golden rays come from)
function mtnBG(g, tt, o = {}) { const k = o.k || 1, cx = o.cx ?? 960, gl = o.glow || 0; g.save(); g.translate(cx, 830); g.scale(k, k); g.translate(-cx, -830);
  skyW(g, mixHex('#4aa8f0', '#ffd766', gl), mixHex('#e6f5ff', '#fff3c4', gl), 800);
  if (gl > .05) { rays(g, o.gx ?? 1400, o.gy ?? 300, 2600, 16, tt * .2, `rgba(255,255,255,${.4 * gl})`); rays(g, o.gx ?? 1400, o.gy ?? 300, 2600, 16, -tt * .15 + .2, `rgba(255,190,70,${.28 * gl})`); }
  else if (o.sun !== false) sun(g, o.sx ?? 1560, 170, 80);
  if (gl < .5) { cloud(g, 260 + tt * 8, 230, 320, 3); cloud(g, 1060 + tt * 5, 150, 260, 5); }
  peaks(g, 800, [[-620, 1100, 500], [180, 1000, 620], [1000, 1200, 540], [1780, 1000, 660], [2600, 1100, 520]]);
  paint(g, rect(-1400, 800, 4800, 1400), '#f6fbff', '#c4d8ee', 18, 2.8);
  g.strokeStyle = 'rgba(130,165,210,.5)'; g.lineWidth = 4; g.lineCap = 'round'; const R = mulberry(9); for (let i = 0; i < 26; i++) { const x = -300 + R() * 2500, y = 850 + R() * 260, w = 60 + R() * 90; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 12, x + w, y); g.stroke(); }
  g.restore(); }
function snow(g, tt, n = 60, wind = 0) { const R = mulberry(21), md = (v, m) => ((v % m) + m) % m; g.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < n; i++) { const x = md(R() * 2600 + tt * wind * (.6 + R()), 2600) - 340, y = md(tt * (130 + R() * 150) + R() * 1400, 1400) - 160, r = 4 + R() * 7; g.beginPath(); g.arc(x + Math.sin(tt * 2 + i) * 14, y, r, 0, TAU); g.fill(); } }
function gusts(g, tt, n = 7) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 8; g.lineCap = 'round'; const R = mulberry(5); for (let i = 0; i < n; i++) { const y = 200 + R() * 700, sp = 900 + R() * 700, x = 2300 - ((tt * sp + R() * 3000) % 3000), w = 200 + R() * 240; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - w / 2, y - 22, x - w, y + 6); g.stroke(); } }
function prints(g, x0, x1, y, k = 1, paw = false) { g.fillStyle = 'rgba(110,150,205,.75)'; for (let x = x0, i = 0; x < x1; x += (paw ? 74 : 120) * k, i++) { const yy = y + (i % 2) * (paw ? 22 : 34) * k; if (paw) { g.beginPath(); g.ellipse(x, yy, 15 * k, 11 * k, 0, 0, TAU); g.fill(); for (const d of [-1, 0, 1]) { g.beginPath(); g.arc(x + 18 * k, yy + d * 11 * k, 5.5 * k, 0, TAU); g.fill(); } } else { g.beginPath(); g.ellipse(x, yy, 34 * k, 14 * k, 0, 0, TAU); g.fill(); } } }
function crownObj(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); const cr = P2(q => { q.moveTo(-61, 30); q.lineTo(-67, -32); q.lineTo(-37, -6); q.lineTo(-19, -68); q.lineTo(0, -16); q.lineTo(19, -68); q.lineTo(37, -6); q.lineTo(67, -32); q.lineTo(61, 30); q.quadraticCurveTo(0, 10, -61, 30); q.closePath(); }); leaf(g, cr, [-69, -70, 138, 104], { lw: 2.6 }); paint(g, circ(0, 6, 8), VERM, VERM_D, 2.5, 1.8); g.restore(); gpush(x, y, 120 * k, 1.2); }
function throne(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); const back = P2(q => { q.moveTo(-150, -180); q.lineTo(-150, -520); q.quadraticCurveTo(0, -640, 150, -520); q.lineTo(150, -180); q.closePath(); }); leaf(g, back, [-150, -640, 300, 460], { lw: 2.8 }); paint(g, P2(q => { q.moveTo(-112, -190); q.lineTo(-112, -500); q.quadraticCurveTo(0, -590, 112, -500); q.lineTo(112, -190); q.closePath(); }), VERM, VERM_D, 10, 2.4);
  const seat = rect(-190, -180, 380, 60); leaf(g, seat, [-190, -180, 380, 60], { lw: 2.6 }); paint(g, rect(-170, -120, 340, 120), '#f6dfae', '#cfae72', 10, 2.6); g.restore(); gpush(x, y - 400 * k, 260 * k, 1); }
function river(g, y, tt, h = 80) { paint(g, rect(-1500, y, 5000, h), '#6fc3f2', '#3a8fd0', 10, 2.6); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.lineCap = 'round'; const R = mulberry(12); for (let i = 0; i < 34; i++) { const x = -1400 + ((R() * 4800 + tt * 60) % 4800), yy = y + 14 + R() * (h - 28); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 50 + R() * 50, yy); g.stroke(); } }
function roadBG(g, tt, o = {}) { plainBG(g, tt, 0, { gy: 800 }); if (o.px !== null) palace(g, o.px ?? 380, 800, o.pk ?? .85); if (o.tx != null) tree(g, o.tx, 830, 1.3, 4); paint(g, rect(-1500, 880, 5000, 150), '#f0d49a', '#c9a468', 12, 2.6); }
