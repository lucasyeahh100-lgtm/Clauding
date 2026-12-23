// node scripts/render-sprites.cjs : needs playwright + sharp; serves the repo through vite and renders tools/sprites.html
(async () => {
  const { chromium } = require('playwright'); const sharp = require('sharp'); const { createServer } = await import('vite'); const fs = require('fs');
  const srv = await createServer({ server: { port: 5199 }, logLevel: 'error' }); await srv.listen();
  const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.goto('http://localhost:5199/tools/sprites.html'); await p.waitForFunction('window.api');
  const buf = d => Buffer.from(d.split(',')[1], 'base64'), out = 'public/sprites/'; const only = process.argv[2];
  if (!only || only === 'team') { const W = 1280, H = 330, N = 12, C = 3; const f = await p.evaluate(([w, h, n]) => api.team(w, h, n), [W, H, N]);
    await sharp({ create: { width: W * C, height: H * Math.ceil(N / C), channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(f.map((d, i) => ({ input: buf(d), left: (i % C) * W, top: Math.floor(i / C) * H }))).webp({ quality: 82, alphaQuality: 90 }).toFile(out + 'team.webp'); }
  if (!only || only === 'deer') { const d = await p.evaluate(() => api.deer(520)); for (const k in d) await sharp(buf(d[k])).webp({ quality: 84 }).toFile(out + k + '.webp'); }
  if (!only || only === 'one') for (const [n, s, ry] of [['santa', 640, -0.35], ['snowman', 560, 0.3], ['elf', 560, 0.35], ['sleigh', 760, -0.5]]) await sharp(buf(await p.evaluate(a => api.one(...a), [n, s, ry]))).trim().webp({ quality: 86 }).toFile(out + n + '.webp');
  await b.close(); await srv.close(); console.log(fs.readdirSync(out).map(f => f + ' ' + fs.statSync(out + f).size).join('\n')); process.exit(0);
})();
