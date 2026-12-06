'use strict';
// "Arjuna and the Bird's Eye" (Mahabharata, Adi Parva): a Sunlit Miniature Short, 1080 x 1920, 30 fps. Bright flat pigment, ink line, gold leaf,
// big figures, a new shot every 2 to 3 seconds, captions a few big words at a time. The ending lands: the last picture holds while the final chord rings.
let META, S = [], DUR = 0, CUES = [], SHOTS = [], EV = [], LIGHTS = [];
const M_ = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end;
const SUNL = { type: 'r', x: 860, y: 200, r: 1900, a: .5 };
function ground(g, y, cols) { paint(g, rect(-400, y, 1880, 1200), cols[0], cols[1], 18, 2.8); }
function sparkles(g, pts, t, r = 26) { pts.forEach(([x, y], i) => { const k = .5 + .5 * Math.sin(t * 5 + i * 1.7), p = P2(q => star8(q, x, y, r * (.6 + .5 * k), .3, t * .6 + i, 4)); leaf(g, p, [x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4], { lw: 1.4, rimW: 1.5 }); gpush(x, y, r * 3, .6 + k); }); }
function leaves(g, blobs, sd = 3) { const R = mulberry(sd); for (const [cx, cy, r] of blobs) { paint(g, circ(cx, cy, r), R() > .5 ? '#55b05a' : '#6cc266', '#2f8040', 16, 2.8); triad(g, cx + r * .2, cy - r * .25, 7); triad(g, cx - r * .4, cy + r * .15, 6); } }
function branch(g, y) { paint(g, P2(q => { q.moveTo(-300, y + 40); q.quadraticCurveTo(400, y - 30, 1400, y + 10); q.lineTo(1400, y + 70); q.quadraticCurveTo(400, y + 40, -300, y + 110); q.closePath(); }), '#8a5a34', '#5e3a1c', 12, 2.8); }
function field(g, gy = 1380) { sky(g, '#57b6f2', '#d4f0ff'); cloud(g, 200, 380, 300, 3); cloud(g, 930, 560, 260, 5); hills(g, gy - 230, ['#9bd67a', '#5fa648'], 110, 4); ground(g, gy, ['#7fcb62', '#4f9a3c']); }
const BEAM = (u, a = 1) => ({ type: 'b', x: lerp(-200, 1300, u), y: 700, nx: .9, ny: .44, w: 260, a });
// ------------------------------------------------------------------ the shots: each draws one frame; tt = seconds into the shot, d = its length
function shBird(g, tt, d) { const u = tt / d; sky(g, '#57b6f2', '#d4f0ff'); sun(g, 900, 380, 84); cloud(g, 180, 470, 300, 3);
  leaves(g, [[60, 1500, 300], [420, 1620, 330], [820, 1540, 320], [1080, 1380, 240], [-40, 1250, 220], [620, 1360, 220], [250, 1340, 200]], 5); branch(g, 1090);
  wbird(g, 500, 870 + Math.sin(tt * 2.2) * 6, 3.0, Math.sin(tt * 2.2) * .02); sparkles(g, [[735, 690], [240, 520], [930, 760]], tt, 30);
  LIGHTS = [SUNL, BEAM((u * 1.3) % 1, 1.1)]; return { x: lerp(500, 580, eio(u)), y: lerp(1000, 930, eio(u)), z: lerp(1.0, 1.16, eio(u)) }; }
function shAim(g, tt, d) { const u = tt / d; sky(g, '#ffd766', '#fff3c4'); rays(g, 400, 760, 1800, 14, tt * .22, 'rgba(255,255,255,.4)'); rays(g, 400, 760, 1800, 14, -tt * .16 + .2, 'rgba(255,190,70,.3)');
  archer(g, { kind: 'arjuna', x: 400, y: 800 + 535 * 2.3, s: 2.3, ang: -.5, pull: lerp(.25, 1, eo(seg(u, 0, .55))), face: { smile: -.05, brow: -.7, look: .9, lookY: -.5 } });
  LIGHTS = [{ type: 'r', x: 540, y: 700, r: 1300, a: .65 }, BEAM(u, 1.2)]; return { x: lerp(560, 600, u), y: 930, z: lerp(.98, 1.08, eo(u)) }; }
function shTree(g, tt, d) { const u = tt / d; field(g); tree(g, 770, 1380, 1.46, 3); wbird(g, 770, 318, .78); sparkles(g, [[840, 270]], tt, 26);
  hero(g, { kind: 'drona', x: 300, y: 1550, s: 1.32, arms: { L: [-30, 190], R: [150, -150, 10, 10] }, face: { smile: .3, look: .8, lookY: -.8, raise: .3 } });
  LIGHTS = [SUNL, BEAM(u)]; const k = eio(seg(u, .1, .75)); return { x: lerp(700, 540, k), y: lerp(640, 960, k), z: lerp(1.5, 1.0, k) }; }
