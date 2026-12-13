'use strict';
// "The Boy Who Became the Pole Star" (Dhruva; Bhagavata Purana, Canto 4): a Sunlit Miniature long video, 1920 x 1080, 30 fps.
// Built on examples/sunlit_mongoose_long: shots are found by line id (LN), each shot function draws one frame and returns its camera.
// The Lord is shown only as a figure of gold light with no face (lord() in dhruva.js).
let META, S = [], DUR = 0, CUES = [], SHOTS = [], EV = [], LIGHTS = [], LN = {};
const L_ = id => LN[id].a, LE = id => LN[id].b;
const SUNL = { type: 'r', x: 1500, y: 120, r: 2600, a: .5 };
const BEAM = (u, a = 1) => ({ type: 'b', x: lerp(-300, 2300, u), y: 540, nx: .9, ny: .44, w: 300, a });
const cam = (u, a, b) => ({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u) });
const pc = (p, u, a, b) => cam(u, p.c0 || a, p.c1 || b);
const say = (p, tt, id) => { const t = p.a + tt, l = LN[id]; return l && t > l.a && t < l.b ? .25 + .75 * Math.abs(Math.sin(t * 9)) : 0; };
const HD = 1.6, BS = .62, DOWN = { L: [-30, 190], R: [30, 190] }, LAP = { L: [44, 150, -10, 20], R: [-44, 150, 10, 20] }, FOLD = { L: [66, 96, -10, 30], R: [-66, 96, 10, 30] }, UP = { L: [79, -345, -70, 0], R: [-73, -345, 70, 0] }, OPEN = { L: [-90, -150, -30, 0], R: [90, -150, 30, 0] };
const boy = (g, o) => hero(g, Object.assign({ kind: 'dhruva', s: BS, head: HD }, o));
const bob = (t, k = 14) => -Math.abs(Math.sin(t * 10)) * k;
// ------------------------------------------------------------------ the court
function court(g, t, o) { hallBG(g, t); throne(g, 1300, 880, 1.05); const SY = 880 - 180 * 1.05 + 8;
  if (o.nobles) { hero(g, { kind: 'noble', x: 560, y: 885, s: .95, arms: FOLD, face: { smile: .8, look: .8 } }); hero(g, { kind: 'priest', x: 880, y: 885, s: .95, arms: DOWN, face: { smile: .7, look: .8 } }); }
  hero(g, { kind: o.kk || 'king', x: 1300, y: SY, s: .95, sit: true, arms: o.ka || LAP, face: o.kf || { smile: .6, look: -.3, lookY: .5 } });
  if (o.lap !== false) hero(g, { kind: 'uttama', x: 1318, y: SY - 6, s: .5, head: HD, sit: true, arms: LAP, face: o.uf || { smile: .9, look: -.4 } });
  if (o.sx != null) hero(g, { kind: 'suruchi', x: o.sx, y: 885, s: 1.0, flip: true, arms: o.sa || DOWN, face: o.sf || { smile: .5, look: .6 } });
  if (o.dx != null) boy(g, { x: o.dx, y: 890 + (o.dy || 0), lean: o.dl || 0, arms: o.da || DOWN, face: o.df || { smile: .8, look: .8, lookY: -.4 } }); }
function shCourt(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]];
  if (m === 'run') { court(g, t, { sx: 1010, dx: lerp(p.x0 ?? 60, p.x1 ?? 640, eo(u)), dy: bob(t) * (1 - seg(u, .8, 1)), da: { L: [-60, 120], R: [110, 20, 0, -20] }, df: { smile: .9, mouth: .4, look: .9, lookY: -.5, raise: .4 } }); C = [[760, 560, 1.12], [900, 560, 1.12]]; }
  if (m === 'lap') { court(g, t, { sx: 1010, sf: { smile: .9, look: -.6, lookY: .1 }, kf: { smile: .9, look: .1, lookY: .8 } }); C = [[1200, 520, 1.5], [1260, 500, 1.7]]; }
  if (m === 'push') { const k = eo(seg(tt, .1, .6)); court(g, t, { sx: 960, sa: { L: [-30, 190], R: [lerp(60, 200, k), lerp(150, 10, k), 0, -20] }, sf: { smile: -.6, brow: .8, look: .8, lookY: .5 }, dx: lerp(700, 560, k), dl: -.2 * k, da: { L: [-110, 40], R: [100, 20] }, df: { smile: -.6, mouth: .5 * k, look: .8, lookY: -.6, wide: 1, raise: 1 }, kf: { smile: 0, look: -.8, lookY: .4 } }); C = [[820, 600, 1.35], [760, 600, 1.45]]; }
  if (m === 'stop') { const k = eo(seg(tt, 0, .4)); court(g, t, { sx: 940, sa: { L: [-30, 190], R: [lerp(60, 170, k), lerp(150, 70, k), 0, -20] }, sf: { smile: -.6, brow: .8, look: .8, lookY: .5 }, dx: 560, da: DOWN, df: { smile: -.3, look: .8, lookY: -.8, wide: .8, raise: .8 }, kf: { smile: 0, look: -.8, lookY: .4 } }); C = [[860, 600, 1.3], [840, 600, 1.42]]; }
  if (m === 'silent') { court(g, t, { sx: 960, sa: FOLD, sf: { smile: .5, brow: .5, look: .7, lookY: .5 }, dx: 640, df: { smile: -.8, look: .2, lookY: 1, brow: -.8, tear: (tt * .5) % 1 }, kf: { smile: -.2, look: .9, lookY: .7, brow: -.3 }, uf: { smile: .2, look: -.8 } }); C = [[1000, 540, 1.1], [960, 540, 1.0]]; }
  if (m === 'crown') { court(g, t, { kk: 'dking', lap: false, nobles: true, kf: { smile: .8, look: -.3 }, ka: { L: [44, 150, -10, 20], R: [60, -60, 40, 10] } }); sparkles(g, [[980, 300], [1640, 360]], tt, 26); C = [[1060, 540, 1.15], [1200, 500, 1.4]]; }
  LIGHTS = [SUNL, BEAM(u)]; return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ a close-up of one figure
