// "Hanuman and the Mountain" (Ramayana, Yuddha Kanda) as a paper-cut lightbox Short. 1080x1920, 24 fps.
import { clamp, lerp, seg, eio, eo, ei, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { warrior, peak, PEAK_HERBS, HAND_UP } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[6], M = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end;
const X = v => v + OX, GY = 1400, poly = (x, pts) => { x.beginPath(); x.moveTo(X(pts[0][0]), H); pts.forEach(([a, b]) => x.lineTo(X(a), b)); x.lineTo(X(pts[pts.length - 1][0]), H); x.closePath(); x.fill(); };
// ---------- the camp on the shore of Lanka ----------
const CAMP = makeStack([
  x => { poly(x, [[-210, 1010], [60, 990], [260, 1004], [470, 968], [590, 910], [680, 862], [770, 850], [860, 884], [960, 946], [1100, 985], [1290, 1000]]); for (const [a, b, w, h] of [[640, 800, 26, 76], [696, 768, 36, 100], [760, 792, 24, 70]]) { x.fillRect(X(a), b, w, h); x.beginPath(); x.moveTo(X(a - 5), b); x.lineTo(X(a + w / 2), b - 26); x.lineTo(X(a + w + 5), b); x.closePath(); x.fill(); } },
  x => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, 1066); for (let px = 0; px <= LW; px += 30) x.lineTo(px, 1066 + Math.sin(px * .034) * 4); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { const R = mulberry(3); for (let px = -230; px < 1320; px += 52) { x.beginPath(); x.arc(X(px), 1236 + R() * 16, 40 + R() * 26, 0, TAU); x.fill(); } x.fillRect(0, 1240, LW, H);
    for (const [a, w, h] of [[965, 170, 150], [1150, 150, 120], [-70, 150, 120]]) { x.beginPath(); x.moveTo(X(a - w / 2), 1232); x.lineTo(X(a), 1232 - h); x.lineTo(X(a + w / 2), 1232); x.closePath(); x.fill(); x.lineWidth = 5; x.beginPath(); x.moveTo(X(a), 1232 - h); x.lineTo(X(a), 1232 - h - 86); x.stroke(); x.beginPath(); x.moveTo(X(a), 1232 - h - 86); x.lineTo(X(a - 58), 1232 - h - 70); x.lineTo(X(a), 1232 - h - 52); x.closePath(); x.fill(); } },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -230; px <= 1300; px += 20) x.lineTo(X(px), GY + Math.sin(px * .009) * 3); x.lineTo(LW, H); x.closePath(); x.fill(); const R = mulberry(5); x.lineWidth = 4; x.lineCap = 'round'; for (let k = 0; k < 60; k++) { const px = -220 + R() * 1500; if (px > 60 && px < 1010 && R() < .8) continue; x.beginPath(); x.moveTo(X(px), GY + 4); x.quadraticCurveTo(X(px + (R() - .5) * 14), GY - 18, X(px + (R() - .5) * 26), GY - 22 - R() * 28); x.stroke(); } },
  x => { const R = mulberry(9); x.beginPath(); x.moveTo(X(-230), H); x.lineTo(X(-230), 0); x.lineTo(X(-6), 0); x.bezierCurveTo(X(-34), 500, X(22), 1200, X(-30), H); x.closePath(); x.fill();
    for (let k = 0; k < 9; k++) { const a = -.5 + k * .2, l = 250 + R() * 110; x.save(); x.translate(X(-10), 96); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -46, l, 22); x.quadraticCurveTo(l * .5, 4, 0, 16); x.closePath(); x.fill(); x.restore(); }
    for (let px = -240; px < 1320; px += 58) { x.beginPath(); x.arc(X(px), 1668 + R() * 22, 48 + R() * 30, 0, TAU); x.fill(); } x.fillRect(0, 1672, LW, H);
    x.lineWidth = 8; x.lineCap = 'round'; for (let k = 0; k < 70; k++) { const px = -230 + R() * 1540, h = 50 + R() * 60; x.beginPath(); x.moveTo(X(px), 1650); x.quadraticCurveTo(X(px + (R() - .5) * 26), 1650 - h * .6, X(px + (R() - .5) * 60), 1650 - h); x.stroke(); } },
]);
// ---------- the mountain of herbs ----------
const PK = { x: 560, y: 1070, s: 1.15 };
const MOUNT = makeStack([
  x => poly(x, [[-210, 820], [-60, 640], [40, 720], [170, 520], [300, 700], [420, 610], [540, 760], [680, 560], [800, 720], [930, 600], [1060, 740], [1180, 650], [1290, 800]]),
  x => poly(x, [[-210, 960], [-40, 880], [90, 950], [230, 850], [380, 960], [520, 900], [700, 985], [840, 870], [980, 960], [1120, 890], [1290, 970]]),
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -230; px <= 1300; px += 20) x.lineTo(X(px), PK.y + 4 + Math.sin(px * .02) * 5 + Math.pow(Math.abs(px - 560) / 760, 2) * 60); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -230; px <= 1300; px += 20) x.lineTo(X(px), GY + Math.sin(px * .008) * 4); x.lineTo(LW, H); x.closePath(); x.fill(); for (const [a, r] of [[-40, 70], [40, 44], [1040, 50], [1120, 80]]) { x.beginPath(); x.arc(X(a), GY + 14, r, 0, TAU); x.fill(); } },
  x => { const R = mulberry(27); for (const [a, top, hw] of [[-40, 560, 150], [1120, 640, 150]]) { for (let k = 0; k < 9; k++) { const y0 = top + k * 118, w = hw * (.34 + k * .085); x.beginPath(); x.moveTo(X(a - w), y0 + 170); x.lineTo(X(a), y0); x.lineTo(X(a + w), y0 + 170); x.closePath(); x.fill(); } x.fillRect(X(a - 16), top + 100, 32, H); }
    for (let px = -240; px < 1320; px += 60) { x.beginPath(); x.arc(X(px), 1676 + R() * 24, 50 + R() * 30, 0, TAU); x.fill(); } x.fillRect(0, 1680, LW, H); },
]);
const LAD = {
  night: { sky: ['#070d26', '#182a5e'], layers: ['#6f8cc8', '#4c6aa8', '#38548f', '#161f47', '#060a1c'], fig: { 3: '#0b1130' }, light: 'rgba(255,214,150,1)', rim: 'rgba(255,224,170,.95)', glow: .85, blur: [3, 2, 1.2, 0, 2.6] },
  dawn: { sky: ['#f0b877', '#f9e6bb'], layers: ['#dba56f', '#bd7d50', '#cf9b6b', '#55291a', '#1c0d07'], fig: { 3: '#33170e' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: [3, 2, 1.2, 0, 2.6] },
  snow: { sky: ['#0b0d2c', '#30327a'], layers: ['#bcb8ea', '#8f8ad2', '#5a57a6', '#1c1a4c', '#070818'], fig: { 3: '#0c0b28', 2: '#7c79c9' }, light: 'rgba(255,226,180,1)', rim: 'rgba(255,236,200,.95)', glow: .8, blur: [3, 2, 1.2, 0, 2.6] },
};
ladderOf(CAMP, 'night', LAD.night); ladderOf(CAMP, 'dawn', LAD.dawn); ladderOf(MOUNT, 'snow', LAD.snow);
// ---------- timing ----------
const HS = .9, HX = 800;                       // Hanuman's scale and his place in the camp
const T = { fly0: M(0, 1) - .1, fly1: S[1] + .2, in0: S[1] + .7, in1: M(1, 1) + .3, leap: S[2] - .3, arr0: S[2] + .9, arr1: ME(2, 0) - .15, look: M(2, 1), walk0: M(3, 0), walk1: ME(3, 0) + .1, lift: M(3, 1) + .45, off: M(3, 1) + 1.45, ret0: S[4] - .2, land: M(4, 0) + 1.25, herb: M(4, 0) + .55, rise0: ME(4, 0) - 1.2, dawn0: M(4, 0) + 1.7, dawn1: S[5] + 1.2, pull: M(5, 0) + .2, m1: M(5, 1), m2: M(5, 1) + .95 };
const EV = [{ t: T.fly0 + .7, type: 'whoosh', g: .8 }, { t: S[1] + .35, type: 'strip' }, { t: T.leap + .1, type: 'whoosh' }, { t: T.arr0 + .5, type: 'whoosh', g: .7 }, { t: T.arr1, type: 'land', g: .6 }, { t: T.look, type: 'shimmer' }, { t: T.lift, type: 'rumble' }, { t: T.off + .1, type: 'whoosh' }, { t: T.ret0 + .3, type: 'whoosh', g: .8 }, { t: T.land, type: 'land' }, { t: T.herb, type: 'chime' }, { t: T.dawn0, type: 'dawn' }, { t: T.pull, type: 'pull' }, { t: T.m1, type: 'strip' }, { t: T.m2, type: 'strip' }];
// Hanuman in the mountain scene -> { x, y (feet), dir, walk, up, tilt, trail, held (is the peak in his hands) }
function hanM(t) {
  const o = { x: 330, y: GY, dir: 1, walk: null, up: 0, tilt: 0, trail: 0, vis: true, held: false };
  if (t < S[1]) { const a = t * 1.25; o.x = 330 + Math.sin(a) * 70; o.dir = Math.cos(a) > 0 ? 1 : -1; o.walk = o.x / 40; return o; }
  if (t < T.arr1) { const k = seg(t, T.arr0, T.arr1), e = eo(k); o.x = lerp(-260, 330, e); o.y = lerp(560, GY, e); o.tilt = .65 * (1 - seg(k, .7, 1)); o.trail = 1 - seg(k, .75, 1); o.up = .55 * (1 - seg(k, .7, 1)); o.vis = k > 0; return o; }
  if (t < T.walk0) { const k1 = eio(seg(t, T.look + .2, T.look + 1.6)), k2 = eio(seg(t, T.look + 2.0, T.look + 3.9)); o.x = 330 + 130 * k1 - 210 * k2; const mv = (k1 > 0 && k1 < 1) || (k2 > 0 && k2 < 1); o.walk = mv ? o.x / 40 : null; o.dir = k2 > 0 && t < M(2, 2) ? -1 : 1; return o; }
  if (t < T.lift) { const k = seg(t, T.walk0, T.walk1); o.x = lerp(250, PK.x, k); o.walk = k > 0 && k < 1 ? o.x / 40 : null; o.up = eio(seg(t, M(3, 1) - .15, M(3, 1) + .35)); return o; }
  const r = eio(seg(t, T.lift, T.lift + 1.1)), f = ei(seg(t, T.off, S[4] + .3)), tl = eio(seg(t, T.off - .2, T.off + .5));
  o.dir = -1; o.up = 1; o.held = true; o.x = PK.x - 1000 * f; o.y = GY - 290 * r - 520 * f; o.tilt = .6 * tl; o.trail = tl; return o;
}
// Hanuman in the camp
function hanC(t) {
  const o = { x: HX, y: GY, dir: -1, walk: null, up: 0, tilt: 0, trail: 0, kneel: 0, vis: true, held: false };
  if (t < T.in0) { const k = seg(t, T.fly0, T.fly1); o.x = lerp(1340, -330, k); o.y = lerp(830, 690, k) + Math.sin(k * Math.PI) * 30; o.up = 1; o.tilt = .6; o.trail = 1; o.held = true; o.vis = k > 0 && k < 1; return o; }
  if (t < T.leap - .6) { const k = seg(t, T.in0, T.in1); o.x = lerp(1190, HX, k); o.walk = k > 0 && k < 1 ? o.x / 40 : null; o.vis = k > 0; o.kneel = .75 * eio(seg(t, M(1, 1) + .7, M(1, 1) + 1.4)) * (1 - eio(seg(t, M(1, 3) + .6, M(1, 3) + 1.3))); return o; }
  if (t < S[3]) { const k = ei(seg(t, T.leap, T.leap + 1.25)), c = Math.sin(seg(t, T.leap - .6, T.leap) * Math.PI); o.dir = 1; o.kneel = c * .45 * (k > 0 ? 0 : 1); o.x = HX + 560 * k; o.y = GY - 1750 * k; o.tilt = .5 * seg(k, 0, .2); o.trail = seg(k, 0, .25); o.up = .55 * seg(k, 0, .2); return o; }
  const k = seg(t, T.ret0, T.land), e = eo(k); o.x = lerp(1380, HX, e); o.y = lerp(420, GY, e); o.up = 1; o.held = true; o.tilt = .6 * (1 - seg(k, .65, 1)); o.trail = 1 - seg(k, .7, 1); o.vis = k > 0; return o;
}
const hands = o => [o.x + o.dir * HS * HAND_UP * Math.sin(o.tilt), o.y - HS * HAND_UP * Math.cos(o.tilt) + 4];
const drawHan = (c, o, t) => { if (o.vis) warrior(c, o.x, o.y, HS, { dir: o.dir, walk: o.walk, kneel: o.kneel, up: o.up, tilt: o.tilt, trail: o.trail, tail: 1 + t * 1.7, kind: 'crown', big: true }); };
function herbs(e, px, py, t, gain) { PEAK_HERBS.forEach(([u, v, r, p], k) => { const a = clamp((.35 + .65 * Math.sin(t * (1.6 + (k % 5) * .5) + p)) * gain); if (a <= 0.02) return; e.fillStyle = `rgba(214,255,150,${a})`; e.beginPath(); e.arc(px + u * PK.s, py + v * PK.s, r * (.8 + gain * .35), 0, TAU); e.fill(); }); }
// ---------- scene drawing ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 9 + Math.sin(t * .11 + 1) * 5;
function mount(c, t, camX) {
  const o = hanM(t), [hx, hy] = o.held ? hands(o) : [PK.x, PK.y], hook = t < S[1];
  const gain = hook ? 1 : .45 + .75 * eio(seg(t, T.look - .2, T.look + 1.2)) + .25 * Math.sin(seg(t, M(2, 2), ME(2, 2)) * Math.PI);
  drawStack(c, MOUNT, { key: 'snow', L: LAD.snow, camX, light: [600, 640, 860],
    emitBack: e => { e.fillStyle = '#fff3d6'; e.beginPath(); e.arc(820 - camX * .06, 400, 74, 0, TAU); e.fill(); const R = mulberry(31); for (let k = 0; k < 80; k++) { const a = .3 + R() * .5 + .2 * Math.sin(t * 2 + k); e.fillStyle = `rgba(255,244,220,${clamp(a) * .8})`; e.beginPath(); e.arc(R() * W, R() * 760, 1.2 + R() * 1.8, 0, TAU); e.fill(); } },
    dyn: { 2: c2 => peak(c2, hx, hy, PK.s), 3: c3 => drawHan(c3, o, t) },
    emitAt: { 2: e => herbs(e, hx, hy, t, gain) } });
}
const SU = { x: 140, s: .84 }, LA = { x: 520, s: .86 };
function camp(c, t, key, camX) {
  const L = LAD[key], o = hanC(t), [hx, hy] = hands(o), end = t >= S[3];
  const rise = end ? eio(seg(t, T.rise0, T.rise0 + .95)) : 0, found = end ? eio(seg(t, T.herb, T.herb + .5)) : 0;
  const point = Math.sin(seg(t, M(1, 2) + .9, ME(1, 2) + .2) * Math.PI) * .5 + eio(seg(t, M(1, 3) + .2, M(1, 3) + .8)) * (1 - seg(t, S[2] + .5, S[2] + 1)) * .85;
  drawStack(c, CAMP, { key, L, camX, light: key === 'night' ? [330, 470, 760] : [250, 900, 1100],
    emitBack: e => { if (key === 'night') { e.fillStyle = '#fff3d6'; e.beginPath(); e.arc(330 - camX * .06, 470, 96, 0, TAU); e.fill(); const R = mulberry(33); for (let k = 0; k < 80; k++) { const a = .3 + R() * .5 + .2 * Math.sin(t * 2 + k); e.fillStyle = `rgba(255,244,220,${clamp(a) * .8})`; e.beginPath(); e.arc(R() * W, R() * 820, 1.2 + R() * 1.8, 0, TAU); e.fill(); } } else { e.fillStyle = '#fff6dc'; e.beginPath(); e.arc(250 - camX * .06, 900, 64, 0, TAU); e.fill(); } },
    dyn: { 3: c3 => { warrior(c3, SU.x, GY + 4, SU.s, { dir: 1, kneel: 1 - rise * .0, raise: Math.max(point, found * .9), tail: 2 + t * 1.1, kind: 'plain' });
        warrior(c3, LA.x, GY - 4, LA.s, { dir: -1, fall: 1 - rise, kind: 'bow' });
        if (o.vis && o.held) peak(c3, hx, hy, PK.s); drawHan(c3, o, t); } },
    emitAt: { 1: e => { const R = mulberry(41); for (let k = 0; k < 40; k++) { const px = -100 + R() * 1300, py = 1080 + R() * 66, a = .22 + .3 * Math.sin(t * (1 + R() * 2) + k); e.fillStyle = key === 'night' ? `rgba(200,222,255,${clamp(a)})` : `rgba(255,240,200,${clamp(a)})`; e.fillRect(px, py, 24 + R() * 60, 2.4); } },
      3: e => { if (o.vis && o.held) herbs(e, hx, hy, t, key === 'night' ? .8 : .45); if (found > 0) { const gx = SU.x + 152, gy = GY - 150, g = e.createRadialGradient(gx, gy, 0, gx, gy, 70); g.addColorStop(0, `rgba(214,255,150,${.4 * found})`); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(gx - 80, gy - 80, 160, 160); e.fillStyle = `rgba(236,255,190,${found})`; e.beginPath(); e.arc(gx, gy, 7, 0, TAU); e.fill(); } } } });
}
// ---------- paper strips, subtitles ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const MAXC = 16, split = s => { if (s.length <= MAXC) return [s]; const mid = s.length / 2; let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) && (/[,.:;]/.test(s[i - 1]) || best < 0 || !/[,.:;]/.test(s[best - 1]))) best = i; const a = s.slice(0, best), b = s.slice(best + 1); return [...split(a), ...split(b)]; };
const CUES = []; META.forEach((m, i) => m.marks.forEach((mk_, j) => { if (!mk_.cap) return; const parts = split(mk_.cap), tot = parts.reduce((a, p) => a + p.length, 0); let a = S[i] + mk_.start; parts.forEach((p, k) => { const d = (mk_.end - mk_.start) * p.length / tot; CUES.push({ a, b: k === parts.length - 1 ? a + d + .25 : a + d, s: p.replace(/\*/g, ''), words: capWords(p) }); a += d; }); }));
const LABEL = 'HANUMAN';   // one or two words shown at the top for the whole Short ('' = none)
const SUBY = 1448;
function subs(c, t) { const q = CUES.find(q => t >= q.a - .08 && t < q.b); if (!q) return; const k = Math.min(seg(t, q.a - .08, q.a + .1), 1 - seg(t, q.b - .1, q.b)); c.save(); c.globalAlpha = k; c.font = '600 104px "Crimson Text"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(q.s).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 110, 0, W / 2 + tw / 2 + 110, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.16, 'rgba(0,0,8,.55)'); g.addColorStop(.84, 'rgba(0,0,8,.55)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 110, SUBY - 76, tw + 220, 152); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 10; c.shadowOffsetY = 2; capDraw(c, q.words, W / 2, SUBY, { font: '600 104px "Crimson Text"', fill: '#fbeed2', hi: '#ffd23a' }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = T; window.CUES = CUES;
// ---------- render ----------
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  const pull = eio(seg(t, T.pull, T.pull + 2.1)), z = lerp(1.03 + .012 * Math.sin(t * .31), .58, pull), fx = W / 2, fy = lerp(H / 2, 500, pull), camX = camDrift(t) * (1 - pull);
  const mk_ = Math.max(1 - seg(t, M(0, 1) - .5, M(0, 1) - .1), seg(t, S[2] + .5, S[2] + 1.15) * (1 - seg(t, S[4] - .4, S[4] + .25)));
  const dawn = eio(seg(t, T.dawn0, T.dawn1));
  if (pull > 0) { ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * .45, 100, W / 2, H * .45, 1000); g.addColorStop(0, 'rgba(120,80,40,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.setTransform(z, 0, 0, z, fx - fx * z, fy - fy * z);
  if (pull > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); }
  if (mk_ < 1) { camp(ctx, t, dawn >= 1 ? 'dawn' : 'night', camX); if (dawn > 0 && dawn < 1) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; camp(bx, t, 'dawn', camX); ctx.globalAlpha = dawn; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; } }
  if (mk_ > 0) { if (mk_ >= 1) mount(ctx, t, camX); else { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; mount(bx, t, camX); ctx.globalAlpha = mk_; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; } }
  bloom(ctx);
  ctx.setTransform(z, 0, 0, z, fx - fx * z, fy - fy * z);
  if (pull > 0) { ctx.restore(); ctx.lineWidth = 64; ctx.strokeStyle = '#2a170c'; ctx.strokeRect(-32, -32, W + 64, H + 64); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,200,140,.28)'; ctx.strokeRect(-3, -3, W + 6, H + 6); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(-64, -64, W + 128, H + 128); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pull <= 0) finish(ctx);
  // paper words
  const tk = 1 - seg(t, S[1] + 5.2, S[1] + 5.7);
  strip(ctx, 64, 250, 'Hanuman and the Mountain', 54, seg(t, S[1] + .3, S[1] + .9) * tk, {}); strip(ctx, 64, 334, 'from the Ramayana', 36, seg(t, S[1] + .7, S[1] + 1.3) * tk, { w: 'italic 400' });
  strip(ctx, W / 2, 1424, 'Do not stop.', 40, seg(t, T.m1, T.m1 + .45), { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1498, 'Bring the whole mountain.', 50, seg(t, T.m2, T.m2 + .55), { center: true });
  if (!window.NOSUB) { subs(ctx, t); if (LABEL) topLabel(ctx, LABEL, W / 2, 190, { font: '600 52px "Crimson Text"', bg: '#f1dfb9', fg: '#1a1230', edge: 'rgba(26,18,48,.5)', edgeW: 2, r: 6, h: 80, k: t < S[1] + .3 ? 1 : 1 - tk }); }   // the label steps aside while the title strips are up
  const f = Math.max(1 - seg(t, 0, .5), seg(t, DUR - .6, DUR - .05)); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
