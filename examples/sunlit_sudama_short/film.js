'use strict';
// "Krishna and Sudama" (Bhagavata Purana): a Sunlit Miniature Short, 1080 x 1920, 30 fps. Bright flat pigment, ink line, gold leaf,
// big figures, a new shot every 2 to 3 seconds, captions a few big words at a time. The ending lands: the last picture holds while the final chord rings.
let META, S = [], DUR = 0, CUES = [], SHOTS = [], EV = [], LIGHTS = [];
const M_ = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end;
const SUNL = { type: 'r', x: 860, y: 200, r: 1900, a: .5 };
function ground(g, y, cols) { paint(g, rect(-400, y, 1880, 1200), cols[0], cols[1], 18, 2.8); }
function sparkles(g, pts, t, r = 26) { pts.forEach(([x, y], i) => { const k = .5 + .5 * Math.sin(t * 5 + i * 1.7), p = P2(q => star8(q, x, y, r * (.6 + .5 * k), .3, t * .6 + i, 4)); leaf(g, p, [x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4], { lw: 1.4, rimW: 1.5 }); gpush(x, y, r * 3, .6 + k); }); }
function interior(g) { sky(g, '#b86aa8', '#f3b7a0'); for (const x of [-40, 300, 780, 1120]) { paint(g, rect(x - 46, -100, 92, 1500), '#fbeccb', '#dcc08a', 12, 2.8); const cap = rect(x - 66, 230, 132, 44); leaf(g, cap, [x - 66, 230, 132, 44], { lw: 2.2 }); }
  const band = rect(-400, 150, 1880, 50); leaf(g, band, [-400, 150, 1880, 50], { lw: 2.4 }); pearlLine(g, [[-300, 222], [1380, 222]], 30, 5);
  for (const x of [130, 540, 950]) paint(g, P2(q => { q.moveTo(x - 150, 200); q.quadraticCurveTo(x, 420, x + 150, 200); q.closePath(); }), '#8e2b6a', '#5f1846', 10, 2.6);
  ground(g, 1380, ['#f3d9a8', '#c9a468']); gpush(540, 175, 600, .8); }
// ------------------------------------------------------------------ the shots: each draws one frame; tt = seconds into the shot, d = its length
function shGate(g, tt, d) { sky(g, '#57b6f2', '#d4f0ff'); cloud(g, 200, 330, 300, 3); cloud(g, 930, 520, 260, 5); sun(g, 900, 250, 80); palace(g, 720, 1330, .86); ground(g, 1330 + 60, ['#f0d7a2', '#c7a160']);
  const x = 300 + tt * 46, bob = Math.sin(tt * 7) * 7; person(g, { kind: 'sudama', x, y: 1530 + bob, s: 1.5, lean: .03, arms: { L: [-20, 190], R: [36, 130, 30, 30] }, hold: 'bundle', face: { smile: .1, look: .7, lookY: -.5, raise: .5 } });
  LIGHTS = [SUNL, { type: 'b', x: lerp(200, 1300, (tt / d + 1) % 1), y: 600, nx: .9, ny: .44, w: 240, a: .9 }]; return { x: 540 + tt * 10, y: 960, z: 1.0 + tt * .03 }; }
function shPalace(g, tt, d) { const u = tt / d; sky(g, '#57b6f2', '#d4f0ff'); cloud(g, 160, 420, 280, 3); cloud(g, 960, 300, 240, 5); sun(g, 180, 210, 76); ground(g, 1330, ['#f0d7a2', '#c7a160']); palace(g, 540, 1290, 1.22);
  person(g, { kind: 'sudama', x: 250, y: 1500, s: .78, arms: { L: [-20, 190], R: [36, 130, 30, 30] }, hold: 'bundle', face: { smile: 0, look: .8, lookY: -.9, raise: .8, wide: .5 } });
  LIGHTS = [SUNL, { type: 'b', x: lerp(-100, 1250, u), y: 700, nx: .9, ny: .44, w: 280, a: 1.3 }]; return { x: 540, y: lerp(1010, 900, eio(u)), z: lerp(1.0, 1.08, u) }; }
