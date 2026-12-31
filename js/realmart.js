'use strict';
// ---------- THE DYING WORLD, painted: engraved black stone, one hard cold light, and blood where blood was spilled ----------
// RB[biome] = { sky, far, mid, near, face, cap, under, ledge, spikes, prop, big, ceil, fore }. A region that has an entry here owes nothing to the older painters.
// Set pieces a room asks for by name (room.D = [[name, x, y, ...]]) live in DRESS. Zone 1 is in this file, the other regions in realmart2.js.
const RB = {}, DRESS = {};
Object.assign(BIOME, {
  crypt: { sky: ['#030304', '#0f0d12', '#2b262b'], fog: [84, 76, 82], body: [15, 13, 18], stone: [84, 77, 80], edge: [206, 196, 186], ink: [4, 3, 6], amb: [158, 150, 160], light: [255, 150, 90], rim: [214, 206, 212], mote: 'dust', style: 'block' },
  black: { sky: ['#070608', '#2a1a1d', '#96573f'], fog: [124, 82, 70], body: [16, 12, 16], stone: [72, 62, 64], edge: [222, 190, 168], ink: [5, 3, 5], amb: [172, 154, 156], light: [255, 122, 58], rim: [240, 196, 170], mote: 'ash', style: 'block' },
  keep: { sky: ['#050609', '#181b26', '#606777'], fog: [88, 96, 114], body: [13, 14, 21], stone: [70, 73, 88], edge: [204, 212, 232], ink: [3, 4, 8], amb: [156, 160, 180], light: [255, 84, 52], rim: [206, 218, 244], mote: 'ash', style: 'block' },
  larder: { sky: ['#050202', '#1b0a0a', '#54261b'], fog: [104, 50, 38], body: [22, 9, 9], stone: [104, 66, 54], edge: [240, 182, 146], ink: [7, 2, 3], amb: [178, 146, 134], light: [255, 150, 74], rim: [255, 194, 156], mote: 'fly', style: 'flesh' },
});
Object.assign(LIQUID, { larder: ['rgba(120,8,18,.94)', 'rgba(26,0,4,.98)', [200, 40, 40]], black: ['rgba(40,14,14,.95)', 'rgba(8,2,4,.98)', [150, 50, 40]], crypt: ['rgba(40,14,14,.95)', 'rgba(8,2,4,.98)', [150, 50, 40]], keep: ['rgba(40,14,18,.95)', 'rgba(8,2,6,.98)', [150, 50, 50]] });