function bgOf(g, tt, p) { const b = p.bg || 'hall'; if (b === 'hall') hallBG(g, tt, p.k || 1.9, p.cx ?? 960); else if (b === 'forest') forestBG(g, tt, { k: p.k || 1.5, river: false }); else if (b === 'road') roadBG(g, tt, { px: p.px ?? null, tx: p.tx ?? 1650 }); else if (b === 'glow') glowBG(g, tt); }
function shFace(g, tt, d, p) { const u = tt / d, child = p.kind === 'dhruva' || p.kind === 'uttama', s = p.s ?? (child ? 1.9 : 2.0); bgOf(g, tt, p);
  const f = Object.assign({}, p.face || {}); if (p.id) f.mouth = say(p, tt, p.id) * (p.mk ?? .7); if (p.tears) f.tear = (tt * .6) % 1; if (p.open && tt > p.open) { f.closed = false; f.wide = 1; f.raise = 1; }
  hero(g, { kind: p.kind, x: p.x ?? 960, y: (p.y0 ?? 420) + 536 * s, s, head: child ? HD : undefined, flip: p.flip, arms: p.arms, face: f, lean: p.lean });
  LIGHTS = p.bg === 'glow' ? [{ type: 'r', x: 960, y: 400, r: 1600, a: .7 }] : [SUNL, BEAM(u, 1.1)]; return pc(p, eo(u), [960, 540, 1.0], [960, 530, 1.08]); }
function shMother(g, tt, d, p) { const u = tt / d, t = p.a + tt; hallBG(g, tt, 1.5, 700);
  hero(g, { kind: 'suniti', x: 820, y: 920, s: 1.35, sit: true, arms: { L: [44, 150, -10, 20], R: [150, 60, 0, 30] }, face: { smile: p.sm ?? -.2, mouth: p.talk ? say(p, tt, 'a9') * .5 : 0, look: .8, lookY: .6, brow: -.5 } });
  boy(g, { x: lerp(p.x0 ?? 1080, 1080, eo(u)), y: 925 + (p.x0 ? bob(t) * (1 - eo(u)) : 0), s: .9, flip: true, arms: p.x0 ? DOWN : FOLD, face: { smile: -.7, look: .8, lookY: p.x0 ? .3 : -.4, brow: -.8, tear: (tt * .6) % 1, closed: p.shut } });
  LIGHTS = [SUNL, BEAM(u)]; return pc(p, eio(u), [940, 560, 1.1], [960, 540, 1.22]); }
// ------------------------------------------------------------------ the road and the sage
function shRoad(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]];
  if (m === 'palace') { roadBG(g, tt, { px: 960, pk: 1.15 }); tree(g, 150, 830, 1.2, 3); tree(g, 1800, 830, 1.3, 4); C = [[960, 500, 1.2], [960, 540, 1.0]]; }
  if (m === 'leave') { roadBG(g, tt, { px: 330, pk: .95 }); tree(g, 1700, 830, 1.35, 4); boy(g, { x: lerp(620, 1250, u), y: 960 + bob(t, 10), s: lerp(.7, .9, u), arms: { L: [-50, 150], R: [50, 150] }, face: { smile: -.3, look: .8, brow: .7 } }); C = [[900, 560, 1.05], [1050, 560, 1.15]]; }
  if (m === 'meet') { roadBG(g, tt, { px: -200, pk: .7, tx: 1720 }); const k = eo(seg(u, 0, .7)); hero(g, { kind: 'narada', x: 1240, y: 960, s: 1.02, flip: true, arms: { L: [-30, 190], R: [150, lerp(190, -40, k), 0, -20] }, face: { smile: .3, look: .8, lookY: .5, raise: .3 } }); boy(g, { x: lerp(260, 760, k), y: 965 + bob(t, 10) * (1 - k), s: .68, arms: DOWN, face: { smile: -.3, look: .8, lookY: -.7, brow: .5, raise: k * .5 } }); C = [[900, 580, 1.1], [980, 580, 1.2]]; }
  if (m === 'two' || m === 'bless') { roadBG(g, tt, { px: -200, pk: .7, tx: 1720 }); const k = m === 'bless' ? eo(seg(tt, 0, .5)) : 0; hero(g, { kind: 'narada', x: 1130, y: 960, s: 1.02, flip: true, arms: { L: [-30, 190], R: [lerp(30, 212, k), lerp(190, 14, k), 0, -30] }, face: { smile: p.sm ?? .2, mouth: p.id ? say(p, tt, p.id) * .6 : 0, look: .8, lookY: .7, brow: p.br ?? -.3 } }); boy(g, { x: 820, y: 965, s: .68, arms: p.pray ? FOLD : DOWN, face: Object.assign({ smile: -.3, look: .8, lookY: -.8, brow: .5 }, p.bf || {}, p.bid ? { mouth: say(p, tt, p.bid) * .7 } : {}) }); C = [[980, 600, 1.3], [980, 590, 1.42]]; }
  if (m === 'point') { roadBG(g, tt, { px: null, tx: -100 }); for (const [x, sc, sd] of [[1750, 1.6, 2], [2150, 1.8, 6]]) tree(g, x, 850, sc, sd); const k = eo(seg(tt, 0, .5)); hero(g, { kind: 'narada', x: 640, y: 960, s: 1.02, arms: { L: [-30, 190], R: [lerp(30, 210, k), lerp(190, -30, k), 0, -20] }, face: { smile: .5, mouth: say(p, tt, 'b5') * .6, look: .8, lookY: .2 } }); boy(g, { x: 1010, y: 965, s: .68, arms: DOWN, face: { smile: .2, look: .9, lookY: -.2, raise: .5 } }); C = [[900, 600, 1.2], [1000, 600, 1.3]]; }
  LIGHTS = [SUNL, BEAM(u)]; return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ Madhuvana
