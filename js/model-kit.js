'use strict';
// ---------- model kit (redesign of 2026-12-22): soft painted light for figures, and shared drawing helpers ----------
// A drawing function that calls fine({...}) gets the painted finish: soft core shadow, cool bounce, thin rim and a thin contour.
// Figures that never call it keep the older cel finish untouched. o: {h height for the ground shade, lw, k shadow depth, sh, lt, gr, line}
let CEL = 0; // raised while a figure is drawn: see anime.js
let FINE = null; const fine = (o = {}) => { FINE = typeof ANI !== 'undefined' && o.ink === undefined ? { ink: 1, ...o } : o; };
// paint something that gives its own light: it goes on top, after the shadows
const lit = (c, fn) => { if (!FINE) return fn(c); (FINE.lit = FINE.lit || []).push([c.getTransform(), fn]); };
const FIN = []; let FINC = []; const figureCel = figure;
figure = function (c, art, o) {
  const s = RS, W = Math.ceil(o.w * 2 * s), H = Math.ceil((o.up + o.down) * s), q = Math.max(4, Math.round(4.6 * s)), w = Math.ceil(W / q), h = Math.ceil(H / q);
  if (!FIN[0] || FIN[0].width < W || FIN[0].height < H) { const mw = Math.max(W, FIN[0] ? FIN[0].width : 0), mh = Math.max(H, FIN[0] ? FIN[0].height : 0); for (const i of [0, 1, 3]) FIN[i] = mkCanvas(mw, mh); FIN[2] = mkCanvas(Math.ceil(mw / q) + 2, Math.ceil(mh / q) + 2); FINC = FIN.map(f => f.getContext('2d')); }
  const [A, M, B, F] = FIN, [a, m, b, f] = FINC, rs = d => { d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over'; };
  const old = FINE; FINE = null; rs(a); a.clearRect(0, 0, W, H); a.setTransform(s, 0, 0, s, o.w * s, o.up * s); a.save(); NOGLOW++; CEL++; try { art(a); } finally { NOGLOW--; CEL--; } a.restore(); rs(a); const z = FINE; FINE = old;
  if (!z) return figureCel(c, d => { d.setTransform(1, 0, 0, 1, 0, 0); d.drawImage(A, 0, 0, W, H, 0, 0, W, H); }, o);
  const all = (d, i, x = 0, y = 0) => d.drawImage(i, 0, 0, W, H, x, y, W, H), atop = al => { rs(a); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = al; };
  const edge = () => { rs(m); m.clearRect(0, 0, W, H); all(m, A); m.globalCompositeOperation = 'source-in'; m.fillStyle = z.edge || (typeof ANI !== 'undefined' ? ANI.line : z.line || o.line || '#0b0812'); m.fillRect(0, 0, W, H); };
  if (o.flash) { atop(1); a.fillStyle = o.flash; a.fillRect(0, 0, W, H); rs(a); } else {
    const k = (z.k || o.depth || 5) * s, shade = z.shade || o.shade || 'rgb(14,8,34)', rim = z.rim || o.rim || '#fff';
    rs(b); b.clearRect(0, 0, w + 2, h + 2); b.imageSmoothingQuality = 'high'; m.imageSmoothingQuality = 'high'; b.drawImage(A, 0, 0, W, H, 0, 0, w, h);
    const soft = (col, dx, dy, al) => { rs(m); m.clearRect(0, 0, W, H); m.fillStyle = col; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'destination-out'; m.drawImage(B, 0, 0, w, h, dx, dy, w * q, h * q); atop(al); all(a, M); };
    const hard = (col, dx, dy, al) => { rs(m); m.clearRect(0, 0, W, H); m.fillStyle = col; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'destination-out'; all(m, A, dx, dy); atop(al); all(a, M); };
    if (typeof ANI !== 'undefined') { const g = Math.min(k * .55, 3.2 * s); hard(shade, -g, -g * 1.15, (z.sh === undefined ? .62 : z.sh) * .8); } else { soft(shade, -k * 1.5, -k * 1.7, z.sh === undefined ? .62 : z.sh); soft(rim, k * .9, k, z.lt === undefined ? .2 : z.lt); }
    if (z.h) { atop((z.gr === undefined ? .42 : z.gr) * (typeof ANI !== 'undefined' ? .55 : 1)); const g = a.createLinearGradient(0, (o.up - z.h * .55) * s, 0, o.up * s); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, shade); a.fillStyle = g; a.fillRect(0, 0, W, H); }
    rs(m); m.clearRect(0, 0, W, H); all(m, A); m.globalCompositeOperation = 'source-in'; m.fillStyle = rim; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'destination-out'; all(m, A, 1.1 * s, 1.3 * s); atop(z.rimA === undefined ? .8 : z.rimA); all(a, M); rs(a);
    if (z.ink) INKED(A, a, M, m, B, { W, H, w, h, q, s, k, z, o, rim, shade, rs, all, F, f });
    if (z.lit) { edge(); NOGLOW++; for (const [T0, fn] of z.lit) { a.save(); a.setTransform(T0); fn(a); a.restore(); } NOGLOW--; rs(a); }
  }
  if (o.flash || !z.lit) edge();
  const lw = (z.lw || 1) * (typeof ANI !== 'undefined' ? .62 : 1), r = .72, D = [[1, 0], [-1, 0], [0, 1], [0, -1], [r, r], [-r, r], [r, -r], [-r, -r]], put = i => c.drawImage(i, 0, 0, W, H, -o.w, -o.up, W / s, H / s);
  if (c.globalAlpha < .99) { rs(f); f.clearRect(0, 0, W, H); for (const [x, y] of D) all(f, M, x * lw * s, y * lw * s); all(f, A); put(F); return; }
  if (window.PAPERCUT && z.ink && z.cut !== 0 && !o.flash) { rs(f); f.clearRect(0, 0, W, H); all(f, M); f.globalCompositeOperation = 'source-in'; f.fillStyle = ANI.paper; f.fillRect(0, 0, W, H); const e = lw + (z.cut || 1.4); for (const [x, y] of D) c.drawImage(F, 0, 0, W, H, -o.w + x * e, -o.up + y * e, W / s, H / s); } // cut out of paper: off since 2026-12-24, Max finds the white rim ugly
  for (const [x, y] of D) c.drawImage(M, 0, 0, W, H, -o.w + x * lw, -o.up + y * lw, W / s, H / s); put(A);
};

