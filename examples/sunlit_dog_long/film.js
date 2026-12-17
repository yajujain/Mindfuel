'use strict';
// "The King Who Would Not Leave His Dog" (Yudhishthira and the dog; Mahabharata, Mahaprasthanika Parva): a Sunlit Miniature long video, 1920 x 1080, 30 fps.
// Built on examples/sunlit_dhruva_long: shots are found by line id (LN), each shot function draws one frame and returns its camera.
// Dharma is drawn as a serene white-bearded figure with a halo of gold leaf; Indra as a crowned king in his chariot. Neither is comic.
let META, S = [], DUR = 0, CUES = [], SHOTS = [], EV = [], LIGHTS = [], LN = {};
const L_ = id => LN[id].a, LE = id => LN[id].b;
const SUNL = { type: 'r', x: 1500, y: 120, r: 2600, a: .5 };
const BEAM = (u, a = 1) => ({ type: 'b', x: lerp(-300, 2300, u), y: 540, nx: .9, ny: .44, w: 300, a });
const cam = (u, a, b) => ({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u) });
const pc = (p, u, a, b) => cam(u, p.c0 || a, p.c1 || b);
const say = (p, tt, id) => { const t = p.a + tt, l = LN[id]; return l && t > l.a && t < l.b ? .25 + .75 * Math.abs(Math.sin(t * 9)) : 0; };
const DOWN = { L: [-30, 190], R: [30, 190] }, LAP = { L: [44, 150, -10, 20], R: [-44, 150, 10, 20] }, FOLD = { L: [66, 96, -10, 30], R: [-66, 96, 10, 30] }, OPEN = { L: [-110, 70, -20, 30], R: [110, 70, 20, 30] }, WALK = { L: [-50, 150], R: [50, 150] };
const bob = (t, k = 14) => -Math.abs(Math.sin(t * 10)) * k;
const ALL = ['yudh', 'bhima', 'arjuna', 'nakula', 'sahadeva', 'draupadi'];
// a line of walkers led by the first kind, the dog at the back. o: gap, lean, face, still, dog (false to leave him out), wag
function party(g, kinds, x, y, s, t, o = {}) { const gap = (o.gap || 222) * s; if (o.dog !== false) dog(g, { x: x - kinds.length * gap - 40 * s, y: y + 4, s: s * .78, t, walk: o.still ? 0 : 1, wag: o.wag ?? .5, look: .8, lookY: -.2 });
  for (let i = kinds.length - 1; i >= 0; i--) hero(g, { kind: kinds[i], x: x - i * gap, y: y + (o.still ? 0 : bob(t + i * .37, 9)), s: s * (kinds[i] === 'draupadi' ? .93 : kinds[i] === 'bhima' ? 1.06 : 1), lean: o.lean || 0, arms: WALK, face: Object.assign({ smile: 0, look: .8, brow: .2 }, o.face || {}) }); }
function bgOf(g, tt, p) { const b = p.bg || 'mtn'; if (b === 'hall') hallBG(g, tt, p.k || 1.9, p.cx ?? 960); else if (b === 'road') roadBG(g, tt, { px: p.px ?? null, tx: p.tx ?? 1650 }); else if (b === 'sky') { skyW(g, '#57b6f2', '#e8f6ff'); rays(g, 960, 300, 2400, 14, tt * .15, 'rgba(255,240,180,.35)'); cloud(g, 260, 330, 460, 3); cloud(g, 1680, 260, 420, 5); for (const cx of [300, 960, 1620]) cloud(g, cx, 1120, 760, 2 + cx); }
  else if (b === 'glow') { mtnBG(g, tt, { k: p.k || 1.6, glow: 1, gx: p.gx ?? 960, gy: 300 }); } else { mtnBG(g, tt, { k: p.k || 1.6, sun: false }); if (p.snow !== 0) snow(g, tt, p.snow ?? 30, p.wind || 0); } }
// ------------------------------------------------------------------ a close-up of one figure
function shFace(g, tt, d, p) { const u = tt / d, s = p.s ?? 2.0; bgOf(g, tt, p);
  const f = Object.assign({}, p.face || {}); if (p.id) f.mouth = say(p, tt, p.id) * (p.mk ?? .7); if (p.tears) f.tear = (tt * .6) % 1;
  hero(g, { kind: p.kind, x: p.x ?? 960, y: (p.y0 ?? 420) + 536 * s, s, flip: p.flip, arms: p.arms, face: f, lean: p.lean, halo: p.halo });
  LIGHTS = p.bg === 'glow' ? [{ type: 'r', x: 960, y: 400, r: 1600, a: .7 }, BEAM((u * 1.3) % 1, 1.1)] : [SUNL, BEAM(u, 1.1)]; return pc(p, eo(u), [960, 540, 1.0], [960, 530, 1.08]); }
