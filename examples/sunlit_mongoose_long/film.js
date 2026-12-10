'use strict';
// "The Half-Golden Mongoose" (Mahabharata, Ashvamedhika Parva): a Sunlit Miniature long video, 1920 x 1080, 30 fps.
// Same figures and shot rhythm as the Sunlit Shorts on a wide canvas: bright flat pigment, ink line, gold leaf, a new shot every 2 to 3 seconds.
// Shots are found by line id (LN), each shot function draws one frame and returns its camera.
let META, S = [], DUR = 0, CUES = [], SHOTS = [], EV = [], LIGHTS = [], LN = {};
const L_ = id => LN[id].a, LE = id => LN[id].b;
const SUNL = { type: 'r', x: 1500, y: 120, r: 2600, a: .5 };
const BEAM = (u, a = 1) => ({ type: 'b', x: lerp(-300, 2300, u), y: 540, nx: .9, ny: .44, w: 300, a });
const cam = (u, a, b) => ({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u) });
const pc = (p, u, a, b) => cam(u, p.c0 || a, p.c1 || b);
const say = (p, tt, id) => { const t = p.a + tt, l = LN[id]; return l && t > l.a && t < l.b ? .25 + .75 * Math.abs(Math.sin(t * 9)) : 0; };
const FAM = ['man', 'wife', 'son', 'dil'], LAP = { L: [44, 150, -10, 20], R: [-44, 150, 10, 20] }, FOLD = { L: [66, 96, -10, 30], R: [-66, 96, 10, 30] };
// ------------------------------------------------------------------ the hall of the sacrifice
function shPour(g, tt, d, p) { const u = tt / d; hallBG(g, tt, 1.5, 700); heap(g, 1380, 940, 700, 380, 3);
  const h = hero(g, { kind: 'king', x: 620, y: 420 + 536 * 1.45, s: 1.45, arms: { L: [-30, 190], R: [190, 50, 0, -30] }, face: { smile: .8, look: .7, lookY: .4, raise: .2 } });
  for (let i = 0; i < 9; i++) { const ph = (tt * 1.5 + i / 9) % 1; coin(g, h.R[0] + 60 + ph * 230, h.R[1] + 10 + ph * ph * 400, 30, tt * 6 + i * 2); }
  const bw = P2(q => { q.moveTo(h.R[0] - 90, h.R[1] - 20); q.quadraticCurveTo(h.R[0] + 10, h.R[1] + 90, h.R[0] + 110, h.R[1] + 6); q.closePath(); }); g.save(); leaf(g, bw, [h.R[0] - 90, h.R[1] - 20, 200, 80], { lw: 2.6 }); g.restore();
  sparkles(g, [[1250, 520], [1560, 600], [1700, 380]], tt, 30); LIGHTS = [SUNL, BEAM((u * 1.4) % 1, 1.2)]; return pc(p, eio(u), [900, 560, 1.0], [1010, 540, 1.12]); }
function shHall(g, tt, d, p) { const u = tt / d, m = p.mode, t = p.a + tt; hallBG(g, tt); heap(g, 170, 870, 400, 240, 1); altar(g, 1500, 850, 1.05, t); heap(g, 1930, 880, 300, 180, 2);
  const lookM = m !== 'give', kf = m === 'give' ? { smile: .8, look: .8, lookY: .2 } : m === 'gone' ? { smile: -.25, look: .7, lookY: .7, brow: -.5 } : m === 'hope' ? { smile: 0, look: .9, lookY: .8, raise: .3 } : { smile: -.2, mouth: m === 'silent' ? .4 : 0, look: .9, lookY: .8, wide: .7, raise: .9 };
  const pf = m === 'give' ? { smile: .8, look: -.8 } : m === 'priests' ? { smile: -.3, mouth: say(p, tt, 'a10'), look: -.9, lookY: .8, brow: .6 } : m === 'gone' ? { smile: -.2, look: -.8, lookY: .7, raise: .5 } : { smile: -.2, look: -.9, lookY: .8, wide: .6, raise: .8 };
  const k = hero(g, { kind: 'king', x: 470, y: 880, s: .98, arms: m === 'give' ? { L: [-30, 190], R: [140, 90, 0, -10] } : m === 'silent' ? { L: [-60, 60, -30, 30], R: [60, 60, 30, 30] } : { L: [-30, 190], R: [30, 190] }, face: kf });
  if (m === 'give') { coin(g, k.R[0] + 22, k.R[1] - 8, 26, .3); coin(g, k.R[0] + 6, k.R[1] - 30, 24, 1); hero(g, { kind: 'priest2', x: 800, y: 880, s: .92, flip: true, arms: { L: [-26, 196], R: [120, 110, 0, 20] }, face: { smile: .9, look: .8, lookY: .2 } }); hero(g, { kind: 'noble', x: 1090, y: 880, s: .9, flip: true, cloth: ['#4aa860', '#2c7a40'], arms: FOLD, face: { smile: .8, look: .8 } }); }
  hero(g, { kind: 'priest', x: m === 'give' ? 1340 : 1290, y: 880, s: .95, arms: m === 'priests' ? { L: [-140, -80, -20, 10], R: [30, 190] } : { L: [-30, 190], R: [30, 190] }, face: pf });
  if (m !== 'give') hero(g, { kind: 'priest2', x: 1700, y: 880, s: .92, arms: m === 'priests' ? { L: [-30, 190], R: [-120, 30, 10, 20] } : { L: [-30, 190], R: [30, 190] }, face: pf });
  if (m === 'enter') mong(g, { x: lerp(2150, 930, eo(u)), y: 912, s: .74, flip: true, t, walk: 1 - seg(u, .85, 1), look: .8 });
  if (m === 'silent' || m === 'priests' || m === 'hope') mong(g, { pose: 'up', x: 900, y: 912, s: .72, flip: true, t, look: .8, lookY: -.6, talk: say(p, tt, 'a8') || say(p, tt, 'e5') || say(p, tt, 'a11'), arm: [60, 30] });
  if (m === 'gone' && p.puff) { const k2 = seg(tt, 0, 1.2); sparkles(g, [[900, 760 - k2 * 160], [820, 720 - k2 * 120], [990, 690 - k2 * 150], [900, 600 - k2 * 200], [760, 820], [1040, 810]], tt, 30 * (1.2 - k2 * .7)); }
  LIGHTS = [SUNL, BEAM(u), ...(m === 'gone' && p.puff ? [{ type: 'o', x: 900, y: 800, rad: seg(tt, 0, 1.2) * 1200, w: 220, a: 1.4 * (1 - seg(tt, 0, 1.2)) }] : [])]; return pc(p, eio(u), [960, 540, 1.0], [960, 540, 1.06]); }