function shBundle(g, tt, d) { const u = tt / d; sky(g, '#ffe7a8', '#ffd08a'); const door = rect(-200, -300, 1500, 1500); leaf(g, door, [-200, -300, 1500, 1500], { lw: 0, dim: .1 }); paint(g, rect(-400, 1180, 1880, 1200), '#f3d9a8', '#c9a468', 18, 2.8);
  const [sk, skd] = SK.sudama; for (const dd of [-1, 1]) { const pts = catmull([[540 + dd * 520, 1640], [540 + dd * 330, 1260], [540 + dd * 150, 1085]], 6); paint(g, tubePath(pts, pts.map((_, i) => 150 - i * 3)), sk, skd, 20, 3); }
  for (const dd of [-1, 1]) paint(g, ell(540 + dd * 118, 1066, 150, 82, dd * -.35), sk, skd, 16, 3);
  bundle(g, 540, 900 + Math.sin(tt * 3) * 5, 1.75, eo(seg(u, .15, .7)) * .95);
  for (const dd of [-1, 1]) for (let i = 0; i < 3; i++) paint(g, ell(540 + dd * (150 + i * 50), 1010 + i * 12, 30, 52, dd * (.5 - i * .12)), sk, skd, 8, 2.6);
  LIGHTS = [{ type: 'r', x: 540, y: 500, r: 1300, a: .55 + .3 * Math.sin(tt * 2) }]; return { x: 540, y: 950, z: lerp(1.0, 1.1, u) }; }
function shRich(g, tt, d) { const u = tt / d; sky(g, '#ffd766', '#fff3c4'); rays(g, 540, 800, 1700, 14, tt * .25, 'rgba(255,255,255,.4)'); rays(g, 540, 800, 1700, 14, -tt * .18 + .2, 'rgba(255,200,80,.35)');
  sparkles(g, [[150, 420], [930, 380], [110, 1050], [970, 1120], [300, 220], [800, 200]], tt, 34);
  person(g, { kind: 'sudama', x: 540, y: 820 + 522 * 2.2, s: 2.2, arms: { L: [-70, 150], R: [70, 150] }, face: { smile: .9, mouth: .5 * eo(seg(u, 0, .25)), raise: 1, wide: 1, look: 0, lookY: -.3 } });
  LIGHTS = [{ type: 'r', x: 540, y: 800, r: 1200, a: .7 + .5 * Math.sin(tt * 3) }, { type: 'o', x: 540, y: 800, rad: u * 1500, w: 200, a: 1.2 * (1 - u) }]; return { x: 540, y: 940, z: lerp(.96, 1.06, eo(u)) }; }
function shBoys(g, tt, d) { const u = tt / d; sky(g, '#6cc5f5', '#e2f6ff'); cloud(g, 760, 330, 300, 4); sun(g, 930, 230, 70); hills(g, 1130, ['#9bd67a', '#5fa648'], 110, 4); tree(g, 190, 1370, 1.75, 3); ground(g, 1370, ['#7fcb62', '#4f9a3c']);
  const b = Math.sin(tt * 6) * 6; person(g, { kind: 'krishna', crown: false, x: 430, y: 1500 + b, s: 1.12, arms: { L: [-30, 180], R: [112, 96, 0, 30] }, face: { smile: 1, look: .6, mouth: .3 } });
  person(g, { kind: 'sudama', flip: true, x: 760, y: 1500 - b, s: 1.12, arms: { L: [-30, 180], R: [112, 96, 0, 30] }, face: { smile: 1, look: .6, mouth: .3 } });
  LIGHTS = [SUNL]; return { x: lerp(520, 580, u), y: 960, z: lerp(1.0, 1.07, u) }; }
function shKing(g, tt, d) { const u = tt / d; interior(g); const th = P2(q => { q.moveTo(180, 1500); q.lineTo(180, 640); q.bezierCurveTo(180, 330, 900, 330, 900, 640); q.lineTo(900, 1500); q.closePath(); }); leaf(g, th, [180, 400, 720, 1100], { lw: 3 }); gpush(540, 560, 700, 1.2);
  paint(g, P2(q => { q.moveTo(250, 1500); q.lineTo(250, 680); q.bezierCurveTo(250, 440, 830, 440, 830, 680); q.lineTo(830, 1500); q.closePath(); }), '#b5283c', '#7d1426', 16, 2.8); pearlLine(g, catmull([[270, 1400], [270, 680], [400, 500], [540, 470], [680, 500], [810, 680], [810, 1400]], 8), 34, 6);
  person(g, { kind: 'krishna', x: 540, y: 800 + 522 * 1.9, s: 1.9, arms: { L: [-66, 150], R: [66, 150] }, face: { smile: .8, look: 0 } });
  LIGHTS = [{ type: 'r', x: 540, y: 600, r: 1100, a: .6 }, { type: 'b', x: lerp(-200, 1300, u), y: 700, nx: .9, ny: .44, w: 260, a: 1.2 }]; return { x: 540, y: lerp(1000, 930, eo(u)), z: lerp(1.0, 1.1, u) }; }