function shDronaAsk(g, tt, d) { const u = tt / d, talk = (u < .86 ? 1 : 0) * (.25 + .75 * Math.abs(Math.sin(tt * 9))); sky(g, '#6cc5f5', '#e2f6ff'); cloud(g, 860, 420, 280, 4); leaves(g, [[-60, 520, 260], [120, 330, 220], [-80, 900, 220]], 8);
  hero(g, { kind: 'drona', x: 560, y: 830 + 535 * 2.2, s: 2.2, arms: { L: [-30, 190], R: [84, -150, 30, 10] }, face: { smile: .1, mouth: talk * .6, look: .2, raise: seg(u, .45, .6) * .9, brow: -.2 } });
  LIGHTS = [SUNL]; return { x: 540, y: lerp(980, 930, u), z: lerp(1.0, 1.1, u) }; }
function bubble(g, x, y, k, draw) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); const ring = circ(0, 0, 158); leaf(g, ring, [-158, -158, 316, 316], { lw: 2.4 }); paint(g, circ(0, 0, 138), '#fff8e2', '#e6d6a8', 10, 2.4); draw(); g.restore(); gpush(x, y, 220, .7 * k); }
function shEldest(g, tt, d) { const u = tt / d; field(g, 1420); const lk = Math.sin(tt * 3.2);
  const h = hero(g, { kind: 'prince', x: 540, y: 1010 + 535 * 1.6, s: 1.6, arms: { L: [-40, 180], R: [96, 60, 10, 30] }, face: { smile: 0, look: lk, lookY: -.6, raise: .7, wide: .4 } }); bow(g, h.R[0], h.R[1], -1.25, 330, 0, false, 1.5);
  bubble(g, 215, 620, popS(seg(tt, .8, 1.2)), () => tree(g, 0, 118, .36, 3));
  bubble(g, 540, 480, popS(seg(tt, 1.4, 1.8)), () => wbird(g, -8, 20, .92));
  bubble(g, 865, 620, popS(seg(tt, 2.0, 2.4)), () => { for (const [dx, c] of [[-56, ['#4aa860', '#2c7a40']], [56, ['#9a5ac8', '#6a3496']]]) { g.save(); g.beginPath(); g.arc(0, 0, 134, 0, TAU); g.clip(); hero(g, { kind: 'prince', x: dx, y: 318, s: .5, cloth: c, face: { smile: .6 } }); g.restore(); } });
  LIGHTS = [SUNL, BEAM(u)]; return { x: 540, y: lerp(980, 950, u), z: lerp(1.0, 1.05, u) }; }
function shAside(g, tt, d) { const u = tt / d, talk = (tt > .08 && tt < 1.2 ? 1 : 0) * (.3 + .7 * Math.abs(Math.sin(tt * 8))); sky(g, '#ffb36b', '#ffe9b0'); leaves(g, [[1130, 420, 250], [1000, 250, 200], [1160, 820, 220]], 6);
  hero(g, { kind: 'drona', x: 600, y: 850 + 535 * 2.1, s: 2.1, arms: { L: [-200 - 20 * eo(seg(tt, 0, .3)), -30, 0, 20], R: [30, 190] }, face: { smile: -.35, mouth: talk * .5, look: -.5, brow: -.9 } });
  LIGHTS = [{ type: 'r', x: 300, y: 500, r: 1300, a: .5 }]; return { x: lerp(560, 520, eo(u)), y: 940, z: lerp(1.12, 1.0, eo(seg(tt, 0, .35))) }; }
function shFailed(g, tt, d) { const u = tt / d; field(g, 1400); tree(g, 1010, 1180, .62, 3);
  [[215, ['#3f8fd6', '#1f5fa0']], [540, ['#4aa860', '#2c7a40']], [865, ['#9a5ac8', '#6a3496']]].forEach(([x, c], i) => { const k = eo(seg(tt, .15 + i * .5, .6 + i * .5));
    const h = hero(g, { kind: 'prince', x, y: 1560 + k * 10, s: 1.08, cloth: c, lean: k * .03 * (i - 1), arms: { L: [-30, 190], R: [60, lerp(40, 170, k), 10, 30] }, face: { smile: lerp(.1, -.6, k), look: 0, lookY: lerp(-.6, 1, k), brow: -k * .7, closed: k > .9 && i === 1 } }); bow(g, h.R[0], h.R[1], lerp(-1.3, -1.75, k), 300, 0, false, 1.0); });
  LIGHTS = [{ type: 'r', x: 800, y: 300, r: 1500, a: .4 }]; return { x: lerp(480, 600, u), y: 980, z: 1.06 }; }
