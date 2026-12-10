// Thumbnail: a clean frame (no captions) of the half-golden mongoose beside the king's gold, with three words that do not repeat the title. node thumb.mjs -> thumb.png (1280 x 720)
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path'; import http from 'http'; import { execFileSync } from 'child_process';
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { const p = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TY[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html`); await p.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
await p.evaluate(async () => { await document.fonts.load('200px "Lilita One"', 'A'); window.NOSUB = true;
  const P = { a: 0, pose: 'up', s: 1.9, x: 560, y: 1120, heap: 1560, spark: [[980, 170], [1820, 520], [1240, 880]], face: { look: .9, lookY: .2, smile: .5, brow: -.3 }, arm: [70, 20], c0: [960, 540, 1], c1: [960, 540, 1] };
  window.SHOTS.length = 0; window.SHOTS.push({ a: 0, b: 3.2, f: shMong, p: P, cam() { return { x: 960, y: 540, z: 1 }; } }); window.render(.9);
  const c = document.getElementById('c').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  [['ONLY', 250, 210, '#ffffff'], ['HALF', 480, 250, '#ffd23a'], ['GOLD?', 740, 250, '#ffd23a']].forEach(([w, y, px, col]) => { c.font = `${px}px "Lilita One"`; c.strokeStyle = '#1d1033'; c.lineWidth = 44; c.strokeText(w, 1380, y); c.fillStyle = col; c.fillText(w, 1380, y); }); });
await p.screenshot({ path: 'thumb_full.png' }); await b.close(); server.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'thumb_full.png', '-vf', 'scale=1280:720:flags=lanczos', 'thumb.png']); console.log('thumb.png');
