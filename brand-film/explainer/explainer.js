/* How Hacking Works — 16:9 explainer. renderFrame(T) is a pure function of time; timing comes from timeline.js. */
(function () {
'use strict';
const W = 1920, H = 1080;
const FD = "'Inter Display', 'Inter', Arial, sans-serif", FT = "'Inter', Arial, sans-serif";
const ICE = '#7cc4ff', GOLD = '#f2f6f9';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let cv, cx, LOGO = null, TL = [], TOTAL = 900;
function init(canvas, scale) { cv = canvas; cv.width = W * scale; cv.height = H * scale; cx = cv.getContext('2d'); }
function setLogo(i) { LOGO = i; }
function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect(x, y, w, h, r); }
function card(x, y, w, h, a, r = 36, stroke = 'rgba(200,220,240,0.22)') {
  if (a <= 0.001) return; cx.save(); cx.globalAlpha = a; const g = cx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#26313f'); g.addColorStop(1, '#131a24'); cx.fillStyle = g; rr(x, y, w, h, r); cx.fill();
  cx.strokeStyle = stroke; cx.lineWidth = 2; cx.stroke(); cx.restore(); }
function txt(s, x, y, a, o = {}) {
  const { size = 48, font = FT, w = 500, color = '#e6edf3', align = 'left', track = 0 } = o;
  if (a <= 0.001) return; cx.save(); cx.globalAlpha = a; cx.font = `${w} ${size}px ${font}`; cx.letterSpacing = track + 'px';
  cx.textAlign = align; cx.fillStyle = color; cx.fillText(s, x, y); cx.restore(); }
function wrap(s, max) { const out = []; let cur = '';
  for (const word of (s || '').split(' ')) { if ((cur + ' ' + word).trim().length > max) { out.push(cur.trim()); cur = word; } else cur = cur + ' ' + word; }
  if (cur.trim()) out.push(cur.trim()); return out; }
function silverTitle(s, y, a, size) {
  if (a <= 0.001) return; cx.save(); cx.globalAlpha = a; cx.font = `600 ${size}px ${FD}`; cx.textAlign = 'center'; cx.letterSpacing = '2px';
  const w = cx.measureText(s).width; const g = cx.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0);
  g.addColorStop(0, '#aab4be'); g.addColorStop(0.5, GOLD); g.addColorStop(1, '#aab4be'); cx.fillStyle = g; cx.fillText(s, W / 2, y); cx.restore(); }
function bg(T) {
  const g = cx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H / 2, H * 1.1); g.addColorStop(0, '#15202e'); g.addColorStop(1, '#030407');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  cx.save(); cx.strokeStyle = 'rgba(124,196,255,0.045)'; cx.lineWidth = 1; const o = (T * 18) % 120;
  for (let x = -120 + o; x < W + 120; x += 120) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
  for (let y = -120 + o; y < H + 120; y += 120) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
  cx.restore(); }
function header(sc, i) {
  txt('HOW HACKING WORKS', 120, 90, 1, { size: 28, w: 600, color: '#7f93a8', track: 4 });
  txt(String(i + 1).padStart(2, '0') + ' / ' + TL.length, 1800, 90, 1, { size: 28, w: 600, color: '#7f93a8', align: 'right', track: 2 });
  if (sc.title) txt(sc.title.toUpperCase(), 120, 170, 1, { size: 38, w: 600, color: ICE, track: 3 }); }
// Items reveal one by one across the scene; the latest revealed item is highlighted.
function lastRevealed(t, n, dur) { let last = -1; for (let i = 0; i < n; i++) if (t >= 1.0 + i * ((dur - 3) / n)) last = i; return last; }
function sTitle(t, sc) {
  if (LOGO) { cx.save(); cx.globalAlpha = clamp(t / 1.2); const lh = 220, lw = lh * LOGO.naturalWidth / LOGO.naturalHeight; cx.drawImage(LOGO, W / 2 - lw / 2, 150, lw, lh); cx.restore(); }
  silverTitle(sc.title, 540, clamp(t / 1.2), 150);
  wrap(sc.sub, 46).forEach((l, k) => txt(l, W / 2, 640 + k * 66, clamp((t - 1) / 1.2), { size: 46, align: 'center', color: '#cfd9e2' })); }