// ---------- the graver's tools ----------
const GV = {
  pats: {},
  // engraved lines, as a repeating tile
  pat(c, col, gap = 7, w = 1.1, ang = 0) { const k = [col, gap, w, ang].join(); if (!this.pats[k]) { const S = 210, s = mkCanvas(S, S), q = s.getContext('2d'), r = rng(77 + gap * 13 + ang * 7); q.strokeStyle = col; q.lineCap = 'round'; const n = Math.round(S / gap); for (let i = 0; i < n; i++) for (let x = -20; x < S; x += r(46, 120)) { const y0 = i * S / n, L = r(30, 100); q.lineWidth = w * r(.4, 1.3); for (const o of [0, -S, S]) { q.beginPath(); const y = y0 + o; if (ang === 0) { q.moveTo(x, y); q.quadraticCurveTo(x + L / 2, y + r(-1.4, 1.4), x + L, y); } else { const d = ang > 0 ? 1 : -1; q.moveTo(x, y); q.lineTo(x + L * .7, y + d * L * .7); } q.stroke(); } } this.pats[k] = s; } return c.createPattern(this.pats[k], 'repeat'); },
  // etch the inside of the current path
  etch(c, col, a, gap, w, ang) { c.save(); c.clip(); c.globalAlpha *= a; c.fillStyle = this.pat(c, col, gap, w, ang); c.fillRect(-4000, -4000, 12000, 12000); c.restore(); },
  path(c, p) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); },
  // a broken straight edge between two points
  rough(r, a, b, n, k) { const o = []; for (let i = 0; i <= n; i++) o.push([lerp(a[0], b[0], i / n) + (i && i < n ? r(-k, k) : 0), lerp(a[1], b[1], i / n) + (i && i < n ? r(-k, k) : 0)]); return o; },
  // one block of black stone: a dark face, a lit upper edge, hatching that thickens away from the light
  block(c, x, y, w, h, B, lum, r, j = 3) {
    const p = [[x + r(j), y + r(j)], [x + w * r(.3, .7), y + r(-1, 1.6)], [x + w - r(j), y + r(j)], [x + w - r(1), y + h - r(j)], [x + w * r(.3, .7), y + h - r(-1, 1)], [x + r(1), y + h - r(j)]]; const base = mix(B.ink, B.stone, clamp(lum * r(.62, .92), 0, 1));
    this.path(c, p); c.fillStyle = lg(c, x, y, x + w * .3, y + h, rgb(mix(base, B.edge, .12 * lum)), rgb(base), rgb(mix(base, B.ink, .7))); c.fill(); if (lum > .16) { this.path(c, p); this.etch(c, rgb(B.ink), .55, 6, 1.2, r() < .5 ? 1 : -1); }
    c.strokeStyle = rgb(B.ink); c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(p[0][0] + 2, p[0][1] + 1.6); c.lineTo(p[1][0], p[1][1] + 1.6); c.lineTo(p[2][0] - r(4, w * .4), p[2][1] + 1.6); c.strokeStyle = rgb(B.edge, .5 * lum); c.lineWidth = 1.2; c.stroke();
    if (r() < .3 && w > 26) { const X = r(x + 6, x + w - 6); line(c, [[X, y + 2], [X + r(-6, 6), y + h * .5], [X + r(-10, 10), y + h - 2]], rgb(B.ink, .9), 1.6); }
  },
  // dried blood that ran down from a point, or spread on a floor
  run(c, x, y, L, r, a = .8, n = 5, spread = 14) { for (let i = 0; i < n; i++) { const X = x + r(-spread, spread), l = L * r(.3, 1); ribbon(c, [[X, y - 3], [X + r(-2, 2), y + l * .5], [X + r(-3, 3), y + l]], t => (2.6 * (1 - t) + 1.1) * r(.7, 1), `rgba(${r(74, 116) | 0},4,12,${a})`); ell(c, X, y + l, 1.9, 2.8, `rgba(96,4,12,${a})`); } },
  pool() { },
  drag() { },
  smoke() { },
  // the sun of Morvane since the Eye was taken: a hole with a burning rim
  hole(c, x, y, R, col, r) { glow(c, x, y, R * 4.2, col, .5); glow(c, x, y, R * 2, col, .8); for (let i = 0; i < 90; i++) { const a = r(TAU), L = R * r(1.05, 1.6) + (r() < .1 ? R * r(.5, 1.6) : 0); line(c, [[x + Math.cos(a) * R * .96, y + Math.sin(a) * R * .96], [x + Math.cos(a + .05) * (R + L) * .55, y + Math.sin(a + .05) * (R + L) * .55], [x + Math.cos(a + .1) * L, y + Math.sin(a + .1) * L]], rgb(mix(col, [255, 240, 220], r(.1, .7)), r(.12, .5)), r(.6, 2)); } ell(c, x, y, R, R, '#020102'); ell(c, x, y, R * 1.01, R * 1.01, null, rgb(mix(col, [255, 244, 226], .6), .95), R * .035); for (let i = 0; i < 5; i++) for (const [p, w] of growVeins(r, x + Math.cos(i * 1.3) * R, y + Math.sin(i * 1.3) * R, i * 1.3 + PI, R * .7, 2, [], .5)) line(c, p, 'rgba(90,12,14,.6)', w * .7); },
  // a castle that was built to frighten: battered walls, fins, a broken crown
  bastion(c, x, y, w, h, Z, r, o = {}) {
    const col = rgb(Z.base), hi = rgb(Z.hi, .8), W = w / 2, top = y - h, p = [[x - W * 1.35, y + 30], [x - W * 1.08, y - h * .3], [x - W * .9, top + 20]]; const n = Math.max(3, Math.round(w / 34)); for (let i = 0; i <= n; i++) { const X = lerp(x - W, x + W, i / n), d = o.broken && r() < .4 ? r(10, h * .2) : 0; p.push([X, top + (i % 2 ? 16 : 0) + d], [X + w / n * .82, top + (i % 2 ? 16 : 0) + d + r(-3, 3)]); } p.push([x + W * .9, top + 20], [x + W * 1.08, y - h * .3], [x + W * 1.35, y + 30]);
    this.path(c, p); c.fillStyle = lg(c, x - W, 0, x + W, 0, rgb(mix(Z.base, Z.hi, .5)), col, rgb(Z.lo)); c.fill(); if (Z.d > 1) this.etch(c, rgb(Z.ink), .5, 9, 1.5, 0);
    for (let i = 0; i < Math.round(w / 60) + 1; i++) { const X = lerp(x - W * .8, x + W * .8, r()), q = r(8, 16); poly(c, [[X - q, y + 30], [X - q * .4, y - h * r(.4, .8)], [X, y - h * r(.8, .96)], [X + q * .5, y - h * .4], [X + q, y + 30]], rgb(Z.lo)); line(c, [[X - q * .4, y - h * .4], [X - q, y]], hi, 1); }
    for (let i = 0; i < w / 40; i++) { const X = r(x - W * .7, x + W * .7), Y = r(top + h * .16, y - h * .3), on = r() < (o.lit || 0); c.fillStyle = on ? 'rgba(255,86,40,.95)' : rgb(Z.ink); c.beginPath(); c.moveTo(X - 3, Y + 16); c.lineTo(X - 3, Y + 4); c.lineTo(X, Y - 3); c.lineTo(X + 3, Y + 4); c.lineTo(X + 3, Y + 16); c.fill(); if (on) glow(c, X, Y + 6, 30, [255, 80, 40], .5); }
    if (o.spike) for (let i = 0; i < o.spike; i++) { const X = r(x - W, x + W), H = r(.1, .34) * h; line(c, [[X, top + 14], [X + r(-6, 6), top - H]], col, 3); if (r() < .6) CAD.speck(c, X, top - H * .72, 1, col); }
  },
  spike(c, x, y, h, w, Z, r) { const k = r(-8, 8); poly(c, [[x - w, y + 6], [x - w * .5 + k * .4, y - h * .5], [x + k, y - h], [x + w * .5 + k * .4, y - h * .5], [x + w, y + 6]], lg(c, x - w, 0, x + w, 0, rgb(Z.hi), rgb(Z.base), rgb(Z.lo)), rgb(Z.ink), 1.6); },
  // a dead tree, all elbows
  tree(c, x, y, h, Z, r, depth = 4, noose) { const g = (x, y, a, L, w, d) => { const p = [[x, y]]; for (let i = 0; i < 4; i++) { a += r(-.42, .42); x += Math.cos(a) * L / 4; y += Math.sin(a) * L / 4; p.push([x, y]); } ribbon(c, p, t => w * (1 - t * .45), rgb(Z.base), Z.d > 1 ? rgb(Z.ink) : null, 1.2); if (Z.d > 1 && w > 3) line(c, p.map(q => [q[0] - w * .4, q[1]]), rgb(Z.hi, .7), 1); if (d > 0) for (let i = 0; i < 2 + (r() < .5 ? 1 : 0); i++) g(x, y, a + r(-1.1, 1.1), L * r(.55, .82), w * .55, d - 1); else if (noose && r() < noose) CAD.speck(c, x, y + 26, 1.2, rgb(Z.lo)); }; g(x, y + 8, -PI / 2 + r(-.15, .15), h * .36, h * .034, depth); for (const s of [-1, 1]) ribbon(c, [[x, y - 18], [x + s * h * .05, y - 4], [x + s * h * .12, y + 6]], t => h * .02 * (1 - t) + 1, rgb(Z.base)); },
  rope() { },
  plank(c, a, b, w, B, r) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2, p = [[a[0] + nx, a[1] + ny], [b[0] + nx + r(-3, 3), b[1] + ny + r(-3, 3)], [b[0] - nx + r(-4, 4), b[1] - ny + r(-4, 4)], [a[0] - nx, a[1] - ny]], base = mix(B.stone, [70, 48, 38], .6); poly(c, p, lg(c, p[0][0], p[0][1], p[3][0], p[3][1], rgb(mix(base, B.ink, .5)), rgb(base), rgb(mix(base, B.edge, .25))), rgb(B.ink), 2); for (let i = 0; i < 2; i++) { const k = r(-.6, .6); line(c, [[a[0] + nx * k, a[1] + ny * k], [b[0] + nx * k, b[1] + ny * k]], rgb(B.ink, .6), 1); } },
  pot(c, x, y, s, B, r) { blob(c, [[x - 10 * s, y], [x - 20 * s, y - 18 * s], [x - 12 * s, y - 36 * s], [x + 12 * s, y - 36 * s], [x + 20 * s, y - 18 * s], [x + 10 * s, y]], lg(c, x - 20 * s, 0, x + 20 * s, 0, rgb(mix(B.stone, B.edge, .15)), rgb(mix(B.ink, B.stone, .6)), rgb(B.ink)), rgb(B.ink), 2); ell(c, x, y - 36 * s, 12 * s, 3 * s, rgb(B.ink), rgb(mix(B.stone, B.edge, .3)), 1.4); },
  wheel(c, x, y, R, B) { ell(c, x, y, R, R, null, rgb(B.ink), 9); ell(c, x, y, R, R, null, rgb(mix(B.stone, [80, 56, 42], .5)), 5); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; line(c, [[x, y], [x + Math.cos(a) * R, y + Math.sin(a) * R]], rgb(B.ink), 6); line(c, [[x, y], [x + Math.cos(a) * R, y + Math.sin(a) * R]], rgb(mix(B.stone, [80, 56, 42], .5)), 3); } ell(c, x, y, 6, 6, rgb(B.stone), rgb(B.ink), 2); },
};

