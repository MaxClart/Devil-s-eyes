'use strict';
// ---------- FLESH: the drawing tools of the remade figures (2026-12-23) ----------
// A figure that calls ink2({...}) is finished like an engraving: painted light, hatching cut into the shadow side, grain, cold light from above, thin contour.
// skin/arm/leg draw one unbroken limb over its bones (no ball joints), grip draws a real hand, cloth draws folded and torn fabric, visage a sculpted face.
const HATCH = (() => { const S = 96, s = mkCanvas(S, S), c = s.getContext('2d'), r = rng(77); c.lineCap = 'round'; for (let i = -S; i < S * 2; i += 6) { let on = r(6); while (on < S * 1.5) { const L = r(12, 34); for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { c.strokeStyle = `rgba(4,2,10,${r(.55, 1)})`; c.lineWidth = r(1, 2.3); c.beginPath(); c.moveTo(i + on * .62 + ox, on + oy); c.lineTo(i + (on + L) * .62 + ox, on + L + oy); c.stroke(); } on += L + r(2, 8); } } return s; })();
const SKINTEX = (() => { const S = 128, s = mkCanvas(S, S), c = s.getContext('2d'), r = rng(31); c.fillStyle = '#808080'; c.fillRect(0, 0, S, S); for (let i = 0; i < 900; i++) { const x = r(S), y = r(S), q = r(.6, 2.6), v = r() < .52 ? 0 : 255; for (const ox of [0, S, -S]) { c.fillStyle = `rgba(${v},${v},${v},${r(.04, .16)})`; c.beginPath(); c.ellipse(x + ox, y, q * r(.6, 1.6), q, r(3), 0, TAU); c.fill(); } } for (let i = 0; i < 60; i++) { const x = r(S), y = r(S); line(c, [[x, y], [x + r(-9, 9), y + r(4, 12)], [x + r(-12, 12), y + r(12, 22)]], `rgba(0,0,0,${r(.08, .22)})`, r(.5, 1.2)); } return s; })();
const PATS = {}; const patOf = (c, img, k) => { const P = PATS[k] || (PATS[k] = c.createPattern(img, 'repeat')); return P; };
let INKED = function (A, a, M, m, B, e) {
  const { W, H, w, h, q, s, k, z, o, rim, shade, rs, all } = e, sc = Math.max(.55, s * .42);
  // hatching, only where the light does not reach
  rs(m); m.clearRect(0, 0, W, H); const P = patOf(m, HATCH, 'h'); P.setTransform(new DOMMatrix([sc, 0, 0, sc, o.w * s, o.up * s])); m.fillStyle = P; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'destination-out'; m.drawImage(B, 0, 0, w, h, -k * 2.4, -k * 2.8, w * q, h * q); m.globalCompositeOperation = 'destination-in'; all(m, A);
  rs(a); a.globalCompositeOperation = 'overlay'; a.globalAlpha = z.hatch === undefined ? .7 : z.hatch; all(a, M);
  // tooth of the skin and weave of the cloth
  rs(m); m.clearRect(0, 0, W, H); all(m, A); m.globalCompositeOperation = 'source-in'; const G2 = patOf(m, SKINTEX, 's'); G2.setTransform(new DOMMatrix([sc * 1.2, 0, 0, sc * 1.2, o.w * s, o.up * s])); m.fillStyle = G2; m.fillRect(0, 0, W, H); rs(a); a.globalCompositeOperation = 'overlay'; a.globalAlpha = z.tex === undefined ? .55 : z.tex; all(a, M);
  // light falls from above, the ground gives a little of its own colour back
  rs(a); a.globalCompositeOperation = 'source-atop'; const T0 = (o.up - (z.h || 90)) * s, g = a.createLinearGradient(0, T0, 0, o.up * s); g.addColorStop(0, rim); g.addColorStop(.5, 'rgba(0,0,0,0)'); a.globalAlpha = z.top === undefined ? .16 : z.top; a.fillStyle = g; a.fillRect(0, 0, W, H); rs(a);
};
const ink2 = (o = {}) => fine(Object.assign({ ink: 1, lw: .95, sh: .5, lt: .12, rimA: .55, gr: .5 }, o));