function sBullets(t, sc, dur) {
  txt(sc.head, 120, 310, 1, { size: 66, w: 600 });
  card(100, 360, 1720, 600, 1);
  const items = sc.items, n = items.length, iv = (dur - 3) / n, last = lastRevealed(t, n, dur);
  items.forEach((s, i) => {
    const a = ss(1.0 + i * iv, 1.5 + i * iv, t), y = 455 + i * 112, hi = i === last;
    if (hi) card(130, y - 58, 1660, 104, a * 0.9, 24, 'rgba(124,196,255,0.6)');
    cx.save(); cx.globalAlpha = a; cx.fillStyle = hi ? ICE : '#4a5868'; cx.beginPath(); cx.arc(180, y - 2, 13, 0, 7); cx.fill(); cx.restore();
    txt(s, 220, y + 12, a, { size: 48, w: hi ? 600 : 500, color: hi ? ICE : '#e6edf3' }); }); }
function sCallout(t, sc, dur) {
  const lines = wrap(sc.head, 26);
  lines.forEach((l, k) => txt(l, W / 2, 400 + k * 112, clamp(t / 1.0), { size: 96, w: 600, align: 'center', font: FD }));
  const items = sc.items, n = items.length, iv = (dur - 3) / n, last = lastRevealed(t, n, dur);
  items.forEach((s, i) => { const a = ss(1.0 + i * iv, 1.5 + i * iv, t);
    txt(s, W / 2, 660 + i * 100, a, { size: 46, align: 'center', w: last === i ? 600 : 500, color: last === i ? ICE : '#cfd9e2' }); }); }
function sFlow(t, sc, dur) {
  txt(sc.head, 120, 310, 1, { size: 66, w: 600 });
  const it = sc.items, n = it.length, bw = 340, gap = (1720 - n * bw) / (n - 1), y = 460, h = 240, iv = (dur - 3) / n;
  it.forEach((lab, i) => {
    const x = 100 + i * (bw + gap), a = ss(1.0 + i * iv, 1.5 + i * iv, t);
    card(x, y, bw, h, a, 30, 'rgba(124,196,255,0.5)');
    txt(String(i + 1).padStart(2, '0'), x + bw / 2, y + 80, a, { size: 40, w: 700, align: 'center', color: ICE });
    txt(lab, x + bw / 2, y + 165, a, { size: 44, w: 600, align: 'center' });
    wrap((sc.captions || [])[i] || '', 20).forEach((l, k) => txt(l, x + bw / 2, y + h + 64 + k * 42, a, { size: 30, align: 'center', color: '#9fb0c0' }));
    if (i < n - 1) {
      const nx = 100 + (i + 1) * (bw + gap), ra = 1.0 + (i + 1) * iv - 0.2, p = ss(ra, ra + 0.6, t);
      const x1 = x + bw + 14, x2 = nx - 14, len = x2 - x1;
      cx.save(); cx.strokeStyle = ICE; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(x1, y + h / 2); cx.lineTo(x1 + len * p, y + h / 2); cx.stroke();
      if (p > 0.99) { cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(x1 + ((t * 0.8) % 1) * len, y + h / 2, 10, 0, 7); cx.fill(); }
      cx.restore(); } }); }
