// "The Tortoise and the Geese" — a Panchatantra fable as four woodblock prints. Engine: lemo-opuscar ukiyo-e print.js (MIT).
import { clamp, lerp, seg, ss, eio, eo, hash, TAU } from './lib.js';
import { W, H, FR, PAL, TX, mk, buildTextures, inkify, stampLayer, drawSeal, line, smooth } from './print.js';
import { VIEWS } from './views.js';
import { goose, tortoise, child, stick } from './figs.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const META = await (await fetch('meta.json')).json();
await Promise.all(['600 40px "Crimson Text"', '400 40px "Crimson Text"', 'italic 400 40px "Crimson Text"'].map(f => document.fonts.load(f, 'Aa')));
buildTextures();
const FPS = 24, NS = META.length, S = []; { let f = 0; for (const m of META) { S.push(f / FPS); f += m.frames; } S.push(f / FPS); }
const DUR = S[NS], M = (i, j) => S[i] + META[i].marks[j].start, ME = (i, j) => S[i] + META[i].marks[j].end, q8 = t => Math.floor(t * 8) / 8;
// ---- static sheets: colour blocks (misregistered) + key block + mist + fibres ----
const REG = [[0, 0], [2.2, -1.3], [-1.8, 1.9], [1.5, 2.2]];
function buildBlocks(v, vi) {
  const blocks = v.order.map(b => { const c = mk(), x = c.getContext('2d'); x.save(); x.beginPath(); x.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); x.clip(); for (const i of v.items) if (i.b === b && i.fill) i.fill(x); x.restore(); const hk = hash(vi * 7.3 + b); return inkify(c, { speck: .3, grain: b === 0 ? .2 : .13, gx: hk * 300 - 150, baren: b === 0 ? .36 : .16, bx: (hk - .5) * 200, by: (hash(hk) - .5) * 200 }); });
  const key = mk(), kx = key.getContext('2d'); kx.save(); kx.beginPath(); kx.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); kx.clip(); for (const i of v.items) if (i.key) i.key(kx); kx.restore(); inkify(key, { speck: .22 });
  const mist = mk(), mx = mist.getContext('2d'); mx.save(); mx.beginPath(); mx.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); mx.clip(); for (const i of v.items) if (i.mist) i.mist(mx); mx.restore();
  return { blocks, key, mist };
}
function border(x) { x.strokeStyle = PAL.sumi; x.lineWidth = 5; x.strokeRect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); x.lineWidth = 1.6; x.strokeRect(FR.x0 + 9, FR.y0 + 9, FR.x1 - FR.x0 - 18, FR.y1 - FR.y0 - 18); }
const SHEET = VIEWS.map(buildBlocks).map(b => { const c = mk(), x = c.getContext('2d'); x.drawImage(TX.paper, 0, 0); b.blocks.forEach((bc, k) => stampLayer(x, bc, 1, REG[k])); x.drawImage(b.mist, 0, 0); stampLayer(x, b.key, 1, [0, 0]); x.drawImage(TX.fiber, 0, 0); border(x); return c; });
// ---- the sheets sit side by side on the mount; the camera slides from one to the next ----
const GAP = 150, cell = i => [i * (W + GAP), 0];
const mount = (() => { const c = mk(512, 512), x = c.getContext('2d'); x.fillStyle = PAL.mount; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${hash(i) > .5 ? '90,70,40' : '240,225,190'},${.04 + hash(i * 3.1) * .08})`; x.fillRect(hash(i * 1.7) * 512, hash(i * 2.3) * 512, 1 + hash(i * 5) * 14, 1); } return c; })();
// ---- times ----
const T = { pull: M(0, 1) - .2, lake: M(1, 0), geese: M(1, 1), say: M(1, 2), bite: M(1, 2) + 1.25, up: M(2, 0), look: M(2, 1), quiet: M(2, 2), speak: M(2, 3), drop: M(2, 3) + .5, fell: M(2, 4), moral: M(3, 0), question: M(3, 1), end: ME(3, 1) };
const EV = [{ t: 0, type: 'flap' }, { t: T.pull, type: 'flap' }, { t: T.geese, type: 'flap' }, { t: T.geese + .9, type: 'land' }, { t: T.bite, type: 'bite' }, { t: T.up - .1, type: 'flap' }, { t: T.up + .7, type: 'flap' }, { t: T.drop, type: 'fall' }, { t: T.drop + 1.2, type: 'leaves' }, { t: T.moral, type: 'stamp' }, { t: T.question, type: 'stamp' }];
for (let i = 1; i < NS; i++) EV.push({ t: S[i] - .3, type: 'slide' });
// ---- camera: keyframes per sheet in sheet coordinates [t, x, y, zoom], eased between keys ----
const KEYS = [
  [[0, 585, 1010, 1.75], [T.pull, 585, 990, 1.68], [T.pull + .7, 540, 960, 1.0], [S[1], 540, 950, 1.04]],
  [[S[1], 390, 1130, 1.5], [T.geese - .25, 400, 1125, 1.45], [T.geese + .45, 540, 960, 1.0], [T.say - .2, 540, 960, 1.02], [T.say + .5, 480, 1110, 1.38], [S[2], 470, 1105, 1.42]],
  [[S[2], 540, 960, 1.0], [T.look - .35, 540, 960, 1.03], [T.look + .15, 540, 1190, 1.55], [T.quiet - .2, 540, 1185, 1.6], [T.quiet + .45, 628, 700, 1.85], [T.drop + .1, 628, 705, 1.92], [T.drop + .7, 540, 960, 1.0], [S[3], 540, 960, 1.0]],
  [[S[3], 540, 1000, 1.1], [DUR, 540, 960, 1.0]],
];
function camIn(i, t) { const k = KEYS[i]; if (t <= k[0][0]) return k[0].slice(1); for (let j = 0; j < k.length - 1; j++) if (t < k[j + 1][0]) { const e = eio(seg(t, k[j][0], k[j + 1][0])); return [1, 2, 3].map(q => lerp(k[j][q], k[j + 1][q], e)); } return k[k.length - 1].slice(1); }
function camAt(t) {
  let i = 0; while (i < NS - 1 && t >= S[i + 1] - .3) i++;
  let [fx, fy, z] = camIn(i, t); const [ox, oy] = cell(i); let x = ox + fx, y = oy + fy;
  if (i > 0 && t < S[i] + .3) { const [px, py] = cell(i - 1), p = camIn(i - 1, S[i] - .3), a = camIn(i, S[i] + .3), e = eio(seg(t, S[i] - .3, S[i] + .3)); x = lerp(px + p[0], ox + a[0], e); y = lerp(py + p[1], oy + a[1], e); z = lerp(p[2], a[2], e) * (1 - Math.sin(e * Math.PI) * .1); }
  return { x, y, z };
}
// ---- live figures, per sheet (sheet coordinates) ----
// the two geese, the stick and the hanging tortoise as one group. o: tort (false = no tortoise), mouth, look, lift
function flyers(x, ox, oy, g, t, o = {}) {
  const s = q8(t), bob = Math.sin(s * 2.4) * 10 - (o.lift || 0), fa = Math.sin(s * 8.5), fb = Math.sin(s * 8.5 + 1.3);
  x.save(); x.translate(ox, oy); x.scale(g, g);
  stick(x, 300, 706 + bob, 870, 706 + bob);
  if (o.tort !== false) tortoise(x, 585, 706 + bob, 1.8, { byMouth: true, rot: -1.12 + Math.sin(s * 2.4 + 1) * .05, kick: s * 5, mouth: o.mouth || 0, look: o.look || 0 });
  goose(x, 190, 500 + bob, 1.7, { flap: fa, carry: true }); goose(x, 640, 500 + bob, 1.7, { flap: fb, carry: true });
  x.restore();
}
function clouds(x, t, rows, sp = 1) { x.save(); x.fillStyle = PAL.paper; rows.forEach(([cy, w, h, v, ph], k) => { const cx = ((ph - t * v * sp) % 1900 + 1900) % 1900 - 400; x.globalAlpha = .93; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); x.fill(); x.beginPath(); x.roundRect(cx - w * .2, cy - h * 1.15, w * .62, h, h / 2); x.fill(); }); x.restore(); }
const LIVE = [
  (x, t) => { clouds(x, t, [[330, 520, 60, 150, 300], [640, 420, 50, 210, 1300], [1010, 600, 64, 260, 900], [1300, 480, 54, 190, 100], [1500, 640, 60, 300, 1500]]); flyers(x, 0, 0, 1, t, { look: Math.sin(t * 1.4) * .6 }); },
  (x, t) => { const s = q8(t), arr = eo(seg(t, T.geese - .1, T.geese + .9)), down = arr >= 1, talk = t > T.say && t < ME(1, 2) ? Math.abs(Math.sin(s * 11)) : 0, bit = ss(seg(t, T.bite - .25, T.bite + .15)), put = ss(seg(t, T.geese + 1.0, T.geese + 1.6));
    const gb = [lerp(1500, 955, arr), lerp(520, 985, arr)], ga = [lerp(1420, 850, arr), lerp(640, 1128, arr)];
    if (t > T.geese - .1) goose(x, gb[0], gb[1], 1.3, down ? { dir: -1, stand: true, bowed: .2 } : { dir: -1, flap: Math.sin(s * 9) });
    tortoise(x, 255, 1206, 2.0, { droop: (1 - ss(seg(t, T.geese, T.geese + .5))) * .8 + bit * .15, kick: null, mouth: bit > .5 ? 0 : seg(t, T.say + .9, T.bite - .25) * .9, look: 0 });
    if (t > T.geese - .1) { const bx = gb[0] - 1.3 * 126, by = gb[1] - 1.3 * 48, sx0 = lerp(bx - 150, 380, put), sy0 = lerp(by, 1292, put), sx1 = lerp(bx + 150, 690, put), sy1 = lerp(by, 1292, put); stick(x, lerp(sx0, 470, bit), lerp(sy0, 1166, bit), lerp(sx1, 725, bit), lerp(sy1, 1166, bit)); }
    if (t > T.geese - .1) goose(x, ga[0], ga[1], 1.7, down ? { dir: -1, stand: true, talk, bowed: talk ? .12 : 0 } : { dir: -1, flap: Math.sin(s * 9 + 1) }); },
  (x, t) => { const s = q8(t), inn = eo(seg(t, S[2] - .4, T.up + 1.5)), seen = t > T.look - .25, dropped = t >= T.drop, k = seg(t, T.drop, T.drop + 1.25), gasp = t > T.drop + .2;
    clouds(x, t, [[300, 460, 54, 70, 500], [700, 380, 46, 50, 1500]], 1);
    flyers(x, lerp(-860, 160, inn), 40, .8, t, { tort: !dropped, lift: dropped ? eo(seg(t, T.drop, T.drop + .5)) * 34 : 0, mouth: t > T.speak - .05 ? .5 + .5 * Math.abs(Math.sin(s * 12)) : 0, look: t > T.look ? 1 : 0 });
    if (dropped && k < 1) { x.save(); x.globalAlpha = 1 - seg(k, .8, 1); tortoise(x, 628 + k * 150, 800 + k * k * 370, lerp(1.44, .5, eo(k)), { rot: -1.12 + k * 5.2, kick: s * 14, mouth: 1 }); x.restore(); }
    const pf = seg(t, T.drop + 1.2, T.drop + 2.0); if (pf > 0 && pf < 1) { x.save(); x.globalAlpha = 1 - pf; for (let i = 0; i < 7; i++) { const a = -Math.PI * (.1 + .8 * i / 6), r = 20 + eo(pf) * (50 + (i % 3) * 22); x.beginPath(); x.ellipse(778 + Math.cos(a) * r, 1160 + Math.sin(a) * r, 9, 5, a, 0, TAU); x.fillStyle = PAL.greenL; x.fill(); x.lineWidth = 2; x.strokeStyle = PAL.sumi; x.stroke(); } x.restore(); }
    [[330, 1348, 2.0, PAL.beni, 1.15, 0], [540, 1362, 2.25, PAL.ai, 1.3, 1], [745, 1346, 1.9, PAL.ochre, 1.0, 2]].forEach(([cx, cy, sc, col, a, i]) => child(x, cx, cy, sc, { col, dir: i === 2 ? -1 : 1, arm: seen && !gasp ? a + Math.sin(s * 6 + i) * .12 : null, jump: seen && !gasp ? Math.abs(Math.sin(s * 7 + i * 1.3)) * 22 : 0, mouth: seen })); },
  (x, t) => { const s = q8(t); goose(x, 225, 1150, 2.2, { stand: true, bowed: .55 + Math.sin(s * .8) * .05 }); goose(x, 860, 1165, 2.0, { dir: -1, stand: true, bowed: .7 }); stick(x, 430, 1352, 660, 1346); },
];
// ---- slips, seal, captions ----
function slip(x, cx, cy, lines, size, k, o = {}) { if (k <= 0) return; x.save(); x.font = `${o.w || 600} ${size}px "Crimson Text"`; const tw = o.words ? x.measureText(o.words.map(w => w.w).join(' ')).width : Math.max(...lines.map(l => x.measureText(l).width)), w = tw + 70 + (o.seal ? 46 : 0), h = lines.length * size * 1.22 + 34, x0 = cx - w / 2, y0 = cy - h / 2 + (1 - k) * 14;
  x.globalAlpha = clamp(k * 1.4); x.fillStyle = '#f3e7c6'; x.fillRect(x0, y0, w, h); x.strokeStyle = PAL.sumi; x.lineWidth = 3.4; x.strokeRect(x0, y0, w, h); x.lineWidth = 1.3; x.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12);
  x.fillStyle = PAL.sumi; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => o.words ? capDraw(x, o.words, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61, { font: x.font, fill: PAL.sumi, hi: '#b3261e' }) : x.fillText(l, cx + (o.seal ? 22 : 0), y0 + 17 + size * .61 + i * size * 1.22));
  if (o.seal) { x.globalAlpha = 1; drawSeal(x, 'M', x0 + 36, y0 + h / 2, 34, k, { normal: true, seed: 3 }); } x.restore(); }
const LABEL = '1 WORD';   // shown at the top for the whole Short
const CUES = []; META.forEach((m, i) => CUES.push(...capCues(m.marks, S[i], 15)));
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR; window.S = S; window.T = T; window.CUES = CUES.map(c => ({ a: c.a, b: c.b, s: c.words.map(w => w.w).join(' ') }));
// ---- render ----
window.render = function (t) {
  const C = camAt(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = ctx.createPattern(mount, 'repeat'); ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < NS; i++) {
    const [ox, oy] = cell(i), sx = (ox - C.x) * C.z + W / 2, sy = (oy - C.y) * C.z + H / 2;
    if (sx > W || sy > H || sx + W * C.z < 0 || sy + H * C.z < 0) continue;
    ctx.setTransform(C.z, 0, 0, C.z, sx, sy);
    ctx.shadowColor = 'rgba(60,40,20,.35)'; ctx.shadowBlur = 24 * C.z; ctx.shadowOffsetY = 8 * C.z; ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H); ctx.shadowColor = 'transparent';
    ctx.drawImage(SHEET[i], 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(FR.x0 + 10, FR.y0 + 10, FR.x1 - FR.x0 - 20, FR.y1 - FR.y0 - 20); ctx.clip(); LIVE[i](ctx, clamp(t, S[i] - .4, i < NS - 1 ? S[i + 1] + .4 : DUR)); ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const c = capAt(CUES, t); if (c) slip(ctx, W / 2, 1446, [''], 100, eo(seg(t, c.a - .04, c.a + .12)), { seal: true, words: c.words });
  topLabel(ctx, LABEL, W / 2, 190, { font: '600 56px "Crimson Text"', bg: '#f3e7c6', fg: '#b3261e', edge: PAL.sumi, edgeW: 3, r: 2, h: 84 });
  slip(ctx, W / 2, 292, ['a tale from the Panchatantra'], 36, Math.min(1, seg(t, S[1] - .35, S[1] - .7) ), { w: 'italic 400' });   // the title slip sits small under the label while the hook plays
  slip(ctx, W / 2, 610, ['Think before you speak.'], 78, eo(seg(t, T.moral + .2, T.moral + .55))); slip(ctx, W / 2, 760, ['When is silence', 'your best answer?'], 66, eo(seg(t, T.question, T.question + .35)));
  if (t > T.question) drawSeal(ctx, 'M', 846, 890, 70, seg(t, T.question + .45, T.question + .75), { normal: true, seed: 3 });
  const out = seg(t, DUR - .5, DUR); if (out > 0) { ctx.fillStyle = `rgba(243,231,198,${ss(out) * .92})`; ctx.fillRect(0, 0, W, H); }   // the landing: the picture eases to warm paper
};
window.render(0); window.READY = true;
