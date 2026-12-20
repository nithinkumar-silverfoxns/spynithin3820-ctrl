// node render.js — renders the 15-minute 1920x1080 picture in parallel segments, then joins them into out/silent.mp4
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'); const os = require('os'); const path = require('path');
(async () => {
  const HERE = __dirname, OUT = path.join(HERE, 'out'), SEG = path.join(OUT, 'segs'); fs.mkdirSync(SEG, { recursive: true });
  const fps = 30, total = 900, F = total * fps, N = Math.max(1, Math.min(4, os.cpus().length));
  const per = Math.ceil(F / N), ranges = []; for (let k = 0; k < N; k++) ranges.push([k * per, Math.min(F, (k + 1) * per)]);
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  await Promise.all(ranges.map(async ([a, b], k) => {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on('pageerror', e => console.error('pageerror', k, e.message));
    await page.goto('file://' + path.join(HERE, 'index.html')); await page.evaluate(() => window.ready);
    const seg = path.join(SEG, `seg${k}.mp4`);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-an', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < b; f++) {
      const d = await page.evaluate(t => window.renderAt(t), f / fps);
      if (!ff.stdin.write(Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - a) % 1800 === 0) console.log('worker', k, 'frame', f, new Date().toTimeString().slice(0, 8));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await page.close(); console.log('segment done', k);
  }));
  await browser.close();
  const list = path.join(SEG, 'list.txt'); fs.writeFileSync(list, ranges.map((_, k) => `file '${path.join(SEG, `seg${k}.mp4`)}'`).join('\n'));
  await new Promise((res, rej) => { const c = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(OUT, 'silent.mp4')], { stdio: 'inherit' }); c.on('close', code => code === 0 ? res() : rej(new Error('concat ' + code))); });
  console.log('silent.mp4 done');
})();