// ---------- the dead ----------
const CAD = {
  skins: [['#b9aa9c', '#7d6c66', '#33262a'], ['#9d9a8c', '#646057', '#27242a'], ['#c0a08c', '#8a5c50', '#3a1c1e'], ['#8f8c96', '#565464', '#22202e']],
  poses: {
    hang: { P: [0, 0], N: [2, -41], H: [9, -50, .9], a: [[-10, -37], [-13, -19], [-11, -1]], b: [[11, -38], [14, -20], [13, -3]], l: [[-4, 0], [-6, 22], [-5, 44]], m: [[5, 0], [6, 23], [8, 45]], toe: 1.2 },
    impale: { P: [-26, 6], N: [14, -6], H: [24, 3, 2.3], a: [[10, -4], [16, 14], [13, 32]], b: [[16, -4], [24, 16], [25, 35]], l: [[-28, 6], [-41, 20], [-45, 41]], m: [[-26, 8], [-33, 26], [-33, 48]], toe: 1.4 },
    lie: { P: [-10, -7], N: [29, -8], H: [40, -7, 1.6], a: [[26, -9], [18, -3], [34, -1]], b: [[27, -6], [42, -2], [57, -3]], l: [[-12, -8], [-29, -15], [-46, -3]], m: [[-12, -5], [-32, -5], [-52, -3]], toe: 0 },
    slump: { P: [0, -7], N: [-9, -44], H: [-3, -53, 1.2], a: [[-15, -39], [-20, -20], [-8, -4]], b: [[0, -40], [8, -22], [18, -6]], l: [[2, -8], [22, -20], [34, -2]], m: [[2, -5], [25, -6], [47, -3]], toe: 0 },
    nail: { P: [0, 0], N: [0, -42], H: [6, -50, 1], a: [[-11, -39], [-30, -47], [-48, -52]], b: [[11, -39], [30, -46], [48, -53]], l: [[-4, 0], [-3, 22], [1, 42]], m: [[4, 0], [7, 22], [3, 43]], toe: 1.3 },
    flip: { P: [0, -30], N: [2, 12], H: [5, 23, 3.1], a: [[-9, 8], [-14, 26], [-10, 44]], b: [[12, 8], [15, 27], [17, 45]], l: [[-4, -30], [-3, -54], [0, -78]], m: [[4, -30], [12, -48], [3, -62]], toe: -1.5 },
    kneel: { P: [0, -18], N: [16, -48], H: [27, -52, 1.6], a: [[13, -44], [24, -28], [31, -8]], b: [[18, -44], [32, -30], [38, -10]], l: [[0, -18], [16, -6], [-8, -3]], m: [[-3, -17], [10, -3], [-16, -2]], toe: 0 },
  },
  speck(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x + 1, y - 9 * s, 2.4 * s, 3 * s, 0, 0, TAU); c.fill(); c.fillRect(x - 2.6 * s, y - 7 * s, 5.4 * s, 10 * s); c.fillRect(x - 2.6 * s, y + 2 * s, 1.9 * s, 10 * s); c.fillRect(x + .8 * s, y + 2 * s, 1.9 * s, 11 * s); c.fillRect(x - .5, y - 26 * s, 1, 18 * s); },
  head(c, x, y, a, S, r, o = {}) {
    c.save(); c.translate(x, y); c.rotate(a - 1.57 + .5); if (o.hair !== 0) for (let i = 0; i < 7; i++) line(c, [[-6, -6 + i], [-11 - r(5), i * 2], [-9 - r(8), 9 + r(9)]], 'rgba(22,16,18,.9)', 1.4); shard(c, [[-8, -3], [-5, -9], [2, -10], [7.4, -5], [6.4, 0], [6, 6], [2, 11], [-2, 8.6], [-6, 4]], lg(c, 6, -9, -7, 9, ...S), FK, 1); ell(c, 3.6, -2, 2.3, 2, '#120608'); if (o.eye) { ell(c, 4, -2, 1.1, 1.1, '#e8e0d0'); ell(c, 4.4, -2, .5, .5, '#200'); }
    ell(c, 3.4, 5, 1.7, 3, '#160506'); line(c, [[-2, 3], [0, 6]], 'rgba(30,14,18,.7)', 1); if (r() < .6) line(c, [[3.6, -1], [3, 4], [2, 9]], 'rgba(110,6,14,.8)', 1.6); c.restore();
  },
  // a body. pose = name above, or 'half' (torn away below the ribs). o: {s, f, k skin, cloth, gut, head:0, eye, stump}
  draw() { },
  drip(c, x, y, L, r) { ribbon(c, [[x, y], [x + r(-2, 2), y + L]], t => 1.6 * (1 - t) + .4, 'rgba(110,6,16,.85)'); },
  bone(c, x, y, a, L, col = '#a89a8c') { c.save(); c.translate(x, y); c.rotate(a); line(c, [[-L / 2, 0], [L / 2, 0]], FK, 5.6); line(c, [[-L / 2, 0], [L / 2, 0]], col, 3.2); for (const s of [-1, 1]) for (const q of [-1, 1]) ell(c, s * L / 2, q * 1.9, 2.5, 2.2, col, FK, .9); c.restore(); },
};

