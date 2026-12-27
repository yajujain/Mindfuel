// Thumbnail: a clean frame (no captions) of Savitri facing Yama as the light leaves the noose, and two words that do not repeat the title. node thumb.mjs -> thumb.png (1280 x 720)
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path'; import http from 'http'; import { execFileSync } from 'child_process';
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { const p = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TY[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html`); await p.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
await p.evaluate(async () => { await document.fonts.load('200px "Lilita One"', 'A'); window.NOSUB = true;
  const f = (g, tt, d, p) => { duskBG(g, 0, { k: 1.25, cx: 960 }); rays(g, 1060, 620, 1800, 14, .2, 'rgba(255,250,210,.4)');
    const h = hero(g, { kind: 'savf', x: 560, y: 1340, s: 1.5, arms: { L: [-30, 190], R: [120, 30, 0, 20] }, face: { smile: .3, look: .8, lookY: -.2, brow: .6 } });
    const n = yama(g, { x: 1480, y: 1360, s: 1.7, flip: true, arms: { L: [-30, 190], R: [150, 30, 20, 20] }, open: .5, lit: 0, t: 0, face: { smile: .1, look: .7, lookY: .3, raise: .6, wide: .5 } });
    orb(g, 960, 700, 52, 0.4); LIGHTS = [{ type: 'r', x: 960, y: 600, r: 1700, a: .9 }]; return { x: 960, y: 540, z: 1 }; };
  window.SHOTS.length = 0; window.SHOTS.push({ a: 0, b: 3.2, f, p: { a: 0 }, cam() { return { x: 960, y: 540, z: 1 }; } }); window.render(.9);
  const c = document.getElementById('c').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  [['SHE', 170, 230, '#ffffff', 400], ['WON', 170, 230, '#ffd23a', 900]].forEach(([w, y, px, col, x]) => { c.font = `${px}px "Lilita One"`; c.strokeStyle = '#1d1033'; c.lineWidth = 44; c.strokeText(w, x, y); c.fillStyle = col; c.fillText(w, x, y); }); });
await p.screenshot({ path: 'thumb_full.png' }); await b.close(); server.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'thumb_full.png', '-vf', 'scale=1280:720:flags=lanczos', 'thumb.png']); console.log('thumb.png');
