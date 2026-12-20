/* SILVERFOXNS — one-minute security explainers (3 themes × 5 scenes × 12 s).
 * renderFrame(theme, t) with t in [0, 60). Pure function of time. */
(function () {
'use strict';
const W = 1920, H = 1080, SC = 12, DUR = 60;
const FONT_D = "'Inter Display', 'Inter', 'Helvetica Neue', Arial, sans-serif";
const FONT_T = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const FONT_M = "'JetBrains Mono', Menlo, Consolas, monospace";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const win = (t, a, b, fi, fo) => ss(a, a + fi, t) * (1 - ss(b - fo, b, t));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

let cv, cx, LOGO = null;
const GOLD = '#f2f6f9', ICE = '#7cc4ff', RED = '#ff6a58', GREEN = '#8fe0b2';
function init(canvas, scale) { cv = canvas; cv.width = W * scale; cv.height = H * scale; cx = cv.getContext('2d'); }
function setLogo(img) { LOGO = img; }
function silver(x0, x1) { const g = cx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#aab4be'); g.addColorStop(0.5, GOLD); g.addColorStop(1, '#aab4be'); return g; }
function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect(x, y, w, h, r); }
function glass(x, y, w, h, a, r = 22) { cx.save(); cx.globalAlpha = a; const g = cx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, 'rgba(46,58,74,0.72)'); g.addColorStop(1, 'rgba(14,19,27,0.88)'); cx.fillStyle = g; rr(x, y, w, h, r); cx.fill(); cx.strokeStyle = 'rgba(200,220,240,0.28)'; cx.lineWidth = 1.2; cx.stroke(); cx.restore(); }
function text(str, x, y, a, o = {}) {
  const { size = 28, family = FONT_T, weight = 400, color = '#e6edf3', align = 'left', tracking = 0 } = o;
  if (a <= 0.001) return; cx.save(); cx.globalAlpha = a; cx.font = `${weight} ${size}px ${family}`; cx.letterSpacing = tracking + 'px'; cx.textAlign = align; cx.fillStyle = color; cx.fillText(str, x, y); cx.restore();
}
function title(str, y, a, size = 84) {
  if (a <= 0.001) return; cx.save(); cx.globalAlpha = a; cx.font = `300 ${size}px ${FONT_D}`; cx.letterSpacing = '4px'; cx.textAlign = 'center';
  const w = cx.measureText(str).width; cx.fillStyle = silver(W / 2 - w / 2, W / 2 + w / 2); cx.fillText(str, W / 2, y); cx.restore();
}
function bg(t) {
  const g = cx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H / 2, W * 0.75);
  g.addColorStop(0, '#111a26'); g.addColorStop(1, '#030407'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  cx.save(); cx.strokeStyle = 'rgba(124,196,255,0.05)'; cx.lineWidth = 1; const o = (t * 14) % 90;
  for (let x = -90 + o; x < W + 90; x += 90) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
  for (let y = -90 + o; y < H + 90; y += 90) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
  cx.restore();
}
function chrome(t, label) {  // lower-left label + brand corner; fades in with the scene
  const a = win(t, 0.3, SC, 0.5, 0.5) * 0.9;
  if (LOGO) { cx.save(); cx.globalAlpha = a; cx.drawImage(LOGO, 96, 70, 60, 60 * LOGO.naturalHeight / LOGO.naturalWidth); cx.restore(); }
  text('SILVERFOXNS', 170, 110, a, { size: 18, family: FONT_M, color: '#7f93a8', tracking: 4 });
  if (label) text(label, W - 96, 110, a, { size: 18, family: FONT_M, color: '#7f93a8', align: 'right', tracking: 3 });
}
function caption(t, a, b, str) { text(str, W / 2, H - 150, win(t, a, b, 0.5, 0.5), { size: 34, align: 'center', color: '#e6edf3', tracking: 0.5 }); }

// ------------------------------------------------------------ scene kinds
function sTitle(t, sc, theme) {
  title(sc.title, H / 2 - 40, win(t, 0.2, SC, 0.8, 0.6), 96);
  text(sc.sub || '', W / 2, H / 2 + 40, win(t, 1.0, SC, 0.8, 0.6), { size: 30, align: 'center', color: '#9fb0c0', tracking: 1 });
  const ln = 420 * easeOut((t - 0.6) / 1.2) * (1 - ss(SC - 0.8, SC, t)); cx.save(); cx.globalAlpha = 0.8; cx.fillStyle = silver(W / 2 - ln / 2, W / 2 + ln / 2); cx.fillRect(W / 2 - ln / 2, H / 2 + 10, ln, 2); cx.restore();
}
function sNetworks(t, sc) {
  title(sc.title, 180, win(t, 0.2, SC, 0.6, 0.5), 66);
  const a = win(t, 0.6, SC, 0.5, 0.6), x = W / 2 - 520, y = 300, w = 1040;
  glass(x, y, w, 620, a);
  text('Wi-Fi networks nearby', x + 48, y + 70, a, { size: 24, family: FONT_T, weight: 500, color: '#9fb0c0' });
  const nets = [['CoffeeHouse_Official', 0, false], ['CoffeeHouse_Free', 1, true], ['CoffeeHouse-Guest', 2, true]];
  nets.forEach(([n, i, sus], k) => { const ki = clamp((t - 1.0 - k * 0.8) / 0.5), yy = y + 130 + k * 100;
    if (ki <= 0) return; cx.save(); cx.globalAlpha = a * ki; cx.fillStyle = 'rgba(255,255,255,0.04)'; rr(x + 40, yy, w - 80, 78, 14); cx.fill();
    cx.fillStyle = sus ? RED : GREEN; cx.beginPath(); cx.arc(x + 80, yy + 39, 9, 0, 7); cx.fill(); cx.restore();
    text(n, x + 116, yy + 49, a * ki, { size: 28, family: FONT_M, color: '#e6edf3' });
    if (sus) text('look-alike?', x + w - 80, yy + 48, a * ki, { size: 20, family: FONT_M, color: '#ffb3a8', align: 'right' }); });
  const hl = ss(4.2, 5.0, t) * (1 - ss(10.6, 11.4, t));
  if (hl > 0) { cx.save(); cx.globalAlpha = hl; cx.strokeStyle = ICE; cx.lineWidth = 2.5; rr(x + 34, y + 226, w - 68, 84, 16); cx.stroke(); cx.restore(); }
  caption(t, 6.0, 11.6, 'Ask staff for the exact name before you connect.');
}
function sVpn(t) {
  title('Encrypt your connection', 170, win(t, 0.2, SC, 0.6, 0.5), 66);
  const cxp = W / 2, cyp = 520, a = win(t, 0.4, SC, 0.6, 0.6);
  // device — tunnel — server
  const ph = t * 0.9;
  text('Your device', 380, cyp + 185, a, { size: 24, align: 'center', color: '#9fb0c0' });
  glass(300, cyp - 90, 160, 220, a, 26);
  text('Public Wi-Fi', cxp, cyp + 185, a, { size: 24, align: 'center', color: '#9fb0c0' });
  glass(cxp - 110, cyp - 90, 220, 220, a * 0.9, 26);
  text('VPN server', 1540, cyp + 185, a, { size: 24, align: 'center', color: '#9fb0c0' });
  glass(1460, cyp - 90, 160, 220, a, 26);
  // encrypted tunnel dots
  for (let i = 0; i < 26; i++) { const u = (hash(i) + ph * 0.25) % 1, x = lerp2(460, 1460, u), y = cyp + 20 + Math.sin(u * 6.28 * 2 + i) * 6;
    cx.save(); cx.globalAlpha = a * 0.9 * (1 - Math.abs(u - 0.5) * 1.2); cx.fillStyle = ICE; cx.beginPath(); cx.arc(x, y, 4, 0, 7); cx.fill(); cx.restore(); }
  // a lock on the tunnel
  const lk = win(t, 2.0, SC, 0.5, 0.5);
  if (lk > 0) { cx.save(); cx.globalAlpha = lk; cx.strokeStyle = GOLD; cx.lineWidth = 3; rr(cxp - 22, cyp - 40, 44, 36, 6); cx.stroke(); cx.beginPath(); cx.arc(cxp, cyp - 44, 14, Math.PI, 0); cx.stroke(); cx.restore(); }
  caption(t, 4.2, 11.6, 'Or use your phone’s hotspot for banking and work.');
}
function lerp2(a, b, t) { return a + (b - a) * t; }
function sChecklist(t, sc) {
  title(sc.title, 200, win(t, 0.2, SC, 0.6, 0.5), 70);
  sc.items.forEach((s, i) => { const k = win(t, 0.8 + i * 1.3, SC, 0.5, 0.5), y = 420 + i * 130;
    if (k <= 0) return; cx.save(); cx.globalAlpha = k; glass(W / 2 - 560, y - 56, 1120, 100, k, 18); cx.restore();
    cx.save(); cx.globalAlpha = k; cx.strokeStyle = ICE; cx.lineWidth = 3; cx.beginPath(); cx.arc(W / 2 - 500, y - 6, 16, 0, 7); cx.stroke();
    cx.beginPath(); cx.moveTo(W / 2 - 508, y - 6); cx.lineTo(W / 2 - 501, y + 1); cx.lineTo(W / 2 - 490, y - 12); cx.stroke(); cx.restore();
    text(s, W / 2 - 450, y, k, { size: 36, color: '#e6edf3' }); });
}
function sLocked(t) {
  title('Locked out', 170, win(t, 0.2, SC, 0.6, 0.5), 70);
  const cols = 8, rows = 3, gw = 150, gh = 110, x0 = W / 2 - (cols * gw) / 2, y0 = 330;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, a = win(t, 0.4 + i * 0.03, SC, 0.4, 0.5);
    const locked = clamp((t - 2.2 - (c + r * 0.6) * 0.18) / 0.4) > 0.5;
    cx.save(); cx.globalAlpha = a; cx.fillStyle = locked ? 'rgba(255,106,88,0.14)' : 'rgba(255,255,255,0.05)'; rr(x0 + c * gw + 8, y0 + r * gh + 8, gw - 16, gh - 16, 10); cx.fill();
    cx.strokeStyle = locked ? 'rgba(255,106,88,0.7)' : 'rgba(200,220,240,0.25)'; cx.lineWidth = 1.2; cx.stroke(); cx.restore(); }
  const msg = ss(6.0, 6.8, t) * (1 - ss(10.8, 11.5, t));
  if (msg > 0) { glass(W / 2 - 380, 730, 760, 120, msg, 18); text('Files encrypted.', W / 2, 785, msg, { size: 30, align: 'center', color: RED, weight: 500 });
    text('Pay now or lose access.', W / 2, 828, msg, { size: 24, align: 'center', color: '#9fb0c0' }); }
}
function s321(t) {
  title('Three, two, one', 170, win(t, 0.2, SC, 0.6, 0.5), 70);
  const items = [['3', 'copies of your data'], ['2', 'different storage types'], ['1', 'copy stored offsite']];
  items.forEach(([n, lab], i) => { const k = win(t, 0.6 + i * 1.2, SC, 0.5, 0.5), x = 430 + i * 530, y = 420;
    if (k <= 0) return; cx.save(); cx.globalAlpha = k; glass(x - 200, y - 60, 400, 380, k, 26); cx.restore();
    text(n, x, y + 170, k, { size: 170, family: FONT_D, weight: 300, align: 'center', color: GOLD });
    text(lab, x, y + 258, k, { size: 24, align: 'center', color: '#9fb0c0' }); });
}
function sRestore(t) {
  title('Test your restores', 170, win(t, 0.2, SC, 0.6, 0.5), 70);
  const a = win(t, 0.5, SC, 0.5, 0.5), x = W / 2 - 480, y = 380;
  glass(x, y, 960, 320, a);
  text('Restoring backup to test environment…', x + 48, y + 90, a, { size: 26, family: FONT_M, color: '#9fb0c0' });
  const p = easeOut((t - 1.2) / 5.0);
  cx.save(); cx.globalAlpha = a; cx.fillStyle = 'rgba(255,255,255,0.07)'; rr(x + 48, y + 140, 864, 26, 13); cx.fill(); cx.fillStyle = silver(x + 48, x + 912); rr(x + 48, y + 140, 864 * p, 26, 13); cx.fill(); cx.restore();
  const done = clamp((t - 6.4) / 0.5);
  if (done > 0) { text('✓ Restore verified: files open correctly', x + 48, y + 240, done, { size: 28, color: GREEN, weight: 500 }); }
  caption(t, 8.0, 11.6, 'A backup you have never restored is only a hope.');
}
function sPosts(t) {
  title('Details that leak', 150, win(t, 0.2, SC, 0.6, 0.5), 66);
  const items = [['Boarding pass', 'Flight · Seat 14C', 1.0], ['Home address', '24 Maple Street', 2.4], ['Pet name', '“Our dog Biscuit”', 3.8], ['Birthday', 'Turns 30 on May 3', 5.2]];
  items.forEach(([h, body, d], i) => { const k = win(t, d, SC, 0.5, 0.5), x = 260 + (i % 2) * 800, y = 300 + Math.floor(i / 2) * 260;
    if (k <= 0) return; glass(x, y, 700, 210, k, 22);
    text(h, x + 40, y + 70, k, { size: 22, family: FONT_M, color: ICE, tracking: 2 });
    text(body, x + 40, y + 130, k, { size: 36, color: '#e6edf3' });
    const blur = ss(d + 1.6, d + 2.4, t); if (blur > 0) { cx.save(); cx.globalAlpha = blur * k * 0.85; cx.fillStyle = '#0b1017'; rr(x + 36, y + 104, 620, 52, 10); cx.fill(); cx.restore(); } });
  caption(t, 6.4, 11.5, 'Security questions often use details like these.');
}
function sSettings(t) {
  title('Lock down your accounts', 170, win(t, 0.2, SC, 0.6, 0.5), 66);
  const rows = [['Private account', true], ['Two-step verification', true], ['Location tagging', false]];
  rows.forEach(([lab, on], i) => { const k = win(t, 0.6 + i * 0.9, SC, 0.5, 0.5), y = 380 + i * 140, x = W / 2 - 520;
    if (k <= 0) return; cx.save(); cx.globalAlpha = k; glass(x, y - 60, 1040, 110, k, 18); cx.restore();
    text(lab, x + 44, y + 8, k, { size: 36, color: '#e6edf3' });
    const sw = ss(2.6 + i * 0.9, 3.4 + i * 0.9, t), st = on ? sw : 1 - sw;
    const tx = x + 1040 - 130, ty = y - 6; cx.save(); cx.globalAlpha = k; cx.fillStyle = `rgba(${lerpN(60, 124, st)},${lerpN(72, 196, st)},${lerpN(88, 255, st)},0.9)`; rr(tx, ty, 92, 48, 24); cx.fill();
    cx.fillStyle = '#f2f6f9'; cx.beginPath(); cx.arc(tx + 24 + 44 * st, ty + 24, 18, 0, 7); cx.fill(); cx.restore(); });
}
function lerpN(a, b, t) { return a + (b - a) * t; }
function sQuestion(t) {
  title('Ask before you post', 180, win(t, 0.2, SC, 0.6, 0.5), 70);
  const a = win(t, 0.6, SC, 0.5, 0.5);
  text('Who can see this?', W / 2, 400, a, { size: 52, family: FONT_D, weight: 300, align: 'center', color: GOLD });
  text('Would I be comfortable if it became public?', W / 2, 480, win(t, 3.0, SC, 0.5, 0.5), { size: 36, align: 'center', color: '#9fb0c0' });
  const ya = win(t, 5.2, SC, 0.5, 0.5);
  cx.save(); cx.globalAlpha = ya; glass(W / 2 - 330, 600, 300, 120, ya, 22); glass(W / 2 + 30, 600, 300, 120, ya, 22); cx.restore();
  text('Yes, post it', W / 2 - 180, 672, ya, { size: 30, align: 'center', color: GREEN, weight: 500 });
  text('Pause', W / 2 + 180, 672, ya, { size: 30, align: 'center', color: '#ffb3a8', weight: 500 });
}
function sClose(t) {
  const a = win(t, 0.0, SC, 0.5, 0.4);
  if (LOGO) { const lh = 260, lw = lh * LOGO.naturalWidth / LOGO.naturalHeight; cx.save(); cx.globalAlpha = clamp((t - 0.4) / 1.2) * a; cx.drawImage(LOGO, W / 2 - lw / 2, 200, lw, lh); cx.restore(); }
  title('SILVERFOXNS', 620, clamp((t - 1.0) / 1.0) * a, 90);
  text('BEYOND SECURITY. BEYOND LIMITS.', W / 2, 700, clamp((t - 2.2) / 1.0) * a, { size: 28, align: 'center', color: '#cfd9e2', tracking: 8 });
  text('www.silverfoxns.com', W / 2, 770, clamp((t - 3.2) / 0.9) * a, { size: 22, align: 'center', color: '#7f93a8', tracking: 3 });
  text('siilverfoxn@gmail.com', W / 2, 820, clamp((t - 3.8) / 0.9) * a, { size: 22, align: 'center', color: '#7f93a8', tracking: 2 });
}

const KIND = { title: sTitle, networks: sNetworks, vpn: sVpn, checklist: sChecklist, locked: sLocked, '321': s321, restore: sRestore, posts: sPosts, settings: sSettings, question: sQuestion, close: sClose };
let THEME = null;
function renderFrame(themeKey, T) {
  T = clamp(T, 0, DUR - 0.001);
  const theme = window.SPEC[themeKey], idx = Math.floor(T / SC), sc = theme.scenes[idx], t = T - idx * SC;
  cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); cx.save();
  bg(T); const f = KIND[sc.kind]; if (sc.kind === 'close') sClose(t); else { f(t, sc, themeKey); chrome(t, theme.label || ''); }
  if (sc.kind === 'close') { /* chrome not drawn on close */ }
  // cross-fade into next scene's first 0.4 s via black fade at boundaries
  const edge = Math.min(t, SC - t); const fade = 1 - ss(0, 0.45, edge); if (fade > 0.001) { cx.fillStyle = `rgba(3,4,7,${fade})`; cx.fillRect(0, 0, W, H); }
  cx.restore();
}
window.LONG = { init, setLogo, renderFrame, DUR, SC, W, H };
})();
