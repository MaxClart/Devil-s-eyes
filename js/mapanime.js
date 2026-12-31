'use strict';
// ---------- THE FIRST ZONE AS AN INKED ANIME BACKGROUND (2026-12-23) ----------
// Same models as before, another hand: flat tones with a clean edge instead of soft light, a fine line where one thing meets the next,
// lavender shadows on pale stone and bone, and deep crimson with solid black. Replaces Clay.bake, the skies and the colours of the four biomes.
// LITKEY[b].cel: sh / mid / li = colour of the three tones (times the model's own colour), hi = flat shine, ink = line colour
// g: how far the model's own colour is lifted toward paper (1 = as painted), soft: width of the tone edge, st: strength of the marker strokes
Object.assign(LITKEY.crypt, { cel: { g: .5, soft: 7, st: .05, sh: [.7, .68, .86], mid: [1.12, 1.1, 1.2], li: [1.52, 1.5, 1.56], hi: [255, 255, 255], ink: [84, 76, 104] } });
Object.assign(LITKEY.keep, { cel: { g: .48, soft: 7, st: .05, sh: [.64, .64, .84], mid: [1.06, 1.06, 1.2], li: [1.5, 1.5, 1.58], hi: [255, 255, 255], ink: [72, 68, 98] } });
Object.assign(LITKEY.black, { cel: { g: .8, soft: 18, st: .22, sh: [.4, .1, .17], mid: [1.12, .48, .57], li: [1.95, 1.4, 1.38], hi: [255, 244, 238], ink: [18, 4, 9] } });
Object.assign(LITKEY.larder, { cel: { g: .68, soft: 18, st: .2, sh: [.44, .08, .15], mid: [1.12, .44, .54], li: [1.6, .92, .96], hi: [255, 240, 234], ink: [18, 2, 7] } });
for (const [b, v] of Object.entries({
  crypt: { sky: ['#b9b3cc', '#d8d4e6', '#f4f2fa'], fog: [226, 222, 238], amb: [250, 247, 255], body: [58, 50, 72], ink: [30, 24, 40], mote: 'feather' },
  keep: { sky: ['#a9a6c4', '#cfccdf', '#f2f0fa'], fog: [218, 215, 236], amb: [248, 246, 255], body: [48, 45, 68], ink: [24, 21, 37], mote: 'feather' },
  black: { sky: ['#8f898f', '#bdb6ba', '#e6e0e0'], fog: [214, 207, 210], amb: [255, 252, 252], body: [34, 28, 33], ink: [14, 10, 14], mote: 'petal' },
  larder: { sky: ['#1c0206', '#6d0f1f', '#b83246'], fog: [122, 18, 34], amb: [255, 240, 240], body: [32, 4, 10], ink: [13, 1, 5], mote: 'petal' },
})) Object.assign(BIOME[b], v);
const INKPALE = { crypt: 1, keep: 1, town: 1, weald: 1, cathedral: 1, castle: 1 }, INKTONE = { black: [0, [150, 30, 46], [74, 10, 20], [20, 3, 9]] }; // white areas; areas whose backdrops have fixed colours
// backdrops pale into paper with distance
{ const t0 = Paint.tone; Paint.tone = function (B, d, k = 0) { const Z = t0.call(this, B, d, k), b = Object.keys(INKZONE).find(n => BIOME[n] === B); if (!b || !d) return Z; const pale = INKPALE[b], _ = 0; let base = mix(B.body, B.fog, pale ? [1, .97, .84, .42][d] : [1, .9, .5, .06][d]); if (INKTONE[b]) base = INKTONE[b][d]; return { base, hi: mix(base, [255, 255, 255], .4), lo: mix(base, B.body, .12), ink: pale ? mix(B.body, B.fog, .5) : B.ink, d }; }; }