function twoShot(g, o) { interior(g); person(g, { kind: 'krishna', x: 290, y: 1560, s: 1.36, arms: o.kArms, face: o.kFace }); person(g, { kind: 'sudama', flip: true, x: 800, y: 1560 + (o.sDip || 0), s: 1.36, lean: o.sLean || 0, arms: o.sArms, hold: 'back', face: o.sFace }); LIGHTS = [{ type: 'r', x: 300, y: 700, r: 1100, a: .65 }]; }
function shHide(g, tt, d) { const u = tt / d; twoShot(g, { kArms: { L: [-80, 130, -20, 20], R: [110, 120, 10, 30] }, kFace: { smile: .9, look: .8 }, sArms: { L: [-96, 150, -30, 10], R: [10, 196] }, sFace: { smile: -.5, brow: -1, look: -.2, lookY: 1 }, sDip: 8, sLean: .05 }); return { x: lerp(600, 690, eo(u)), y: 1000, z: lerp(1.05, 1.22, eo(u)) }; }
function shAsk(g, tt, d) { const u = tt / d, talk = .25 + .75 * Math.abs(Math.sin(tt * 9)); twoShot(g, { kArms: { L: [-30, 190], R: [178, 96, 0, 34] }, kFace: { smile: .7, look: .8, mouth: talk * .7 * (u < .82 ? 1 : 0), raise: .4 }, sArms: { L: [-96, 150, -30, 10], R: [10, 196] }, sFace: { smile: -.1, brow: -.6, look: .8, lookY: -.2, raise: .5 } }); return { x: lerp(470, 430, u), y: 980, z: lerp(1.16, 1.24, u) }; }
function shEat(g, tt, d) { const u = tt / d; interior(g); rays(g, 480, 760, 1500, 12, tt * .2, 'rgba(255,240,180,.28)');
  person(g, { kind: 'sudama', flip: true, x: 935, y: 780 + 522 * 1.5, s: 1.5, arms: { L: [-20, 190], R: [50, 150] }, face: { smile: .8, look: .7, tear: eo(seg(u, .3, .8)), raise: .6 } });
  person(g, { kind: 'krishna', x: 430, y: 780 + 522 * 1.95, s: 1.95, arms: { L: [-96, 140, -30, 20], R: [14, -52, 74, 36] }, face: { smile: 1, closed: true, raise: .4 } });
  bundle(g, 205, 1330, 1.0, 1); const R = mulberry(9); for (let i = 0; i < 9; i++) { const ph = (tt * .9 + R()) % 1; paint(g, ell(470 + (R() - .5) * 110, 900 + ph * 330, 11, 5.5, R() * 3 + tt), '#fffef8', '#d9cfb4', 1.5, 1.4); }
  sparkles(g, [[130, 470], [760, 420], [90, 900], [690, 1120], [330, 300]], tt, 30); LIGHTS = [{ type: 'r', x: 430, y: 700, r: 1200, a: .7 + .4 * Math.sin(tt * 4) }]; return { x: 540, y: 950, z: lerp(1.0, 1.08, u) }; }
function shWalk(g, tt, d) { const u = tt / d, px = u * 160; sky(g, '#ffb36b', '#ffe9b0'); sun(g, 800, 520, 110); cloud(g, 300 - px * .2, 330, 300, 6); hills(g, 1090, ['#e8a070', '#b56a48'], 130, 6, -200 - px * .3, 1500); hills(g, 1220, ['#b9cf6a', '#7f9a3c'], 80, 8, -200 - px * .6, 1700); tree(g, 1020 - px * 1.4, 1380, 1.2, 5); ground(g, 1380, ['#e6c98a', '#b8975a']);
  const bob = Math.sin(tt * 7.5) * 8; person(g, { kind: 'sudama', x: 330 + u * 220, y: 1540 + bob, s: 1.42, lean: .04, arms: { L: [-50, 180, 0, 20], R: [50, 180, 0, 20] }, face: { smile: .5, look: .7 } }); LIGHTS = [{ type: 'r', x: 800, y: 520, r: 1500, a: .6 }]; return { x: 540 + u * 40, y: 960, z: 1.03 }; }
