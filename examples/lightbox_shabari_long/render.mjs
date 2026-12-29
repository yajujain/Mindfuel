import { chromium } from 'playwright-core'; import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import http from 'http';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
const server = http.createServer((q, r) => { const p = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TY[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port, FPS = 24, mode = process.argv[2];
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none', '--force-color-profile=srgb'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text().slice(0, 300)); }); page.on('pageerror', e => console.error('[pageerror]', e.message, (e.stack || '').split('\n')[1] || ''));
const t00 = Date.now(); await page.goto(`http://127.0.0.1:${port}/index.html`); await page.waitForFunction(() => window.READY === true, null, { timeout: 300000 }); console.log('ready', ((Date.now() - t00) / 1000).toFixed(1) + 's');
if (mode === 'stills') { fs.mkdirSync('stills', { recursive: true }); for (const ts of process.argv.slice(3)) { const t0 = Date.now(); await page.evaluate(t => window.render(t), parseFloat(ts)); await page.screenshot({ path: `stills/t_${ts}.jpg`, type: 'jpeg', quality: 88 }); console.log(ts, Date.now() - t0, 'ms'); } }
else if (mode === 'events') { const ev = await page.evaluate(() => ({ dur: window.DUR, ev: window.EV, S: window.S, T: window.T })); fs.writeFileSync('events.json', JSON.stringify(ev)); console.log('events', ev.ev.length, 'dur', ev.dur); }
else if (mode === 'video') { const a = Math.round(parseFloat(process.argv[3]) * FPS), b = Math.round(parseFloat(process.argv[4]) * FPS), out = process.argv[5], tmp = out.replace(/\.mp4$/, '.tmp.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', tmp]);
  for (let f = a; f < b; f++) { await page.evaluate(t => window.render(t), f / FPS); const buf = await page.screenshot({ type: 'jpeg', quality: 93 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if ((f - a) % 48 === 0) console.log(`${out} ${f - a}/${b - a} ${((Date.now() - t00) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code === 0) fs.renameSync(tmp, out); console.log(code === 0 ? 'ok ' + out : 'FAIL ' + out); }
await browser.close(); server.close();
