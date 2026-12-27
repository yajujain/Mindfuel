'use strict';
// "The Princess Who Followed Death" (Savitri and Satyavan; Mahabharata, Vana Parva): a Sunlit Miniature long video, 1920 x 1080, 30 fps.
// Built on examples/sunlit_dog_long: shots are found by line id (LN), each shot function draws one frame and returns its camera.
// Yama is a calm crowned king with a halo and a golden noose; the life he carries is a small golden light. Never frightening, never comic.
let META, S = [], DUR = 0, CUES = [], SHOTS = [], EV = [], LIGHTS = [], LN = {};
const L_ = id => LN[id].a, LE = id => LN[id].b;
const SUNL = { type: 'r', x: 1500, y: 120, r: 2600, a: .5 };
const BEAM = (u, a = 1) => ({ type: 'b', x: lerp(-300, 2300, u), y: 540, nx: .9, ny: .44, w: 300, a });
const cam = (u, a, b) => ({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u) });
const pc = (p, u, a, b) => cam(u, p.c0 || a, p.c1 || b);
const say = (p, tt, id) => { const t = p.a + tt, l = LN[id]; return l && t > l.a && t < l.b ? .25 + .75 * Math.abs(Math.sin(t * 9)) : 0; };
const DOWN = { L: [-30, 190], R: [30, 190] }, LAP = { L: [44, 150, -10, 20], R: [-44, 150, 10, 20] }, FOLD = { L: [66, 96, -10, 30], R: [-66, 96, 10, 30] }, OPEN = { L: [-110, 70, -20, 30], R: [110, 70, 20, 30] }, WALK = { L: [-50, 150], R: [50, 150] };
const BLESS = { L: [-30, 190], R: [150, -110, 30, 0] }, HOLDN = { L: [-30, 190], R: [120, 60, 20, 20] };
const bob = (t, k = 14) => -Math.abs(Math.sin(t * 10)) * k;
function bgOf(g, tt, p) { const b = p.bg || 'forest';
  if (b === 'hall') hallBG(g, tt, p.k || 1.9, p.cx ?? 960); else if (b === 'road') roadBG(g, tt, { px: p.px ?? null, tx: p.tx ?? 1650 }); else if (b === 'glow') glowBG(g, tt, p.gx ?? 960, 380);
  else if (b === 'dusk') duskBG(g, tt, { k: p.k || 1.5, cx: p.cx ?? 400 }); else if (b === 'night') nightForest(g, tt, { mx: p.mx ?? 380 }); else forestBG(g, tt, { k: p.k || 1.5, cx: p.cx ?? 960, hut: p.hut }); }
// Yama with his noose. o: x, y, s, flip, arms, face, open, lit, t
function yama(g, o) { const h = hero(g, { kind: 'yama', x: o.x, y: o.y, s: o.s, flip: o.flip, halo: 1, lean: o.lean, arms: o.arms || HOLDN, face: Object.assign({ smile: .1, look: .6, lookY: .2, brow: .1, blush: 0 }, o.face || {}) });
  const H = o.hand === 'L' ? h.L : h.R; if (o.noose !== false) return noose(g, H[0], H[1], o.s * 1.25, o.open || 0, o.lit ?? 1, o.t || 0); return h.R; }
// Satyavan lying down with his head in Savitri's lap. x: where his feet are; his head is to the right. o: s, sf (her face), yf (his face), hand
function lapPair(g, x, y, s, o = {}) { const hx = x + 520 * s;
  hero(g, { kind: 'savf', x: hx + 40 * s, y: y, s, sit: true, flip: true, lean: o.lean || 0, arms: o.arms || { L: [-30, 150], R: [-30, 110, 10, 30] }, face: Object.assign({ smile: -.3, look: .5, lookY: .9, brow: -.5 }, o.sf || {}) });
  hero(g, { kind: 'saty', x, y: y - 96 * s, s, lean: Math.PI / 2, arms: { L: [-20, 190], R: [20, 190] }, face: Object.assign({ smile: 0, closed: true, blush: 0 }, o.yf || {}) }); return [x + 300 * s, y - 150 * s]; }
// ------------------------------------------------------------------ a close-up of one figure
function shFace(g, tt, d, p) { const u = tt / d, s = p.s ?? 2.0; bgOf(g, tt, p);
  const f = Object.assign({}, p.face || {}); if (p.id) f.mouth = say(p, tt, p.id) * (p.mk ?? .7); if (p.tears) f.tear = (tt * .6) % 1; if (p.openAt != null) f.closed = u < p.openAt;
  const o = { kind: p.kind, x: p.x ?? 960, y: (p.y0 ?? 420) + 536 * s, s, flip: p.flip, arms: p.arms, face: f, lean: p.lean, halo: p.halo };
  if (p.kind === 'yama') yama(g, Object.assign(o, { noose: false, arms: p.arms || DOWN })); else hero(g, o);
  if (p.leaves) leavesFall(g, tt, 10);
  LIGHTS = p.bg === 'glow' || p.bg === 'dusk' ? [{ type: 'r', x: 960, y: 400, r: 1600, a: .7 }, BEAM((u * 1.3) % 1, 1.1)] : [SUNL, BEAM(u, 1.1)]; return pc(p, eo(u), [960, 540, 1.0], [960, 530, 1.08]); }
