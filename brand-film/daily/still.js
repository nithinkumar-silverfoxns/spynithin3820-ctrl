const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const [out, ...specs] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.error('PAGEERR', e.message));
  for (const sp of specs) { const [sc, t] = sp.split(':');
    await p.goto('file://' + path.resolve(__dirname, 'index.html') + `?scene=${sc}`); await p.evaluate(() => window.ready);
    const d = await p.evaluate(([t, s]) => window.renderScene(t, s), [parseFloat(t), parseInt(sc)]);
    fs.writeFileSync(path.join(out, `s${sc}-${t}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
