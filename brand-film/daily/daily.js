/* SILVERFOXNS — Daily security tips: three 15-second concept films.
 * Scene chosen with ?scene=1|2|3. Every frame is a pure function of t (seconds). */
(function () {
'use strict';
const W = 1920, H = 1080, DUR = 15;
const FONT_D = "'Inter Display', 'Inter', 'Helvetica Neue', Arial, sans-serif";
const FONT_T = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const FONT_M = "'JetBrains Mono', Menlo, Consolas, monospace";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const win = (t, a, b, fi, fo) => ss(a, a + fi, t) * (1 - ss(b - fo, b, t));

let cv, cx, LOGO = null;
function init(canvas, scale) { cv = canvas; cv.width = W * scale; cv.height = H * scale; cx = cv.getContext('2d'); cx.setTransform(scale, 0, 0, scale, 0, 0); }

function bg(t) {
  const g = cx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H / 2, W * 0.75);
  g.addColorStop(0, '#111a26'); g.addColorStop(1, '#030407'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  // slow drifting grid for depth
  cx.save(); cx.strokeStyle = 'rgba(124,196,255,0.06)'; cx.lineWidth = 1;
  const o = (t * 18) % 80;
  for (let x = -80 + o; x < W + 80; x += 80) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
  for (let y = -80 + o; y < H + 80; y += 80) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
  cx.restore();
}
function silver(x0, x1) { const g = cx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#aab4be'); g.addColorStop(0.5, '#f2f6f9'); g.addColorStop(1, '#aab4be'); return g; }
function title(str, y, a, size = 84, family = FONT_D, weight = 300, tracking = 6) {
  if (a <= 0) return;
  cx.save(); cx.globalAlpha = a; cx.font = `${weight} ${size}px ${family}`; cx.letterSpacing = tracking + 'px'; cx.textAlign = 'center';
  const w = cx.measureText(str).width; cx.fillStyle = silver(W / 2 - w / 2, W / 2 + w / 2); cx.fillText(str, W / 2, y); cx.restore();
}
function small(str, x, y, a, align = 'left', size = 22, family = FONT_T, color = '#8fa3b6', tracking = 1) {
  if (a <= 0) return; cx.save(); cx.globalAlpha = a; cx.font = `400 ${size}px ${family}`; cx.letterSpacing = tracking + 'px'; cx.fillStyle = color; cx.textAlign = align; cx.fillText(str, x, y); cx.restore();
}
function logoCard(t) {
  const a = win(t, 12.6, DUR, 0.6, 0.01); if (a <= 0) return;
  cx.save(); cx.globalAlpha = a; cx.fillStyle = '#05070b'; cx.fillRect(0, 0, W, H);
  if (LOGO) { const lh = 300, lw = lh * LOGO.naturalWidth / LOGO.naturalHeight; cx.drawImage(LOGO, W / 2 - lw / 2, 230, lw, lh); }
  title('SILVERFOXNS', 690, a, 84, FONT_D, 500, 24);
  small('BEYOND SECURITY. BEYOND LIMITS.', W / 2, 760, a, 'center', 26, FONT_T, '#cfd9e2', 8);
  small('www.silverfoxns.com', W / 2, 820, a, 'center', 20, FONT_T, '#7f93a8', 4);
  cx.restore();
}
function brandTag(t) {
  if (LOGO) { const a = win(t, 0.2, 12.5, 0.6, 0.5); cx.save(); cx.globalAlpha = a * 0.9; cx.drawImage(LOGO, 96, 70, 64, 64 * LOGO.naturalHeight / LOGO.naturalWidth); cx.restore(); } small('SILVERFOXNS', 96, H - 70, win(t, 0.2, DUR, 0.6, 0.5) * 0.9, 'left', 18, FONT_M, '#7f93a8', 4); small('Daily security tip', W - 96, H - 70, win(t, 0.2, DUR, 0.6, 0.5) * 0.9, 'right', 18, FONT_M, '#7f93a8', 3); }
function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect(x, y, w, h, r); }
function glass(x, y, w, h, a) { cx.save(); cx.globalAlpha = a; const g = cx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, 'rgba(46,58,74,0.7)'); g.addColorStop(1, 'rgba(14,19,27,0.85)'); cx.fillStyle = g; rr(x, y, w, h, 22); cx.fill(); cx.strokeStyle = 'rgba(200,220,240,0.3)'; cx.lineWidth = 1.2; cx.stroke(); cx.restore(); }

// ---------------------------------------------------------------- 1 · Password: length beats complexity
function scene1(t) {
  bg(t);
  title('Length beats complexity.', 300, win(t, 0.2, 4.5, 0.7, 0.5), 84);
  // a long passphrase being typed, with a masked version beneath
  const phrase = 'correct horse battery staple';
  const k = clamp((t - 1.2) / 3.2), n = Math.floor(k * phrase.length);
  const a = win(t, 1.0, 6.3, 0.5, 0.5);
  glass(W / 2 - 720, 470, 1440, 170, a);
  cx.save(); cx.globalAlpha = a; cx.font = `400 46px ${FONT_M}`; cx.fillStyle = '#e6edf3'; cx.textAlign = 'left';
  cx.fillText(phrase.slice(0, n), W / 2 - 660, 575); if (Math.floor(t * 2.5) % 2 === 0 && n < phrase.length) cx.fillRect(W / 2 - 660 + cx.measureText(phrase.slice(0, n)).width + 4, 540, 4, 46);
  cx.restore();
  small('Long, random, memorable. Use a passphrase of four or more unrelated words.', W / 2, 690, win(t, 3.4, 8.6, 0.6, 0.5), 'center', 26, FONT_T, '#b9c7d4', 0.5);
  // checklist
  const items = ['Use a password manager', 'Never reuse a password', 'Turn on two-step verification'];
  items.forEach((s, i) => { const ai = win(t, 6.2 + i * 0.7, 14.4, 0.5, 0.6), y = 790 + i * 56;
    if (ai <= 0) return; cx.save(); cx.globalAlpha = ai; cx.strokeStyle = '#7cc4ff'; cx.lineWidth = 2.4; cx.beginPath(); cx.arc(W / 2 - 330, y - 9, 11, 0, 7); cx.stroke();
    cx.beginPath(); cx.moveTo(W / 2 - 336, y - 9); cx.lineTo(W / 2 - 331, y - 4); cx.lineTo(W / 2 - 323, y - 14); cx.stroke();
    cx.font = `400 28px ${FONT_T}`; cx.fillStyle = '#e6edf3'; cx.textAlign = 'left'; cx.fillText(s, W / 2 - 300, y); cx.restore(); });
  brandTag(t); logoCard(t);
}

// ---------------------------------------------------------------- 2 · Phishing: pause, check, go direct
function scene2(t) {
  bg(t);
  title('Pause before you click.', 170, win(t, 0.2, 4.5, 0.7, 0.5), 76);
  const a = win(t, 0.8, 14.5, 0.6, 0.6), x = W / 2 - 440, y = 300, w = 880, h = 560;
  glass(x, y, w, h, a);
  cx.save(); cx.globalAlpha = a;
  small('From:', x + 40, y + 70, 1, 'left', 20, FONT_T, '#7f93a8');
  cx.font = `400 22px ${FONT_T}`; cx.fillStyle = '#e6edf3'; cx.fillText('Account Team <support@paypa1-secure.com>', x + 120, y + 70);
  // red flag highlight on the look-alike domain
  const flagA = ss(1.6, 2.4, t); if (flagA > 0) { cx.globalAlpha = a * flagA; cx.strokeStyle = '#ff6a58'; cx.lineWidth = 2.5; rr(x + 318, y + 46, 226, 34, 8); cx.stroke();
    small('look-alike domain', x + 318, y + 104, a * flagA, 'left', 16, FONT_M, '#ff8a78', 1); }
  cx.globalAlpha = a; cx.strokeStyle = 'rgba(255,255,255,0.08)'; cx.beginPath(); cx.moveTo(x + 40, y + 124); cx.lineTo(x + w - 40, y + 124); cx.stroke();
  cx.font = `500 30px ${FONT_T}`; cx.fillStyle = '#e6edf3'; cx.fillText('URGENT: Your account will be suspended', x + 40, y + 180);
  cx.font = `400 22px ${FONT_T}`; cx.fillStyle = '#9fb0c0'; cx.fillText('Verify your details within 24 hours to avoid losing access.', x + 40, y + 226);
  // a button that tempts a click
  const bx = x + 40, by = y + 282, bw = 300, bh = 60;
  glass(bx, by, bw, bh, a); cx.globalAlpha = a; cx.fillStyle = '#d7dee5'; rr(bx, by, bw, bh, 30); cx.fill();
  cx.fillStyle = '#0a0e14'; cx.font = `600 22px ${FONT_T}`; cx.textAlign = 'center'; cx.fillText('VERIFY NOW', bx + bw / 2, by + 38);
  // hover reveals real destination
  const hv = ss(4.6, 5.6, t) * (1 - ss(9.2, 9.9, t));
  if (hv > 0) { cx.globalAlpha = hv; cx.fillStyle = 'rgba(10,14,20,0.94)'; rr(x + 40, y + 380, 620, 56, 10); cx.fill(); cx.strokeStyle = '#ff6a58'; cx.lineWidth = 1.5; cx.stroke();
    cx.font = `400 20px ${FONT_M}`; cx.fillStyle = '#ffb3a8'; cx.textAlign = 'left'; cx.fillText('https://paypa1-secure.com/login', x + 60, y + 416); }
  cx.restore();
  // the three-step answer
  const steps = [['Check the sender', 1.8], ['Don\'t click the link', 10.0], ['Go to the site yourself', 11.6]];
  steps.forEach(([s, d], i) => { const ai = win(t, d, 12.4, 0.5, 0.5); small(`${i + 1}  ${s}`, W / 2 + (i - 1) * 520, 940, ai, 'center', 28, FONT_T, '#e6edf3', 0.4); });
  brandTag(t); logoCard(t);
}

// ---------------------------------------------------------------- 3 · Updates: known flaws, known fixes
function scene3(t) {
  bg(t);
  title('Known flaws have known fixes.', 170, win(t, 0.2, 4.5, 0.7, 0.5), 76);
  // device
  const dx = W / 2 - 300, dy = 300, dw = 600, dh = 380, a = win(t, 0.5, 14.5, 0.6, 0.6);
  glass(dx, dy, dw, dh, a);
  cx.save(); cx.globalAlpha = a; cx.font = `500 22px ${FONT_T}`; cx.fillStyle = '#e6edf3'; cx.textAlign = 'center';
  cx.fillText('Software update', W / 2, dy + 70);
  const p = easeOut((t - 2.0) / 6.0);
  cx.fillStyle = 'rgba(255,255,255,0.07)'; rr(dx + 60, dy + 150, dw - 120, 22, 11); cx.fill();
  cx.fillStyle = silver(dx + 60, dx + dw - 60); rr(dx + 60, dy + 150, (dw - 120) * p, 22, 11); cx.fill();
  cx.font = `400 20px ${FONT_M}`; cx.fillStyle = '#9fb0c0'; cx.fillText(p < 1 ? `Installing security fixes… ${Math.round(p * 100)}%` : 'Up to date', W / 2, dy + 218);
  // list of fixed items appearing
  const fixes = ['Patched: remote code execution flaw', 'Patched: privilege escalation flaw', 'Patched: browser sandbox fix'];
  fixes.forEach((s, i) => { const ki = clamp((t - 3.0 - i * 1.1) / 0.5); if (ki <= 0) return; cx.globalAlpha = a * ki; cx.textAlign = 'left'; cx.font = `400 19px ${FONT_T}`; cx.fillStyle = '#b9c7d4'; cx.fillText('✓  ' + s, dx + 60, dy + 270 + i * 36); });
  cx.restore();
  // shield pulse when complete
  const sh = ss(8.0, 9.0, t) * (1 - ss(13.6, 14.4, t));
  if (sh > 0) { cx.save(); cx.globalAlpha = 0.5 * sh; cx.strokeStyle = '#7cc4ff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(W / 2, dy + dh + 40, 60 + 24 * Math.sin(t * 2), 0, 7); cx.stroke(); cx.restore(); }
  small('Turn on automatic updates. Restart when prompted.', W / 2, 850, win(t, 6.0, 14.6, 0.6, 0.5), 'center', 28, FONT_T, '#e6edf3', 0.4);
  brandTag(t); logoCard(t);
}

const SCENES = { 1: scene1, 2: scene2, 3: scene3 };
let current = 1;
function renderFrame(t, scene) { const f = SCENES[scene || current]; t = clamp(t, 0, DUR); cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); cx.save(); f(t); cx.restore();
  const fade = Math.max(1 - ss(0, 0.5, t), ss(DUR - 0.5, DUR, t)); if (fade > 0.001) { cx.fillStyle = `rgba(0,0,0,${fade})`; cx.fillRect(0, 0, W, H); } }
window.DAILY = { init, renderFrame, DUR, W, H, setLogo: img => { LOGO = img; } };
})();