{ const g0 = Clay.prototype.grime; Clay.prototype.grime = function (r, n, x0, y0, x1, y1, R, a = .16, col) { return g0.call(this, r, n, x0, y0, x1, y1, R, a * .12, col); }; }
Clay.prototype.bake = function (o = {}) {
  const { W, H, s } = this, n = W * H, wr = !!this.S, I = this.A.getImageData(0, 0, W, H), d = I.data, zd = this.Z.getImageData(0, 0, W, H).data, hs = this.hz * s, G = o.cel || LITKEY.keep.cel, SF = G.soft, ST = G.st, LUT = G.lut || (G.lut = Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * (i / 255) ** G.g))), SH = G.sh, MI = G.mid, LI = G.li, HI = G.hi, K = G.ink, ln = o.line === undefined ? 1 : o.line ? 1 : 0;
  const h = new Float32Array(n), f = new Float32Array(n), t = new Float32Array(n), big = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = zd[i * 4] * hs;
  const blur = (src, dst, R) => { const q = 1 / (R * 2 + 1); for (let y = 0; y < H; y++) { const o0 = y * W; let S = 0; for (let k = -R; k <= R; k++) S += src[o0 + (wr ? (k + W) % W : clamp(k, 0, W - 1))]; for (let x = 0; x < W; x++) { t[o0 + x] = S * q; const p = x + R + 1, m = x - R; S += src[o0 + (p < W ? p : wr ? p - W : W - 1)] - src[o0 + (m >= 0 ? m : wr ? m + W : 0)]; } } for (let x = 0; x < W; x++) { let S = 0; for (let k = -R; k <= R; k++) S += t[(wr ? (k + H) % H : clamp(k, 0, H - 1)) * W + x]; for (let y = 0; y < H; y++) { dst[y * W + x] = S * q; const p = y + R + 1, m = y - R; S += t[(p < H ? p : wr ? p - H : H - 1) * W + x] - t[(m >= 0 ? m : wr ? m + H : 0) * W + x]; } } };
  const lim = Math.min(W, H) >> 1; blur(f, f, Math.min(lim, 1)); blur(f, h, Math.min(lim, Math.max(1, Math.round(1.9 * s)))); blur(h, h, Math.min(lim, 1)); const Rb = Math.min(Math.max(2, Math.round(8 * s)), lim); blur(h, big, Rb);
  const st = [2, 4, 7, 11, 17, 26].map(k => { const q = k * s * .8; return [Math.round(-.59 * q), Math.round(-.81 * q), q * .72]; }), aoK = 1 / (11 * s), shK = 1 / (3.5 * s), l0 = .55 * s, l1 = 1 / (.5 * s), nx = 1.5 / s, ny = .11 / s;
  for (let y = 0, i = 0; y < H; y++) {
    const up = (y ? y - 1 : wr ? H - 1 : 0) * W, dn = (y < H - 1 ? y + 1 : wr ? 0 : H - 1) * W, o0 = y * W; for (let x = 0; x < W; x++, i++) {
      const j = i * 4; if (!d[j + 3]) continue; const l = x ? x - 1 : wr ? W - 1 : 0, rr = x < W - 1 ? x + 1 : wr ? 0 : W - 1, dx = (h[o0 + rr] - h[o0 + l]) * .5, dy = (h[dn + x] - h[up + x]) * .5, nl = 1 / Math.sqrt(dx * dx + dy * dy + 1), z = h[i];
      let sh = 0; for (let k = 0; k < 6; k++) { let X = x + st[k][0], Y = y + st[k][1]; if (wr) { if (X < 0) X += W; if (Y < 0) Y += H; } else if (X < 0 || Y < 0) break; const v = (h[Y * W + X] - z - st[k][2]) * shK; if (v > sh) sh = v; } if (sh > 1) sh = 1;
      let ao = 1 - (big[i] - z) * aoK; ao = ao < .22 ? .22 : ao > 1.12 ? 1.12 : ao; let df = (.5 * dx + .68 * dy + .54) * nl; if (df < 0) df = 0; let v = (.72 + .4 * dy * nl) * ao * .3 + df * (1 - sh * .85) * (.35 + .65 * ao);
      if (ST && !wr) v += NOISE[((y * ny | 0) & 511) * 512 + ((x + y * .12) * nx & 511)] * ST; let a = (v - .47) * SF + .5, b = (v - .88) * SF + .5; a = a < 0 ? 0 : a > 1 ? 1 : a; b = b < 0 ? 0 : b > 1 ? 1 : b;
      const g = zd[j + 2]; let sp = 0; if (g > 40 && sh < .4) { const q = (.29 * dx + .4 * dy + .87) * nl; sp = (q - (1 - g / 255 * .035)) * 90; sp = sp < 0 ? 0 : sp > 1 ? 1 : sp; }
      let k = 0; if (ln) { k = (f[o0 + l] + f[o0 + rr] + f[up + x] + f[dn + x] - 4 * f[i] - l0) * l1; k = k < 0 ? 0 : k > .92 ? .92 : k; }
      for (let c = 0; c < 3; c++) { const A = LUT[d[j + c]]; let C = A * SH[c] + (A * MI[c] - A * SH[c]) * a; C += (A * LI[c] + 6 - C) * b; if (sp) C += (HI[c] - C) * sp * .75; d[j + c] = C + (K[c] - C) * k; }
    }
  }
  this.A.putImageData(I, 0, 0); const cv = this.A.canvas; if (wr || o.line === 0) return cv;
  const L = mkCanvas(W, H), q = L.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = rgb(K); q.fillRect(0, 0, W, H); const out = mkCanvas(W, H), c = out.getContext('2d'), w = Math.max(.55, (o.lw || 1.15) * s * .62); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) c.drawImage(L, x * w, y * w); c.drawImage(cv, 0, 0); return out;
};