// Creatures are painted on every second picture and shown on all of them, the way anime is drawn. o.own = who keeps the painting. Movement stays smooth.
const figureNow = figure;
figure = function (c, art, o) {
  const w = o.own; if (!w || o.flash || c.globalAlpha < .99) { if (w && w._cel) w._cel.key = ''; return figureNow(c, art, o); }
  const s = RS, p = 4, W = Math.ceil((o.w + p) * 2 * s), H = Math.ceil((o.up + o.down + p * 2) * s), key = w.m + w.dir + (w.phase || ''), now = performance.now(); let k = w._cel; if (!k || k.cv.width !== W || k.cv.height !== H) { k = w._cel = { cv: mkCanvas(W, H), key: '' }; k.c = k.cv.getContext('2d'); }
  if (k.key === key && !k.held && now - k.t < 60) k.held = true; else { k.held = false; k.key = key; k.t = now; const d = k.c; d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, W, H); d.setTransform(s, 0, 0, s, (o.w + p) * s, (o.up + p) * s); figureNow(d, art, { ...o, own: null }); }
  c.drawImage(k.cv, -o.w - p, -o.up - p, W / s, H / s);
};

// a rounded limb, lit across its width. rm = thickest point, at position k along it. col: [light, middle, dark]
function tube(c, a, b, ra, rm, rb, col, line, lw = .9, k = .35) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || .01, ux = dx / l, uy = dy / l; let nx = -uy, ny = ux; if (nx * -.6 + ny * -.8 < 0) { nx = -nx; ny = -ny; } // n points to the light
  const m = [a[0] + dx * k, a[1] + dy * k], P = (p, r, s) => [p[0] + nx * r * s, p[1] + ny * r * s], e = (p, r, s) => [p[0] + ux * r * s, p[1] + uy * r * s];
  c.beginPath(); curve(c, [P(a, ra, 1), P(m, rm, 1), P(b, rb, 1), e(b, rb * .8, 1), P(b, rb, -1), P(m, rm, -1), P(a, ra, -1), e(a, ra * .8, -1)], true);
  const R = Math.max(ra, rm, rb), h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.fillStyle = Array.isArray(col) ? lg(c, h[0] + nx * R, h[1] + ny * R, h[0] - nx * R, h[1] - ny * R, [0, col[0]], [.45, col[1]], [1, col[2]]) : col; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); }
}
// closed shape through points; a third value of 1 keeps that corner sharp: [x, y, 1]
function shard(c, p, fill, line, lw = .9) {
  const n = p.length; c.beginPath(); c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n], e = p[(i + 2) % n], k1 = b[2] ? 0 : 1 / 6, k2 = d[2] ? 0 : 1 / 6; c.bezierCurveTo(b[0] + (d[0] - a[0]) * k1, b[1] + (d[1] - a[1]) * k1, d[0] - (e[0] - b[0]) * k2, d[1] - (e[1] - b[1]) * k2, d[0], d[1]); }
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
}
// a curve part-way between two polylines of equal length
const between = (a, b, u) => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]);
// sample a family of strands at a fractional index
const strandAt = (S, u) => { const i = Math.min(S.length - 2, Math.floor(u)); return between(S[i], S[i + 1], u - i); };
// an old, wet, half-shut eye. o: {lx, ly, lid 0..1, col, iris, skin, a}
function gaze(c, x, y, r, o = {}) {
  const lid = o.lid === undefined ? .3 : o.lid, h = r * (1 - lid * .8), lx = (o.lx === undefined ? .3 : o.lx) * r * .36, ly = (o.ly || 0) * r * .3; c.save(); c.translate(x, y); c.rotate(o.a || 0);
  if (o.skin !== null) ell(c, 0, 0, r * 1.45, h * 1.4 + r * .2, o.skin || 'rgba(12,6,18,.8)'); c.beginPath(); c.moveTo(-r * 1.15, h * .12); c.quadraticCurveTo(-r * .1, -h * 1.5, r * 1.15, -h * .05); c.quadraticCurveTo(r * .1, h * 1.35, -r * 1.15, h * .12); c.closePath(); c.save(); c.clip();
  c.fillStyle = rg(c, 0, 0, r * .2, r * 1.2, o.col || '#f3e2cf', o.dim || '#9c6a62'); c.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6); ell(c, lx, ly, r * .56, r * .6, rg(c, lx, ly + r * .2, 0, r * .6, o.hot || '#ff5a40', o.iris || '#8e0f1c')); ell(c, lx, ly, r * .2, r * .42, '#0a0206'); c.fillStyle = 'rgba(20,4,14,.45)'; c.fillRect(-r * 1.3, -r * 1.5, r * 2.6, r * 1.5 - h * .52); c.restore(); ell(c, lx - r * .26, ly - r * .24, r * .15, r * .13, 'rgba(255,255,255,.9)'); c.restore();
}
// fine cracks and cuts
const cut = (c, p, w = 1, col = 'rgba(8,4,16,.6)') => ink(c, p, w * 1.6, col);
