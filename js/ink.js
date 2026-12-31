'use strict';
// ---------- the hand: brush-ink lines, scrollwork, painted grain, and the cel-lit figure pipeline ----------
// a brush line that swells and thins like a nib pressed into paper
function ink(c, p, w, col, r) { const k = r ? r(.7, 1.15) : 1; ribbon(c, p, t => w * k * .5 * (.22 + .78 * Math.sin(Math.min(1, t * 1.08) * PI)), col); }
// a tapering scroll that coils in on itself. a = heading, d = +1/-1 coil side
function curl(c, x, y, R, a, d, w, col, turns = 1.35) {
  const p = [[x, y]], n = 22; let h = a, X = x, Y = y; const L = R * 4.4; for (let i = 1; i <= n; i++) { const t = i / n; h += d * TAU * turns / n * (.25 + t * 1.5); const s = L / n * (1 - t * .78); X += Math.cos(h) * s; Y += Math.sin(h) * s; p.push([X, Y]); }
  ribbon(c, p, t => w * (1 - t * .72) * .5 + .2, col); ell(c, X, Y, w * .62, w * .62, col);
}
// polygon with softened corners
function soft(c, p, rad) { const n = p.length; c.beginPath(); for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l2 = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1, q = Math.min(rad, l1 * .45, l2 * .45); c.lineTo(b[0] + (a[0] - b[0]) / l1 * q, b[1] + (a[1] - b[1]) / l1 * q); c.quadraticCurveTo(b[0], b[1], b[0] + (d[0] - b[0]) / l2 * q, b[1] + (d[1] - b[1]) / l2 * q); } c.closePath(); }
const toned = (col, k) => k >= 0 ? mix(col, [255, 255, 255], k) : mix(col, [0, 0, 0], -k);
// dry brush and paper tooth, tiled over every painted surface
const GRAIN = (() => { const S = 512, s = mkCanvas(S, S), c = s.getContext('2d'), r = rng(2024); for (let i = 0; i < 420; i++) { const x = r(S), y = r(S), l = r(30, 110), a = r(-.35, .35), dk = r() < .55, w = r(10, 34), col = dk ? '0,0,12' : '255,250,240', al = r(.012, .05); for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) { if (x + ox < -120 || x + ox > S + 120 || y + oy < -120 || y + oy > S + 120) continue; c.save(); c.translate(x + ox, y + oy); c.rotate(a); c.scale(l / w, 1); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(.7, `rgba(${col},${al * .8})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore(); } } for (let i = 0; i < 2600; i++) { c.fillStyle = r() < .5 ? 'rgba(0,0,10,.05)' : 'rgba(255,255,255,.04)'; c.fillRect(r(S), r(S), r(.6, 2), r(.6, 2)); } return s; })();
function grain(c, w, h, a = 1, over = 'source-atop') { c.save(); c.globalCompositeOperation = over; c.globalAlpha = a; c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(0, 0, w, h); c.restore(); }
const canBlur = 'filter' in document.createElement('canvas').getContext('2d');
function blurred(cv, px) { if (!canBlur || px <= 0) return cv; const o = mkCanvas(cv.width, cv.height), c = o.getContext('2d'); c.filter = `blur(${px}px)`; c.drawImage(cv, 0, 0); c.filter = 'none'; return o; }

// ---- figures. Each is painted flat, then given a shadow side, a lit edge in the colour of the place, and one bold contour,
// the way a cel is inked, shaded and lit. o: {w, up, down, dir, rim, line, shade, tint, lift}
const FIG = [null, null]; let FIGC = [];
function figure(c, art, o) {
  const s = RS, W = Math.ceil(o.w * 2 * s), H = Math.ceil((o.up + o.down) * s); if (!FIG[0] || FIG[0].width < W || FIG[0].height < H) { for (const i of [0, 1, 2]) { FIG[i] = mkCanvas(Math.max(W, FIG[0] ? FIG[0].width : 0), Math.max(H, FIG[0] ? FIG[0].height : 0)); } FIGC = FIG.map(f => f.getContext('2d')); }
  const [A, M] = FIG, [a, m] = FIGC, reset = d => { d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over'; };
  reset(a); a.clearRect(0, 0, W, H); a.setTransform(s, 0, 0, s, o.w * s, o.up * s); a.save(); NOGLOW++; try { art(a); } finally { NOGLOW--; } a.restore(); reset(a);
  if (o.flash) { a.globalCompositeOperation = 'source-atop'; a.fillStyle = o.flash; a.fillRect(0, 0, W, H); reset(a); }
  const edge = (col, dx, dy, al) => { reset(m); m.clearRect(0, 0, W, H); m.drawImage(A, 0, 0, W, H, 0, 0, W, H); m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'destination-out'; m.drawImage(A, 0, 0, W, H, dx * s, dy * s, W, H); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = al; a.drawImage(M, 0, 0, W, H, 0, 0, W, H); reset(a); };
  if (!o.flash) { const k = o.depth || 5; edge(o.shade || 'rgb(14,8,34)', -k * 1.25, -k * 1.3, .5); edge(o.rim || '#fff', 1.5, 1.9, o.rimA === undefined ? .75 : o.rimA); }
  reset(m); m.clearRect(0, 0, W, H); m.drawImage(A, 0, 0, W, H, 0, 0, W, H); m.globalCompositeOperation = 'source-in'; m.fillStyle = o.line || '#0b0812'; m.fillRect(0, 0, W, H);
  const lw = o.lw || 1.7, D = [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]; if (c.globalAlpha < .99) { const F = FIGC[2]; reset(F); F.clearRect(0, 0, W, H); for (const [x, y] of D) F.drawImage(M, 0, 0, W, H, x * lw * s, y * lw * s, W, H); F.drawImage(A, 0, 0, W, H, 0, 0, W, H); c.drawImage(FIG[2], 0, 0, W, H, -o.w, -o.up, W / s, H / s); return; }
  for (const [x, y] of D) c.drawImage(M, 0, 0, W, H, -o.w + x * lw, -o.up + y * lw, W / s, H / s);
  c.drawImage(A, 0, 0, W, H, -o.w, -o.up, W / s, H / s);
}
