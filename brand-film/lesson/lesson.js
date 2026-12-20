/* SILVERFOXNS — "Spot the fake email": a 60-second vertical (1080×1920) level-based lesson.
 * renderFrame(t) is a pure function of time. 8 scenes × 7.5 s. */
(function () {
'use strict';
const W = 1080, H = 1920, SC = 7.5, N = 8, DUR = SC * N;
const FD = "'Inter Display', 'Inter', Arial, sans-serif", FT = "'Inter', Arial, sans-serif", FM = "'JetBrains Mono', Menlo, monospace";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const win = (t, a, b, fi = 0.4, fo = 0.4) => ss(a, a + fi, t) * (1 - ss(b - fo, b, t));
const GOLD = '#f2f6f9', ICE = '#7cc4ff', RED = '#ff6a58', GREEN = '#8fe0b2', AMBER = '#ffcf6a';
let cv, cx, LOGO = null;
function init(canvas, scale) { cv = canvas; cv.width = W * scale; cv.height = H * scale; cx = cv.getContext('2d'); }
function setLogo(img) { LOGO = img; }
function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect(x, y, w, h, r); }
function card(x, y, w, h, a, r = 36, stroke = 'rgba(200,220,240,0.22)') {
  cx.save(); cx.globalAlpha = a; const g = cx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#26313f'); g.addColorStop(1, '#131a24');
  cx.fillStyle = g; rr(x, y, w, h, r); cx.fill(); cx.strokeStyle = stroke; cx.lineWidth = 2; cx.stroke(); cx.restore();
}
function txt(s, x, y, a, o = {}) { const { size = 48, font = FT, w = 500, color = '#e6edf3', align = 'left', track = 0 } = o;
  if (a <= 0.001) return; cx.save(); cx.globalAlpha = a; cx.font = `${w} ${size}px ${font}`; cx.letterSpacing = track + 'px'; cx.textAlign = align; cx.fillStyle = color; cx.fillText(s, x, y); cx.restore(); }
function silverTitle(s, y, a, size = 104) {
  if (a <= 0.001) return; cx.save(); cx.globalAlpha = a; cx.font = `600 ${size}px ${FD}`; cx.textAlign = 'center'; cx.letterSpacing = '1px';
  const w = cx.measureText(s).width; const g = cx.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0); g.addColorStop(0, '#aab4be'); g.addColorStop(0.5, GOLD); g.addColorStop(1, '#aab4be');
  cx.fillStyle = g; cx.fillText(s, W / 2, y); cx.restore(); }
function pill(s, y, a) { if (a <= 0.001) return; cx.save(); cx.globalAlpha = a; cx.font = `700 44px ${FT}`; cx.letterSpacing = '4px'; cx.textAlign = 'center';
  const w = cx.measureText(s).width + 80; cx.fillStyle = 'rgba(124,196,255,0.16)'; rr(W / 2 - w / 2, y - 60, w, 84, 42); cx.fill(); cx.strokeStyle = 'rgba(124,196,255,0.6)'; cx.lineWidth = 2; cx.stroke();
  cx.fillStyle = ICE; cx.fillText(s, W / 2, y); cx.restore(); }
function bg(t) {
  const g = cx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H / 2, H * 0.8); g.addColorStop(0, '#15202e'); g.addColorStop(1, '#030407'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  cx.save(); cx.strokeStyle = 'rgba(124,196,255,0.05)'; cx.lineWidth = 1; const o = (t * 20) % 100;
  for (let x = -100 + o; x < W + 100; x += 100) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
  for (let y = -100 + o; y < H + 100; y += 100) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
  cx.restore(); }