// ---------- set pieces ----------
const L3 = (B, k = .62) => { const base = mix(B.ink, B.stone, k); return { base, hi: mix(base, B.edge, .26), lo: mix(base, B.ink, .6), ink: B.ink, d: 3 }; };
Object.assign(DRESS, {
  body() { },
  half() { },
  blood(c, x, y, r, e, w = 60) { GV.pool(c, x, y + 1, w, r); },
  drag(c, x, y, r, e, w = 6) { GV.drag(c, x, x + w * T, y, r); },
  // a person set on a post, out where the road can see
  stake() { },
  // hanged from a beam or a ceiling. L = rope length in px
  hang() { },
  // iron cage
  gibbet() { },
  // a heap of people. w,h in px
  pile() { },
  sack() { },
  cart() { },
  // plague-crossed coffins stacked and split
  coffins() { },
  // a black house with its door open. w,h px; o.roof 0 none
  house() { },
  gallows() { },
  crows() { },
  table() { },
  // the court that was eaten where it sat
  chair() { },
  // meat hooks and what is on them. Some of it is looking at you
  hooks() { },
  cauldron() { },
  well() { },
  bell() { },
  banner() { },
  // the first kings, all with their faces struck off
  king() { },
  rubble() { },
  // what is left when someone runs: small things, dropped
  left() { },
  sign() { },
  brazier() { },
  candles() { },
  throne() { },
});

