'use strict';
// ---------- drawing toolkit: ink lines, ribbons, limbs, the Devil's Eye, the Blood Scythe, the portrait ----------
const INK = '#14101c';
// smooth curve through points (Catmull-Rom)
function curve(c, p, closed, start = true) {
  const n = p.length; if (n < 2) return;
  if (start) c.moveTo(p[0][0], p[0][1]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = closed ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)], b = p[i], d = p[(i + 1) % n], e = closed ? p[(i + 2) % n] : p[Math.min(n - 1, i + 2)];
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
  if (closed) c.closePath();
}
function blob(c, pts, fill, stroke, lw = 1.2) { c.beginPath(); curve(c, pts, true); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
function poly(c, pts, fill, stroke, lw = 1.2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }
function line(c, pts, stroke, lw = 1, cap = 'round') { c.beginPath(); curve(c, pts, false); c.strokeStyle = stroke; c.lineWidth = lw; c.lineCap = cap; c.stroke(); }
function ell(c, x, y, rx, ry, fill, stroke, lw = 1.2, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
// ribbon whose half-width is w(t), t in 0..1
function ribbonPath(c, p, w) {
  const L = [], R = [], n = p.length;
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const h = w(i / (n - 1)); L.push([p[i][0] - dy * h, p[i][1] + dx * h]); R.unshift([p[i][0] + dy * h, p[i][1] - dx * h]);
  }
  c.beginPath(); curve(c, L, false); c.lineTo(R[0][0], R[0][1]); curve(c, R, false, false); c.closePath();
}
function ribbon(c, p, w, fill, stroke, lw = 1) { ribbonPath(c, p, w); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
// tapered limb between two joints with a little muscle in the middle
function limb(c, a, b, ra, rb, fill, stroke, bulge = 1.08, lw = 1.2) {
  let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const nx = -dy, ny = dx, rm = (ra + rb) / 2 * bulge, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], an = Math.atan2(dy, dx);
  c.beginPath(); c.moveTo(a[0] + nx * ra, a[1] + ny * ra); c.quadraticCurveTo(m[0] + nx * rm * 1.1, m[1] + ny * rm * 1.1, b[0] + nx * rb, b[1] + ny * rb);
  c.arc(b[0], b[1], rb, an + PI / 2, an - PI / 2, true); c.quadraticCurveTo(m[0] - nx * rm * 1.1, m[1] - ny * rm * 1.1, a[0] - nx * ra, a[1] - ny * ra); c.arc(a[0], a[1], ra, an - PI / 2, an + PI / 2, true); c.closePath();
  c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function lg(c, x0, y0, x1, y1, ...st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
function rg(c, x, y, r0, r1, ...st) { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
// two-bone IK: returns the middle joint
function ik(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01; const m = l1 + l2 - .3; if (d > m) { b[0] = a[0] + dx / d * m; b[1] = a[1] + dy / d * m; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; }
  const k = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), an = Math.atan2(dy, dx) + bend * Math.acos(k); return [a[0] + Math.cos(an) * l1, a[1] + Math.sin(an) * l1];
}
// soft glow sprites, cached by colour
const glowCache = {};
function glowSprite(col) { const k = col.join(); if (!glowCache[k]) { const s = mkCanvas(128, 128), c = s.getContext('2d'); c.fillStyle = rg(c, 64, 64, 0, 64, [0, rgb(col, 1)], [.18, rgb(col, .55)], [.45, rgb(col, .17)], [1, rgb(col, 0)]); c.fillRect(0, 0, 128, 128); glowCache[k] = s; } return glowCache[k]; }
let NOGLOW = 0; // raised while figure() paints, so light never gets an ink outline
function glow(c, x, y, r, col, a = 1) { if (NOGLOW) return; if (a <= 0 || r <= 0) return; const op = c.globalCompositeOperation, al = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * Math.min(1, a); c.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = al; c.globalCompositeOperation = op; }
// four-pointed glint used for telegraphs and perfect timing
function glint(c, x, y, r, col = '#fff', rot = 0) { if (r <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .1 : r * (i % 4 ? .45 : 1), a = i * PI / 4; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); c.restore(); }

const RED = [255, 40, 46], BLOOD = [190, 10, 28];
// branching veins, as a list of polylines with widths
function growVeins(r, x, y, a, len, w, out, wander = .5, depth = 0) {
  const p = [[x, y]]; const n = Math.max(3, len / 6 | 0);
  for (let i = 0; i < n; i++) { a += r(-wander, wander); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; p.push([x, y]); if (depth < 4 && r() < .28) growVeins(r, x, y, a + r(.4, 1) * (r() < .5 ? -1 : 1), len * r(.3, .6), w * .6, out, wander, depth + 1); }
  out.push([p, w]); return out;
}

// ---------- the Devil's Eye ----------
const EYE = {};
(function () {
  const S = 512, H = S / 2, r = rng(666);
  const b = EYE.ball = mkCanvas(S, S), c = b.getContext('2d');
  c.beginPath(); c.arc(H, H, H - 2, 0, TAU); c.clip();
  c.fillStyle = rg(c, H * .85, H * .75, 20, H * 1.25, [0, '#fff3ea'], [.4, '#f1d6cc'], [.68, '#cf8d86'], [.88, '#7c2a2e'], [1, '#2c080d']); c.fillRect(0, 0, S, S);
  for (let i = 0; i < 46; i++) { const a = r(TAU); c.fillStyle = `rgba(190,30,40,${r(.03, .1)})`; c.beginPath(); c.ellipse(H + Math.cos(a) * r(120, 240), H + Math.sin(a) * r(120, 240), r(20, 70), r(10, 40), a, 0, TAU); c.fill(); }
  const v = []; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + r(-.08, .08); growVeins(r, H + Math.cos(a) * 254, H + Math.sin(a) * 254, a + PI + r(-.3, .3), r(85, 165), r(2.4, 6.2), v, .38); }
  for (const [p, w] of v) { line(c, p.map(q => [q[0] + 1.5, q[1] + 2]), 'rgba(70,0,8,.35)', w + 1.5); line(c, p, `rgb(${r(140, 200) | 0},${r(4, 24) | 0},${r(16, 34) | 0})`, w); if (w > 2.4) line(c, p.map(q => [q[0] - .8, q[1] - .8]), 'rgba(255,120,110,.45)', w * .28); }
  const ir = EYE.iris = mkCanvas(S, S), d = ir.getContext('2d');
  d.beginPath(); d.arc(H, H, H - 4, 0, TAU); d.clip();
  d.fillStyle = rg(d, H, H, 30, H, [0, '#2a0005'], [.3, '#8a0612'], [.55, '#d3121f'], [.8, '#8d0714'], [.93, '#2a0207'], [1, '#080002']); d.fillRect(0, 0, S, S);
  for (let i = 0; i < 520; i++) { const a = r(TAU), q0 = r(80, 115), q1 = r(150, 246), w = r(-.06, .06), m = (q0 + q1) / 2; const hot = r(); line(d, [[H + Math.cos(a) * q0, H + Math.sin(a) * q0], [H + Math.cos(a + w) * m, H + Math.sin(a + w) * m], [H + Math.cos(a) * q1, H + Math.sin(a) * q1]], hot < .35 ? `rgba(255,${r(70, 150) | 0},70,${r(.15, .5)})` : hot < .7 ? `rgba(220,10,24,${r(.2, .5)})` : `rgba(30,0,4,${r(.3, .6)})`, r(.8, 3)); }
  d.globalCompositeOperation = 'lighter'; d.fillStyle = rg(d, H, H * 1.5, 10, H, 'rgba(255,60,30,.5)', 'rgba(255,20,20,0)'); d.fillRect(0, 0, S, S); d.globalCompositeOperation = 'source-over';
  d.strokeStyle = 'rgba(8,0,2,.9)'; d.lineWidth = 24; d.beginPath(); d.arc(H, H, H - 8, 0, TAU); d.stroke();
  // gothic metal frame: thorned ring, claws, cruciform finials
  const f = EYE.frame = mkCanvas(S * 1.5, S * 1.5), e = f.getContext('2d'); e.translate(S * .75, S * .75); e.scale(.96, .96);
  const metal = lg(e, -250, -280, 250, 290, '#8c8794', '#3d3944', '#1a1720', '#524c5a', '#17141c');
  for (let i = 0; i < 4; i++) { e.save(); e.rotate(i * PI / 2); const L = i === 2 ? 375 : i === 0 ? 332 : 318; blob(e, [[-58, -236], [-30, -262], [-36, -286], [-13, -292], [0, -L], [13, -292], [36, -286], [30, -262], [58, -236]], metal, '#0a080d', 5); line(e, [[0, -L + 18], [0, -262]], 'rgba(220,215,230,.5)', 3); ell(e, 0, -272, 9, 9, '#a30d1c', '#0a080d', 3); e.restore(); }
  for (let i = 0; i < 16; i++) { if (i % 4 === 0) continue; e.save(); e.rotate(i * PI / 8); poly(e, [[-17, -240], [(i % 2 ? 10 : 0), i % 2 ? -276 : -300], [17, -240]], metal, '#0a080d', 4); e.restore(); }
  e.beginPath(); e.arc(0, 0, 254, 0, TAU); e.arc(0, 0, 204, 0, TAU, true); e.fillStyle = metal; e.fill(); e.lineWidth = 6; e.strokeStyle = '#0a080d'; e.stroke();
  e.beginPath(); e.arc(0, 0, 232, 0, TAU); e.lineWidth = 3; e.strokeStyle = 'rgba(0,0,0,.6)'; e.stroke(); e.beginPath(); e.arc(0, 0, 246, 3.5, 5.2); e.lineWidth = 6; e.strokeStyle = 'rgba(235,230,245,.65)'; e.stroke();
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; ell(e, Math.cos(a) * 232, Math.sin(a) * 232, 6, 6, '#97919f', '#0a080d', 2); }
  for (let i = 0; i < 8; i++) { e.save(); e.rotate(i * PI / 4 + PI / 8); poly(e, [[-20, -212], [-7, -184], [0, -152], [7, -184], [20, -212]], metal, '#0a080d', 4); line(e, [[-3, -206], [0, -164]], 'rgba(230,225,240,.4)', 3); e.restore(); }
})();
// o: {lx,ly look direction -1..1, dil pupil size, lid 0 open..1 shut, frame, a glow}
function drawEye(c, x, y, r, o = {}) {
  const lx = clamp(o.lx || 0, -1, 1), ly = clamp(o.ly || 0, -1, 1), dil = o.dil === undefined ? 1 : o.dil, br = r * .82;
  if (o.a) glow(c, x, y, r * 4.2, RED, o.a);
  c.save(); c.beginPath(); c.arc(x, y, br, 0, TAU); c.clip();
  c.drawImage(EYE.ball, x - br, y - br, br * 2, br * 2);
  const ix = x + lx * br * .4, iy = y + ly * br * .4, ir = br * .56, sq = 1 - Math.hypot(lx, ly) * .14;
  c.save(); c.translate(ix, iy); const an = Math.atan2(ly, lx); c.rotate(an); c.scale(sq, 1); c.rotate(-an); c.drawImage(EYE.iris, -ir, -ir, ir * 2, ir * 2);
  ell(c, 0, 0, ir * .27 * dil, ir * .46 * Math.sqrt(dil), '#050001'); c.restore();
  c.fillStyle = rg(c, x - br * .1, y - br * .1, br * .55, br * 1.05, 'rgba(20,0,4,0)', 'rgba(18,0,4,.75)'); c.fillRect(x - br, y - br, br * 2, br * 2);
  if (o.lid > 0) { const k = br * 2 * o.lid; c.fillStyle = '#3a0c12'; c.beginPath(); c.moveTo(x - br, y - br); c.lineTo(x + br, y - br); c.lineTo(x + br, y - br + k * .55); c.quadraticCurveTo(x, y - br + k * 1.25, x - br, y - br + k * .55); c.fill(); c.strokeStyle = '#120205'; c.lineWidth = br * .09; c.stroke(); }
  ell(c, x - br * .34, y - br * .4, br * .2, br * .12, 'rgba(255,255,255,.85)', null, 0, -.6); ell(c, x + br * .36, y + br * .42, br * .09, br * .05, 'rgba(255,220,220,.45)', null, 0, -.6);
  c.restore();
  if (o.frame !== false) c.drawImage(EYE.frame, x - r * 1.5, y - r * 1.5, r * 3, r * 3);
}

// ---------- the Blood Scythe: shaft runs along +x, blade hangs to +y ----------
const SC = { len: 66, back: -60, tip: [20, 98], mid: [80, 46], S: 4, ox: 74, oy: 46, w: 176, h: 156 };
(function () {
  const s = SC.img = mkCanvas(SC.w * SC.S, SC.h * SC.S), c = s.getContext('2d'), r = rng(77); c.scale(SC.S, SC.S); c.translate(SC.ox, SC.oy);
  const metal = lg(c, 0, -4, 0, 4, '#77707f', '#35303c', '#120f16');
  // shaft, with a slight organic S-bend and bindings
  const sh = [[SC.back, 1.5], [-30, -1], [0, .5], [30, 1.2], [56, -1], [70, -4]];
  ribbon(c, sh, t => 2.5 + (t > .9 ? 1.2 : 0), metal, '#09070c', 1);
  line(c, sh.map(p => [p[0], p[1] - 1.1]), 'rgba(205,198,220,.45)', .6);
  for (const x of [-46, -42, -14, -10, -6, 12, 16, 40, 44]) { c.save(); c.translate(x, 0); c.rotate(.25); c.fillStyle = '#1d1822'; c.fillRect(-1.2, -3.6, 2.4, 7.4); c.fillStyle = '#8f1220'; c.fillRect(-.5, -3.6, .8, 7.4); c.restore(); }
  blob(c, [[SC.back - 12, 2], [SC.back - 2, -2.5], [SC.back + 5, 0], [SC.back, 5.5]], metal, '#09070c', .9);
  // blade
  const outer = [[58, -8], [74, 2], [83, 24], [80, 52], [62, 78], [40, 92], [18, 99]], inner = [[18, 99], [38, 82], [52, 62], [58, 40], [55, 20], [47, 8]];
  const blade = () => { c.beginPath(); curve(c, outer, false); curve(c, inner, false, false); c.closePath(); };
  blade(); c.fillStyle = lg(c, 86, 10, 34, 66, '#31030a', '#6d0714', '#b40e1e', '#ff4a44'); c.fill();
  c.save(); blade(); c.clip();
  // forged layers
  for (let i = 0; i < 7; i++) { const k = i / 7; line(c, outer.map((p, j) => { const q = inner[clamp(5 - Math.round(j * 5 / 6), 0, 5)]; return [lerp(p[0], q[0], k) + r(-1, 1), lerp(p[1], q[1], k) + r(-1, 1)]; }), `rgba(${i % 2 ? '20,0,4' : '255,70,70'},.16)`, 2); }
  const v = []; for (const [x, y, a, l] of [[60, 0, .9, 60], [70, 6, 1.4, 70], [80, 30, 1.9, 50], [76, 54, 2.3, 46], [60, 76, 2.7, 34], [66, 22, 1.7, 46]]) growVeins(r, x, y, a, l, 1.9, v, .3);
  for (const [p, w] of v) { line(c, p, '#1c0005', w + .9); line(c, p, '#ff2c38', w * .62); }
  c.restore();
  line(c, outer.slice(1, 5), 'rgba(255,240,236,.7)', .9); line(c, inner, '#ffd2c8', 1.5); line(c, inner.map(p => [p[0] + 2.4, p[1] - .4]), 'rgba(255,90,80,.5)', 1.6); blade(); c.strokeStyle = '#12020a'; c.lineWidth = 1.1; c.stroke();
  // thorns on the spine, rear fang and collar
  for (const [x, y, a] of [[79, 12, -.2], [84, 34, .12], [77, 60, .6]]) { c.save(); c.translate(x, y); c.rotate(a); poly(c, [[-3, -5], [8, -3], [-2, 6]], '#4a0610', '#12020a', .9); c.restore(); }
  blob(c, [[56, -5], [62, -16], [76, -33], [70, -15], [68, -2]], lg(c, 56, -5, 76, -33, '#3b0510', '#c01a28'), '#12020a', 1);
  ell(c, 62, -1, 8, 7.5, metal, '#09070c', 1.1); ell(c, 62, -1, 4.2, 4.2, '#c2101f', '#09070c', .8); ell(c, 61, -2.2, 1.2, 1, '#ffd0c8'); c.beginPath(); c.arc(62, -1, 10.6, 0, TAU); c.strokeStyle = '#120a10'; c.lineWidth = 1.2; c.stroke(); for (const a of [-2.2, -.9, .4, 1.8]) { c.beginPath(); c.arc(62 + Math.cos(a) * 10.6, -1 + Math.sin(a) * 10.6, 2.4, a, a + PI * 1.3); c.strokeStyle = '#c8c0d8'; c.lineWidth = .8; c.stroke(); }
})();
// f = +1/-1 picks which side the blade is on; heat adds the blood aura
function drawScythe(c, x, y, a, f = 1, heat = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(1, f);
  c.drawImage(SC.img, -SC.ox, -SC.oy, SC.w, SC.h);
  if (heat > 0) { glow(c, 66, 36, 62, RED, heat * .5); const op = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, heat) * .55; c.drawImage(SC.img, -SC.ox, -SC.oy, SC.w, SC.h); c.globalAlpha = 1; c.globalCompositeOperation = op; }
  c.restore();
}
function scythePoint(x, y, a, f, p) { const py = p[1] * f; return [x + p[0] * Math.cos(a) - py * Math.sin(a), y + p[0] * Math.sin(a) + py * Math.cos(a)]; }

// ---------- key art of the protagonist (title, menus, dialogue) ----------
const Portrait = { w: 1000, h: 1120, eye: [500, 812, 54], img: null }; // painted in model-girl.js