function shMong(g, tt, d, p) { const u = tt / d, t = p.a + tt, s = p.s ?? 1.45; if (p.bg === 'plain') plainBG(g, tt, p.dry ?? 0, { gy: 800 }); else hallBG(g, tt, 1.9, p.cx ?? 960);
  if (p.heap) heap(g, p.heap, 900, 700, 420, 7);
  mong(g, Object.assign({ pose: p.pose || 'up', x: p.x ?? 960, y: p.y ?? 930, s, flip: p.flip, t, gold: p.gold ?? 1, talk: p.open ?? (p.id ? say(p, tt, p.id) : 0), walk: p.walk ?? 0, arm: p.arm }, p.face || {}));
  if (p.spark) sparkles(g, p.spark, tt, 30);
  LIGHTS = [SUNL, BEAM(p.beam === false ? -1 : (u * (p.bk || 1)) % 1, 1.3), ...(p.ring ? [{ type: 'o', x: p.x ?? 960, y: 500, rad: seg(tt, p.ring, p.ring + 1.3) * 1500, w: 240, a: 1.5 * seg(tt, p.ring, p.ring + .1) * (1 - seg(tt, p.ring, p.ring + 1.3)) }] : [])];
  return pc(p, eio(u), [960, 540, 1.0], [960, 520, 1.08]); }
function shEye(g, tt, d, p) { const u = tt / d, s = 4.6; hallBG(g, tt, 2.6, 960); mong(g, { x: 900 - 204 * s, y: 520 + 152 * s, s, t: 0, look: lerp(-.6, .9, eio(seg(u, .2, .8))), lookY: 0, brow: .2 });
  LIGHTS = [{ type: 'r', x: 960, y: 500, r: 1500, a: .45 }, BEAM(u, 1.4)]; return pc(p, u, [940, 540, 1.0], [1000, 530, 1.1]); }
function shKing(g, tt, d, p) { const u = tt / d, s = 2.0; hallBG(g, tt, 1.9, 960); hero(g, { kind: 'king', x: 960, y: 420 + 536 * s, s, arms: { L: [-30, 190], R: [30, 190] }, face: p.face });
  LIGHTS = [SUNL, BEAM(u, 1.1)]; return pc(p, eo(u), [960, 560, 1.0], [960, 540, 1.08]); }
function shGoods(g, tt, d, p) { const u = tt / d; hallBG(g, tt, 2.3, 960);
  if (p.kind === 'gold') { heap(g, 960, 930, 1300, 640, 4); sparkles(g, [[560, 420], [1330, 360], [960, 200], [1500, 640]], tt, 38); }
  else if (p.kind === 'jewel') { const R = mulberry(8), cols = [['#e0364a', '#9a1626'], ['#2f86ea', '#1a4fa0'], ['#3fb86a', '#1f7a40'], ['#b05ad8', '#6f2c96']]; for (let i = 0; i < 16; i++) { const a = R() * Math.PI, r = R() * 360, x = 960 + Math.cos(a) * r * 1.15, y = 560 - Math.sin(a) * r * .55, c = cols[i % 4]; paint(g, P2(q => star8(q, x, y, 62, .72, i, 4)), c[0], c[1], 9, 2.6); triad(g, x - 12, y - 14, 5); }
    const bw = P2(q => { q.moveTo(380, 560); q.quadraticCurveTo(960, 1100, 1540, 560); q.closePath(); }); leaf(g, bw, [380, 560, 1160, 280], { lw: 3 }); gpush(960, 700, 500, 1.2); sparkles(g, [[520, 330], [1400, 300]], tt, 34); }
  else { for (const [x, y, k] of [[460, 760, 2.0], [1460, 760, 2.0], [960, 640, 2.4]]) plate(g, x, y, k, 1.1); for (const [x, y, c] of [[760, 800, ['#ffb02e', '#c9781a']], [1160, 800, ['#e0364a', '#9a1626']], [960, 850, ['#f2cf5a', '#b88a1e']], [660, 870, ['#e0364a', '#9a1626']], [1270, 880, ['#ffb02e', '#c9781a']]]) paint(g, circ(x, y, 58), c[0], c[1], 10, 2.6); }
  LIGHTS = [SUNL, BEAM((u * 1.2) % 1, 1.3)]; return pc(p, u, [960, 540, 1.04], [960, 540, 1.12]); }
function shCrowd(g, tt, d, p) { const u = tt / d, s = 1.35; hallBG(g, tt, 1.6, 960);
  [['noble', 400, null], ['priest2', 960, null], ['noble', 1520, ['#9a5ac8', '#6a3496']]].forEach(([k, x, c], i) => hero(g, { kind: k, x, y: 450 + 536 * s + Math.sin(tt * 3 + i) * 6, s, cloth: c, arms: i === 1 ? FOLD : { L: [-30, 190], R: [30, 190] }, face: { smile: .9, mouth: i === 1 ? 0 : .25 + .2 * Math.sin(tt * 6 + i), look: -.7, lookY: -.5, raise: .5 } }));
  LIGHTS = [SUNL, BEAM(u)]; return pc(p, u, [900, 540, 1.0], [1020, 540, 1.06]); }
function shHoleHall(g, tt, d, p) { const u = tt / d, t = p.a + tt, k = eo(seg(u, .12, .8)); hallBG(g, tt, 2.4, 960); paint(g, ell(960, 880, 250, 62), '#3a2414', '#1a0c06', 14, 2.8);
  mong(g, { pose: 'up', x: 930, y: lerp(1500, 1030, k), s: 1.3, t, look: Math.sin(tt * 3) * .8, lookY: -.3, arm: [50, 20] });
  paint(g, P2(q => { q.moveTo(-1600, 880); q.lineTo(710, 880); q.ellipse(960, 880, 250, 62, 0, Math.PI, 0, true); q.lineTo(3600, 880); q.lineTo(3600, 2200); q.lineTo(-1600, 2200); q.closePath(); }), '#f2c477', '#c08a36', 18, 2.8);
  LIGHTS = [SUNL, BEAM(u, 1.3)]; return pc(p, eio(u), [960, 600, 1.08], [960, 520, 1.0]); }
