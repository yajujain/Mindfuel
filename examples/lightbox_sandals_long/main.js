// "The Sandals on the Throne" (Ramayana, Ayodhya Kanda: Bharata and Rama's sandals) as a paper-cut lightbox film. 1920x1080, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json), not by number.
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person, sandals, throne, parasol } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 886, GOLD = 'rgba(255,214,120,1)', RED = '#c8382c';
// ---------- the palace of Ayodhya: city, colonnade, throne, floor, pillars and lamps ----------
const PTX = 1520, LAMPS = [300, 960, 1650];
const PALACE = makeStack([
  x => { const R = mulberry(4); for (let px = -280; px < 2200; px += 92) { const w = 70 + R() * 50, top = 430 + R() * 150; x.fillRect(X(px), top, w, H); const q = R(); if (q < .45) { x.beginPath(); x.arc(X(px) + w / 2, top, w / 2, Math.PI, 0); x.fill(); x.fillRect(X(px) + w / 2 - 3, top - w / 2 - 34, 6, 40); } else if (q < .7) { x.beginPath(); x.moveTo(X(px), top); x.lineTo(X(px) + w / 2, top - 70); x.lineTo(X(px) + w, top); x.closePath(); x.fill(); } } x.fillRect(0, 600, LW, H); },
  x => { x.fillRect(0, 0, LW, H); x.globalCompositeOperation = 'destination-out'; for (let cx = -180; cx < 2300; cx += 380) { x.beginPath(); x.moveTo(X(cx) - 130, 770); x.lineTo(X(cx) - 130, 350); x.arc(X(cx), 350, 130, Math.PI, 0); x.lineTo(X(cx) + 130, 770); x.closePath(); x.fill(); } x.globalCompositeOperation = 'source-over'; },
  x => { x.fillRect(0, 812, LW, H); throne(x, X(PTX), 815, 1.06); },
  x => { x.fillRect(0, 880, LW, H); },
  x => { for (const [px, w] of [[-270, 200], [1990, 200]]) { x.fillRect(X(px), 0, w, H); x.fillRect(X(px) - 24, 0, w + 48, 70); x.fillRect(X(px) - 24, H - 90, w + 48, 90); }
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 66); for (let px = -260; px < 2200; px += 240) x.quadraticCurveTo(X(px) + 120, 150, X(px) + 240, 66); x.lineTo(LW, 0); x.closePath(); x.fill();
    for (const lx of LAMPS) { x.fillRect(X(lx) - 3, 0, 6, 232); x.beginPath(); x.moveTo(X(lx) - 34, 232); x.lineTo(X(lx) + 34, 232); x.lineTo(X(lx) + 22, 262); x.lineTo(X(lx) - 22, 262); x.closePath(); x.fill(); x.fillRect(X(lx) - 44, 226, 88, 8); } },
]);
// ---------- the forest of Chitrakuta: far trunks, trunks, bushes and a hermit's hut, the ground, near leaves ----------
const HUTX = 1590, gyF = x => 884 + Math.sin(x * .004) * 12;
const FOREST = makeStack([
  x => { const R = mulberry(21); for (let k = 0; k < 26; k++) { const px = -260 + k * 96 + R() * 40, w = 16 + R() * 14; x.fillRect(X(px), 0, w, H); } for (let px = -280; px < 2200; px += 60) { x.beginPath(); x.arc(X(px), 120 + R() * 60, 70 + R() * 50, 0, TAU); x.fill(); } x.fillRect(0, 0, LW, 110); x.fillRect(0, 820, LW, 300); },
  x => { const R = mulberry(23); for (let k = 0; k < 12; k++) { const px = -220 + k * 215 + R() * 70, w = 40 + R() * 30; x.beginPath(); x.moveTo(X(px), H); x.bezierCurveTo(X(px + 10), 600, X(px - 14), 300, X(px + 6), 0); x.lineTo(X(px + w), 0); x.bezierCurveTo(X(px + w - 12), 300, X(px + w + 14), 600, X(px + w + 8), H); x.closePath(); x.fill(); } for (let px = -280; px < 2200; px += 70) { x.beginPath(); x.arc(X(px), 60 + R() * 50, 80 + R() * 50, 0, TAU); x.fill(); } },
  x => { const R = mulberry(25); for (let px = -280; px < 2200; px += 54) { x.beginPath(); x.arc(X(px), 806 + R() * 30, 42 + R() * 36, 0, TAU); x.fill(); } x.fillRect(0, 824, LW, 300);
    x.fillRect(X(HUTX) - 150, 610, 300, 230); x.beginPath(); x.moveTo(X(HUTX) - 230, 628); x.quadraticCurveTo(X(HUTX) - 90, 560, X(HUTX), 420); x.quadraticCurveTo(X(HUTX) + 90, 560, X(HUTX) + 230, 628); x.closePath(); x.fill(); },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), gyF(px) - 4); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { const R = mulberry(27); for (const [px, w] of [[-260, 220], [1980, 240]]) { x.beginPath(); x.moveTo(X(px), H); x.lineTo(X(px), 0); x.lineTo(X(px + w), 0); x.bezierCurveTo(X(px + w - 40), 400, X(px + w + 30), 800, X(px + w - 20), H); x.closePath(); x.fill(); } for (let k = 0; k < 90; k++) { const px = -200 + R() * 2360, py = R() * 130 + Math.abs(px - 960) * .05; x.save(); x.translate(X(px), py - 50); x.rotate(R() * TAU); x.beginPath(); x.ellipse(0, 0, 44 + R() * 30, 15 + R() * 8, 0, 0, TAU); x.fill(); x.restore(); } x.lineWidth = 8; x.lineCap = 'round'; for (let k = 0; k < 70; k++) { const px = -260 + R() * 2440, mid = px > 100 && px < 1820, h = mid ? 24 + R() * 30 : 50 + R() * 90; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 30), H - h * .6, X(px + (R() - .5) * 70), H - h); x.stroke(); } },
]);
// ---------- the village of Nandigrama: hills, palms and roofs, the throne in the open and a thatched hut, the ground, near grass and a branch ----------
const VTX = 760, VHX = 1560, SEAT = 815 - 150 * 1.06;
const VILLAGE = makeStack([
  x => { x.beginPath(); x.moveTo(X(-260), H); [[-260, 540], [40, 430], [250, 520], [520, 370], [820, 540], [1080, 450], [1380, 560], [1700, 410], [1980, 530], [2180, 470]].forEach(([a, b]) => x.lineTo(X(a), b)); x.lineTo(X(2180), H); x.closePath(); x.fill(); },
  x => { const R = mulberry(8); x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), 668 + 16 * Math.sin(px * .006 + 1)); x.lineTo(LW, H); x.closePath(); x.fill();
    for (const px of [-120, 210, 480, 1160, 1380, 1880, 2080]) { const h = 210 + R() * 90, lean = (R() - .5) * 70; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(px), 680); x.quadraticCurveTo(X(px) + lean * .3, 680 - h * .5, X(px) + lean, 680 - h); x.stroke(); for (let k = 0; k < 7; k++) { const a = -Math.PI * (.05 + k * .15); x.beginPath(); x.moveTo(X(px) + lean, 680 - h); x.quadraticCurveTo(X(px) + lean + Math.cos(a) * 70, 680 - h + Math.sin(a) * 80 - 24, X(px) + lean + Math.cos(a) * 128, 680 - h + Math.sin(a) * 60 + 36); x.lineWidth = 12; x.stroke(); } }
    for (const px of [820, 1010]) { x.fillRect(X(px) - 60, 610, 120, 70); x.beginPath(); x.moveTo(X(px) - 90, 618); x.lineTo(X(px), 548); x.lineTo(X(px) + 90, 618); x.closePath(); x.fill(); } },
  x => { x.fillRect(0, 812, LW, H); throne(x, X(VTX), 815, 1.06);
    x.fillRect(X(VHX) - 190, 560, 380, 270); x.beginPath(); x.moveTo(X(VHX) - 280, 590); x.quadraticCurveTo(X(VHX) - 110, 520, X(VHX), 350); x.quadraticCurveTo(X(VHX) + 110, 520, X(VHX) + 280, 590); x.closePath(); x.fill(); },
  x => { x.fillRect(0, 880, LW, H); const R = mulberry(5); x.lineWidth = 4; x.lineCap = 'round'; for (let k = 0; k < 80; k++) { const px = -240 + R() * 2400; if (px > 250 && px < 1500 && R() < .8) continue; x.beginPath(); x.moveTo(X(px), 884); x.quadraticCurveTo(X(px + (R() - .5) * 16), 862, X(px + (R() - .5) * 30), 856 - R() * 26); x.stroke(); } },
  x => { const R = mulberry(9); x.beginPath(); x.moveTo(X(-260), H); x.lineTo(X(-260), 0); x.lineTo(X(-70), 0); x.bezierCurveTo(X(-90), 300, X(-40), 700, X(-100), H); x.closePath(); x.fill();
    x.lineWidth = 24; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(-90), 130); x.bezierCurveTo(X(120), 50, X(340), 100, X(520), 40); x.stroke();
    for (let k = 0; k < 36; k++) { const px = -140 + R() * 700, py = 10 + R() * 150 - Math.abs(px - 240) * .06; x.save(); x.translate(X(px), py); x.rotate(R() * TAU); x.beginPath(); x.ellipse(0, 0, 34 + R() * 20, 12 + R() * 6, 0, 0, TAU); x.fill(); x.restore(); }
    x.lineWidth = 9; for (let k = 0; k < 90; k++) { const px = -260 + R() * 2440, mid = px > 100 && px < 1820, h = mid ? 22 + R() * 30 : 60 + R() * 110; if (mid && R() < .4) continue; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 40), H - h * .6, X(px + (R() - .5) * 90), H - h); x.stroke(); }
    x.beginPath(); x.moveTo(X(2180), H); x.lineTo(X(2180), 0); x.lineTo(X(2040), 0); x.bezierCurveTo(X(2070), 400, X(2020), 800, X(2090), H); x.closePath(); x.fill(); },
]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  lamp: { sky: ['#f3b869', '#fbe9bd'], layers: ['#e2a76c', '#93502c', '#733822', '#40190c', '#1c0b05'], fig: { 3: '#2c1108', 2: '#5a2a18' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,240,200,.95)', glow: .95, blur: BL },
  dusk: { sky: ['#1b1740', '#5a4a8c'], layers: ['#8c88c8', '#39336c', '#2b2558', '#171236', '#090618'], fig: { 3: '#0e0a26', 2: '#231d4a' }, light: 'rgba(255,206,150,1)', rim: 'rgba(240,214,190,.9)', glow: .7, blur: BL },
  forest: { sky: ['#eebf82', '#f7e0b0'], layers: ['#cf9666', '#a2603c', '#7c4129', '#371809', '#180a05'], fig: { 3: '#2a1107', 2: '#5c2f1c', 1: '#8a4c2e' }, light: 'rgba(255,240,200,1)', rim: 'rgba(255,240,205,.95)', glow: .9, blur: [3, 1.6, 1, 0, 2.6] },
  day: { sky: ['#f0b877', '#f9e6bb'], layers: ['#dba56f', '#bd7d50', '#8a4b2c', '#55291a', '#1c0d07'], fig: { 3: '#3a1a10', 2: '#5e2f1b' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: BL },
  night: { sky: ['#0a1232', '#2a428a'], layers: ['#7f9cd8', '#5674b4', '#35508c', '#161f47', '#060a1c'], fig: { 3: '#0d1433', 2: '#1c2b5e' }, light: 'rgba(255,224,170,1)', rim: 'rgba(255,230,180,.95)', glow: .95, blur: BL },
};
for (const k of ['lamp', 'dusk']) ladderOf(PALACE, k, LAD[k]); ladderOf(FOREST, 'forest', LAD.forest); for (const k of ['day', 'night']) ladderOf(VILLAGE, k, LAD[k]);
// ---------- helpers ----------
const mv = (t, keys) => { if (t <= keys[0][0]) return { x: keys[0][1], walk: null, d: 0 }; for (let i = 0; i + 1 < keys.length; i++) if (t < keys[i + 1][0]) { const [a, x0] = keys[i], [b, x1] = keys[i + 1], x = lerp(x0, x1, (t - a) / (b - a)); return { x, walk: x0 !== x1 ? x / 44 : null, d: Math.sign(x1 - x0) }; } return { x: keys[keys.length - 1][1], walk: null, d: 0 }; };
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b)), pulse = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI);
const talk = (t, id, amp = .6) => env(t, tm(id) - .1, te(id) + .2) * (amp * .7 + amp * .3 * Math.sin(t * 7));
const arc = (p, q, k, lift = 120) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k) - Math.sin(k * Math.PI) * lift];
const headTop = (px, s, dir = 1, gy = GY) => [px + dir * 4 * s, gy - 322 * s];
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
const goldSandals = (e, x, y, s = 1, a = 1) => { if (a <= 0) return; glowAt(e, x, y - 24 * s, 190 * s, 'rgba(255,190,90,A)', .34 * a); };
const sanDraw = (c, x, y, s = 1, a = 1, rot = 0) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#ffd457'; sandals(c, x, y, s, rot); c.restore(); };
const halo = (e, x, y, a = 1, r = 230) => glowAt(e, x, y, r, 'rgba(255,226,160,A)', .34 * a);
// character presets
const BH = { s: 1.12 }, BJ = { s: 1.12, jata: true, bark: true }, RA = { s: 1.17, bow: true, jata: true }, RP = { s: 1.17, bow: true }, KING = { s: 1.12, crown: true, robe: true, beard: true }, QUEEN = { s: 1.05, robe: true, veil: true, tiara: true }, MIN = { s: 1.0, robe: true, beard: true, hat: true };
const P = (c, pre, x, o = {}, gy = GY) => person(c, x, gy, pre.s, { ...pre, ...o });
// ---------- the three stages ----------
// o: figs(c3), back(c2), em3(e), em2(e), lamps 0..1, tglow 0..1 (light on the throne)
function palace(c, t, key, camX, o = {}) {
  const L = LAD[key], lamps = o.lamps ?? 1, dusk = key === 'dusk';
  drawStack(c, PALACE, { key, L, camX, light: dusk ? [1000, 520, 760] : [960, 470, 1150],
    emitBack: e => { e.fillStyle = dusk ? '#e8e0ff' : '#fff6dc'; e.beginPath(); e.arc((dusk ? 580 : 960) - camX * .06, dusk ? 330 : 440, dusk ? 46 : 64, 0, TAU); e.fill(); },
    dyn: { 2: o.back, 3: o.figs },
    emitAt: { 2: e => { if (o.tglow) glowAt(e, PTX, 560, 420, 'rgba(255,214,130,A)', .4 * o.tglow); if (o.em2) o.em2(e); }, 3: o.em3,
      4: e => { for (const lx of LAMPS) { const a = lamps * (.88 + .12 * Math.sin(t * 9 + lx) * Math.sin(t * 3.3 + lx)); if (a <= 0) continue; glowAt(e, lx, 244, 190, 'rgba(255,190,100,A)', .5 * a); e.fillStyle = `rgba(255,236,190,${a})`; e.beginPath(); e.ellipse(lx, 214, 9, 17, 0, 0, TAU); e.fill(); } } } });
}
function forest(c, t, camX, o = {}) {
  const sx = o.sunx ?? 1000; drawStack(c, FOREST, { key: 'forest', L: LAD.forest, camX, light: [sx, 430, 950], emitBack: e => { e.fillStyle = '#fff3d0'; e.beginPath(); e.arc(sx - camX * .06, 430, 80, 0, TAU); e.fill(); },
    dyn: { 2: o.back, 3: o.figs }, emitAt: { 0: o.em0, 2: e => { e.fillStyle = `rgba(255,196,110,${.5 + .08 * Math.sin(t * 6)})`; e.fillRect(HUTX - 34, 700, 68, 118); if (o.em2) o.em2(e); }, 3: o.em3 } });
}
// o also: sun 0..1 (the light's journey across the sky), can (parasol 0..1), seat (sandals on the throne 0..1)
function village(c, t, key, camX, o = {}) {
  const L = LAD[key], night = key === 'night', sun = o.sun ?? .55, sx = lerp(260, 1660, sun), sy = (night ? 250 : 380) - Math.sin(sun * Math.PI) * 90;
  drawStack(c, VILLAGE, { key, L, camX, light: [sx, sy + 60, night ? 900 : 1150],
    emitBack: e => { e.fillStyle = night ? '#fff3d6' : '#fff6dc'; e.beginPath(); e.arc(sx - camX * .06, sy, night ? 58 : 64, 0, TAU); e.fill(); if (night) { const R = mulberry(31); for (let k = 0; k < 80; k++) { const a = .35 + R() * .5 * (.7 + .3 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,244,220,${a * .8})`; e.beginPath(); e.arc(R() * W, R() * 440, 1.3 + R() * 2, 0, TAU); e.fill(); } } },
    dyn: { 2: c2 => { if (o.can) parasol(c2, VTX, 252, 150, o.can); if (o.seat) sanDraw(c2, VTX, SEAT, 1.1, o.seat); if (o.back) o.back(c2); }, 3: o.figs },
    emitAt: { 2: e => { if (o.seat) { glowAt(e, VTX, 540, 380, 'rgba(255,214,130,A)', .3 * o.seat); goldSandals(e, VTX, SEAT, 1.1, o.seat); } e.fillStyle = `rgba(255,196,110,${(night ? .9 : .4) * (.92 + .08 * Math.sin(t * 7))})`; e.fillRect(VHX - 40, 690, 80, 124); if (o.em2) o.em2(e); }, 3: o.em3 } });
}
// ---------- the shots ----------
const SHOTS = [], EV = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
const BX = 640;        // where Bharata stands in the palace
// --- the hook ---
shot(0, [[1.12, 1150, 600], [1.38, 1330, 560]], (c, t, camX) => { const b = mv(t, [[-1, 420], [te('h1') - .5, 1000]]); palace(c, t, 'lamp', camX, { tglow: .8 + .2 * Math.sin(t * 3), figs: c3 => P(c3, BH, b.x, { walk: b.walk, raise: seg(t, te('h1') - .6, te('h1')) * .5 }) }); });
shot(tm('h2') - .12, [[1.75, VTX, 600], [2.15, VTX, 640]], (c, t, camX) => { const k = eo(seg(t, tm('h2') + .5, tm('h2') + 1.3)); const y = lerp(SEAT - 330, SEAT, k), a = seg(t, tm('h2') + .4, tm('h2') + .7); village(c, t, 'day', camX, { sun: .5, back: c2 => sanDraw(c2, VTX, y, 1.1, a, (1 - k) * -.5), em2: e => goldSandals(e, VTX, y, 1.1, a) }); });
ev(tm('h2') + 1.25, 'sandal');
shot(tm('h3') - .1, [[1.7, 1010, 800], [1.18, 900, 640]], (c, t, camX) => village(c, t, 'night', camX, { sun: .62, seat: 1, can: 1, figs: c3 => P(c3, BJ, 880, { fall: 1 }, GY - 26) }));
// --- Ayodhya: the promise ---
const tA = S[1];
shot(tA, [[1.02, 960, 540], [1.2, 1100, 600]], (c, t, camX) => { const r = mv(t, [[tA, 250], [tm('a2') - .2, 860]]); palace(c, t, 'lamp', camX, { figs: c3 => { P(c3, KING, 1220, { dir: -1, stoop: .1, raise: talk(t, 'a2', .7) }); P(c3, RP, r.x, { walk: r.walk, kneel: env(t, tm('a2') + 2.2, te('a2') + .4, .6, .4) * .6 }); }, em3: e => halo(e, r.x, 600, .7) }); });
shot(tm('a3') - .1, [[1.55, 560, 600], [1.75, 640, 590]], (c, t, camX) => { const q = mv(t, [[tm('a3') - .1, 180], [tm('a3') + 1.6, 520]]), two = seg(t, te('a3') - 1.3, te('a3') - .9); palace(c, t, 'lamp', camX, { figs: c3 => { P(c3, KING, 1220, { dir: -1, stoop: .1 + two * .12 }); P(c3, RP, 860); P(c3, QUEEN, q.x, { walk: q.walk, raise: seg(t, tm('a3') + 1.2, tm('a3') + 1.8) * .75, raise2: two * .55 }); } }); });
shot(tm('a4') - .1, [[1.5, PTX, 560], [1.85, PTX, 520]], (c, t, camX) => palace(c, t, 'lamp', camX, { tglow: 1, figs: c3 => P(c3, KING, 1220, { dir: -1, stoop: .22 }) }));
shot(tm('a5') - .1, [[1.7, 860, 590], [1.9, 860, 570]], (c, t, camX) => palace(c, t, 'lamp', camX, { figs: c3 => { P(c3, KING, 1220, { dir: -1, stoop: .22 }); P(c3, RP, 860); P(c3, QUEEN, 520, { raise: .6 }); }, em3: e => halo(e, 860, 600, .8) }));
shot(tm('a5') + 1.15, [[1.15, 700, 560], [1.3, 1200, 560]], (c, t, camX) => forest(c, t, camX + (t - tm('a5')) * 60, {}));
{ const a = tm('a6'), r = t => mv(t, [[a + 1.5, 860], [a + 2.0, 860], [te('a6') + .7, -260]]);
  shot(a - .1, t => [1.32, clamp(r(t).x + 120, 500, 1100), 620], (c, t, camX) => { const m = r(t); palace(c, t, 'lamp', camX, { lamps: 1 - seg(t, a + 2, te('a6') + .6) * .4, figs: c3 => { P(c3, KING, 1220, { dir: -1, stoop: .24, raise: pulse(t, a + 2.2, te('a6') + .4) * .6 }); P(c3, RP, m.x, { dir: m.d < 0 ? -1 : 1, walk: m.walk, kneel: pulse(t, a, a + 1.6) * .55 }); }, em3: e => halo(e, m.x, 600, .7) }); }); }
shot(tm('a7') - .1, [[1.45, 1250, 640], [1.75, 1240, 680]], (c, t, camX) => { const k = eio(seg(t, tm('a7') + 1.6, te('a7') - .2)); palace(c, t, 'dusk', camX, { lamps: 1 - seg(t, tm('a7') + 1.2, te('a7') + .3), figs: c3 => P(c3, KING, 1220, { dir: -1, stoop: .24 + k * .3, kneel: k, head: k * .4 }) }); }, 1.0);
ev(tm('a7') + 2.0, 'low');
// --- Bharata comes home ---
const tB = S[2];
shot(tB, t => [1.6, 520 + (t - tB) * 95 + 100, 600], (c, t, camX) => { const x = 520 + (t - tB) * 95; forest(c, t, camX, { figs: c3 => P(c3, BH, x, { walk: x / 44 }, gyF(x)) }); });
ev(tB + .2, 'steps', { d: tm('b3') - tB - .5 });
shot(tm('b3') - .1, [[1.08, 900, 560], [1.3, 900, 600]], (c, t, camX) => { const b = mv(t, [[tm('b3') - .1, -120], [te('b3') + .3, BX]]); palace(c, t, 'dusk', camX, { lamps: 0, figs: c3 => P(c3, BH, b.x, { walk: b.walk }) }); });
shot(tm('b4') - .05, [[1.6, PTX, 560], [1.9, PTX, 520]], (c, t, camX) => palace(c, t, 'dusk', camX, { lamps: 0, tglow: .25 }));
shot(tm('b4') + 1.75, [[1.75, BX, 610], [1.95, BX, 600]], (c, t, camX) => palace(c, t, 'dusk', camX, { lamps: 0, figs: c3 => P(c3, BH, BX, { head: .35, stoop: .12 }) }));
{ const a = tm('b5') - .1, q = t => mv(t, [[a, 2080], [tm('k1') - .2, 1130]]);
  shot(a, [[1.2, 1000, 600], [1.35, 1000, 620]], (c, t, camX) => { const m = q(t); palace(c, t, 'lamp', camX, { lamps: seg(t, a, a + .8), figs: c3 => { P(c3, BH, BX, { head: .2 * (1 - seg(t, a, a + 1)) }); P(c3, QUEEN, m.x, { dir: -1, walk: m.walk }); } }); }, .7);
  shot(tm('k1') - .08, [[1.65, 1160, 600], [1.85, 1200, 590]], (c, t, camX) => palace(c, t, 'lamp', camX, { tglow: .9, figs: c3 => { P(c3, BH, BX); P(c3, QUEEN, 1130, { dir: -1, raise2: talk(t, 'k1', .5), raise: talk(t, 'k1', .9) }); } })); }
const refuse = (t) => { const b = mv(t, [[tm('b6'), BX], [tm('b6') + .9, BX - 120]]); return { x: b.x, o: { walk: b.walk != null ? -b.walk : null, raise: Math.max(seg(t, tm('b6') + .3, tm('b6') + .9) * .8 * (1 - seg(t, tm('q2') - .2, tm('q2') + .2)), env(t, tm('q2'), te('q2') + .3) * .62), raise2: 0, head: -.08 } }; };
shot(tm('b6') - .08, [[1.3, 860, 620], [1.42, 820, 620]], (c, t, camX) => { const b = refuse(t); palace(c, t, 'lamp', camX, { figs: c3 => { P(c3, BH, b.x, b.o); P(c3, QUEEN, 1130, { dir: -1, raise: .3 * (1 - seg(t, tm('b6'), tm('b6') + .8)) }); } }); });
shot(tm('q1') - .08, [[1.95, BX - 100, 590], [2.1, BX - 100, 585]], (c, t, camX) => { const b = refuse(t); palace(c, t, 'lamp', camX, { figs: c3 => P(c3, BH, b.x, b.o) }); });
shot(tm('q2') - .08, [[1.12, 1000, 580], [1.3, 1150, 570]], (c, t, camX) => { const b = refuse(t); palace(c, t, 'lamp', camX, { tglow: 1, figs: c3 => { P(c3, BH, b.x, b.o); P(c3, QUEEN, 1130, { dir: -1, stoop: .1 }); } }); });
shot(tm('q3') - .08, [[1.85, BX - 100, 595], [2.05, BX - 100, 590]], (c, t, camX) => { const b = refuse(t), turn = t > te('q3') + .25; palace(c, t, 'lamp', camX, { figs: c3 => P(c3, BH, b.x, { ...b.o, raise: 0, raise2: turn ? 0 : pulse(t, tm('q3'), te('q3') + .2) * .5, dir: turn ? -1 : 1 }) }); });
// --- to the forest ---
const tC = S[3];
shot(tC, [[1.28, 900, 620], [1.4, 820, 620]], (c, t, camX) => { const b = mv(t, [[te('c1') - 1.1, BX], [tm('c2'), BX - 420]]), cr = arc([915, 640], [915, 610], .5 + .5 * Math.sin(t * 2), 0); palace(c, t, 'lamp', camX, { figs: c3 => { P(c3, BH, b.x, { dir: b.d < 0 ? -1 : 1, walk: b.walk, raise: .4 * (1 - seg(t, te('c1') - 1.4, te('c1') - 1)) }); P(c3, MIN, 1050, { dir: -1, kneel: .55, raise: .85 }); P(c3, MIN, 1230, { dir: -1, stoop: .3, raise: .5 }); },
  em3: e => { e.fillStyle = GOLD; glowAt(e, cr[0], cr[1], 120, 'rgba(255,200,110,A)', .5); e.beginPath(); e.moveTo(cr[0] - 34, cr[1] + 16); e.lineTo(cr[0] - 38, cr[1] - 24); e.lineTo(cr[0] - 18, cr[1] - 6); e.lineTo(cr[0], cr[1] - 38); e.lineTo(cr[0] + 18, cr[1] - 6); e.lineTo(cr[0] + 38, cr[1] - 24); e.lineTo(cr[0] + 34, cr[1] + 16); e.closePath(); e.fill(); } }); });
{ const a = tm('c2') - .1, bx = t => 620 + (t - a) * 105, army = (c2, t) => { for (let k = 0; k < 9; k++) { const x = bx(t) - 260 - k * 150; person(c2, x, 836, .56, { dir: 1, walk: x / 26 + k, bow: true }); } };
  shot(a, t => [1.16, bx(t) - 120, 620], (c, t, camX) => forest(c, t, camX, { back: c2 => army(c2, t), figs: c3 => { for (let k = 0; k < 3; k++) { const x = bx(t) - 300 - k * 230; P(c3, { s: .96, bow: true }, x, { walk: x / 44 + k * 2 }, gyF(x)); } P(c3, BH, bx(t), { walk: bx(t) / 44 }, gyF(bx(t))); } }));
  shot(tm('c3') - .08, t => [1.85, bx(t) + 40, 600], (c, t, camX) => forest(c, t, camX, { back: c2 => army(c2, t), figs: c3 => { for (let k = 0; k < 3; k++) { const x = bx(t) - 300 - k * 230; P(c3, { s: .96, bow: true }, x, { walk: x / 44 + k * 2 }, gyF(x)); } P(c3, BH, bx(t), { walk: bx(t) / 44 }, gyF(bx(t))); } }));
  ev(a, 'march', { d: te('c3') - a }); }
// Chitrakuta: Rama by the hut at RX, Bharata comes to KX
const RX = 1290, KX = 1030, SX = 1172;      // SX: where the sandals are set down
const bhC = t => { const m = mv(t, [[tm('c4') - .1, 60], [te('c4'), 820], [tm('c5'), 820], [tm('c5') + .9, KX]]); const kn = eio(seg(t, tm('c5') + .8, tm('c5') + 1.6)) * (1 - eio(seg(t, tm('c6') + .5, te('c6') + .2))); return { x: m.x, o: { walk: m.walk, kneel: kn, stoop: kn * .12, raise: Math.max(talk(t, 'q4', .95), talk(t, 'c7', .7) * (.6 + .4 * Math.sin(t * 3))), raise2: talk(t, 'q4', .5) } }; };
const raC = t => ({ dir: -1, stoop: env(t, tm('c6') - .1, te('c6') + .3, .5, .5) * .22, raise: Math.max(env(t, tm('c6'), te('c6') + .3, .5, .5) * .5, talk(t, 'r1', .45), talk(t, 'r2', .5)), head: env(t, tm('c7') + 1.4, te('c7') + .8, .6, .3) * -.14 });
const chit = (c, t, camX, o = {}) => { const b = bhC(t); forest(c, t, camX, { sunx: 600, figs: c3 => { P(c3, RA, RX, raC(t), gyF(RX)); P(c3, BH, b.x, b.o, gyF(b.x)); if (o.figs) o.figs(c3); }, em3: e => { halo(e, RX, 590, .85); if (o.em3) o.em3(e); }, em0: o.em0 }); };
shot(tm('c4') - .1, [[1.1, 900, 580], [1.3, 1100, 620]], chit); ev(tm('c4'), 'steps', { d: 2.8, fast: 1 });
shot(tm('c5') - .08, [[1.4, 1150, 660], [1.7, 1150, 720]], chit); ev(tm('c5') + 1.5, 'kneel');
shot(tm('q4') - .08, [[1.9, 1100, 730], [2.05, 1110, 720]], chit);
shot(tm('c6') - .08, [[1.45, 1180, 640], [1.55, 1190, 630]], chit);
shot(tm('r1') - .08, [[1.85, RX, 590], [2.0, RX, 585]], chit); ev(tm('r1'), 'still');
shot(tm('c7') - .08, [[1.3, 1150, 640], [1.18, 1100, 620]], chit);
// --- the turn: the sandals ---
const tD = S[4];
// where the sandals are, moment by moment, in the Chitrakuta scenes -> [x, y, alpha]
const sanD = t => { const g = gyF(SX) - 2, hd = headTop(KX, BH.s, 1, gyF(KX)); if (t < tm('d2') + .5) return null; if (t < tm('d2') + 1.6) { const p = arc([KX + 70, g - 190], [SX, g], eo(seg(t, tm('d2') + .5, tm('d2') + 1.6)), 30); return [p[0], p[1], seg(t, tm('d2') + .5, tm('d2') + .8)]; }
  const a = tm('d4') + .9, b = tm('d4') + 2.5; if (t < a) return [SX, g, 1]; const p = arc([SX, g], [hd[0], hd[1] + 4], eio(seg(t, a, b)), 90); return [p[0], p[1], 1]; };
const bhD = t => { const reach = Math.max(env(t, tm('d2') + .3, tm('d2') + 2.2, .4, .5), env(t, tm('d4') + .5, tm('d4') + 1.7, .4, .5)), up = seg(t, tm('d4') + 1.5, tm('d4') + 2.5); return { stoop: reach * .5, kneel: reach * .45, raise: Math.max(reach * .5, up * 1.0 * (1 - seg(t, te('d4') + .3, te('d4') + .9)), talk(t, 'q5', .4), talk(t, 'q6', .5), talk(t, 'q7', .35)), raise2: up * .9 * (1 - seg(t, te('d4') + .3, te('d4') + .9)), head: seg(t, tD, tD + 1) * (1 - seg(t, tm('d1') + 2, tm('d1') + 2.8)) * .3 }; };
const raD = t => { const st = eio(seg(t, tm('d3') + .2, tm('d3') + 1.1)) * (1 - eio(seg(t, tm('d4') + .1, tm('d4') + .8))); return { x: lerp(RX, SX + 30, st), o: { dir: -1, raise: Math.max(talk(t, 'r2', .5), env(t, tm('r2') - .2, te('r2') + 1.2, .5, .4) * .5) } }; };
const fire = t => env(t, te('q7') - 1.5, te('q7') + 1.0, .5, .8);
const turn = (c, t, camX) => { const r = raD(t), s = sanD(t), f = fire(t); forest(c, t, camX, { sunx: 600, figs: c3 => { P(c3, RA, r.x, r.o, gyF(r.x)); P(c3, BH, KX, bhD(t), gyF(KX)); if (s) sanDraw(c3, s[0], s[1], .8, s[2]); },
  em0: e => { if (f > 0) { const fl = .7 + .3 * Math.sin(t * 15) * Math.sin(t * 6.1); glowAt(e, 380, 700, 620, 'rgba(255,110,40,A)', .75 * f * fl); glowAt(e, 380, 760, 300, 'rgba(255,190,90,A)', .7 * f * fl); } },
  em3: e => { halo(e, r.x, 590, .85); if (s) goldSandals(e, s[0], s[1], .8, s[2]); } }); };
shot(tD, [[1.75, KX, 600], [2.0, KX, 590]], turn);
shot(tm('d2') - .08, [[2.0, 1150, 800], [2.35, SX, 850]], turn); ev(tm('d2') + 1.5, 'sandal');
shot(tm('q5') - .08, [[1.42, 1180, 660], [1.5, 1190, 660]], turn);
shot(tm('d3') - .08, [[2.2, SX + 10, 840], [2.4, SX + 10, 850]], turn); ev(tm('d3') + 1.0, 'step');
shot(tm('d4') - .08, [[1.5, 1140, 660], [1.62, 1120, 620]], turn); ev(tm('d4') + 1.0, 'rise');
shot(te('d4') - 1.0, [[2.0, KX, 520], [2.2, KX, 500]], turn); ev(te('d4') - .9, 'sandal');
shot(tm('q6') - .08, [[1.35, 1170, 620], [1.45, 1160, 610]], turn);
shot(tm('q6') + 2.5, [[2.0, KX, 520], [2.15, KX, 510]], turn);
shot(tm('q7') - .08, [[1.75, KX + 20, 580], [1.9, KX + 20, 570]], turn);
shot(te('q7') - 1.6, [[1.12, 900, 600], [1.2, 860, 600]], turn); ev(te('q7') - 1.5, 'fire');
shot(tm('d5') - .08, [[1.8, RX, 590], [2.0, RX, 580]], turn); ev(tm('r2'), 'still');
// --- Nandigrama ---
const tE = S[5], NB = VTX + 215;                 // where Bharata keeps his place beside the throne
shot(tE, [[1.5, PTX, 560], [1.15, 1000, 600]], (c, t, camX) => palace(c, t, 'dusk', camX, { lamps: 0, tglow: .2 }));
{ const a = tm('e2') - .1, set0 = te('e2') - 1.3, set1 = te('e2') - .4, b = t => mv(t, [[a, 60], [set0 - .3, VTX - 150], [set1 + .4, VTX - 150], [te('e3') - .6, VTX - 150]]);
  const vE = (c, t, camX) => { const m = b(t), k = eio(seg(t, set0, set1)), hd = headTop(m.x, BJ.s), p = arc([hd[0], hd[1] + 4], [VTX, SEAT], k, 70), can = eo(seg(t, tm('e3') + .3, tm('e3') + 1.8));
    village(c, t, 'day', camX, { sun: .4, can, figs: c3 => { P(c3, BJ, m.x, { walk: m.walk, raise: Math.max(pulse(t, set0 - .2, set1 + .4) * .9, can * .7), raise2: pulse(t, set0 - .2, set1 + .4) * .7 }); if (k < 1) sanDraw(c3, p[0], p[1], .8); }, em3: e => { if (k < 1) goldSandals(e, p[0], p[1], .8); }, seat: k >= 1 ? 1 : 0 }); };
  shot(a, t => [1.22, clamp(b(t).x + 200, 560, 900), 620], vE); shot(set0 - .1, [[1.7, VTX - 40, 600], [1.9, VTX, 610]], vE); ev(set1, 'sandal');
  shot(tm('e3') - .05, [[1.3, VTX, 640], [1.42, VTX, 380]], vE); ev(tm('e3') + .3, 'rise'); }
const nandi = (c, t, key, camX, o = {}) => village(c, t, key, camX, { seat: 1, can: 1, ...o });
shot(tm('e4') - .08, [[1.8, NB, 600], [2.0, NB, 590]], (c, t, camX) => nandi(c, t, 'day', camX, { sun: .5, figs: c3 => P(c3, BJ, NB, { dir: -1, raise: pulse(t, tm('e4') + 1.4, te('e4') + .2) * .4 }) }));
shot(tm('e5') - .1, [[1.7, NB + 170, 790], [1.5, NB + 60, 740]], (c, t, camX) => nandi(c, t, 'night', camX, { sun: .6, figs: c3 => P(c3, BJ, NB + 330, { dir: -1, fall: 1 }, GY - 26) }), .7);
const report = t => ({ dir: -1, kneel: .8, raise: .45 + .25 * Math.sin(t * 2.2) });
shot(tm('e6') - .1, [[1.22, 1050, 640], [1.38, 980, 640]], (c, t, camX) => nandi(c, t, 'day', camX, { sun: .45, figs: c3 => { P(c3, BJ, NB, report(t)); P(c3, MIN, NB + 300, { dir: -1, stoop: .22, raise: .35 }); P(c3, MIN, NB + 470, { dir: -1, stoop: .12 }); } }), .6);
shot(te('e6') - 1.9, [[2.1, VTX, 620], [2.5, VTX, SEAT - 20]], (c, t, camX) => nandi(c, t, 'day', camX, { sun: .45, figs: c3 => P(c3, BJ, NB, report(t)) }));
// the years: day, night, day, night, with the light crossing the sky
const YEARS = [['n1', 'day', '1 year'], ['n2', 'night', '5 years'], ['n3', 'day', '10 years'], ['n4', 'night', '14 years']], yz = t => lerp(1.15, 1.5, seg(t, tm('n1'), tm('e7')));
YEARS.forEach(([id, key], k) => { const a = tm(id) - .1, b = k < 3 ? tm(YEARS[k + 1][0]) - .1 : tm('e7') - .1; shot(a, t => [yz(t), 940, 620], (c, t, camX) => nandi(c, t, key, camX, { sun: lerp(.12, .88, seg(t, a, b)), figs: c3 => P(c3, BJ, NB, { dir: -1, kneel: .8, raise: .3 + .1 * Math.sin(t * 2) }) }), .3); ev(a + .1, 'year', { k }); });
{ const a = tm('e7') - .1, RX2 = NB + 290, r = t => mv(t, [[tm('e7') + 1.3, 2140], [te('e7') + .9, RX2]]);
  const take0 = tm('e8') + .3, take1 = tm('e8') + 2.9, g = GY - 2, SX2 = RX2 - 70;
  const sanE = t => { if (t < take0) return null; const k = seg(t, take0, take1); const p = k < .45 ? arc([VTX, SEAT], [NB + 40, GY - 230], eio(k / .45), 60) : arc([NB + 40, GY - 230], [SX2, g], eio((k - .45) / .55), 20); return p; };
  const bhE = t => { const tk = pulse(t, take0 - .3, take0 + 1.2), kn = eio(seg(t, take0 + 1.3, take1)) * (1 - eio(seg(t, tm('e9') + .6, tm('e9') + 1.8))); const rise = seg(t, tm('e7') + 1.0, tm('e7') + 1.8); return { dir: t > tm('e7') + 1.6 && !(t > take0 - .4 && t < take0 + 1.1) ? 1 : -1, kneel: Math.max(.8 * (1 - rise), kn), stoop: kn * .14, raise: Math.max(tk * .8, kn * .5, .3 * (1 - rise)), raise2: tk * .5 }; };
  const ret = (c, t, camX) => { const m = r(t), s = sanE(t), on = eio(seg(t, take1, take1 + .9)), rx = m.x - on * 62; nandi(c, t, 'day', camX, { sun: lerp(.3, .5, seg(t, a, tm('e9'))), seat: t < take0 ? 1 : 0, figs: c3 => { P(c3, RA, rx, { dir: -1, walk: m.walk, raise: env(t, tm('e9') + .3, te('e9'), .8, .8) * .5, stoop: env(t, tm('e9') + .3, tm('e9') + 2.2, .6, .6) * .16 }); P(c3, BJ, NB, bhE(t)); if (s) sanDraw(c3, s[0], s[1], .8); },
    em3: e => { halo(e, rx, 590, .9); if (s) goldSandals(e, s[0], s[1], .8); } }); };
  shot(a, [[1.12, 1100, 600], [1.3, 1160, 620]], ret, .9); ev(tm('e7') + 1.2, 'dawn');
  shot(tm('e8') - .08, [[1.42, 1000, 620], [1.6, 1150, 700]], ret); shot(take1 - .7, [[2.1, SX2, 830], [2.4, SX2 + 10, 850]], ret); ev(take1, 'sandal'); ev(take1 + .9, 'step');
  shot(tm('e9') - .08, [[1.6, 1150, 640], [1.25, 1080, 620]], ret);
  // --- the moral ---
  shot(S[6], [[1.25, 1080, 620], [1.12, 1000, 600]], ret); }
const T = { pull: tm('m2') + 2.6, moral: tm('m3') - .15, q: tm('m3') + .35 }; ev(T.pull, 'pull'); ev(S[1] + .4, 'strip'); ev(T.moral, 'strip'); ev(T.q, 'strip'); ev(T.q + .2, 'end');
SHOTS.sort((a, b) => a.a - b.a); SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : DUR; if (i && s.a > 12) ev(s.a, 'cut'); });
// ---------- paper strips, subtitles ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const bare = s => s.replace(/\*/g, '');
const split = s => { if (bare(s).length <= 34) return [s]; const mid = s.length / 2; let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) && (/[,.:;!?…]/.test(s[i - 1]) || best < 0 || !/[,.:;!?…]/.test(s[best - 1]))) best = i; return [...split(s.slice(0, best)), ...split(s.slice(best + 1))]; };
const CUES = []; META.forEach((m, i) => m.marks.forEach(mk_ => { if (mk_.id === 'm3') return; const parts = split(mk_.cap), tot = parts.reduce((a, p) => a + bare(p).length, 0); let a = S[i] + mk_.start; parts.forEach((p, k) => { const d = (mk_.end - mk_.start) * bare(p).length / tot; CUES.push({ a, b: k === parts.length - 1 ? a + d + .35 : a + d, s: bare(p), words: capWords(p) }); a += d; }); }));
function subs(c, t) { const q = CUES.find(q => t >= q.a - .08 && t < q.b); if (!q) return; const k = Math.min(seg(t, q.a - .08, q.a + .1), 1 - seg(t, q.b - .1, q.b)); c.save(); c.globalAlpha = k; c.font = '600 88px "Crimson Text"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(q.s).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 120, 0, W / 2 + tw / 2 + 120, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.18, 'rgba(0,0,8,.56)'); g.addColorStop(.82, 'rgba(0,0,8,.56)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 120, 940, tw + 240, 128); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.shadowOffsetY = 2; capDraw(c, q.words, W / 2, 1004, { font: '600 88px "Crimson Text"', fill: '#fbeed2', hi: '#ffd23a' }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = { ...T, ids: ID }; window.CUES = CUES; window.SHOTS = SHOTS.map(s => s.a);
// ---------- render ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 22 + Math.sin(t * .11 + 1) * 12;
const camOf = (s, t) => { if (typeof s.cam === 'function') return s.cam(t); const k = seg(t, s.a, s.b), e = .5 * k + .5 * eo(k); return s.cam[0].map((v, i) => lerp(v, s.cam[1][i], e)); };
const place = (z, cx, cy) => { const tx = clamp(W / 2 - cx * z, W - W * z, 0), ty = clamp(H / 2 - cy * z, H - H * z, 0); ctx.setTransform(z, 0, 0, z, tx, ty); };
function paint(s, t, alpha, camX) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over'; s.draw(bx, t, camX); bloom(bx); const [z, cx, cy] = camOf(s, t); place(Math.max(1, z), cx, cy); ctx.globalAlpha = alpha; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; }
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].a) i++; const s = SHOTS[i], pull = eio(seg(t, T.pull, T.pull + 3.4)), camX = camDrift(t) * (1 - pull);
  if (pull > 0) {
    ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * .5, 100, W / 2, H * .5, 900); g.addColorStop(0, 'rgba(120,80,40,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; s.draw(bx, t, camX); bloom(bx); const [z0, cx, cy] = camOf(s, t), z = lerp(z0, .66, pull), fx = lerp(cx, W / 2, pull), fy = lerp(cy, H / 2 + 70, pull);
    const tx = z >= 1 ? clamp(W / 2 - fx * z, W - W * z, 0) : W / 2 - fx * z, ty = z >= 1 ? clamp(H / 2 - fy * z, H - H * z, 0) : H / 2 - 70 - (fy - 70) * z; ctx.setTransform(z, 0, 0, z, tx, ty);
    ctx.drawImage(buf, 0, 0); ctx.lineWidth = 64; ctx.strokeStyle = '#2a170c'; ctx.strokeRect(-32, -32, W + 64, H + 64); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,200,140,.28)'; ctx.strokeRect(-3, -3, W + 6, H + 6); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(-64, -64, W + 128, H + 128);
  } else {
    const mix = s.xf && i > 0 ? seg(t, s.a, s.a + s.xf) : 1; if (mix < 1) paint(SHOTS[i - 1], t, 1, camX); paint(s, t, mix, camX);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pull <= 0) finish(ctx);
  // paper words: the title slip, the years, the moral and the question
  const tk = o => seg(t, S[1] + .4 + o, S[1] + 1 + o) * (1 - seg(t, S[1] + 6.4, S[1] + 6.9));
  strip(ctx, 84, 100, 'The Sandals on the Throne', 46, tk(0), {}); strip(ctx, 84, 172, 'from the Ramayana of Valmiki', 32, tk(.4), { w: 'italic 400' });
  if (tk(0) > 0) { ctx.save(); ctx.globalAlpha = tk(.6); ctx.fillStyle = RED; ctx.fillRect(84, 212, 34, 34); ctx.restore(); }
  YEARS.forEach(([id, , label], k) => { const a = tm(id) - .05, b = k < 3 ? tm(YEARS[k + 1][0]) - .1 : tm('e7') - .5; strip(ctx, W / 2, 150, label, k === 3 ? 92 : 72, seg(t, a, a + .25) * (1 - seg(t, b - .12, b)), { center: true, bg: k === 3 ? '#ffd76a' : '#f1dfb9' }); });
  strip(ctx, W / 2, 846, 'It takes greatness to guard what belongs to another, and give it back.', 50, seg(t, T.moral, T.moral + .6), { center: true, w: 'italic 400' });
  strip(ctx, W / 2, 964, 'What would you have done with that throne?', 66, seg(t, T.q, T.q + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = seg(t, DUR - .55, DUR - .05); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
