'use strict';
// ---------- SCULPT: the modelling kit of the map (2026-12-23) ----------
// A model is not drawn as flat shapes. Each part writes a colour AND a height; then every pixel is lit from its real slope:
// key light from the upper left, cast shadows, dirt in the hollows, a cold rim, wet shine. Everything is baked once per room, so it costs nothing while playing.
//   q.tube / ball / slab / pillar  add a part (later parts lie in front)      q.cut / ridge  carve or raise a line      q.stain / blood  colour only
//   MDL.get(key, w, h, ox, oy, scale, draw) -> cached model      MDL.put(c, model, x, y, {f, s, a, rot, tint})
const NOISE = (() => { // tileable rough stone, 512 x 512, about -1..1
  const N = 512, o = new Float32Array(N * N), r = rng(4711); for (let f = 6, a = 1; f <= 256; f = f * 2 | 0, a *= .62) { const g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = r(-1, 1); const X = [], U = []; for (let i = 0; i < N; i++) { const v = i / N * f, k = v | 0, u = v - k; X.push(k); U.push(u * u * (3 - 2 * u)); } for (let y = 0; y < N; y++) { const y0 = X[y] * f, y1 = (X[y] + 1) % f * f, v = U[y]; for (let x = 0; x < N; x++) { const x0 = X[x], x1 = (x0 + 1) % f, u = U[x], p = g[y0 + x0], q = g[y1 + x0], t = p + (g[y0 + x1] - p) * u, b = q + (g[y1 + x1] - q) * u; o[y * N + x] += (t + (b - t) * v) * a; } } } return o;
})();
class Clay {
  constructor(w, h, ox, oy, s, o = {}) { this.s = s; this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.S = o.wrap || 0; this.hz = o.hz || .45; this.W = Math.max(2, Math.round(w * s)); this.H = Math.max(2, Math.round(h * s)); for (const k of ['A', 'Z']) { const cv = mkCanvas(this.W, this.H), c = this[k] = cv.getContext('2d', { willReadFrequently: true }); c.setTransform(this.W / w, 0, 0, this.H / h, ox * this.W / w, oy * this.H / h); c.lineCap = c.lineJoin = 'round'; } }
  save() { this.A.save(); this.Z.save(); } restore() { this.A.restore(); this.Z.restore(); }
  move(x, y, a = 0, sx = 1, sy = sx) { for (const c of [this.A, this.Z]) { c.translate(x, y); if (a) c.rotate(a); if (sx !== 1 || sy !== 1) c.scale(sx, sy); } }
  in(x, y, a, sx, sy, fn) { this.save(); this.move(x, y, a, sx, sy); fn(this); this.restore(); }
  z(z, b = 70, g = 0) { return `rgb(${clamp((z + (this.up || 0)) / this.hz, 0, 255) | 0},${b | 0},${g | 0})`; }
  col(c) { return typeof c === 'string' ? c : Array.isArray(c) ? rgb(c) : c; }
  // a round limb, branch or bar along points. w = half width, number or function of 0..1
  tube(p, w, col, o = {}) {
    const W = typeof w === 'function' ? w : () => w, R = Math.max(W(0), W(.5), W(1)), n = clamp(Math.round(R * this.s * .8), 3, 13), z = o.z === undefined ? 12 : o.z, f = o.f === undefined ? 1 : o.f; if (p.length === 2) p = [p[0], [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], p[1]];
    ribbon(this.A, p, W, this.col(col)); for (let i = 0; i < n; i++) { const k = 1 - i / n, q = k * .98; ribbon(this.Z, p, t => W(t) * k, this.z(z + R * f * Math.sqrt(1 - q * q), o.b, o.g)); } return this;
  }
  ball(x, y, rx, ry, col, o = {}) { const z = o.z === undefined ? 12 : o.z, d = o.d === undefined ? Math.min(rx, ry) : o.d, c = this.Z; ell(this.A, x, y, rx, ry, this.col(col), null, 1, o.rot || 0); c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(rx, ry); const st = []; for (let i = 0; i <= 10; i++) { const k = i / 10; st.push([k, this.z(z + d * Math.sqrt(1 - k * k * .98), o.b, o.g)]); } c.fillStyle = rg(c, 0, 0, 0, 1, ...st); c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); return this; }
  path(p, sm) { for (const c of [this.A, this.Z]) { c.beginPath(); if (sm) curve(c, p, true); else { p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); } } }
  // a flat piece with worn edges. o: z height, bv width of the worn edge, d how far the edge drops, sm smooth outline, tilt [dx, dy] height change across the piece
  slab(p, col, o = {}) {
    const z = o.z === undefined ? 14 : o.z, bv = o.bv === undefined ? 3 : o.bv, d = o.d === undefined ? bv * 1.1 : o.d, c = this.Z; this.path(p, o.sm); this.A.fillStyle = this.col(col); this.A.fill(); if (o.tilt) { const X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); c.fillStyle = lg(c, o.tilt[0] ? x0 : 0, o.tilt[1] ? y0 : 0, o.tilt[0] ? x1 : 0, o.tilt[1] ? y1 : 0, this.z(z, o.b, o.g), this.z(z + (o.tilt[0] || o.tilt[1]), o.b, o.g)); } else c.fillStyle = this.z(z, o.b, o.g); c.fill();
    const n = clamp(Math.round(bv * this.s * .9), 1, 6); if (bv > 0) { c.save(); c.clip(); for (let i = 0; i < n; i++) { const k = 1 - i / n; c.strokeStyle = o.tilt ? `rgba(0,${o.b || 70},${o.g || 0},${.1 * d / 4})` : this.z(z - d * (1 - k * .9) ** 1.4, o.b, o.g); c.lineWidth = bv * 2 * k; c.stroke(); } c.restore(); } return this;
  }
  // an upright round body (tower, column, pot) given by its outline; it bulges between x0 and x1
  pillar(p, col, x0, x1, o = {}) { const z = o.z === undefined ? 10 : o.z, R = (o.d === undefined ? (x1 - x0) / 2 : o.d), c = this.Z, st = []; this.path(p, o.sm); this.A.fillStyle = this.col(col); this.A.fill(); for (let i = 0; i <= 12; i++) { const k = i / 6 - 1; st.push([i / 12, this.z(z + R * Math.sqrt(1 - k * k * .97), o.b, o.g)]); } c.fillStyle = o.dir ? lg(c, ...o.dir, ...st) : lg(c, x0, 0, x1, 0, ...st); c.fill(); return this; }
  // carve (d > 0) or raise (ridge) along a line; the colour gets dirt in it
  cut(p, w = 1.4, d = 3, dirt = .45) { const c = this.Z; c.save(); c.globalCompositeOperation = 'difference'; for (const k of [1, .55]) { c.beginPath(); curve(c, p, false); c.strokeStyle = `rgb(${clamp(d / 2 / this.hz, 1, 255) | 0},0,0)`; c.lineWidth = w * k; c.stroke(); } c.restore(); if (dirt) { const a = this.A; a.save(); a.globalCompositeOperation = 'source-atop'; line(a, p, `rgba(4,2,5,${dirt})`, w); a.restore(); } return this; }
  ridge(p, w = 2, d = 2, col) { const c = this.Z; c.save(); c.globalCompositeOperation = 'lighter'; for (const k of [1, .5]) { c.beginPath(); curve(c, p, false); c.strokeStyle = `rgb(${clamp(d / 2 / this.hz, 1, 255) | 0},0,0)`; c.lineWidth = w * k; c.stroke(); } c.restore(); if (col) { const a = this.A; a.save(); a.globalCompositeOperation = 'source-atop'; line(a, p, this.col(col), w); a.restore(); } return this; }
  dent(x, y, rx, ry, d = 4, dirt = .5, rot = 0) { const c = this.Z; c.save(); c.globalCompositeOperation = 'difference'; for (const k of [1, .72, .42]) ell(c, x, y, rx * k, ry * k, `rgb(${clamp(d / 3 / this.hz, 1, 255) | 0},0,0)`, null, 1, rot); c.restore(); if (dirt) { const a = this.A; a.save(); a.globalCompositeOperation = 'source-atop'; ell(a, x, y, rx, ry, `rgba(4,2,5,${dirt})`, null, 1, rot); a.restore(); } return this; }
  hole(p, sm) { this.path(p, sm); this.A.fillStyle = '#040204'; this.A.fill(); this.Z.fillStyle = this.z(0, 0, 0); this.Z.fill(); return this; }
  // colour only, never outside the model. gl = wetness
  stain(fn, gl = 0) { const a = this.A, c = this.Z; a.save(); a.globalCompositeOperation = 'source-atop'; fn(a); a.restore(); if (gl) { c.save(); c.globalCompositeOperation = 'lighter'; const S = c.strokeStyle; const G2 = `rgb(3,0,${gl})`; c.save(); this.wet = G2; fn(new Proxy(c, { get: (t, k) => { const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; }, set: (t, k, v) => { t[k] = k === 'fillStyle' || k === 'strokeStyle' ? G2 : v; return true; } })); c.restore(); c.restore(); } return this; }
  grime(r, n, x0, y0, x1, y1, R = 20, a = .16, col = [6, 3, 6]) { return this.stain(c => { for (let i = 0; i < n; i++) { const x = r(x0, x1), y = r(y0, y1), q = r(R * .4, R); c.fillStyle = rg(c, x, y, 0, q, rgb(col, a * r(.4, 1)), rgb(col, 0)); c.fillRect(x - q, y - q, q * 2, q * 2); } }); }
  // blood that ran: n streaks from around x, y, up to L long
  blood(x, y, L, r, n = 5, sp = 12, a = .85) { const D = []; for (let i = 0; i < n; i++) D.push([x + r(-sp, sp), y + r(-3, 3), L * r(.25, 1), r(.8, 2.2), r(52, 92) | 0, r(-3, 3)]); return this.stain(c => { for (const [X, Y, l, w, k, d] of D) { ribbon(c, [[X, Y - 3], [X + d * .4, Y + l * .5], [X + d, Y + l]], t => w * (1.2 - t * .7), `rgba(${k},5,10,${a})`); ell(c, X + d, Y + l, w * .8, w * 1.3, `rgba(${k},5,10,${a})`); } }, 170); }
  splash(x, y, R, r, a = .8) { const D = []; for (let i = 0; i < 16; i++) { const an = r(TAU), d = R * r() ** .8; D.push([x + Math.cos(an) * d, y + Math.sin(an) * d * .8, R * r(.06, .3) * (1 - d / R * .6), r(50, 88) | 0]); } return this.stain(c => { for (const [X, Y, q, k] of D) ell(c, X, Y, q * 1.2, q, `rgba(${k},4,10,${a})`); }, 150); }
  // light it. o: key, amb, rim colours 0..1, line = contour colour or 0, hatch 0..1
  bake(o = {}) {
    const { W, H, s } = this, n = W * H, wr = !!this.S, I = this.A.getImageData(0, 0, W, H), d = I.data, zd = this.Z.getImageData(0, 0, W, H).data, K = o.key || [1.12, 1.04, .98], M = o.amb || [.27, .27, .33], RM = o.rim || [.4, .46, .6], bump = (o.bump || 1) * 1.5 * s, hs = this.hz * s;
    let h = new Float32Array(n), t = new Float32Array(n); for (let i = 0; i < n; i++) h[i] = zd[i * 4] * hs;
    const blur = (src, dst, R) => { const q = 1 / (R * 2 + 1); for (let y = 0; y < H; y++) { const o0 = y * W; let S = 0; for (let k = -R; k <= R; k++) S += src[o0 + (wr ? (k + W) % W : clamp(k, 0, W - 1))]; for (let x = 0; x < W; x++) { t[o0 + x] = S * q; const p = x + R + 1, m = x - R; S += src[o0 + (p < W ? p : wr ? p - W : W - 1)] - src[o0 + (m >= 0 ? m : wr ? m + W : 0)]; } } for (let x = 0; x < W; x++) { let S = 0; for (let k = -R; k <= R; k++) S += t[(wr ? (k + H) % H : clamp(k, 0, H - 1)) * W + x]; for (let y = 0; y < H; y++) { dst[y * W + x] = S * q; const p = y + R + 1, m = y - R; S += t[(p < H ? p : wr ? p - H : H - 1) * W + x] - t[(m >= 0 ? m : wr ? m + H : 0) * W + x]; } } };
    const R1 = s > 1.7 ? 2 : 1; blur(h, h, R1); if (s > .8) blur(h, h, 1); const big = new Float32Array(n); const Rb = Math.min(Math.max(2, Math.round(8 * s)), Math.min(W, H) >> 1); blur(h, big, Rb); blur(big, big, Math.max(1, Rb >> 1));
    const nf = Math.max(1, 1.5 / s); for (let y = 0, i = 0; y < H; y++) { const ny = ((wr ? y / H * 512 : y * nf) & 511) * 512; for (let x = 0; x < W; x++, i++) { const b = zd[i * 4 + 1]; if (b) h[i] += NOISE[ny + ((wr ? x / W * 512 : x * nf) & 511)] * bump * b / 255; } }
    const st = [2, 4, 7, 11, 17, 26].map(k => { const q = k * s * .8; return [Math.round(-.59 * q), Math.round(-.81 * q), q * .72]; }), ha = o.hatch === undefined ? .3 : o.hatch, hp = Math.max(3, 3.4 * s), aoK = 1 / (11 * s), shK = 1 / (3.5 * s);
    for (let y = 0, i = 0; y < H; y++) {
      const up = (y ? y - 1 : wr ? H - 1 : 0) * W, dn = (y < H - 1 ? y + 1 : wr ? 0 : H - 1) * W; for (let x = 0; x < W; x++, i++) {
        const j = i * 4; if (!d[j + 3]) continue; const l = x ? x - 1 : wr ? W - 1 : 0, rr = x < W - 1 ? x + 1 : wr ? 0 : W - 1, o0 = y * W, dx = (h[o0 + rr] - h[o0 + l]) * .5, dy = (h[dn + x] - h[up + x]) * .5, nl = 1 / Math.sqrt(dx * dx + dy * dy + 1), z = h[i];
        let sh = 0; for (let k = 0; k < 6; k++) { let X = x + st[k][0], Y = y + st[k][1]; if (wr) { if (X < 0) X += W; if (Y < 0) Y += H; } else if (X < 0 || Y < 0) break; const v = (h[Y * W + X] - z - st[k][2]) * shK; if (v > sh) sh = v; } if (sh > 1) sh = 1;
        let ao = 1 - (big[i] - z) * aoK; ao = ao < .22 ? .22 : ao > 1.12 ? 1.12 : ao; let df = (.5 * dx + .68 * dy + .54) * nl; if (df < 0) df = 0; const am = (.72 + .4 * dy * nl) * ao; let ky = df * (1 - sh * .82) * (.35 + .65 * ao); const g = zd[j + 2]; let sp = 0; if (g > 8) { const q = (.29 * dx + .4 * dy + .87) * nl; if (q > .8) { const e = (q - .8) * 5; sp = e * e * e * e * g / 255 * (1 - sh); } }
        let rm = -dx * nl - .42; rm = rm > 0 ? rm * .9 * ao : 0; if (ha) { const v = am * .3 + ky; if (v < .42) { const q = ((x + y * .62) % hp) / hp; if (q < .34) ky *= 1 - ha * (1 - v / .42) * 1.6 < 0 ? 0 : 1 - ha * (1 - v / .42) * 1.6; } }
        for (let c = 0; c < 3; c++) { const a = d[j + c]; d[j + c] = a * (M[c] * am * 1.25 + K[c] * ky * 1.32) + RM[c] * rm * (28 + a * .75) + sp * 190 * K[c]; }
      }
    }
    this.A.putImageData(I, 0, 0); const cv = this.A.canvas; if (wr || o.line === 0) return cv;
    const L = mkCanvas(W, H), l = L.getContext('2d'); l.drawImage(cv, 0, 0); l.globalCompositeOperation = 'source-in'; l.fillStyle = o.line || '#050306'; l.fillRect(0, 0, W, H); const out = mkCanvas(W, H), c = out.getContext('2d'), q = (o.lw || 1.15) * s; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) c.drawImage(L, x * q, y * q); c.drawImage(cv, 0, 0); return out;
  }
}
const MDL = {
  all: new Map(), px: 0, get cap() { return 20e6 * Math.max(1, RS * RS); },
  get(key, w, h, ox, oy, sc, draw, o) {
    const s = RS * (sc || 1) * (o && o.line !== 0 && !o.wrap && w * h < 9e4 && RS < 2 ? 1.3 : 1), k = key + '@' + s.toFixed(3), hit = this.all.get(k); if (hit) { this.all.delete(k); this.all.set(k, hit); return hit; }
    const q = new Clay(w, h, ox, oy, s, o), r = rng(hash([...key].reverse().join('') + key) ^ 0x5bd1e995), extra = draw(q, r) || {}, m = Object.assign({ cv: q.bake(o), w, h, ox, oy, k }, extra); this.all.set(k, m); this.px += q.W * q.H; for (const [a, v] of this.all) { if (this.px < this.cap || v === m) break; this.all.delete(a); this.px -= v.cv.width * v.cv.height; } return m;
  },
  put(c, m, x, y, o = {}) {
    let cv = m.cv; if (o.tint) { const t = this.t = this.t || mkCanvas(4, 4), W = cv.width, H = cv.height; if (t.width < W || t.height < H) { t.width = Math.max(t.width, W); t.height = Math.max(t.height, H); } const q = t.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, t.width, t.height); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = o.tint[1]; q.fillStyle = rgb(o.tint[0]); q.fillRect(0, 0, W, H); cv = t; }
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); const s = o.s || 1; c.scale(s * (o.f || 1), s * (o.sy || 1)); if (o.a !== undefined) c.globalAlpha *= o.a; c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, m.cv.width, m.cv.height, -m.ox, -m.oy, m.w, m.h); c.restore();
  },
  // where a thing stands, the light does not reach
  foot(c, x, y, w, a = .55) { c.save(); c.translate(x, y); c.scale(1, .13); c.fillStyle = rg(c, 0, 0, w * .2, w, `rgba(2,1,3,${a})`, 'rgba(2,1,3,0)'); c.fillRect(-w, -w, w * 2, w * 2); c.restore(); },
  // a repeating wall. draw(q, r, S) paints with q.around so nothing is cut at the seam
  tile(key, S, draw, o = {}) { return this.get('tile-' + key, S, S, 0, 0, o.sc || 1, (q, r) => draw(q, r, S), Object.assign({ wrap: S }, o)); },
  fill(c, m, x, y, w, h) { const p = c.createPattern(m.cv, 'repeat'); p.setTransform(new DOMMatrix([m.w / m.cv.width, 0, 0, m.h / m.cv.height, 0, 0])); c.fillStyle = p; c.fillRect(x, y, w, h); },
};
// draw a part at x, y and again on the other side of the seam. R = its reach
Clay.prototype.around = function (x, y, R, seed, fn) { const S = this.S; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const X = x + dx, Y = y + dy; if (X + R < 0 || X - R > S || Y + R < 0 || Y - R > S) continue; this.save(); this.move(X, Y); fn(rng(seed)); this.restore(); } };
