// Thumbnail: a clean frame (no captions) of the boy holding the hill on one hand, and two words that do not repeat the title. node thumb.mjs -> thumb.png (1280 x 720)
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path'; import http from 'http'; import { execFileSync } from 'child_process';
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { const p = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TY[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html`); await p.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
await p.evaluate(async () => { await document.fonts.load('200px "Lilita One"', 'A'); window.NOSUB = true;
  const f = (g, tt, d, p) => { stormBG(g, 0, { hy: 760 }); rain(g, .4, 110, { sd: 4, clip: P2(c => c.rect(-800, 420, 4000, 700)) }); hillG(g, 760, -57, 1.3, { lift: true });
    const gr = g.createRadialGradient(640, 560, 60, 640, 560, 1000); gr.addColorStop(0, 'rgba(255,240,180,.5)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(-400, 40, 2800, 1200);
    cow(g, { x: 1500, y: 1075, s: .8, flip: true, t: 0 }); kr(g, { x: 600, y: 1282, s: 1.5, halo: 1.45, arms: HOLD, face: { smile: .9, look: .4, lookY: -.2 } });
    LIGHTS = [{ type: 'r', x: 640, y: 480, r: 1500, a: .9 }]; return { x: 960, y: 420, z: 1 }; };
  window.SHOTS.length = 0; window.SHOTS.push({ a: 0, b: 3.2, f, p: { a: 0 }, cam() { return { x: 960, y: 420, z: 1 }; } }); window.render(.9);
  const c = document.getElementById('c').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  [['ONE', 330, 250, '#ffffff'], ['HAND', 580, 250, '#ffd23a']].forEach(([w, y, px, col]) => { c.font = `${px}px "Lilita One"`; c.strokeStyle = '#1d1033'; c.lineWidth = 44; c.strokeText(w, 1400, y); c.fillStyle = col; c.fillText(w, 1400, y); }); });
await p.screenshot({ path: 'thumb_full.png' }); await b.close(); server.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'thumb_full.png', '-vf', 'scale=1280:720:flags=lanczos', 'thumb.png']); console.log('thumb.png');
