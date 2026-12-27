'use strict';
// "The Princess Who Followed Death" (Savitri and Satyavan): extra kinds of figure, props and places. Loaded after figs.js and scenes.js.
// Yama is drawn as a calm crowned king with a halo of gold leaf and a golden noose: dignified, never frightening or comic.
Object.assign(KIND, {
  sav: { skin: ['#dfa878', '#aa7448'], dhoti: ['#e8548a', '#a82c5c'], blouse: ['#f7cb3a', '#c98f17'], hair: ['#1d1a2e', '#0c0a18'], fem: true, gold: true },
  savf: { skin: ['#dfa878', '#aa7448'], dhoti: ['#e0432c', '#a02414'], blouse: ['#b88a52', '#84582a'], hair: ['#1d1a2e', '#0c0a18'], fem: true },
  saty: { skin: ['#d7a06c', '#a26c40'], dhoti: ['#efe2bc', '#b9a271'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#4aa860', '#2c7a40'] },
  dyu: { skin: ['#d7a473', '#a5724a'], dhoti: ['#f29a3a', '#b9661a'], hair: ['#f6f3ec', '#c4beb0'], beard: true, shawl: ['#f6e3b0', '#c9ae6c'] },
  yama: { skin: ['#6f8fc4', '#3f5c94'], dhoti: ['#d8321f', '#8e1e12'], hair: ['#1d1a2e', '#0c0a18'], shawl: ['#b0241a', '#74120c'], sash: ['#f7cb3a', '#c98f17'], gold: true, crown: true },
});
function forestBG(g, tt, o = {}) { const k = o.k || 1, cx = o.cx ?? 960; g.save(); g.translate(cx, 830); g.scale(k, k); g.translate(-cx, -830);
  plainBG(g, tt, 0, { gy: 800, sun: o.sun === true, hy: 640 });
  for (const [x, sc, sd] of (o.trees || [[-560, 1.5, 2], [-80, 1.7, 3], [430, 1.35, 5], [1500, 1.45, 4], [1990, 1.75, 6], [2480, 1.5, 7]])) tree(g, x, 850, sc, sd);
  if (o.hut != null) hut(g, o.hut, 850, o.hk ?? 1.5); g.restore(); }
function glowBG(g, tt, x = 960, y = 400) { skyW(g, '#ffd766', '#fff3c4'); rays(g, x, y, 2400, 16, tt * .2, 'rgba(255,255,255,.42)'); rays(g, x, y, 2400, 16, -tt * .15 + .2, 'rgba(255,190,70,.3)'); }
// the road to the south: a wide violet and gold evening, bright enough to read on a phone. sc scrolls the ground as they walk.
function duskBG(g, tt, o = {}) { const k = o.k || 1, cx = o.cx ?? 960, sc = o.sc || 0; g.save(); g.translate(cx, 830); g.scale(k, k); g.translate(-cx, -830);
  skyW(g, '#8a6ad8', '#ffd9a0', 820); rays(g, 1500, 640, 2600, 14, tt * .05, 'rgba(255,240,200,.22)');
  paint(g, circ(1500, 640, 170), '#fff4cf', '#ffd98a', 18, 2.4); gpush(1500, 640, 400, .8);
  cloud(g, 300 + tt * 6, 250, 420, 3); cloud(g, 1150 + tt * 4, 170, 320, 5);
  hills(g, 700, ['#b79be6', '#7a5cc0'], 120, 6, -1500, 3200); hills(g, 790, ['#d9b8ee', '#9a78cc'], 70, 9, -1500, 3200);
  paint(g, rect(-1500, 830, 5000, 1400), '#f2d7a6', '#c79e6a', 18, 2.8);
  paint(g, rect(-1500, 900, 5000, 120), '#fbe9c4', '#dcbc86', 10, 2.4);
  const R = mulberry(14), md = (v, m) => ((v % m) + m) % m; g.fillStyle = 'rgba(150,110,70,.5)'; for (let i = 0; i < 30; i++) { const x = md(R() * 3400 - sc * 220, 3400) - 700, y = 850 + R() * 220, w = 14 + R() * 26; g.beginPath(); g.ellipse(x, y, w, w * .4, 0, 0, TAU); g.fill(); }
  g.restore(); }
function nightForest(g, tt, o = {}) { skyW(g, '#27358c', '#9a86de', 900); const R = mulberry(21); for (let i = 0; i < 70; i++) { const x = -300 + R() * 2600, y = -100 + R() * 620, k = 3 + R() * 5; g.fillStyle = `rgba(255,250,225,${.6 + .35 * Math.sin(tt * 3 + i)})`; g.beginPath(); g.arc(x, y, k, 0, TAU); g.fill(); }
  const mx = o.mx ?? 420, my = o.my ?? 220; paint(g, circ(mx, my, 110), '#fffbe6', '#ffe9a8', 14, 2.4); gpush(mx, my, 300, 1);
  hills(g, 660, ['#5670b8', '#32488a'], 110, 4, -1500, 3200); paint(g, rect(-1500, 800, 5000, 1400), '#6f9a78', '#3f6a50', 18, 2.8);
  for (const [x, sc, sd] of [[-300, 1.5, 2], [1800, 1.6, 4], [2400, 1.5, 7]]) tree(g, x, 850, sc, sd);
  if (o.hut != null) { hut(g, o.hut, 850, o.hk ?? 1.5); const hk = o.hk ?? 1.5, gr = g.createRadialGradient(o.hut, 850 - 60 * hk, 10, o.hut, 850 - 60 * hk, 420 * hk); gr.addColorStop(0, 'rgba(255,214,120,.75)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.fillRect(o.hut - 1400, -700, 2800, 2600); paint(g, rect(o.hut - 34 * hk, 850 - 112 * hk, 68 * hk, 112 * hk), '#ffe08a', '#f0a83a', 6, 2.4); } }
function axe(g, x, y, rot = 0, k = 1) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); paint(g, rect(-9, -190, 18, 230), '#9a6a40', '#5e3a1c', 4, 2.4);
  paint(g, P2(q => { q.moveTo(6, -186); q.lineTo(92, -212); q.quadraticCurveTo(112, -150, 92, -96); q.lineTo(6, -122); q.closePath(); }), '#d7dde6', '#8a94a4', 7, 2.6); g.restore(); }
function logs(g, x, y, k = 1) { for (const [dx, dy] of [[-70, 0], [0, 0], [70, 0], [-35, -44], [35, -44], [0, -88]]) { paint(g, rect(x + (dx - 62) * k, y + (dy - 44) * k, 124 * k, 44 * k), '#b07a48', '#74481f', 6, 2.4); paint(g, ell(x + (dx + 62) * k, y + (dy - 22) * k, 12 * k, 22 * k), '#e6c48a', '#b08a4a', 3, 2); } }
function chips(g, x, y, t, n = 5) { const R = mulberry(8); for (let i = 0; i < n; i++) { const a = -1.2 - R() * 1.2, v = 200 + R() * 240, u = (t * 1.6 + R()) % 1, px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 420 * u * u; paint(g, rect(px - 9, py - 5, 18, 10), '#e6c48a', '#b08a4a', 2, 1.6); } }
// a soft golden light: the life Yama carries. r radius
function orb(g, x, y, r, t) { const gr = g.createRadialGradient(x, y, 2, x, y, r * 3.2); gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(.25, 'rgba(255,236,150,.9)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3.2, 0, TAU); g.fill();
  const p = P2(q => star8(q, x, y, r * (1 + .12 * Math.sin(t * 6)), .5, t * .7, 8)); leaf(g, p, [x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4], { lw: 1.6, rimW: 2 }); paint(g, circ(x, y, r * .45), '#fffdf0', '#ffe9a8', 2, 1.4); gpush(x, y, r * 5, 1.5); }
// the noose in a hand at (hx, hy). open 0..1 (the loop loosens and the light leaves). Returns the centre of the loop.
function noose(g, hx, hy, k = 1, open = 0, lit = 1, t = 0) { const cx = hx + 6 * k, cy = hy + (96 + open * 30) * k, rx = (40 + open * 30) * k, ry = (62 + open * 12) * k;
  for (const [col, w] of [[INK, 15 * k], ['#f7cb3a', 9.5 * k]]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy - 6 * k); g.lineTo(cx, cy - ry); g.stroke(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke(); }
  paint(g, circ(cx, cy - ry, 11 * k), '#f7cb3a', '#c98f17', 2.5, 2); if (lit > 0) orb(g, cx, cy, 24 * k * lit, t); return [cx, cy]; }
function crownObj(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); const cr = P2(q => { q.moveTo(-61, 30); q.lineTo(-67, -32); q.lineTo(-37, -6); q.lineTo(-19, -68); q.lineTo(0, -16); q.lineTo(19, -68); q.lineTo(37, -6); q.lineTo(67, -32); q.lineTo(61, 30); q.quadraticCurveTo(0, 10, -61, 30); q.closePath(); }); leaf(g, cr, [-69, -70, 138, 104], { lw: 2.6 }); paint(g, circ(0, 6, 8), VERM, VERM_D, 2.5, 1.8); g.restore(); gpush(x, y, 120 * k, 1.2); }
function throne(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); const back = P2(q => { q.moveTo(-150, -180); q.lineTo(-150, -520); q.quadraticCurveTo(0, -640, 150, -520); q.lineTo(150, -180); q.closePath(); }); leaf(g, back, [-150, -640, 300, 460], { lw: 2.8 }); paint(g, P2(q => { q.moveTo(-112, -190); q.lineTo(-112, -500); q.quadraticCurveTo(0, -590, 112, -500); q.lineTo(112, -190); q.closePath(); }), VERM, VERM_D, 10, 2.4);
  const seat = rect(-190, -180, 380, 60); leaf(g, seat, [-190, -180, 380, 60], { lw: 2.6 }); paint(g, rect(-170, -120, 340, 120), '#f6dfae', '#cfae72', 10, 2.6); g.restore(); gpush(x, y - 400 * k, 260 * k, 1); }
function roadBG(g, tt, o = {}) { plainBG(g, tt, 0, { gy: 800 }); if (o.px !== null) palace(g, o.px ?? 380, 800, o.pk ?? .85); if (o.tx != null) tree(g, o.tx, 830, 1.3, 4); paint(g, rect(-1500, 880, 5000, 150), '#f0d49a', '#c9a468', 12, 2.6); }
function leavesFall(g, tt, n = 14, sd = 6) { const R = mulberry(sd); for (let i = 0; i < n; i++) { const x = R() * 2200 - 140, sp = 90 + R() * 90, y = ((tt * sp + R() * 1200) % 1200) - 80, a = tt * (1 + R()) + i; paint(g, ell(x + Math.sin(tt * 1.2 + i) * 50, y, 20, 9, a), i % 2 ? '#e8b84a' : '#7cc46a', '#8a6a1e', 2.5, 1.6); } }
