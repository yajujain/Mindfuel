'use strict';
// "The Boy Who Held Up a Mountain" (Krishna lifts Govardhana hill; Bhagavata Purana 10.24-25): the figures, the cows, the hill, the storm and the places.
// Loaded after figs.js and scenes.js. World is 1920 x 1080; places are painted wider so the camera can move.
Object.assign(KIND, {
  krishna: { skin: ['#5b9fe6', '#2f68b4'], dhoti: ['#f7cb3a', '#c98f17'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#e0683c', '#a63e1c'], gold: true },
  nanda: { skin: ['#d7a06c', '#a26c40'], dhoti: ['#f6efe0', '#cfc4a6'], hair: ['#dcd8d0', '#a8a498'], beard: true, shawl: ['#4aa860', '#2c7a40'] },
  yashoda: { skin: ['#dba470', '#a87244'], dhoti: ['#e0683c', '#a63e1c'], blouse: ['#b8482a', '#822c14'], hair: ['#1d1a2e', '#0c0a18'], fem: true, gold: true },
  gopa: { skin: ['#cf9560', '#9a663a'], dhoti: ['#efe6d0', '#bfb292'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#3f8fd6', '#1f5fa0'] },
  gopa2: { skin: ['#d39a68', '#a06a3e'], dhoti: ['#f2c477', '#c08a36'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#c8321f', '#8e1e12'] },
  gopi: { skin: ['#dba470', '#a87244'], dhoti: ['#3fa596', '#237468'], blouse: ['#2c8478', '#1a5a50'], hair: ['#1d1a2e', '#0c0a18'], fem: true },
  gopi2: { skin: ['#d39a68', '#a06a3e'], dhoti: ['#d8507a', '#9a2c50'], blouse: ['#9a2c50', '#6a1836'], hair: ['#1d1a2e', '#0c0a18'], fem: true },
  elder: { skin: ['#d7a473', '#a5724a'], dhoti: ['#f29a3a', '#b9661a'], hair: ['#f6f3ec', '#c4beb0'], beard: true, shawl: ['#f6e3b0', '#c9ae6c'] },
  elder2: { skin: ['#cf9864', '#9c6a40'], dhoti: ['#fbf0c8', '#d0bc84'], hair: ['#a9a9b4', '#6c6c78'], beard: true, shawl: ['#c8452e', '#8e2414'] },
  kid: { skin: ['#d7a06c', '#a26c40'], dhoti: ['#e6d3a8', '#b49c68'], hair: ['#1d1a2e', '#0c0a18'] },
  girl: { skin: ['#dba470', '#a87244'], dhoti: ['#f2a03a', '#b9661a'], blouse: ['#c8452e', '#8e2414'], hair: ['#1d1a2e', '#0c0a18'], fem: true },
  indra: { skin: ['#e2a26e', '#ad7042'], dhoti: ['#3f8fd6', '#1f5fa0'], hair: ['#1d1a2e', '#0c0a18'], sash: ['#f7cb3a', '#c98f17'], gold: true, crown: true },
});
const KS = .56, HD = 1.6;
const mixH = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(lerp((A >> s) & 255, (B >> s) & 255, t)).toString(16).padStart(2, '0')).join(''); };
// Krishna as a boy of seven: blue skin, yellow cloth, a peacock feather in his hair. Serene, never comic. Same options as hero().
function kr(g, o) { const s = o.s ?? KS, fx = o.flip ? -1 : 1, r = hero(g, Object.assign({ kind: 'krishna', head: HD }, o, { s }));
  g.save(); g.translate(o.x, o.y); g.scale(fx * s, s); if (o.lean) g.rotate(o.lean); if (o.sit) g.translate(0, 190); g.translate(0, -470); g.scale(HD, HD); g.translate(0, 470);
  g.translate(-26, -602); g.rotate(-.42); g.strokeStyle = '#2f7a3c'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 6); g.lineTo(0, -40); g.stroke();
  paint(g, ell(0, -54, 20, 30), '#3fb36a', '#1f7a40', 5, 2); paint(g, ell(0, -50, 12, 19), '#2c7fd6', '#1a4f9a', 3, 1.6); paint(g, ell(0, -47, 6, 9), '#1d1a5e', null, 0, 1.2);
  g.restore(); return r; }
// a white cow. o: x, y (ground), s, flip, t, walk 0..1, down 0..1 (head lowered), shiver, garland, closed, col. About 420 wide and 340 tall at s = 1, facing right.
function cow(g, o) { const s = o.s || 1, fx = o.flip ? -1 : 1, t = o.t || 0, wk = o.walk || 0, hd = o.down || 0, C = o.col || ['#fffaf0', '#d8ccb0'], bob = Math.sin(t * 10) * 4 * wk;
  g.save(); g.translate(o.x + (o.shiver ? Math.sin(t * 46) * 3 : 0), o.y); g.scale(fx * s, s);
  const tl = [[-178, -236 + bob], [-214, -160], [-204 + Math.sin(t * 3) * 10, -78]]; paint(g, tubePath(tl, [11, 9, 7]), C[0], C[1], 3, 2); paint(g, ell(tl[2][0], tl[2][1] + 14, 12, 22), '#6a5236', '#3a2a18', 3, 1.8);
  const leg = (x, ph, far) => { const w = Math.sin(t * 10 + ph) * 26 * wk, pts = [[x, -150 + bob], [x + w * .5, -76], [x + w, -14]]; paint(g, tubePath(pts, [27, 22, 18]), far ? '#ebe2cc' : C[0], C[1], 5, 2.2); paint(g, ell(x + w + 3, -9, 21, 11), '#5a4630', '#3a2a18', 2, 2); };
  leg(-136, 0, 1); leg(84, Math.PI, 1);
  paint(g, ell(74, -288 + bob, 54, 36), C[0], C[1], 8, 2.4);
  paint(g, ell(-24, -212 + bob, 176, 90), C[0], C[1], 14, 2.6); paint(g, ell(-80, -236 + bob, 50, 32, .3), '#e2b47c', null, 0, 1.2); paint(g, ell(30, -178 + bob, 30, 20, -.2), '#e2b47c', null, 0, 1.2);
  leg(-104, Math.PI, 0); leg(118, 0, 0);
  const hx = 196, hy = -302 + bob + hd * 190, nk = [[112, -250 + bob], [158, (-270 + bob + hy) / 2 + 10], [hx - 14, hy + 12]]; paint(g, tubePath(nk, [62, 50, 42]), C[0], C[1], 8, 2.4);
  if (o.garland) for (let i = 0; i < 7; i++) { const a = -.5 + i * .34; paint(g, circ(128 + Math.cos(a) * 14 + i * 5, -214 + bob + Math.sin(a) * 30 + i * 3, 11), i % 2 ? '#ffb02e' : '#ff7a3a', '#c8541a', 2, 1.4); }
  g.save(); g.translate(hx, hy); g.rotate(hd * .75);
  paint(g, ell(-34, -26, 28, 13, -.5), '#f2dcc0', C[1], 3, 2);
  for (const d of [0, 1]) { const hp = [[-10 + d * 22, -40], [-4 + d * 26, -70], [16 + d * 22, -86]]; paint(g, tubePath(hp, [10, 8, 4]), '#eadba8', '#b09a60', 2, 2); }
  paint(g, ell(20, 0, 60, 44, .25), C[0], C[1], 9, 2.6); paint(g, ell(60, 20, 31, 25, .25), '#f6bcb2', '#c88078', 4, 2.2);
  g.fillStyle = '#7a3a34'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(68 + d * 9, 18 + d * 3, 3.6, 5, 0, 0, TAU); g.fill(); }
  if (o.closed) { g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(12, -10, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { paint(g, ell(12, -14, 12, 14), '#fffaf0', '#e6dcc8', 2, 2); g.fillStyle = '#2a1608'; g.beginPath(); g.arc(14, -12, 8, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(17, -16, 2.8, 0, TAU); g.fill(); }
  g.restore(); g.restore(); }
// Govardhana hill. (cx, by) is the middle of its base; 1520 wide and about 560 tall at k = 1. o.lift draws the earth underneath (75 k deep at the middle).
function hillG(g, cx, by, k = 1, o = {}) { g.save(); g.translate(cx, by); g.scale(k, k);
  if (o.lift) { paint(g, P2(q => { q.moveTo(-756, -6); q.quadraticCurveTo(0, 156, 756, -6); q.closePath(); }), '#b07a44', '#6a4420', 16, 2.8);
    g.strokeStyle = 'rgba(70,40,14,.6)'; g.lineWidth = 5; g.lineCap = 'round'; const R = mulberry(8); for (let i = 0; i < 13; i++) { const x = -640 + i * 106 + R() * 30, y = 2 * (1 - (x + 756) / 1512) * ((x + 756) / 1512) * 162 - 12; g.beginPath(); g.moveTo(x, y - 14); g.quadraticCurveTo(x + 10, y + 6, x - 6 + R() * 20, y + 20 + R() * 26); g.stroke(); } }
  const body = P2(q => { q.moveTo(-760, 0); q.bezierCurveTo(-700, -200, -520, -330, -380, -360); q.quadraticCurveTo(-300, -470, -160, -470); q.quadraticCurveTo(-60, -565, 60, -520); q.quadraticCurveTo(170, -540, 260, -420); q.bezierCurveTo(420, -400, 640, -250, 760, 0); q.closePath(); });
  paint(g, body, '#62b85e', '#2f7f3e', 20, 2.8);
  g.save(); g.clip(body); g.fillStyle = 'rgba(160,225,120,.55)'; g.beginPath(); g.ellipse(-200, -330, 300, 110, -.3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(330, -250, 230, 80, .5, 0, TAU); g.fill();
  g.fillStyle = 'rgba(30,100,50,.25)'; g.beginPath(); g.ellipse(80, -60, 620, 90, 0, 0, TAU); g.fill(); g.restore();
  for (const [x, y, rx, ry] of [[-420, -150, 110, 36], [300, -120, 130, 40], [-60, -300, 90, 30], [520, -40, 90, 30], [-600, -40, 70, 26]]) paint(g, ell(x, y, rx, ry), '#c4c0b2', '#858074', 6, 2.2);
  g.strokeStyle = '#bfe6ff'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, -330); g.quadraticCurveTo(70, -200, 50, -30); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(34, -320); g.quadraticCurveTo(62, -200, 44, -40); g.moveTo(50, -300); g.quadraticCurveTo(80, -190, 58, -60); g.stroke();
  for (const [x, y, sc, sd] of [[-520, -170, .3, 2], [-250, -360, .32, 3], [180, -440, .3, 5], [460, -210, .34, 4], [-80, -160, .28, 6], [620, -60, .26, 7]]) tree(g, x, y, sc, sd);
  g.strokeStyle = '#2f7f3e'; g.lineWidth = 5; const R2 = mulberry(4); for (let i = 0; i < 22; i++) { const x = -640 + R2() * 1280, y = -30 - R2() * 250 * (1 - Math.abs(x) / 800); for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * 9, y - 20); g.stroke(); } }
  g.restore(); }
function dcloud(g, cx, cy, w, sd = 1, c = ['#56649f', '#333f78']) { const R = mulberry(sd), n = 5; const p = P2(q => { q.moveTo(cx - w / 2, cy); for (let i = 0; i < n; i++) { const x = cx - w / 2 + (i + .5) * w / n; q.arc(x, cy - Math.sin((i + .5) / n * Math.PI) * w * .1, w / n * (.62 + R() * .16), Math.PI, 0); } q.lineTo(cx + w / 2, cy); q.closePath(); }); paint(g, p, c[0], c[1], 12, 2.4); }
// the storm clouds along the top of the frame. dk 0..1 mixes white clouds to storm clouds
function stormClouds(g, t, y = 150, dk = 1, dx = 0) { for (let i = 0; i < 8; i++) { const a = i % 2 ? ['#4c5a96', '#2c376e'] : ['#6170ac', '#3a4780']; dcloud(g, -700 + i * 480 + Math.sin(t * .6 + i) * 40 + dx, y + (i % 2) * 70, 640, 3 + i, [mixHex('#ffffff', a[0], dk), mixHex('#d6e8f6', a[1], dk)]); } }
function stormBG(g, t, o = {}) { const n = o.night || 0, s = o.sun || 0; skyW(g, mixH(mixH('#2b3a86', '#141a4e', n), '#57b6f2', s), mixH(mixH('#8196da', '#3e4c92', n), '#d4f0ff', s), 800);
  hills(g, o.hy ?? 600, [mixH(mixH('#5d8d7c', '#2c4a5a', n), '#9bd67a', s), mixH(mixH('#33604f', '#1a3040', n), '#5fa648', s)], 110, 4, -1400, 3000);
  paint(g, rect(-1400, 800, 4800, 1400), mixH(mixH('#63a070', '#2f5a50', n), '#8fd06a', s), mixH(mixH('#2f6a48', '#183a34', n), '#4f9a3c', s), 18, 2.8); }
function bolt(g, x, y0, y1, sd = 1) { const R = mulberry(sd), pts = [[x, y0]]; let px = x; const n = 6; for (let i = 1; i <= n; i++) { px += (R() - .5) * 190; pts.push([px, y0 + (y1 - y0) * i / n]); }
  paint(g, tubePath(pts, pts.map((_, i) => 24 - i * 2.6)), '#fffbe0', '#ffd23a', 4, 1.8); gpush(x, (y0 + y1) / 2, 420, 1.5); }
// rain as slanted streaks over the whole place. o.clip: a Path2D (evenodd) the rain is kept inside. o.hail adds hailstones
function rain(g, t, n = 120, o = {}) { const R = mulberry(o.sd || 33), md = (v, m) => ((v % m) + m) % m; g.save(); if (o.clip) g.clip(o.clip, 'evenodd'); g.strokeStyle = `rgba(228,240,255,${o.a ?? .8})`; g.lineWidth = o.w || 5; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const x = md(R() * 3600 - t * 320 * (.6 + R()), 3600) - 800, y = md(t * (1500 + R() * 900) + R() * 1700, 1700) - 300, len = 70 + R() * 70; g.moveTo(x, y); g.lineTo(x - len * .24, y + len); } g.stroke();
  if (o.hail) { g.fillStyle = 'rgba(255,255,255,.96)'; for (let i = 0; i < o.hail; i++) { const x = md(R() * 3600 - t * 200, 3600) - 800, y = md(t * (1100 + R() * 500) + R() * 1700, 1700) - 300; g.beginPath(); g.arc(x, y, 7 + R() * 7, 0, TAU); g.fill(); } } g.restore(); }
function flood(g, t, y) { paint(g, rect(-1400, y, 4800, 1400), '#7fb8ec', '#3f7fc8', 12, 2.6); ripples(g, t, y + 16, 260); }
function ripples(g, t, y, h = 60, n = 30) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.lineCap = 'round'; const R = mulberry(12); for (let i = 0; i < n; i++) { const x = -1300 + ((R() * 4600 + t * 90) % 4600), yy = y + R() * h; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + 30, yy - 8, x + 60 + R() * 40, yy); g.stroke(); } }
function rainbow(g, cx, cy, r, a = .7) { const cols = ['#e8483a', '#f29a3a', '#f7d23a', '#5fbf5a', '#4a9be0', '#8a6ad0']; g.save(); g.globalAlpha = a; g.lineWidth = r * .034; cols.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, r - i * r * .034, Math.PI, 0); g.stroke(); }); g.restore(); }
// the cowherd village of Vraja in the sun, or in the storm (o.storm). Govardhana stands behind it unless o.hill === false.
function villageBG(g, tt, o = {}) { const k = o.k || 1, cx = o.cx ?? 960; g.save(); g.translate(cx, 830); g.scale(k, k); g.translate(-cx, -830);
  if (o.storm) stormBG(g, tt, { night: o.night }); else plainBG(g, tt, 0, { gy: 800, sx: o.sx ?? 1700, sy: 140, sun: o.sun });
  if (o.hill !== false) hillG(g, o.hx ?? 1280, 806, o.hk ?? .7);
  for (const [x, sc] of (o.huts || [[170, .95], [520, .72]])) hut(g, x, 822, sc);
  for (const [x, sc, sd] of (o.trees || [[-160, 1.2, 3], [800, .7, 5]])) tree(g, x, 826, sc, sd);
  g.restore(); }
