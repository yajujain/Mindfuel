// A paper-cut lightbox drawn in Canvas2D: stacked flat sheets, a warm backlight, a rim of light on each top edge, soft shadows between sheets, bloom on the holes.
import { mulberry, TAU, clamp } from './lib.js';
export const W = 1080, H = 1920, LW = 1500, OX = (LW - W) / 2;
export const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const grain = (() => { const c = mk(512, 512), x = c.getContext('2d'), R = mulberry(7); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { x.strokeStyle = R() < .5 ? `rgba(255,255,255,${.05 + R() * .1})` : `rgba(0,0,0,${.05 + R() * .1})`; x.lineWidth = .6 + R(); const px = R() * 512, py = R() * 512, a = R() * TAU, l = 4 + R() * 16; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } return c; })();
const tint = (shape, col, withGrain) => { const c = mk(shape.width, shape.height), x = c.getContext('2d'); x.drawImage(shape, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); if (withGrain) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .16; x.fillStyle = x.createPattern(grain, 'repeat'); x.globalCompositeOperation = 'overlay'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; x.drawImage(shape, 0, 0); } return c; };
const blurred = (src, px, pad = 0) => { const c = mk(src.width, src.height), x = c.getContext('2d'); x.filter = `blur(${px}px)`; x.drawImage(src, 0, 0); return c; };
// shapes: array of functions (x) drawing an opaque silhouette on an LW x H canvas, far to near
export function makeStack(shapes) { return shapes.map(fn => { const c = mk(LW, H), x = c.getContext('2d'); x.fillStyle = '#000'; x.strokeStyle = '#000'; fn(x); return { shape: c, shadow: blurred(tint(c, 'rgba(2,4,14,1)'), 22), tints: {} }; }); }
export function ladderOf(stack, key, L) { stack.forEach((s, i) => { if (!s.tints[key]) { const body = tint(s.shape, L.layers[i], true); const rim = tint(s.shape, L.rim); s.tints[key] = { body: L.blur && L.blur[i] ? blurred(body, L.blur[i]) : body, rim: L.blur && L.blur[i] ? blurred(rim, L.blur[i]) : rim, ra: i === 4 ? .35 : 1 }; } }); }
const em = mk(), ex = em.getContext('2d');
export const PAR = [.12, .22, .34, .55, 1.0];
// draw one stack: o = { key, L (ladder), camX, light:[x,y,r], dyn: {i: fn(ctx, colour, rimColour)}, emit: fn(ex), alpha }
export function drawStack(ctx, stack, o) {
  const L = o.L, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, L.sky[0]); g.addColorStop(1, L.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const [lx, ly, lr] = o.light, bl = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr); bl.addColorStop(0, L.light); bl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = L.glow ?? .9; ctx.fillStyle = bl; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ex.clearRect(0, 0, W, H); if (o.emitBack) { o.emitBack(ex); ctx.drawImage(em, 0, 0); }
  stack.forEach((s, i) => {
    const ox = -OX - o.camX * PAR[i], t = s.tints[o.key];
    ctx.globalAlpha = .55; ctx.drawImage(s.shadow, ox, 16); ctx.globalAlpha = 1;
    ctx.globalAlpha = t.ra; ctx.drawImage(t.rim, ox, -3); ctx.globalAlpha = 1; ctx.drawImage(t.body, ox, 0);
    if (o.dyn && o.dyn[i]) { ctx.save(); ctx.translate(-o.camX * PAR[i], 0); ctx.shadowColor = 'rgba(2,4,14,.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 12; ctx.fillStyle = ctx.strokeStyle = L.rim; ctx.translate(0, -3); o.dyn[i](ctx); ctx.shadowColor = 'transparent'; ctx.translate(0, 3); ctx.fillStyle = ctx.strokeStyle = L.fig?.[i] || L.layers[i]; o.dyn[i](ctx); ctx.restore(); }
    if (i < 3) { const tr = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr * 1.25); tr.addColorStop(0, L.light); tr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = [.5, .34, .2][i] * (L.glow ?? .9); ctx.fillStyle = tr; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (o.emitAt && o.emitAt[i]) { ex.save(); ex.translate(-o.camX * PAR[i], 0); o.emitAt[i](ex); ex.restore(); }
  });
}
export function bloom(ctx) { ctx.save(); /* keeps the caller's transform, so the lights stay on the paper when the camera pulls out of the box */ ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(26px)'; ctx.globalAlpha = .9; ctx.drawImage(em, 0, 0); ctx.filter = 'blur(5px)'; ctx.globalAlpha = .9; ctx.drawImage(em, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = .75; ctx.drawImage(em, 0, 0); ctx.restore(); }
export const emCanvas = em;
const vig = (() => { const c = mk(), x = c.getContext('2d'), g = x.createRadialGradient(W / 2, H / 2, 560, W / 2, H / 2, 1270); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,6,.62)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = .08; x.globalCompositeOperation = 'overlay'; x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(0, 0, W, H); return c; })();
export function finish(ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(vig, 0, 0); ctx.restore(); }