function shPriests(g, tt, d, p) { const u = tt / d, s = 1.5, t = p.a + tt, a = Math.sin(t * 7) > 0; hallBG(g, tt, 1.7, 960);
  hero(g, { kind: 'priest', x: 620, y: 450 + 536 * s, s, arms: { L: [-30, 190], R: [150, -120 + Math.sin(t * 6) * 16, 30, 10] }, face: { smile: -.4, mouth: a ? say(p, tt, 'a10') : 0, look: .8, lookY: .7, brow: .7, raise: .2 } });
  hero(g, { kind: 'priest2', x: 1300, y: 470 + 536 * s, s, flip: true, arms: { L: [-150, -60, -30, 10], R: [150, -40 + Math.cos(t * 6) * 14, 30, 10] }, face: { smile: -.4, mouth: a ? 0 : say(p, tt, 'a10'), look: -.2, lookY: .7, brow: .6, wide: .4 } });
  LIGHTS = [SUNL, BEAM(u)]; return pc(p, u, [960, 540, 1.0], [960, 540, 1.07]); }
// ------------------------------------------------------------------ Kurukshetra: the poor family
function shPlain(g, tt, d, p) { const u = tt / d, m = p.mode, t = p.a + tt, dry = p.dry ?? 0;
  if (m === 'sun') { const k = eio(u); plainBG(g, tt, k, { sun: false, hy: 860, gy: 1000 }); rays(g, 960, 470, 2000, 16, tt * .2, `rgba(255,240,180,${.25 + .3 * k})`); sun(g, 960, 470, lerp(150, 300, k)); LIGHTS = [{ type: 'r', x: 960, y: 470, r: 1200, a: .5 + k * .6 }]; return pc(p, u, [960, 540, 1.0], [960, 520, 1.12]); }
  plainBG(g, tt, dry);
  if (m === 'wide') { hut(g, 520, 800, 1.55); tree(g, 1560, 800, 1.25, 3); FAM.forEach((k, i) => hero(g, { kind: k, x: 900 + i * 215, y: 930, s: .66, face: { smile: .7, look: -.3 } })); pigeon(g, 250, 930, .9, .5 + .5 * Math.sin(t * 7)); }
  if (m === 'family') FAM.forEach((k, i) => hero(g, { kind: k, x: 330 + i * 420, y: 470 + 536 * 1.25 + Math.sin(tt * 2.4 + i) * 5, s: 1.25, arms: i % 2 ? FOLD : { L: [-30, 190], R: [30, 190] }, face: { smile: .8, look: (i - 1.5) * -.3, raise: .2 } }));
  if (m === 'glean') { tree(g, 240, 800, 1.2, 3); for (const [x, y] of [[980, 900], [1100, 925], [1240, 890], [1400, 915], [1520, 900], [860, 925]]) paint(g, ell(x, y, 11, 7, .4), '#f2cf5a', '#b88a1e', 2, 1.6);
    const bend = .5 + .5 * Math.sin(t * 2.6); hero(g, { kind: 'man', x: 660, y: 940, s: 1.02, lean: .2 + .1 * bend, arms: { L: [-30, 190], R: [130, lerp(120, 230, bend), 0, 20] }, face: { smile: .3, look: .8, lookY: .9 } });
    pigeon(g, 1180, 900, 1.5, .5 + .5 * Math.sin(t * 8)); pigeon(g, 1500, 920, 1.3, .5 + .5 * Math.sin(t * 8 + 2), true); }
  if (m === 'pigeon') { for (const [x, y] of [[520, 860], [700, 900], [960, 880], [1200, 905], [1420, 870], [840, 930], [1100, 850]]) paint(g, ell(x, y, 22, 13, .4), '#f2cf5a', '#b88a1e', 4, 2.2);
    pigeon(g, 620, 850, 3.4, .5 + .5 * Math.sin(t * 8)); pigeon(g, 1380, 870, 3.0, .5 + .5 * Math.sin(t * 8 + 2), true); }
  if (m === 'bare') { hut(g, 380, 800, 1.5); bareTree(g, 1520, 800, 1.6); hero(g, { kind: 'man', x: 900, y: 950, s: .95, arms: { L: [-30, 190], R: [60, -150, 30, 0] }, face: { smile: -.6, look: .6, lookY: -.2, brow: -.8 } }); }
  if (m === 'found') { const s = 1.7, k = eo(seg(tt, .1, .7)); bareTree(g, 1650, 800, 1.3); const h = hero(g, { kind: 'man', x: 820, y: 430 + 536 * s, s, arms: { L: [-30, 190], R: [150, lerp(60, -130, k), 20, 10] }, face: { smile: lerp(-.3, 1, k), mouth: k * .4, look: .8, lookY: -.6, raise: k * .8, wide: .4 } });
    for (const [dx, r] of [[-26, -.22], [0, 0], [26, .22]]) barley(g, h.R[0] + dx, h.R[1] + 60, 1.25, r); sparkles(g, [[h.R[0] + 150, h.R[1] - 300], [h.R[0] - 170, h.R[1] - 380], [h.R[0] + 40, h.R[1] - 560]], tt, 30 * k); }
  LIGHTS = [SUNL, BEAM(u)]; return pc(p, eio(u), [960, 540, 1.0], [960, 540, 1.06]); }