// a throne of gold leaf with a red cushion. (x, y) floor centre; the seat is at y - 180 k
function throne(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k);
  const back = P2(q => { q.moveTo(-190, -150); q.lineTo(-190, -520); q.quadraticCurveTo(0, -740, 190, -520); q.lineTo(190, -150); q.closePath(); }); leaf(g, back, [-190, -700, 380, 560], { lw: 2.8 });
  paint(g, P2(q => { q.moveTo(-140, -170); q.lineTo(-140, -500); q.quadraticCurveTo(0, -660, 140, -500); q.lineTo(140, -170); q.closePath(); }), '#c8321f', '#8e1e12', 12, 2.6); pearlLine(g, catmull([[-120, -480], [0, -610], [120, -480]], 8), 34, 6);
  const base = rect(-240, -130, 480, 130); leaf(g, base, [-240, -130, 480, 130], { lw: 2.8 }); paint(g, P2(q => q.roundRect(-225, -186, 450, 60, 22)), '#d8324a', '#96182c', 9, 2.6);
  for (const d of [-1, 1]) { const ar = rect(d * 225 - 28, -300, 56, 170); leaf(g, ar, [d * 225 - 28, -300, 56, 170], { lw: 2.4 }); paint(g, circ(d * 225, -312, 26), VERM, VERM_D, 4, 2); }
  g.restore(); gpush(x, y - 640 * k, 260 * k, 1.1); gpush(x - 225 * k, y - 240 * k, 120 * k, .8); gpush(x + 225 * k, y - 240 * k, 120 * k, .8); }