// ------------------------------------------------------------------ a close-up of the dog
function shDog(g, tt, d, p) { const u = tt / d, t = p.a + tt, s = p.s ?? 2.3; bgOf(g, tt, p); const gk = p.glowUp ? eo(seg(tt, .2, d - .3)) : 0;
  if (gk > 0) { rays(g, p.x ?? 900, 520, 2200, 16, tt * .3, `rgba(255,250,210,${.6 * gk})`); rays(g, p.x ?? 900, 520, 2200, 16, -tt * .2 + .2, `rgba(255,200,90,${.4 * gk})`); }
  dog(g, Object.assign({ x: p.x ?? 880, y: p.y ?? 1010, s, pose: p.pose || 'sit', flip: p.flip, t, wag: p.wag ?? .6, walk: p.walk ?? 0, gold: p.gold || gk > .55 }, p.face || {}));
  if (gk > .2) sparkles(g, [[420, 300], [1440, 260], [1500, 700], [380, 720]], tt, 30);
  LIGHTS = p.bg === 'glow' || gk > 0 ? [{ type: 'r', x: 900, y: 500, r: 1700, a: .5 + .5 * gk }, BEAM((u * 1.3) % 1, 1.1)] : [SUNL, BEAM(u, 1.1)]; return pc(p, eo(u), [960, 540, 1.0], [960, 520, 1.1]); }
