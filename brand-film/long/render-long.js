// node render-long.js <outdir> [theme ...]  — silent 60 s 1080p30 video per theme (audio is added by mux.sh)
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => {
  const out = path.resolve(process.argv[2] || 'out'); const themes = process.argv.slice(3).length ? process.argv.slice(3) : ['wifi', 'backup', 'social'];
  fs.mkdirSync(out, { recursive: true }); const fps = 30, DUR = 60;
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  await Promise.all(themes.map(async th => {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on('pageerror', e => console.error(th, 'pageerror', e.message));
    await page.goto('file://' + path.resolve(__dirname, 'index.html')); await page.evaluate(() => window.ready);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-an', path.join(out, th + '.silent.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < DUR * fps; f++) {
      const d = await page.evaluate(([th, t]) => window.renderAt(th, t), [th, f / fps]);
      if (!ff.stdin.write(Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await page.close(); console.log('rendered', th);
  }));
  await browser.close();
})();