// ---------- how a room is assembled ----------
(() => {
  const L0 = Paint.layer, R0 = Paint.room, F0 = Paint.fore;
  Paint.layer = function (b, d, c, w, h, r) { const R = RB[b]; if (!R) return L0.call(this, b, d, c, w, h, r); const B = BIOME[b]; if (!d) { c.fillStyle = lg(c, 0, 0, 0, h, [0, B.sky[0]], [.5, B.sky[1]], [1, B.sky[2]]); c.fillRect(0, 0, w, h); R.sky(c, w, h, r, B); grain(c, w, h, 1, 'source-over'); return; } const Z = this.tone(B, d); R[['', 'far', 'mid', 'near'][d]](c, w, h, r, Z, B); if (d < 3) this.haze(c, w, h, h * .45, h, B.fog, 0, [0, .5, .26][d]); };
  Paint.fore = function (b, c, w, h, r) { const R = RB[b]; return R ? R.fore(c, w, h, r, BIOME[b]) : F0.call(this, b, c, w, h, r); };
  Paint.room = function (room, c, r) {
    const R = RB[room.b]; if (!R) { R0.call(this, room, c, r); return; } const b = room.b, B = BIOME[b], { w, h, at } = room, H = h * T, D = room.def.D || []; room.lights = []; const solid = (x, y) => at(x, y) === 1, SO = (x, y) => x < 0 || y < 0 || x >= w || y >= h || solid(x, y);
    const lamp = (x, y, R2 = 190, col = B.light, f = 1) => room.lights.push({ x, y, r: R2, col, f }), e = { B, lamp, room, Z: L3(B), b };
    const busy = (x, y, q) => Object.values(room.exits).some(v => v.side === 'B' && Math.abs(x - (v.p + 2) * T) < 130 && y > H - 200) || (room.def.O || []).some(o => Math.abs(o[1] * T + 20 - x) < (o[0] === 'station' ? q + 190 : q) && Math.abs(o[2] * T - y) < 10) || D.some(o => !DRESS[o[0]].thin && Math.abs(o[1] * T - x) < q + 90 && Math.abs(o[2] * T - y) < 10);
    const ceilY = (x, y) => { let k = y - 1; while (k > 0 && !SO(x, k)) k--; return k + 1; }; const dens = room.def.bare ? .35 : 1; const put = (n, f, self, x, y, ...o) => typeof Stand === 'undefined' ? f.call(self, c, x, y, o[0], o[1], ...o[2]) : Stand.place(n, f, self, c, x, y, o[0], o[1], o[2]);
    if (R.back) R.back(c, room, r, e, ceilY); const floors = []; for (let y = 1; y < h; y++) for (let x = 0, s = -1; x <= w; x++) { const ok = x < w && solid(x, y) && at(x, y - 1) === 0 && (y < 2 || at(x, y - 2) === 0); if (ok && s < 0) s = x; if (!ok && s >= 0) { floors.push([s, y, x - s]); s = -1; } }
    for (const [fx, fy, fw] of floors) { const y = fy * T, X0 = fx * T, X1 = (fx + fw) * T; if (fw > 7) for (let x = X0 + r(80, 300); x < X1 - 90; x += r(380, 700) / dens) { const tall = y - ceilY(x / T | 0, fy) * T; if (tall > 280 && !busy(x, y, 40)) put('big', (c, x, y, r, e) => R.big(c, x, y, tall, r, e), R, x, y, r, e, []); } }
    for (const o of D) if (DRESS[o[0]].back) put(o[0], DRESS[o[0]], DRESS, o[1] * T, o[2] * T, r, e, o.slice(3));
    for (const [fx, fy, fw] of floors) for (let x = fx * T + r(34, 130); x < (fx + fw) * T - 40; x += r(230, 480) / dens) if (!busy(x, fy * T, 100)) put('prop', R.prop, R, x, fy * T, r, e, []);
    for (let x = 4; x < w - 4; x += (4 + r(8)) / dens | 0) { const k = ceilY(x, 3 + r(h - 6) | 0); if (k < 2 || k > h - 8 || !solid(x, k - 1) || SO(x, k + 5) || SO(x, k + 2) || D.some(o => Math.abs(o[1] - x) < 4 && Math.abs(o[2] - k) < 2)) continue; put('ceil', R.ceil, R, x * T + 20, k * T, r, e, []); }
    this.mass(c, room, solid, r, R, B, e); for (const [x, y, ww] of room.def.P || []) R.ledge(c, x * T, y * T, ww * T, r, B, e); for (const [x, y, ww] of room.def.K || []) for (let i = 0; i < ww * 2.2; i++) R.spikes(c, x * T + (i + r()) * T / 2.2, y * T + T, r, B, e);
    for (const o of D) if (!DRESS[o[0]].back) put(o[0], DRESS[o[0]], DRESS, o[1] * T, o[2] * T, r, e, o.slice(3));
  };
  // deep inside the mass: huge dim blocks, so stone never reads as an open hole
  Paint.deep = function (c, room, r, B) { const W = room.w * T, H = room.h * T; for (let y = -8, i = 0; y < H; y += 58, i++) { c.fillStyle = rgb(mix(B.ink, B.stone, .3), .55); c.fillRect(0, y, W, 2.4); for (let x = (i % 2) * 46 + r(20); x < W; x += r(76, 128)) { c.fillRect(x, y, 2.4, 58); if (r() < .3) { c.fillStyle = rgb(mix(B.ink, B.stone, .22), .5); c.fillRect(x + 4, y + 4, r(40, 78), 52); c.fillStyle = rgb(mix(B.ink, B.stone, .3), .55); } } } };
  // everything solid: one black mass with its skin cut into courses
  Paint.mass = function (c, room, solid, r, R, B, e, extra = true) {
    const G2 = Terrain.build(room.w, room.h, solid, r), S = Terrain; c.save(); S.path(c, G2); for (const [w, a] of [[70, .1], [40, .16], [20, .24], [8, .4]]) { c.strokeStyle = rgb(B.ink, a); c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } c.restore();
    c.save(); S.path(c, G2, true); c.fillStyle = rgb(mix(B.ink, B.body, .2)); c.fill('evenodd'); S.path(c, G2, true); c.clip('evenodd'); Paint.deep(c, room, r, B); for (const k of ['under', 'left', 'right', 'top']) for (const q of G2.runs) if (q.kind === k) R.face(c, q, r, B, e);
    c.restore(); c.save(); S.path(c, G2); c.strokeStyle = rgb(B.ink); c.lineWidth = 4; c.stroke(); c.restore();
    for (const q of G2.runs) if (q.kind === 'left' || q.kind === 'right') for (let a = r(10, 40); a < q.len - 14; a += r(30, 90)) { const l = Math.min(r(12, 40), q.len - a - 6); line(c, [S.at(q, a, 3), S.at(q, a + l, 3)], rgb(mix(B.stone, B.edge, .7), q.kind === 'left' ? .5 : .28), 1.5); }
    if (extra) for (const q of G2.runs) if (q.kind === 'under') R.under(c, q, r, B, e); for (const q of G2.runs) if (q.kind === 'top') R.cap(c, q, r, B, e);
  };
  const TP = Terrain.paint; Terrain.paint = function (c, room, solid, r, extra) { const R = RB[room.b]; if (!R) return TP.call(this, c, room, solid, r, extra); Paint.mass(c, room, solid, r, R, BIOME[room.b], { B: BIOME[room.b], lamp() { }, room, b: room.b }, false); };
  // falling ash, and flies
  const A0 = FX.ambient; FX.ambient = function (c, dt) {
    const k = BIOME[G.room.b].mote; if (k !== 'ash' && k !== 'fly') return A0.call(this, c, dt); while (this.amb.length < 70) this.amb.push({ x: rnd(VW), y: rnd(VH), z: rnd(.4, 1.5), p: rnd(TAU), s: rnd(.7, 1.6) });
    for (const m of this.amb) { m.p += dt; if (k === 'ash') { m.y += 26 * dt * m.z; m.x -= (30 + Math.sin(m.p) * 16) * dt * m.z; } else { m.x += Math.sin(m.p * 7 + m.s * 9) * 130 * dt; m.y += Math.cos(m.p * 9 + m.s * 5) * 110 * dt; } let x = (m.x - G.cam.x * m.z * .8) % (VW + 60), y = (m.y - G.cam.y * m.z * .8) % (VH + 60); if (x < 0) x += VW + 60; if (y < 0) y += VH + 60; x -= 30; y -= 30; const s = m.s * m.z; if (k === 'ash') { c.fillStyle = m.s > 1.45 ? 'rgba(255,110,50,.8)' : m.s > 1.1 ? 'rgba(20,14,16,.8)' : 'rgba(180,168,164,.5)'; c.beginPath(); c.ellipse(x, y, s * 2.1, s * 1.1, m.p, 0, TAU); c.fill(); } else if (m.s < 1.15) { c.fillStyle = 'rgba(8,4,4,.9)'; c.fillRect(x, y, 2.2, 1.8); } }
  };
})();
for (const k of ['house', 'gallows', 'king', 'throne', 'hang', 'hooks', 'gibbet', 'banner', 'bell', 'well', 'coffins', 'table']) DRESS[k].back = 1;
for (const k of ['blood', 'drag', 'crows', 'hang', 'hooks', 'gibbet', 'banner']) DRESS[k].thin = 1;