// tones: [light, middle, dark]
const TN = {
  corpse: ['#d2cdb8', '#8a8678', '#33303a'], pale: ['#eadcc6', '#a89684', '#463740'], ash: ['#9c9aa4', '#5a5966', '#1e1d29'], pitch: ['#5a5466', '#2e2a3a', '#0e0c15'], bone: ['#efe6d2', '#b09f8b', '#4a3e42'], raw: ['#c4574c', '#6d1d24', '#22060e'], hide: ['#9a7460', '#55383a', '#1b0f16'],
  sack: ['#c9b48c', '#86725a', '#352a29'], iron: ['#a3a5b2', '#4b4c5a', '#14141d'], rust: ['#b0744a', '#5a3428', '#1c0f13'], gold: ['#f0d08a', '#94692f', '#2f1d16'], linen: ['#e6ded2', '#978e90', '#37323f'], drown: ['#a5c0b8', '#456a6b', '#10252e'], moss: ['#9c9f78', '#4f5440', '#181c1a'], wax: ['#f2e2be', '#b3946c', '#4c352c'], ember: ['#ffb45e', '#a8401c', '#2e0c10'], gum: ['#e08a86', '#8f3440', '#2e0c18'], violet: ['#cdb4ee', '#6a4a98', '#1c1132'], silk: ['#6c6080', '#332b44', '#0f0c18'], coal: ['#5c5254', '#2a2326', '#0b090c'], blood: ['#e0333c', '#840e1c', '#28030b'],
};
const tone = (S, k) => S.map(h => rgb(toned(typeof h === 'string' ? hex3(h) : h, k)));
const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const LX = -.5, LY = -.866;