function shCame(g, tt, d) { const u = tt / d, bob = Math.sin(tt * 8) * 8 * (1 - seg(u, .7, 1)); sky(g, '#ffd766', '#fff3c4'); rays(g, 540, 700, 1800, 14, tt * .2, 'rgba(255,255,255,.38)'); ground(g, 1440, ['#7fcb62', '#4f9a3c']);
  const x = lerp(260, 540, eo(seg(u, 0, .75))), h = hero(g, { kind: 'arjuna', x, y: 1000 + 535 * 1.75 + bob, s: 1.75, arms: { L: [-36, 186], R: [90, 50, 10, 30] }, face: { smile: .25, look: .3, lookY: -.7, brow: -.3 } }); bow(g, h.R[0], h.R[1], -1.3, 330, 0, false, 1.6);
  LIGHTS = [{ type: 'r', x: 540, y: 700, r: 1300, a: .65 }, BEAM(u, 1.2)]; return { x: 540, y: 960, z: lerp(1.0, 1.1, eo(u)) }; }
function shEye(g, tt, d) { const u = tt / d, K = 7, ex = 540, ey = 800; sky(g, '#57b6f2', '#d4f0ff'); leaves(g, [[60, 1500, 420], [900, 1560, 460], [1100, 300, 300]], 4);
  wbird(g, ex - 78 * K, ey + 56 * K, K, 0, false, true); const r = lerp(1500, 265, eio(seg(u, .05, .55))) + Math.sin(tt * 5) * 5;
  g.fillStyle = 'rgba(255,246,220,.95)'; const hole = P2(q => { q.rect(-600, -600, 2300, 3200); q.arc(ex, ey, r, 0, TAU); }); g.fill(hole, 'evenodd');
  if (r < 900) { g.strokeStyle = '#ffd23a'; g.lineWidth = 12; g.beginPath(); g.arc(ex, ey, r, 0, TAU); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(ex, ey, r + 7, 0, TAU); g.stroke(); }
  LIGHTS = [{ type: 'r', x: ex, y: ey, r: 900, a: .5 }]; return { x: 540, y: 960, z: lerp(1.0, 1.06, u) }; }
function shShoot(g, tt, d) { const rel = seg(tt, .45, .53); sky(g, '#ffd766', '#fff3c4'); rays(g, 300, 900, 1900, 16, tt * .3, 'rgba(255,255,255,.42)'); ground(g, 1460, ['#7fcb62', '#4f9a3c']);
  archer(g, { kind: 'arjuna', x: 360, y: 900 + 535 * 1.9, s: 1.9, ang: -.62, pull: 1 - rel, withArrow: rel < .5, face: { smile: 0, brow: -.8, look: .9, lookY: -.6 } });
  if (rel >= .5) { const f = (tt - .49) * 3600; arrow(g, 560 + Math.cos(-.62) * f, 760 + Math.sin(-.62) * f, -.62, 300, 1.9); }
  LIGHTS = [{ type: 'r', x: 540, y: 700, r: 1300, a: .7 }, { type: 'o', x: 660, y: 700, rad: seg(tt, .45, 1) * 1400, w: 200, a: 1.3 * (1 - seg(tt, .45, 1)) }]; return { x: 560, y: 950, z: lerp(1.0, 1.05, tt / d) + .03 * rel }; }
function shHit(g, tt, d) { const u = tt / d, hitT = .32, hit = tt >= hitT, th = tt - hitT; sky(g, '#57b6f2', '#fff0c0'); if (hit) { rays(g, 620, 760, 1800, 16, tt * .3, 'rgba(255,255,255,.5)'); rays(g, 620, 760, 1800, 16, -tt * .2, 'rgba(255,200,80,.4)'); }
  leaves(g, [[60, 1560, 320], [460, 1640, 330], [860, 1560, 320], [1100, 1400, 240], [-40, 1300, 220]], 5); branch(g, 1130);
  const rock = hit ? Math.exp(-th * 3) * Math.sin(th * 16) * .22 - .1 * seg(th, 0, .2) : 0; wbird(g, 520, 930, 2.6, rock, hit);
  if (!hit) { const k = tt / hitT, ax = lerp(-500, 520 + 78 * 2.6 - 250 * 2.6, k), ay = lerp(1900, 930 - 56 * 2.6 + 150 * 2.6, k); arrow(g, ax, ay, Math.atan2(-150, 250), 250, 2.6); }
  if (hit) sparkles(g, [[200, 480], [900, 420], [130, 900], [960, 1000], [540, 380], [760, 640]], tt, 34);
  LIGHTS = [SUNL, { type: 'o', x: 720, y: 780, rad: seg(th, 0, 1.2) * 1600, w: 240, a: hit ? 1.6 * (1 - seg(th, 0, 1.2)) : 0 }, BEAM(seg(tt, .4, d))]; return { x: 560, y: lerp(990, 950, eo(u)), z: lerp(1.1, 1.0, eo(seg(th, 0, .5))) }; }