// ---------- skies: flat tones with a drawn edge ----------
const INKSKY = {
  bands(c, w, h, cols) { c.fillStyle = lg(c, 0, 0, 0, h, ...cols.map((v, i) => [i / (cols.length - 1), v])); c.fillRect(0, 0, w, h); },
  // one long cloud: scalloped above, torn flat below, a second tone inside, a fine line on its crest
  cloud(c, x, y, L, H, r, a, b, ink) {
    const n = 6 + L / 60 | 0, top = [], bot = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n, e = Math.sin(t * PI) ** .7; top.push([x + (t - .5) * L, y - H * e * r(.55, 1), L / n * r(.55, .8)]); } for (let i = 0; i <= 8; i++) bot.push([x + (.5 - i / 8) * L * 1.12, y + (i % 2 ? r(2, 9) : -r(0, 4))]);
    const shape = k => { c.beginPath(); c.moveTo(x - L * .56, y); for (const [X, Y, R] of top) c.quadraticCurveTo(X - R * .9, Y + k - R * .4, X, Y + k), c.quadraticCurveTo(X + R * .5, Y + k - R * .1, X + R * .62, Y + k + R * .34); c.lineTo(x + L * .56, y); for (const p of bot) c.lineTo(p[0], p[1]); c.closePath(); };
    shape(0); c.fillStyle = a; c.fill(); c.save(); c.clip(); shape(H * .34); c.fillStyle = b; c.fill(); c.restore(); if (ink) { shape(0); c.strokeStyle = ink; c.lineWidth = 1.3; c.stroke(); }
  },
  deck(c, w, y0, y1, n, r, a, b, ink, k = 1) { const Y = []; for (let i = 0; i < n; i++) Y.push(r(y0, y1)); Y.sort((p, q) => p - q); for (const y of Y) this.cloud(c, r(-60, w + 60), y, r(260, 620) * k, r(34, 84) * k, r, a, b, ink); },
  // the black sun, cut out of paper: flat rings and inked rays
  sun(c, x, y, R, r, halo, ray) { for (const [k, a] of [[3.1, .16], [2.3, .24], [1.6, .4]]) ell(c, x, y, R * k, R * k, rgb(halo, a)); for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + r(-.04, .04), L = R * r(1.3, i % 4 ? 1.7 : 2.5), w = r(.012, .035); poly(c, [[x + Math.cos(a - w) * R * 1.08, y + Math.sin(a - w) * R * 1.08], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.cos(a + w) * R * 1.08, y + Math.sin(a + w) * R * 1.08]], ray); } ell(c, x, y, R * 1.05, R * 1.05, ray); ell(c, x, y, R, R, '#050104'); },
};
RB.crypt.sky = (c, w, h, r) => { INKSKY.bands(c, w, h, ['#c4bfd6', '#e2dfec', '#f8f7fc']); };
RB.black.sky = (c, w, h, r) => { INKSKY.bands(c, w, h, ['#4a0814', '#8f1628', '#c93f4e', '#f3d0c8', '#faf3ea']); INKSKY.sun(c, w * .64, Math.min(h * .3, 230), 66, r, [244, 220, 210], '#f8efe6'); INKSKY.deck(c, w, h * .5, h * .9, 5 + w / 340, r, '#f8efe6', '#e58f8f', 'rgba(70,8,20,.85)', .8); INKSKY.deck(c, w, 0, h * .36, 5 + w / 280, r, '#7c1424', '#16030a', 'rgba(16,2,8,.9)', 1.2); };
RB.keep.sky = (c, w, h, r) => { INKSKY.bands(c, w, h, ['#b4b0cc', '#dad7e8', '#f6f5fc']); };
RB.larder.sky = (c, w, h, r) => { INKSKY.bands(c, w, h, ['#22030a', '#5c0c1a', '#8f1a2c', '#b8394a']); };
// smoke: thin curling strands
GV.smoke = (c, x, y, h, r, col, a) => { c.save(); c.globalAlpha *= Math.min(.7, a * 4); for (let k = 0; k < 3; k++) { const p = [], o = r(-26, 26), f = r(3, 6), q = r(TAU); for (let i = 0; i <= 12; i++) { const t = i / 12; p.push([x + o * (1 + t) + Math.sin(t * f + q) * 46 * t + t * t * 150, y - t * h * .5]); } ribbon(c, p, t => .6 + 2.6 * Math.sin(t * PI), rgb(col)); } c.restore(); };
// skin of the dead: paper white with a violet shadow
const DEADCEL = { g: .52, soft: 9, st: .04, sh: [.74, .62, .76], mid: [1.2, 1.12, 1.14], li: [1.5, 1.46, 1.46], hi: [255, 252, 250], ink: [58, 26, 40] };
{ const g0 = REMAINS.get; REMAINS.get = function () { const m0 = MDL.get; MDL.get = function (k, w, h, ox, oy, sc, fn, o) { return m0.call(this, k, w, h, ox, oy, sc, fn, Object.assign({ cel: DEADCEL }, o)); }; try { return g0.apply(this, arguments); } finally { MDL.get = m0; } }; }