function homeSet(g) { sky(g, '#ff9f6e', '#ffe2a6'); cloud(g, 240, 300, 280, 6); cloud(g, 900, 420, 220, 2); hills(g, 1150, ['#c98a6a', '#96583c'], 120, 6); ground(g, 1340, ['#d9c07a', '#a8904a']); }
function shHut(g, tt, d) { const u = tt / d; homeSet(g); hut(g, 650, 1340, 1.7); person(g, { kind: 'sudama', x: 215, y: 1560, s: 1.25, arms: { L: [-30, 190], R: [30, 190] }, face: { smile: 0, look: .9, raise: .3 } }); LIGHTS = [{ type: 'r', x: 800, y: 300, r: 1500, a: .45 }]; return { x: lerp(520, 600, u), y: 980, z: lerp(1.0, 1.14, eo(u)) }; }
function shReveal(g, tt, d) { const u = tt / d, k = popS(seg(tt, 0, .5), 1.5); homeSet(g); rays(g, 650, 900, 1700, 16, tt * .3, 'rgba(255,255,255,.45)'); palace(g, 650, 1340, 1.0 * k); sparkles(g, [[160, 520], [960, 300], [330, 250], [1000, 760], [120, 900]], tt, 34);
  person(g, { kind: 'sudama', x: 200, y: 1570, s: 1.25, arms: { L: [-70, -150, -30, 20], R: [70, -150, 30, 20] }, face: { smile: .9, mouth: .6, raise: 1, wide: 1, look: .8, lookY: -.5 } });
  LIGHTS = [{ type: 'r', x: 650, y: 800, r: 1300, a: .8 }, { type: 'o', x: 650, y: 900, rad: seg(tt, 0, 1.4) * 1700, w: 240, a: 1.6 * (1 - seg(tt, 0, 1.4)) }, { type: 'b', x: lerp(-100, 1300, seg(tt, .3, d)), y: 800, nx: .9, ny: .44, w: 260, a: 1.2 }]; return { x: 560, y: lerp(990, 940, eo(u)), z: lerp(1.08, 1.0, eo(seg(tt, 0, .6))) }; }
function shFriends(g, tt, d, t0) { const u = tt / d; sky(g, '#57b6f2', '#fff0c0'); rays(g, 540, 660, 1700, 14, (t0 + tt) * .12, 'rgba(255,255,255,.35)'); sun(g, 540, 660, 300); cloud(g, 120, 420, 260, 3); cloud(g, 980, 520, 240, 5); ground(g, 1340, ['#7fcb62', '#4f9a3c']);
  person(g, { kind: 'krishna', x: 380, y: 1470, s: 1.2, arms: { L: [-30, 190], R: [106, 110, 0, 30] }, face: { smile: 1, look: .7 } }); person(g, { kind: 'sudama', flip: true, x: 700, y: 1470, s: 1.2, arms: { L: [-30, 190], R: [106, 110, 0, 30] }, face: { smile: 1, look: .7, closed: true } });
  LIGHTS = [{ type: 'r', x: 540, y: 660, r: 1300, a: .7 }]; return { x: 540, y: 960, z: 1.0 + (t0 + tt) * .012 }; }
// ------------------------------------------------------------------ moral and question cards (in the caption band, same big type)
function card(c, lines, k) { if (k <= 0) return; const h = lines.length * 112 + 56, y0 = 1452 - h / 2 + (1 - eo(k)) * 40; c.save(); c.globalAlpha = Math.min(1, k * 1.6); c.beginPath(); c.roundRect(40, y0, 1000, h, 34); c.fillStyle = '#fff6dc'; c.shadowColor = 'rgba(40,20,0,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#c8901a'; c.lineWidth = 8; c.stroke(); c.restore();
  lines.forEach((l, i) => capDraw(c, capWords(l), 540, y0 + 28 + 56 + i * 112, { font: '700 86px Fredoka', fill: '#2a1a40', hi: '#c8321f', maxw: 930 })); }