// Indra's court above the clouds. dk 0..1 darkens it as his anger grows
function heavenBG(g, tt, dk = 0, o = {}) { skyW(g, mixHex('#57b6f2', '#34408c', dk), mixHex('#fff0c0', '#93a0dc', dk)); if (dk < .6) rays(g, o.rx ?? 960, -100, 2600, 16, tt * .2, `rgba(255,250,210,${.5 * (1 - dk)})`);
  const cc = [mixHex('#ffffff', '#6170ac', dk), mixHex('#d6e8f6', '#3a4780', dk)]; dcloud(g, 240, 300, 460, 3, cc); dcloud(g, 1720, 240, 420, 5, cc);
  if (o.throne !== false) throne(g, o.tx ?? 1250, 880, 1.05); for (const x of [200, 900, 1620]) dcloud(g, x, 1030, 800, 3 + x, cc); }
// a round window onto another place
function inset(g, x, y, r, k, fn, rim = '#ffd23a') { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); paint(g, circ(0, 0, r + 14), '#fff6dc', '#c8901a', 12, 3); g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); fn(g); g.restore(); g.restore(); }
function fruitPlate(g, x, y, k = 1) { plate(g, x, y, k, 0); for (const [dx, dy, c] of [[-40, -22, ['#e0364a', '#9a1626']], [20, -30, ['#ffb02e', '#c9781a']], [-6, -58, ['#f2cf5a', '#b88a1e']], [58, -14, ['#e0364a', '#9a1626']]]) paint(g, circ(x + dx * k, y + dy * k, 30 * k), c[0], c[1], 6 * k, 2.2); }