// ------------------------------------------------------------------ the city: the crown, the gate, the road
function shCity(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  if (m === 'throne') { hallBG(g, t); throne(g, 960, 900, 1.15); hero(g, { kind: 'yking', x: 960, y: 900 - 180 * 1.15 + 8, s: 1.05, sit: true, arms: LAP, face: { smile: .2, look: .1, lookY: .4, brow: -.3 } }); C = [[960, 520, 1.1], [960, 480, 1.4]]; }
  if (m === 'crown') { hallBG(g, t); const k = eo(seg(tt, .1, d * .7)); hero(g, { kind: 'heir', x: 1260, y: 900, s: 1.0, flip: true, lean: -.1 * k, arms: FOLD, face: { smile: .3, look: .8, lookY: .2, raise: .5 } });
    const h = hero(g, { kind: 'yudh', x: 700, y: 900, s: 1.05, arms: { L: [-30, 190], R: [lerp(60, 210, k), lerp(120, -10, k), 0, 20] }, face: { smile: .5, look: .8, lookY: .1 } }); crownObj(g, h.R[0] + 30, h.R[1] - 52, 1.05); C = [[900, 560, 1.15], [1000, 540, 1.3]]; }
  if (m === 'leave') { roadBG(g, tt, { px: 300, pk: 1.0 }); tree(g, 1760, 830, 1.3, 4); party(g, ALL, lerp(900, 1560, u), 965, .6, t, { dog: false }); C = [[900, 560, 1.05], [1060, 570, 1.15]]; }
  if (m === 'join') { roadBG(g, tt, { px: -120, pk: 1.0, tx: 1820 }); party(g, ALL.slice(2), lerp(1500, 2100, u), 965, .7, t, { dog: false }); dog(g, { x: lerp(-200, 760, eo(u)), y: 972, s: .92, t, walk: 1, wag: 1, look: .8, lookY: -.2, tongue: true }); C = [[760, 600, 1.15], [900, 610, 1.25]]; }
  if (m === 'trot') { roadBG(g, tt, { px: null, tx: 300 }); hero(g, { kind: 'yudh', x: 1180, y: 965 + bob(t, 9), s: .86, arms: WALK, face: { smile: .1, look: .8, brow: .2 } }); dog(g, { x: 660, y: 972, s: 1.1, t, walk: 1, wag: 1, look: .8, lookY: -.5, tongue: true }); C = [[860, 620, 1.2], [940, 620, 1.3]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the long walk and the climb
function shTrek(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  if (m === 'river') { plainBG(g, tt, 0, { gy: 800 }); river(g, 722, tt); tree(g, 240, 850, 1.3, 3); party(g, ALL, lerp(1080, 1500, u), 935, .6, t); C = [[900, 580, 1.1], [1040, 580, 1.18]]; }
  if (m === 'desert') { plainBG(g, tt, 1, { gy: 800, sx: 1500, sy: 220 }); party(g, ALL, lerp(1080, 1500, u), 935, .6, t); C = [[900, 580, 1.1], [1040, 580, 1.18]]; }
  if (m === 'snow') { mtnBG(g, tt, {}); party(g, ALL, lerp(1040, 1460, u), 935, .6, t, { lean: .05 }); snow(g, tt, 40); C = [[900, 580, 1.1], [1040, 560, 1.18]]; }
  if (m === 'steep') { mtnBG(g, tt, { k: 1.25, sun: false }); party(g, p.kinds || ALL, lerp(p.x0 ?? 1100, p.x1 ?? 1400, u), 940, p.s ?? .64, t, { lean: .13, face: { smile: -.4, brow: .6, look: .8, closed: p.shut } }); snow(g, tt, 70, -500); gusts(g, tt); C = [[960, 600, 1.12], [1040, 590, 1.22]]; }
  if (m === 'fall') { mtnBG(g, tt, { k: 1.6, sun: false, cx: p.cx ?? 960 }); const k = eo(seg(tt, 0, d * .55)), s = 1.25; hero(g, { kind: p.kind, x: 960, y: 960 + 40 * k, s, sit: k > .35, lean: .1 + .12 * k, arms: k > .35 ? LAP : DOWN, face: { smile: -.2, closed: k > .5, look: .6, lookY: .6, brow: -.6 } }); snow(g, tt, 80, -300);
    const v = seg(tt, d * .5, d); g.fillStyle = `rgba(246,251,255,${.62 * ss(v)})`; g.fillRect(-1500, -1200, 5000, 3600); C = [[960, 560, 1.05], [960, 600, 1.2]]; }
  if (m === 'alone') { mtnBG(g, tt, { k: 1.1, sun: false }); const up = p.climb ? u : 0; hero(g, { kind: 'yudh', x: lerp(900, 1240, up), y: 965 + (p.climb ? bob(t, 9) : 0), s: .84, lean: p.climb ? .1 : 0, arms: p.climb ? WALK : DOWN, face: p.climb ? { smile: -.1, look: .8, brow: .7 } : { smile: -.7, closed: true, brow: -.8, tear: (tt * .5) % 1 } });
    dog(g, { x: lerp(560, 900, up), y: 972, s: .8, pose: p.climb ? 'walk' : 'sit', t, walk: p.climb ? 1 : 0, wag: p.climb ? .5 : 0, look: .8, lookY: -.6, brow: p.climb ? 0 : -.6 }); snow(g, tt, 50, -200); C = p.climb ? [[900, 590, 1.15], [1080, 580, 1.25]] : [[900, 560, 1.2], [860, 560, 1.08]]; }
  if (m === 'gone') { mtnBG(g, tt, { k: 1.0, sun: false }); prints(g, 200, 1500, 905, 1); hero(g, { kind: 'yudh', x: 1560, y: 960, s: .7, flip: true, arms: DOWN, face: { smile: -.6, look: .8, lookY: .3, brow: -.8 } }); snow(g, tt, 70, -260); g.fillStyle = 'rgba(246,251,255,.22)'; g.fillRect(-1500, -1200, 5000, 3600); C = [[1100, 580, 1.2], [820, 600, 1.2]]; }
  if (m === 'prints') { mtnBG(g, tt, { k: 1.5, sun: false }); const x = lerp(520, 980, u); prints(g, -100, 2100, 930, 1.1); prints(g, -100, x - 110, 1010, 1.25, true); dog(g, { x, y: 1010, s: 1.25, t, walk: 1, wag: .7, look: .8, lookY: -.3 }); snow(g, tt, 40, -200); C = [[760, 720, 1.25], [940, 700, 1.35]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the chariot comes down
const INDRA = (id, p, tt, o = {}) => () => hero(MKg, Object.assign({ kind: 'indra', x: 0, y: -50, s: .86, arms: o.arms || DOWN, face: Object.assign({ smile: .2, look: -.7, lookY: .5, mouth: id ? say(p, tt, id) * .6 : 0 }, o.face || {}) }, o.h || {}));
let MKg = null;
function shSky(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; MKg = g;
  if (m === 'thunder') { mtnBG(g, tt, { k: 1.1, glow: .5 * seg(tt, 0, .5), gx: 1500, gy: 100 }); hero(g, { kind: 'yudh', x: 780, y: 965, s: .8, arms: { L: [-30, 190], R: [120, -120, 30, 0] }, face: { smile: -.2, mouth: .3, look: .8, lookY: -.9, wide: 1, raise: 1 } }); dog(g, { x: 460, y: 972, s: .8, pose: 'sit', t, look: .8, lookY: -.9, wide: 1 });
    LIGHTS = [{ type: 'r', x: 1500, y: 100, r: 2200, a: 1 }, { type: 'o', x: 1500, y: 100, rad: seg(tt, 0, 1.2) * 2200, w: 280, a: 1.3 * (1 - seg(tt, 0, 1.2)) }]; const j = 16 * (1 - seg(tt, .1, d)); return { x: 960 + Math.sin(tt * 47) * j, y: 560 + Math.cos(tt * 39) * j, z: 1.08 }; }
  if (m === 'descend') { skyW(g, '#57b6f2', '#fff0c0'); rays(g, 960, -100, 2600, 16, tt * .2, 'rgba(255,250,210,.5)'); cloud(g, 200, 240, 460, 3); cloud(g, 1740, 330, 420, 5); const y = lerp(-200, 800, eo(u)); chariot(g, 960, y, .9, INDRA(null, p, tt, { face: { look: 0, lookY: .6, smile: .3 } })); sparkles(g, [[420, y - 200], [1500, y - 330], [1380, y + 60], [520, y + 100]], tt, 28); peaks(g, 1500, [[200, 1100, 500], [1100, 1300, 560], [1900, 900, 480]]);
    LIGHTS = [{ type: 'r', x: 960, y: y - 300, r: 1800, a: .9 }, BEAM((u * 1.3) % 1, 1.3)]; C = [[960, 300, 1.0], [960, 520, 1.12]]; }
  if (m === 'rise') { const k = eio(u), y = lerp(p.y0 ?? 900, p.y1 ?? 420, k); skyW(g, mixHex('#57b6f2', '#ffd766', .5 + .5 * k), '#fff3c4'); rays(g, 960, y - 400, 2600, 16, tt * .2, 'rgba(255,255,255,.45)'); rays(g, 960, y - 400, 2600, 16, -tt * .15 + .2, 'rgba(255,190,70,.3)'); peaks(g, 1250 + 500 * k, [[100, 1100, 500], [1000, 1300, 560], [1850, 900, 480]]); cloud(g, 240, 760 + 300 * k, 460, 3); cloud(g, 1700, 640 + 300 * k, 420, 5);
    chariot(g, 960, y, p.ck ?? .8, () => { hero(g, { kind: 'indra', x: -150, y: -50, s: .8, arms: DOWN, face: { smile: .7, look: .7, lookY: .1 } }); hero(g, { kind: 'yudh', x: 130, y: -50, s: .8, arms: FOLD, face: { smile: .8, look: .2, lookY: -.6, raise: .4 } }); });
    sparkles(g, [[380, y - 240], [1540, y - 360], [1420, y + 80], [480, y + 120], [960, y - 640]], tt, 30); LIGHTS = [{ type: 'r', x: 960, y: y - 300, r: 2000, a: 1 }, BEAM((u * 1.3) % 1, 1.3)]; C = [[960, 560, 1.0], [960, 480, 1.1]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the summit: Indra's chariot, the king and the dog
function shMeet(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode || 'wide'; let C = [[960, 540, 1.0], [960, 540, 1.06]]; MKg = g;
  mtnBG(g, tt, { k: 1.0, glow: p.glow ?? .75, gx: 1440, gy: 260 });
  const CX = 1440, CY = 830, CK = .74, off = m === 'offer';
  if (m !== 'lift') chariot(g, CX, CY + Math.sin(t * 1.6) * 6, CK, INDRA(p.iid, p, tt, { arms: off ? { L: [-170, 10, 0, -20], R: [30, 190] } : p.ia || DOWN, face: p.if_ }));
  const dg = Object.assign({ x: 380, y: 972, s: .92, pose: 'sit', t, wag: p.wag ?? .3, look: .8, lookY: -.7 }, p.df || {});
  if (m === 'wide' || m === 'offer') { hero(g, { kind: 'yudh', x: 760, y: 965, s: .84, arms: p.ya || DOWN, face: Object.assign({ smile: 0, look: .8, lookY: -.4, raise: .3, mouth: p.yid ? say(p, tt, p.yid) * .6 : 0 }, p.yf || {}) }); dog(g, dg); C = [[960, 560, 1.0], [1000, 560, 1.08]]; }
  if (m === 'two') { hero(g, { kind: 'yudh', x: 800, y: 965, s: .84, flip: true, arms: DOWN, face: { smile: .3, look: .8, lookY: .9, brow: -.3 } }); dog(g, Object.assign(dg, { x: 420, wag: 1, lookY: -.9 })); C = [[600, 640, 1.5], [620, 630, 1.62]]; }
  if (m === 'hand') { const k = eo(seg(tt, 0, .5)); hero(g, { kind: 'yudh', x: 800, y: 965, s: .84, arms: { L: [lerp(-30, -200, k), lerp(190, 110, k), 0, 20], R: [30, 190] }, face: { smile: .1, look: .8, lookY: -.5, brow: .3, mouth: p.yid ? say(p, tt, p.yid) * .6 : 0 } }); dog(g, Object.assign(dg, { x: 420, wag: .8 })); C = [[800, 600, 1.2], [760, 610, 1.32]]; }
  if (m === 'kneel') { dog(g, Object.assign(dg, { x: 440, wag: .9, lookY: -.5, tongue: true })); hero(g, { kind: 'yudh', x: 730, y: 975, s: .92, sit: true, flip: true, arms: { L: [-30, 150], R: [215, 80, 0, 40] }, face: { smile: .5, look: p.yid ? -.8 : .8, lookY: p.yid ? -.6 : .5, brow: .2, mouth: p.yid ? say(p, tt, p.yid) * .6 : 0 } }); C = [[640, 660, 1.45], [620, 650, 1.6]]; }
  if (m === 'glow') { const k = eo(seg(tt, .1, d)); rays(g, 420, 700, 1500, 14, tt * .3, `rgba(255,250,210,${.6 * k})`); hero(g, { kind: 'yudh', x: 860, y: 965, s: .84, flip: true, lean: -.05, arms: { L: [-80, 60], R: [90, 60] }, face: { smile: 0, mouth: .35, look: .8, lookY: .5, wide: 1, raise: 1 } }); dog(g, Object.assign(dg, { x: 420, y: 972 - 60 * k, gold: 1, wag: 0 })); sparkles(g, [[260, 520], [600, 460], [200, 800], [640, 780]], tt, 28); LIGHTS = [{ type: 'r', x: 420, y: 700, r: 1500, a: .5 + .5 * k }, { type: 'o', x: 420, y: 700, rad: k * 1400, w: 240, a: 1.2 * (1 - k) }]; return pc(p, eio(u), [700, 620, 1.3], [660, 600, 1.42]); }
  if (m === 'dharma' || m === 'bless') { const k = m === 'bless' ? 1 : eo(seg(tt, .1, d * .8)); rays(g, 420, 520, 1800, 14, tt * .25, `rgba(255,250,210,${.55})`); rays(g, 420, 520, 1800, 14, -tt * .2 + .2, 'rgba(255,200,90,.35)');
    if (k < .5) dog(g, Object.assign(dg, { x: 420, y: 912 - 240 * k, gold: 1, wag: 0, s: .92 * (1 + k) }));
    else hero(g, { kind: 'dharma', x: 420, y: 972, s: .98 * (.75 + .25 * seg(k, .5, 1)), halo: 1, arms: m === 'bless' ? { L: [-30, 190], R: [150, -110, 30, 0] } : DOWN, face: { smile: .7, look: .7, lookY: .2, mouth: p.fid ? say(p, tt, p.fid) * .5 : 0 } });
    hero(g, { kind: 'yudh', x: 900, y: 965, s: .84, flip: true, lean: m === 'bless' ? -.16 : -.04, arms: m === 'bless' ? FOLD : { L: [-80, 60], R: [90, 60] }, face: m === 'bless' ? { smile: .6, closed: true, tear: (tt * .5) % 1 } : { smile: .2, mouth: .3, look: .8, lookY: -.3, wide: 1, raise: 1 } });
    sparkles(g, [[180, 360], [660, 300], [140, 760], [680, 700]], tt, 28); LIGHTS = [{ type: 'r', x: 420, y: 520, r: 1700, a: 1 }, BEAM((u * 1.3) % 1, 1.2)]; return pc(p, eio(u), [680, 580, 1.25], [660, 560, 1.36]); }
  if (m === 'lift') { const k = eo(seg(tt, .2, d)); hero(g, { kind: 'dharma', x: 380, y: 972, s: .98, halo: 1, arms: { L: [-30, 190], R: [150, -110, 30, 0] }, face: { smile: .8, look: .8, lookY: -.3 } });
    chariot(g, 1200, CY - 120 * k, .86, () => { hero(g, { kind: 'indra', x: 150, y: -50, s: .8, flip: true, arms: { L: [-30, 190], R: [150, 40, 0, 20] }, face: { smile: .8, look: .8, lookY: .1 } }); hero(g, { kind: 'yudh', x: -130, y: -50 + 160 * (1 - eo(seg(tt, 0, .8))), s: .8, arms: FOLD, face: { smile: .8, look: -.6, lookY: .2, raise: .3 } }); });
    sparkles(g, [[700, 300], [1700, 240], [1740, 800], [760, 760]], tt, 28); LIGHTS = [{ type: 'r', x: 1200, y: 400, r: 2000, a: 1 }, BEAM((u * 1.3) % 1, 1.3)]; return pc(p, eio(u), [960, 560, 1.0], [1040, 500, 1.12]); }
  LIGHTS = [{ type: 'r', x: CX, y: 300, r: 2000, a: .8 }, BEAM((u * 1.2) % 1, 1.1)]; return pc(p, eio(u), C[0], C[1]); }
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
  topLabel(ctx, 'THE KING AND THE DOG', 262, 70, { font: '38px "Lilita One"', h: 66, bg: 'rgba(42,20,70,.9)', fg: '#ffd23a', edge: '#ffd23a', edgeW: 3, k: 1 - seg(t, L_('a2') - .4, L_('a2')) });
  const q = t < L_('m1') - .15 ? capAt(CUES, t) : null; if (q) capDraw(ctx, q.words, 960, 978, { font: '700 88px Fredoka', fill: q.who !== 'N' ? '#fff3b8' : '#ffffff', hi: '#ffd23a', stroke: '#1d1033', lw: 18, maxw: 1800, pop: .94 + .06 * eo(seg(t, q.a - .04, q.a + .08)) });
  card(ctx, ['*Loyalty* is easy', 'when it costs *nothing.*'], seg(t, L_('m1') - .1, L_('m1') + .2) * (1 - seg(t, L_('m2') - .2, L_('m2') - .05)));
  card(ctx, ['Its true test is what you will give', 'up, for the one who *trusts* you.'], seg(t, L_('m2') - .05, L_('m2') + .25) * (1 - seg(t, L_('m3') - .3, L_('m3') - .12)));
  card(ctx, ['Who stood by *you*,', 'when everyone else was gone?'], seg(t, L_('m3') - .12, L_('m3') + .2));
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(255,246,220,${ss(out) * .9})`; ctx.fillRect(0, 0, W, H); } }
(async () => {
  META = await (await fetch('meta.json')).json(); { let f = 0; for (const m of META) { S.push(f / 30); f += m.frames; } S.push(f / 30); } DUR = S[META.length];
  META.forEach((m, i) => m.marks.forEach(k => { LN[k.id] = { a: S[i] + k.start, b: S[i] + k.end }; }));
  await Promise.all(['700 88px Fredoka', '38px "Lilita One"'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); OCC = cnv(W, H); OCCg = OCC.getContext('2d', { willReadFrequently: true }); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
  const at = (id, f = 0) => L_(id) - .1 + (LE(id) - L_(id)) * f;   // a cut just before a line, or part-way through it
  const YF = (o = {}) => Object.assign({ kind: 'yudh' }, o), IF = (o = {}) => Object.assign({ kind: 'indra', bg: 'sky', flip: true }, o);
  const list = [
    [0, shMeet, { c0: [860, 560, 1.12], c1: [980, 550, 1.22] }], [at('h1', .6), shFace, YF({ bg: 'glow', face: { smile: .1, look: .7, lookY: -.5, raise: .4 }, c0: [900, 520, 1.0], c1: [1000, 500, 1.1] })],
    [at('h2'), shSky, { mode: 'descend', c0: [960, 620, 1.3], c1: [960, 600, 1.45] }], [at('h2', .4), shMeet, { mode: 'two' }], [at('h2', .72), shDog, { bg: 'glow', face: { look: .5, lookY: -.6, tongue: true }, wag: 1 }],
    [at('h3'), shMeet, { mode: 'kneel' }], [at('h3', .55), shFace, YF({ bg: 'glow', face: { smile: .2, look: .7, lookY: -.6, brow: .6 }, c0: [960, 500, 1.1], c1: [960, 480, 1.25] })],
    [at('a1'), shCity, { mode: 'leave', soft: true, c0: [700, 520, 1.25], c1: [760, 540, 1.1] }],
    [at('a2'), shCity, { mode: 'throne' }], [at('a2', .5), shFace, { kind: 'yking', bg: 'hall', face: { smile: 0, look: .3, lookY: .5, brow: -.4 }, c0: [960, 520, 1.0], c1: [960, 500, 1.14] }],
    [at('a3'), shCity, { mode: 'crown' }], [at('a3', .6), shFace, YF({ bg: 'hall', face: { smile: .7, look: .6, lookY: .1 }, cx: 400 })],
    [at('a4'), shCity, { mode: 'leave' }], [at('a4', .3), shFace, { kind: 'bhima', bg: 'road', px: 200, face: { smile: .2, look: .7, brow: .5 }, c0: [860, 540, 1.0], c1: [1000, 540, 1.0] }], [at('a4', .5), shFace, { kind: 'draupadi', bg: 'road', px: 1700, tx: 300, face: { smile: .4, look: .7, lookY: -.1 }, c0: [900, 540, 1.0], c1: [1020, 540, 1.0] }], [at('a4', .72), shTrek, { mode: 'river', c0: [1000, 520, 1.0], c1: [1100, 440, 1.0] }],
    [at('a5'), shFace, YF({ bg: 'road', px: 300, face: { smile: -.1, look: .8, lookY: -.3, brow: .5 }, c0: [960, 520, 1.05], c1: [960, 500, 1.2] })],
    [at('a6'), shCity, { mode: 'join' }], [at('a6', .55), shDog, { bg: 'road', pose: 'walk', walk: 1, wag: 1, s: 2.1, y: 1000, x: 820, face: { look: .8, lookY: -.3, tongue: true }, c0: [900, 560, 1.0], c1: [1020, 560, 1.0] }],
    [at('a7'), shCity, { mode: 'trot' }], [at('a7', .5), shDog, { bg: 'road', px: 1500, face: { look: .7, lookY: -.6, tongue: true }, wag: 1 }],
    [at('b1'), shTrek, { mode: 'river', soft: true }], [at('b1', .3), shTrek, { mode: 'river', c0: [1080, 640, 1.7], c1: [1200, 640, 1.7] }], [at('b1', .46), shTrek, { mode: 'desert' }], [at('b1', .68), shTrek, { mode: 'snow' }], [at('b1', .86), shFace, YF({ face: { smile: 0, look: .7, lookY: -.7, raise: .4 }, snow: 40 })],
    [at('b2'), shTrek, { mode: 'steep' }], [at('b2', .5), shFace, YF({ face: { smile: -.5, closed: true, brow: .7 }, lean: .1, snow: 90, wind: -500, c0: [900, 540, 1.0], c1: [1000, 540, 1.05] })],
    [at('b3'), shTrek, { mode: 'fall', kind: 'draupadi' }], [at('b3', .55), shTrek, { mode: 'steep', kinds: ALL.slice(0, 5), shut: false, x0: 1000, x1: 1200 }],
    [at('b4'), shTrek, { mode: 'fall', kind: 'sahadeva', cx: 700 }], [at('b4', .5), shTrek, { mode: 'fall', kind: 'nakula', cx: 1200 }],
    [at('b5'), shTrek, { mode: 'fall', kind: 'arjuna', cx: 500 }], [at('b6'), shTrek, { mode: 'fall', kind: 'bhima', cx: 1300 }],
    [at('b7'), shTrek, { mode: 'gone', soft: true }], [at('b7', .5), shFace, YF({ tears: true, face: { smile: -.8, closed: true, brow: -.9 }, snow: 60, wind: -200, c0: [960, 520, 1.0], c1: [960, 500, 1.15] })],
    [at('b8'), shTrek, { mode: 'alone' }], [at('b8', .34), shFace, YF({ face: { smile: -.2, look: .8, lookY: -.4, brow: .9 }, snow: 60, wind: -200 })], [at('b8', .62), shTrek, { mode: 'alone', climb: true }],
    [at('b9'), shTrek, { mode: 'prints' }], [at('b9', .55), shTrek, { mode: 'prints', c0: [900, 800, 1.7], c1: [1040, 790, 1.8] }],
    [at('b10'), shDog, { face: { look: .6, lookY: -.5, tongue: true }, wag: 1, snow: 40, c0: [960, 540, 1.0], c1: [960, 480, 1.25] }],
    [at('c1'), shSky, { mode: 'thunder' }],
    [at('c2'), shSky, { mode: 'descend' }], [at('c2', .42), shSky, { mode: 'descend', c0: [960, 520, 1.5], c1: [960, 560, 1.6] }], [at('c2', .62), shFace, IF({ face: { smile: .3, look: .6, lookY: .5 } })], [at('c2', .82), shMeet, {}],
    [at('c3'), shMeet, { mode: 'offer', iid: 'c3', yf: { wide: 1, raise: 1 } }], [at('c3', .3), shFace, IF({ id: 'c3', face: { smile: .4, look: .7, lookY: .5 }, arms: { L: [-30, 190], R: [150, 20, 0, -20] } })], [at('c3', .62), shFace, YF({ bg: 'glow', face: { smile: .1, mouth: .25, look: .7, lookY: -.6, wide: 1, raise: 1 } })], [at('c3', .82), shMeet, { mode: 'offer', iid: 'c3', c0: [1300, 520, 1.4], c1: [1340, 500, 1.5] }],
    [at('c4'), shMeet, { c0: [1100, 540, 1.15], c1: [1240, 500, 1.35] }],
    [at('c5'), shFace, YF({ bg: 'glow', flip: true, face: { smile: .2, look: .7, lookY: 1, brow: -.3 } })], [at('c5', .5), shDog, { bg: 'glow', face: { look: .7, lookY: -1, brow: -.3 }, wag: 1, c0: [960, 520, 1.05], c1: [960, 460, 1.3] }],
    [at('c6'), shMeet, { mode: 'hand', yid: 'c6' }], [at('c6', .45), shFace, YF({ bg: 'glow', id: 'c6', face: { smile: .2, look: .7, lookY: -.5, brow: .4 }, arms: { L: [-170, 60, 0, 20], R: [30, 190] } })], [at('c6', .75), shMeet, { mode: 'two' }],
    [at('c7'), shFace, IF({ id: 'c7', face: { smile: -.2, look: .7, lookY: .5, brow: .7 } })], [at('c7', .3), shDog, { bg: 'glow', face: { look: .7, lookY: -.7, brow: -.8, smile: -.4 }, wag: 0 }], [at('c7', .52), shMeet, { mode: 'offer', iid: 'c7', yf: { brow: .5 } }], [at('c7', .78), shFace, IF({ id: 'c7', face: { smile: 0, look: .7, lookY: .5, brow: .3 }, arms: OPEN, c0: [960, 560, 1.0], c1: [960, 540, 1.1] })],
    [at('c8'), shFace, IF({ id: 'c8', face: { smile: -.1, look: .7, lookY: .5, brow: .6 }, arms: { L: [-30, 190], R: [150, 20, 0, -20] } })], [at('c8', .3), shTrek, { mode: 'gone' }], [at('c8', .65), shFace, YF({ bg: 'glow', face: { smile: -.5, look: .2, lookY: .9, brow: -.8 } })], [at('c8', .85), shMeet, { mode: 'offer', iid: 'c8', c0: [900, 560, 1.1], c1: [860, 560, 1.18] }],
    [at('c9'), shFace, YF({ bg: 'glow', id: 'c9', tears: true, face: { smile: -.4, look: .7, lookY: -.5, brow: -.7 } })], [at('c9', .3), shTrek, { mode: 'alone' }], [at('c9', .55), shFace, YF({ bg: 'glow', id: 'c9', face: { smile: -.3, look: .7, lookY: -.5, brow: -.4 }, arms: OPEN, c0: [960, 560, 1.0], c1: [960, 540, 1.1] })], [at('c9', .8), shMeet, { yid: 'c9', c0: [800, 600, 1.3], c1: [780, 600, 1.4] }],
    [at('c10'), shMeet, { mode: 'kneel', yid: 'c10' }], [at('c10', .25), shDog, { bg: 'glow', face: { look: .7, lookY: -.7, tongue: true }, wag: 1 }], [at('c10', .48), shFace, YF({ bg: 'glow', id: 'c10', face: { smile: 0, look: .7, lookY: -.5, brow: .7 }, arms: { L: [66, 96, -10, 30], R: [30, 190] } })], [at('c10', .72), shMeet, { mode: 'kneel', yid: 'c10', c0: [600, 600, 1.7], c1: [600, 590, 1.85] }],
    [at('c11'), shMeet, { c0: [960, 560, 1.0], c1: [900, 580, 1.15] }],
    [at('c12'), shFace, YF({ bg: 'glow', id: 'c12', face: { smile: .1, look: .7, lookY: -.5, brow: .9 }, c0: [960, 520, 1.0], c1: [960, 480, 1.2] })], [at('c12', .55), shMeet, { mode: 'kneel', yid: 'c12' }],
    [at('d1') - .5, shFace, IF({ face: { smile: 0, look: .7, lookY: .5, raise: .6, wide: .5 } })], [at('d1', .45), shMeet, { wag: 0, c0: [960, 540, 1.06], c1: [960, 540, 1.0] }],
    [at('d2'), shDog, { bg: 'glow', glowUp: true, face: { look: .6, lookY: -.5, closed: true }, wag: 0 }],
    [at('d3'), shMeet, { mode: 'glow' }], [at('d3', .3), shMeet, { mode: 'dharma', soft: true }], [at('d3', .68), shFace, { kind: 'dharma', bg: 'glow', halo: 1, face: { smile: .7, look: .6, lookY: .3 }, c0: [960, 520, 1.0], c1: [960, 480, 1.15] }],
    [at('d4'), shFace, YF({ bg: 'glow', flip: true, tears: true, face: { smile: .4, mouth: .25, look: .7, lookY: -.4, wide: 1, raise: 1 } })], [at('d4', .55), shMeet, { mode: 'bless' }],
    [at('d5'), shFace, { kind: 'dharma', bg: 'glow', halo: 1, id: 'd5', mk: .5, face: { smile: .7, look: .6, lookY: .4 }, arms: { L: [-30, 190], R: [150, -110, 30, 0] } }], [at('d5', .3), shMeet, { mode: 'bless', fid: 'd5' }], [at('d5', .52), shSky, { mode: 'descend', c0: [960, 560, 1.3], c1: [960, 600, 1.2] }], [at('d5', .74), shMeet, { mode: 'two', glow: .9 }],
    [at('d6'), shFace, { kind: 'dharma', bg: 'glow', halo: 1, id: 'd6', mk: .5, face: { smile: .9, look: .6, lookY: .4 }, c0: [960, 500, 1.1], c1: [960, 470, 1.25] }],
    [at('d7'), shMeet, { mode: 'lift', soft: true }], [at('d7', .6), shFace, IF({ flip: false, face: { smile: .9, look: .7, lookY: .1 } })],
    [at('d8'), shSky, { mode: 'rise' }], [at('d8', .5), shSky, { mode: 'rise', y0: 620, y1: 560, c0: [960, 330, 1.7], c1: [960, 300, 1.85] }],
    [at('m1'), shSky, { mode: 'rise', y0: 520, y1: 380, ck: .6, soft: true, c0: [960, 480, 1.0], c1: [960, 420, 1.1] }], [at('m3'), shDog, { bg: 'glow', face: { look: .3, lookY: -.3, tongue: true }, wag: 1, soft: true, s: 1.9, y: 880, c0: [960, 500, 1.0], c1: [960, 480, 1.1] }],
  ];
  const scratch = cnv(8, 8).getContext('2d');
  SHOTS = list.map(([a, f, p], i) => { const P = Object.assign({ a }, p); return { a, b: i + 1 < list.length ? list[i + 1][0] : DUR, f, p: P, cam(tt, d) { const mk0 = MK, gp0 = GP, l0 = LIGHTS; MK = null; GP = []; const c = f(scratch, tt, d, P); MK = mk0; GP = gp0; LIGHTS = l0; return c; } }; });
  CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 34)));
  EV = SHOTS.map(s => ({ t: s.a, type: 'cut', f: s.f.name, mode: s.p.mode || s.p.kind || '' }));
  window.DUR = DUR; window.EV = EV; window.S = S; window.T = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.a])); window.TE = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.b])); window.SHOTS = SHOTS; window.render = render; render(0); window.READY = true;
})();