// ---------- shared pieces of terrain ----------
const RT = {
  // courses of black stone. bw, bh = block size
  courses(c, q, r, B, bw, bh, rows = 3, lum = .9) { const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .5 : .8; for (let row = rows - 1; row >= 0; row--) for (let s = -r(bw[0]); s < q.len + 6;) { const l = r(bw[0], bw[1]), k = lum * K * [1, .5, .24, .1][row]; if (row < 2 || r() < .75) { const [x, y] = Terrain.at(q, s, 2 + row * bh), v = q.uy === 0; const X = v ? (q.ux > 0 ? x : x - l) : (q.nx > 0 ? x : x - bh), Y = v ? (q.ny > 0 ? y : y - bh) : (q.uy > 0 ? y : y - l); GV.block(c, X, Y, v ? l : bh, v ? bh : l, B, k, r); } s += l; } },
  lip(c, q, r, B, lo, hi, H = 11) { const L0 = q.a ? -5 : -2, L1 = q.len + (q.b ? 5 : 2), I = rgb(B.ink); for (let s = L0; s < L1 - 3;) { let l = r(lo, hi); if (L1 - s - l < 20) l = L1 - s; const x0 = q.x + s + .8, x1 = q.x + s + l - .8, t = r(-1, 1.4), p = [[x0, q.y - 3 + t], [lerp(x0, x1, r(.3, .7)), q.y - 4 + r(1.6)], [x1, q.y - 3 + r(1.6)], [x1 - r(3), q.y + H - r(3)], [x0 + r(3), q.y + H - r(3)]]; GV.path(c, p); c.fillStyle = lg(c, 0, q.y - 4, 0, q.y + H, rgb(mix(B.stone, B.edge, .4)), rgb(B.stone), rgb(mix(B.ink, B.stone, .3))); c.fill(); GV.etch(c, I, .5, 5, 1, 1); c.strokeStyle = I; c.lineWidth = 1.8; c.stroke(); line(c, [[x0 + 3, q.y - 1.8 + t], [x1 - r(5, l * .4), q.y - 1.8]], rgb(B.edge, .85), 1.4); s += l; } },
  slab(c, x, y, w, r, B, H = 12) { RT.lip(c, { x, y, len: w, a: 1, b: 1 }, r, B, 34, 70, H); },
};