// the air of an anime cel: no dark lens, only a breath of colour at the edges
const INKVIG = {}; function inkVig(b) { if (!INKVIG[b]) { const s = mkCanvas(VW / 2, VH / 2), c = s.getContext('2d'), k = BIOME[b].ink; c.scale(.5, .5); c.fillStyle = rg(c, VW / 2, VH / 2, 440, 860, rgb(k, 0), rgb(k, .34)); c.fillRect(0, 0, VW, VH); INKVIG[b] = s; } return INKVIG[b]; }

// ---------- cloth, lace and feathers: the pictures' own motifs ----------
// one falling feather: vane, quill and two splits
function quill(c, L) { c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(-L * .3, -L * .46, L * .8, -L * .1); c.lineTo(L, 0); c.quadraticCurveTo(L * .1, L * .4, -L, 0); c.fillStyle = 'rgba(252,251,255,.92)'; c.fill(); c.strokeStyle = 'rgba(104,96,130,.75)'; c.lineWidth = .8; c.moveTo(-L * .9, 0); c.lineTo(L * 1.3, L * .04); c.moveTo(-L * .1, -L * .02); c.lineTo(-L * .3, -L * .24); c.moveTo(L * .3, L * .02); c.lineTo(L * .12, L * .2); c.stroke(); }
const RIBCOL = { pale: ['#fbfaff', '#cfcade', '#6a6284'], red: ['#a81d32', '#4a0814', '#14030a'], black: ['#1c0810', '#0c0206', '#4a0c1a'] };
// a flat band that turns over as it hangs: front and back in two flat tones, thin line on both edges, folds drawn as single strokes
function sash(c, x, y, L, w, r, kind = 'pale', sway = 26, stain = 0) {
  const [A, B, K] = RIBCOL[kind], n = 28, q = r(TAU), f = r(1.4, 2.6), tw = r(2, 4), P = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push([x + Math.sin(q + t * f * PI) * sway * t, y + t * L, w * (.24 + .76 * Math.abs(Math.cos(q + t * tw * PI))) * .5, Math.cos(q + t * tw * PI) > 0]); }
  c.save(); c.lineJoin = 'round'; for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1]; c.fillStyle = c.strokeStyle = a[3] ? A : B; c.lineWidth = .8; c.beginPath(); c.moveTo(a[0] - a[2], a[1]); c.lineTo(a[0] + a[2], a[1]); c.lineTo(b[0] + b[2], b[1] + (i === n - 1 ? w * .5 : 0)); if (i === n - 1) c.lineTo(b[0], b[1] - w * .1); c.lineTo(b[0] - b[2], b[1] + (i === n - 1 ? w * .4 : 0)); c.closePath(); c.fill(); c.stroke(); }
  if (stain) for (let i = 0; i < 5; i++) { const p = P[r(n * .3, n) | 0]; ell(c, p[0], p[1], p[2] * r(.3, .8), r(2, 7), 'rgba(150,18,36,.8)'); }
  c.strokeStyle = K; c.lineWidth = Math.max(.8, w * .05); for (const s of [-1, 1]) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0] + s * p[2], p[1]) : c.moveTo(p[0] + s * p[2], p[1])); c.stroke(); } c.lineWidth *= .7; for (let k = 0; k < 2; k++) { const i0 = r(n * .5) | 0; c.beginPath(); for (let i = i0; i < i0 + n * .4; i++) { const p = P[i]; c.lineTo(p[0] + p[2] * (k ? .3 : -.35), p[1]); } c.stroke(); } c.restore();
}
// a strip of lace: scallops with a pinhole and a picot edge
function lace(c, x0, x1, y, h, r, col = '#fbfaff', ink = 'rgba(96,88,122,.85)') { const n = Math.max(1, Math.round((x1 - x0) / (h * 1.1))), w = (x1 - x0) / n; c.save(); c.lineWidth = .9; c.strokeStyle = ink; for (let i = 0; i < n; i++) { const X = x0 + (i + .5) * w; c.beginPath(); c.moveTo(X - w / 2, y); c.bezierCurveTo(X - w / 2, y + h * 1.25, X + w / 2, y + h * 1.25, X + w / 2, y); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); for (const [a, b, k] of [[0, .5, .13], [-.22, .3, .07], [.22, .3, .07]]) ell(c, X + a * w, y + b * h, w * k, h * k * 1.3, ink); } line(c, [[x0, y + 1.5], [x1, y + 1.5]], ink, .9); c.restore(); }
for (const b of ['crypt', 'keep']) {
  const R = RB[b], u0 = R.under, l0 = R.ledge, n0 = R.near, g0 = R.big;
  R.under = function (c, q, r, B, e) { u0.apply(this, arguments); for (let s = r(60, 260); s < q.len - 30; s += r(240, 520)) { const [x, y] = Terrain.at(q, s, -1); for (let k = 0, m = 1 + r(3) | 0; k < m; k++) sash(c, x + k * 13, y - 3, r(60, 170), r(9, 16), r, r() < .22 ? 'red' : 'pale', r(10, 26), r() < .3); } };
  R.ledge = function (c, x, y, w, r) { lace(c, x + 6, x + w - 6, y + 12, 15, r); l0.apply(this, arguments); };
  R.near = function (c, w, h, r) { n0.apply(this, arguments); for (let x = r(500); x < w; x += r(620, 1100)) for (let k = 0; k < 3; k++) sash(c, x + k * 34, -12, r(h * .3, h * .7), r(16, 30), r, 'pale', r(30, 70)); };
  
}