function shForest(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  if (m === 'walk') { forestBG(g, tt, { k: 1.15, river: false }); boy(g, { x: lerp(420, 1180, u), y: 960 + bob(t, 10), s: .78, arms: { L: [-50, 150], R: [50, 150] }, face: { smile: -.2, look: .8, lookY: -.3, brow: .6 } }); C = [[820, 560, 1.1], [1080, 560, 1.2]]; }
  if (m === 'dark') { forestBG(g, tt, { k: 1.5, river: false, trees: [[-300, 1.9, 2], [300, 1.6, 3], [820, 1.8, 5], [1300, 1.5, 4], [1800, 1.9, 6], [2300, 1.6, 7]] }); g.fillStyle = 'rgba(30,40,90,.38)'; g.fillRect(-1500, -1200, 5000, 3600); boy(g, { x: 960, y: 1000, s: .62, arms: FOLD, face: { smile: -.5, look: Math.sin(tt * 3) * .8, lookY: -.6, wide: 1, raise: 1 } }); LIGHTS = []; C = [[960, 600, 1.0], [960, 560, 1.12]]; }
  if (m === 'vista') { forestBG(g, tt, {}); sparkles(g, [[700, 760], [1180, 750], [960, 770]], tt, 18); boy(g, { x: lerp(200, 520, eo(u)), y: 960 + bob(t, 10) * (1 - eo(u)), s: .7, arms: DOWN, face: { smile: .3, look: .8, lookY: -.3, raise: .5 } }); C = [[800, 560, 1.0], [960, 540, 1.08]]; }
  const SIT = (o = {}) => boy(g, Object.assign({ x: 960, y: 930, s: 1.0, sit: true, arms: LAP, face: { smile: .2, closed: true } }, o));
  if (m === 'sit') { forestBG(g, tt, {}); const k = eo(seg(tt, .1, .9)); if (p.first && k < .5) boy(g, { x: 960, y: 940, s: 1.0, arms: DOWN, face: { smile: 0, look: .3, brow: .5 } }); else SIT(); C = [[960, 560, 1.0], [960, 600, 1.25]]; }
  if (m === 'food') { forestBG(g, tt, { k: 1.25 }); SIT({ x: 760, s: 1.1, y: 960, face: { smile: p.sm ?? .2, closed: p.food !== 'fruit', look: .8, lookY: .7 }, arms: p.food === 'fruit' ? { L: [44, 150, -10, 20], R: [150, 120, 0, 20] } : LAP });
    if (p.food === 'fruit') fruitPlate(g, 1200, 900, 1.5); if (p.food === 'leaves') { dryLeaves(g, 1220, 930, 1.5); for (let i = 0; i < 5; i++) { const ph = (tt * .5 + i * .23) % 1; paint(g, ell(1000 + i * 150 + Math.sin(tt * 2 + i) * 40, -100 + ph * 1000, 40, 16, tt * 2 + i), '#c9903a', '#7f4d18', 4, 2); } }
    if (p.food === 'water') { pot(g, 1220, 940, 1.5, ['#d9a24a', '#a8742a']); paint(g, ell(1220, 742, 54, 13), '#8fd4ff', '#4a9be0', 4, 2); sparkles(g, [[1220, 640]], tt, 16); }
    if (p.food === 'air') { swirl(g, 1240, 640, 150, tt); swirl(g, 1480, 760, 100, tt + 1); }
    C = [[960, 580, 1.1], [1010, 590, 1.2]]; }
  const LEG = (o = {}) => boy(g, Object.assign({ x: 960, y: 890, s: .84, oneLeg: true, arms: UP, face: { smile: .1, closed: true } }, o));
  if (m === 'leg') { forestBG(g, tt, {}); LEG(); C = [[960, 540, 1.0], [960, 520, 1.12]]; }
  if (m === 'breath') { forestBG(g, tt, { k: 1.6 }); LEG({ s: 2.0, y: 1560, face: { smile: -.1, closed: true, brow: .4 } }); C = [[960, 520, 1.0], [960, 500, 1.12]]; LIGHTS = [SUNL]; }
  if (m === 'shake') { forestBG(g, tt, {}); cracks(g, eo(seg(tt, .1, 1.2))); LEG(); for (let i = 0; i < 8; i++) { const ph = (tt * .9 + i * .13) % 1; paint(g, ell(200 + i * 220 + Math.sin(tt * 3 + i) * 60, -80 + ph * 1000, 34, 14, tt * 3 + i), '#6cc266', '#2f8040', 4, 2); }
    const j = 14 * (1 - seg(tt, d - .4, d)); return { x: 960 + Math.sin(tt * 47) * j, y: 560 + Math.cos(tt * 39) * j, z: 1.06 }; }
  if (m === 'lord') { const k = eo(seg(tt, .1, 1.1)); forestBG(g, tt, { river: false }); rays(g, 1280, 380, 2200, 16, tt * .2, `rgba(255,250,210,${.55 * k})`); rays(g, 1280, 380, 2200, 16, -tt * .14 + .2, `rgba(255,200,90,${.4 * k})`);
    if (k > .02) lord(g, 1280, 960, 1.12 * (.7 + .3 * k), { t, rise: p.rise ?? .3 });
    boy(g, { x: 540, y: 955, s: .8, arms: p.arms || FOLD, face: Object.assign({ smile: .3, look: .9, lookY: -.8, wide: 1, raise: 1 }, p.bf || {}, p.sing ? { mouth: .3 + .5 * Math.abs(Math.sin(t * 7)), smile: .8 } : {}) });
    if (p.sing) sparkles(g, [[640, 420 - (tt * 60) % 200], [760, 500 - (tt * 80) % 240], [880, 380 - (tt * 50) % 180], [700, 300]], tt, 22);
    LIGHTS = [{ type: 'r', x: 1280, y: 380, r: 2000, a: .3 + .6 * k }, { type: 'o', x: 1280, y: 400, rad: k * 1700, w: 260, a: 1.2 * (1 - k) }, BEAM((u * 1.3) % 1, 1.1)]; C = [[960, 540, 1.0], [1000, 520, 1.1]]; }
  if (m === 'conch') { const k = eo(seg(tt, .2, 1.3)), s = 1.9; glowBG(g, tt, 1500, 200); hero(g, { kind: 'dhruva', x: 760, y: 440 + 536 * s, s, head: HD, arms: FOLD, face: { smile: k * .8, closed: k > .9, look: .8, lookY: -.7, wide: .8, raise: .8, mouth: tt > LN.d3.b - p.a - 2.2 ? .5 * Math.abs(Math.sin(t * 7)) : 0 } });
    const hx = lerp(1700, 1170, k), hy = lerp(-160, 210, k), c = catmull([[2200, -360], [hx + 330, hy - 190], [hx + 90, hy - 40]], 5); leaf(g, tubePath(c, c.map(() => 64)), [hx, -400, 1100, 800], { lw: 2.6 }); conch(g, hx - 40, hy + 20, 1.5, -.5);
    if (k > .95) sparkles(g, [[1100, 440], [640, 150], [1250, 560], [500, 300], [1000, 640]], tt, 26); LIGHTS = [{ type: 'r', x: 1300, y: 200, r: 1800, a: .8 }, { type: 'o', x: 1040, y: 360, rad: seg(tt, 1.3, 2.6) * 1500, w: 240, a: 1.4 * seg(tt, 1.3, 1.4) * (1 - seg(tt, 1.3, 2.6)) }]; C = [[960, 540, 1.0], [980, 520, 1.1]]; }
  if (m === 'ashamed') { const s = 1.9, k = seg(tt, .6, d - .2); glowBG(g, tt); hero(g, { kind: 'dhruva', x: 1160, y: 440 + 536 * s, s, head: HD, arms: FOLD, face: { smile: lerp(.1, -.6, k), look: lerp(-.8, .1, k), lookY: lerp(-.6, 1, k), brow: -.7 * k } });
    const r = 250 * (1 - eio(k) * .75); g.save(); g.globalAlpha = 1 - k * .6; paint(g, circ(480, 380, r), '#fffdf2', '#e6d8a8', 14, 2.6); for (const [x, y, q] of [[700, 560, 44], [780, 640, 28]]) paint(g, circ(x, y, q * (r / 250)), '#fffdf2', '#e6d8a8', 6, 2.2); throne(g, 480, 380 + r * .72, r / 250 * .5); g.restore(); LIGHTS = [{ type: 'r', x: 960, y: 300, r: 1700, a: .6 }]; C = [[960, 540, 1.0], [1010, 540, 1.08]]; }
  if (m === 'gift') { glowBG(g, tt, 960, 360); for (const cx of [300, 960, 1620]) cloud(g, cx, 1010, 760, 3 + cx); lord(g, 960, 1000, 1.25, { t, rise: eo(seg(tt, .2, 1.2)) }); LIGHTS = [{ type: 'r', x: 960, y: 300, r: 1800, a: .7 }, BEAM((u * 1.3) % 1, 1.3)]; C = [[960, 560, 1.0], [960, 470, 1.25]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the gods
function shGods(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  const sk = () => { skyW(g, '#57b6f2', '#e8f6ff'); cloud(g, 300, 260, 420, 3); cloud(g, 1650, 200, 380, 5); };
  const cols = [['#3f8fd6', '#1f5fa0'], ['#e0683c', '#a63e1c'], ['#9a5ac8', '#6a3496']];
  if (m === 'choke') { sk(); cols.forEach((c, i) => hero(g, { kind: 'god', cloth: c, x: 420 + i * 540, y: 470 + 536 * 1.3 + Math.sin(tt * 9 + i) * 8, s: 1.3, arms: { L: [70, 36, -10, 20], R: [-70, 36, 10, 20] }, face: { smile: -.7, mouth: .5, look: (i - 1) * -.4, lookY: -.3, wide: 1, raise: 1 } })); for (const cx of [300, 960, 1620]) cloud(g, cx, 1100, 760, 2 + cx); C = [[900, 540, 1.0], [1020, 540, 1.08]]; }
  if (m === 'rush') { sk(); rays(g, 2100, 400, 2400, 14, tt * .2, 'rgba(255,236,160,.5)'); cols.forEach((c, i) => { const x = 200 + i * 330 + tt * 240, y = 900 - i * 40 + Math.sin(tt * 5 + i) * 10; hero(g, { kind: 'god', cloth: c, x, y, s: 1.0, lean: .16, arms: { L: [-80, 110], R: [170, 30, 0, -20] }, face: { smile: -.5, mouth: .4, look: .9, wide: .8, raise: .9 } }); cloud(g, x, y + 60, 420, 4 + i); }); LIGHTS = [{ type: 'r', x: 2000, y: 400, r: 1800, a: .7 }]; C = [[900, 540, 1.0], [1100, 540, 1.05]]; }
  if (m === 'vishnu') { glowBG(g, tt, 1200, 380); for (const cx of [500, 1200, 1900]) cloud(g, cx, 1010, 760, 3 + cx); lord(g, 1200, 1000, 1.2, { t, rise: p.rise ?? .9 });
    if (p.inset) { const k = popS(seg(tt, .3, .9)); if (k > 0) { g.save(); g.translate(400, 520); g.scale(k, k); paint(g, circ(0, 0, 290), '#d4f0ff', '#8fd06a', 22, 3); g.save(); g.beginPath(); g.arc(0, 0, 276, 0, TAU); g.clip(); paint(g, rect(-300, 150, 600, 200), '#8fd06a', '#4f9a3c', 12, 2.4); tree(g, -210, 190, .7, 3); tree(g, 230, 190, .75, 5); boy(g, { x: 0, y: 215, s: .56, oneLeg: true, arms: UP, face: { smile: .1, closed: true } }); g.restore(); g.restore(); } }
    LIGHTS = [{ type: 'r', x: 1200, y: 300, r: 1800, a: .7 }, BEAM((u * 1.3) % 1, 1.2)]; C = p.inset ? [[960, 540, 1.0], [900, 540, 1.06]] : [[1150, 480, 1.25], [1150, 440, 1.4]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the sky
const SAGES = [[-520, 150], [-330, 90], [-160, 130], [0, 210], [150, 150], [330, 250], [250, 400]];
function shSky(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]];
  if (m === 'place') { nightBG(g, t, { cx: 960, cy: -520, rot: 0, hy: 980 }); moon(g, 420, 330, 120); sun(g, 1540, 640, 130); SAGES.forEach(([x, y], i) => gstar(g, 960 + x * 1.1, -260 + y, 34, i)); pole(g, 960, -620, 110, t);
    LIGHTS = [{ type: 'r', x: 960, y: -620, r: 1600, a: .9 }, { type: 'r', x: 1540, y: 640, r: 700, a: .5 }]; C = [[960, 520, 1.0], [960, -360, 1.0]]; return pc(p, eio(seg(u, .12, .8)), C[0], C[1]); }
  const cy = 300; nightBG(g, t, { cx: 960, cy, rot: t * (p.w ?? .14), trail: p.trail });
  if (m === 'rise') { const k = eio(seg(u, .05, .8)), y = lerp(900, cy, k); g.strokeStyle = 'rgba(255,236,170,.55)'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(960, 900); g.lineTo(960, y); g.stroke(); if (k < .97) sparkles(g, [[960, y]], tt, 44); pole(g, 960, cy, 40 + 70 * seg(k, .9, 1), t); LIGHTS = [{ type: 'r', x: 960, y, r: 900, a: 1 }]; C = [[960, 640, 1.1], [960, 420, 1.2]]; return pc(p, k, C[0], C[1]); }
  pole(g, 960, cy, p.r ?? 100, t);
  if (m === 'watch') { tree(g, 1700, 1010, 1.0, 3); hero(g, { kind: 'man', x: 420, y: 1000, s: .78, arms: { L: [-30, 190], R: [150, -130, 30, 0] }, face: { smile: .8, look: .9, lookY: -.8 } }); hero(g, { kind: 'son', x: 640, y: 1000, s: .5, head: HD, arms: { L: [-30, 190], R: [120, -150, 20, 0] }, face: { smile: .9, mouth: .3, look: .8, lookY: -.9, raise: .6 } }); }
  if (m === 'hook') sparkles(g, [[560, 200], [1400, 180], [1250, 560], [640, 600]], tt, 24);
  LIGHTS = [{ type: 'r', x: 960, y: cy, r: 1500, a: .9 }, BEAM((u * 1.2) % 1, .8)];
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ home again
function shHome(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; roadBG(g, tt, { px: p.px ?? 1500, pk: .9, tx: p.tx });
  if (m === 'run') { const k = eio(seg(u, .05, .95)); rath(g, 230, 1000, 1.0); hero(g, { kind: 'king', x: lerp(560, 930, k), y: 970 + bob(t, 12), s: .98, lean: .12, arms: { L: [-80, 100], R: [170, 20, 0, -20] }, face: { smile: .6, mouth: .4, look: .9, wide: .6, raise: .9, tear: (tt * .6) % 1 } }); boy(g, { x: lerp(1560, 1190, k), y: 975 + bob(t + .2, 12), s: .72, flip: true, arms: { L: [-80, 100], R: [150, 20, 0, -20] }, face: { smile: .9, mouth: .4, look: .9, raise: .5 } }); C = [[900, 580, 1.08], [1040, 600, 1.25]]; }
  if (m === 'hug' || m === 'hug2') { const kd = m === 'hug' ? 'king' : 'suruchi'; hero(g, { kind: kd, x: 840, y: 1010, s: 1.35, sit: true, arms: { L: [44, 150, -10, 20], R: [215, 110, 0, 40] }, face: { smile: .7, closed: !p.id, mouth: p.id ? say(p, tt, p.id) * .6 : 0, look: .8, lookY: .5, brow: -.5, tear: (tt * .45) % 1 } });
    boy(g, { x: 1075, y: 1010, s: .98, flip: true, arms: { L: [-30, 190], R: [110, 140, 0, 30] }, face: { smile: .9, closed: true } }); if (p.mom) hero(g, { kind: 'suniti', x: 1560, y: 990, s: 1.0, flip: true, arms: FOLD, face: { smile: .9, look: .8, lookY: .3, tear: (tt * .4) % 1 } }); C = [[960, 560, 1.12], [960, 540, 1.25]]; }
  if (m === 'come') { const k = eo(u); hero(g, { kind: 'suruchi', x: lerp(420, 800, k), y: 975, s: 1.0, arms: { L: [-30, 190], R: [lerp(30, 150, k), lerp(190, 60, k), 0, 20] }, face: { smile: lerp(-.3, .5, k), look: .8, lookY: .6, brow: -.6, tear: (tt * .5) % 1 } }); boy(g, { x: 1120, y: 978, s: .72, flip: true, arms: DOWN, face: { smile: .6, look: .8, lookY: -.7 } }); hero(g, { kind: 'king', x: 1480, y: 975, s: 1.0, flip: true, arms: FOLD, face: { smile: .8, look: .8, lookY: .4 } }); C = [[900, 590, 1.15], [960, 600, 1.3]]; }
  if (m === 'bow') { const k = eo(seg(tt, .2, 1.0)); hero(g, { kind: 'suruchi', x: 600, y: 975, s: 1.0, arms: { L: [-30, 190], R: [140, 40, 0, 20] }, face: { smile: .8, look: .8, lookY: .7 } }); hero(g, { kind: 'suniti', x: 900, y: 975, s: 1.0, arms: { L: [-30, 190], R: [140, 60, 0, 20] }, face: { smile: .9, look: .8, lookY: .7 } }); boy(g, { x: 1250, y: 978, s: .76, flip: true, lean: .24 * k, arms: FOLD, face: { smile: .7, closed: true } }); C = [[900, 590, 1.15], [940, 600, 1.28]]; }
  LIGHTS = [SUNL, BEAM(u)]; return pc(p, eio(u), C[0], C[1]); }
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
  topLabel(ctx, 'THE BOY WHO BECAME A STAR', 318, 70, { font: '38px "Lilita One"', h: 66, bg: 'rgba(42,20,70,.9)', fg: '#ffd23a', edge: '#ffd23a', edgeW: 3, k: 1 - seg(t, L_('a2') - .4, L_('a2')) });
  const q = t < L_('m1') - .15 ? capAt(CUES, t) : null; if (q) capDraw(ctx, q.words, 960, 978, { font: '700 88px Fredoka', fill: q.who !== 'N' ? '#fff3b8' : '#ffffff', hi: '#ffd23a', stroke: '#1d1033', lw: 18, maxw: 1800, pop: .94 + .06 * eo(seg(t, q.a - .04, q.a + .08)) });
  card(ctx, ['A hurt can *break* you. Or send you', 'looking for something *greater.*'], seg(t, L_('m1') - .1, L_('m1') + .2) * (1 - seg(t, L_('m2') - .2, L_('m2') - .05)));
  card(ctx, ['What you seek with your', '*whole* heart, you will find.'], seg(t, L_('m2') - .05, L_('m2') + .25) * (1 - seg(t, L_('m3') - .3, L_('m3') - .12)));
  card(ctx, ['What is the one thing *you*', 'would never give up on?'], seg(t, L_('m3') - .12, L_('m3') + .2));
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(255,246,220,${ss(out) * .9})`; ctx.fillRect(0, 0, W, H); } }
(async () => {
  META = await (await fetch('meta.json')).json(); { let f = 0; for (const m of META) { S.push(f / 30); f += m.frames; } S.push(f / 30); } DUR = S[META.length];
  META.forEach((m, i) => m.marks.forEach(k => { LN[k.id] = { a: S[i] + k.start, b: S[i] + k.end }; }));
  await Promise.all(['700 88px Fredoka', '38px "Lilita One"'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); OCC = cnv(W, H); OCCg = OCC.getContext('2d', { willReadFrequently: true }); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
  const at = (id, f = 0) => L_(id) - .1 + (LE(id) - L_(id)) * f;   // a cut just before a line, or part-way through it
  const list = [
    [0, shCourt, { mode: 'run', x0: 200, x1: 660 }], [at('h1', .42), shCourt, { mode: 'push' }], [at('h1', .78), shFace, { kind: 'dhruva', face: { smile: -.8, look: .6, lookY: -.5, brow: -.9, wide: .6 }, tears: true, x: 900, c0: [960, 500, 1.05], c1: [960, 480, 1.18] }],
    [at('h2'), shForest, { mode: 'walk' }], [at('h2', .45), shForest, { mode: 'dark' }], [at('h2', .72), shFace, { kind: 'dhruva', bg: 'forest', arms: FOLD, face: { smile: 0, look: .3, lookY: -.8, brow: .5 }, c0: [960, 520, 1.0], c1: [960, 480, 1.15] }],
    [at('h3'), shSky, { mode: 'hook', r: 70, c0: [960, 600, 1.0], c1: [960, 420, 1.5] }], [at('h3', .55), shSky, { mode: 'hook', r: 130, w: .3, c0: [960, 320, 1.6], c1: [960, 300, 2.0] }],
    [at('a1'), shRoad, { mode: 'palace', soft: true }],
    [at('a2'), shFace, { kind: 'king', face: { smile: .7, look: .2, raise: .2 } }], [at('a2', .3), shFace, { kind: 'suruchi', face: { smile: .8, look: -.5, brow: .4, raise: .3 }, arms: FOLD, cx: 400 }], [at('a2', .56), shFace, { kind: 'suniti', face: { smile: .5, look: .7, lookY: .6, brow: -.3 }, x: 760, cx: 1500, c0: [900, 540, 1.0], c1: [1000, 560, 1.06] }], [at('a2', .8), shFace, { kind: 'dhruva', face: { smile: 1, mouth: .3, look: -.4, raise: .4 }, cx: 1500 }],
    [at('a3'), shCourt, { mode: 'lap', c0: [960, 540, 1.0], c1: [1040, 540, 1.1] }], [at('a3', .5), shCourt, { mode: 'lap' }],
    [at('a4'), shCourt, { mode: 'run', x0: 60, x1: 690 }], [at('a4', .55), shFace, { kind: 'dhruva', face: { smile: 1, mouth: .5, look: .8, lookY: -.3, raise: .6 }, arms: { L: [-60, 60], R: [150, -40, 0, -20] }, x: 860, c0: [900, 520, 1.0], c1: [1000, 500, 1.1] }],
    [at('a5'), shCourt, { mode: 'stop' }], [at('a5', .55), shFace, { kind: 'suruchi', flip: true, face: { smile: -.7, look: .7, lookY: .7, brow: .9 }, arms: { L: [-30, 190], R: [150, 20, 0, -20] }, x: 1060 }],
    [at('a6'), shFace, { kind: 'suruchi', flip: true, id: 'a6', face: { smile: -.6, look: .7, lookY: .8, brow: .9 }, arms: FOLD, x: 1040, c0: [960, 540, 1.0], c1: [980, 500, 1.12] }], [at('a6', .3), shFace, { kind: 'dhruva', face: { smile: -.6, look: .7, lookY: -.9, wide: 1, raise: 1, mouth: .25 }, x: 900 }],
    [at('a6', .5), shCourt, { mode: 'stop', c0: [900, 560, 1.2], c1: [860, 580, 1.3] }], [at('a6', .72), shFace, { kind: 'suruchi', flip: true, id: 'a6', face: { smile: -.6, look: .7, lookY: .6, brow: .9 }, arms: { L: [-190, -70, 0, -20], R: [30, 190] }, x: 1000, c0: [960, 520, 1.1], c1: [940, 500, 1.2] }],
    [at('a7'), shFace, { kind: 'king', face: { smile: -.2, look: -.7, lookY: .7, brow: -.3 }, c0: [960, 540, 1.0], c1: [960, 520, 1.14] }], [at('a7', .5), shCourt, { mode: 'silent' }], [at('a7', .8), shFace, { kind: 'king', face: { smile: -.3, closed: true, brow: -.5 }, c0: [960, 500, 1.2], c1: [960, 490, 1.3] }],
    [at('a8'), shFace, { kind: 'dhruva', tears: true, face: { smile: -.9, mouth: .4, look: .5, lookY: .3, brow: -1 }, lean: .06, c0: [760, 520, 1.05], c1: [1100, 520, 1.05] }], [at('a8', .55), shMother, { x0: 1700 }],
    [at('a9'), shMother, { shut: true }], [at('a9', .22), shFace, { kind: 'suniti', id: 'a9', mk: .45, face: { smile: .1, look: .7, lookY: .7, brow: -.6 }, tears: true, cx: 1500 }], [at('a9', .5), shFace, { kind: 'dhruva', tears: true, face: { smile: -.5, look: -.7, lookY: -.8, brow: -.7 }, cx: 1500 }], [at('a9', .72), shMother, { talk: true, sm: .3, c0: [900, 520, 1.3], c1: [940, 500, 1.4] }],
    [at('a10'), shRoad, { mode: 'leave' }], [at('a10', .55), shFace, { kind: 'dhruva', bg: 'road', px: 200, face: { smile: -.2, look: .7, brow: .8 }, c0: [900, 520, 1.0], c1: [1020, 500, 1.1] }],
    [at('b1'), shRoad, { mode: 'meet', soft: true }], [at('b1', .6), shFace, { kind: 'narada', bg: 'road', flip: true, face: { smile: .4, look: .7, lookY: .6, raise: .3 }, arms: { L: [-30, 190], R: [120, -60, 0, -20] } }],
    [at('b2'), shRoad, { mode: 'bless', id: 'b2', br: -.5, sm: -.1 }], [at('b2', .3), shForest, { mode: 'dark' }], [at('b2', .62), shFace, { kind: 'narada', bg: 'road', flip: true, id: 'b2', face: { smile: -.2, look: .7, lookY: .7, brow: -.5 }, arms: DOWN }], [at('b2', .85), shRoad, { mode: 'two', id: 'b2' }],
    [at('b3'), shFace, { kind: 'dhruva', bg: 'road', id: 'b3', face: { smile: -.4, look: .7, lookY: -.7, brow: .9 }, arms: { L: [66, 96, -10, 30], R: [30, 190] } }], [at('b3', .45), shRoad, { mode: 'two', bid: 'b3', bf: { brow: .9, tear: .5 }, c0: [900, 640, 1.6], c1: [880, 640, 1.75] }],
    [at('b4'), shFace, { kind: 'narada', bg: 'road', flip: true, face: { smile: 1, look: .7, lookY: .6, raise: .4 }, c0: [960, 540, 1.0], c1: [960, 500, 1.15] }], [at('b4', .45), shRoad, { mode: 'bless', sm: .9, bf: { raise: .8, wide: .5, brow: 0 } }],
    [at('b5'), shRoad, { mode: 'point' }], [at('b5', .4), shForest, { mode: 'vista' }], [at('b5', .68), shRoad, { mode: 'two', id: 'b5', sm: .6, pray: true, bf: { smile: .4, brow: 0 } }],
    [at('c1'), shForest, { mode: 'sit', first: true, soft: true }], [at('c1', .6), shFace, { kind: 'dhruva', bg: 'forest', arms: FOLD, face: { smile: .2, closed: true } }],
    [at('c2'), shForest, { mode: 'food', food: 'fruit' }], [at('c3'), shForest, { mode: 'food', food: 'leaves' }], [at('c4'), shForest, { mode: 'food', food: 'water' }], [at('c5'), shForest, { mode: 'food', food: 'air' }],
    [at('c6'), shForest, { mode: 'leg' }], [at('c6', .6), shForest, { mode: 'leg', c0: [960, 420, 1.5], c1: [960, 400, 1.65] }],
    [at('c7'), shForest, { mode: 'breath' }],
    [at('c8'), shForest, { mode: 'shake' }], [at('c8', .35), shForest, { mode: 'leg', c0: [960, 560, 1.2], c1: [960, 560, 1.2] }], [at('c8', .58), shGods, { mode: 'choke' }],
    [at('c9'), shGods, { mode: 'rush' }], [at('c10'), shGods, { mode: 'vishnu', rise: .2 }], [at('c10', .3), shGods, { mode: 'vishnu', rise: .9, c0: [1100, 500, 1.15], c1: [1100, 480, 1.22] }], [at('c10', .58), shGods, { mode: 'vishnu', inset: true }],
    [at('d1'), shFace, { kind: 'dhruva', bg: 'glow', arms: FOLD, face: { smile: .1, closed: true }, open: .9, soft: true }], [at('d1', .42), shForest, { mode: 'lord' }], [at('d1', .78), shForest, { mode: 'gift' , c1: [960, 520, 1.1] }],
    [at('d2'), shForest, { mode: 'lord', bf: { mouth: .35, smile: .1 }, c0: [700, 620, 1.5], c1: [660, 630, 1.6] }], [at('d2', .5), shFace, { kind: 'dhruva', bg: 'glow', arms: FOLD, face: { smile: -.1, mouth: .3, look: .7, lookY: -.8, wide: 1, raise: 1 } }],
    [at('d3'), shForest, { mode: 'conch' }], [at('d3', .62), shForest, { mode: 'lord', sing: true, arms: OPEN }],
    [at('d4'), shForest, { mode: 'ashamed' }],
    [at('d5'), shForest, { mode: 'gift' }],
    [at('d6'), shSky, { mode: 'place', soft: true }],
    [at('e1'), shHome, { mode: 'run', soft: true }], [at('e1', .6), shFace, { kind: 'king', bg: 'road', px: 1500, tears: true, face: { smile: .6, mouth: .4, look: .8, wide: .6, raise: .9 }, lean: .05, c0: [860, 540, 1.0], c1: [1060, 540, 1.0] }],
    [at('e2'), shHome, { mode: 'hug' }], [at('e2', .55), shHome, { mode: 'hug', c0: [900, 470, 1.6], c1: [900, 460, 1.75] }],
    [at('e3'), shFace, { kind: 'suruchi', bg: 'road', px: 1700, tears: true, face: { smile: -.2, look: .7, lookY: .5, brow: -.8 }, arms: FOLD }], [at('e3', .5), shHome, { mode: 'come' }],
    [at('e4'), shHome, { mode: 'hug2', id: 'e4', mom: true }],
    [at('e5'), shHome, { mode: 'bow' }], [at('e5', .55), shFace, { kind: 'suniti', bg: 'road', px: 1700, tears: true, face: { smile: 1, look: .7, lookY: .5, raise: .3 }, arms: FOLD }],
    [at('e6'), shCourt, { mode: 'crown', soft: true }], [at('e6', .3), shFace, { kind: 'dking', face: { smile: .8, look: .2, raise: .2 }, c0: [960, 540, 1.0], c1: [960, 500, 1.12] }], [at('e6', .5), shSky, { mode: 'rise', soft: true }],
    [at('e7'), shSky, { mode: 'watch', r: 60, trail: .25 }], [at('e7', .45), shSky, { mode: 'turn', r: 70, w: .5, trail: .5, c0: [960, 420, 1.2], c1: [960, 380, 1.4] }],
    [at('e8'), shSky, { mode: 'hook', r: 120, w: .3, c0: [960, 330, 1.5], c1: [960, 300, 1.9] }],
    [at('m1'), shSky, { mode: 'turn', r: 80, trail: .5, soft: true, c0: [960, 480, 1.0], c1: [960, 420, 1.12] }], [at('m3'), shSky, { mode: 'turn', r: 100, w: .25, trail: .5, c0: [960, 360, 1.3], c1: [960, 340, 1.4] }],
  ];
  const scratch = cnv(8, 8).getContext('2d');
  SHOTS = list.map(([a, f, p], i) => { const P = Object.assign({ a }, p); return { a, b: i + 1 < list.length ? list[i + 1][0] : DUR, f, p: P, cam(tt, d) { const mk0 = MK, gp0 = GP, l0 = LIGHTS; MK = null; GP = []; const c = f(scratch, tt, d, P); MK = mk0; GP = gp0; LIGHTS = l0; return c; } }; });
  CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 34)));
  EV = SHOTS.map(s => ({ t: s.a, type: 'cut', f: s.f.name, mode: s.p.mode || s.p.kind || '' }));
  window.DUR = DUR; window.EV = EV; window.S = S; window.T = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.a])); window.TE = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.b])); window.SHOTS = SHOTS; window.render = render; render(0); window.READY = true;
})();