// ------------------------------------------------------------------ the court of Madra, and the road out of it
function shCourt(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)]; hallBG(g, t);
  if (m === 'alone') { hero(g, { kind: 'sav', x: 960, y: 930, s: 1.0, arms: FOLD, face: { smile: .6, look: .3, lookY: -.1 } }); sparkles(g, [[560, 420], [1360, 380], [1420, 760], [520, 760]], tt, 26); C = [[960, 560, 1.15], [960, 500, 1.4]]; }
  if (m === 'send' || m === 'beg') { throne(g, 620, 900, 1.15); const beg = m === 'beg';
    hero(g, { kind: 'king', x: beg ? 760 : 620, y: beg ? 930 : 900 - 180 * 1.15 + 8, s: 1.02, sit: !beg, lean: beg ? .06 : 0, arms: beg ? OPEN : { L: [-30, 150], R: [170, 30, 0, 20] }, face: beg ? { smile: -.5, look: .8, brow: -.7, mouth: .3 } : { smile: .3, look: .8, lookY: .1, mouth: p.id ? say(p, tt, p.id) * .6 : 0 } });
    hero(g, { kind: 'sav', x: 1300, y: 930, s: .98, flip: true, arms: beg ? FOLD : DOWN, face: beg ? { smile: .1, look: .7, brow: .5 } : { smile: .4, look: .8, lookY: -.1, raise: .3 } }); C = beg ? [[1000, 560, 1.2], [1100, 540, 1.32]] : [[900, 540, 1.1], [980, 540, 1.22]]; }
  if (m === 'narada') { hero(g, { kind: 'king', x: 420, y: 930, s: 1.0, arms: DOWN, face: { smile: -.3, look: .8, brow: -.5, wide: p.id ? 1 : 0, raise: p.id ? .8 : 0 } });
    hero(g, { kind: 'narada', x: 960, y: 930, s: 1.02, arms: p.id ? { L: [-30, 190], R: [130, -60, 20, 0] } : FOLD, face: { smile: -.5, look: .5, lookY: .2, brow: -.6, mouth: p.id ? say(p, tt, p.id) * .6 : 0 } });
    hero(g, { kind: 'sav', x: 1500, y: 930, s: .98, flip: true, arms: DOWN, face: { smile: p.id ? -.2 : .3, look: .8, brow: p.id ? -.3 : 0, wide: p.id ? .6 : 0 } }); C = [[960, 560, 1.1], [960, 540, 1.2]]; }
  return pc(p, eio(u), C[0], C[1]); }