// ---------- 1. the plague vaults: walls made of the people who were brought here ----------
RB.crypt = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  back(c, room, r, e, ceilY) { for (let i = 0; i < room.w / 9; i++) { const x = r(3, room.w - 3) | 0, y0 = ceilY(x, 4 + r(room.h - 8) | 0); GV.run(c, x * T, y0 * T + 20, r(60, 200), r, .28, 5, 26); } },
  face(c, q, r, B) { // a lintel, then femurs and skulls to the depth of a cart
    const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .45 : .75, bone = k => mix(B.ink, [178, 164, 150], k * K); for (let row = 3; row >= 0; row--) for (let s = r(8); s < q.len; s += 13) { const [x, y] = Terrain.at(q, s + r(-2, 2), 26 + row * 14 + r(-2, 2)), k = [.62, .4, .22, .1][row] * r(.7, 1.1); if (r() < .16) skull(c, x, y, 8.5, rgb(bone(k * 1.2)), rgb(B.ink), r); else { ell(c, x, y, 6.4, 6, rgb(bone(k)), rgb(B.ink), 1.6); ell(c, x - 1, y - 1.6, 2.4, 2, rgb(bone(k * 1.5))); ell(c, x + .8, y + .8, 1.5, 1.4, rgb(B.ink, .8)); } } RT.courses(c, q, r, B, [46, 96], 19, 1);
  },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};