// one skin over many bones. J = [[x, y, radius], ...]. o: {bulge:[per span], line, lw, sinew, cut0: open start}
function skin(c, J, S, o = {}) {
  const n = J.length, N = o.N || 5, P = []; for (let i = 0; i < n - 1; i++) { const a = J[Math.max(0, i - 1)], b = J[i], d = J[i + 1], e = J[Math.min(n - 1, i + 2)], bu = o.bulge ? o.bulge[i] || 0 : 0; for (let k = 0; k < N; k++) { const u = k / N, u2 = u * u, u3 = u2 * u, cr = q => .5 * (2 * b[q] + (d[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * u2 + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * u3); P.push([cr(0), cr(1), Math.max(.3, lerp(b[2], d[2], ease(u)) * (1 + bu * Math.sin(u * PI)))]); } } P.push(J[n - 1].slice());
  const L = [], R = [], Hi = [], Lo = []; for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, p = P[i], d = nx * LX + ny * LY; L.push([p[0] + nx * p[2], p[1] + ny * p[2]]); R.push([p[0] - nx * p[2], p[1] - ny * p[2]]); Hi.push([p[0] + nx * d * p[2] * .5, p[1] + ny * d * p[2] * .5, p[2] * (.12 + .34 * Math.abs(d))]); Lo.push([p[0] - nx * d * p[2] * .62, p[1] - ny * d * p[2] * .62, p[2] * (.1 + .3 * Math.abs(d))]); }
  const z = P[P.length - 1], y = P[P.length - 2], a = P[0], b = P[1], ez = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1, ea = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, cz = [z[0] + (z[0] - y[0]) / ez * z[2] * .9, z[1] + (z[1] - y[1]) / ez * z[2] * .9], ca = [a[0] + (a[0] - b[0]) / ea * a[2] * .8, a[1] + (a[1] - b[1]) / ea * a[2] * .8];
  c.beginPath(); curve(c, [...L, cz, ...R.slice().reverse(), ca], true); c.fillStyle = S[1]; c.fill(); if (o.line !== null) { c.strokeStyle = o.line || FK; c.lineWidth = o.lw || .9; c.stroke(); }
  const rb = (Q, col, al) => { c.save(); c.globalAlpha *= al; ribbon(c, Q, t => { const i = t * (Q.length - 1), k = Math.min(Q.length - 2, i | 0); return lerp(Q[k][2], Q[k + 1][2], i - k); }, col); c.restore(); }; rb(Lo, S[2], .85); rb(Hi, S[0], o.hi === undefined ? .8 : o.hi);
  if (o.sinew !== 0) for (let i = 0; i < n - 1; i++) { const p = P[i * N + 1], q = P[i * N + Math.floor(N / 2)], w = P[Math.min(P.length - 1, i * N + N - 1)]; line(c, [[p[0], p[1]], [q[0] + q[2] * .15, q[1]], [w[0], w[1]]], S[2], Math.min(.9, J[i][2] * .16)); }
  for (let i = 1; i < n - 1; i++) if (o.joint !== 0) { const p = J[i]; ell(c, p[0] + LX * p[2] * .3, p[1] + LY * p[2] * .3, p[2] * .42, p[2] * .36, S[0]); line(c, [[p[0] - p[2] * .55, p[1] + p[2] * .1], [p[0], p[1] + p[2] * .5], [p[0] + p[2] * .55, p[1] + p[2] * .1]], S[2], .6); } return P;
}
// a hand with a palm, a thumb and fingers that bend twice. curl 0 open .. 1 fist, claw = length of the nail
function grip(c, x, y, a, L, S, o = {}) {
  L *= .88; const n = o.n || (L < 13 ? 3 : 4), cu = o.curl === undefined ? .25 : o.curl, sp = o.sp === undefined ? .27 : o.sp, side = o.side || 1, w = L * (o.w || .068), pal = L * .34, ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [x + ca * u - sa * v * side, y + sa * u + ca * v * side], fing = (bx, by, h, l, ww) => { const p = [[bx, by]]; let X = bx, Y = by, H = h; for (const k of [.42, .33, .25]) { X += Math.cos(H) * l * k; Y += Math.sin(H) * l * k; p.push([X, Y]); H += cu * 1.25 * side; } ribbon(c, p, t => ww * (1 - t * .45) + (Math.abs(t - .36) < .12 || Math.abs(t - .7) < .1 ? ww * .22 : 0), S[1], FK, .65); line(c, [[bx + LX * ww * .4, by + LY * ww * .4], [p[1][0] + LX * ww * .4, p[1][1] + LY * ww * .4], [p[2][0] + LX * ww * .3, p[2][1] + LY * ww * .3]], S[0], ww * .55); const q = p[3], r = p[2], g = Math.atan2(q[1] - r[1], q[0] - r[0]) + cu * .5 * side, cl = o.claw === undefined ? L * .2 : o.claw; if (cl) shard(c, [[q[0] - Math.sin(g) * ww * .6, q[1] + Math.cos(g) * ww * .6, 1], [q[0] + Math.cos(g + .18 * side) * cl, q[1] + Math.sin(g + .18 * side) * cl, 1], [q[0] + Math.sin(g) * ww * .6, q[1] - Math.cos(g) * ww * .6, 1]], o.nail || '#1c1318', FK, .4); };
  const t0 = at(pal * .25, pal * .36); fing(t0[0], t0[1], a + .85 * side, L * .46, w * 1.05);
  for (let i = n - 1; i >= 0; i--) { const v = (i / (n - 1) - .5), b = at(pal * .86, -v * pal * -.86); fing(b[0], b[1], a + v * sp * n * side, L * (.72 - Math.abs(v + .1) * .22), w); }
  shard(c, [at(-pal * .12, -pal * .26), at(pal * .5, -pal * .5), at(pal * 1.02, -pal * .44), at(pal * 1.06, pal * .4), at(pal * .4, pal * .5), at(-pal * .12, pal * .26)], lg(c, x - L * .2, y - L * .2, x + L * .25, y + L * .3, ...S), FK, .7); for (let i = 0; i < n; i++) { const v = i / (n - 1) - .5; line(c, [at(pal * .2, v * pal * .3), at(pal * .95, v * pal * .8)], S[2], .5); }
}
// arm: shoulder a, hand b (moved within reach), bone lengths, thickness. o: {hand, a, S2 colour of forearm, ...grip options}
function arm(c, a, b0, l1, l2, bend, w, S, o = {}) {
  const b = [b0[0], b0[1]], k = ik(a, b, l1, l2, bend), m = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], u1 = m(a, k, .38), f1 = m(k, b, .32); if (o.hand) grip(c, b[0], b[1], o.a === undefined ? Math.atan2(b[1] - k[1], b[0] - k[0]) : o.a, o.hand, S, { side: -bend, ...o });
  skin(c, [[a[0], a[1], w], [u1[0], u1[1], w * 1.04], [k[0], k[1], w * .66], [f1[0], f1[1], w * .8], [b[0], b[1], w * .4]], S, { N: 4, ...o.sk }); return [k, b];
}
// a leg with thigh, calf and a foot with toes. foot = length
function leg(c, a, b0, l1, l2, bend, w, S, o = {}) {
  const b = [b0[0], b0[1]], k = ik(a, b, l1, l2, bend), m = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], u1 = m(a, k, .35), f1 = m(k, b, .28); if (o.foot !== 0) sole(c, b[0], b[1], o.foot || w * 2.6, S, o.fa || 0, o);
  skin(c, [[a[0], a[1], w * 1.12], [u1[0], u1[1], w * 1.1], [k[0], k[1], w * .7], [f1[0], f1[1], w * .8], [b[0], b[1], w * .42]], S, { N: 4, ...o.sk }); return [k, b];
}
function sole(c, x, y, L, S, a = 0, o = {}) { c.save(); c.translate(x, y); c.rotate(a); const n = o.toes || 4; for (let i = n - 1; i >= 0; i--) { const u = i / n, X = L * (.62 + (1 - u) * .22), Y = 1.6 - u * 2.4; ribbon(c, [[L * .4, -1.4 - u], [X, Y - 2.2], [X + L * .24, Y + .6]], t => L * .075 * (1 - t * .4), S[1], FK, .6); shard(c, [[X + L * .2, Y - 1, 1], [X + L * .4, Y + 1.5, 1], [X + L * .2, Y + 1.6, 1]], '#1c1318', null); } shard(c, [[-L * .22, 1.8], [-L * .24, -2.4], [-L * .04, -L * .22], [L * .2, -L * .2], [L * .6, -1.6], [L * .62, 1.8], [L * .2, 1]], lg(c, 0, -L * .24, 0, 2, ...S), FK, .8); c.restore(); }

