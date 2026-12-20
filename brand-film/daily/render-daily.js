// node render-daily.js <outdir>  — renders the three 15 s concept films at 1920x1080, 30 fps, with an ambient bed.
const { chromium } = require('playwright'); const { execFileSync, spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => {
  const out = path.resolve(process.argv[2] || '.'); fs.mkdirSync(out, { recursive: true });
  const tmp = path.join(out, '.tmp'); fs.mkdirSync(tmp, { recursive: true });
  const fps = 30, DUR = 15, names = { 1: 'silverfoxns-tip-1-password', 2: 'silverfoxns-tip-2-phishing', 3: 'silverfoxns-tip-3-updates' };
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const sc of [1, 2, 3]) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on('pageerror', e => console.error('pageerror', e.message));
    await page.goto('file://' + path.resolve(__dirname, 'index.html') + `?scene=${sc}`); await page.evaluate(() => window.ready);
    const video = path.join(tmp, `v${sc}.mp4`);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', video], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < DUR * fps; f++) {
      const d = await page.evaluate(([t, s]) => window.renderScene(t, s), [f / fps, sc]);
      if (!ff.stdin.write(Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await page.close();
    // ambient bed: two detuned tones with a slow swell, faded in and out
    const mp4 = path.join(out, names[sc] + '.mp4');
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', video, '-f', 'lavfi', '-i', `aevalsrc=0.16*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.25*t))+0.10*sin(2*PI*165*t)+0.05*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.5*t)):s=48000:d=${DUR}`,
      '-af', `afade=t=in:d=0.8,afade=t=out:st=${DUR - 1}:d=1,loudnorm=I=-18:TP=-2`, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]);
    console.log('wrote', mp4);
  }
  await browser.close(); fs.rmSync(tmp, { recursive: true, force: true });
})();