function shSearch(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  if (m === 'road') { roadBG(g, tt, { px: 300, pk: 1.0, tx: 1760 }); hero(g, { kind: 'sav', x: lerp(700, 1300, u), y: 975 + bob(t, 9), s: .9, arms: WALK, face: { smile: .3, look: .8, raise: .3 } }); C = [[860, 580, 1.15], [1100, 580, 1.25]]; }
  if (m === 'city') { roadBG(g, tt, { px: 1500, pk: 1.15, tx: 200 }); palace(g, 520, 800, .7); hero(g, { kind: 'sav', x: lerp(500, 1100, u), y: 975 + bob(t, 9), s: .9, arms: WALK, face: { smile: 0, look: .8, lookY: -.3 } }); C = [[900, 580, 1.15], [1100, 580, 1.2]]; }
  if (m === 'find' || m === 'chop') { forestBG(g, tt, { k: 1.15, trees: [[-560, 1.5, 2], [-80, 1.7, 3], [1560, 1.6, 4], [2100, 1.75, 6]] }); const sw = Math.sin(t * 5.5), up = sw > 0 ? sw : 0;
    logs(g, 1130, 968, .9);
    const h = hero(g, { kind: 'saty', x: 1340, y: 965, s: .92, lean: .05 - .08 * up, arms: { L: [-30, 190], R: [lerp(140, 80, up), lerp(40, -150, up), 0, 20] }, face: { smile: .5, look: .8, lookY: .1 } }); axe(g, h.R[0], h.R[1], lerp(1.2, -.3, up), 1.0); if (up < .25) chips(g, 1520, 780, t);
    if (m === 'find') { hero(g, { kind: 'sav', x: lerp(380, 560, eo(u)), y: 965, s: .92, arms: FOLD, face: { smile: .5, look: .8, lookY: -.1, raise: .5 } }); C = [[900, 580, 1.1], [1000, 580, 1.2]]; } else C = [[1300, 600, 1.5], [1340, 590, 1.65]]; }
  if (m === 'hut') { forestBG(g, tt, { k: 1.1, hut: 1250, hk: 2.0, trees: [[-560, 1.5, 2], [-80, 1.7, 3], [2100, 1.75, 6]] });
    hero(g, { kind: 'dyu', x: 760, y: 985, s: .95, sit: true, arms: LAP, face: { smile: .2, closed: true } }); const h = hero(g, { kind: 'saty', x: 420, y: 975, s: .92, arms: { L: [-30, 190], R: [60, 150] }, face: { smile: .5, look: .8, lookY: .3 } }); axe(g, h.R[0], h.R[1], .2, .9); C = [[900, 600, 1.1], [840, 620, 1.3]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the year in the forest
function shLife(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  const FB = (o = {}) => forestBG(g, tt, Object.assign({ k: 1.1, hut: 1420, hk: 1.9, trees: [[-560, 1.5, 2], [-80, 1.7, 3], [2200, 1.75, 6]] }, o));
  if (m === 'wed') { FB({ hut: null, trees: undefined }); hero(g, { kind: 'saty', x: 740, y: 965, s: .95, arms: { L: [-30, 190], R: [130, 60, 0, 20] }, face: { smile: .8, look: .8 } }); hero(g, { kind: 'sav', x: 1180, y: 965, s: .93, flip: true, arms: { L: [-30, 190], R: [130, 60, 0, 20] }, face: { smile: .8, look: .8 } }); petals(g, tt, 22); C = [[960, 580, 1.15], [960, 560, 1.3]]; }
  if (m === 'change') { FB(); const k = seg(tt, d * .35, d * .5); hero(g, { kind: k < .5 ? 'sav' : 'savf', x: 820, y: 975, s: 1.0, arms: FOLD, face: { smile: .6, look: .5 } }); if (k > 0 && k < 1) { g.fillStyle = `rgba(255,250,235,${Math.sin(k * Math.PI) * .9})`; g.fillRect(-1500, -1200, 5000, 3600); } pot(g, 1130, 985, .7); C = [[900, 580, 1.2], [860, 560, 1.4]]; }
  if (m === 'happy') { FB(); hero(g, { kind: 'saty', x: 640, y: 975, s: .95, arms: { L: [-30, 190], R: [120, 80, 0, 20] }, face: { smile: .9, look: .8 } }); hero(g, { kind: 'savf', x: 1000, y: 975, s: .93, flip: true, arms: FOLD, face: { smile: .7, look: .8 } }); C = [[860, 580, 1.2], [820, 560, 1.32]]; }
  if (m === 'count' || m === 'fast') { nightForest(g, tt, { hut: 1400, hk: 1.9, mx: 420, my: 240 }); const f = m === 'fast';
    hero(g, { kind: 'savf', x: 820, y: 985, s: 1.0, sit: true, arms: f ? FOLD : LAP, face: f ? { smile: 0, closed: true, brow: -.3 } : { smile: -.4, look: -.6, lookY: -.8, brow: -.6 } });
    if (!f) { g.strokeStyle = 'rgba(255,250,225,.95)'; g.lineWidth = 9; g.lineCap = 'round'; const n = 3 + Math.floor(u * 5); for (let i = 0; i < n; i++) { const x = 1100 + i * 40 + Math.floor(i / 5) * 30; g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 420); g.stroke(); } }
    else { for (let i = 0; i < 3; i++) { const on = u > i / 3; paint(g, circ(1140 + i * 150, 380, 52), on ? '#fffbe6' : '#6f78b8', on ? '#ffe9a8' : '#4a548e', 8, 2.4); if (on) gpush(1140 + i * 150, 380, 130, .8); } }
    LIGHTS = [{ type: 'r', x: 420, y: 240, r: 1700, a: .7 }, BEAM(u, .8)]; C = f ? [[900, 600, 1.15], [860, 620, 1.35]] : [[960, 560, 1.1], [900, 580, 1.25]]; }
  if (m === 'axe') { FB(); const k = eo(seg(tt, .1, d * .6)); const h = hero(g, { kind: 'saty', x: 700, y: 975, s: .95, arms: { L: [-30, 190], R: [lerp(40, 100, k), lerp(170, -40, k), 0, 20] }, face: { smile: .6, look: .8 } }); axe(g, h.R[0], h.R[1], lerp(.2, -.5, k), 1.0);
    hero(g, { kind: 'savf', x: 1080, y: 975, s: .93, flip: true, arms: DOWN, face: { smile: -.2, look: .8, brow: -.5, mouth: p.id ? say(p, tt, p.id) * .6 : 0 } }); C = [[860, 580, 1.2], [900, 570, 1.3]]; }
  if (m === 'chop' || m === 'ache') { forestBG(g, tt, { k: 1.15, trees: [[-560, 1.5, 2], [-80, 1.7, 3], [1560, 1.6, 4], [2100, 1.75, 6]] }); logs(g, 1130, 968, .9); const ac = m === 'ache', sw = Math.sin(t * 5.5), up = sw > 0 ? sw : 0;
    hero(g, { kind: 'savf', x: 520, y: 965, s: .9, arms: ac ? { L: [-30, 190], R: [130, 40, 0, 20] } : FOLD, face: ac ? { smile: -.5, look: .8, wide: 1, raise: 1, mouth: .25 } : { smile: .3, look: .8, brow: -.3 } });
    if (ac) { axe(g, 1470, 960, 1.45, 1.0); hero(g, { kind: 'saty', x: 1300, y: 965, s: .92, lean: -.1, arms: { L: [40, -70, -30, 0], R: [-30, -80, 30, 0] }, face: { smile: -.7, closed: true, brow: -.8 } }); C = [[1100, 580, 1.25], [1240, 560, 1.5]]; }
    else { const h = hero(g, { kind: 'saty', x: 1340, y: 965, s: .92, lean: .05 - .08 * up, arms: { L: [-30, 190], R: [lerp(140, 80, up), lerp(40, -150, up), 0, 20] }, face: { smile: .8, look: p.laugh ? -.8 : .8, mouth: p.laugh ? .5 : 0 } }); axe(g, h.R[0], h.R[1], lerp(1.2, -.3, up), 1.0); if (up < .25) chips(g, 1520, 780, t); C = [[960, 580, 1.1], [1040, 580, 1.2]]; } }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ under the tree: the lap, the shadow, Yama
function shTree(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  const wake = m === 'wake' || m === 'sit';
  forestBG(g, tt, { k: 1.15, sun: wake, trees: [[-560, 1.5, 2], [-80, 1.7, 3], [1700, 1.7, 4], [2300, 1.75, 6]] }); logs(g, 300, 968, .8);
  const PX = 760, PY = 985, PS = .95;
  if (m === 'lap' || m === 'still') { const k = m === 'still' ? 1 : eo(seg(tt, 0, d * .6)); lapPair(g, PX, PY, PS, { sf: { smile: -.4, look: .5, lookY: .9, brow: -.6, tear: m === 'still' ? (tt * .5) % 1 : 0 }, yf: { smile: m === 'still' ? 0 : -.3, closed: true, brow: -.4 * (1 - k) } }); leavesFall(g, tt, 12); C = m === 'still' ? [[1100, 700, 1.5], [1140, 700, 1.7]] : [[1000, 640, 1.2], [1060, 660, 1.4]]; }
  if (m === 'shadow') { lapPair(g, PX, PY, PS, { sf: { smile: -.4, look: -.8, lookY: -.9, wide: 1, raise: 1 } }); const k = eo(u); g.fillStyle = `rgba(60,40,110,${.3 * k})`; g.beginPath(); g.ellipse(lerp(-400, 760, k), 1000, 900, 150, 0, 0, TAU); g.fill(); leavesFall(g, tt, 12); C = [[1000, 640, 1.2], [960, 600, 1.3]]; }
  if (m === 'stand' || m === 'draw' || m === 'speak') { const k = m === 'draw' ? eio(seg(tt, .2, d * .75)) : 0, lit = m === 'draw' ? (k > .95 ? 1 : 0) : (p.lit ?? 0);
    rays(g, 330, 420, 1500, 14, tt * .15, 'rgba(255,240,190,.3)'); const c = lapPair(g, PX, PY, PS, { sf: { smile: -.3, look: -.8, lookY: -.6, wide: .6, raise: .6, tear: p.tear ? (tt * .5) % 1 : 0 } });
    const n = yama(g, { x: 330, y: 985, s: 1.12, arms: m === 'draw' ? { L: [-30, 190], R: [150, 40, 20, 20] } : HOLDN, lit, t, face: { look: .7, lookY: .5, mouth: p.id ? say(p, tt, p.id) * .5 : 0 } });
    if (m === 'draw' && k <= .95) orb(g, lerp(c[0], n[0], k), lerp(c[1], n[1], k) - Math.sin(k * Math.PI) * 120, 24 + 6 * Math.sin(k * Math.PI), t);
    LIGHTS = [{ type: 'r', x: 330, y: 420, r: 1500, a: .8 }, BEAM((u * 1.2) % 1)]; C = m === 'speak' ? [[700, 580, 1.15], [640, 560, 1.3]] : m === 'draw' ? [[860, 640, 1.25], [700, 640, 1.4]] : [[900, 580, 1.05], [860, 570, 1.15]]; }
  if (m === 'leave') { lapPair(g, PX, PY, PS, { sf: { smile: -.5, look: -.8, lookY: -.3, brow: -.6, tear: (tt * .5) % 1 } }); yama(g, { x: lerp(330, -260, eio(u)), y: 985 + bob(t, 6), s: 1.12, flip: true, t, face: { look: .7 } }); C = [[900, 600, 1.1], [820, 600, 1.15]]; }
  if (m === 'follow') { const k = eo(seg(tt, d * .3, d * .55)); hero(g, { kind: 'saty', x: PX, y: PY - 96 * PS, s: PS, lean: Math.PI / 2, arms: { L: [-20, 190], R: [20, 190] }, face: { smile: 0, closed: true, blush: 0 } }); paint(g, ell(PX + 520 * PS, PY - 30, 90, 26), '#7cc46a', '#3f8a34', 6, 2.2);
    const wx = lerp(PX + 560 * PS, 240, eio(seg(tt, d * .5, d))); hero(g, { kind: 'savf', x: wx, y: PY + (k >= 1 ? bob(t, 9) : 0), s: PS, sit: k < .5, flip: true, arms: k < 1 ? { L: [-30, 150], R: [-60, 150] } : WALK, face: { smile: -.2, look: .8, brow: .7 } }); leavesFall(g, tt, 10); C = [[1000, 600, 1.2], [700, 580, 1.2]]; }
  if (wake) { const up = m === 'sit'; rays(g, 1200, 300, 2200, 14, tt * .15, 'rgba(255,250,210,.4)');
    if (!up) { lapPair(g, PX, PY, PS, { arms: { L: [-30, 150], R: [-60, 60, 10, 30] }, sf: { smile: .8, look: .5, lookY: .9, tear: (tt * .5) % 1 }, yf: { smile: .3, closed: u < .35, look: .8, lookY: -.3, wide: u > .35 ? .6 : 0 } }); C = [[1100, 700, 1.5], [1120, 690, 1.7]]; }
    else { hero(g, { kind: 'saty', x: 820, y: PY, s: PS, sit: true, arms: { L: [-30, 150], R: [100, 20, 0, 20] }, face: { smile: .4, look: .8, raise: .8, mouth: .2 } }); hero(g, { kind: 'savf', x: 1240, y: PY, s: PS, sit: true, flip: true, arms: FOLD, face: { smile: .9, look: .8, tear: (tt * .5) % 1 } }); C = [[1020, 660, 1.35], [1030, 650, 1.5]]; }
    sparkles(g, [[520, 420], [1560, 380], [1500, 820]], tt, 24); LIGHTS = [{ type: 'r', x: 1100, y: 400, r: 1900, a: .9 }, BEAM((u * 1.3) % 1, 1.2)]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ the road to the south
function shRoad(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode || 'walk'; let C = [[960, 560, 1.0], [960, 560, 1.06]];
  const mv = m === 'walk' || m === 'beside'; duskBG(g, tt, { sc: mv ? t : 0, k: p.bk || 1 });
  const YX = p.yx ?? 1300, SX = p.sx ?? (m === 'beside' ? 940 : 620), GY = 985, ys = 1.1, ss = .93;
  const yb = mv ? bob(t, 7) : 0, sb = mv || m === 'turn' ? bob(t + .3, 9) : 0, facing = !mv;
  if (m === 'loosen' || m === 'won') { const k = m === 'won' ? 1 : eio(seg(tt, .3, d * .85)); rays(g, lerp(YX - 200, SX + 150, k), GY - 330, 1600, 14, tt * .3, `rgba(255,250,210,${.3 + .25 * k})`);
    const h = hero(g, { kind: 'savf', x: SX, y: GY, s: ss, arms: k > .6 ? { L: [-30, 190], R: [110, 40, 0, 20] } : FOLD, face: { smile: .2 + .7 * k, look: .8, lookY: -.3, raise: .5, tear: k > .8 ? (tt * .5) % 1 : 0 } });
    const n = yama(g, { x: YX, y: GY, s: ys, flip: true, arms: m === 'won' ? BLESS : { L: [-30, 190], R: [150, 20, 20, 20] }, noose: m !== 'won', open: k, lit: 0, t, face: { smile: .2 + .5 * k, look: .7, lookY: .4, closed: m !== 'won' && k < .15, mouth: p.id ? say(p, tt, p.id) * .5 : 0 } });
    const ox = m === 'won' ? h.R[0] + 10 : lerp(n[0], h.R[0] + 10, k), oy = m === 'won' ? h.R[1] - 50 : lerp(n[1], h.R[1] - 50, k) - Math.sin(k * Math.PI) * 90;
    orb(g, ox, oy, 26 + 10 * k, t); sparkles(g, [[420, 360], [1540, 300], [1000, 240]], tt, 24);
    LIGHTS = [{ type: 'r', x: ox, y: oy, r: 1500, a: 1 }, BEAM((u * 1.3) % 1, 1.2)]; return pc(p, eio(u), [960, 600, 1.15], [900, 600, 1.35]); }
  hero(g, { kind: 'savf', x: SX, y: GY + sb, s: ss, lean: mv ? .04 : 0, arms: p.sa || (mv ? WALK : m === 'turn' ? WALK : FOLD), face: Object.assign({ smile: 0, look: .8, lookY: -.3, brow: .5, mouth: p.sid ? say(p, tt, p.sid) * .6 : 0 }, p.sf || {}) });
  yama(g, { x: YX, y: GY + yb, s: ys, flip: facing, arms: p.ya || (m === 'gift' ? { L: [-110, 60, -20, 20], R: [150, -110, 30, 0] } : m === 'turn' ? { L: [-110, 60, -20, 20], R: [150, -40, 20, 0] } : HOLDN), hand: m === 'gift' || m === 'turn' ? 'L' : 'R', t, lit: 1, face: Object.assign({ look: .7, lookY: facing ? .4 : .1, mouth: p.yid ? say(p, tt, p.yid) * .5 : 0 }, p.yf || {}) });
  if (m === 'gift') sparkles(g, [[SX - 180, 420], [SX + 200, 360], [SX, 250]], tt, 26);
  LIGHTS = [{ type: 'r', x: 1500, y: 640, r: 2000, a: .8 }, BEAM((u * 1.2) % 1, 1.1)];
  if (m === 'walk') C = [[900, 600, 1.1], [1000, 600, 1.18]]; if (m === 'beside') C = [[1060, 620, 1.25], [1120, 610, 1.35]]; if (m === 'turn' || m === 'talk' || m === 'gift') C = [[960, 600, 1.15], [960, 590, 1.25]];
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ what the gifts did, far away
function shBoon(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.08]]; LIGHTS = [{ type: 'r', x: 960, y: 400, r: 1700, a: .9 }, BEAM((u * 1.3) % 1, 1.2)];
  if (m === 'crown') { glowBG(g, tt, 960, 520); palace(g, 960, 1010, 1.0); crownObj(g, 960, lerp(120, 250, eo(u)), 2.6); sparkles(g, [[420, 300], [1500, 260], [1560, 700], [360, 720]], tt, 30); C = [[960, 520, 1.0], [960, 480, 1.12]]; }
  if (m === 'sons') { hallBG(g, t); hero(g, { kind: 'king', x: 960, y: 930, s: 1.05, arms: OPEN, face: { smile: 1, look: 0, lookY: -.4, raise: .6, mouth: .3 } }); for (let i = 0; i < 6; i++) { const x = 330 + i * 250 + (i > 2 ? 0 : 0), on = u > i / 9; if (on && Math.abs(x - 960) > 200) hero(g, { kind: i % 2 ? 'uttama' : 'dhruva', x, y: 950, s: .55, head: 1.6, arms: OPEN, face: { smile: .9, look: x < 960 ? .6 : -.6 } }); } sparkles(g, [[420, 300], [1500, 260]], tt, 28); C = [[960, 580, 1.1], [960, 560, 1.22]]; }
  return pc(p, eio(u), C[0], C[1]); }
// ------------------------------------------------------------------ home
function shHome(g, tt, d, p) { const u = tt / d, t = p.a + tt, m = p.mode; let C = [[960, 540, 1.0], [960, 540, 1.06]]; LIGHTS = [SUNL, BEAM(u)];
  if (m === 'night') { nightForest(g, tt, { mx: 1500, my: 230 }); const x = lerp(500, 900, u); hero(g, { kind: 'saty', x: x + 330, y: 975 + bob(t, 8), s: .95, arms: WALK, face: { smile: .5, look: .8 } }); hero(g, { kind: 'savf', x, y: 975 + bob(t + .3, 8), s: .93, arms: WALK, face: { smile: .7, look: .8 } }); LIGHTS = [{ type: 'r', x: 1500, y: 230, r: 1800, a: .7 }]; C = [[860, 600, 1.2], [1000, 600, 1.28]]; }
  if (m === 'father') { nightForest(g, tt, { hut: 520, hk: 2.0, mx: 1560, my: 220 }); const k = eo(seg(tt, 0, d * .5));
    hero(g, { kind: 'dyu', x: lerp(560, 800, k), y: 985, s: .98, arms: OPEN, face: { smile: .9, look: .8, wide: .8, raise: .8, mouth: .3, tear: (tt * .5) % 1 } });
    hero(g, { kind: 'saty', x: 1280, y: 985, s: .95, flip: true, arms: OPEN, face: { smile: .8, look: .8, wide: 1, raise: 1, mouth: .3 } }); hero(g, { kind: 'savf', x: 1600, y: 985, s: .93, flip: true, arms: FOLD, face: { smile: .9, look: .8 } });
    sparkles(g, [[800, 300], [1100, 380]], tt, 24); LIGHTS = [{ type: 'r', x: 620, y: 600, r: 1500, a: .9 }]; C = p.c0 ? C : [[1000, 600, 1.15], [940, 600, 1.3]]; }
  if (m === 'morning') { forestBG(g, tt, { k: 1.1, sun: true, hut: 380, hk: 1.9, trees: [[-560, 1.5, 2], [2200, 1.75, 6]] }); hero(g, { kind: 'dyu', x: 760, y: 985, s: .98, arms: OPEN, face: { smile: .7, look: .8, raise: .5 } });
    const h = hero(g, { kind: 'noble', x: 1220, y: 985, s: .92, flip: true, lean: -.22, arms: { L: [-30, 190], R: [170, 30, 0, 20] }, face: { smile: .5, look: .8, lookY: .3 } }); crownObj(g, h.R[0] - 10, h.R[1] - 60, 1.2);
    hero(g, { kind: 'uttama', x: 1540, y: 985, s: .9, flip: true, lean: -.22, arms: FOLD, face: { smile: .5, look: .8, lookY: .3 } }); C = [[980, 600, 1.15], [940, 590, 1.3]]; }
  if (m === 'crowned') { glowBG(g, tt, 960, 420); const h = hero(g, { kind: 'dyu', x: 960, y: 420 + 536 * 1.9, s: 1.9, face: { smile: .9, look: .2, lookY: -.3, raise: .4 } }); crownObj(g, h.head[0] + 6, h.head[1] - lerp(380, 205, eo(seg(tt, 0, d * .6))), 2.3); LIGHTS = [{ type: 'r', x: 960, y: 300, r: 1700, a: 1 }, BEAM((u * 1.3) % 1, 1.2)]; C = [[960, 520, 1.0], [960, 500, 1.1]]; }
  if (m === 'pair') { forestBG(g, tt, { k: 1.1, sun: true, hut: 1560, hk: 1.7, trees: [[-560, 1.5, 2], [-80, 1.7, 3], [2300, 1.75, 6]] }); rays(g, 960, 300, 2400, 14, tt * .12, 'rgba(255,250,210,.35)');
    hero(g, { kind: 'saty', x: 760, y: 985, s: 1.0, arms: { L: [-30, 190], R: [110, 70, 0, 20] }, face: { smile: .9, look: .7 } }); hero(g, { kind: 'savf', x: 1120, y: 985, s: .98, flip: true, arms: { L: [-30, 190], R: [110, 70, 0, 20] }, face: { smile: .9, look: .7 } }); petals(g, tt, 14); LIGHTS = [{ type: 'r', x: 960, y: 300, r: 1900, a: .9 }, BEAM((u * 1.3) % 1, 1.2)]; C = [[940, 600, 1.2], [940, 570, 1.38]]; }
  return pc(p, eio(u), C[0], C[1]); }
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
  topLabel(ctx, 'SAVITRI', 150, 70, { font: '38px "Lilita One"', h: 66, bg: 'rgba(42,20,70,.9)', fg: '#ffd23a', edge: '#ffd23a', edgeW: 3, k: 1 - seg(t, L_('a2') - .4, L_('a2')) });
  const q = t < L_('m1') - .15 ? capAt(CUES, t) : null; if (q) capDraw(ctx, q.words, 960, 978, { font: '700 88px Fredoka', fill: q.who !== 'N' ? '#fff3b8' : '#ffffff', hi: '#ffd23a', stroke: '#1d1033', lw: 18, maxw: 1800, pop: .94 + .06 * eo(seg(t, q.a - .04, q.a + .08)) });
  card(ctx, ['*Love* does not win', 'by force.'], seg(t, L_('m1') - .1, L_('m1') + .2) * (1 - seg(t, L_('m2') - .2, L_('m2') - .05)));
  card(ctx, ['It wins by staying one more step,', 'when everyone says turn *back.*'], seg(t, L_('m2') - .05, L_('m2') + .25) * (1 - seg(t, L_('m3') - .3, L_('m3') - .12)));
  card(ctx, ['Who would *you*', 'walk that far for?'], seg(t, L_('m3') - .12, L_('m3') + .2));
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(255,246,220,${ss(out) * .9})`; ctx.fillRect(0, 0, W, H); } }
(async () => {
  META = await (await fetch('meta.json')).json(); { let f = 0; for (const m of META) { S.push(f / 30); f += m.frames; } S.push(f / 30); } DUR = S[META.length];
  META.forEach((m, i) => m.marks.forEach(k => { LN[k.id] = { a: S[i] + k.start, b: S[i] + k.end }; }));
  await Promise.all(['700 88px Fredoka', '38px "Lilita One"'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); OCC = cnv(W, H); OCCg = OCC.getContext('2d', { willReadFrequently: true }); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
  const at = (id, f = 0) => L_(id) - .1 + (LE(id) - L_(id)) * f;   // a cut just before a line, or part-way through it
  const SF = (o = {}) => Object.assign({ kind: 'savf', bg: 'dusk' }, o), YF = (o = {}) => Object.assign({ kind: 'yama', bg: 'dusk', halo: 1, flip: true, y0: 440, s: 1.9 }, o), PF = (o = {}) => Object.assign({ kind: 'sav', bg: 'hall' }, o);
  const list = [
    [0, shRoad, { mode: 'walk', c0: [900, 600, 1.2], c1: [1000, 600, 1.3] }], [at('h1', .6), shFace, YF({ flip: false, face: { look: .7, lookY: .1 }, c0: [900, 520, 1.0], c1: [1000, 500, 1.08] })],
    [at('h2'), shTree, { mode: 'draw' }], [at('h2', .3), shRoad, { mode: 'turn', yid: 'h2' }], [at('h2', .55), shFace, SF({ face: { smile: 0, look: .7, lookY: -.3, brow: .7 }, c0: [960, 520, 1.0], c1: [960, 500, 1.15] })], [at('h2', .78), shRoad, { mode: 'beside' }],
    [at('h3'), shRoad, { mode: 'talk', sid: 'h3', c0: [1200, 560, 1.5], c1: [1260, 560, 1.65] }], [at('h3', .55), shFace, SF({ face: { smile: .5, look: .7, lookY: -.3, raise: .4 }, c0: [960, 500, 1.1], c1: [960, 480, 1.25] })],
    [at('a1'), shSearch, { mode: 'road', soft: true, c0: [700, 520, 1.25], c1: [760, 540, 1.1] }],
    [at('a2'), shCourt, { mode: 'alone' }], [at('a2', .4), shFace, PF({ face: { smile: .6, look: .4, lookY: -.1 } })], [at('a2', .7), shCourt, { mode: 'send', c0: [700, 540, 1.3], c1: [760, 540, 1.2] }],
    [at('a3'), shCourt, { mode: 'send', id: 'a3' }], [at('a3', .5), shFace, { kind: 'king', bg: 'hall', id: 'a3', face: { smile: .4, look: .6 }, arms: { L: [-30, 190], R: [150, 20, 0, -20] } }],
    [at('a4'), shSearch, { mode: 'city' }], [at('a4', .32), shSearch, { mode: 'road', c0: [1000, 600, 1.4], c1: [1200, 600, 1.4] }], [at('a4', .52), shSearch, { mode: 'find' }], [at('a4', .78), shSearch, { mode: 'chop' }],
    [at('a5'), shFace, { kind: 'saty', bg: 'forest', face: { smile: .6, look: .5 } }], [at('a5', .3), shSearch, { mode: 'hut' }], [at('a5', .55), shFace, { kind: 'dyu', bg: 'forest', hut: 1700, face: { smile: .2, closed: true }, c0: [960, 520, 1.0], c1: [960, 500, 1.14] }], [at('a5', .8), shSearch, { mode: 'hut', c0: [1000, 640, 1.5], c1: [1100, 640, 1.5] }],
    [at('a6'), shCourt, { mode: 'narada', soft: true }], [at('a6', .5), shFace, { kind: 'narada', bg: 'hall', face: { smile: -.6, look: .4, lookY: .3, brow: -.7 }, c0: [960, 520, 1.0], c1: [960, 500, 1.15] }],
    [at('a7'), shFace, { kind: 'narada', bg: 'hall', id: 'a7', face: { smile: -.5, look: .5, lookY: .2, brow: -.6 }, arms: { L: [-30, 190], R: [150, 20, 0, -20] } }], [at('a7', .35), shCourt, { mode: 'narada', id: 'a7' }], [at('a7', .7), shFace, PF({ face: { smile: -.3, look: -.6, wide: 1, raise: 1, mouth: .2 }, c0: [960, 520, 1.05], c1: [960, 500, 1.2] })],
    [at('a8'), shCourt, { mode: 'beg' }],
    [at('a9'), shFace, PF({ id: 'a9', face: { smile: .1, look: -.6, brow: .6 }, arms: { L: [66, 96, -10, 30], R: [30, 190] }, c0: [960, 520, 1.0], c1: [960, 490, 1.2] })],
    [at('b1'), shLife, { mode: 'wed', soft: true }], [at('b1', .25), shLife, { mode: 'change' }], [at('b1', .62), shFace, SF({ bg: 'forest', hut: 1750, face: { smile: .7, look: .4 } })], [at('b1', .82), shLife, { mode: 'happy' }],
    [at('b2'), shLife, { mode: 'happy', c0: [700, 520, 1.6], c1: [760, 520, 1.6] }], [at('b2', .3), shFace, SF({ bg: 'forest', face: { smile: -.3, look: -.7, lookY: .5, brow: -.6 } })], [at('b2', .55), shLife, { mode: 'count' }],
    [at('b3'), shLife, { mode: 'count', c0: [1000, 480, 1.4], c1: [1100, 460, 1.5] }], [at('b3', .33), shLife, { mode: 'fast' }], [at('b3', .7), shFace, SF({ bg: 'night', face: { smile: 0, closed: true, brow: -.4 }, arms: FOLD, c0: [960, 520, 1.0], c1: [960, 500, 1.15] })],
    [at('b4'), shLife, { mode: 'axe', soft: true }],
    [at('b5'), shFace, SF({ bg: 'forest', hut: 200, id: 'b5', face: { smile: -.1, look: -.6, brow: -.5 } })],
    [at('b6'), shLife, { mode: 'chop' }], [at('b6', .28), shFace, { kind: 'saty', bg: 'forest', face: { smile: 1, look: -.6, mouth: .5 } }], [at('b6', .55), shLife, { mode: 'ache' }], [at('b6', .8), shFace, { kind: 'saty', bg: 'forest', face: { smile: -.7, closed: true, brow: -.9 }, arms: { L: [40, -70, -30, 0], R: [-30, -80, 30, 0] }, lean: -.06 }],
    [at('b7'), shTree, { mode: 'lap' }],
    [at('b8'), shTree, { mode: 'still' }],
    [at('c1'), shTree, { mode: 'shadow', soft: true }], [at('c1', .55), shFace, SF({ bg: 'forest', face: { smile: -.4, look: -.8, lookY: -.9, wide: 1, raise: 1, mouth: .2 } })],
    [at('c2'), shTree, { mode: 'stand' }], [at('c2', .35), shFace, YF({ bg: 'forest', flip: false, face: { look: .6, lookY: .4 }, c0: [960, 640, 1.0], c1: [960, 480, 1.1] })], [at('c2', .75), shTree, { mode: 'stand', lit: 0, c0: [520, 760, 2.0], c1: [540, 780, 2.2] }],
    [at('c3'), shTree, { mode: 'speak', id: 'c3' }], [at('c3', .5), shFace, YF({ bg: 'forest', flip: false, id: 'c3', mk: .5, face: { look: .6, lookY: .4 } })],
    [at('c4'), shTree, { mode: 'draw' }], [at('c4', .5), shTree, { mode: 'stand', lit: 1, c0: [520, 760, 2.0], c1: [540, 780, 2.2] }], [at('c4', .72), shTree, { mode: 'leave' }],
    [at('c5'), shTree, { mode: 'follow' }],
    [at('c6'), shRoad, { mode: 'turn', yid: 'c6', soft: true }], [at('c6', .5), shFace, YF({ id: 'c6', mk: .5, face: { look: .6, lookY: .3, brow: .3 }, arms: { L: [-30, 190], R: [150, 20, 0, -20] } })],
    [at('c7'), shFace, SF({ id: 'c7', face: { smile: .1, look: .7, lookY: -.3, brow: .5 } })], [at('c7', .3), shRoad, { mode: 'talk', sid: 'c7' }], [at('c7', .55), shRoad, { mode: 'beside', c0: [1000, 860, 2.0], c1: [1100, 860, 2.0] }], [at('c7', .8), shFace, SF({ id: 'c7', face: { smile: .5, look: .7, lookY: -.3, raise: .3 }, arms: OPEN, c0: [960, 560, 1.0], c1: [960, 540, 1.1] })],
    [at('c8'), shFace, YF({ face: { smile: .5, look: .6, lookY: .3, raise: .4 }, c0: [960, 520, 1.0], c1: [960, 490, 1.15] })],
    [at('c9'), shRoad, { mode: 'gift', yid: 'c9' }], [at('c9', .5), shFace, YF({ id: 'c9', mk: .5, face: { smile: .4, look: .6, lookY: .3 }, arms: BLESS })],
    [at('c10'), shFace, SF({ id: 'c10', face: { smile: .3, look: .7, lookY: -.3, raise: .4 }, arms: FOLD })],
    [at('c11'), shFace, { kind: 'dyu', bg: 'forest', hut: 1700, openAt: .45, face: { smile: .8, look: .3, wide: .8, raise: .8 }, soft: true }], [at('c11', .22), shRoad, { mode: 'beside' }], [at('c11', .5), shFace, YF({ face: { smile: .5, look: .6, lookY: .3 }, arms: BLESS })], [at('c11', .7), shBoon, { mode: 'crown', soft: true }],
    [at('c12'), shRoad, { mode: 'gift' }], [at('c12', .4), shBoon, { mode: 'sons', soft: true }],
    [at('c13'), shRoad, { mode: 'beside', c0: [900, 620, 1.1], c1: [1040, 620, 1.2] }], [at('c13', .55), shFace, YF({ flip: false, face: { smile: .6, look: -.6, lookY: .3, raise: .5 } })],
    [at('c14'), shFace, SF({ id: 'c14', face: { smile: .2, look: .7, lookY: -.3, brow: -.3 }, arms: FOLD })], [at('c14', .6), shRoad, { mode: 'talk', sid: 'c14' }],
    [at('c15'), shRoad, { mode: 'gift', yid: 'c15', c0: [1100, 580, 1.3], c1: [1160, 570, 1.45] }],
    [at('c16') - .5, shRoad, { mode: 'talk', c0: [700, 600, 1.4], c1: [680, 590, 1.6] }], [at('c16', .5), shFace, SF({ face: { smile: .9, look: .7, lookY: -.3, raise: .3 }, c0: [960, 520, 1.0], c1: [960, 490, 1.2] })],
    [at('c17'), shRoad, { mode: 'talk', sid: 'c17' }], [at('c17', .3), shFace, SF({ id: 'c17', face: { smile: .4, look: .7, lookY: -.3, raise: .5 }, arms: OPEN })], [at('c17', .62), shFace, YF({ face: { smile: 0, look: .6, lookY: .3, wide: .8, raise: 1 } })], [at('c17', .82), shFace, SF({ id: 'c17', face: { smile: .5, look: .7, lookY: -.3, brow: -.2 }, c0: [960, 500, 1.1], c1: [960, 480, 1.25] })],
    [at('c18'), shFace, YF({ face: { smile: .1, closed: true }, c0: [960, 520, 1.0], c1: [960, 500, 1.12] })],
    [at('c19') - .4, shRoad, { mode: 'loosen' }],
    [at('c20'), shFace, YF({ id: 'c20', mk: .5, face: { smile: .8, look: .6, lookY: .3 }, arms: BLESS })], [at('c20', .4), shRoad, { mode: 'won', id: 'c20' }], [at('c20', .75), shFace, SF({ tears: true, bg: 'glow', face: { smile: 1, look: .5, lookY: -.3, raise: .4 }, arms: FOLD })],
    [at('d1'), shTree, { mode: 'wake', soft: true }],
    [at('d2'), shTree, { mode: 'sit' }],
    [at('d3'), shHome, { mode: 'night' }], [at('d3', .32), shHome, { mode: 'father', c0: [700, 600, 1.2], c1: [760, 600, 1.2] }], [at('d3', .6), shFace, { kind: 'dyu', bg: 'night', mx: 1500, tears: true, face: { smile: 1, look: .5, wide: 1, raise: 1, mouth: .3 } }], [at('d3', .82), shHome, { mode: 'father' }],
    [at('d4'), shHome, { mode: 'morning', soft: true }], [at('d4', .55), shHome, { mode: 'crowned' }],
    [at('d5'), shTree, { mode: 'speak', lit: 1, tear: true, c0: [520, 560, 1.5], c1: [540, 540, 1.6] }], [at('d5', .3), shRoad, { mode: 'beside' }], [at('d5', .65), shFace, SF({ face: { smile: .3, look: .7, lookY: -.3, brow: .5 }, c0: [960, 520, 1.0], c1: [960, 490, 1.2] })],
    [at('m1'), shHome, { mode: 'pair', soft: true }], [at('m3'), shFace, SF({ bg: 'glow', soft: true, face: { smile: .9, look: .2, lookY: -.1 }, arms: FOLD, c0: [960, 500, 1.0], c1: [960, 480, 1.1] })],
  ];
  const scratch = cnv(8, 8).getContext('2d');
  SHOTS = list.map(([a, f, p], i) => { const P = Object.assign({ a }, p); return { a, b: i + 1 < list.length ? list[i + 1][0] : DUR, f, p: P, cam(tt, d) { const mk0 = MK, gp0 = GP, l0 = LIGHTS; MK = null; GP = []; const c = f(scratch, tt, d, P); MK = mk0; GP = gp0; LIGHTS = l0; return c; } }; });
  CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 34)));
  EV = SHOTS.map(s => ({ t: s.a, type: 'cut', f: s.f.name, mode: s.p.mode || s.p.kind || '' }));
  window.DUR = DUR; window.EV = EV; window.S = S; window.T = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.a])); window.TE = Object.fromEntries(Object.entries(LN).map(([k, v]) => [k, v.b])); window.SHOTS = SHOTS; window.render = render; render(0); window.READY = true;
})();