// ------------------------------------------------------------------ one frame
function render(t) { t = clamp(t, 0, DUR - 1e-4); let sh = SHOTS[0]; for (const s_ of SHOTS) if (t >= s_.a) sh = s_;
  resetCtx(FRg); MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H); MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' }; GP = []; setZoom(1);
  // draw the shot once to learn its camera (shots are cheap), then for real under that camera
  const tt = t - sh.a + (sh.off || 0), d = sh.b - sh.a; FRg.setTransform(1, 0, 0, 1, 0, 0);
  const cam = sh.cam(tt, d), c = { x: cam.x, y: cam.y, z: cam.z, r: 0 }, Mx = camMatrix(c); setZoom(c.z); FRg.setTransform(Mx); GP = []; sh.f(FRg, tt, d, sh.t0 || 0);
  FRg.setTransform(1, 0, 0, 1, 0, 0); FRg.save(); FRg.globalCompositeOperation = 'multiply'; FRg.globalAlpha = .1; FRg.fillStyle = FRg.createPattern(GRAINC, 'repeat'); FRg.fillRect(0, 0, W, H); FRg.restore(); MK = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(FR, 0, 0);
  glintPass(Mx, LIGHTS, .62); glowPass(.5); flashes(Mx, LIGHTS);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; setZoom(1);
  const cut = t - sh.a; if (cut < .1 && sh.a > 0 && !sh.soft) { ctx.fillStyle = `rgba(255,250,235,${.5 * (1 - cut / .1)})`; ctx.fillRect(0, 0, W, H); }
  topLabel(ctx, 'KRISHNA & SUDAMA', 540, 196, { font: '52px "Lilita One"', bg: 'rgba(42,20,70,.9)', fg: '#ffd23a', edge: '#ffd23a', edgeW: 4, k: 1 });
  const q = capAt(CUES, t); if (q) capDraw(ctx, q.words, 540, 1452, { font: '700 100px Fredoka', fill: q.who === 'K' ? '#fff3b8' : '#ffffff', hi: '#ffd23a', stroke: '#1d1033', lw: 20, maxw: 1000, pop: .92 + .08 * eo(seg(t, q.a - .04, q.a + .08)) });
  card(ctx, ['Love is the *gift.*', 'Not the *price.*'], seg(t, M_(4, 0) - .1, M_(4, 0) + .2) * (1 - seg(t, M_(4, 1) - .25, M_(4, 1) - .1)));
  card(ctx, ['Who would you bring', 'your *last* *handful* to?'], seg(t, M_(4, 1) - .1, M_(4, 1) + .2));
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(255,246,220,${ss(out) * .9})`; ctx.fillRect(0, 0, W, H); } }   // a soft landing: the picture settles, then eases to warm paper
(async () => {
  META = await (await fetch('meta.json')).json(); { let f = 0; for (const m of META) { S.push(f / 30); f += m.frames; } S.push(f / 30); } DUR = S[5];
  await Promise.all(['700 100px Fredoka', '52px "Lilita One"'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); OCC = cnv(W, H); OCCg = OCC.getContext('2d', { willReadFrequently: true }); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
    const list = [[0, shGate], [1.55, shPalace], [2.6, shBundle], [M_(0, 1) - .1, shRich], [S[1], shBoys], [M_(1, 1) - .1, shKing], [S[2], shHide], [M_(2, 1) - .15, shAsk], [M_(2, 2) - .12, shEat], [S[3], shWalk], [M_(3, 1) - .2, shHut], [M_(3, 2) - .08, shReveal], [S[4], shFriends, { t0: 0 }]];
  // each shot function both draws and returns its camera; split that into a camera probe (drawn to a scratch context) and the real draw
  const scratch = cnv(8, 8).getContext('2d');
  SHOTS = list.map(([a, f, o], i) => ({ a, b: i + 1 < list.length ? list[i + 1][0] : DUR, f, ...(o || {}), cam(tt, d) { const mk0 = MK, gp0 = GP; MK = null; GP = []; const c = f(scratch, tt, d, this.t0 || 0); MK = mk0; GP = gp0; return c; } }));
  CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 16)));
  EV = [{ t: 1.55, type: 'gold' }, { t: M_(0, 1) - .1, type: 'rich' }, { t: S[1], type: 'birds' }, { t: M_(1, 1) - .1, type: 'gold' }, { t: M_(2, 2), type: 'chime' }, { t: S[3], type: 'steps' }, { t: M_(3, 2) - .08, type: 'reveal' }, { t: S[4], type: 'warm' }];
  window.DUR = DUR; window.EV = EV; window.S = S; window.T = { end: ME(4, 1), moral: M_(4, 0), question: M_(4, 1), reveal: M_(3, 2) - .08, eat: M_(2, 2), ask: M_(2, 1), king: M_(1, 1), rich: M_(0, 1) }; window.render = render; render(0); window.READY = true;
})();