// cloth: outline (third value 1 = sharp corner), folds as lists of points. The folds stay inside the cloth
function cloth(c, p, S, folds = [], o = {}) {
  const ys = p.map(q => q[1]), xs = p.map(q => q[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs); shard(c, p, lg(c, lerp(x0, x1, .3), y0, lerp(x0, x1, .7), y1, S[0], [.38, S[1]], S[2]), FK, o.lw || 1); c.save(); shard(c, p); c.clip();
  for (const f of folds) { const w = f.w || 4, q = f.p || f; ribbon(c, q.map(e => [e[0] + w * .5, e[1]]), t => w * (.15 + .85 * Math.sin(Math.min(1, t * .8 + .1) * PI)), S[2]); line(c, q.map(e => [e[0] - w * .35, e[1]]), S[0], Math.max(.6, w * .22)); } c.restore(); if (o.line !== 0) shard(c, p, null, FK, o.lw || 1);
}
// points of a torn hem from x0,y0 to x1,y1, swaying
const hem = (x0, y0, x1, y1, n, L, t = 0, seed = 1) => { const p = []; for (let i = 0; i < n; i++) { const u = (i + .5) / n, v = i / n, r = .55 + .45 * Math.abs(Math.sin(i * 4.7 + seed * 2.3)); if (i) p.push([lerp(x0, x1, v), lerp(y0, y1, v) - L * .15, 1]); p.push([lerp(x0, x1, u) + Math.sin(t * 2.2 + i * .8 + seed) * L * .14, lerp(y0, y1, u) + L * r, 1]); } return p; };
// strands of wet hair. from x,y; n strands fanned over spread, length L, blown by wind
function hair(c, x, y, n, L, o = {}) { const t = o.t || 0, a = o.a === undefined ? 1.9 : o.a, sp = o.sp || .5, col = o.col || '#15101a', hi = o.hi || 'rgba(150,140,160,.35)'; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - .5 : 0, h = a + u * sp, l = L * (.7 + .3 * Math.abs(Math.sin(i * 2.7 + 1))), bx = x + u * (o.w || 8), by = y + Math.abs(u) * (o.d || 2), s = Math.sin(t * (o.f || 2) + i * 1.1) * l * .08; const p = [[bx, by], [bx + Math.cos(h) * l * .4 + s * .4, by + Math.sin(h) * l * .4], [bx + Math.cos(h) * l * .72 + s, by + Math.sin(h) * l * .72 + l * .05], [bx + Math.cos(h) * l * .9 + s * 1.8, by + Math.sin(h) * l + l * .1]]; ribbon(c, p, k => (o.k || 1.5) * (1 - k * .85) + .15, col); if (i % 2) line(c, p.slice(0, 3), hi, .5); } }
const ember = (c, x, y, r, col = '#ff5a30', al = 1) => lit(c, q => { q.save(); q.globalAlpha *= al; const h = q.createRadialGradient(x, y, 0, x, y, r * 4); h.addColorStop(0, col); h.addColorStop(.35, rgb(toned(hex3(col), -.1), .4)); h.addColorStop(1, rgb(hex3(col), 0)); q.fillStyle = h; q.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ell(q, x, y, r, r * .92, col); ell(q, x - r * .15, y - r * .2, r * .5, r * .45, '#fff3e0'); q.restore(); });
const crack = (c, p, w = .8) => { line(c, p, 'rgba(6,3,10,.85)', w); line(c, p.map(q => [q[0] + .6, q[1] + .5]), 'rgba(255,245,230,.22)', w * .5); };
const gash = (c, x, y, L, a, w = 2) => { c.save(); c.translate(x, y); c.rotate(a); shard(c, [[-L / 2, 0, 1], [0, -w], [L / 2, 0, 1], [0, w]], '#4a0610', FK, .5); line(c, [[-L * .3, 0], [0, -w * .3], [L * .3, 0]], '#c22a32', w * .5); c.restore(); };
const drip = (c, x, y, L, w = 1.2, col = '#6d0a14') => { ribbon(c, [[x, y], [x + .4, y + L * .6], [x, y + L]], t => w * (1 - t * .6), col); ell(c, x, y + L, w * .75, w * 1.1, col); };
// ribcage seen three quarters on. x,y = top of the breastbone, w,h size
function cage(c, x, y, w, h, n, o = {}) { const S = o.S || TN.bone; if (o.dark !== 0) blob(c, [[x - w * .9, y + h * .06], [x, y - h * .05], [x + w * .8, y + h * .08], [x + w * .74, y + h * .74], [x, y + h * .96], [x - w * .8, y + h * .74]], o.in || '#12050a'); for (let i = 0; i < n; i++) { const v = i / (n - 1), yy = y + h * .04 + v * h * .74, ww = w * (1 - Math.pow(Math.abs(v - .42) * 1.25, 2) * .55); for (const s of [-1, 1]) ribbon(c, [[x + s * ww * .1, yy + h * .03], [x + s * ww * .72, yy - h * .05], [x + s * ww, yy + h * .06], [x + s * ww * .86, yy + h * .15]], t => h * .034 * (1 - t * .5) + .3, s < 0 ? S[0] : S[1], FK, .6); } ribbon(c, [[x, y], [x + 1, y + h * .4], [x, y + h * .72]], () => w * .1, S[0], FK, .6); }

