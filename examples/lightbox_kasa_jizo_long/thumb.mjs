import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path'; import http from 'http';
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { const p = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TY[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html`); await p.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
await p.evaluate(t => { window.NOSUB = true; window.render(t); }, parseFloat(process.argv[2])); await p.screenshot({ path: 'thumb_base.png' }); await b.close(); server.close();
