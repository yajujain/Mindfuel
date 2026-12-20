'use strict';
// "The Boy Who Held Up a Mountain" (Krishna lifts Govardhana hill; Bhagavata Purana, Canto 10, chapters 24 and 25): a Sunlit Miniature long video, 1920 x 1080, 30 fps.
// Built on examples/sunlit_dog_long: shots are found by line id (LN), each shot function draws one frame and returns its camera.
// Krishna is drawn as a serene boy of seven (kr() in govardhan.js). The crowd under the hill is one painted scene; many shots are camera crops of it.
let META, S = [], DUR = 0, CUES = [], SHOTS = [], EV = [], LIGHTS = [], LN = {};
const L_ = id => LN[id].a, LE = id => LN[id].b;
const SUNL = { type: 'r', x: 1500, y: 120, r: 2600, a: .5 }, STL = { type: 'r', x: 960, y: 300, r: 2200, a: .4 };
const BEAM = (u, a = 1) => ({ type: 'b', x: lerp(-300, 2300, u), y: 540, nx: .9, ny: .44, w: 300, a });
const cam = (u, a, b) => ({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u) });
const pc = (p, u, a, b) => cam(u, p.c0 || a, p.c1 || b);
const say = (p, tt, id) => { const t = p.a + tt, l = LN[id]; return l && t > l.a && t < l.b ? .25 + .75 * Math.abs(Math.sin(t * 9)) : 0; };
const DOWN = { L: [-30, 190], R: [30, 190] }, LAP = { L: [44, 150, -10, 20], R: [-44, 150, 10, 20] }, FOLD = { L: [66, 96, -10, 30], R: [-66, 96, 10, 30] }, OPEN = { L: [-90, -150, -30, 0], R: [90, -150, 30, 0] }, BLESS = { L: [-30, 190], R: [60, -60, 40, 10] };
const HOLD = { L: [-14, 176, -26, 20], R: [-50, -400, 70, 0] };
const bob = (t, k = 14) => -Math.abs(Math.sin(t * 10)) * k;
const frac = x => x - Math.floor(x);
const shake = (c, tt, j) => ({ x: c.x + Math.sin(tt * 47) * j, y: c.y + Math.cos(tt * 39) * j, z: c.z });
const flash = (t, ph = 0, rate = .8) => { const f = frac(t * rate + ph); return f < .16 ? 1 - f / .16 : 0; };
const fig = (g, o) => o.kind === 'krishna' ? kr(g, o) : hero(g, Object.assign(['kid', 'girl'].includes(o.kind) ? { head: HD } : {}, o));
// ------------------------------------------------------------------ a close-up of one figure
function bgOf(g, t, p) { const b = p.bg || 'village';
  if (b === 'village') villageBG(g, t, { k: p.k || 1.8, cx: p.cx ?? 600, hx: p.hx, huts: p.huts });
  else if (b === 'storm') { villageBG(g, t, { k: 1.8, cx: p.cx ?? 600, storm: 1, hill: p.hill }); stormClouds(g, t, 40); rain(g, t, 80, { sd: 5 }); }
  else if (b === 'under' || b === 'undersun') { stormBG(g, t, { sun: b === 'undersun' ? 1 : 0, hy: 700 }); if (b === 'undersun') rainbow(g, 300, 900, 700, .6); hillG(g, 960, p.by ?? -70, 1.6, { lift: true }); const gr = g.createRadialGradient(960, 520, 60, 960, 520, 900); gr.addColorStop(0, 'rgba(255,240,180,.34)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(-400, 50, 2800, 1200); }
  else heavenBG(g, t, b === 'heavend' ? (p.dk ?? .8) : (p.dk ?? 0), { throne: false }); }
function shFace(g, tt, d, p) { const u = tt / d, t = p.a + tt, child = ['krishna', 'kid', 'girl'].includes(p.kind), s = p.s ?? (child ? 1.75 : 2.0); bgOf(g, t, p);
  const f = Object.assign({}, p.face || {}); if (p.id) f.mouth = say(p, tt, p.id) * (p.mk ?? .7); if (p.tears) f.tear = (tt * .6) % 1;
  fig(g, { kind: p.kind, x: p.x ?? 960, y: (p.y0 ?? (child ? 470 : 420)) + 536 * s, s, flip: p.flip, arms: p.arms, face: f, lean: p.lean, halo: p.halo });
  if (p.bg === 'storm') rain(g, t, 50, { sd: 9, hail: p.hail || 0 });
  const fl = p.bg === 'storm' || p.bg === 'heavend' ? flash(t, .3) : 0;
  LIGHTS = p.bg === 'storm' ? [STL, { type: 'r', x: 300, y: 100, r: 2400, a: fl }] : p.bg === 'under' ? [{ type: 'r', x: 960, y: 420, r: 1500, a: .8 }] : [SUNL, BEAM(u, 1.1)];
  return pc(p, eo(u), [960, 540, 1.0], [960, 530, 1.08]); }
// ------------------------------------------------------------------ Vraja in the sun
function feastProps(g, tt, k = 1) { altar(g, 960, 935, .85, tt); pot(g, 610, 945, .95); pot(g, 715, 962, .72, ['#d9a24a', '#a8742a']); pot(g, 520, 965, .7, ['#b8552e', '#7a3018']); fruitPlate(g, 1250, 955, 1.25); plate(g, 1440, 972, 1.15, 1); plate(g, 1150, 985, .9, 1); }
function shVillage(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  if (m === 'vista') { villageBG(g, t, {}); cow(g, { x: 720, y: 955, s: .82, t, down: .85 + .1 * Math.sin(t * 2) }); cow(g, { x: 1180, y: 935, s: .6, flip: true, t }); cow(g, { x: 990, y: 968, s: .4, t, col: ['#f6e6c8', '#c9ae80'] });
    hero(g, { kind: 'gopa', x: 380, y: 960, s: .8, arms: { L: [-30, 190], R: [120, -40, 20, 0] }, face: { smile: .8, look: .8 } }); C = [[860, 560, 1.05], [1020, 540, 1.16]]; }
  if (m === 'herd') { villageBG(g, t, { k: 1.25, cx: 700 }); hero(g, { kind: 'gopa', x: 500, y: 985, s: 1.0, arms: { L: [-30, 190], R: [170, 60, 0, 30] }, face: { smile: .9, look: .8, lookY: .2 } }); cow(g, { x: 1010, y: 990, s: 1.0, flip: true, t, garland: true }); hero(g, { kind: 'gopi', x: 1420, y: 985, s: .98, flip: true, arms: FOLD, face: { smile: .8, look: .7 } }); C = [[880, 600, 1.12], [980, 600, 1.22]]; }
  if (m === 'cowface') { villageBG(g, t, { k: 1.8, cx: 300 }); cow(g, { x: 720, y: 985, s: 1.6, t, garland: true }); cow(g, { x: 1520, y: 1000, s: .8, flip: true, t, col: ['#f6e6c8', '#c9ae80'] }); C = [[960, 600, 1.0], [1010, 580, 1.1]]; }
  if (m === 'feast') { villageBG(g, t, { hx: 1400, hk: .6 }); feastProps(g, tt); hero(g, { kind: 'gopa2', x: 300, y: 965, s: .9, arms: { L: [-60, -150, -20, 0], R: [20, -160, 30, 0] }, face: { smile: .8, look: .8 } }); pot(g, 300 - 20, 965 - .9 * 600, .6, ['#d9a24a', '#a8742a']);
    hero(g, { kind: 'gopi2', x: 1680, y: 965, s: .9, flip: true, arms: { L: [-30, 190], R: [150, 60, 0, 30] }, face: { smile: .8, look: .8, lookY: .3 } }); petals(g, tt, 10, 4); C = [[960, 580, 1.0], [960, 600, 1.15]]; }
  if (m === 'ask') { villageBG(g, t, { k: 1.3, cx: 400, hill: false }); pot(g, 300, 985, 1.1); pot(g, 440, 1000, .8, ['#d9a24a', '#a8742a']); fruitPlate(g, 1560, 990, 1.2);
    hero(g, { kind: 'nanda', x: 1150, y: 985, s: 1.04, flip: true, arms: p.na || DOWN, face: Object.assign({ smile: .4, look: .8, lookY: .6, mouth: p.nid ? say(p, tt, p.nid) * .6 : 0 }, p.nf || {}) });
    const tk = p.turn ? eo(seg(tt, .1, .7)) : 1; kr(g, { x: 790, y: 988, s: .68, arms: p.ka || DOWN, face: Object.assign({ smile: .5, look: lerp(-.8, .8, tk), lookY: lerp(.2, -.7, tk), raise: .4, mouth: p.kid ? say(p, tt, p.kid) * .6 : 0 }, p.kf || {}) }); C = [[960, 620, 1.3], [970, 610, 1.42]]; }
  if (m === 'point') { villageBG(g, t, { hx: 1400, hk: .95, huts: [[110, .8]], trees: [] }); cow(g, { x: 1120, y: 905, s: .5, t, down: .9 }); cow(g, { x: 1560, y: 910, s: .5, flip: true, t, down: .8 });
    hero(g, { kind: 'nanda', x: 300, y: 965, s: 1.0, arms: DOWN, face: { smile: .3, look: .8, lookY: -.2, raise: .4 } }); const k = eo(seg(tt, 0, .5));
    kr(g, { x: 590, y: 968, s: .8, arms: { L: [-30, 190], R: [lerp(30, 180, k), lerp(190, -150, k), 20, -10] }, face: { smile: .7, look: .9, lookY: -.3, mouth: p.id ? say(p, tt, p.id) * .6 : 0 } }); C = [[900, 560, 1.08], [1040, 540, 1.18]]; }
  if (m === 'hill') { villageBG(g, t, { hx: 960, hk: 1.3, huts: [], trees: [] }); cow(g, { x: 480, y: 935, s: .78, t, down: .9 }); cow(g, { x: 1330, y: 945, s: .8, flip: true, t, down: p.drink ? .95 : .2 }); cow(g, { x: 900, y: 960, s: .42, t, col: ['#f6e6c8', '#c9ae80'] }); sparkles(g, [[1020, 560], [700, 380]], tt, 18); C = [[700, 560, 1.2], [1200, 520, 1.2]]; }
  if (m === 'elders') { villageBG(g, t, { k: 1.3, cx: 960, hill: false, huts: [[120, 1.0], [1800, .9]], trees: [] }); const k = seg(tt, d * .45, d * .7), lk = Math.sin(tt * 2.6);
    hero(g, { kind: 'nanda', x: 520, y: 1010, s: 1.12, arms: k > .5 ? FOLD : DOWN, face: { smile: lerp(.1, .9, k), look: .8, lookY: 0 } });
    hero(g, { kind: 'elder', x: 960, y: 1010, s: 1.12, arms: FOLD, face: { smile: lerp(0, .9, k), look: lerp(lk * .9, 0, k), raise: .3 } });
    hero(g, { kind: 'elder2', x: 1400, y: 1010, s: 1.12, flip: true, arms: DOWN, face: { smile: lerp(.1, .9, k), look: .8, lookY: 0 } }); C = [[960, 520, 1.05], [960, 500, 1.16]]; }
  if (m === 'offer') { villageBG(g, t, { hx: 1220, hk: 1.02, huts: [], trees: [[-220, 1.2, 3]] }); fruitPlate(g, 900, 905, 1.0); plate(g, 1090, 918, 1.0, 1); pot(g, 1290, 910, .8); fruitPlate(g, 1470, 905, .9); plate(g, 730, 925, .8, 1);
    cow(g, { x: 400, y: 975, s: .88, t, garland: true }); hero(g, { kind: 'yashoda', x: 130, y: 975, s: .9, arms: FOLD, face: { smile: .9, look: .8, lookY: -.3 } }); kr(g, { x: 690, y: 985, s: .64, arms: FOLD, face: { smile: .9, look: .8, lookY: -.5 } }); petals(g, tt, 16, 6); sparkles(g, [[1220, 300], [1560, 520], [900, 480]], tt, 22); C = [[900, 560, 1.05], [1010, 540, 1.18]]; }
  if (m === 'mushroom') { villageBG(g, t, { k: 1.5, cx: 300 }); const k = popS(seg(tt, .1, .7)), h = fig(g, { kind: 'kid', x: 900, y: 1010, s: .95, arms: { L: [-30, 190], R: [-30, lerp(100, -300, k), 60, 0] }, face: { smile: 1, mouth: .3, look: .5, lookY: -.6, raise: .5 } }), mx = h.R[0], my = h.R[1];
    paint(g, rect(mx - 16, my - 150, 32, 160), '#fff6dc', '#d8c8a0', 5, 2.2); paint(g, P2(q => { q.moveTo(mx - 170, my - 140); q.quadraticCurveTo(mx, my - 370, mx + 170, my - 140); q.quadraticCurveTo(mx, my - 110, mx - 170, my - 140); q.closePath(); }), '#e0483a', '#a0241c', 12, 2.6); for (const [dx, dy, r] of [[-80, -190, 20], [10, -240, 26], [90, -180, 18], [-20, -170, 13]]) paint(g, circ(mx + dx, my + dy, r), '#fffaf0', null, 0, 1.6);
    fig(g, { kind: 'girl', x: 1320, y: 1010, s: .85, flip: true, arms: FOLD, face: { smile: 1, mouth: .3, look: .8, lookY: -.3 } }); C = [[980, 540, 1.0], [1000, 520, 1.1]]; }
  if (m === 'placed') { villageBG(g, t, { hx: 1060, hk: 1.15, huts: [[130, .8]], trees: [] }); rainbow(g, 1060, 830, 980, .7); sparkles(g, [[420, 800], [1700, 800], [1060, 200], [760, 520], [1400, 480]], tt, 26); kr(g, { x: 420, y: 965, s: .66, halo: 1.45, arms: DOWN, face: { smile: .9, look: .8, lookY: -.3 } }); C = [[960, 560, 1.0], [1000, 540, 1.1]]; }
  if (m === 'hug') { villageBG(g, t, { hx: 1560, hk: .75, huts: [[150, .9]] }); rainbow(g, 1300, 830, 900, .55);
    fig(g, { kind: 'kid', x: 330, y: 985 + bob(t, 26), s: .5, arms: OPEN, face: { smile: 1, mouth: .5, look: .8 } }); fig(g, { kind: 'girl', x: 500, y: 985 + bob(t + .15, 26), s: .48, arms: OPEN, face: { smile: 1, mouth: .5, look: .8 } });
    hero(g, { kind: 'yashoda', x: 1380, y: 1000, s: 1.02, flip: true, arms: FOLD, face: { smile: .9, look: .8, lookY: .3, tear: (tt * .4) % 1 } }); cow(g, { x: 1700, y: 990, s: .7, flip: true, t });
    hero(g, { kind: 'nanda', x: 800, y: 1020, s: 1.32, sit: true, arms: { L: [44, 150, -10, 20], R: [215, 110, 0, 40] }, face: { smile: .8, closed: true, brow: -.5, tear: (tt * .45) % 1 } });
    kr(g, { x: 1040, y: 1020, s: .95, flip: true, arms: { L: [-30, 190], R: [110, 140, 0, 30] }, face: { smile: .9, closed: true } }); C = [[940, 590, 1.12], [940, 570, 1.28]]; }
  if (m === 'descend') { skyW(g, '#57b6f2', '#fff0c0'); rays(g, 960, -100, 2600, 16, tt * .2, 'rgba(255,250,210,.5)'); cloud(g, 200, 240, 460, 3); cloud(g, 1740, 330, 420, 5); rainbow(g, 500, 1250, 900, .5); const y = lerp(-200, 760, eo(u)); hillG(g, 960, 1560, 1.2);
    chariot(g, 960, y, .9, () => hero(g, { kind: 'indra', x: 0, y: -50, s: .86, arms: FOLD, face: { smile: -.2, look: 0, lookY: .7, brow: -.5 } })); sparkles(g, [[420, y - 200], [1500, y - 330], [1380, y + 60]], tt, 28); LIGHTS = [{ type: 'r', x: 960, y: y - 300, r: 1800, a: .9 }, BEAM((u * 1.3) % 1, 1.3)]; C = [[960, 300, 1.0], [960, 520, 1.1]]; }
  if (m === 'bow') { villageBG(g, t, { hx: 300, hk: .9, huts: [], trees: [] }); rainbow(g, 300, 830, 800, .6); chariot(g, 1640, 820, .46, null); const k = p.k0 != null ? p.k0 : eo(seg(tt, .3, 1.3)), wk = p.walk ? 1 - eo(seg(tt, 0, d * .8)) : 0;
    kr(g, { x: 740, y: 975, s: .72, halo: 1.45, arms: k > .6 ? BLESS : DOWN, face: { smile: .7, look: .8, lookY: -.3 } });
    hero(g, { kind: 'indra', x: 1180 + wk * 260, y: 980 + (wk > 0 ? bob(t, 8) : 0), s: 1.0, flip: true, lean: .2 * k, arms: FOLD, face: { smile: -.1, closed: k > .5, look: .8, lookY: .7, brow: -.6 } }); sparkles(g, [[740, 420], [1000, 300]], tt, 20); C = [[960, 590, 1.15], [960, 600, 1.3]]; }
  if (m === 'final') { villageBG(g, t, { hx: 1180, hk: 1.0, huts: [[110, .8]], trees: [] }); rainbow(g, 1180, 830, 940, .7); cow(g, { x: 820, y: 930, s: .62, flip: true, t }); cow(g, { x: 1010, y: 940, s: .36, flip: true, t, col: ['#f6e6c8', '#c9ae80'] });
    kr(g, { x: 500, y: 925, s: .72, halo: 1.45, arms: BLESS, face: { smile: .9, look: .5, lookY: 0 } }); sparkles(g, [[500, 380], [1180, 220], [1600, 520]], tt, 22); C = [[960, 730, 1.0], [960, 720, 1.06]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ Indra above the clouds
function shHeaven(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)]; const SY = 880 - 180 * 1.05 + 8;
  const mini = (lift) => q => { q.fillStyle = lift ? '#5a6cb4' : '#8fd4ff'; q.fillRect(-300, -300, 600, 600); paint(q, rect(-300, 190, 600, 200), lift ? '#63a070' : '#8fd06a', lift ? '#2f6a48' : '#4f9a3c', 10, 2.4);
    if (lift) { rain(q, t, 200, { sd: 3, w: 4, clip: P2(c => { c.rect(-400, -400, 800, 800); c.rect(-200, -30, 400, 500); }) }); hillG(q, 0, -70, .3, { lift: true }); kr(q, { x: -8, y: 226, s: .34, arms: HOLD, face: { smile: .6 } }); cow(q, { x: -130, y: 232, s: .3, t: 0 }); hero(q, { kind: 'gopi', x: 120, y: 230, s: .36, flip: true, arms: FOLD, face: { smile: .6, look: .8 } }); }
    else { hillG(q, 90, 200, .32); cow(q, { x: -150, y: 250, s: .42, t, garland: true }); kr(q, { x: -10, y: 262, s: .34, arms: FOLD, face: { smile: .8, look: .8, lookY: -.4 } }); fruitPlate(q, 100, 250, .5); } };
  if (m === 'sit') { heavenBG(g, t, 0, { tx: 960 }); hero(g, { kind: 'indra', x: 960, y: SY, s: .95, sit: true, arms: { L: [44, 150, -10, 20], R: [60, -60, 40, 10] }, face: { smile: .7, look: 0, lookY: .2, brow: .3 } }); sparkles(g, [[560, 300], [1380, 260], [1500, 620]], tt, 24); if (p.rain) rain(g, t, 40, { sd: 4, a: .5, clip: P2(c => c.rect(-800, 1000, 4000, 600)) }); C = [[960, 540, 1.1], [960, 500, 1.35]]; }
  if (m === 'watch') { heavenBG(g, t, .15, { tx: 1320 }); hero(g, { kind: 'indra', x: 1320, y: SY, s: .95, sit: true, lean: -.06, arms: LAP, face: { smile: -.4, look: -.9, lookY: .7, brow: .7 } }); inset(g, 520, 520, 280, popS(seg(tt, .15, .8)), mini(false)); C = [[960, 540, 1.0], [940, 540, 1.08]]; }
  if (m === 'rage') { const k = eo(seg(tt, 0, d)); heavenBG(g, t, .3 + .5 * k, { tx: 1400 }); hero(g, { kind: 'indra', x: 900, y: 900, s: 1.18, arms: { L: [-100, 20, -30, 10], R: [110, -230, 50, 0] }, face: { smile: -.9, brow: 1, look: -.3, lookY: .5, mouth: p.id ? say(p, tt, p.id) * .8 : .3, wide: .5 } }); const fl = flash(t, .1, 1.4); LIGHTS = [SUNL, { type: 'r', x: 900, y: 300, r: 1800, a: fl }]; C = [[940, 500, 1.15], [920, 470, 1.3]]; return shake(pc(p, eio(u), C[0], C[1]), tt, 7); }
  if (m === 'call') { heavenBG(g, t, .85, { throne: false }); const k = eo(seg(tt, 0, d * .9)); for (let i = 0; i < 6; i++) dcloud(g, 900 + i * 230 + Math.sin(t + i) * 30, 1250 - k * (420 + i * 90) + (i % 2) * 60, 560 + i * 30, 5 + i, i % 2 ? ['#4c5a96', '#2c376e'] : ['#3c4884', '#232c5e']);
    if (flash(t, .2, 1.2) > .3) bolt(g, 1500, 200, 800, Math.floor(t * 1.2) + 3); hero(g, { kind: 'indra', x: 560, y: 910, s: 1.12, arms: { L: [-30, 190], R: [100, -330, 60, 0] }, face: { smile: -.8, brow: 1, look: .8, lookY: .3, mouth: .3 } }); LIGHTS = [{ type: 'r', x: 1500, y: 400, r: 2200, a: .3 + flash(t, .2, 1.2) }]; C = [[900, 540, 1.0], [1000, 540, 1.1]]; }
  if (m === 'command') { heavenBG(g, t, .85, { throne: false }); for (let i = 0; i < 7; i++) dcloud(g, 800 + i * 200 + tt * 300, 200 + i * 130 + tt * 230, 520, 5 + i, i % 2 ? ['#4c5a96', '#2c376e'] : ['#3c4884', '#232c5e']); if (flash(t, .5, 1.3) > .3) bolt(g, 1560, 300, 1000, Math.floor(t * 1.3) + 9);
    const k = eo(seg(tt, 0, .35)); hero(g, { kind: 'indra', x: 560, y: 910, s: 1.14, lean: .05, arms: { L: [-30, 190], R: [lerp(100, 250, k), lerp(-330, 80, k), 20, -30] }, face: { smile: -.8, brow: 1, look: .9, lookY: .6, mouth: p.id ? say(p, tt, p.id) * .9 : 0 } }); LIGHTS = [{ type: 'r', x: 1500, y: 500, r: 2200, a: .3 + flash(t, .5, 1.3) }]; C = [[900, 540, 1.05], [980, 560, 1.15]]; return shake(pc(p, eio(u), C[0], C[1]), tt, 5); }
  if (m === 'stare') { heavenBG(g, t, .5, { tx: 1500 }); hero(g, { kind: 'indra', x: 1240, y: 910, s: 1.1, lean: -.08, arms: { L: [-70, 60, -30, 10], R: [60, 60, 30, 10] }, face: { smile: -.5, mouth: .45, look: -.9, lookY: .8, wide: 1, raise: 1 } }); inset(g, 520, 520, 290, popS(seg(tt, .1, .7)), mini(true)); LIGHTS = [STL]; C = [[960, 540, 1.0], [940, 540, 1.08]]; }
  if (m === 'recall') { const k = eo(seg(tt, .2, d)); heavenBG(g, t, .6 * (1 - k), { tx: 960 }); for (let i = 0; i < 4; i++) dcloud(g, 300 + i * 520 + k * 1900, 420 + (i % 2) * 120, 560, 6 + i, ['#56649f', '#333f78']);
    hero(g, { kind: 'indra', x: 960, y: SY, s: .95, sit: true, lean: .04, arms: BLESS, face: { smile: -.4, closed: true, brow: -.8 } }); C = [[960, 520, 1.15], [960, 500, 1.3]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the clouds of destruction
function shClouds(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode, n = p.night || 0; let C = [[960, 540, 1.0], [960, 540, 1.08]];
  if (m === 'mass') { skyW(g, mixH('#2b3a86', '#141a4e', n), mixH('#7088d0', '#3e4c92', n)); for (let r = 0; r < 4; r++) stormClouds(g, t + r, 130 + r * 250, 1, ((t * (60 + r * 30)) % 480) - 240 + r * 130);
    for (const [ph, x] of [[0, 520], [.37, 1380], [.7, 960]]) if (flash(t, ph, 1.5) > .25) bolt(g, x, 150 + ph * 200, 1000, Math.floor(t * 1.5 + ph) + x); rain(g, t, 150, { sd: 5, hail: 10 }); LIGHTS = [{ type: 'r', x: 960, y: 400, r: 2400, a: .3 + flash(t, 0, 1.5) }]; return shake(pc(p, eio(u), C[0], C[1]), tt, 5); }
  if (m === 'dive') { villageBG(g, t, {}); cow(g, { x: 700, y: 955, s: .8, t }); const k = eo(u); for (let i = 0; i < 10; i++) dcloud(g, 60 + (i % 5) * 450 + Math.sin(i) * 60, -1500 + Math.floor(i / 5) * 240 + k * 1250 + (i % 2) * 70, 680, 4 + i, i % 2 ? ['#4c5a96', '#2c376e'] : ['#3c4884', '#232c5e']); LIGHTS = [STL]; C = [[960, -420, 1.0], [960, 300, 1.0]]; }
  if (m === 'dry') { const k = eo(seg(tt, 0, d * .9)); skyW(g, mixH('#2b3a86', '#57b6f2', k), mixH('#7088d0', '#e6f5ff', k)); sun(g, 1420, 300, 110 * k + 1); rays(g, 1420, 300, 2400, 16, tt * .2, `rgba(255,250,210,${.5 * k})`);
    for (let i = 0; i < 6; i++) { const w = 640 * (1 - k * .45); dcloud(g, 160 + i * 340 + (i % 2 ? 1 : -1) * k * 500, 260 + (i % 3) * 190, w, 5 + i, [mixHex('#56649f', '#ffffff', k), mixHex('#333f78', '#d6e8f6', k)]); } rain(g, t, Math.round(140 * (1 - seg(tt, 0, d * .6))), { sd: 5 }); LIGHTS = [{ type: 'r', x: 1420, y: 300, r: 1800, a: k }]; C = [[960, 540, 1.0], [1000, 520, 1.08]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the storm over Vraja
function shStorm(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]], fl = flash(t, p.ph ?? .1, 1.1), sk = 0;
  const base = (o = {}) => { villageBG(g, t, Object.assign({ storm: 1 }, o)); stormClouds(g, t, 110); if (fl > .3 && o.bolt !== false) bolt(g, o.bx ?? 760, 170, 760, Math.floor(t * 1.1) + 2); };
  if (m === 'gather') { const k = eo(seg(tt, 0, d * .85)); villageBG(g, t, {}); cow(g, { x: 700, y: 955, s: .8, t }); hero(g, { kind: 'gopa', x: 400, y: 960, s: .8, arms: { L: [-30, 190], R: [80, -200, 30, 0] }, face: { smile: -.4, look: .8, lookY: -.9, wide: .8, raise: .8, mouth: .3 } });
    g.fillStyle = `rgba(24,34,96,${.5 * k})`; g.fillRect(-1500, -1200, 5000, 3600); stormClouds(g, t, 120, 1, (1 - k) * 2800); stormClouds(g, t + 2, 330, 1, (1 - k) * 3400 + 200); LIGHTS = [{ type: 'r', x: 1500, y: 120, r: 2600, a: .5 * (1 - k) }]; C = [[960, 520, 1.0], [960, 470, 1.1]]; }
  if (m === 'wide') { base({}); flood(g, t, p.fy ?? 890); rain(g, t, 170, { hail: 14 }); sk = 5; C = [[900, 560, 1.05], [1000, 540, 1.14]]; }
  if (m === 'hail') { base({ bolt: false }); flood(g, t, 930); rain(g, t, 120, { hail: 60 }); sk = 4; C = [[330, 640, 1.7], [400, 640, 1.8]]; }
  if (m === 'bolt') { base({ bolt: false, hx: 1300 }); bolt(g, 860, 120, 800, 5); bolt(g, 1500, 200, 620, 8); flood(g, t, 900); rain(g, t, 150, { hail: 10 }); fl = 1 - seg(tt, 0, d) * .6; sk = 10; C = [[960, 520, 1.0], [960, 500, 1.1]]; }
  if (m === 'wind') { villageBG(g, t, { storm: 1, trees: [], huts: [[1500, .8]], hx: 1900 }); stormClouds(g, t, 110); for (const [x, sc, sd, ph] of [[420, 1.35, 5, 0], [1060, 1.1, 3, 1.3]]) { g.save(); g.translate(x, 850); g.rotate(-.24 + Math.sin(t * 7 + ph) * .07); tree(g, 0, 0, sc, sd); g.restore(); }
    for (let i = 0; i < 14; i++) { const ph = frac(t * .9 + i * .071); paint(g, ell(2100 - ph * 2400, 200 + ((i * 97) % 600) + Math.sin(t * 5 + i) * 30, 30, 13, t * 4 + i), '#6cc266', '#2f8040', 4, 2); }
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 8; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = 220 + i * 95, x = 2300 - ((t * (1100 + i * 130) + i * 400) % 3000); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 150, y - 26, x - 320, y); g.stroke(); } flood(g, t, 910); rain(g, t, 140, { hail: 8 }); sk = 6; C = [[900, 540, 1.05], [820, 540, 1.12]]; }
  if (m === 'lake') { base({ huts: [[300, .95], [760, .8], [1500, .7]], hx: 1900, bx: 1200 }); flood(g, t, lerp(1010, 872, eo(u))); rain(g, t, 150, {}); sk = 3; C = [[960, 600, 1.1], [960, 580, 1.0]]; }
  if (m === 'cows') { base({ k: 1.3, cx: 300, bolt: false }); flood(g, t, 930); cow(g, { x: 800, y: 1000, s: 1.25, t, shiver: true, down: .62 }); cow(g, { x: 1150, y: 1010, s: .6, flip: true, t, shiver: true, col: ['#f6e6c8', '#c9ae80'] }); ripples(g, t, 990, 40, 20); rain(g, t, 110, { hail: 6 }); C = [[940, 640, 1.12], [980, 660, 1.3]]; }
  if (m === 'run') { base({ hx: 1700, bx: 500 }); flood(g, t, 905); const k = eo(u);
    [['gopa', 260, 1.0], ['gopi2', 520, .96], ['kid', 700, .5], ['elder', 60, .98]].forEach(([kd, x, s], i) => fig(g, { kind: kd, x: x + k * 420, y: 975 + bob(t + i * .2, 14), s: s * .9, lean: .14, arms: { L: [-80, 100], R: [170, 20, 0, -20] }, face: { smile: -.6, mouth: .5, look: .9, wide: .8, raise: .9 } }));
    kr(g, { x: 1560, y: 970, s: .7, flip: true, arms: DOWN, face: { smile: .2, look: .8 } }); ripples(g, t, 965, 30, 20); rain(g, t, 140, { hail: 8 }); sk = 3; C = [[860, 580, 1.08], [1060, 580, 1.18]]; }
  if (m === 'cry') { base({ k: 1.25, cx: 400, bolt: false }); flood(g, t, 940); hero(g, { kind: 'elder', x: 230, y: 1000, s: 1.0, arms: FOLD, face: { smile: -.7, mouth: .4, look: .8, lookY: .3, brow: -.8 } });
    hero(g, { kind: 'gopa', x: 480, y: 1000, s: 1.04, arms: OPEN, face: { smile: -.7, mouth: say(p, tt, 'c5') * .9, look: .8, lookY: .4, wide: .9, raise: .9 } }); hero(g, { kind: 'gopi2', x: 740, y: 1000, s: 1.0, arms: FOLD, face: { smile: -.7, mouth: say(p, tt, 'c5') * .7, look: .8, lookY: .5, brow: -.8, tear: (tt * .6) % 1 } });
    kr(g, { x: 1300, y: 1000, s: .78, flip: true, arms: DOWN, face: { smile: .3, look: .8, lookY: -.5 } }); rain(g, t, 120, { hail: 6 }); C = [[860, 600, 1.2], [900, 600, 1.3]]; }
  if (m === 'alone') { base({ hx: 1450, hk: 1.0, huts: [], trees: [], bx: 1200 }); stormClouds(g, t + 3, 330, 1, 200); kr(g, { x: 520, y: 965, s: .72, arms: DOWN, face: { smile: .3, look: .8, lookY: -.9 } }); rain(g, t, 150, { hail: 8 }); C = [[900, 520, 1.0], [980, 480, 1.12]]; }
  if (m === 'walk') { base({ hx: 1560, hk: 1.2, huts: [], trees: [], bolt: false }); kr(g, { x: lerp(260, 820, u), y: 968 + bob(t, 10), s: .74, arms: { L: [-50, 150], R: [50, 150] }, face: { smile: .2, look: .8, lookY: -.2, brow: .3 } }); rain(g, t, 150, { hail: 6 }); C = [[760, 560, 1.1], [1000, 560, 1.22]]; }
  if (m === 'bend') { stormBG(g, t, {}); stormClouds(g, t, 110); hillG(g, 1730, 905, 1.06); const k = eo(seg(tt, 0, .8));
    kr(g, { x: 800, y: 1000, s: 1.0, lean: .34 * k, arms: { L: [-30, 190], R: [lerp(30, 140, k), lerp(190, 250, k), 20, 30] }, face: { smile: .3, look: .8, lookY: .8, brow: .3 } }); rain(g, t, 130, { hail: 5 }); C = [[900, 640, 1.3], [980, 680, 1.45]]; }
  LIGHTS = [STL, { type: 'r', x: 760, y: 200, r: 2600, a: fl }]; const c = pc(p, eio(u), C[0], C[1]); return sk ? shake(c, tt, sk * (.4 + fl)) : c; }
// ------------------------------------------------------------------ under the hill
const CROWD = [['cow', 330, 910, .62, 0], ['gopa', 505, 902, .68, 0, FOLD], ['yashoda', 645, 906, .68, 0, FOLD], ['kid', 772, 908, .42, 0, DOWN], ['girl', 1128, 908, .4, 1, DOWN], ['nanda', 1250, 904, .7, 1, FOLD], ['elder', 1395, 925, .7, 1, LAP, 1], ['gopi', 1528, 904, .66, 1, FOLD], ['calf', 1650, 912, .36, 1]];
const UCLIP = by => P2(c => { c.rect(-2400, -2400, 7000, 6000); c.rect(236, by + 6, 1448, 3000); });
// o: by (hill base, 346 held), night, sun, e (0 nobody inside .. 1 everyone inside), out (walking away), arms, kf (Krishna's face), rainN, crowd
function under(g, t, o = {}) { const by = o.by ?? 346, e = o.e ?? 1, sn = o.sun || 0;
  stormBG(g, t, { night: o.night, sun: sn }); if (sn > .5) { sun(g, 300, 150, 80); rainbow(g, 1500, 900, 760, .6 * sn); } else stormClouds(g, t, -60, 1);
  if (sn < .5) { paint(g, rect(-1400, 872, 1626, 1400), '#7fb8ec', '#3f7fc8', 12, 2.6); paint(g, rect(1694, 872, 2000, 1400), '#7fb8ec', '#3f7fc8', 12, 2.6); }
  paint(g, ell(960, 950, 800, 150), mixH('#a2d47a', '#a8dc7c', sn), '#5fa648', 12, 2.6);
  const cl = UCLIP(by); if (sn < .9) rain(g, t, o.rainN ?? 170, { clip: cl, hail: o.hail ?? 8, a: .8 * (1 - sn) });
  if (o.bolt && flash(t, .2, 1.0) > .3) bolt(g, o.bolt, -100, 800, Math.floor(t) + 4);
  hillG(g, 960, by, 1, { lift: true });
  const gr = g.createRadialGradient(960, 640, 60, 960, 640, 760); gr.addColorStop(0, 'rgba(255,240,180,.4)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(236, by + 60, 1448, 700);
  if (o.crowd !== false) CROWD.forEach(([kd, x0, y, s, fl, arms, sit], i) => { const dir = x0 < 960 ? -1 : 1, ord = Math.abs(x0 - 960) / 700, k = eo(clamp(e * 2 - ord * .9)), x = x0 + dir * (1 - k) * 1000, mv = k > 0 && k < 1 ? 1 : 0, flip = o.out && mv ? !fl : !!fl;
    if (kd === 'cow' || kd === 'calf') cow(g, { x, y, s, flip, t, walk: mv, col: kd === 'calf' ? ['#f6e6c8', '#c9ae80'] : undefined, shiver: false });
    else fig(g, { kind: kd, x, y: y + (mv ? bob(t + i * .2, 10) : 0), s, flip, sit: sit && !mv, arms, face: Object.assign({ smile: .7, look: .8, lookY: -.3, raise: .3 }, o.cf || {}) }); });
  paint(g, ell(960, 908, 128, 34), '#c4c0b2', '#858074', 8, 2.4);
  const dy = clamp((by + 75 - 880) / KS + 428, -400, 150); kr(g, { x: 960, y: 880, s: KS, halo: 1.45, arms: o.arms || { L: HOLD.L, R: [-50, dy, 70, 0] }, face: Object.assign({ smile: .7, look: 0 }, o.kf || {}) });
  if (sn < .5) { g.save(); g.beginPath(); g.rect(-1400, 0, 1626, 3000); g.rect(1694, 0, 2000, 3000); g.clip(); ripples(g, t, 890, 150, 60); g.restore(); } }
function shUnder(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode || 'wide'; let C = [[960, 540, 1.0], [960, 540, 1.05]], o = { night: p.night, sun: p.sun, e: p.e, kf: p.kf, cf: p.cf, bolt: p.bolt, crowd: p.crowd, rainN: p.rainN, out: p.out };
  if (m === 'enter') o.e = lerp(p.e0 ?? 0, p.e1 ?? 1, u);
  if (m === 'leave') { o.e = lerp(1, 0, eio(u)); o.out = true; }
  if (m === 'beckon') { o.e = 0; o.arms = { L: [lerp(-60, -150, .5 + .5 * Math.sin(tt * 5)), 40, -30, 30], R: HOLD.R }; o.kf = { smile: .7, mouth: p.id ? say(p, tt, p.id) * .6 : 0, look: 0 }; }
  if (m === 'days') o.night = .5 - .5 * Math.cos(tt / d * TAU * (p.turns || 3));
  if (m === 'set') { o.by = lerp(346, 806, eio(seg(tt, .2, d - .5))); o.crowd = false; o.sun = 1; }
  under(g, t, o); const fl = p.bolt ? flash(t, .2, 1.0) : 0;
  LIGHTS = p.sun ? [SUNL, { type: 'r', x: 960, y: 560, r: 1300, a: .7 }] : [{ type: 'r', x: 960, y: 560, r: 1300, a: .8 }, { type: 'r', x: p.bolt || 0, y: 200, r: 2400, a: fl }];
  if (m === 'set') { LIGHTS = [SUNL, BEAM(u)]; const land = seg(tt, d - .55, d - .3) * (1 - seg(tt, d - .3, d)); return shake(pc(p, eio(u), [960, 500, .9], [960, 520, .95]), tt, 12 * land); }
  return pc(p, eio(u), C[0], C[1]); }
// a close, low look at the boy and his one hand under the rock
function shHold(g, tt, d, p) { const u = tt / d, t = p.a + tt; stormBG(g, t, { night: p.night, sun: p.sun, hy: 760 }); if (!p.sun) rain(g, t, 60, { sd: 4, a: .5, clip: P2(c => c.rect(-800, 700, 4000, 250)) }); hillG(g, 960, -57, 1.3, { lift: true });
  const gr = g.createRadialGradient(960, 560, 60, 960, 560, 900); gr.addColorStop(0, 'rgba(255,240,180,.4)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(-400, 40, 2800, 1200);
  const f = Object.assign({ smile: .7, look: 0 }, p.face || {}); if (p.id) f.mouth = say(p, tt, p.id) * .6; kr(g, { x: 960, y: 1282, s: 1.5, halo: 1.45, arms: p.arms || HOLD, face: f });
  LIGHTS = [{ type: 'r', x: 960, y: 480, r: 1500, a: .9 }, BEAM((u * 1.2) % 1, .9)]; return pc(p, eo(u), [960, 420, 1.0], [960, 390, 1.07]); }
// the lift: the hill leaves the ground
function shLift(g, tt, d, p) { const t = p.a + tt, k = eio(seg(tt, .12, 1.25)), by = lerp(806, 346, k); under(g, t, { by, crowd: false, rainN: 190 });
  if (k > 0 && k < 1) { for (let i = 0; i < 10; i++) { const x = 300 + i * 150 + Math.sin(i * 7) * 40, ph = frac(tt * 1.4 + i * .13); paint(g, ell(x, by + 60 + ph * (800 - by), 16, 12, i), '#b07a44', '#6a4420', 3, 2); } }
  sparkles(g, [[960, by + 90], [700, by + 60], [1220, by + 60]], tt, 22 * k + 2);
  LIGHTS = [{ type: 'r', x: 960, y: 560, r: 1500, a: .5 + .5 * k }, { type: 'o', x: 960, y: 700, rad: seg(tt, .15, 1.5) * 1900, w: 260, a: 1.3 * (1 - seg(tt, .15, 1.5)) }];
  const j = 16 * seg(tt, .1, .3) * (1 - seg(tt, 1.1, 1.5)); return shake({ x: 960, y: lerp(600, 520, k), z: lerp(1.12, .92, k) }, tt, j); }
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
  topLabel(ctx, 'THE BOY AND THE MOUNTAIN', 300, 70, { font: '38px "Lilita One"', h: 66, bg: 'rgba(42,20,70,.9)', fg: '#ffd23a', edge: '#ffd23a', edgeW: 3, k: 1 - seg(t, L_('a2') - .4, L_('a2')) });
  const q = t < L_('m1') - .15 ? capAt(CUES, t) : null; if (q) capDraw(ctx, q.words, 960, 978, { font: '700 88px Fredoka', fill: q.who !== 'N' ? '#fff3b8' : '#ffffff', hi: '#ffd23a', stroke: '#1d1033', lw: 18, maxw: 1800, pop: .94 + .06 * eo(seg(t, q.a - .04, q.a + .08)) });
  card(ctx, ['*Power* that needs to be', 'feared is *weak.*'], seg(t, L_('m1') - .1, L_('m1') + .2) * (1 - seg(t, L_('m2') - .2, L_('m2') - .05)));
  card(ctx, ['Real *strength* is a hand held', 'over those who depend on you.'], seg(t, L_('m2') - .05, L_('m2') + .25) * (1 - seg(t, L_('m3') - .3, L_('m3') - .12)));
  card(ctx, ['Who has held a', 'mountain over *you*?'], seg(t, L_('m3') - .12, L_('m3') + .2));
  { const dl = [['d1', 0, 1], ['d1', .42, 2], ['d1', .72, 3], ['d2', 0, 4], ['d2', .5, 5], ['d3', 0, 6], ['d3', .5, 7]]; let dn = 0; if (t >= L_('d1') - .1 && t < LE('d4') + .6) for (const [id, f, n] of dl) if (t >= L_(id) + (LE(id) - L_(id)) * f - .1) dn = n; if (dn) topLabel(ctx, 'DAY ' + dn, 1740, 76, { font: '46px "Lilita One"', h: 78, bg: 'rgba(42,20,70,.9)', fg: '#ffd23a', edge: '#ffd23a', edgeW: 3, k: 1 }); }
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(255,246,220,${ss(out) * .9})`; ctx.fillRect(0, 0, W, H); } }
(async () => {
  META = await (await fetch('meta.json')).json(); { let f = 0; for (const m of META) { S.push(f / 30); f += m.frames; } S.push(f / 30); } DUR = S[META.length];
  META.forEach((m, i) => m.marks.forEach(k => { LN[k.id] = { a: S[i] + k.start, b: S[i] + k.end }; }));
  await Promise.all(['700 88px Fredoka', '38px "Lilita One"'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); OCC = cnv(W, H); OCCg = OCC.getContext('2d', { willReadFrequently: true }); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
  const at = (id, f = 0) => L_(id) - .1 + (LE(id) - L_(id)) * f;   // a cut just before a line, or part-way through it
  const KF = (o = {}) => Object.assign({ kind: 'krishna' }, o), IF = (o = {}) => Object.assign({ kind: 'indra', bg: 'heavend' }, o);
  const HAND = { c0: [985, 455, 2.5], c1: [985, 445, 2.8] }, LEFT = { c0: [520, 640, 1.7], c1: [600, 640, 1.8] }, RIGHT = { c0: [1420, 650, 1.7], c1: [1340, 650, 1.8] }, FAR = { c0: [960, 470, .84], c1: [960, 480, .9] };
  const list = [
    [0, shStorm, { mode: 'wide', ph: .25 }], [at('h1', .55), shStorm, { mode: 'cows' }],
    [at('h2'), shClouds, { mode: 'mass' }], [at('h2', .2), shUnder, { c0: [960, 640, 1.6], c1: [960, 500, .88] }], [at('h2', .52), shHold, {}], [at('h2', .72), shUnder, RIGHT], [at('h2', .86), shUnder, HAND],
    [at('h3'), shFace, IF({ face: { smile: -.8, brow: 1, look: -.4, lookY: .6 }, c0: [960, 520, 1.0], c1: [960, 480, 1.18] })], [at('h3', .5), shHeaven, { mode: 'rage' }],
    [at('a1'), shVillage, { mode: 'vista', soft: true }],
    [at('a2'), shVillage, { mode: 'herd' }], [at('a2', .3), shVillage, { mode: 'cowface' }], [at('a2', .55), shVillage, { mode: 'vista', c0: [900, 700, 1.5], c1: [1040, 700, 1.6] }], [at('a2', .75), shFace, KF({ face: { smile: .9, look: .3, raise: .3 }, arms: FOLD })],
    [at('a3'), shVillage, { mode: 'feast' }], [at('a3', .42), shHeaven, { mode: 'sit' }], [at('a3', .72), shHeaven, { mode: 'sit', rain: true, c0: [960, 620, 1.0], c1: [960, 700, 1.0] }],
    [at('a4'), shVillage, { mode: 'feast', c0: [640, 700, 1.7], c1: [760, 700, 1.7] }], [at('a4', .22), shVillage, { mode: 'feast', c0: [960, 660, 1.8], c1: [1300, 700, 1.8] }], [at('a4', .45), shFace, KF({ face: { smile: .3, look: -.8, lookY: .3, raise: .8, wide: .5 }, cx: 1400 })], [at('a4', .68), shVillage, { mode: 'ask', turn: true }],
    [at('a5'), shFace, KF({ id: 'a5', face: { smile: .3, look: .7, lookY: -.8, raise: .8 }, cx: 1400 })],
    [at('a6'), shFace, { kind: 'nanda', flip: true, id: 'a6', mk: .5, face: { smile: .5, look: .7, lookY: .7 }, cx: 200 }], [at('a6', .32), shHeaven, { mode: 'sit', rain: true }], [at('a6', .66), shVillage, { mode: 'ask', nid: 'a6', nf: { smile: -.2, brow: -.5 }, na: { L: [-30, 190], R: [120, -120, 30, 0] } }],
    [at('a7'), shVillage, { mode: 'ask', kid: 'a7', kf: { smile: .6 } }], [at('a7', .16), shVillage, { mode: 'cowface' }], [at('a7', .36), shVillage, { mode: 'point', id: 'a7' }], [at('a7', .58), shVillage, { mode: 'hill' }], [at('a7', .8), shVillage, { mode: 'hill', drink: true, c0: [1250, 640, 1.6], c1: [1200, 620, 1.7] }],
    [at('a8'), shFace, KF({ id: 'a8', face: { smile: .9, look: .5, lookY: -.3 }, arms: FOLD, cx: 1400 })], [at('a8', .55), shVillage, { mode: 'point', c0: [1000, 540, 1.0], c1: [1100, 520, 1.1] }],
    [at('a9'), shVillage, { mode: 'elders' }], [at('a9', .72), shFace, { kind: 'nanda', face: { smile: 1, look: -.5, lookY: .5, raise: .3 }, arms: FOLD, cx: 200 }],
    [at('a10'), shVillage, { mode: 'offer' }], [at('a10', .5), shVillage, { mode: 'offer', c0: [480, 640, 1.6], c1: [640, 640, 1.6] }],
    [at('b1'), shHeaven, { mode: 'watch', soft: true }], [at('b1', .62), shFace, IF({ dk: .3, face: { smile: -.5, brow: .8, look: -.7, lookY: .8 } })],
    [at('b2'), shFace, IF({ id: 'b2', dk: .5, face: { smile: -.8, brow: 1, look: -.3, lookY: .5, wide: .4 }, arms: { L: [-30, 190], R: [90, -200, 40, 0] } })], [at('b2', .55), shHeaven, { mode: 'rage', id: 'b2' }],
    [at('b3'), shFace, IF({ face: { smile: -.9, brow: 1, look: 0, lookY: .3 }, c0: [960, 500, 1.1], c1: [960, 470, 1.3] })], [at('b3', .28), shHeaven, { mode: 'call' }], [at('b3', .62), shClouds, { mode: 'mass' }],
    [at('b4'), shHeaven, { mode: 'command', id: 'b4' }], [at('b4', .55), shClouds, { mode: 'dive' }],
    [at('c1'), shStorm, { mode: 'gather', soft: true }],
    [at('c2'), shStorm, { mode: 'wide', fy: 960 }], [at('c2', .3), shStorm, { mode: 'hail' }], [at('c2', .5), shStorm, { mode: 'bolt' }], [at('c2', .72), shStorm, { mode: 'wind' }],
    [at('c3'), shStorm, { mode: 'lake' }], [at('c3', .36), shStorm, { mode: 'cows' }], [at('c3', .7), shStorm, { mode: 'cows', c0: [1120, 760, 1.9], c1: [1100, 740, 2.1] }],
    [at('c4'), shStorm, { mode: 'run' }],
    [at('c5'), shStorm, { mode: 'cry' }], [at('c5', .55), shFace, { kind: 'gopi2', bg: 'storm', tears: true, id: 'c5', face: { smile: -.8, look: .7, lookY: .3, brow: -.9, wide: .6 }, arms: FOLD }],
    [at('c6'), shFace, KF({ bg: 'storm', face: { smile: .3, look: .5, lookY: -.9 }, c0: [960, 540, 1.0], c1: [960, 500, 1.14] })], [at('c6', .5), shStorm, { mode: 'alone' }],
    [at('c7'), shStorm, { mode: 'walk' }], [at('c7', .58), shStorm, { mode: 'bend' }],
    [L_('c8') - .25, shLift, {}],
    [at('c9'), shUnder, Object.assign({ crowd: false, bolt: 120 }, FAR)], [at('c9', .27), shUnder, Object.assign({ crowd: false }, HAND)], [at('c9', .5), shHold, { face: { smile: .8, look: .2, lookY: -.3 } }], [at('c9', .74), shVillage, { mode: 'mushroom', soft: true }],
    [at('c10'), shHold, { id: 'c10', face: { smile: .6, look: -.5, lookY: .2 }, arms: { L: [-130, 60, -30, 30], R: HOLD.R } }], [at('c10', .34), shUnder, { mode: 'beckon', id: 'c10', c0: [960, 600, 1.25], c1: [960, 600, 1.15] }], [at('c10', .7), shHold, { id: 'c10', face: { smile: .9, look: .4, lookY: .2 } }],
    [at('c11'), shUnder, { mode: 'enter', e0: 0, e1: .55, c0: [620, 620, 1.3], c1: [700, 620, 1.3] }], [at('c11', .3), shUnder, { mode: 'enter', e0: .5, e1: .8, c0: [1300, 620, 1.3], c1: [1240, 620, 1.3] }], [at('c11', .52), shUnder, { mode: 'enter', e0: .8, e1: .92, c0: [1380, 670, 1.9], c1: [1330, 670, 1.9] }], [at('c11', .7), shUnder, { mode: 'enter', e0: .86, e1: 1, c0: [960, 560, 1.0], c1: [960, 540, .94] }],
    [at('c12'), shUnder, { bolt: 80, c0: [240, 540, 1.35], c1: [330, 540, 1.35] }], [at('c12', .52), shUnder, LEFT],
    [at('d1'), shUnder, Object.assign({ mode: 'days', turns: 3, soft: true }, FAR)],
    [at('d2'), shHold, { face: { smile: .6, closed: true } }], [at('d2', .36), shUnder, RIGHT], [at('d2', .64), shUnder, { c0: [960, 600, 1.3], c1: [960, 580, 1.45] }],
    [at('d3'), shUnder, { night: 1, bolt: 1800, c0: [960, 480, .9], c1: [960, 470, .84] }], [at('d3', .55), shClouds, { mode: 'mass', night: 1 }],
    [at('d4'), shUnder, Object.assign({ night: .6 }, HAND)], [at('d4', .42), shHold, { night: .6, face: { smile: .9, look: 0, lookY: -.2 } }], [at('d4', .78), shUnder, Object.assign({ night: .3 }, FAR)],
    [at('d5'), shClouds, { mode: 'dry', soft: true }],
    [at('d6'), shHeaven, { mode: 'stare' }], [at('d6', .55), shFace, IF({ dk: .4, face: { smile: -.5, mouth: .5, look: -.6, lookY: .8, wide: 1, raise: 1 } })],
    [at('d7'), shClouds, { mode: 'mass' }], [at('d7', .4), shUnder, Object.assign({ bolt: 300 }, HAND)], [at('d7', .72), shHold, { face: { smile: .8, look: 0, lookY: -.4 } }],
    [at('d8'), shFace, IF({ dk: .3, face: { smile: -.5, closed: true, brow: -.9 }, lean: .05 })], [at('d8', .45), shHeaven, { mode: 'recall' }],
    [at('e1'), shUnder, Object.assign({ sun: 1, soft: true }, { c0: [960, 480, .86], c1: [960, 500, .95] })], [at('e1', .55), shUnder, Object.assign({ sun: 1 }, LEFT)],
    [at('e2'), shHold, { id: 'e2', sun: 1, face: { smile: .9, look: -.4, lookY: .2 } }], [at('e2', .6), shUnder, { sun: 1, c0: [960, 600, 1.2], c1: [960, 600, 1.1] }],
    [at('e3'), shUnder, { mode: 'leave', sun: 1, c0: [960, 560, 1.0], c1: [960, 560, 1.0] }], [at('e3', .26), shUnder, { sun: 1, mode: 'enter', out: true, e0: .72, e1: .46, c0: [1700, 700, 1.6], c1: [1960, 700, 1.6] }], [at('e3', .44), shUnder, { mode: 'set', sun: 1 }], [at('e3', .84), shVillage, { mode: 'placed' }],
    [at('e4'), shVillage, { mode: 'hug' }], [at('e4', .55), shVillage, { mode: 'hug', c0: [920, 500, 1.6], c1: [920, 490, 1.75] }],
    [at('e5'), shVillage, { mode: 'descend', soft: true }], [at('e5', .3), shVillage, { mode: 'bow', walk: true, k0: 0 }], [at('e5', .5), shVillage, { mode: 'bow' }], [at('e5', .7), shFace, { kind: 'indra', flip: true, bg: 'village', hx: 200, face: { smile: -.1, closed: true, brow: -.7 }, arms: FOLD, lean: -.06 }], [at('e5', .86), shFace, KF({ halo: 1.45, face: { smile: .9, look: .5, lookY: 0 }, arms: BLESS })],
    [at('m1'), shVillage, { mode: 'final', soft: true }], [at('m2'), shVillage, { mode: 'final', c0: [800, 700, 1.2], c1: [760, 690, 1.3] }], [at('m3'), shVillage, { mode: 'final', c0: [960, 730, 1.05], c1: [960, 720, 1.12] }],
  ];
  const scratch = cnv(8, 8).getContext('2d');
  SHOTS = list.map(([a, f, p], i) => { const P = Object.assign({ a }, p); return { a, b: i + 1 < list.length ? list[i + 1][0] : DUR, f, p: P, cam(tt, d) { const mk0 = MK, gp0 = GP, l0 = LIGHTS; MK = null; GP = []; const c = f(scratch, tt, d, P); MK = mk0; GP = gp0; LIGHTS = l0; return c; } }; });
  CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 34)));
  EV = SHOTS.map(s => ({ t: s.a, type: 'cut', f: s.f.name, mode: s.p.mode || s.p.kind || '' }));
  window.DUR = DUR; window.EV = EV; window.S = S; window.T = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.a])); window.TE = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.b])); window.SHOTS = SHOTS; window.render = render; render(0); window.READY = true;
})();