function shEnd(g, tt, d, t0) { sky(g, '#57b6f2', '#fff0c0'); rays(g, 540, 660, 1700, 14, tt * .12, 'rgba(255,255,255,.35)'); sun(g, 540, 600, 280); cloud(g, 120, 440, 260, 3); cloud(g, 980, 540, 240, 5); ground(g, 1340, ['#7fcb62', '#4f9a3c']);
  hero(g, { kind: 'drona', x: 300, y: 1350, s: 1.22, arms: { L: [-30, 190], R: [150, -110, 0, -30] }, face: { smile: .9, look: .7, raise: .3 } });
  const h = hero(g, { kind: 'arjuna', flip: true, x: 760, y: 1350, s: 1.16, arms: { L: [-70, 90, -10, 30], R: [30, 190] }, face: { smile: .8, look: .6, closed: true } }); bow(g, h.L[0], h.L[1], .12, 320, 0, false, 1.1);
  LIGHTS = [{ type: 'r', x: 540, y: 660, r: 1300, a: .7 }]; return { x: 540, y: 900, z: 1.0 + tt * .012 }; }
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
  topLabel(ctx, "ARJUNA'S TEST", 540, 196, { font: '52px "Lilita One"', bg: 'rgba(42,20,70,.9)', fg: '#ffd23a', edge: '#ffd23a', edgeW: 4, k: 1 });
  const q = capAt(CUES, t); if (q) capDraw(ctx, q.words, 540, 1452, { font: '700 100px Fredoka', fill: q.who !== 'N' ? '#fff3b8' : '#ffffff', hi: '#ffd23a', stroke: '#1d1033', lw: 20, maxw: 1000, pop: .92 + .08 * eo(seg(t, q.a - .04, q.a + .08)) });
  card(ctx, ['See *one* thing.', 'Hit *one* thing.'], seg(t, M_(4, 0) - .1, M_(4, 0) + .2) * (1 - seg(t, M_(4, 1) - .25, M_(4, 1) - .1)));
  card(ctx, ['What is your', '*one* *target?*'], seg(t, M_(4, 1) - .1, M_(4, 1) + .2));
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(255,246,220,${ss(out) * .9})`; ctx.fillRect(0, 0, W, H); } }   // a soft landing: the picture settles, then eases to warm paper
(async () => {
  META = await (await fetch('meta.json')).json(); { let f = 0; for (const m of META) { S.push(f / 30); f += m.frames; } S.push(f / 30); } DUR = S[5];
  await Promise.all(['700 100px Fredoka', '52px "Lilita One"'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); OCC = cnv(W, H); OCCg = OCC.getContext('2d', { willReadFrequently: true }); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
    const list = [[0, shBird], [M_(0, 1) - .1, shAim], [S[1], shTree], [M_(1, 1) - .12, shDronaAsk], [S[2], shEldest], [M_(2, 1) - .1, shAside], [M_(2, 2) - .1, shFailed], [S[3], shCame], [M_(3, 1) - .1, shEye], [M_(3, 2) - .1, shShoot], [M_(3, 3) - .1, shHit], [S[4], shEnd, { t0: 0 }]];
  // each shot function both draws and returns its camera; split that into a camera probe (drawn to a scratch context) and the real draw
  const scratch = cnv(8, 8).getContext('2d');
  SHOTS = list.map(([a, f, o], i) => ({ a, b: i + 1 < list.length ? list[i + 1][0] : DUR, f, ...(o || {}), cam(tt, d) { const mk0 = MK, gp0 = GP; MK = null; GP = []; const c = f(scratch, tt, d, this.t0 || 0); MK = mk0; GP = gp0; return c; } }));
  CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 16)));
  EV = [{ t: 0, type: 'gold' }, { t: M_(0, 1) - .1, type: 'draw' }, { t: S[2] + .8, type: 'pop' }, { t: S[2] + 1.4, type: 'pop' }, { t: S[2] + 2.0, type: 'pop' }, { t: M_(3, 1) - .1, type: 'eye' }, { t: M_(3, 2) - .1 + .47, type: 'release' }, { t: M_(3, 3) - .1 + .32, type: 'hit' }];
  window.DUR = DUR; window.EV = EV; window.S = S; window.T = { end: ME(4, 1), moral: M_(4, 0), question: M_(4, 1), aim: M_(0, 1), ask: M_(1, 1), aside: M_(2, 1), failed: M_(2, 2), came: S[3], eye: M_(3, 1), shoot: M_(3, 2), release: M_(3, 2) - .1 + .47, hit: M_(3, 3) - .1 + .32 }; window.render = render; render(0); window.READY = true;
})();