function sLayers(t, sc, dur) {
  txt(sc.head, W / 2, 300, 1, { size: 60, w: 600, align: 'center' });
  const n = sc.items.length, cy = 690, iv = (dur - 3) / n;
  sc.items.forEach((lab, i) => {
    const R = 340 - i * 60, a = ss(1.0 + i * iv, 1.6 + i * iv, t); if (a <= 0) return;
    cx.save(); cx.globalAlpha = a; cx.fillStyle = `rgba(124,196,255,${0.05 + 0.05 * i})`; cx.beginPath(); cx.arc(W / 2, cy, R, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = 'rgba(124,196,255,0.6)'; cx.lineWidth = 3; cx.stroke(); cx.restore();
    txt(lab, W / 2, cy - R + 50, a, { size: 40, w: 600, align: 'center' }); }); }
function sClose(t) {
  if (LOGO) { cx.save(); cx.globalAlpha = clamp(t / 1.0); const lh = 300, lw = lh * LOGO.naturalWidth / LOGO.naturalHeight; cx.drawImage(LOGO, W / 2 - lw / 2, 200, lw, lh); cx.restore(); }
  silverTitle('SILVERFOXNS', 640, clamp((t - 0.6) / 0.9), 120);
  txt('BEYOND SECURITY. BEYOND LIMITS.', W / 2, 730, clamp((t - 1.2) / 0.9), { size: 40, align: 'center', color: '#cfd9e2', track: 4 });
  txt('www.silverfoxns.com', W / 2, 840, clamp((t - 2) / 0.8), { size: 38, align: 'center', color: '#8ea3b8', track: 2 });
  txt('YouTube: @Silverfoxns', W / 2, 900, clamp((t - 2.4) / 0.8), { size: 38, align: 'center', color: '#8ea3b8', track: 2 });
  txt('siilverfoxn@gmail.com', W / 2, 960, clamp((t - 2.8) / 0.8), { size: 38, align: 'center', color: '#8ea3b8', track: 2 }); }
// Six subscribe reminders across the 15 minutes; each slides in, holds, and slides out.
const SUBS = [120, 255, 390, 525, 660, 795], SUB_LEN = 8;
function sSubscribe(T) {
  for (const s of SUBS) {
    const t = T - s; if (t < 0 || t > SUB_LEN) continue;
    const a = Math.min(ss(0, 0.5, t), 1 - ss(SUB_LEN - 0.5, SUB_LEN, t));
    const x = 80 - (1 - a) * 260, y = 780;
    card(x, y, 820, 190, a, 30, 'rgba(124,196,255,0.6)');
    txt('More security lessons', x + 40, y + 85, a, { size: 38, w: 600 });
    txt('@Silverfoxns', x + 40, y + 135, a, { size: 34, color: '#9fb0c0' });
    cx.save(); cx.globalAlpha = a; cx.fillStyle = ICE; rr(x + 590, y + 50, 200, 90, 45); cx.fill(); cx.restore();
    txt('SUBSCRIBE', x + 690, y + 107, a, { size: 30, w: 700, align: 'center', color: '#06101a', track: 2 }); } }
function renderFrame(T) {
  T = clamp(T, 0, TOTAL - 0.001);
  let i = TL.length - 1; for (let k = 0; k < TL.length; k++) if (T < TL[k].start + TL[k].dur) { i = k; break; }
  const sc = TL[i], t = T - sc.start, dur = sc.dur;
  cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); cx.save(); bg(T);
  if (sc.kind === 'title') sTitle(t, sc);
  else if (sc.kind === 'close') sClose(t);
  else {
    header(sc, i);
    if (sc.kind === 'bullets') sBullets(t, sc, dur);
    else if (sc.kind === 'callout') sCallout(t, sc, dur);
    else if (sc.kind === 'flow') sFlow(t, sc, dur);
    else if (sc.kind === 'layers') sLayers(t, sc, dur); }
  cx.globalAlpha = 0.9; cx.fillStyle = ICE; cx.fillRect(0, 1058, W * T / TOTAL, 6); cx.globalAlpha = 1;
  sSubscribe(T);
  const f = 1 - ss(0, 0.3, Math.min(t, dur - t)); if (f > 0.001) { cx.fillStyle = `rgba(3,4,7,${f})`; cx.fillRect(0, 0, W, H); }
  cx.restore(); }
window.EXPL = { init, setLogo, renderFrame };
Object.defineProperty(window, '__setTimeline', { value: true });
TL = window.TIMELINE || []; TOTAL = window.TOTAL || 900;
})();
