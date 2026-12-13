// Thumbnail: a clean frame (no captions) of the boy on one leg in the forest, with three words that do not repeat the title. node thumb.mjs -> thumb.png (1280 x 720)
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path'; import http from 'http'; import { execFileSync } from 'child_process';
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { const p = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TY[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html`); await p.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
await p.evaluate(async () => { await document.fonts.load('200px "Lilita One"', 'A'); window.NOSUB = true;
  const f = (g, tt, d, p) => { forestBG(g, 0, { k: 1.25, cx: 300, trees: [[-560, 1.5, 2], [-60, 1.6, 3], [1160, 1.45, 4], [1990, 1.75, 6], [2480, 1.5, 7]] }); rays(g, 520, 420, 1500, 14, .2, 'rgba(255,250,200,.4)'); boy(g, { x: 520, y: 1030, s: 1.16, oneLeg: true, arms: UP, face: { smile: .1, closed: true, brow: .3 } }); sparkles(g, [[170, 330], [900, 250], [860, 760]], .9, 30); LIGHTS = [SUNL]; return { x: 960, y: 540, z: 1 }; };
  window.SHOTS.length = 0; window.SHOTS.push({ a: 0, b: 3.2, f, p: { a: 0 }, cam() { return { x: 960, y: 540, z: 1 }; } }); window.render(.9);
  const c = document.getElementById('c').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  [['THE GODS', 270, 190, '#ffffff'], ['BEGGED', 500, 250, '#ffd23a'], ['HIM', 740, 250, '#ffd23a']].forEach(([w, y, px, col]) => { c.font = `${px}px "Lilita One"`; c.strokeStyle = '#1d1033'; c.lineWidth = 44; c.strokeText(w, 1400, y); c.fillStyle = col; c.fillText(w, 1400, y); }); });
await p.screenshot({ path: 'thumb_full.png' }); await b.close(); server.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'thumb_full.png', '-vf', 'scale=1280:720:flags=lanczos', 'thumb.png']); console.log('thumb.png');