// ---------- 2. Harrow's End: the villages under the black castle ----------
RB.black = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  face(c, q, r, B) { // trodden earth over older houses, with things in it
    const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .5 : .8; for (let row = 3; row >= 0; row--) for (let s = r(20); s < q.len; s += r(16, 44)) { const [x, y] = Terrain.at(q, s, 18 + row * 21 + r(-6, 6)), k = [.62, .36, .18, .08][row] * K, w = r(9, 22); blob(c, [[x - w, y + 2], [x - w * .5, y - w * .5], [x + w * .6, y - w * .46], [x + w, y + 3], [x + w * .3, y + w * .5], [x - w * .6, y + w * .46]], lg(c, x - w, y - w, x + w, y + w, rgb(mix(B.ink, B.stone, k * 1.3)), rgb(mix(B.ink, B.stone, k * .5))), rgb(B.ink), 1.6); }
    if (q.kind !== 'under') for (let s = r(60, 200); s < q.len; s += r(140, 420)) { const [x, y] = Terrain.at(q, s, r(30, 50)); if (r() < .5) skull(c, x, y, 9, rgb(mix(B.ink, [178, 160, 144], .6 * K)), rgb(B.ink), r); else CAD.bone(c, x, y, r(-1, 1), 26, rgb(mix(B.ink, [178, 160, 144], .5 * K))); } for (let s = r(40); s < q.len; s += r(60, 170)) { const p = []; for (let i = 0; i < 5; i++) p.push(Terrain.at(q, s + i * r(-6, 9), 6 + i * 14)); ribbon(c, p, t => 3.4 * (1 - t) + .4, rgb(mix(B.ink, [82, 58, 46], .6 * K))); }
  },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil(c, x, y, r, e) { GV.rope(c, x, y - 4, y + r(40, 130)); },
  fore() { },
};

// ---------- 3. the Black Castle of Gorrow ----------
RB.keep = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  face(c, q, r, B) { RT.courses(c, q, r, B, [74, 150], 33, 3); const K = q.kind === 'top' ? 1 : .7; for (let s = r(60, 160); s < q.len - 30; s += r(170, 420)) { const [x, y] = Terrain.at(q, s, 34); c.fillStyle = rgb(B.ink); c.fillRect(x - 15, y - 4, 30, 8); c.fillStyle = rgb(mix(B.stone, B.edge, .2), .7 * K); c.fillRect(x - 13, y - 3, 26, 3); for (const d of [-11, 11]) ell(c, x + d, y, 3, 3, rgb(B.stone), rgb(B.ink), 1.2); } if (q.kind === 'left' || q.kind === 'right') for (let s = r(90, 260); s < q.len; s += r(240, 560)) { const [x, y] = Terrain.at(q, s, 14); GV.run(c, x, y, 110, r, .6, 4, 9); } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};

// ---------- 4. the Larder: what the Brood dug under the village ----------
RB.larder = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  back(c, room, r, e, ceilY) { for (let i = 0; i < room.w / 7; i++) { const x = r(3, room.w - 3) | 0, y0 = ceilY(x, 4 + r(room.h - 8) | 0); GV.run(c, x * T, y0 * T + 10, r(80, 260), r, .5, 6, 30); } },
  face(c, q, r, B) { const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .6 : .85; for (let row = 2; row >= 0; row--) for (let s = -10; s < q.len + 10;) { const l = r(40, 100), k = [.75, .4, .16][row] * K, p = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; p.push(Terrain.at(q, s + l / 2 + Math.cos(a) * l * .56, 17 + row * 28 + Math.sin(a) * 18 * r(.8, 1.1))); } const X = p.map(v => v[0]), Y = p.map(v => v[1]); blob(c, p, lg(c, Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), rgb(mix(B.ink, mix(B.stone, B.edge, .25), k)), rgb(mix(B.ink, B.stone, k * .8)), rgb(mix(B.ink, B.stone, k * .2))), rgb(B.ink), 2); if (row === 0 && r() < .5) line(c, p.slice(4, 7), rgb(B.edge, .4 * K), 1.3); s += l * r(.7, .95); }
    for (let s = r(40, 120); s < q.len - 40; s += r(150, 380)) if (r() < .6) for (let i = 0; i < 5; i++) { const p = []; for (let k = 0; k < 4; k++) p.push(Terrain.at(q, s + i * 13 + Math.sin(k) * 9, 8 + k * 17)); ribbon(c, p, t => 3.6 * (1 - t * .6), rgb(mix(B.ink, [206, 180, 154], .62 * K)), rgb(B.ink), 1.4); } else { const [x, y] = Terrain.at(q, s, 26); ell(c, x, y, 13, 10, '#120406', rgb(B.ink), 2); CAD.head(c, x, y + 2, 1.4, CAD.skins[2], r, { hair: 0, eye: r() < .5 }); } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};
