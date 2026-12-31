'use strict';
// ---------- The interface in the language of the title screen ----------
// Matte black, dark crimson, aged bone. Chamfered plaques with a double hairline (the menu's buttons), small watching eyes,
// bleeding edges, runes and cracks. Loaded after titleart.js: it replaces the frames in `Orn` (page, bar, hud, stone, boss, crest),
// `panel`/`rule`, and the draw functions of the HUD, dialogue, award, shop and pause menu. Logic and controls stay in ui.js.
const Dk = {
  bone: '#d6c8c4', dim: '#8a7c80', faint: '#5d535b', crim: '#d62838', dcrim: '#6e0512', hot: '#ff6a66',
  // a half-open watching eye: crimson iris, vertical slit, black lids
  eye(c, x, y, w, open = 1, look = [0, 0], a = 1) {
    if (open < .05) { c.strokeStyle = `rgba(190,30,48,${.3 * a})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); return; }
    const hh = w * .5 * open; c.save(); c.globalAlpha *= a; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - hh * 2, x + w, y); c.quadraticCurveTo(x, y + hh * 2, x - w, y); c.closePath(); c.fillStyle = '#0a0204'; c.fill(); c.save(); c.clip();
    const ix = x + look[0] * w * .35, iy = y + look[1] * hh * .5, R = Math.min(hh * 1.15, w * .42); c.fillStyle = rg(c, ix, iy, 0, R, '#ff4a50', '#c4162c', '#4a0510'); c.beginPath(); c.arc(ix, iy, R, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.ellipse(ix, iy, Math.max(.7, R * .16), R * .85, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = 'rgba(214,200,196,.55)'; c.lineWidth = 1; c.stroke(); c.restore();
  },
  // the menu button's outline: flat top and bottom, pointed ends
  hex(c, x, y, w, h, ins = 0, tip = 16) { const hw = w / 2, hh = h / 2, t = Math.min(tip, w / 3); c.beginPath(); c.moveTo(x - hw + t + ins, y - hh + ins); c.lineTo(x + hw - t - ins, y - hh + ins); c.lineTo(x + hw - ins, y); c.lineTo(x + hw - t - ins, y + hh - ins); c.lineTo(x - hw + t + ins, y + hh - ins); c.lineTo(x - hw + ins, y); c.closePath(); },
  dia(c, x, y, s, col) { c.save(); c.translate(x, y); c.rotate(PI / 4); c.fillStyle = col; c.fillRect(-s / 2, -s / 2, s, s); c.restore(); },
  drop(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s * 1.5); c.quadraticCurveTo(x + s, y + s * .2, x, y + s); c.quadraticCurveTo(x - s, y + s * .2, x, y - s * 1.5); c.fill(); },
  // a small made-up glyph, three or four strokes
  rune(c, x, y, s, seed, col) { const r = rng(seed), P = [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5], [.5, 0], [.5, 1], [0, .5], [1, .5]]; c.strokeStyle = col; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); for (let i = 0, n = 3 + (r() * 2 | 0); i < n; i++) { const a = P[r(0, P.length) | 0], b = P[r(0, P.length) | 0]; c.moveTo(x + a[0] * s, y + a[1] * s); c.lineTo(x + b[0] * s, y + b[1] * s); } c.stroke(); },
  // lancet arch, as in the windows of the title
  lancet(c, x, y, w, h) { c.moveTo(x, y + h); c.lineTo(x, y + h * .36); c.quadraticCurveTo(x + w * .02, y + h * .14, x + w / 2, y); c.quadraticCurveTo(x + w * .98, y + h * .14, x + w, y + h * .36); c.lineTo(x + w, y + h); c.closePath(); },
  // a drip that runs from an edge
  drip(c, x, y, L, w, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .3, y + L * .6, x - w * .5, y + L); c.arc(x, y + L, w * .5, PI, 0, true); c.quadraticCurveTo(x + w * .3, y + L * .6, x + w, y); c.closePath(); c.fill(); },
  // desaturate any colour towards grey and darken it (for map colours of every region, including future ones)
  mute(hex, k = .6) { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), g = (v[0] + v[1] + v[2]) / 3; return '#' + v.map(q => Math.round((q * (1 - k) + g * k) * .8).toString(16).padStart(2, '0')).join(''); },
  caps(c, s, x, y, size, col, align = 'center', sp = 6, o = {}) { text(c, s.toUpperCase(), x, y, size, col, align, Object.assign({ sp }, o)); },
};

// ---- frames
Dk.wob = (pts, r, j) => { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 34)); for (let k = 0; k < n; k++) { const t = k / n; o.push([a[0] + (b[0] - a[0]) * t + (k ? r(-j, j) : 0), a[1] + (b[1] - a[1]) * t + (k ? r(-j, j) : 0)]); } } return o; };
Dk.out = (w, h, cut, ins) => [[cut + ins, ins], [w - cut - ins, ins], [w - ins, cut + ins], [w - ins, h - cut - ins], [w - cut - ins, h - ins], [cut + ins, h - ins], [ins, h - cut - ins], [ins, cut + ins]];
Dk.trace = (c, p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };

Orn.page = function (w, h) {
  return this.once(`dpage${w | 0}x${h | 0}`, w + 80, h + 80, c => {
    c.translate(40, 40); const r = rng((w * 7 + h) | 0), cut = Math.min(24, h / 6), P = Dk.wob(Dk.out(w, h, cut, 0), r, 1.6);
    c.save(); c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 28 * RS; Dk.trace(c, P); c.fillStyle = lg(c, 0, 0, 0, h, 'rgba(12,4,8,.97)', 'rgba(6,2,5,.98)', 'rgba(3,1,3,.985)'); c.fill(); c.restore();
    c.save(); Dk.trace(c, P); c.clip();
    for (let i = 0; i < 9; i++) { const x = r(w), y = r(h), q = r(60, 220); c.fillStyle = rg(c, x, y, 0, q, r() < .5 ? 'rgba(90,6,18,.11)' : 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)'); c.fillRect(x - q, y - q, q * 2, q * 2); }
    c.fillStyle = rg(c, w / 2, h * 1.15, 0, w * .6, 'rgba(120,6,22,.16)', 'rgba(0,0,0,0)'); c.fillRect(0, 0, w, h); grain(c, w, h, .2, 'source-over');
    // bleeding from the top edge
    for (let i = 0, n = Math.max(3, w / 170 | 0); i < n; i++) Dk.drip(c, 40 + r(w - 80), 0, r(10, Math.min(70, h * .3)), r(1, 2.4), 'rgba(110,6,22,.5)');
    // cracks from two corners
    for (const [X, Y, sx, sy] of [[0, h, 1, -1], [w, 0, -1, 1]]) { let x = X, y = Y; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 7; i++) { x += sx * r(6, 20); y += sy * r(2, 16) * (r() < .5 ? 1 : -.4); c.lineTo(x, y); } c.strokeStyle = 'rgba(214,200,196,.09)'; c.lineWidth = .8; c.stroke(); }
    // runes along the foot of the page
    if (w > 300) for (let i = 0, n = Math.min(9, w / 90 | 0); i < n; i++) { const x = 70 + i * 17; Dk.rune(c, x, h - 26, 7, i * 31 + w | 0, 'rgba(214,200,196,.13)'); Dk.rune(c, w - x - 7, h - 26, 7, i * 17 + h | 0, 'rgba(214,200,196,.13)'); }
    c.restore();
    // double hairline: bone outside, crimson within (the plaque of the menu)
    Dk.trace(c, P); c.strokeStyle = 'rgba(160,142,142,.3)'; c.lineWidth = 1.3; c.stroke(); Dk.trace(c, Dk.out(w, h, cut, 7)); c.strokeStyle = 'rgba(214,40,56,.34)'; c.lineWidth = 1; c.stroke();
    // diamonds on the chamfers, ticks at mid-edges
    for (const [x, y] of [[cut / 2, cut / 2], [w - cut / 2, cut / 2], [w - cut / 2, h - cut / 2], [cut / 2, h - cut / 2]]) { Dk.dia(c, x, y, 6, 'rgba(214,40,56,.85)'); c.fillStyle = rg(c, x, y, 0, 14, 'rgba(214,40,56,.25)', 'rgba(0,0,0,0)'); c.fillRect(x - 14, y - 14, 28, 28); }
    c.strokeStyle = 'rgba(160,142,142,.35)'; c.lineWidth = 1; c.beginPath(); for (const x of [w * .25, w * .75]) { c.moveTo(x, -4); c.lineTo(x, 7); c.moveTo(x, h + 4); c.lineTo(x, h - 7); } for (const y of [h / 2]) { c.moveTo(-4, y); c.lineTo(7, y); c.moveTo(w + 4, y); c.lineTo(w - 7, y); } c.stroke();
    if (w > 420) { c.fillStyle = '#040102'; c.fillRect(w / 2 - 38, -8, 76, 18); Dk.hex(c, w / 2, 1, 70, 17, 0, 12); c.fillStyle = '#0a0205'; c.fill(); c.strokeStyle = 'rgba(214,40,56,.55)'; c.lineWidth = 1; c.stroke(); Dk.eye(c, w / 2, 1, 18, .62); for (const s of [-1, 1]) Dk.dia(c, w / 2 + s * 46, 1, 4, 'rgba(160,142,142,.5)'); Dk.drop(c, w / 2, h - 3, 3.4, 'rgba(150,8,24,.95)'); }
    else { Dk.dia(c, w / 2, 0, 7, '#0a0205'); Dk.dia(c, w / 2, 0, 4, 'rgba(214,40,56,.9)'); }
  });
};
Orn.bar = function (w) {
  return this.once('dbar' + (w | 0), w + 20, 44, c => {
    c.translate(w / 2 + 10, 22);
    for (const s of [-1, 1]) { ribbon(c, [[s * 12, 0], [s * w * .25, s * .6], [s * w * .5, 0]], t => 1.1 * (1 - t) + .15, 'rgba(190,172,170,.6)'); c.strokeStyle = 'rgba(214,40,56,.3)'; c.lineWidth = .8; c.beginPath(); c.moveTo(s * 14, 4); c.lineTo(s * w * .3, 4); c.stroke(); Dk.dia(c, s * w * .5 - s * 2, 0, 3.2, 'rgba(160,142,142,.55)'); Dk.dia(c, s * 22, 0, 4, 'rgba(160,142,142,.6)'); }
    Dk.dia(c, 0, 0, 9, '#080204'); c.strokeStyle = 'rgba(214,40,56,.8)'; c.lineWidth = 1; c.strokeRect(-4.5, -4.5, 9, 9); Dk.dia(c, 0, 0, 4.5, '#c4162c'); Dk.drop(c, 0, 12, 2.4, 'rgba(150,8,24,.9)');
  });
};
Orn.crest = function (c, x, y, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k);
  for (const s of [-1, 1]) { ribbon(c, [[s * 26, 0], [s * 80, s * -.5], [s * 150, 0]], t => 1.3 * (1 - t) + .15, 'rgba(190,172,170,.55)'); for (let i = 0; i < 3; i++) { const X = s * (44 + i * 26), L = 14 - i * 3; c.strokeStyle = 'rgba(214,40,56,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X, 0); c.lineTo(X + s * 3, -L); c.stroke(); } Dk.dia(c, s * 156, 0, 4, 'rgba(160,142,142,.55)'); }
  Dk.hex(c, 0, 0, 62, 24, 0, 14); c.fillStyle = '#080204'; c.fill(); c.strokeStyle = 'rgba(214,40,56,.7)'; c.lineWidth = 1.2; c.stroke(); Dk.hex(c, 0, 0, 62, 24, 4, 11); c.strokeStyle = 'rgba(214,40,56,.25)'; c.lineWidth = 1; c.stroke(); Dk.eye(c, 0, 0, 22, .75, [Math.sin(G.time * .7) * .6, 0]); c.restore();
};
Orn.hud = function () {
  return this.once('dhud', 420, 190, c => {
    const x = 82, y = 84;
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .1; if (Math.abs(a - .02) < .3 || Math.abs(a - TAU - .02) < .3) continue; const R = 66, L = i % 2 ? 11 : 17; poly(c, [[x + Math.cos(a - .05) * R, y + Math.sin(a - .05) * R], [x + Math.cos(a + .2) * (R + L), y + Math.sin(a + .2) * (R + L)], [x + Math.cos(a + .06) * R, y + Math.sin(a + .06) * R]], '#0a0306', 'rgba(150,132,132,.4)', 1); }
    c.beginPath(); c.arc(x, y, 67, 0, TAU); c.arc(x, y, 46, 0, TAU, true); c.fillStyle = '#060204'; c.fill();
    for (const [R, col, w] of [[67, 'rgba(176,158,156,.55)', 1.4], [65, 'rgba(214,40,56,.35)', 1], [48, 'rgba(176,158,156,.5)', 1.2], [50, 'rgba(214,40,56,.3)', 1]]) { c.beginPath(); c.arc(x, y, R, 0, TAU); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    for (const a of [-PI / 2, PI / 2, PI, -.02]) { Dk.dia(c, x + Math.cos(a) * 66, y + Math.sin(a) * 66, 7, '#060204'); Dk.dia(c, x + Math.cos(a) * 66, y + Math.sin(a) * 66, 4, 'rgba(214,40,56,.85)'); }
    // the branch that carries the life and cadence
    ribbon(c, [[x + 68, y + 1], [x + 200, y + 2], [x + 322, y]], t => 1.3 * (1 - t * .8) + .2, 'rgba(176,158,156,.5)'); c.strokeStyle = 'rgba(214,40,56,.28)'; c.lineWidth = .8; c.beginPath(); c.moveTo(x + 80, y + 6); c.lineTo(x + 270, y + 6); c.stroke();
    for (const X of [96, 184, 262]) Dk.dia(c, x + X, y + 1, 4, 'rgba(160,142,142,.55)'); Dk.hex(c, x + 330, y, 22, 12, 0, 5); c.fillStyle = '#080204'; c.fill(); c.strokeStyle = 'rgba(214,40,56,.6)'; c.lineWidth = 1; c.stroke(); Dk.eye(c, x + 330, y, 7, .7);
  });
};
Orn.stone = function (on) {
  return this.once('dstone' + on, 40, 52, c => {
    c.translate(20, 25); Dk.hex(c, 0, 0, 38, 24, 0, 9); c.fillStyle = on ? '#14030a' : '#0a0508'; c.fill(); c.strokeStyle = on ? 'rgba(214,40,56,.8)' : 'rgba(150,132,132,.32)'; c.lineWidth = 1.2; c.stroke(); Dk.hex(c, 0, 0, 38, 24, 4, 7); c.strokeStyle = on ? 'rgba(214,40,56,.28)' : 'rgba(150,132,132,.12)'; c.lineWidth = 1; c.stroke();
    if (on) { Dk.eye(c, 0, 0, 12, .95); Dk.drop(c, 0, 17, 2.2, 'rgba(150,8,24,.85)'); } else { c.strokeStyle = 'rgba(120,108,112,.55)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(0, 5, 11, 0); c.stroke(); c.lineWidth = .8; c.beginPath(); c.moveTo(-5, 2); c.lineTo(-6, 6); c.moveTo(0, 3.2); c.lineTo(0, 7); c.moveTo(5, 2); c.lineTo(6, 6); c.stroke(); }
  });
};
Orn.boss = function (w) {
  return this.once('dboss' + w, w + 140, 74, c => {
    c.translate(70, 34); c.fillStyle = 'rgba(2,0,2,.88)'; c.fillRect(-4, -4, w + 8, 20); c.strokeStyle = 'rgba(160,142,142,.5)'; c.lineWidth = 1; c.strokeRect(-4, -4, w + 8, 20); c.strokeStyle = 'rgba(214,40,56,.35)'; c.strokeRect(-7.5, -7.5, w + 15, 27);
    for (let i = 1; i < 4; i++) { const X = w * i / 4; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, 12); c.stroke(); Dk.dia(c, X, -8, 3.4, 'rgba(160,142,142,.5)'); Dk.dia(c, X, 20, 3.4, 'rgba(160,142,142,.3)'); }
    for (const s of [0, 1]) { const X = s ? w + 6 : -6, d = s ? 1 : -1; for (const [o, cl] of [[10, 'rgba(160,142,142,.5)'], [24, 'rgba(214,40,56,.4)']]) { ribbon(c, [[X + d * o, 6], [X + d * (o + 24), 6.5], [X + d * (o + 50), 6]], t => 1 - t * .85, cl); } Dk.hex(c, X + d * 26, 6, 44, 28, 0, 12); c.fillStyle = '#080204'; c.fill(); c.strokeStyle = 'rgba(214,40,56,.75)'; c.lineWidth = 1.2; c.stroke(); Dk.eye(c, X + d * 26, 6, 15, .8); }
    Dk.dia(c, w / 2, 26, 6, '#080204'); Dk.dia(c, w / 2, 26, 3.4, 'rgba(214,40,56,.9)');
  });
};
window.panel = function (c, x, y, w, h, a = .95) { c.save(); c.globalAlpha *= Math.min(1, a + .04); blit(c, Orn.page(w, h), x - 40, y - 40); c.restore(); };
window.rule = function (c, x, y, w, a = 1) { c.save(); c.globalAlpha *= a; blit(c, Orn.bar(w), x - w / 2 - 10, y - 22); c.restore(); };

// a button-like plaque for rows, prompts and notices
Dk.plaque = (c, x, y, w, h, on, beat = 0, eyes = true) => {
  if (on) glow(c, x, y + 4, w * .45, [170, 10, 34], .22 + .1 * beat);
  Dk.hex(c, x, y, w, h, 0, 14); c.fillStyle = on ? 'rgba(26,3,8,.93)' : 'rgba(6,3,5,.88)'; c.fill(); c.lineJoin = 'miter'; c.lineWidth = on ? 1.7 : 1; c.strokeStyle = on ? `rgba(214,40,56,${.7 + .25 * beat})` : 'rgba(150,132,132,.24)'; c.stroke(); Dk.hex(c, x, y, w, h, 5, 14); c.lineWidth = 1; c.strokeStyle = on ? 'rgba(214,40,56,.3)' : 'rgba(150,132,132,.1)'; c.stroke();
  if (eyes) for (const s of [-1, 1]) { const ex = x + s * (w / 2 + 20); if (on) Dk.eye(c, ex, y, 13, .6 + .4 * Math.max(0, Math.sin(G.time * .9 + s)), [Math.sin(G.time * .6) * .6, 0]); else Dk.dia(c, ex, y, 4, 'rgba(150,132,132,.28)'); }
};
Dk.shade = (c, y0, y1, a = .7) => { c.fillStyle = lg(c, 0, y0, 0, y1, 'rgba(2,0,3,0)', `rgba(2,0,3,${a})`); c.fillRect(0, Math.min(y0, y1), VW, Math.abs(y1 - y0)); };

// ---- heads-up display
drawHUD = function (c, dt) {
  const h = G.hero, low = h.hp <= 1; HUD.blood = damp(HUD.blood, h.blood, 9, dt); HUD.tears = Math.abs(HUD.tears - h.tears) < 1 ? h.tears : damp(HUD.tears, h.tears, 8, dt); HUD.tT = G.tearPop ? 0 : HUD.tT + dt; G.tearPop = 0;
  const cx = 82, cy = 84, R = 46, lk = h.look || [0, 0]; HUD.look[0] = damp(HUD.look[0], lk[0], 7, dt); HUD.look[1] = damp(HUD.look[1], lk[1], 7, dt);
  { const g = c.createRadialGradient(cx, cy, 30, cx, cy, 190); g.addColorStop(0, 'rgba(4,0,6,.78)'); g.addColorStop(.55, 'rgba(4,0,6,.5)'); g.addColorStop(1, 'rgba(4,0,6,0)'); c.fillStyle = g; c.fillRect(0, 0, 380, 270); } blit(c, Orn.hud(), 0, 0); const q = HUD.blood / h.maxblood, a0 = PI * .5; c.lineCap = 'butt'; c.strokeStyle = 'rgba(30,2,8,.92)'; c.lineWidth = 9; c.beginPath(); c.arc(cx, cy, 56.5, 0, TAU); c.stroke();
  c.strokeStyle = lg(c, 0, cy + 56, 0, cy - 56, '#8a0a1c', '#e0303c'); c.beginPath(); c.arc(cx, cy, 56.5, a0, a0 + TAU * q); c.stroke(); c.strokeStyle = 'rgba(255,170,160,.4)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, 58.6, a0, a0 + TAU * q); c.stroke(); if (q > .02) glow(c, cx + Math.cos(a0 + TAU * q) * 56, cy + Math.sin(a0 + TAU * q) * 56, 18, RED, .7);
  for (const k of [25, 50, 75]) { const a = a0 + TAU * k / h.maxblood; line(c, [[cx + Math.cos(a) * 51, cy + Math.sin(a) * 51], [cx + Math.cos(a) * 62, cy + Math.sin(a) * 62]], '#050105', 2.4); }
  const bt = Math.pow(Math.max(0, Math.sin(G.time * (low ? 6 : 2.1))), 8); drawEye(c, cx, cy, (R + 8) * (1 + bt * .03 + h.pulse * .04), { frame: false, lx: HUD.look[0], ly: HUD.look[1], dil: 1.15 - q * .35 - G.gaze * .3, a: h.pulse * .4 + G.gaze * .3 + (low ? bt * .5 : 0), lid: G.gaze > .5 ? 0 : h.state === 'dead' ? 1 : G.time % 6.1 > 5.97 ? 1 : .16 });
  for (let i = 0; i < h.maxhp; i++) { const x = 168 + i * 31, y = 50 + (i % 2) * 5, on = i < h.hp, k = low && on ? 1 + bt * .16 : 1; if (on) glow(c, x, y, 24, RED, .2 + (low ? bt * .45 : 0)); c.save(); c.translate(x, y); c.scale(k, k); blit(c, Orn.stone(on), -20, -25); c.restore(); }
  for (let i = 0; i < 3; i++) { const x = 166 + i * 20, on = i < h.cad; if (on) glow(c, x, 104, 16, RED, .7); poly(c, [[x - 5, 104], [x, 96], [x + 5, 104], [x, 112]], on ? '#e8c8c0' : '#0a0508', on ? '#6e0512' : 'rgba(150,132,132,.4)', 1.2); } if (h.rip > 0) Dk.caps(c, 'Riposte', 236, 109, 14, '#ff8a84', 'left', 3);
  const ta = clamp(1.6 - (HUD.tT - 3) * .6, .55, 1); c.globalAlpha = ta; blob(c, [[168, 122], [175, 135], [168, 145], [161, 135]], lg(c, 160, 122, 176, 145, '#cfc2be', '#7a6e6e'), '#050105', 1.4); c.strokeStyle = 'rgba(214,40,56,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(168, 130); c.lineTo(168, 138); c.stroke(); text(c, String(Math.round(HUD.tears)), 184, 142, 20, Dk.bone, 'left', { sp: 1 }); c.globalAlpha = 1;
  // the boss's bar
  if (G.boss && G.boss.awake && !G.boss.down) {
    const b = G.boss, w = 620, x = (VW - w) / 2, y = VH - 58; b.shown = damp(b.shown === undefined ? b.max : b.shown, b.hp, 3, dt); Dk.shade(c, y - 90, VH, .55);
    Dk.caps(c, `${BOSS_INFO[b.id].name}`, VW / 2, y - 38, 22, '#e6d8d4', 'center', 7); text(c, BOSS_INFO[b.id].title, VW / 2, y - 18, 15, '#a8404a', 'center', { it: 1, sp: 2 });
    blit(c, Orn.boss(w), x - 70, y - 34); c.fillStyle = '#6a4642'; c.fillRect(x, y, w * b.shown / b.max, 12); const fw = w * Math.max(0, b.hp) / b.max; c.fillStyle = lg(c, 0, y, 0, y + 12, '#e0303c', '#9c0f20', '#4a0510'); c.fillRect(x, y, fw, 12); c.fillStyle = 'rgba(255,200,190,.3)'; c.fillRect(x, y + 1, fw, 2); c.fillStyle = 'rgba(0,0,0,.75)'; for (let i = 1; i < 4; i++) c.fillRect(x + w * i / 4 - .75, y, 1.5, 12);
    const pw = w * .5 * (1 - b.poise / b.poiseMax); if (pw > 1) { ribbon(c, [[VW / 2 - pw / 2, y + 24], [VW / 2, y + 24], [VW / 2 + pw / 2, y + 24]], t => 1.8 * Math.sin((.1 + t * .8) * PI) + .3, '#d6c8c4'); }
  }
  // prompts and tutorial whispers
  if (G.near && G.state === 'play') { const o = G.near, x = o.x - G.cam.x, y = o.y - G.cam.y - (o.npc ? 150 : o.t === 'shrine' ? 164 : 138); c.font = `16px ${FONT}`; const w = c.measureText(o.prompt.toUpperCase()).width + 100; Dk.plaque(c, x, y, w, 30, true, Math.max(0, Math.sin(G.time * 2)), false); Dk.dia(c, x - w / 2 + 22, y, 15, '#12030a'); c.strokeStyle = 'rgba(214,40,56,.8)'; c.lineWidth = 1; c.save(); c.translate(x - w / 2 + 22, y); c.rotate(PI / 4); c.strokeRect(-7.5, -7.5, 15, 15); c.restore(); text(c, keyName('use'), x - w / 2 + 22, y + 5, 13, '#ff8a84', 'center', { b: 1 }); Dk.caps(c, o.prompt, x + 10, y + 5.5, 15, Dk.bone, 'center', 3); }
  for (const o of G.things) if (o.t === 'hint' && o.a > .02) { c.globalAlpha = o.a; Dk.shade(c, VH - 150, VH - 40, .4); text(c, HINTS[o.data](), VW / 2, VH - 92, 21, '#e6dcd8', 'center', { it: 1, sp: .5 }); rule(c, VW / 2, VH - 74, 320); c.globalAlpha = 1; }
  if (G.toasts) { G.toasts.forEach((t, i) => { t.t += dt; const a = clamp(Math.min(t.t * 4, (4 - t.t) * 2), 0, 1); c.globalAlpha = a; c.font = `italic 19px ${FONT}`; const w = c.measureText(t.s).width + 90; Dk.plaque(c, VW / 2, 112 + i * 40, w, 32, false, 0, false); Dk.dia(c, VW / 2 - w / 2 + 4, 112 + i * 40, 5, 'rgba(214,40,56,.85)'); Dk.dia(c, VW / 2 + w / 2 - 4, 112 + i * 40, 5, 'rgba(214,40,56,.85)'); text(c, t.s, VW / 2, 119 + i * 40, 19, Dk.bone, 'center', { it: 1 }); c.globalAlpha = 1; }); G.toasts = G.toasts.filter(t => t.t < 4); }
  if (G.banner) { const b = G.banner; b.t += dt; const a = clamp(Math.min((b.t - .5) * 1.4, (5 - b.t) * 1.2), 0, 1); c.globalAlpha = a; c.fillStyle = lg(c, 0, 130, 0, 350, 'rgba(2,0,3,0)', 'rgba(2,0,3,.82)', 'rgba(2,0,3,0)'); c.fillRect(0, 100, VW, 280); { const k = Math.min(1, b.t / 1.6); c.save(); c.translate(VW / 2, 176); c.scale(.6 + ease(k) * .5, 1); Orn.crest(c, 0, 0, 1); c.restore(); } c.save(); c.globalAlpha = a * .5; text(c, b.title.toUpperCase(), VW / 2 + 3, 249, 54, '#6e0512', 'center', { sp: 9 + b.t, sh: 0 }); c.restore(); Dk.caps(c, b.title, VW / 2, 246, 54, '#e0d2ce', 'center', 9 + b.t); rule(c, VW / 2, 270, 460); text(c, b.sub, VW / 2, 306, 22, '#d6c8c4', 'center', { it: 1, sp: 2 }); c.globalAlpha = 1; if (b.t > 5) G.banner = null; }
  if (G.bossCard) { const b = G.bossCard; b.t += dt; const a = clamp(Math.min(b.t * 3, (3 - b.t) * 1.6), 0, 1); c.globalAlpha = a * .75; c.fillStyle = lg(c, 0, 370, 0, 600, 'rgba(0,0,0,0)', 'rgba(4,0,4,1)', 'rgba(0,0,0,0)'); c.fillRect(0, 370, VW, 230); c.globalAlpha = a; c.save(); c.translate(VW - 300, 470); c.scale(1.5, 1.5); Orn.crest(c, 0, 0, 1); c.restore(); const X = 96 + b.t * 9; text(c, b.name.toUpperCase(), X + 4, 490, 72, '#5a0410', 'left', { sp: 12, sh: 0 }); text(c, b.name.toUpperCase(), X, 486, 72, '#e6d8d4', 'left', { sp: 12 }); for (let i = 0; i < 5; i++) Dk.drip(c, X + 20 + i * 90 + (i * 37 % 50), 490, 8 + (i * 29 % 30), 1.6, 'rgba(150,8,24,.7)'); text(c, b.title, 104 + b.t * 15, 540, 26, '#c4424a', 'left', { it: 1, sp: 3 }); c.globalAlpha = 1; if (b.t > 3) G.bossCard = null; }
};

// ---- dialogue
drawDialog = function (c) {
  const d = G.dlg; if (!d) return; const s = d.lines[d.i] || '', a = clamp(d.t * 5, 0, 1); c.globalAlpha = a;
  if (d.tablet) { const w = 760, x = (VW - w) / 2, L = wrap(c, s, w - 110, 22, 1), h = 118 + L.length * 32, y = 250 - h / 2 + 60; panel(c, x, y, w, h, .96); Dk.caps(c, d.name, VW / 2, y + 44, 22, '#c4424a', 'center', 5); rule(c, VW / 2, y + 60, 360); let n = Math.floor(d.ch); L.forEach((l, i) => { text(c, l.slice(0, Math.max(0, n)), x + 55, y + 96 + i * 32, 22, C_TXT, 'left', { it: 1 }); n -= l.length + 1; }); if (d.ch >= s.length) cont(c, x + w - 44, y + h - 26); c.globalAlpha = 1; return; }
  const y = VH - 214; Dk.shade(c, y - 80, y - 20, .5); panel(c, 90, y, VW - 180, 178, .96); c.save(); c.beginPath(); Dk.lancet(c, 118, y + 10, 136, 158); c.fillStyle = rg(c, 186, y + 70, 10, 110, '#3a0a14', '#12050a', '#050204'); c.fill(); c.clip();
  if (d.npc) { c.save(); c.translate(178, y + 88); const k = d.npc.startsWith('wick') ? 2 : d.npc === 'nib' ? 1.9 : 1.75, hy = d.npc.startsWith('wick') ? 48 : d.npc === 'nib' ? 60 : 88; c.scale(k, k); c.translate(0, hy); drawNPC(c, d.npc, G.time, 1); c.restore(); } else if (d.boss) { c.save(); const k = d.boss.id === 'ysolde' ? 1.6 : .9; c.translate(186 - 8 * k, y + 88 + (d.boss.id === 'ysolde' ? 118 : d.boss.h * .83) * k); c.scale(k, k); figure(c, q => d.boss.s.draw(q, Object.assign(Object.create(d.boss), { dir: 1 }), G.time), { npc: Puppet.pick(d.boss.type || d.boss.id, d.boss), npcDir: 1, w: 200, up: 280, down: 60, rim: '#f0e6ff', line: '#0b0812', depth: 4, lw: 1.8 }); c.restore(); }
  c.fillStyle = lg(c, 0, y + 110, 0, y + 168, 'rgba(5,1,3,0)', 'rgba(5,1,3,.85)'); c.fillRect(118, y + 110, 136, 58); c.restore();
  c.beginPath(); Dk.lancet(c, 118, y + 10, 136, 158); c.strokeStyle = 'rgba(160,142,142,.45)'; c.lineWidth = 1.3; c.stroke(); c.beginPath(); Dk.lancet(c, 124, y + 17, 124, 148); c.strokeStyle = 'rgba(214,40,56,.35)'; c.lineWidth = 1; c.stroke(); Dk.dia(c, 186, y + 10, 7, '#050204'); Dk.dia(c, 186, y + 10, 4, 'rgba(214,40,56,.9)');
  Dk.caps(c, d.name, 286, y + 46, 20, '#c4424a', 'left', 5); c.strokeStyle = 'rgba(214,40,56,.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(286, y + 56); c.lineTo(286 + 220, y + 56); c.stroke(); Dk.dia(c, 286 + 226, y + 56, 4, 'rgba(214,40,56,.7)');
  let n = Math.floor(d.ch); wrap(c, s, VW - 90 - 286 - 60, 22).forEach((l, i) => { text(c, l.slice(0, Math.max(0, n)), 286, y + 88 + i * 30, 22); n -= l.length + 1; }); if (d.ch >= s.length) cont(c, VW - 130, y + 150); c.globalAlpha = 1;
};
cont = (c, x, y) => { const b = Math.sin(G.time * 5) * 2; Dk.dia(c, x, y + b, 11, '#12030a'); c.strokeStyle = '#e0303c'; c.lineWidth = 1.2; c.save(); c.translate(x, y + b); c.rotate(PI / 4); c.strokeRect(-5.5, -5.5, 11, 11); c.restore(); Dk.drop(c, x, y + b + 1, 2.2, '#e0303c'); };

// ---- a gift
drawAward = function (c) {
  const a = G.award; if (!a) return; const q = ease(clamp(a.t * 1.6, 0, 1)), A = ABILITIES[a.id]; c.fillStyle = `rgba(3,0,4,${q * .9})`; c.fillRect(0, 0, VW, VH); c.globalAlpha = q; const b = Math.pow(Math.max(0, Math.sin(G.time * 2.1)), 8);
  c.save(); c.translate(VW / 2, 226); c.rotate(G.time * .05); c.strokeStyle = 'rgba(160,142,142,.18)'; c.lineWidth = 1; for (const R of [140, 152]) { c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); } for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); Dk.rune(c, -4, -176, 8, i * 13 + 5, 'rgba(214,40,56,.4)'); c.restore(); } c.restore();
  drawEye(c, VW / 2, 226, 104 * (.8 + q * .2 + b * .03), { lx: Math.sin(G.time * .7) * .3, ly: Math.cos(G.time * .9) * .2, a: .5 + b * .4, dil: 1 - b * .3, lid: 1 - q });
  Dk.caps(c, A[0], VW / 2, 434, 44, '#e6d8d4', 'center', 8); rule(c, VW / 2, 456, 420); text(c, A[1], VW / 2, 492, 21, '#a89a9c', 'center', { it: 1 }); text(c, A[2](), VW / 2, 548, 22, '#e0606a', 'center', { sp: 1 }); if (a.t > 1) Dk.caps(c, keyName('jump') + '   continue', VW / 2, 636, 14, Dk.faint, 'center', 4); c.globalAlpha = 1;
};

// ---- shop
drawShop = function (c) {
  const s = G.shop, L = shopItems(), x = 300, y = 120, w = 680, h = 460; c.fillStyle = 'rgba(2,0,3,.72)'; c.fillRect(0, 0, VW, VH); panel(c, x, y, w, h, .97); Dk.caps(c, s.id === 'nib' ? 'Small Mercies' : 'Feeding the Blade', VW / 2, y + 52, 26, '#c4424a', 'center', 7); rule(c, VW / 2, y + 68, 420);
  text(c, `${G.hero.tears} tears${s.id === 'bram' ? `   \u00b7   ${G.flags.ore || 0} bloodsteel` : ''}`, VW / 2, y + 98, 17, '#b8aaa8', 'center', { sp: 2 }); if (!L.length) text(c, 'Nothing left to sell you.', VW / 2, y + 220, 22, C_DIM, 'center', { it: 1 });
  L.forEach((i, k) => { const Y = y + 142 + k * 40, on = k === s.sel, can = G.hero.tears >= i.cost && (!i.ore || G.flags.ore > 0); if (on) { Dk.plaque(c, x + w / 2, Y - 7, w - 110, 32, true, Math.max(0, Math.sin(G.time * 2)), true); } text(c, i.name, x + 78, Y, 20, can ? (on ? '#f0e4e0' : Dk.bone) : on ? '#c9aeb0' : '#6a6068'); text(c, String(i.cost), x + w - 78, Y, 20, can ? '#d6c8c4' : on ? '#e8a4a8' : '#8c4a52', 'right', { sp: 1 }); });
  if (L[s.sel]) text(c, L[s.sel].desc, VW / 2, y + h - 62, 19, '#b8aaa8', 'center', { it: 1 }); const no = G.time - (s.no || -9) < 1.2; text(c, no ? 'You cannot pay for that yet' : `${keyName('use')}  buy        ${keyName('pause')}  leave`, VW / 2, y + h - 28, 14, no ? '#e0606a' : Dk.faint, 'center', { sp: 2 });
};

// ---- pause: satchel, map, options
drawPause = function (c) {
  const p = G.pz, h = G.hero, f = G.flags; c.fillStyle = 'rgba(2,0,3,.5)'; c.fillRect(0, 0, VW, VH); panel(c, 70, 50, VW - 140, VH - 100, .97);
  TABS.forEach((t, i) => { const x = VW / 2 + (i - (TABS.length - 1) / 2) * 210, on = i === p.tab; if (on) Dk.plaque(c, x, 91, 176, 38, true, Math.max(0, Math.sin(G.time * 2)), false); Dk.caps(c, t, x, 98, on ? 22 : 19, on ? '#f0e4e0' : Dk.faint, 'center', on ? 7 : 6); });
  Dk.caps(c, `${keyName('gaze')}   ${keyName('special')}   change page          ${keyName('pause')}  return`, VW / 2, VH - 80, 12, Dk.faint, 'center', 3);
  if (p.tab === 0) {
    c.save(); c.beginPath(); Dk.lancet(c, 112, 130, 280, 436); c.fillStyle = lg(c, 0, 130, 0, 566, '#1a0710', '#2e0a14', '#08030a'); c.fill(); c.clip(); glow(c, 252, 250, 220, [140, 20, 40], .28); Portrait.draw(c, 37, 118, .43, G.time, [Math.sin(G.time * .6) * .5, .1]); c.fillStyle = lg(c, 0, 470, 0, 566, 'rgba(8,3,8,0)', 'rgba(8,3,8,.92)'); c.fillRect(112, 470, 280, 96); c.restore();
    for (const [o, col, lw] of [[0, 'rgba(160,142,142,.5)', 1.5], [8, 'rgba(214,40,56,.35)', 1]]) { c.beginPath(); Dk.lancet(c, 112 - o, 130 - o, 280 + o * 2, 436 + o * 2); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); } Dk.dia(c, 252, 122, 8, '#050204'); Dk.dia(c, 252, 122, 4.5, 'rgba(214,40,56,.9)'); for (const X of [112, 392]) Dk.dia(c, X, 566, 6, 'rgba(160,142,142,.6)');
    Dk.caps(c, HERO_NAME, 252, 610, 26, '#e6d8d4', 'center', 8);
    const x = 450; Dk.caps(c, 'Gifts', x, 158, 17, '#c4424a', 'left', 6); rule(c, x + 70, 168, 140, .8); let y = 192; const order = ['gaze', 'parry', 'crescent', 'step', 'wings', 'grip', 'storm', 'awake']; for (const k of order) if (h.ab[k]) { text(c, ABILITIES[k][0], x, y, 18); text(c, ABILITIES[k][2](), x + 196, y, 14.5, C_DIM, 'left', { it: 1 }); y += 27; } if (y === 192) text(c, 'None yet. You do not remember having any.', x, y, 17, C_DIM, 'left', { it: 1 });
    Dk.caps(c, `Relics, worn ${h.worn.length} of ${MAX_WORN}`, x, 412, 17, '#c4424a', 'left', 5); if (!h.relics.length) text(c, 'Your satchel is empty.', x, 450, 17, C_DIM, 'left', { it: 1 });
    h.relics.forEach((r, i) => { const X = x + 26 + i * Math.min(64, 690 / Math.max(1, h.relics.length - 1)), on = i === p.sel, worn = h.worn.includes(r); if (worn) glow(c, X, 460, 40, RED, .45); Dk.hex(c, X, 460, 52, 46, 0, 12); c.fillStyle = '#09030a'; c.fill(); c.strokeStyle = on ? 'rgba(214,40,56,.9)' : worn ? 'rgba(214,40,56,.45)' : 'rgba(150,132,132,.3)'; c.lineWidth = on ? 1.6 : 1; c.stroke(); c.save(); if ('filter' in c) c.filter = 'saturate(.3) sepia(.45) brightness(.85)'; relicIcon(c, X, 460, 15, r); c.restore(); if (on) Dk.dia(c, X, 460 - 32, 5, 'rgba(214,40,56,.95)'); });
    const r = h.relics[p.sel]; if (r) { text(c, RELICS[r][0], x, 516, 19, '#e6d8d4', 'left', { sp: 1 }); const no = G.time - (p.full || -9) < 1.5; text(c, RELICS[r][1], x, 540, 16, '#b8aaa8', 'left', { it: 1 }); text(c, `${h.worn.includes(r) ? 'Worn. ' : ''}Only an Eye changes what you wear: sit at one, then press ${keyName('heavy')}.`, x, 562, 15, no ? '#ff8a84' : '#c4585e', 'left', { it: 1 }); }
    const n = [1, 2, 3, 4].filter(i => f['verse' + i]).length; text(c, `Lullaby ${n} of 4`, x, 584, 17, '#c8b8a8', 'left', { sp: 1 }); text(c, `Scythe edge ${h.weapon} of 3`, x + 170, 584, 17, '#c4585e', 'left', { sp: 1 }); text(c, `Bloodsteel ${f.ore || 0}`, x + 356, 584, 17, '#c4585e', 'left', { sp: 1 }); text(c, goalText(f), x, 612, Math.min(16, 1320 / goalText(f).length), '#a89a9c', 'left', { it: 1 });
  } else if (p.tab === 1) drawMap(c, p);
  else if (p.tab === 3) Codex.draw(c, p);
  else {
    OPTROWS.forEach(([n, k], i) => { const y = 170 + i * 46, on = i === p.sel; if (on) Dk.plaque(c, 400, y - 6, 480, 36, true, Math.max(0, Math.sin(G.time * 2)), true); Dk.caps(c, n, 210, y, 19, on ? '#f0e4e0' : '#8a7c80', 'left', 4); if (k) { c.fillStyle = 'rgba(60,40,46,.9)'; c.fillRect(440, y - 8, 170, 3); c.fillStyle = on ? '#f0b0b4' : Dk.crim; c.fillRect(440, y - 8, 170 * G.opts[k], 3); Dk.dia(c, 440 + 170 * G.opts[k], y - 6.5, 11, '#080204'); Dk.dia(c, 440 + 170 * G.opts[k], y - 6.5, 6, on ? '#e0303c' : '#8a7c80'); } });
    const K = [['move', 'walk'], ['jump', 'leap, again in the air later'], ['light', 'cut. Strike again on the glint'], ['heavy', 'hold, release on the flash'], ['dodge', 'slip through a blow'], ['special', 'blood arts (with up or down)'], ['parry', 'turn a blow as it lands. Late guards wear her down'], ['power', 'power of a great one (up: the second. Twice: fuse them)'], ['heal', 'hold to mend with blood'], ['gaze', 'open the Eye'], ['use', 'speak, read, rest'], ['map', 'map']]; c.strokeStyle = 'rgba(214,40,56,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(790, 150); c.lineTo(790, 530); c.stroke();
    K.forEach(([a, d], i) => { text(c, keyName(a), 770, 168 + i * 31, 17, '#e0606a', 'right', { b: 1, sp: 1 }); text(c, d, 812, 168 + i * 31, 17, '#c8bab6'); }); text(c, 'Arrow keys, Z X C and a gamepad also work', 812, 556, 15, C_DIM, 'left', { it: 1 });
  }
};

// ---- choice, cards
drawChoice = function (c) {
  const k = G.choice; c.fillStyle = `rgba(3,0,4,${clamp(k.t, 0, .8)})`; c.fillRect(0, 0, VW, VH); wrap(c, k.text, 800, 26, 1).forEach((l, i) => text(c, l, VW / 2, 260 + i * 40, 26, '#e6dcd8', 'center', { it: 1 }));
  k.opts.forEach((s, i) => { const on = i === k.sel, y = 430 + i * 62; Dk.plaque(c, VW / 2, y - 9, 330, 46, on, Math.max(0, Math.sin(G.time * 2)), true); Dk.caps(c, s, VW / 2, y, on ? 25 : 21, on ? '#f0e4e0' : Dk.faint, 'center', on ? 7 : 6); });
};

// ---- map: the vellum becomes a dark plate with its own hairlines, and every region colour is dimmed
MapArt.back = function (c) {
  blit(c, Orn.once('dvellum', 1120, 500, q => {
    const r = rng(77), P = Dk.wob(Dk.out(1120, 500, 18, 14), r, 2); Dk.trace(q, P); q.fillStyle = rg(q, 560, 250, 60, 640, '#10060b', '#07030a', '#020102'); q.fill(); q.save(); Dk.trace(q, P); q.clip();
    for (let i = 0; i < 18; i++) { const x = r(1120), y = r(500), R = r(40, 170); q.fillStyle = rg(q, x, y, 0, R, r() < .5 ? 'rgba(110,8,24,.08)' : 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)'); q.fillRect(x - R, y - R, R * 2, R * 2); } grain(q, 1120, 500, .25, 'source-over');
    for (let i = 0; i < 9; i++) { const x = r(1120), y = r(60, 460); for (let k = 0; k < 4; k++) { const w = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * TAU, R = (22 + k * 17) * (1 + .22 * Math.sin(a * 3 + i)); w.push([x + Math.cos(a) * R * 1.5, y + Math.sin(a) * R * .7]); } line(q, w, 'rgba(214,200,196,.04)', 1); } }
    for (let i = 0; i < 14; i++) Dk.rune(q, 40 + i * 78 + r(-6, 6), 30, 8, i * 7 + 3, 'rgba(214,200,196,.1)'); q.restore();
    Dk.trace(q, P); q.strokeStyle = 'rgba(160,142,142,.4)'; q.lineWidth = 1.3; q.stroke(); Dk.trace(q, Dk.out(1120, 500, 18, 22)); q.strokeStyle = 'rgba(214,40,56,.3)'; q.lineWidth = 1; q.stroke();
    q.translate(1032, 400); q.strokeStyle = 'rgba(160,142,142,.4)'; q.lineWidth = 1; for (let i = 0; i < 8; i++) { const a = i * PI / 4, R = i % 2 ? 26 : 50; q.beginPath(); q.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); q.lineTo(Math.cos(a) * R, Math.sin(a) * R); q.stroke(); Dk.dia(q, Math.cos(a) * (R + 5), Math.sin(a) * (R + 5), i % 2 ? 3 : 5, i % 2 ? 'rgba(160,142,142,.5)' : 'rgba(214,40,56,.8)'); } q.beginPath(); q.arc(0, 0, 34, 0, TAU); q.strokeStyle = 'rgba(214,40,56,.35)'; q.stroke(); Dk.eye(q, 0, 0, 13, .85);
  }), 80, 122);
};
{ const room0 = MapArt.room, mark0 = MapArt.mark; MapArt.room = function (c, id, d, col, ...a) { return room0.call(this, c, id, d, Dk.mute(col), ...a); }; MapArt.mark = function (c, b, col) { return mark0.call(this, c, b, Dk.mute(col, .5)); }; }

// ---- death: the menu's red eye, closed, and its watching words
Dk.death = function (c, t) {
  c.fillStyle = `rgba(4,0,3,${clamp(t * .45, 0, .9)})`; c.fillRect(0, 0, VW, VH); const a = clamp((t - .7) * 1.2, 0, 1); c.globalAlpha = a;
  const b = Math.max(0, Math.sin(t * 1.6)); Dk.eye(c, VW / 2, VH / 2 - 84, 90, .08 + .6 * clamp((t - 1.2) * .6, 0, 1) * (.85 + .15 * b), [Math.sin(t * .8) * .5, .2]);
  c.save(); c.globalAlpha = a * .45; text(c, 'YOU ARE NOT PERMITTED TO DIE', VW / 2 + 3, VH / 2 + 15, 38, '#5a0410', 'center', { sp: 9, sh: 0 }); c.restore(); text(c, 'YOU ARE NOT PERMITTED TO DIE', VW / 2, VH / 2 + 12, 38, '#d0384a', 'center', { sp: 9 });
  for (let i = 0; i < 9; i++) Dk.drip(c, VW / 2 - 340 + i * 85 + (i * 53 % 40), VH / 2 + 20, clamp((t - 1) * 26, 0, 14 + (i * 37 % 46)), 2.4, 'rgba(150,8,24,.7)');
  rule(c, VW / 2, VH / 2 + 74, 420); c.globalAlpha = 1;
};
// the blink between rooms
Dk.blink = function (c, f) { if (f <= .05) return; c.globalAlpha = clamp(f * 1.4 - .2, 0, 1); Dk.eye(c, VW / 2, VH / 2, 54, 1 - f * .9, [0, 0], .8); c.globalAlpha = 1; };

// ---- survive a lost canvas: when the browser drops a cached canvas (GPU memory pressure) it comes back blank, so rebuild it
(() => {
  const once0 = Orn.once;
  Orn.once = function (key, w, h, fn) { const k = key + '|' + RS, had = this.cache[k], s = once0.call(this, key, w, h, fn); if (!had && s.addEventListener) s.addEventListener('contextrestored', () => { if (Orn.cache[k] === s) delete Orn.cache[k]; }); return s; };
  const pd = Portrait.draw;
  Portrait.draw = function (...a) { pd.apply(this, a); if (!this._wl && this.img && this.back) { this._wl = 1; const re = () => { Portrait.img = null; Portrait.back = null; Portrait._wl = 0; }; for (const s of [this.img, this.back]) if (s.addEventListener) s.addEventListener('contextrestored', re); } };
})();