// Guide: our fox mark, bobbing, with a speech bubble that carries the lesson line
function guide(t, bubble, a) {
  if (a <= 0.001) return; const bob = Math.sin(t * 3) * 8;
  cx.save(); cx.globalAlpha = a;
  if (LOGO) { const s = 170, x = 70, y = H - 330 + bob; cx.drawImage(LOGO, x, y, s, s * LOGO.naturalHeight / LOGO.naturalWidth); }
  cx.restore();
  if (bubble) { cx.save(); cx.globalAlpha = a; cx.font = `600 40px ${FT}`; const w = Math.min(780, cx.measureText(bubble).width + 60);
    card(250, H - 330 + bob, w, 110, a, 30, 'rgba(124,196,255,0.45)'); cx.fillStyle = '#e6edf3'; cx.textAlign = 'left'; cx.fillText(bubble, 280, H - 262 + bob); cx.restore(); }
}
function header(sc, t) { // level badge + progress dots, top of frame
  const a = win(t, 0.1, SC, 0.4, 0.3);
  pill(sc.level, 210, a);
  for (let i = 0; i < 6; i++) { const on = i < (sc.idx > 0 ? Math.min(sc.idx, 6) : 0); cx.save(); cx.globalAlpha = a * (on ? 1 : 0.3); cx.fillStyle = on ? ICE : '#4a5868'; rr(W / 2 - 150 + i * 52, 290, 40, 12, 6); cx.fill(); cx.restore(); }
}
function sTitle(t, sc, a) { const w = sc.title.split(' '), m = Math.ceil(w.length / 2), la = win(t, 0.2, SC, 0.6, 0.5);
  silverTitle(w.slice(0, m).join(' '), 860, la, 92); silverTitle(w.slice(m).join(' '), 966, la, 92);
  txt('Level up in one minute', W / 2, 1080, win(t, 1.0, SC), { size: 40, align: 'center', color: '#9fb0c0', track: 2 }); }