// ------------------------------------------------------------------ inside the hut
function famRow(g, tt, s, y, fn, xs = [300, 640, 980, 1320]) { FAM.forEach((k, i) => hero(g, Object.assign({ kind: k, x: xs[i], y, s, sit: true, arms: LAP }, fn(k, i)))); }
function guestF(p, tt, extra) { return Object.assign({ smile: -.25, brow: -.6, look: .6 }, extra || {}); }
function shHut(g, tt, d, p) { const u = tt / d, m = p.mode, t = p.a + tt; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [{ type: 'r', x: 1700, y: 400, r: 2200, a: .45 }];
  if (m === 'plates' || m === 'empty') { paint(g, rect(-1600, -1400, 5200, 3600), '#ebc48e', '#b98a50', 18, 2.8); paint(g, rect(-200, 250, 2320, 560), '#dba54c', '#a8742a', 16, 2.8); g.strokeStyle = 'rgba(120,70,10,.35)'; g.lineWidth = 3; for (let y = 300; y < 800; y += 56) { g.beginPath(); g.moveTo(-200, y); g.lineTo(2120, y); g.stroke(); }
    [300, 740, 1180, 1620].forEach((x, i) => { const k = m === 'plates' ? popS(seg(tt, .25 + i * .55, .6 + i * .55)) : 1; if (k > 0) plate(g, x, 540, 1.5 * k, m === 'plates' ? 1 : 0); });
    if (m === 'empty') for (const [x, y] of [[330, 530], [700, 548], [1230, 532], [1600, 550], [1160, 548]]) paint(g, circ(x, y, 5), '#fffdf2', '#dccfa8', 1, 1.2);
    return pc(p, u, [960, 540, 1.0], [960, 540, 1.07]); }
  if (m === 'door') { hutIn(g, tt, { doorX: 810, k: 1.5, cx: 960 }); rays(g, 960, 330, 1600, 14, tt * .15, 'rgba(255,246,200,.35)'); const h = hero(g, { kind: 'guest', x: 960, y: 830, s: lerp(.9, 1.0, u), arms: { L: [-30, 190], R: [70, 60, 20, 20] }, face: { smile: -.2, brow: -.5, look: 0, lookY: .2 } }); paint(g, rect(h.R[0] - 8, h.R[1] - 330, 16, 560), '#8a5a34', '#5e3a1c', 4, 2.2);
    LIGHTS = [{ type: 'r', x: 960, y: 330, r: 1500, a: .7 }]; return pc(p, eio(u), [960, 560, 1.0], [960, 470, 1.3]); }
  if (m === 'guestFace') { const s = 2.05; hutIn(g, tt, { doorX: 700, k: 2.3, cx: 960 }); rays(g, 960, 300, 1700, 14, tt * .12, 'rgba(255,246,200,.3)'); hero(g, { kind: 'guest', x: 960, y: 420 + 536 * s, s, arms: { L: [-30, 190], R: [30, 190] }, face: { smile: -.3, mouth: say(p, tt, 'c1') * .7, brow: -.7, look: 0, lookY: .1 } }); return pc(p, u, [960, 540, 1.0], [960, 530, 1.08]); }
  if (m === 'dharma') { const s = 2.0, k = .5 + .5 * Math.sin(tt * 2); skyW(g, '#ffd766', '#fff3c4'); rays(g, 960, 400, 2000, 16, tt * .2, 'rgba(255,255,255,.42)'); rays(g, 960, 400, 2000, 16, -tt * .15 + .2, 'rgba(255,190,70,.3)');
    hero(g, { kind: 'guest', x: 960, y: 420 + 536 * s, s, halo: 1.25 + .03 * k, arms: { L: [-30, 190], R: p.bless ? [70, -50, 40, 10] : [30, 190] }, face: { smile: .5, mouth: (say(p, tt, 'd2') || say(p, tt, 'd3')) * .6, look: .3, raise: .2 } }); gpush(960, 130, 300, 1.2);
    LIGHTS = [{ type: 'r', x: 960, y: 400, r: 1600, a: .7 }, BEAM((u * 1.3) % 1, 1.2)]; return pc(p, u, [960, 540, 1.0], [960, 530, 1.07]); }
  if (m === 'offer' || m === 'face') { const s = 1.75, who = p.who, mo = p.id ? say(p, tt, p.id) * .7 : 0, k = m === 'offer' ? eo(seg(tt, 0, .5)) : 0; hutIn(g, tt, { doorX: 1900, k: 2.0, cx: 960 });
    const h = hero(g, { kind: who, x: p.x ?? 1020, y: 410 + 346 * s, s, sit: true, flip: true, arms: m === 'offer' ? { L: [44, 150, -10, 20], R: [lerp(40, 190, k), lerp(150, 70, k), 0, 30] } : (p.arms || LAP), face: Object.assign({ smile: .5, mouth: mo, look: .8, lookY: .1 }, p.face || {}) });
    if (m === 'offer') plate(g, h.R[0] - 40, h.R[1] - 34, 1.5, 1); if (p.plate) plate(g, (p.x ?? 1020) - 40, 410 + 346 * s - 250, 1.4, 1);
    return pc(p, eo(u), [960, 540, 1.0], [900, 540, 1.07]); }
  if (m === 'quern') { const s = 1.5; hutIn(g, tt, { doorX: 1900, k: 1.8, cx: 960 }); const rot = t * 4, hx = 1210 + Math.cos(rot) * 198, hy = 760 - 82 + Math.sin(rot) * 62 - 140;
    hero(g, { kind: 'wife', x: 640, y: 440 + 346 * s, s, sit: true, arms: { L: [44, 150, -10, 20], R: [(hx - 640) / s - 76, (hy - (440 + 346 * s)) / s + 238, 0, 40] }, face: { smile: .6, look: .8, lookY: .7 } }); quern(g, 1210, 760, 1.65, rot);
    return pc(p, u, [960, 540, 1.0], [1010, 550, 1.1]); }
  // wide views of the hut
  const DX = p.doorX ?? 1640; hutIn(g, tt, { doorX: DX });
  if (m === 'hungry') { famRow(g, tt, 1.05, 900, (k, i) => ({ face: { smile: -.6, brow: -.8, look: 0, lookY: .7, closed: i === 3 }, lean: Math.sin(tt * 1.2 + i) * .012 })); C = [[820, 560, 1.1], [1000, 560, 1.1]]; }
  if (m === 'sit') { famRow(g, tt, 1.0, 870, (k, i) => ({ face: { smile: .7, look: 0, lookY: .8 } })); [300, 640, 980, 1320].forEach(x => plate(g, x, 880, .8, 1)); C = [[900, 560, 1.06], [900, 560, 1.14]]; }
  if (m === 'smile') { famRow(g, tt, 1.0, 870, (k, i) => ({ arms: FOLD, face: { smile: .8, closed: true } })); [300, 640, 980, 1320].forEach(x => plate(g, x, 880, .8, 0)); C = [[900, 560, 1.06], [900, 540, 1.16]]; }
  if (m === 'bow') { rays(g, -100, 300, 2600, 14, tt * .1, 'rgba(255,246,190,.4)'); famRow(g, tt, 1.05, 890, (k, i) => ({ arms: FOLD, face: { smile: .8, look: -.9, lookY: -.5, raise: .7, wide: .4 } })); petals(g, tt, 14, 6); LIGHTS = [{ type: 'r', x: 0, y: 300, r: 2600, a: .7 }]; C = [[1000, 560, 1.1], [860, 560, 1.1]]; }
  if (m === 'welcome') { hero(g, { kind: 'guest', x: 1380, y: 900, s: 1.02, flip: true, arms: { L: [-30, 190], R: [30, 190] }, face: { smile: 0, brow: -.4, look: .8 } }); hero(g, { kind: 'man', x: 760, y: 900, s: 1.0, lean: .06, arms: FOLD, face: { smile: .8, look: .8, raise: .4 } }); C = [[1000, 540, 1.1], [1060, 540, 1.16]]; }
  if (m === 'wash') { hero(g, { kind: 'guest', x: 640, y: 880, s: 1.0, arms: { L: [-30, 190], R: [30, 190] }, face: { smile: .2, look: .7, lookY: .8 } }); const h = hero(g, { kind: 'man', x: 1090, y: 890, s: 1.0, sit: true, flip: true, arms: { L: [44, 150, -10, 20], R: [190, 150, 0, 20] }, face: { smile: .5, look: .9, lookY: .8 } });
    pot(g, h.R[0] - 10, h.R[1] + 20, .6, ['#d9a24a', '#a8742a']); g.strokeStyle = 'rgba(120,200,255,.9)'; g.lineWidth = 12; g.lineCap = 'round'; g.setLineDash([26, 14]); g.lineDashOffset = -t * 160; g.beginPath(); g.moveTo(h.R[0] - 50, h.R[1] - 50); g.quadraticCurveTo(h.R[0] - 170, h.R[1] - 60, 700, 866); g.stroke(); g.setLineDash([]); paint(g, ell(690, 884, 90, 16), '#bfe6ff', '#7fb8e0', 4, 2); C = [[900, 580, 1.18], [860, 600, 1.26]]; }
  if (m === 'serve') { const k = eo(seg(tt, .2, 1.0)); hero(g, { kind: 'guest', x: 560, y: 890, s: 1.12, sit: true, arms: LAP, face: { smile: .3, look: .7, lookY: .8 } }); const h = hero(g, { kind: 'man', x: 1300, y: 890, s: 1.12, sit: true, flip: true, arms: { L: [44, 150, -10, 20], R: [lerp(60, 200, k), lerp(150, 190, k), 0, 20] }, face: { smile: .7, look: .9, lookY: .5 } }); plate(g, lerp(1100, 860, k), 880, .95, 1); C = [[930, 560, 1.12], [900, 580, 1.2]]; }
  if (m === 'eat') { const s = 1.45, n = p.n || 1; hutIn(g, tt, { doorX: 1900, k: 1.6, cx: 960 }); hero(g, { kind: 'guest', x: 700, y: 430 + 346 * s, s, sit: true, arms: { L: [70, 110, -10, 20], R: [-44, 150, 10, 20] }, face: { smile: -.3, brow: -.7, look: .8, lookY: .2, raise: .3 } }); for (let i = 0; i < n; i++) plate(g, 1080 + i * 250 - (n > 2 ? 60 : 0), 870 - (i % 2) * 26, 1.0, 0); C = [[940, 550, 1.0], [1000, 550, 1.08]]; }
  if (m === 'rise') { const k = eo(seg(tt, .3, 1.6)); rays(g, 700, 330, 2400, 16, tt * .2, `rgba(255,250,210,${.5 * k})`); rays(g, 700, 330, 2400, 16, -tt * .14 + .2, `rgba(255,200,90,${.35 * k})`);
    hero(g, { kind: 'guest', x: 700, y: 900, s: 1.12, halo: .2 + 1.05 * k, arms: { L: [-30, 190], R: [lerp(30, 70, k), lerp(190, -40, k), 40, 10] }, face: { smile: lerp(-.1, .6, k), look: .6, raise: .2 } }); gpush(700, 150, 300, k);
    hero(g, { kind: 'man', x: 1240, y: 890, s: .98, sit: true, flip: true, arms: FOLD, face: { smile: .2, mouth: .4 * k, look: .9, lookY: -.7, wide: .8, raise: .9 } }); hero(g, { kind: 'wife', x: 1540, y: 890, s: .98, sit: true, flip: true, arms: FOLD, face: { smile: .2, mouth: .3 * k, look: .9, lookY: -.7, wide: .8, raise: .9 } });
    LIGHTS = [{ type: 'r', x: 700, y: 300, r: 1900, a: .3 + .7 * k }, { type: 'o', x: 700, y: 330, rad: k * 1700, w: 260, a: 1.2 * (1 - k) }]; C = [[1000, 560, 1.05], [900, 520, 1.16]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ outside: flowers, the chariot, the mongoose's hole
function shOut(g, tt, d, p) { const u = tt / d, m = p.mode, t = p.a + tt;
  if (m === 'flowers') { plainBG(g, tt, .35, { sun: false }); rays(g, 960, -200, 2600, 18, tt * .08, 'rgba(255,250,210,.4)'); hut(g, 960, 860, 2.3); petals(g, tt + 3, 34, 4); LIGHTS = [{ type: 'r', x: 960, y: 0, r: 2200, a: .6 }]; return pc(p, u, [960, 560, 1.0], [960, 520, 1.08]); }
  if (m === 'down' || m === 'up') { const k = m === 'down' ? eo(u) : ei(u); skyW(g, '#57b6f2', '#fff0c0'); rays(g, 960, 200, 2600, 18, tt * .1, 'rgba(255,255,255,.35)'); cloud(g, 180, 300, 420, 3); cloud(g, 1760, 240, 380, 5);
    if (m === 'down') { plainBG(g, tt, .35, { sun: false }); rays(g, 960, -100, 2600, 18, tt * .1, 'rgba(255,255,255,.35)'); hut(g, 330, 830, 1.5); }
    const cy = m === 'down' ? lerp(-200, 700, k) : lerp(760, 380, k), ck = m === 'down' ? .72 : .86;
    chariot(g, m === 'down' ? 1180 : 960, cy, ck, m === 'up' ? () => FAM.forEach((kd, i) => hero(g, { kind: kd, x: -225 + i * 150, y: -50, s: .68, arms: FOLD, face: { smile: .9, raise: .4, look: (i - 1.5) * -.2 } })) : null);
    petals(g, tt + 1, m === 'up' ? 10 : 22, 8, m === 'up' ? -100 : -100, m === 'up' ? 520 : 2020); if (m === 'up') petals(g, tt + 2, 10, 9, 1400, 2020); LIGHTS = [{ type: 'r', x: 960, y: cy - 300, r: 1800, a: .7 }, BEAM((u * 1.3) % 1, 1.2)]; return pc(p, u, [960, 540, 1.0], [960, m === 'up' ? 500 : 540, 1.06]); }
  // the yard: the hut, the hole, the flour that was left
  const HX = 1320, HY = 880; plainBG(g, tt, .85); hut(g, 380, 830, 1.8); paint(g, ell(760, 900, 150, 26), '#fffdf2', '#dccfa8', 6, 2.2); plate(g, 640, 880, .7, 0); plate(g, 880, 870, .7, 0);
  if (m === 'peek') { paint(g, ell(HX, HY, 150, 40), '#3a2414', '#1a0c06', 10, 2.8); const k = eo(seg(u, .1, .7)); mong(g, { pose: 'up', x: HX + 20, y: lerp(HY + 640, HY + 400, k), s: 1.0, gold: 0, flip: true, t, look: Math.sin(tt * 4) * .8, lookY: -.2 });
    paint(g, P2(q => { q.moveTo(-1400, HY); q.lineTo(HX - 150, HY); q.ellipse(HX, HY, 150, 40, 0, Math.PI, 0, true); q.lineTo(3400, HY); q.lineTo(3400, 2400); q.lineTo(-1400, 2400); q.closePath(); }), '#eac68a', '#b08444', 18, 2.8);
    LIGHTS = [SUNL]; return pc(p, eio(u), [HX - 60, 790, 1.8], [HX - 100, 770, 2.0]); }
  paint(g, ell(HX, HY, 150, 40), '#3a2414', '#1a0c06', 10, 2.8);
  if (m === 'creep') { mong(g, { x: lerp(HX - 40, 1000, eio(u)), y: 930, s: .8, gold: 0, flip: true, t, walk: 1, look: .8, lookY: .3 }); LIGHTS = [SUNL]; return pc(p, eio(u), [1150, 740, 1.5], [960, 740, 1.6]); }
  if (m === 'dust') { const k = seg(tt, .3, d); mong(g, { x: 1090, y: 935, s: .95, gold: 0, flip: true, t, walk: 0, look: .9, lookY: .8, tilt: .16 + Math.sin(t * 9) * .04 }); sparkles(g, [[700, 860 - k * 120], [800, 840 - k * 170], [760, 780 - k * 150], [640, 820 - k * 90], [860, 880 - k * 60]], tt, 22 + 10 * k);
    LIGHTS = [SUNL, { type: 'r', x: 760, y: 850, r: 600, a: .6 * k }]; return pc(p, eio(u), [900, 770, 1.7], [860, 780, 1.85]); }
  if (m === 'turn') { const F = .55, on = tt >= F, th = tt - F; if (on) rays(g, 960, 760, 2200, 16, tt * .3, `rgba(255,246,200,${.45 * (1 - seg(th, .6, 2.2) * .6)})`);
    mong(g, { x: 1090, y: 935, s: .95, gold: on ? 1 : 0, flip: true, t, look: .6, lookY: on ? .3 : .8, wide: on ? 1 : 0, brow: on ? -.6 : 0, tilt: on ? -.1 : .16 });
    if (on) sparkles(g, [[640, 700], [1300, 640], [820, 560], [1180, 500], [560, 860], [1420, 820]], tt, 30); else sparkles(g, [[760, 720], [820, 690], [700, 740]], tt, 30);
    LIGHTS = [SUNL, { type: 'o', x: 960, y: 800, rad: seg(th, 0, 1.3) * 1700, w: 240, a: on ? 1.7 * (1 - seg(th, 0, 1.3)) : 0 }, BEAM(seg(th, .2, 1.6), on ? 1.3 : 0)]; return pc(p, eo(seg(tt, F, F + .8)), [880, 780, 1.8], [940, 740, 1.5]); }
  if (m === 'self') { mong(g, { pose: 'up', x: 1000, y: 950, s: 1.15, flip: true, t, look: .2, lookY: 1, wide: 1, brow: -.5, arm: [70, lerp(60, -10, .5 + .5 * Math.sin(tt * 3))], talk: say(p, tt, 'e3') }); sparkles(g, [[640, 420], [1300, 380]], tt, 26); LIGHTS = [SUNL, BEAM(u, 1.4)]; return pc(p, u, [940, 640, 1.4], [940, 630, 1.5]); }
  return { x: 960, y: 540, z: 1 }; }
function shRoad(g, tt, d, p) { const u = tt / d, t = p.a + tt, sc = -tt * 260; plainBG(g, tt, 0, { gy: 800 });
  if (p.bg === 'altar') { g.save(); g.translate(sc + 1500, 0); for (const x of [-260, 260]) pillar(g, x, 300, 830); altar(g, 0, 830, 1.5, t); hero(g, { kind: 'priest', x: 520, y: 880, s: .8, arms: FOLD, face: { smile: .4, closed: true } }); g.restore(); }
  else { g.save(); g.translate(sc + 1500, 0); palace(g, 0, 800, 1.05); altar(g, 620, 850, 1.0, t); g.restore(); }
  mong(g, { x: 900, y: 940, s: 1.3, t, walk: 1, look: .8, lookY: -.4, smile: .6 });
  LIGHTS = [SUNL, BEAM((u * 1.3) % 1, 1.2)]; return pc(p, u, [960, 560, 1.0], [960, 560, 1.05]); }
function shScale(g, tt, d, p) { const t = p.a + tt, k = eio(seg(t, L_('m2') - .2, L_('m2') + 1.3)), tilt = lerp(-.16, .2, k) + Math.sin(t * 2) * .012 * (1 - k * .5); skyW(g, '#ffd766', '#fff3c4'); rays(g, 960, 300, 2400, 16, t * .1, 'rgba(255,255,255,.4)'); rays(g, 960, 300, 2400, 16, -t * .07 + .2, 'rgba(255,190,70,.28)');
  paint(g, rect(-1400, 730, 4800, 1400), '#f2c477', '#c08a36', 18, 2.8); scale2(g, 960, 740, 1.12, tilt); sparkles(g, [[1700, 300], [240, 260], [1500, 620]], tt, 26);
  LIGHTS = [{ type: 'r', x: 960, y: 300, r: 1900, a: .6 }, BEAM((t * .2) % 1, 1.1)]; return p.zoom ? { x: 1230, y: 520, z: 1.3 + tt * .012 } : { x: 960, y: 560, z: 1.0 + (t - L_('m1')) * .006 }; }
// ------------------------------------------------------------------ moral and question cards (in the caption band, same big type)
function card(c, lines, k) { if (k <= 0) return; const h = lines.length * 100 + 44, y0 = 1058 - h + (1 - eo(k)) * 40; c.save(); c.globalAlpha = Math.min(1, k * 1.6); c.beginPath(); c.roundRect(240, y0, 1440, h, 30); c.fillStyle = '#fff6dc'; c.shadowColor = 'rgba(40,20,0,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#c8901a'; c.lineWidth = 8; c.stroke(); c.restore();
  lines.forEach((l, i) => capDraw(c, capWords(l), 960, y0 + 22 + 50 + i * 100, { font: '700 80px Fredoka', fill: '#2a1a40', hi: '#c8321f', maxw: 1360 })); }
// ------------------------------------------------------------------ one frame
function render(t) { t = clamp(t, 0, DUR - 1e-4); let sh = SHOTS[0]; for (const s_ of SHOTS) if (t >= s_.a) sh = s_;
  resetCtx(FRg); MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H); MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' }; GP = []; setZoom(1);
  const tt = t - sh.a, d = sh.b - sh.a; FRg.setTransform(1, 0, 0, 1, 0, 0);
  const cm = sh.cam(tt, d), c = { x: cm.x, y: cm.y, z: cm.z, r: 0 }, Mx = camMatrix(c); setZoom(c.z); FRg.setTransform(Mx); GP = []; sh.f(FRg, tt, d, sh.p);
  FRg.setTransform(1, 0, 0, 1, 0, 0); FRg.save(); FRg.globalCompositeOperation = 'multiply'; FRg.globalAlpha = .1; FRg.fillStyle = FRg.createPattern(GRAINC, 'repeat'); FRg.fillRect(0, 0, W, H); FRg.restore(); MK = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(FR, 0, 0);
  glintPass(Mx, LIGHTS, .62); glowPass(.5); flashes(Mx, LIGHTS);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; setZoom(1);
  const cut = t - sh.a, cl = sh.p.soft ? .45 : .1; if (cut < cl && sh.a > 0) { ctx.fillStyle = `rgba(255,250,235,${(sh.p.soft ? .85 : .5) * (1 - cut / cl)})`; ctx.fillRect(0, 0, W, H); }
  if (window.NOSUB) return;
  topLabel(ctx, 'THE HALF-GOLDEN MONGOOSE', 318, 70, { font: '38px "Lilita One"', h: 66, bg: 'rgba(42,20,70,.9)', fg: '#ffd23a', edge: '#ffd23a', edgeW: 3, k: 1 - seg(t, L_('a2') - .4, L_('a2')) });
  const q = t < L_('m1') - .15 ? capAt(CUES, t) : null; if (q) capDraw(ctx, q.words, 960, 978, { font: '700 88px Fredoka', fill: q.who !== 'N' ? '#fff3b8' : '#ffffff', hi: '#ffd23a', stroke: '#1d1033', lw: 18, maxw: 1800, pop: .94 + .06 * eo(seg(t, q.a - .04, q.a + .08)) });
  card(ctx, ['A gift is not measured by', 'how *much* you give.'], seg(t, L_('m1') - .1, L_('m1') + .2) * (1 - seg(t, L_('m2') - .2, L_('m2') - .05)));
  card(ctx, ['It is measured by', 'how much you have *left.*'], seg(t, L_('m2') - .05, L_('m2') + .25) * (1 - seg(t, L_('m3') - .3, L_('m3') - .12)));
  card(ctx, ['Who is the most *generous*', 'person you know?'], seg(t, L_('m3') - .12, L_('m3') + .2));
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(255,246,220,${ss(out) * .9})`; ctx.fillRect(0, 0, W, H); } }
(async () => {
  META = await (await fetch('meta.json')).json(); { let f = 0; for (const m of META) { S.push(f / 30); f += m.frames; } S.push(f / 30); } DUR = S[META.length];
  META.forEach((m, i) => m.marks.forEach(k => { LN[k.id] = { a: S[i] + k.start, b: S[i] + k.end }; }));
  await Promise.all(['700 88px Fredoka', '38px "Lilita One"'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); OCC = cnv(W, H); OCCg = OCC.getContext('2d', { willReadFrequently: true }); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
  const at = (id, f = 0) => L_(id) - .1 + (LE(id) - L_(id)) * f;   // a cut just before a line, or part-way through it
  const list = [
    [0, shPour, {}], [at('h2'), shHall, { mode: 'enter' }], [at('h2', .52), shMong, { pose: 'walk', s: 1.5, x: 1000, flip: true, walk: 1, face: { look: .8 }, c0: [1060, 540, 1.0], c1: [900, 540, 1.06] }], [at('h3'), shMong, { pose: 'up', s: 1.55, y: 960, spark: [[520, 300], [1420, 260], [1500, 620]], face: { look: .7, smile: .5 }, bk: 1.6 }],
    [at('a1'), shHall, { mode: 'give', c0: [760, 540, 1.12], c1: [1100, 540, 1.12] }], [at('a2'), shKing, { face: { smile: .7, look: .2, raise: .2 } }], [at('a2', .42), shHall, { mode: 'give', c0: [820, 600, 1.3], c1: [780, 620, 1.4] }],
    [at('a3'), shGoods, { kind: 'gold' }], [at('a3', .3), shGoods, { kind: 'jewel' }], [at('a3', .58), shGoods, { kind: 'food' }], [at('a4'), shCrowd, {}],
    [at('a5'), shHoleHall, {}], [at('a6'), shEye, {}], [at('a6', .4), shMong, { pose: 'walk', s: 1.6, x: 900, walk: 1, face: { look: .8 }, c0: [800, 540, 1.0], c1: [1040, 540, 1.04], bk: 1.5 }],
    [at('a7'), shMong, { pose: 'up', s: 1.5, y: 950, face: { look: .8, brow: .5 }, c0: [960, 560, 1.0], c1: [990, 520, 1.1] }], [at('a7', .45), shMong, { pose: 'up', s: 1.5, y: 950, ring: .5, open: .9, face: { look: .8, brow: .6 }, c0: [1040, 330, 1.7], c1: [1040, 320, 1.95] }], [at('a8'), shMong, { pose: 'up', s: 1.6, y: 990, id: 'a8', arm: [80, -30], face: { look: .8, brow: .6 }, c0: [1000, 500, 1.1], c1: [1000, 480, 1.18] }], [at('a8', .5), shHall, { mode: 'silent', c0: [960, 580, 1.12], c1: [900, 600, 1.2] }],
    [at('a9'), shKing, { face: { smile: -.3, mouth: .35, look: .5, lookY: .8, wide: .9, raise: 1 } }], [at('a10'), shPriests, {}], [at('a10', .5), shHall, { mode: 'priests', c0: [1200, 610, 1.25], c1: [1120, 620, 1.3] }],
    [at('a11'), shMong, { pose: 'up', s: 1.5, y: 950, id: 'a11', arm: [70, 10], face: { look: .7, brow: -.2, smile: .3 }, c0: [960, 540, 1.0], c1: [980, 510, 1.1] }], [at('a11', .42), shHall, { mode: 'hope', c0: [900, 600, 1.2], c1: [880, 620, 1.32] }],
    [at('b1'), shPlain, { mode: 'wide', soft: true, c0: [760, 540, 1.1], c1: [1100, 560, 1.16] }], [at('b1', .36), shPlain, { mode: 'family', c0: [700, 540, 1.1], c1: [960, 540, 1.1] }], [at('b1', .7), shPlain, { mode: 'family', c0: [1380, 520, 1.5], c1: [1420, 520, 1.6] }],
    [at('b2'), shPlain, { mode: 'glean' }], [at('b2', .5), shPlain, { mode: 'pigeon' }], [at('b3'), shPlain, { mode: 'sun' }], [at('b4'), shPlain, { mode: 'bare', dry: 1, c0: [1100, 540, 1.1], c1: [900, 540, 1.16] }],
    [at('b5'), shHut, { mode: 'hungry' }], [at('b6'), shPlain, { mode: 'found', dry: 1 }], [at('b7'), shHut, { mode: 'quern' }], [at('b7', .42), shHut, { mode: 'plates' }], [at('b8'), shHut, { mode: 'sit' }], [at('b9'), shHut, { mode: 'door' }],
    [at('c1'), shHut, { mode: 'guestFace' }], [at('c2'), shHut, { mode: 'welcome', doorX: 1480 }], [at('c2', .3), shHut, { mode: 'wash' }], [at('c2', .64), shHut, { mode: 'serve' }], [at('c3'), shHut, { mode: 'eat', n: 1 }],
    [at('c4'), shHut, { mode: 'face', who: 'wife', face: { smile: .1, look: .9, lookY: .1, brow: -.4 }, plate: true }], [at('c5'), shHut, { mode: 'offer', who: 'wife', id: 'c5' }],
    [at('c6'), shHut, { mode: 'face', who: 'man', x: 960, face: { smile: -.5, look: -.8, brow: -.9, raise: .3 }, c0: [960, 540, 1.0], c1: [1000, 540, 1.08] }], [at('c6', .45), shHut, { mode: 'face', who: 'wife', face: { smile: .3, lookY: .9, look: .3, brow: -.5 }, plate: true, c0: [940, 520, 1.1], c1: [940, 520, 1.2] }],
    [at('c7'), shHut, { mode: 'offer', who: 'wife', id: 'c7', face: { smile: .6, raise: .3 } }], [at('c8'), shHut, { mode: 'eat', n: 2 }], [at('c9'), shHut, { mode: 'offer', who: 'son' }], [at('c10'), shHut, { mode: 'offer', who: 'dil' }],
    [at('c11'), shHut, { mode: 'empty' }], [at('c12'), shHut, { mode: 'smile' }],
    [at('d1'), shHut, { mode: 'rise' }], [at('d2'), shHut, { mode: 'dharma' }], [at('d3'), shHut, { mode: 'bow' }], [at('d3', .5), shHut, { mode: 'dharma', bless: true }], [at('d4'), shOut, { mode: 'flowers' }], [at('d5'), shOut, { mode: 'down' }], [at('d5', .42), shOut, { mode: 'up' }],
    [at('e1'), shOut, { mode: 'peek', soft: true }], [at('e2'), shMong, { pose: 'up', s: 1.5, y: 950, id: 'e2', arm: [50, 20], face: { look: .6, smile: .2 } }], [at('e2', .5), shOut, { mode: 'creep' }], [at('e3'), shOut, { mode: 'dust' }], [at('e3', .36), shOut, { mode: 'turn' }], [at('e3', .78), shOut, { mode: 'self' }],
    [at('e4'), shRoad, { bg: 'altar' }], [at('e4', .36), shRoad, { bg: 'palace' }], [at('e4', .7), shMong, { pose: 'up', bg: 'plain', s: 1.6, y: 990, id: 'e4', face: { look: .7, lookY: -.6, smile: .7 }, c0: [1000, 480, 1.1], c1: [1000, 470, 1.18] }],
    [at('e5'), shHall, { mode: 'hope', c0: [820, 600, 1.2], c1: [860, 620, 1.3] }], [at('e5', .5), shMong, { pose: 'up', s: 1.55, y: 960, id: 'e5', heap: 1650, face: { look: .8, lookY: -.7, smile: .7 }, spark: [[1400, 300], [1750, 420]] }],
    [at('e6'), shMong, { pose: 'walk', s: 1.75, x: 960, y: 900, id: 'e6', beam: false, face: { look: -.6, lookY: .7, brow: -.8, smile: -.6 }, c0: [1240, 560, 1.25], c1: [620, 600, 1.25] }],
    [at('e7'), shHall, { mode: 'gone', puff: true, c0: [900, 620, 1.3], c1: [900, 600, 1.2] }], [at('e8'), shKing, { face: { smile: -.2, closed: true, brow: -.5 } }], [at('e8', .5), shHall, { mode: 'gone', c0: [960, 540, 1.1], c1: [960, 540, 1.0] }],
    [at('m1'), shScale, { soft: true }], [at('m3'), shScale, { zoom: true }],
  ];
  const scratch = cnv(8, 8).getContext('2d');
  SHOTS = list.map(([a, f, p], i) => { const P = Object.assign({ a }, p); return { a, b: i + 1 < list.length ? list[i + 1][0] : DUR, f, p: P, cam(tt, d) { const mk0 = MK, gp0 = GP, l0 = LIGHTS; MK = null; GP = []; const c = f(scratch, tt, d, P); MK = mk0; GP = gp0; LIGHTS = l0; return c; } }; });
  CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 34)));
  EV = SHOTS.map(s => ({ t: s.a, type: 'cut', f: s.f.name, mode: s.p.mode || s.p.pose || s.p.kind || '' }));
  window.DUR = DUR; window.EV = EV; window.S = S; window.T = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.a])); window.TE = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.b])); window.SHOTS = SHOTS; window.render = render; render(0); window.READY = true;
})();