// a dead face, three quarters on, looking to +x. About 22 tall at k = 1, centre at 0,0
// o: {S tones, jaw 0..1, eye '#colour', skin 0..1 how much flesh is left, long 0..1, brow, hair}
function visage(c, k, o = {}) {
  const S = o.S || TN.pale, j = (o.jaw || 0) * 9, g = o.long || 0, F = o.skin === undefined ? .6 : o.skin; c.save(); c.scale(k, k);
  // lower jaw, swinging from below the ear
  c.save(); c.translate(-4.4, 3.4); c.rotate((o.jaw || 0) * .5); shard(c, [[-1, -1], [1, 5 + g * 3], [6, 8.6 + g * 6 + j * .2], [11.4, 8 + g * 6 + j * .2], [12.6, 4.6 + g * 5 + j * .15], [10, 3 + g * 4], [4, 2.4 + g * 2]], lg(c, 10, 0, 0, 10, S[0], S[1], S[2]), FK, .8); for (let i = 0; i < 6; i++) shard(c, [[4.4 + i * 1.35, 3.9 + g * 3.6 + i * .12, 1], [5 + i * 1.35, 1.2 + g * 3.6 + (i % 3) * .5, 1], [5.6 + i * 1.35, 3.9 + g * 3.6 + i * .12, 1]], TN.bone[i % 2], 'rgba(20,8,14,.8)', .35); c.restore();
  if (j > .8) blob(c, [[-3.6, 3.6], [8, 4.4], [8.4, 5 + j * .7 + g * 4], [2, 6 + j * .8 + g * 4], [-3, 5 + j * .3]], '#0e0307');
  // skull: long back of the head, heavy brow, cheekbone, drawn-in cheek
  shard(c, [[-10.6, -3], [-8.6, -10], [-1, -13.6], [6.4, -11], [9.4, -5.6], [9, -3], [10, -.6], [9.4, 2], [8.8, 5.4 + g * 3], [4, 6.6 + g * 3.6], [-.6, 5.4 + g * 2], [-3, 1.6], [-6.6, 3.4], [-9.8, 1]], lg(c, 6, -13, -5, 8, S[0], [.5, S[1]], S[2]), FK, .9);
  shard(c, [[-3.6, 1.4], [0, 2.8], [2.6, 6 + g * 3], [-1, 5.2 + g * 2]], S[2]); line(c, [[-8.6, -8.4], [-4.8, -5.8], [-5.4, -1.8]], S[2], .7);
  // sockets, with the brow over them
  for (const [x, y, w, h, q] of [[2.1, -1.8, 3.3, 3, -.12], [8, -1.9, 1.8, 2.7, .1]]) { ell(c, x, y, w, h, rg(c, x + .3, y + .4, 0, h * 1.1, '#050104', [.7, '#0d050b'], S[2]), null, 1, q); } line(c, [[-2.4, -3.6], [1.6, -5.4], [5.4, -3.4]], S[0], 1.3); line(c, [[6.6, -4], [8.4, -5], [9.6, -3.4]], S[0], 1); line(c, [[-2.2, -2.4], [1.6, -4.3], [5.2, -2.4]], FK, .7);
  shard(c, [[5.4, .4, 1], [6.8, 3.2], [5.6, 3.6], [4.6, 3.2]], '#0b0307'); line(c, [[-2.6, 1.2], [.6, 2.4], [3, 1.6]], S[0], .8);
  for (let i = 0; i < 7; i++) { const x = .4 + i * 1.28, y = 5.7 + g * 3.2 - Math.abs(i - 3) * .12; shard(c, [[x - .55, y - .6], [x + .55, y - .6], [x + .4, y + 2.1 + (i % 3 === 1 ? .8 : 0)], [x - .3, y + 2.1]], TN.bone[i % 2 ? 0 : 1], 'rgba(20,8,14,.8)', .35); }
  if (F > .3) { for (const q of [0, 1]) line(c, [[-.6 + q * 2.8, 3.2 + g * 2], [-.2 + q * 2.6, 6 + g * 3], [-.4 + q * 2.4, 8 + g * 4 + j * .5]], S[1], .9); } crack(c, [[-3.4, -12], [-1.4, -9.6], [-2.4, -7.4], [-.4, -5.8]], .6);
  if (o.hair) { const H = o.hair === 1 ? '#17111c' : o.hair, L = o.hl || 20, tt = G.time * 1.7, hg = o.hg || 0; shard(c, [[-11.4, 3, 1], [-11.8, -4], [-8.8, -11.6], [-1, -15], [6, -12.6], [8.4, -8, 1], [3, -9.6], [-2, -8.6], [-5, -4], [-6, 1, 1]], H, FK, .6); for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(-10.6, 5, u * u), y = lerp(-3, -11, u), l = L * (i > 6 ? .55 : .75 + .25 * Math.sin(i * 2.1)), sw = Math.sin(tt + i) * 1.4; const p = [[x, y], [x - 2.6 + sw * .3 - hg * l * .3, y + l * .45], [x - 1.8 + sw - hg * l * .6, y + l]]; ribbon(c, p, t => 1.5 * (1 - t * .8), H); line(c, p.map(q => [q[0] - .5, q[1]]), 'rgba(170,160,190,.35)', .5); } for (let i = 0; i < 4; i++) line(c, [[-9 + i * 3, -9 - i], [-5 + i * 3, -13.4], [i * 2.6, -13.6 + i * .8]], 'rgba(170,160,190,.4)', .6); }
  if (o.eye) { ember(c, 2.6, -1.5, 1.05, o.eye, o.ea === undefined ? 1 : o.ea); ember(c, 8.1, -1.6, .75, o.eye, o.ea === undefined ? 1 : o.ea); } c.restore();
}
// a living face, three quarters on, looking to +x. About 24 tall at k = 1. o: {S, eye, brow, age 0..1, lid 0..1, mouth -1..1, hot, young}
const SKIN = { fair: ['#fff0e6', '#e6bcb4', '#84505c'], cold: ['#fff8f4', '#d4c0ce', '#64546c'], tan: ['#f4c4a4', '#b9785f', '#5a3038'], ash: ['#eae4ea', '#a89eb4', '#463e56'] };
var mien;
