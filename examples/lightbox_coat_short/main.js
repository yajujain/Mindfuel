// "The Coat That Was Invited" (a Nasreddin Hodja tale from Turkey, told across the Middle East; tale type ATU 1558) as a paper-cut lightbox Short. 1080x1920, 24 fps.
// Shot-based: SHOTS is a list of { a (start), cam, draw }. Lines of the narration are found by id (meta.json).
// One stack (far domes, nearer houses and cypresses, a courtyard wall with arches, the ground, a near frame of shrubs) in four lighting moods.
import { clamp, lerp, seg, eio, eo, back, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { hodja, feastTable, bowl, jug, fruit } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[META.length], ID = {}; META.forEach((m, i) => m.marks.forEach(k => ID[k.id] = [S[i] + k.start, S[i] + k.end]));
const tm = id => ID[id][0], te = id => ID[id][1], X = v => v + OX, GY = 1330, DY = 1262, MS = 1.6;
// ---------- the stack ----------
const line = (x, f, y1 = H) => { x.beginPath(); x.moveTo(0, y1); for (let px = -210; px <= 1290; px += 20) x.lineTo(X(px), f(px)); x.lineTo(LW, y1); x.closePath(); x.fill(); };
const dome = (x, px, base, w, h, tower) => { x.fillRect(X(px) - w / 2, base - h, w, h + 400); x.beginPath(); x.arc(X(px), base - h, w * .42, Math.PI, 0); x.fill(); x.fillRect(X(px) - 3, base - h - w * .42 - 22, 6, 26); if (tower) { x.fillRect(X(px) + w * .62, base - h - tower, 22, tower + h + 300); x.beginPath(); x.moveTo(X(px) + w * .62 - 6, base - h - tower); x.lineTo(X(px) + w * .62 + 11, base - h - tower - 50); x.lineTo(X(px) + w * .62 + 28, base - h - tower); x.closePath(); x.fill(); } };
const STACK = makeStack([
  x => { line(x, px => 990 - 30 * Math.sin(px * .0085 + .6) - 14 * Math.sin(px * .021), 1160); dome(x, -60, 980, 150, 60, 150); dome(x, 300, 1000, 190, 80, 0); dome(x, 660, 985, 130, 50, 190); dome(x, 1010, 1000, 170, 70, 0); },
  x => { line(x, px => 1090 + Math.sin(px * .05) * 2.5); dome(x, 80, 1090, 200, 110, 0); dome(x, 520, 1090, 150, 70, 0); dome(x, 900, 1090, 220, 120, 0); dome(x, 1240, 1090, 160, 90, 0);
    for (const [px, h] of [[250, 250], [330, 190], [700, 230], [1090, 260]]) { x.beginPath(); x.ellipse(X(px), 1090 - h * .5, 30, h * .56, 0, 0, TAU); x.fill(); } },
  x => { x.beginPath(); x.rect(0, 1040, LW, H); for (let px = -150; px < 1300; px += 290) { x.moveTo(X(px) + 85, DY + 30); x.lineTo(X(px) - 85, DY + 30); x.lineTo(X(px) - 85, 1160); x.arc(X(px), 1160, 85, Math.PI, 0); x.lineTo(X(px) + 85, DY + 30); x.closePath(); } x.fill('evenodd');
    for (let px = -230; px < 1320; px += 60) x.fillRect(X(px), 1014, 34, 30); x.fillRect(0, DY, LW, H); },
  x => line(x, px => GY + Math.sin(px * .008) * 4),
  x => { const R = mulberry(9); for (let px = -240; px < 1320; px += 58) { x.beginPath(); x.arc(X(px), 1752 + R() * 22, 48 + R() * 30, 0, TAU); x.fill(); } x.fillRect(0, 1756, LW, H); },
]);
const BL = [3, 2, 1.2, 0, 2.6];
const LAD = {
  gold: { sky: ['#f2a85e', '#fdeec6'], layers: ['#e6b884', '#c9a676', '#d09a5e', '#b87c46', '#1e0e07'], fig: { 3: '#2b140a', 2: '#7a4a26' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: BL, sun: [820, 640, 74] },
  heat: { sky: ['#f7c048', '#fff6d2'], layers: ['#efcd92', '#dcb47a', '#e0ab68', '#c88c4c', '#2a1508'], fig: { 3: '#3a1c0c', 2: '#8a5a2c' }, light: 'rgba(255,250,220,1)', rim: 'rgba(255,250,228,.95)', glow: 1, blur: BL, sun: [540, 520, 110] },
  cold: { sky: ['#6f86a4', '#d5dee0'], layers: ['#9aabbb', '#7d98b2', '#6f8fae', '#56789a', '#141a22'], fig: { 3: '#16202c', 2: '#3f5f80' }, light: 'rgba(224,234,244,1)', rim: 'rgba(236,244,250,.9)', glow: .8, blur: BL, sun: [820, 640, 60] },
  feast: { sky: ['#e9843c', '#ffe9b0'], layers: ['#eab57c', '#d99a5c', '#cf8444', '#a9622e', '#1e0c06'], fig: { 3: '#2a1006', 2: '#74401c' }, light: 'rgba(255,238,190,1)', rim: 'rgba(255,244,206,.95)', glow: 1, blur: BL, sun: [760, 600, 84] },
};
for (const k in LAD) ladderOf(STACK, k, LAD[k]);
// ---------- helpers ----------
const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
const glowAt = (e, x, y, r, col, a) => { if (a <= 0) return; const g = e.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(x - r, y - r, r * 2, r * 2); };
const sparkle = (e, t, x, y, n, a, spread = 120, seed = 5) => { if (a <= 0) return; const R = mulberry(seed); for (let k = 0; k < n; k++) { const ph = (t * (.5 + R() * .5) + R()) % 1, ex = x + (R() - .5) * spread + Math.sin(t * 3 + k) * 8, ey = y - ph * 170 + (R() - .5) * 40; e.fillStyle = `rgba(255,${226 + (R() * 18 | 0)},150,${a * Math.sin(ph * Math.PI)})`; e.beginPath(); e.arc(ex, ey, 2.5 + R() * 3.5, 0, TAU); e.fill(); } };
const CR = (() => { const R = mulberry(23); return Array.from({ length: 20 }, (_, i) => [-50 + i * 62 + R() * 10, R() * 22, 21 + R() * 4, R() * 6.28]); })();
const crowd = (c, t, k) => { if (k <= 0) return; for (const [px, dy, r, ph] of CR) { const y = DY - 66 + dy - Math.abs(Math.sin(t * 5 + ph)) * 12 * k; c.beginPath(); c.arc(px, y, r, 0, TAU); c.fill(); c.beginPath(); c.moveTo(px - r * .5, y + r * .8); c.lineTo(px + r * .5, y + r * .8); c.lineTo(px + r * 1.2, y + r * 1.5); c.lineTo(px + r * 1.2, y + 110); c.lineTo(px - r * 1.2, y + 110); c.lineTo(px - r * 1.2, y + r * 1.5); c.closePath(); c.fill(); } };
// the world: o = { mid(c2), figs(c3), em3(e), sun [x,y,r], heat 0..1, crowd 0..1 (how much the watchers cheer; undefined = nobody) }
function world(c, t, key, camX, o = {}) {
  const L = LAD[key], [sx, sy, sr] = o.sun || L.sun;
  const mid = c2 => { if (o.crowd != null) crowd(c2, t, o.crowd); if (o.mid) o.mid(c2); };
  drawStack(c, STACK, { key, L, camX, light: [sx, sy + 60, 1250],
    emitBack: e => { glowAt(e, sx, sy, sr * 4, 'rgba(255,244,210,A)', .5); e.fillStyle = '#fff6da'; e.beginPath(); e.arc(sx, sy, sr, 0, TAU); e.fill();
      if (o.heat) for (let k = 0; k < 4; k++) { const ph = (t * .6 + k / 4) % 1; e.strokeStyle = `rgba(255,236,170,${o.heat * .5 * (1 - ph)})`; e.lineWidth = 14; e.beginPath(); e.arc(sx, sy, sr + ph * 700, 0, TAU); e.stroke(); } },
    dyn: { 2: mid, 3: o.figs },
    emitAt: { 0: e => { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H); e.restore(); },
      2: e => { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; mid(e); e.restore(); if (o.em2) o.em2(e); },
      3: e => { if (o.figs) { e.save(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; o.figs(e); e.restore(); } if (o.em3) o.em3(e); } } });
}
const tmp = mk(), tq = tmp.getContext('2d');
function mix2(c, t, camX, ka, kb, k, o) { if (k <= 0) return world(c, t, ka, camX, o); if (k >= 1) return world(c, t, kb, camX, o); world(c, t, ka, camX, o); tq.setTransform(1, 0, 0, 1, 0, 0); tq.globalAlpha = 1; tq.globalCompositeOperation = 'source-over'; world(tq, t, kb, camX, o); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = k; c.drawImage(tmp, 0, 0); c.restore(); }
const G0 = GY + 4, TT = G0 - 150, TCX = 620, TW = 400, NX = 290, BX = 515;   // the ground; the table top; the table; Nasruddin's seat; his bowl
const NO = { hat: 'turban', beard: true }, HO = { hat: 'cap', belly: true, robe: true };
const kick = (list, t) => { let k = 0; for (const s of list) if (t >= s) k = Math.max(k, clamp(1 - (t - s) * 5)); return k; };
const lamps = (e, t) => { e.strokeStyle = 'rgba(255,226,160,.55)'; e.lineWidth = 3; e.beginPath(); for (let px = -160; px <= 1240; px += 20) { const y = 610 + 64 * Math.sin((px + 160) / 1400 * Math.PI); px === -160 ? e.moveTo(px, y) : e.lineTo(px, y); } e.stroke();
  for (let px = -100, i = 0; px <= 1200; px += 130, i++) { const y = 610 + 64 * Math.sin((px + 160) / 1400 * Math.PI) + 26, f = .8 + .2 * Math.sin(t * 6 + i * 2.1); glowAt(e, px, y, 90, 'rgba(255,200,90,A)', .55 * f); e.fillStyle = `rgba(255,222,140,${f})`; e.beginPath(); e.ellipse(px, y, 15, 20, 0, 0, TAU); e.fill(); } };
const steam = (e, t, k) => { if (k <= 0) return; e.lineCap = 'round'; e.lineWidth = 8; for (const d of [-1, 0, 1]) { e.strokeStyle = `rgba(255,248,226,${.5 * k})`; e.beginPath(); for (let u = 0; u <= 1.001; u += .08) { const x = BX + d * 20 + Math.sin(u * 6 + t * 3 + d * 2) * 13 * u, y = TT - 52 - u * 120; u ? e.lineTo(x, y) : e.moveTo(x, y); } e.stroke(); } };
// the world's options for one frame. o: n (Nasruddin: x and pose), host (standing in front), hostBack (standing behind the table), gl / gb (the guests rock back / bow), bowlK, steam, lamps, spark
const wo = (t, o) => ({ sun: o.sun, heat: o.heat,
  mid: c2 => { hodja(c2, 545, DY + 40, 1.4, { sit: true, robe: true, hat: 'turban', lean: o.gl, bow: o.gb }); hodja(c2, 770, DY + 40, 1.4, { dir: -1, sit: true, robe: true, hat: 'small', lean: o.gl, bow: o.gb }); if (o.hostBack) hodja(c2, 660, DY + 44, 1.5, { ...HO, ...o.hostBack }); },
  em2: e => { if (o.lamps) lamps(e, t); },
  figs: c3 => { feastTable(c3, TCX, TT, G0, TW); jug(c3, 690, TT, 110); fruit(c3, 780, TT, 20); bowl(c3, BX, TT, 40, o.bowlK ?? 0);
    hodja(c3, 915, G0, MS, { dir: -1, sit: true, robe: true, hat: 'small', lean: o.gl, bow: o.gb });
    if (o.host) hodja(c3, o.host.x, G0, MS, { ...HO, ...o.host }); if (o.n) hodja(c3, o.n.x, G0, MS, { ...NO, ...o.n }); },
  em3: e => { if (o.n && o.n.coat) { e.fillStyle = 'rgba(255,206,90,1)'; hodja(e, o.n.x, G0, MS, { ...NO, ...o.n, only: 'trim' }); glowAt(e, o.n.x + 10, G0 - (o.n.sit ? 150 : 300), 230, 'rgba(255,200,80,A)', .28); }
    steam(e, t, o.steam || 0); if (o.spark && o.n) sparkle(e, t, o.n.x, G0 - 260, 18, o.spark, 300, 9); } });
// ---------- the shots ----------
const SHOTS = [], EV = [], FL = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
// --- the hook: a man in a fine coat feeds it his soup, and the table stares ---
{ const hk = t => wo(t, { n: { x: NX, sit: true, coat: true, reach: .86 + .14 * Math.sin(t * 7), nod: .07 * Math.sin(t * 7) }, bowlK: 1, steam: 1, lamps: 1, hostBack: { dir: -1, lean: .7 }, gl: .75 });
  shot(0, [[2.1, 470, 1060], [2.3, 480, 1052]], (c, t, camX) => world(c, t, 'feast', camX, hk(t)));
  shot(1.45, [[1.42, 560, 975], [1.55, 550, 970]], (c, t, camX) => world(c, t, 'feast', camX, hk(t))); ev(.05, 'hook'); ev(.55, 'dip'); }
// --- he comes in his work clothes; nobody greets him, nobody gives him a seat ---
{ const a1 = tm('a1'), a2 = tm('a2'), stop = a1 + 2.5, wx = t => lerp(-60, 140, eo(seg(t, S[1], stop))), seat = a2 + 1.78;
  const arr = t => wo(t, { n: { x: wx(t), walk: t < stop ? t * 7 : null }, host: { x: 480, dir: 1 } });
  shot(S[1], [[1.22, 480, 962], [1.3, 470, 956]], (c, t, camX) => world(c, t, 'gold', camX, arr(t))); ev(S[1], 'walk');
  shot(a1 + 1.7, [[2.0, 170, 905], [2.2, 180, 898]], (c, t, camX) => world(c, t, 'gold', camX, arr(t)));
  const turn = a2 + .6, snub = t => wo(t, { n: { x: 140, bow: .3 * eio(seg(t, a2 + .5, a2 + 1.6)) }, host: { x: 480, dir: t < turn ? -1 : 1, raise: t < turn ? 0 : .28 * eio(seg(t, turn, turn + .4)) } });
  shot(a2 - .12, [[1.7, 320, 915], [1.85, 330, 910]], (c, t, camX) => mix2(c, t, camX, 'gold', 'cold', seg(t, a2 - .1, a2 + 1.2), snub(t))); ev(a2 - .1, 'cold'); ev(turn, 'turn');
  shot(seat, [[1.22, 450, 962], [1.3, 440, 956]], (c, t, camX) => world(c, t, 'cold', camX, snub(t))); }
// --- he goes home and comes back in a fine coat; now the host bows ---
{ const b1 = tm('b1'), b2 = tm('b2'), b3 = tm('b3'), bk = b1 + 1.62, inn = bk + 1.3;
  shot(S[2], [[1.5, 280, 930], [1.6, 240, 930]], (c, t, camX) => mix2(c, t, camX, 'cold', 'gold', seg(t, S[2], S[2] + .8), wo(t, { n: { x: lerp(140, -170, seg(t, S[2], bk)), dir: -1, walk: t * 8 }, host: { x: 480, dir: 1 } }))); ev(S[2], 'leave');
  FL.push(bk); ev(bk, 'shimmer');
  shot(bk, [[2.1, 210, 905], [1.85, 235, 915]], (c, t, camX) => world(c, t, 'heat', camX, wo(t, { n: { x: lerp(30, 215, eo(seg(t, bk, inn))), coat: true, walk: t < inn ? t * 7 : null }, spark: 1, heat: .5, lamps: 1 })));
  const bw = t => .8 * eio(seg(t, b2 + .25, b2 + 1.1)), meet = t => wo(t, { n: { x: 215, coat: true }, host: { x: 540, dir: -1, bow: bw(t) + (t > b3 ? .04 * Math.sin((t - b3) * 6) : 0), raise: t > b3 ? .22 * eio(seg(t, b3, b3 + .4)) : 0 }, lamps: 1, gb: .35 * seg(t, b2 + .5, b2 + 1.2), spark: .4 });
  shot(b2 - .12, [[1.5, 370, 942], [1.62, 375, 946]], (c, t, camX) => world(c, t, 'feast', camX, meet(t))); ev(b2 + .25, 'bow');
  shot(b3 - .1, [[2.0, 450, 950], [2.2, 440, 955]], (c, t, camX) => world(c, t, 'feast', camX, meet(t))); ev(b3, 'welcome'); }
// --- the soup comes; he dips his sleeve: "Eat, my coat, eat! It is you they invited. Not me." ---
{ const c1 = tm('c1'), c2 = tm('c2'), c3 = tm('c3'), dip = c1 + 1.5, nm = c3 + 1.2;
  const rc = t => t < c2 - .1 ? eio(seg(t, dip + .15, dip + .85)) : t < nm ? .86 + .14 * Math.sin((t - c2) * 9) : 1 - eio(seg(t, nm, nm + .4));
  const fe = t => wo(t, { n: { x: NX, sit: true, coat: true, reach: rc(t), nod: t > c2 && t < nm ? .07 * Math.sin((t - c2) * 9) : 0, raise: .5 * eio(seg(t, nm, nm + .45)) }, bowlK: back(seg(t, c1 + .15, c1 + .55), 2.2), steam: seg(t, c1 + .4, c1 + 1), lamps: 1,
    hostBack: { dir: -1, bow: .2 * (1 - seg(t, c3 - .05, c3 + .2)), lean: .8 * eo(seg(t, c3 - .05, c3 + .3)) }, gl: .8 * eo(seg(t, c3 - .05, c3 + .3)) });
  shot(S[3], [[1.42, 560, 975], [1.55, 540, 975]], (c, t, camX) => world(c, t, 'feast', camX, fe(t))); ev(c1 + .15, 'soup');
  shot(dip - .1, [[2.3, 480, 1080], [2.5, 490, 1086]], (c, t, camX) => world(c, t, 'feast', camX, fe(t))); ev(dip + .8, 'dip');
  shot(c2 - .1, [[1.9, 420, 1010], [2.05, 430, 1012]], (c, t, camX) => world(c, t, 'feast', camX, fe(t))); ev(c2, 'eat');
  shot(c3 - .1, [[1.42, 570, 975], [1.52, 575, 970]], (c, t, camX) => world(c, t, 'feast', camX, fe(t))); ev(c3 - .05, 'gasp'); ev(nm, 'notme'); }
// --- the moral: the wise man at the table, the proud ones with their heads down ---
const tM = S[4], T = { m1: tm('m1') - .05, m1b: tm('m1') + 1.5, m2: tm('m2') - .05, end: te('m2') };
{ shot(tM, [[1.75, 420, 965], [1.55, 450, 970]], (c, t, camX) => world(c, t, 'heat', camX, wo(t, { n: { x: NX, sit: true, coat: true, nod: .04 * Math.sin(t * 2.5), raise: .5 * (1 - eio(seg(t, tM, tM + .6))) }, bowlK: 1, steam: 1, lamps: 1, heat: .5, gb: .32, hostBack: { dir: -1, bow: .45 }, spark: .5 })), .35);
  ev(T.m1, 'strip'); ev(T.m1b, 'strip'); ev(T.m2, 'strip'); ev(T.end + .05, 'end'); }
SHOTS.sort((a, b) => a.a - b.a); SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : DUR; });
// ---------- paper strips, captions ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks.filter(k => !['m1', 'm2'].includes(k.id)), S[i], 16, .25)));
const LABEL = 'THE COAT', SUBY = 1448, CF = '600 104px "Crimson Text"';
function subs(c, t) { const q = capAt(CUES, t, .06); if (!q) return; const k = Math.min(seg(t, q.a - .06, q.a + .08), 1 - seg(t, q.b - .1, q.b)); c.save(); c.globalAlpha = k; c.font = CF; const tw = c.measureText(q.words.map(w => w.w).join(' ')).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 110, 0, W / 2 + tw / 2 + 110, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.16, 'rgba(0,0,8,.58)'); g.addColorStop(.84, 'rgba(0,0,8,.58)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 110, SUBY - 76, tw + 220, 152); capDraw(c, q.words, W / 2, SUBY, { font: CF, fill: '#fbeed2', hi: '#ffd23a', shadow: 'rgba(0,0,0,.85)', maxw: 1000 }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = { ...T, ids: ID }; window.CUES = CUES; window.SHOTS = SHOTS.map(s => s.a);
// ---------- render ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 12 + Math.sin(t * .11 + 1) * 7, FY = 800;   // the camera's subject sits at y = 800, above the caption band
const camOf = (s, t) => { if (typeof s.cam === 'function') return s.cam(t); const k = seg(t, s.a, s.b), e = .5 * k + .5 * eo(k); return s.cam[0].map((v, i) => lerp(v, s.cam[1][i], e)); };
const place = (z, cx, cy) => { const tx = clamp(W / 2 - cx * z, W - W * z, 0), ty = clamp(FY - cy * z, H - H * z, 0); ctx.setTransform(z, 0, 0, z, tx, ty); };
function paint(s, t, alpha, camX) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over'; s.draw(bx, t, camX); bloom(bx); const [z, cx, cy] = camOf(s, t); place(Math.max(1, z), cx, cy); ctx.globalAlpha = alpha; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; }
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].a) i++; const s = SHOTS[i], camX = camDrift(t);
  const mix = s.xf && i > 0 ? seg(t, s.a, s.a + s.xf) : 1; if (mix < 1) paint(SHOTS[i - 1], t, 1, camX); paint(s, t, mix, camX);
  ctx.setTransform(1, 0, 0, 1, 0, 0); finish(ctx);
  // paper words: the name slip, the moral and the question
  const nk = o => seg(t, tm('a1') + .3 + o, tm('a1') + .8 + o) * (1 - seg(t, te('a1') + .1, te('a1') + .5));
  strip(ctx, 64, 318, 'Nasruddin', 54, nk(0), {}); strip(ctx, 64, 400, 'an old tale from Turkey', 36, nk(.35), { w: 'italic 400' });
  strip(ctx, W / 2, 1196, 'Respect the person.', 64, seg(t, T.m1, T.m1 + .45), { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1296, 'Not the coat.', 68, seg(t, T.m1b, T.m1b + .45), { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1404, 'Have you been judged', 60, seg(t, T.m2, T.m2 + .5), { center: true }); strip(ctx, W / 2, 1492, 'by your clothes?', 60, seg(t, T.m2 + .25, T.m2 + .75), { center: true });

  for (const f of FL) { const k = t < f ? seg(t, f - .06, f) * .9 : .95 * (1 - seg(t, f, f + .4)); if (k > 0) { ctx.fillStyle = `rgba(255,250,236,${k})`; ctx.fillRect(0, 0, W, H); } }
  if (!window.NOSUB) { subs(ctx, t); topLabel(ctx, LABEL, W / 2, 190, { font: '600 52px "Crimson Text"', bg: '#f1dfb9', fg: '#1a1230', edge: 'rgba(26,18,48,.5)', edgeW: 2, r: 6, h: 80 }); }
  const f = seg(t, DUR - .5, DUR - .04); if (f > 0) { ctx.fillStyle = `rgba(246,228,190,${f * .96})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