{ const u0 = RB.larder.under; RB.larder.under = function (c, q, r) { u0.apply(this, arguments); for (let s = r(80, 300); s < q.len - 30; s += r(300, 620)) { const [x, y] = Terrain.at(q, s, -1); sash(c, x, y - 3, r(70, 170), r(10, 17), r, r() < .5 ? 'pale' : 'red', r(10, 24), 1); } }; }

// the bar and the counters are thin and pale: on paper-white rooms they stand on one stroke of black ink
const INKPAD = {}; function inkPad(c, b) { if (!INKPALE[b] && b !== 'depths') return; if (!INKPAD[b]) { const s = mkCanvas(960, 330), q = s.getContext('2d'), r = rng(31); q.scale(2, 2); const P = [[-10, -10], [456, -10], [474, 22], [448, 60], [462, 84], [430, 100]]; for (let i = 0; i < 9; i++) P.push([400 - i * 24 + r(-6, 6), (i % 2 ? 108 : 116) + r(-4, 4) + (i > 5 ? 22 : 0)]); P.push([180, 152], [90, 162], [-10, 156]); blob(q, P, rgb(BIOME[b].ink, .86)); for (let i = 0; i < 9; i++) { const y = r(6, 96); ribbon(q, [[430, y], [462, y + 2], [r(468, 479), y + 5]], t => 3 * (1 - t) + .3, rgb(BIOME[b].ink, .86)); } INKPAD[b] = s; } c.drawImage(INKPAD[b], 0, 0, 480, 165); }

// messages and hints keep a dark ink edge while they stand on a white room
let inkEdge = false; { const t0 = text; text = function (c, str, x, y) { if (!inkEdge) return t0.apply(this, arguments); c.save(); c.shadowColor = 'rgba(22,14,30,.95)'; c.shadowBlur = 5 * VS; t0.apply(this, arguments); t0.apply(this, arguments); c.restore(); return t0.apply(this, arguments); }; }
