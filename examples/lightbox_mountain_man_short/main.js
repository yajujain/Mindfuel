// "The Man Who Cut a Mountain" (real life: Dashrath Manjhi, Gehlaur, Bihar, 1960-1982) as a paper-cut lightbox Short. 1080x1920, 24 fps.
// One stack, three lighting moods (evening, day, dawn) cross-faded; the ridge is a live sheet whose notch deepens with the years.
import { clamp, lerp, seg, eio, eo, mulberry, monotone, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish } from './box.js';
import { person } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[6], M = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end;
const X = v => v + OX, GY = 1400, poly = (x, pts) => { x.beginPath(); x.moveTo(X(pts[0][0]), H); pts.forEach(([a, b]) => x.lineTo(X(a), b)); x.lineTo(X(pts[pts.length - 1][0]), H); x.closePath(); x.fill(); };
// ---------- the stack: far peaks with a valley, the town beyond, (the ridge is live), the village ground, the near frame ----------
const STACK = makeStack([
  x => poly(x, [[-210, 700], [-80, 520], [40, 640], [160, 470], [280, 640], [400, 840], [500, 1130], [620, 1262], [740, 1140], [840, 860], [960, 560], [1080, 680], [1200, 500], [1290, 640]]),
  x => { poly(x, [[-210, 1150], [100, 1100], [380, 1236], [540, 1300], [700, 1300], [860, 1226], [1100, 1120], [1290, 1160]]); for (const [a, b, w, h] of [[566, 1274, 28, 30], [604, 1262, 34, 42], [650, 1278, 26, 26]]) { x.fillRect(X(a), b, w, h); x.beginPath(); x.moveTo(X(a - 5), b); x.lineTo(X(a + w / 2), b - 18); x.lineTo(X(a + w + 5), b); x.closePath(); x.fill(); } },
  x => { },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -230; px <= 1300; px += 20) x.lineTo(X(px), GY + Math.sin(px * .009) * 3); x.lineTo(LW, H); x.closePath(); x.fill();
    x.fillRect(X(34), 1296, 136, 110); x.beginPath(); x.moveTo(X(8), 1304); x.lineTo(X(102), 1216); x.lineTo(X(196), 1304); x.closePath(); x.fill();
    const R = mulberry(5); x.lineWidth = 4; x.lineCap = 'round'; for (let k = 0; k < 40; k++) { const px = -220 + R() * 1500; if (px > 180 && px < 1010 && R() < .8) continue; x.beginPath(); x.moveTo(X(px), GY + 4); x.quadraticCurveTo(X(px + (R() - .5) * 14), GY - 18, X(px + (R() - .5) * 26), GY - 22 - R() * 28); x.stroke(); } },
  x => { const R = mulberry(9); x.beginPath(); x.moveTo(X(-230), H); x.lineTo(X(-230), 0); x.lineTo(X(-6), 0); x.bezierCurveTo(X(-34), 500, X(22), 1200, X(-30), H); x.closePath(); x.fill();
    for (let k = 0; k < 9; k++) { const a = -.5 + k * .2, l = 250 + R() * 110; x.save(); x.translate(X(-10), 96); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -46, l, 22); x.quadraticCurveTo(l * .5, 4, 0, 16); x.closePath(); x.fill(); x.restore(); }
    for (let px = -240; px < 1320; px += 58) { x.beginPath(); x.arc(X(px), 1668 + R() * 22, 48 + R() * 30, 0, TAU); x.fill(); } x.fillRect(0, 1672, LW, H);
    x.lineWidth = 8; x.lineCap = 'round'; for (let k = 0; k < 70; k++) { const px = -230 + R() * 1540, h = 50 + R() * 60; x.beginPath(); x.moveTo(X(px), 1650); x.quadraticCurveTo(X(px + (R() - .5) * 26), 1650 - h * .6, X(px + (R() - .5) * 60), 1650 - h); x.stroke(); } },
]);
const LAD = {
  eve: { sky: ['#070d26', '#182a5e'], layers: ['#6f8cc8', '#4c6aa8', '#2c4384', '#161f47', '#060a1c'], fig: { 3: '#0b1130' }, light: 'rgba(255,214,150,1)', rim: 'rgba(255,224,170,.95)', glow: .85, blur: [3, 2, 1.2, 0, 2.6] },
  day: { sky: ['#e39a55', '#f7dfae'], layers: ['#e2ae78', '#cf9560', '#a8643c', '#4a2414', '#1a0c06'], fig: { 3: '#2a1209' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .9, blur: [3, 2, 1.2, 0, 2.6] },
  dawn: { sky: ['#f0a765', '#fbe9c0'], layers: ['#e6b27c', '#cc8a58', '#8a4a2c', '#40200f', '#1c0d07'], fig: { 3: '#2a1209' }, light: 'rgba(255,246,210,1)', rim: 'rgba(255,248,220,.95)', glow: 1.0, blur: [3, 2, 1.2, 0, 2.6] },
};
for (const k in LAD) ladderOf(STACK, k, LAD[k]);
const LIGHT = { eve: [820, 400, 760], day: [250, 380, 1000], dawn: [620, 1120, 1100] };
// ---------- timing ----------
const FS = .55, MX = 360, NX = 620, SAD = 730;       // figure scale, the man's place by his hut, the notch, the saddle of the ridge
const T = { hook: M(0, 1) + .25, wife0: S[1] + .5, wife1: M(1, 2) + .3, wife2: ME(1, 2) + .2, lamp: M(1, 4) + .1, rise: M(2, 0), cut0: M(2, 1) + .55, mock0: M(2, 2) - 1.1, mock1: M(2, 3) + .3, open: lerp(M(4, 0), ME(4, 0), .52), road: M(4, 1) - .2, pull: M(5, 0) - .2, m1: M(5, 0), m2: M(5, 1) };
const STR = []; for (let t = T.cut0 + .75; t < M(3, 0) - .1; t += .78) STR.push(t); for (let t = M(3, 0) + .12; t < ME(3, 3) - .05; t += .52) STR.push(t); STR.push(T.open);
const KEYS = [[-1, 'eve', 0], [M(2, 1) + .2, 'day', 1.0], [M(3, 0) + .1, 'eve', .3], [M(3, 1) + .1, 'day', .3], [M(3, 2) + .1, 'eve', .3], [M(3, 3), 'day', .4], [ME(3, 3) + .05, 'eve', .6], [T.open, 'dawn', 1.3]];
const cut = monotone([[T.cut0, 0], [ME(2, 3), .1], [M(3, 1), .24], [M(3, 2), .4], [M(3, 3), .55], [ME(3, 3), .9], [T.open - .02, .92], [T.open + .35, 1]]);
const floorY = cu => lerp(SAD, 1426, cu);
const EV = [{ t: S[1] + .3, type: 'strip' }, { t: S[1] + .7, type: 'strip' }, { t: T.lamp, type: 'chime' }, ...STR.slice(0, -1).map(t => ({ t, type: 'clang' })), { t: T.open, type: 'clang', g: 1.4 }, { t: T.open + .05, type: 'rumble' }, { t: T.open + .5, type: 'shimmer' }, { t: T.pull, type: 'pull' }, { t: T.m1, type: 'strip' }, { t: T.m2, type: 'strip' }];
function hammerUp(t) { let p = null, n = null; for (const s of STR) { if (s <= t) p = s; else { n = s; break; } } if (n != null && n - t < .11) return lerp(.12, 1, (n - t) / .11); if (p == null) return 1; return n == null ? .12 : .12 + .88 * eio(seg(t, p + .06, p + .36)); }
// the man -> { x, y, dir, walk, kneel, raise, a }
function man(t) {
  const o = { x: MX, y: GY, dir: 1, walk: null, kneel: 0, raise: 0, a: 1 };
  if (t < T.cut0) {
    o.raise = .85 * eio(seg(t, T.hook, T.hook + .5)) * (1 - eio(seg(t, S[1] - .2, S[1] + .5))) + eio(seg(t, T.rise + .8, T.rise + 1.5));
    o.kneel = .8 * eio(seg(t, T.lamp, T.lamp + .7)) * (1 - eio(seg(t, T.rise, T.rise + .6)));
    o.dir = t > T.lamp - .3 && t < T.rise + .5 ? -1 : 1; o.a = 1 - seg(t, T.cut0 - .35, T.cut0); return o; }
  const k = eio(seg(t, T.road, T.road + 1.2)); o.x = lerp(NX, 440, k); o.y = Math.min(floorY(cut(t)), GY); o.raise = hammerUp(t); o.a = seg(t, T.cut0, T.cut0 + .35);
  if (k > 0 && k < 1) { o.dir = -1; o.walk = o.x / 22; } return o;
}
function ridge(c, cu) {
  const fy = floorY(cu), jag = y => Math.sin(y * .071) * 7 + Math.sin(y * .19) * 4;
  c.beginPath(); c.moveTo(-160, H); [[-160, 930], [-40, 840], [60, 790], [150, 700], [240, 640], [330, 690], [420, 660], [500, SAD]].forEach(([a, b]) => c.lineTo(a, b));
  if (cu > .001) { for (let y = SAD + 40; y < fy; y += 40) c.lineTo(506 + 22 * (y - SAD) / 700 + jag(y), y); [[532, fy], [575, fy + 7], [620, fy - 5], [665, fy + 6], [708, fy]].forEach(([a, b]) => c.lineTo(a, b)); for (let y = fy - ((fy - SAD) % 40 || 40); y > SAD; y -= 40) c.lineTo(734 - 22 * (y - SAD) / 700 + jag(y + 50), y); }
  else[[560, SAD + 8], [620, SAD - 4], [680, SAD + 6]].forEach(([a, b]) => c.lineTo(a, b));
  [[740, SAD], [820, 640], [900, 590], [990, 660], [1080, 700], [1240, 790], [1240, H]].forEach(([a, b]) => c.lineTo(a, b)); c.closePath(); c.fill();
}
const fig = (c, a, fn) => { if (a <= .01) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); };
const WALKERS = [{ kind: 'woman', pot: true, s: .5 }, { kind: 'man', s: .52 }, { kind: 'child', s: .34 }];
function people(c, t) {
  // his wife, with her water pot: she comes out of the hut, then walks away up the ridge
  { const k1 = eio(seg(t, T.wife0, T.wife0 + 1.6)), k2 = seg(t, T.wife1, T.wife2), x = lerp(150, 262, k1) + 300 * k2, a = seg(t, T.wife0, T.wife0 + .4) * (1 - seg(k2, .45, 1)), mv = (k1 > 0 && k1 < 1) || k2 > 0;
    if (t < T.wife2) fig(c, a, () => person(c, x, GY - 60 * k2, FS * .95 * (1 - .22 * k2), { kind: 'woman', pot: true, raise: .93, walk: mv ? x / 20 : null })); }
  // the lamp he lights for her
  { const a = seg(t, T.lamp, T.lamp + .4) * (1 - seg(t, T.cut0 - .2, T.cut0 + .3)); fig(c, a, () => { c.beginPath(); c.ellipse(262, GY - 4, 17, 9, 0, 0, Math.PI); c.fill(); c.fillRect(250, GY - 6, 24, 4); }); }
  // neighbours who point and call him mad
  if (t > T.mock0 && t < T.mock1 + 2) [[258, 0], [340, .25]].forEach(([px, d], i) => { const kin = eo(seg(t, T.mock0 + d, T.mock0 + d + 1.0)), kout = seg(t, T.mock1 + d, T.mock1 + d + 1.5), x = lerp(-70, px, kin) - (px + 90) * kout, mv = (kin > 0 && kin < 1) || kout > 0;
    person(c, x, GY, FS * (i ? .92 : 1), { kind: 'man', dir: kout > 0 ? -1 : 1, walk: mv ? x / 20 : null, raise: (i ? .5 : .62) * eio(seg(t, M(2, 2) - .1 + d, M(2, 2) + .3 + d)) * (1 - seg(t, T.mock1 - .2, T.mock1 + .2)) }); });
  // at the end, the village walks through the pass
  WALKERS.forEach((w, i) => { const t0 = T.road + .5 + i * 1.0, ka = seg(t, t0, t0 + 2.7), kb = seg(t, t0 + 2.7, t0 + 4.1); if (ka <= 0 || kb >= 1) return; const x = lerp(-70, NX, ka);
    fig(c, 1 - kb, () => person(c, x, GY - 16 * kb, w.s * (1 - .42 * kb), { kind: w.kind, pot: w.pot, raise: w.pot ? .93 : 0, walk: x / 20 + kb * 8 })); });
  const m = man(t); fig(c, m.a, () => person(c, m.x, m.y, FS, { kind: 'man', dir: m.dir, walk: m.walk, kneel: m.kneel, raise: m.raise, tool: 'hammer' }));
}
function lights(e, t) {
  const fy = Math.min(floorY(cut(t)), GY);
  STR.forEach((s, i) => { const k = (t - s) / .36; if (k < 0 || k >= 1) return; const R = mulberry(100 + i), n = i === STR.length - 1 ? 16 : 7; for (let j = 0; j < n; j++) { const a = -Math.PI / 2 + (R() - .5) * 2.4, d = (36 + R() * 70) * eo(k) * (n > 7 ? 1.6 : 1); e.fillStyle = `rgba(255,${200 + R() * 50 | 0},140,${1 - k})`; e.beginPath(); e.arc(NX + 52 + Math.cos(a) * d, fy - 10 + Math.sin(a) * d + 70 * k * k, 3 + R() * 2.5, 0, TAU); e.fill(); } });
  const la = seg(t, T.lamp, T.lamp + .5) * (1 - seg(t, T.cut0 - .2, T.cut0 + .3)); if (la > 0) { const fl = .85 + .15 * Math.sin(t * 9) * Math.sin(t * 5.3), gx = 262, gy = GY - 20, g = e.createRadialGradient(gx, gy, 0, gx, gy, 90); g.addColorStop(0, `rgba(255,190,100,${.5 * la * fl})`); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(gx - 95, gy - 95, 190, 190); e.fillStyle = `rgba(255,232,170,${la})`; e.beginPath(); e.ellipse(gx, gy, 5, 10 * fl, 0, 0, TAU); e.fill(); }
}
function scene(c, t, key, camX) {
  const cu = cut(t);
  drawStack(c, STACK, { key, L: LAD[key], camX, light: LIGHT[key],
    emitBack: e => {
      if (key === 'eve') { e.fillStyle = '#fff3d6'; e.beginPath(); e.arc(820 - camX * .06, 400, 70, 0, TAU); e.fill(); const R = mulberry(31); for (let k = 0; k < 80; k++) { const a = .3 + R() * .5 + .2 * Math.sin(t * 2 + k); e.fillStyle = `rgba(255,244,220,${clamp(a) * .8})`; e.beginPath(); e.arc(R() * W, R() * 700, 1.2 + R() * 1.8, 0, TAU); e.fill(); } }
      else if (key === 'day') { e.fillStyle = '#fff6dc'; e.beginPath(); e.arc(250 - camX * .06, 380, 58, 0, TAU); e.fill(); }
      else { const k = eo(seg(t, T.open, T.open + 3)); e.fillStyle = '#fff6dc'; e.beginPath(); e.arc(NX - camX * .06, lerp(1196, 1104, k), 80, 0, TAU); e.fill(); } },
    dyn: { 2: c2 => ridge(c2, cu), 3: c3 => people(c3, t) },
    emitAt: { 3: e => lights(e, t) } });
}
// ---------- paper strips, subtitles ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const MAXC = 16, split = s => { if (s.length <= MAXC) return [s]; const mid = s.length / 2; let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) && (/[,.:;]/.test(s[i - 1]) || best < 0 || !/[,.:;]/.test(s[best - 1]))) best = i; const a = s.slice(0, best), b = s.slice(best + 1); return [...split(a), ...split(b)]; };
const CUES = []; META.forEach((m, i) => m.marks.forEach((mk_, j) => { if (!mk_.cap) return; const parts = split(mk_.cap), tot = parts.reduce((a, p) => a + p.length, 0); let a = S[i] + mk_.start; parts.forEach((p, k) => { const d = (mk_.end - mk_.start) * p.length / tot; CUES.push({ a, b: k === parts.length - 1 ? a + d + .25 : a + d, s: p.replace(/\*/g, ''), words: capWords(p) }); a += d; }); }));
const LABEL = '22 YEARS';   // one or two words shown at the top for the whole Short ('' = none)
const SUBY = 1448;
function subs(c, t) { const q = CUES.find(q => t >= q.a - .08 && t < q.b); if (!q) return; const k = Math.min(seg(t, q.a - .08, q.a + .1), 1 - seg(t, q.b - .1, q.b)); c.save(); c.globalAlpha = k; c.font = '600 104px "Crimson Text"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(q.s).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 110, 0, W / 2 + tw / 2 + 110, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.16, 'rgba(0,0,8,.55)'); g.addColorStop(.84, 'rgba(0,0,8,.55)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 110, SUBY - 76, tw + 220, 152); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 10; c.shadowOffsetY = 2; capDraw(c, q.words, W / 2, SUBY, { font: '600 104px "Crimson Text"', fill: '#fbeed2', hi: '#ffd23a' }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = T; window.CUES = CUES; window.KEYS = KEYS;
// ---------- render ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 9 + Math.sin(t * .11 + 1) * 5;
const mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  const pull = eio(seg(t, T.pull, T.pull + 2.1));
  let cam = [1.03 + .012 * Math.sin(t * .31), W / 2, H / 2];
  cam = mixc(cam, [1.3, 300, 1300], eio(seg(t, M(1, 1) + .6, M(1, 1) + 2.4)));        // close on the couple by the hut
  cam = mixc(cam, [1.22, NX, 1250], eio(seg(t, T.cut0 - .5, T.cut0 + .9)));            // the notch
  cam = mixc(cam, [1.03, W / 2, H / 2], eio(seg(t, T.road - .3, T.road + 1.3)));       // the whole ridge, open
  cam = mixc(cam, [.58, W / 2, 500], pull);
  const [z, fx, fy] = cam, camX = camDrift(t) * (1 - pull);
  if (pull > 0) { ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * .45, 100, W / 2, H * .45, 1000); g.addColorStop(0, 'rgba(120,80,40,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.setTransform(z, 0, 0, z, fx - fx * z, fy - fy * z);
  if (pull > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); }
  let ki = 0; while (ki + 1 < KEYS.length && t >= KEYS[ki + 1][0]) ki++; const mixk = KEYS[ki][2] > 0 ? seg(t, KEYS[ki][0], KEYS[ki][0] + KEYS[ki][2]) : 1;
  if (mixk < 1) { scene(ctx, t, KEYS[ki - 1][1], camX); bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; scene(bx, t, KEYS[ki][1], camX); ctx.globalAlpha = mixk; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; } else scene(ctx, t, KEYS[ki][1], camX);
  bloom(ctx);
  ctx.setTransform(z, 0, 0, z, fx - fx * z, fy - fy * z);
  if (pull > 0) { ctx.restore(); ctx.lineWidth = 64; ctx.strokeStyle = '#2a170c'; ctx.strokeRect(-32, -32, W + 64, H + 64); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,200,140,.28)'; ctx.strokeRect(-3, -3, W + 6, H + 6); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(-64, -64, W + 128, H + 128); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pull <= 0) finish(ctx);
  const tk = 1 - seg(t, S[1] + 6.4, S[1] + 6.9);
  strip(ctx, 64, 250, 'The Man Who Cut a Mountain', 54, seg(t, S[1] + .3, S[1] + .9) * tk, {}); strip(ctx, 64, 334, 'a true story from Bihar, India', 36, seg(t, S[1] + .7, S[1] + 1.3) * tk, { w: 'italic 400' });
  strip(ctx, W / 2, 1424, 'No mountain is too big', 44, seg(t, T.m1, T.m1 + .45), { center: true, w: 'italic 400' }); strip(ctx, W / 2, 1500, 'for the one who does not stop.', 50, seg(t, T.m2, T.m2 + .55), { center: true });
  if (!window.NOSUB) { subs(ctx, t); if (LABEL) topLabel(ctx, LABEL, W / 2, 190, { font: '600 52px "Crimson Text"', bg: '#f1dfb9', fg: '#1a1230', edge: 'rgba(26,18,48,.5)', edgeW: 2, r: 6, h: 80, k: t < S[1] + .3 ? 1 : 1 - tk }); }   // the label steps aside while the title strips are up
  const f = Math.max(1 - seg(t, 0, .5), seg(t, DUR - .6, DUR - .05)); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