function sSender(t) {
  const a = win(t, 0.3, SC, 0.5, 0.5); card(90, 520, 900, 760, a);
  txt('From', 150, 620, a, { size: 34, color: '#7f93a8' });
  txt('Account Team', 150, 690, a, { size: 46, w: 600 });
  cx.save(); cx.font = `400 34px ${FM}`; const pre = cx.measureText('support@').width, hw = cx.measureText('paypa1').width, full = cx.measureText('support@paypa1-secure.com').width; cx.restore();
  txt('support@paypa1-secure.com', 150, 760, a, { size: 34, font: FM, color: '#e6edf3' });
  const f = ss(1.2, 2.0, t);
  if (f > 0) { cx.save(); cx.globalAlpha = f; cx.strokeStyle = RED; cx.lineWidth = 4; rr(150 + pre + 1, 718, hw + 4, 58, 10); cx.stroke(); cx.restore();
    txt('look-alike: “paypa1” not “paypal”', 150, 840, f, { size: 34, color: '#ffb3a8' }); }
  txt('Subject: Your account is suspended', 150, 950, a, { size: 38, w: 500 });
  txt('Hi customer, please verify now.', 150, 1010, a, { size: 34, color: '#9fb0c0' });
}
function sUrgent(t) {
  const a = win(t, 0.3, SC, 0.5, 0.5); card(90, 520, 900, 620, a);
  const p = 1 - Math.abs(Math.sin(t * 3)) * 0.1;
  txt('URGENT', 540, 660, a, { size: 96, w: 800, align: 'center', color: RED });
  txt('Verify within 24 hours', 540, 760, a, { size: 46, align: 'center' });
  txt('or your account is closed', 540, 830, a, { size: 46, align: 'center', color: '#9fb0c0' });
  const cd = ss(2.0, 4.5, t); cx.save(); cx.globalAlpha = a * cd; cx.strokeStyle = AMBER; cx.lineWidth = 8; cx.beginPath(); cx.arc(540, 1010, 60 * p, 0, Math.PI * 2 * (1 - cd)); cx.stroke(); cx.restore();
  txt('Pause. Scammers rush you.', 540, 1220, win(t, 2.6, SC), { size: 44, align: 'center', color: AMBER, w: 600 });
}
function sHover(t) {
  const a = win(t, 0.3, SC, 0.5, 0.5); card(90, 520, 900, 420, a);
  txt('Click here to verify', 150, 640, a, { size: 52, w: 600, color: ICE });
  txt('Your account', 150, 740, a, { size: 40, color: '#9fb0c0' });
  const h = ss(1.6, 2.4, t) * (1 - ss(6.2, 6.9, t));
  if (h > 0) { card(150, 790, 800, 120, h, 22, 'rgba(255,106,88,0.7)'); txt('https://paypa1-secure.com/login', 180, 862, h, { size: 34, font: FM, color: '#ffb3a8' });
    txt('Real destination', 150, 980, h, { size: 30, color: '#9fb0c0' }); }
}
function sDirect(t) {
  const a = win(t, 0.3, SC, 0.5, 0.5); card(90, 520, 900, 340, a, 30);
  const s = 'https://www.paypal.com'; const n = Math.floor(clamp((t - 0.8) / 2.6) * s.length);
  txt(s.slice(0, n) + (Math.floor(t * 3) % 2 === 0 ? '|' : ' '), 140, 690, a, { size: 46, font: FM, color: '#e6edf3' });
  txt('Official site: typed by you', 140, 770, win(t, 3.4, SC), { size: 36, color: GREEN, w: 600 });
  const dn = ss(4.2, 5.0, t); card(90, 920, 900, 140, dn * a, 30, 'rgba(143,224,178,0.6)');
  txt('✓  Your account is fine', 140, 1006, dn * a, { size: 40, color: GREEN, w: 600 });
}
function sTwoStep(t) {
  const a = win(t, 0.3, SC, 0.5, 0.5); card(90, 520, 900, 420, a);
  txt('Two-step verification', 150, 630, a, { size: 46, w: 600 });
  const on = ss(1.6, 2.4, t), x0 = 870 - 150, y0 = 680;
  cx.save(); cx.globalAlpha = a; cx.fillStyle = `rgb(${lerpN(60, 124, on)},${lerpN(72, 196, on)},${lerpN(88, 255, on)})`; rr(x0 - 20, y0 - 30, 140, 70, 35); cx.fill();
  cx.fillStyle = GOLD; cx.beginPath(); cx.arc(x0 + 30 + 70 * on, y0 + 5, 28, 0, 7); cx.fill(); cx.restore();
  const sh = ss(3.0, 4.0, t); cx.save(); cx.globalAlpha = sh * a; cx.strokeStyle = ICE; cx.lineWidth = 5; cx.beginPath();
  cx.moveTo(540, 1080); cx.lineTo(680, 1130); cx.lineTo(680, 1220); cx.lineTo(540, 1300); cx.lineTo(400, 1220); cx.lineTo(400, 1130); cx.closePath(); cx.stroke(); cx.restore();
  txt('Password alone is not enough', 540, 1400, win(t, 4.4, SC), { size: 44, align: 'center', w: 600 });
}
function sPoints(t, sc) {
  const a = win(t, 0.3, SC, 0.5, 0.5); card(90, 520, 900, 900, a);
  txt(sc.head || '', 140, 630, a, { size: 52, w: 600 });
  (sc.points || []).forEach((p, i) => {
    const pa = win(t, 0.8 + i * 0.6, SC, 0.4, 0.4), y = 740 + i * 170, hi = i === sc.hi && t > 3.0;
    if (hi) card(130, y - 60, 820, 120, pa, 24, 'rgba(124,196,255,0.7)');
    cx.save(); cx.globalAlpha = pa; cx.fillStyle = hi ? ICE : '#4a5868'; cx.beginPath(); cx.arc(170, y, 14, 0, 7); cx.fill(); cx.restore();
    txt(p, 210, y + 14, pa, { size: 40, color: hi ? ICE : '#e6edf3', w: hi ? 600 : 500 });
  });
}
function lerpN(a, b, t) { return a + (b - a) * t; }
function sBadge(t, sc) {
  const k = eo(t / 1.5); cx.save(); cx.globalAlpha = clamp(t / 0.5);
  const g = cx.createRadialGradient(540, 860, 40, 540, 860, 380); g.addColorStop(0, 'rgba(124,196,255,0.4)'); g.addColorStop(1, 'rgba(124,196,255,0)');
  cx.fillStyle = g; cx.fillRect(0, 300, W, 1200);
  cx.translate(540, 860); cx.scale(k, k); cx.fillStyle = '#d7dee5'; cx.beginPath();
  for (let i = 0; i < 12; i++) { const r = i % 2 ? 210 : 240, an = i / 12 * Math.PI * 2; cx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } cx.closePath(); cx.fill();
  cx.fillStyle = '#0c1118'; cx.font = `700 110px ${FD}`; cx.textAlign = 'center'; cx.fillText('6/6', 0, 30);
  cx.restore();
  txt(sc.badge || 'Phishing spotter', 540, 1260, clamp((t - 0.8) / 0.6), { size: 70, font: FD, w: 600, align: 'center', color: GOLD });
  txt(sc.sub || 'You checked, paused and verified.', 540, 1340, clamp((t - 1.4) / 0.6), { size: 40, align: 'center', color: '#9fb0c0' });
}
function sClose(t) {
  const a = 1 - ss(SC - 0.4, SC, t);
  if (LOGO) { const lh = 380, lw = lh * LOGO.naturalWidth / LOGO.naturalHeight; cx.save(); cx.globalAlpha = clamp(t / 1.0) * a; cx.drawImage(LOGO, W / 2 - lw / 2, 560, lw, lh); cx.restore(); }
  silverTitle('SILVERFOXNS', 1080, clamp((t - 0.8) / 0.9) * a, 96);
  txt('BEYOND SECURITY. BEYOND LIMITS.', W / 2, 1160, clamp((t - 1.8) / 0.9) * a, { size: 36, align: 'center', color: '#cfd9e2', track: 4 });
  txt('www.silverfoxns.com', W / 2, 1250, clamp((t - 2.6) / 0.8) * a, { size: 32, align: 'center', color: '#8ea3b8', track: 2 });
  txt('siilverfoxn@gmail.com', W / 2, 1310, clamp((t - 3.1) / 0.8) * a, { size: 32, align: 'center', color: '#8ea3b8', track: 2 });
}
const KIND = { points: sPoints, title: sTitle, sender: sSender, urgent: sUrgent, hover: sHover, direct: sDirect, twostep: sTwoStep, badge: sBadge, close: sClose };
const LINES = ['Can you spot a fake email?', 'Check the sender.', 'Urgency is a red flag.', 'Hover before you click.', 'Go direct.', 'Turn on two-step.', 'You are a phishing spotter!', ''];
const SPEC = window.LESSON_SCRIPT || [];
function renderFrame(T) {
  T = clamp(T, 0, DUR - 0.001);
  const idx = Math.floor(T / SC), t = T - idx * SC, sc = Object.assign({ idx }, SPEC[idx] || {});
  cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); cx.save();
  bg(T);
  if (sc.kind !== 'close') header(sc, t);
  const f = KIND[sc.kind]; if (f) f(t, sc, 1);
  if (sc.kind !== 'close' && sc.kind !== 'title') guide(t, sc.bubble || LINES[idx], win(t, 0.2, SC, 0.5, 0.5));
  if (sc.kind === 'title') guide(t, 'Let’s go!', win(t, 0.6, SC, 0.5, 0.5));
  if (sc.kind === 'close') { /* closing card carries the brand */ }
  const edge = Math.min(t, SC - t), fade = 1 - ss(0, 0.35, edge); if (fade > 0.001) { cx.fillStyle = `rgba(3,4,7,${fade})`; cx.fillRect(0, 0, W, H); }
  cx.restore();
}
window.LESSON = { init, setLogo, renderFrame, DUR, W, H };
})();
