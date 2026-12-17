// Thumbnail: a clean frame (no captions) of the king kneeling beside his dog with the chariot waiting behind, and three words that do not repeat the title. node thumb.mjs -> thumb.png (1280 x 720)
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path'; import http from 'http'; import { execFileSync } from 'child_process';
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { const p = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TY[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html`); await p.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
await p.evaluate(async () => { await document.fonts.load('200px "Lilita One"', 'A'); window.NOSUB = true;
  const f = (g, tt, d, p) => { mtnBG(g, 0, { k: 1.0, glow: .8, gx: 1500, gy: 240 }); chariot(g, 1560, 800, .6, null);
    dog(g, { x: 330, y: 1010, s: 1.75, pose: 'sit', t: 0, wag: 0, look: .8, lookY: -.5, tongue: true }); hero(g, { kind: 'yudh', x: 860, y: 1030, s: 1.5, sit: true, flip: true, arms: { L: [-30, 150], R: [215, 80, 0, 40] }, face: { smile: .6, look: -.5, lookY: -.3, brow: .5 } });
    sparkles(g, [[1240, 300], [1820, 420]], .9, 30); LIGHTS = [{ type: 'r', x: 1500, y: 240, r: 2000, a: .8 }]; return { x: 960, y: 540, z: 1 }; };
  window.SHOTS.length = 0; window.SHOTS.push({ a: 0, b: 3.2, f, p: { a: 0 }, cam() { return { x: 960, y: 540, z: 1 }; } }); window.render(.9);
  const c = document.getElementById('c').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  [['HE SAID', 200, 210, '#ffffff'], ['NO', 440, 300, '#ffd23a']].forEach(([w, y, px, col]) => { c.font = `${px}px "Lilita One"`; c.strokeStyle = '#1d1033'; c.lineWidth = 44; c.strokeText(w, 1440, y); c.fillStyle = col; c.fillText(w, 1440, y); }); });
await p.screenshot({ path: 'thumb_full.png' }); await b.close(); server.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'thumb_full.png', '-vf', 'scale=1280:720:flags=lanczos', 'thumb.png']); console.log('thumb.png');
