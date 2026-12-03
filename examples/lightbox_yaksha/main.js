// "Yudhishthira and the Yaksha" (Mahabharata, Vana Parva) as a paper-cut lightbox film. 1920x1080, 24 fps.
import { clamp, lerp, seg, ss, eio, eo, back, mulberry, TAU } from './lib.js';
import { W, H, LW, OX, mk, makeStack, ladderOf, drawStack, bloom, finish, PAR } from './box.js';
import { warrior, crane, deer, yaksha } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
const FPS = 24, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[10], M = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end;
const R0 = mulberry(11), X = v => v + OX;
// ---------- the lake stack ----------
const bankY = x => 852 - 60 * Math.pow(Math.abs(x - 900) / 1000, 2);
const LAKE = makeStack([
  x => { x.beginPath(); x.moveTo(X(-260), H); [[-260, 520], [40, 400], [250, 500], [520, 330], [820, 520], [1080, 430], [1380, 545], [1700, 380], [1980, 520], [2180, 450]].forEach(([a, b]) => x.lineTo(X(a), b)); x.lineTo(X(2180), H); x.closePath(); x.fill(); },
  x => { const R = mulberry(3); for (let px = -280; px < 2200; px += 46) { x.beginPath(); x.arc(X(px), 618 + R() * 26, 34 + R() * 34, 0, TAU); x.fill(); } x.fillRect(0, 630, LW, H); for (let k = 0; k < 9; k++) { const px = -200 + k * 290 + R() * 80, h = 70 + R() * 60; x.beginPath(); x.ellipse(X(px), 640 - h * .5, 26 + R() * 10, h, 0, 0, TAU); x.fill(); } },
  x => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, 690); for (let px = 0; px <= LW; px += 40) x.lineTo(px, 690 + Math.sin(px * .021) * 5); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), bankY(px)); x.lineTo(LW, H); x.closePath(); x.fill(); x.beginPath(); x.ellipse(X(1575), bankY(1575) + 8, 150, 62, 0, 0, TAU); x.fill(); const R = mulberry(5); x.lineWidth = 4; x.lineCap = 'round'; for (let k = 0; k < 150; k++) { const px = -240 + R() * 2400, by = bankY(px); if (px > 100 && px < 1480 && R() < .9) continue; x.beginPath(); x.moveTo(X(px), by + 4); x.quadraticCurveTo(X(px + (R() - .5) * 16), by - 20, X(px + (R() - .5) * 30), by - 26 - R() * 34); x.stroke(); } },
  x => { const R = mulberry(9); x.beginPath(); x.moveTo(X(-260), H); x.lineTo(X(-260), 0); x.lineTo(X(-40), 0); x.bezierCurveTo(X(-60), 300, X(-10), 700, X(-70), H); x.closePath(); x.fill();
    x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(-60), 150); x.bezierCurveTo(X(160), 60, X(420), 120, X(660), 50); x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(X(300), 96); x.quadraticCurveTo(X(380), 170, X(470), 180); x.stroke();
    for (let k = 0; k < 46; k++) { const px = -120 + R() * 860, py = 20 + R() * 190 - Math.abs(px - 300) * .06; x.save(); x.translate(X(px), py); x.rotate(R() * TAU); x.beginPath(); x.ellipse(0, 0, 34 + R() * 20, 12 + R() * 6, 0, 0, TAU); x.fill(); x.restore(); }
    x.lineWidth = 9; for (let k = 0; k < 120; k++) { const px = -260 + R() * 2440, edge = Math.abs(px - 960) / 1200, mid = px > 60 && px < 1480, h = (mid ? 30 + R() * 50 : 60 + R() * 110) + edge * (mid ? 40 : 150); if (mid && R() < .45) continue; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 40), H - h * .6, X(px + (R() - .5) * 90), H - h); x.stroke(); }
    x.beginPath(); x.moveTo(X(2180), H); x.lineTo(X(2180), 0); x.lineTo(X(2010), 0); x.bezierCurveTo(X(2040), 400, X(1990), 800, X(2060), H); x.closePath(); x.fill(); },
]);
// ---------- the forest stack ----------
const FOREST = makeStack([
  x => { const R = mulberry(21); for (let k = 0; k < 26; k++) { const px = -260 + k * 96 + R() * 40, w = 16 + R() * 14; x.fillRect(X(px), 0, w, H); } for (let px = -280; px < 2200; px += 60) { x.beginPath(); x.arc(X(px), 120 + R() * 60, 70 + R() * 50, 0, TAU); x.fill(); } x.fillRect(0, 0, LW, 110); x.fillRect(0, 820, LW, 300); },
  x => { const R = mulberry(23); for (let k = 0; k < 12; k++) { const px = -220 + k * 215 + R() * 70, w = 40 + R() * 30; x.beginPath(); x.moveTo(X(px), H); x.bezierCurveTo(X(px + 10), 600, X(px - 14), 300, X(px + 6), 0); x.lineTo(X(px + w), 0); x.bezierCurveTo(X(px + w - 12), 300, X(px + w + 14), 600, X(px + w + 8), H); x.closePath(); x.fill(); } for (let px = -280; px < 2200; px += 70) { x.beginPath(); x.arc(X(px), 60 + R() * 50, 80 + R() * 50, 0, TAU); x.fill(); } },
  x => { const R = mulberry(25); for (let px = -280; px < 2200; px += 54) { x.beginPath(); x.arc(X(px), 800 + R() * 30, 46 + R() * 40, 0, TAU); x.fill(); } x.fillRect(0, 820, LW, 300); },
  x => { x.beginPath(); x.moveTo(0, H); for (let px = -260; px <= 2180; px += 20) x.lineTo(X(px), 880 + Math.sin(px * .004) * 14); x.lineTo(LW, H); x.closePath(); x.fill(); },
  x => { const R = mulberry(27); for (const [px, w] of [[-260, 240], [1960, 260]]) { x.beginPath(); x.moveTo(X(px), H); x.lineTo(X(px), 0); x.lineTo(X(px + w), 0); x.bezierCurveTo(X(px + w - 40), 400, X(px + w + 30), 800, X(px + w - 20), H); x.closePath(); x.fill(); } for (let k = 0; k < 90; k++) { const px = -200 + R() * 2360, py = R() * 150 + Math.abs(px - 960) * .05; x.save(); x.translate(X(px), py - 40); x.rotate(R() * TAU); x.beginPath(); x.ellipse(0, 0, 44 + R() * 30, 15 + R() * 8, 0, 0, TAU); x.fill(); x.restore(); } x.lineWidth = 8; x.lineCap = 'round'; for (let k = 0; k < 90; k++) { const px = -260 + R() * 2440, h = 40 + R() * 90; x.beginPath(); x.moveTo(X(px), H + 10); x.quadraticCurveTo(X(px + (R() - .5) * 30), H - h * .6, X(px + (R() - .5) * 70), H - h); x.stroke(); } },
]);
const LAD = {
  night: { sky: ['#070d26', '#182a5e'], layers: ['#6f8cc8', '#4c6aa8', '#38548f', '#161f47', '#060a1c'], fig: { 3: '#0d1433', 2: '#8fa6dc' }, light: 'rgba(255,214,150,1)', rim: 'rgba(255,224,170,.95)', glow: .85, blur: [3, 2, 1.2, 0, 2.6] },
  dawn: { sky: ['#f0b877', '#f9e6bb'], layers: ['#dba56f', '#bd7d50', '#cf9b6b', '#55291a', '#1c0d07'], fig: { 3: '#3a1a10', 2: '#f6d7a0' }, light: 'rgba(255,244,205,1)', rim: 'rgba(255,246,214,.95)', glow: .95, blur: [3, 2, 1.2, 0, 2.6] },
  forest: { sky: ['#eebf82', '#f7e0b0'], layers: ['#cf9666', '#a2603c', '#7c4129', '#371809', '#180a05'], fig: { 3: '#2a1107', 1: '#8a4c2e' }, light: 'rgba(255,240,200,1)', rim: 'rgba(255,240,205,.95)', glow: .9, blur: [3, 1.6, 1, 0, 2.6] },
};
ladderOf(LAKE, 'night', LAD.night); ladderOf(LAKE, 'dawn', LAD.dawn); ladderOf(FOREST, 'forest', LAD.forest);
// ---------- cast ----------
const CAST = { Bh: { x: 180, kind: 'mace', s: .86, big: true }, Sa: { x: 465, kind: 'plain', s: .76 }, Na: { x: 745, kind: 'plain', s: .78 }, Ar: { x: 1025, kind: 'bow', s: .82 }, Yu: { x: 1335, kind: 'crown', s: .88 } };
const ORDER = ['Bh', 'Sa', 'Na', 'Ar', 'Yu'], CRANE_X = 1575, EV = [];
const T = { voice: M(2, 3), nFall: M(2, 5) + .15, sFall: ME(3, 0) - .7, aFall: ME(3, 1) + .05, bFall: ME(3, 2) + .05, yStop: M(4, 2) + .9, rise: M(5, 0) + .4, ans: [M(5, 3), M(5, 5), M(5, 7), M(5, 9)], stars: M(6, 2), choose: M(7, 1), pick: M(7, 3), reveal: M(8, 0) + .5, dawn0: M(8, 1), dawn1: M(8, 3), wake: M(8, 3) + 2.6, pull: M(9, 1), moral: M(9, 3) };
const walk = (t, t0, t1, x0, x1) => { const k = seg(t, t0, t1); return { x: lerp(x0, x1, k), walk: k > 0 && k < 1 ? k * (x1 - x0) / 52 : null }; };
function brother(id, t) {            // -> { x, walk, kneel, fall, raise, vis }
  const c = CAST[id], o = { x: c.x, walk: null, kneel: 0, fall: 0, raise: 0, vis: true, head: 0 };
  if (t < S[1]) {                     // the hook: a flash-forward
    const k = ORDER.indexOf(id);
    if (id === 'Yu') { Object.assign(o, walk(t, M(0, 2) - .2, ME(0, 2) - 1.2, -160, c.x)); o.vis = t > M(0, 2) - .2; return o; }
    Object.assign(o, walk(t, S[0] + .2 + (3 - k) * .12, ME(0, 0) - .2 + k * .1, -160 - (3 - k) * 150, c.x)); o.fall = eio(seg(t, M(0, 1) + .25 + k * .42, M(0, 1) + .75 + k * .42)); return o;
  }
  if (id === 'Na') { Object.assign(o, walk(t, S[2] + .2, ME(2, 1), -160, c.x)); o.vis = t > S[2] + .2; o.kneel = eio(seg(t, M(2, 2), M(2, 2) + .9)) * (1 - seg(t, T.nFall, T.nFall + .2)); o.head = -seg(t, T.voice, T.voice + .4) * (1 - seg(t, M(2, 4), M(2, 4) + .5)) * .5; o.fall = eio(seg(t, T.nFall, T.nFall + .55)); }
  if (id === 'Sa') { Object.assign(o, walk(t, S[3] + .1, T.sFall - .5, -160, c.x)); o.vis = t > S[3] + .1; o.kneel = eio(seg(t, T.sFall - .5, T.sFall)) * (1 - seg(t, T.sFall, T.sFall + .2)); o.fall = eio(seg(t, T.sFall, T.sFall + .55)); }
  if (id === 'Ar') { Object.assign(o, walk(t, M(3, 1) - .5, T.aFall - .5, -160, c.x)); o.vis = t > M(3, 1) - .5; o.kneel = eio(seg(t, T.aFall - .5, T.aFall)) * (1 - seg(t, T.aFall, T.aFall + .2)); o.fall = eio(seg(t, T.aFall, T.aFall + .55)); }
  if (id === 'Bh') { Object.assign(o, walk(t, M(3, 2) - .7, T.bFall - .5, -160, c.x)); o.vis = t > M(3, 2) - .7; o.kneel = eio(seg(t, T.bFall - .5, T.bFall)) * (1 - seg(t, T.bFall, T.bFall + .2)); o.fall = eio(seg(t, T.bFall, T.bFall + .55)); }
  if (id === 'Yu') { Object.assign(o, walk(t, S[4] + .2, ME(4, 0) - .6, -160, c.x)); o.vis = t > S[4] + .2; o.kneel = eio(seg(t, M(4, 1), M(4, 1) + .8)) * .7 * (1 - eio(seg(t, T.yStop, T.yStop + .7)));
    const g = tt => Math.sin(seg(t, tt, tt + 1.3) * Math.PI); o.raise = Math.max(eio(seg(t, M(4, 3), M(4, 3) + .5)) * (1 - seg(t, ME(4, 3), ME(4, 3) + .6)) * .7, ...T.ans.map(g).map(v => v * .6), g(M(6, 2)) * .5, eio(seg(t, T.pick, T.pick + .6)) * (1 - seg(t, ME(7, 5), ME(7, 5) + .6)) * .8); return o; }
  const wk = ORDER.indexOf(id); o.fall *= 1 - eio(seg(t, T.wake + wk * .45, T.wake + wk * .45 + .9)); return o;
}
['nFall', 'sFall', 'aFall', 'bFall'].forEach(k => EV.push({ t: T[k] + .4, type: 'fall' })); for (let k = 0; k < 4; k++) EV.push({ t: M(0, 1) + .65 + k * .42, type: 'fall', g: .7 });
EV.push({ t: T.voice, type: 'voice' }, { t: M(0, 3), type: 'voice', g: .6 }, { t: M(4, 2), type: 'voice', g: .8 }, { t: T.rise, type: 'rise' }, ...T.ans.map(t => ({ t, type: 'strip' })), { t: T.pick, type: 'chime' }, { t: T.reveal, type: 'rise' }, { t: T.dawn0, type: 'dawn' }, { t: T.pull, type: 'pull' }, { t: T.moral, type: 'strip' }, { t: S[1], type: 'cut' }, { t: S[2], type: 'cut' });
// ---------- scene drawing ----------
const buf = mk(), bx = buf.getContext('2d'), camDrift = t => Math.sin(t * .23) * 26 + Math.sin(t * .11 + 1) * 14;
function lake(c, t, key, camX) {
  const L = LAD[key], spirit = eio(seg(t, T.rise, T.rise + 1.6)) * (1 - eio(seg(t, T.pull + 1, T.pull + 3))), gold = eio(seg(t, T.reveal, T.reveal + 1.4)), hook = t < S[1];
  const voice = Math.max(Math.sin(seg(t, T.voice, ME(2, 3)) * Math.PI), Math.sin(seg(t, M(0, 3), ME(0, 3)) * Math.PI) * .7, Math.sin(seg(t, M(4, 2), M(4, 2) + 1.2) * Math.PI) * .8), st = seg(t, T.stars, T.stars + 2) * (key === 'night' ? 1 : 0);
  drawStack(c, LAKE, { key, L, camX, light: key === 'night' ? [1420, 250, 760] : [1300, 520, 1100],
    emitBack: e => { if (key === 'night') { e.fillStyle = '#fff3d6'; e.beginPath(); e.arc(1420 - camX * .06, 250, 62, 0, TAU); e.fill(); const R = mulberry(31); for (let k = 0; k < 70; k++) { const a = .25 + R() * .5 + st * .5 * (.6 + .4 * Math.sin(t * 2 + k)); e.fillStyle = `rgba(255,244,220,${Math.min(1, a) * .8})`; e.beginPath(); e.arc(R() * W, R() * 420, 1.2 + R() * 1.8 + st * 1.2, 0, TAU); e.fill(); } } else { e.fillStyle = '#fff6dc'; e.beginPath(); e.arc(1300 - camX * .06, 560, 62, 0, TAU); e.fill(); } },
    dyn: { 2: c2 => { if (spirit > 0 && !hook) yaksha(c2, CRANE_X + 30, 800, 1.02, spirit, { sway: Math.sin(t * .8), arms: .25 + .2 * Math.sin(t * .6) + gold * .3 }); },
      3: c3 => { for (const id of ORDER) { const o = brother(id, t); if (!o.vis) continue; const cs = CAST[id]; warrior(c3, o.x, bankY(o.x) + 6, cs.s, { dir: 1, walk: o.walk, kneel: o.kneel, fall: o.fall, raise: o.raise, head: o.head, kind: cs.kind, big: cs.big }); } if (spirit < .5 || hook) crane(c3, CRANE_X, bankY(CRANE_X) - 46, .9, { dir: -1, head: voice * .6 }); } },
    emitAt: { 2: e => { const R = mulberry(41); for (let k = 0; k < 60; k++) { const px = -200 + R() * 2300, py = 706 + R() * 110, a = (.25 + .35 * Math.sin(t * (1 + R() * 2) + k)) * (.5 + voice * 1.2); e.fillStyle = key === 'night' ? `rgba(200,222,255,${clamp(a)})` : `rgba(255,240,200,${clamp(a)})`; e.fillRect(px, py, 30 + R() * 70, 2.4); }
        if (spirit > 0 && !hook) { const ax = CRANE_X + 30, g = e.createRadialGradient(ax, 420, 0, ax, 420, 430); g.addColorStop(0, gold > 0 ? `rgba(255,214,130,${(.3 * spirit + gold * .16) * (key === 'night' ? 1 : .45)})` : `rgba(170,150,255,${.3 * spirit})`); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(ax - 440, 0, 880, 860); e.fillStyle = gold > .5 ? '#fff0c0' : '#e8dcff'; for (const d of [-1, 1]) { e.beginPath(); e.ellipse(ax + d * 22 + Math.sin(t * .8) * 10, 800 - 548 * 1.02 * spirit, 9, 5, 0, 0, TAU); e.fill(); } } },
      3: e => { const ch = seg(t, T.choose, T.choose + .4) * (1 - seg(t, T.dawn0, T.dawn0 + 1)); if (ch > 0) { const sel = t < M(7, 2) ? ORDER[Math.floor((t - T.choose) * 2.2) % 4] : t < T.pick ? (Math.floor(t * 1.4) % 2 ? 'Ar' : 'Bh') : 'Na', px = CAST[sel].x + 120, g = e.createRadialGradient(px, 800, 0, px, 800, 190); g.addColorStop(0, `rgba(255,206,130,${.5 * ch})`); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(px - 200, 600, 400, 400); } } } });
}
function forest(c, t, camX) {
  drawStack(c, FOREST, { key: 'forest', L: LAD.forest, camX, light: [1000, 430, 900], emitBack: e => { e.fillStyle = '#fff3d0'; e.beginPath(); e.arc(1000 - camX * .06, 430, 80, 0, TAU); e.fill(); },
    dyn: { 1: c1 => { const k = seg(t, M(1, 2) - .4, M(1, 2) + 2.6); if (k > 0 && k < 1) deer(c1, lerp(-200, 2300, k), 800, 1.1, { dir: 1, leap: (k * 5) % 1 }); },
      3: c3 => { ORDER.slice().reverse().forEach((id, k) => { const cs = CAST[id], px = 380 + k * 170 + (t - S[1]) * 46; warrior(c3, px, 884 + Math.sin(px * .004) * 14, cs.s, { dir: 1, walk: (t - S[1]) * 4.2 + k * 1.3, kind: cs.kind, big: cs.big }); }); } } });
}
// ---------- paper strips, subtitles ----------
function strip(c, x, y, text, size, k, o = {}) { if (k <= 0) return; c.save(); c.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = c.measureText(text).width, w = tw + 56, h = size * 1.5; const x0 = o.center ? x - w / 2 : x; c.beginPath(); c.rect(x0 - 10, y - h, (w + 20) * eo(k), h * 2); c.clip(); c.shadowColor = 'rgba(0,0,10,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = o.bg || '#f1dfb9'; c.fillRect(x0, y - h / 2, w, h); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, y - h / 2, w, 3); c.fillStyle = o.fg || '#1a1230'; c.textBaseline = 'middle'; c.fillText(text, x0 + 28, y + 2); c.restore(); }
const QA = [['Heavier than the earth?', 'A mother.'], ['Higher than the sky?', 'A father.'], ['Faster than the wind?', 'The mind.'], ['More numerous than grass?', 'Our thoughts.']];
const split = s => { if (s.length <= 34) return [s]; const mid = s.length / 2; let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) && (/[,.:;]/.test(s[i - 1]) || best < 0 || !/[,.:;]/.test(s[best - 1]))) best = i; const a = s.slice(0, best), b = s.slice(best + 1); return [...split(a), ...split(b)]; };
const CUES = []; META.forEach((m, i) => m.marks.forEach((mk_, j) => { if (!mk_.cap) return; const parts = split(mk_.cap), tot = parts.reduce((a, p) => a + p.length, 0); let a = S[i] + mk_.start; parts.forEach((p, k) => { const d = (mk_.end - mk_.start) * p.length / tot; CUES.push({ a, b: k === parts.length - 1 ? a + d + .4 : a + d, s: p.replace(/\*/g, ''), words: capWords(p) }); a += d; }); }));
function subs(c, t) { const q = CUES.find(q => t >= q.a - .08 && t < q.b); if (!q) return; const k = Math.min(seg(t, q.a - .08, q.a + .12), 1 - seg(t, q.b - .12, q.b)); c.save(); c.globalAlpha = k; c.font = '600 88px "Crimson Text"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(q.s).width; const g = c.createLinearGradient(W / 2 - tw / 2 - 120, 0, W / 2 + tw / 2 + 120, 0); g.addColorStop(0, 'rgba(0,0,8,0)'); g.addColorStop(.18, 'rgba(0,0,8,.5)'); g.addColorStop(.82, 'rgba(0,0,8,.5)'); g.addColorStop(1, 'rgba(0,0,8,0)'); c.fillStyle = g; c.fillRect(W / 2 - tw / 2 - 120, 940, tw + 240, 128); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.shadowOffsetY = 2; capDraw(c, q.words, W / 2, 1004, { font: '600 88px "Crimson Text"', fill: '#fbeed2', hi: '#ffd23a' }); c.restore(); }
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = T;
// ---------- render ----------
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  const pull = eio(seg(t, T.pull, T.pull + 4)), dolly = eio(seg(t, S[6] + .3, M(6, 2))) * (1 - eio(seg(t, S[7] - .2, S[7] + 1.6))), slowOut = seg(t, M(3, 3), S[4]) * (1 - seg(t, S[4], S[4] + .01));
  const z = (1 + dolly * .26 + .05 * (1 - slowOut) * (t >= S[2] && t < S[4] ? 1 : 0)) * lerp(1, .6, pull), fx = lerp(W / 2, 1380, dolly), fy = lerp(H / 2, 640, dolly) - pull * 40;
  const camX = camDrift(t) * (1 - pull) + (t >= S[1] && t < S[2] ? (t - S[1]) * 10 - 60 : 0);
  const inForest = t >= S[1] - .45 && t < S[2] + .45, fk = Math.min(seg(t, S[1] - .45, S[1] + .45), 1 - seg(t, S[2] - .45, S[2] + .45));
  const dawn = eio(seg(t, T.dawn0, T.dawn1 + 1.5));
  if (pull > 0) { ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * .62, 100, W / 2, H * .62, 900); g.addColorStop(0, 'rgba(120,80,40,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.setTransform(z, 0, 0, z, fx - fx * z, fy - fy * z);
  if (pull > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); }
  if (fk < 1) { lake(ctx, t, dawn >= 1 ? 'dawn' : 'night', camX); if (dawn > 0 && dawn < 1) { bx.setTransform(1, 0, 0, 1, 0, 0); lake(bx, t, 'dawn', camX); ctx.globalAlpha = dawn; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; } }
  if (inForest && fk > 0) { if (fk >= 1) forest(ctx, t, camX); else { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; forest(bx, t, camX); ctx.globalAlpha = fk; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; } }
  bloom(ctx);
  ctx.setTransform(z, 0, 0, z, fx - fx * z, fy - fy * z);
  if (pull > 0) { ctx.restore(); ctx.lineWidth = 64; ctx.strokeStyle = '#2a170c'; ctx.strokeRect(-32, -32, W + 64, H + 64); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,200,140,.28)'; ctx.strokeRect(-3, -3, W + 6, H + 6); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(-64, -64, W + 128, H + 128); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pull <= 0) finish(ctx);
  // paper words
  strip(ctx, 96, 110, 'Yudhishthira and the Yaksha', 46, seg(t, S[1] + .4, S[1] + 1) * (1 - seg(t, S[1] + 5.5, S[1] + 6)), {}); strip(ctx, 96, 182, 'from the Mahabharata', 32, seg(t, S[1] + .8, S[1] + 1.4) * (1 - seg(t, S[1] + 5.5, S[1] + 6)), { w: 'italic 400' });
  if (!window.NOSUB) QA.forEach(([q, a], k) => { const out = 1 - seg(t, S[6] - .5, S[6]); strip(ctx, 110, 150 + k * 104, q + '  ' + a, 44, seg(t, T.ans[k], T.ans[k] + .45) * out); });
  strip(ctx, W / 2, 965, 'When you are most thirsty, pause.', 54, seg(t, T.moral, T.moral + .6), { center: true });
  if (!window.NOSUB) subs(ctx, t);
  const f = Math.max(1 - seg(t, 0, .6), seg(t, DUR - .7, DUR - .05)); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
};
window.render(0); window.READY = true;
