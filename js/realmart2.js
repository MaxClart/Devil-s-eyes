'use strict';
// ---------- the further regions, painted. Same tools as realmart.js, seven different worlds ----------
Object.assign(BIOME, {
  town: { sky: ['#07090a', '#1b2322', '#6f704c'], fog: [92, 100, 84], body: [14, 17, 17], stone: [82, 84, 74], edge: [226, 220, 178], ink: [4, 6, 6], amb: [168, 168, 150], light: [255, 182, 84], rim: [240, 224, 176], mote: 'ash', style: 'block' },
  weald: { sky: ['#1c1d21', '#5a5a5c', '#a7a39a'], fog: [146, 143, 138], body: [20, 19, 22], stone: [62, 58, 60], edge: [214, 206, 200], ink: [7, 6, 8], amb: [178, 172, 174], light: [255, 116, 104], rim: [232, 226, 222], mote: 'dust', style: 'block' },
  cathedral: { sky: ['#010608', '#062029', '#2a6a66'], fog: [42, 92, 96], body: [6, 17, 22], stone: [54, 84, 88], edge: [176, 232, 220], ink: [1, 5, 8], amb: [138, 170, 172], light: [150, 240, 214], rim: [170, 236, 226], mote: 'dust', style: 'block' },
  foundry: { sky: ['#080302', '#3a1206', '#d0521a'], fog: [150, 66, 26], body: [19, 10, 8], stone: [86, 62, 52], edge: [255, 186, 112], ink: [6, 2, 1], amb: [176, 146, 130], light: [255, 138, 46], rim: [255, 190, 122], mote: 'ash', style: 'block' },
  depths: { sky: ['#3a1a20', '#7c4a4a', '#c99f8e'], fog: [186, 134, 124], body: [44, 18, 24], stone: [160, 106, 100], edge: [255, 232, 212], ink: [22, 6, 12], amb: [182, 158, 156], light: [255, 190, 150], rim: [255, 226, 206], mote: 'dust', style: 'flesh' },
  castle: { sky: ['#181821', '#54536a', '#b9b3c0'], fog: [158, 152, 170], body: [32, 31, 42], stone: [140, 135, 150], edge: [252, 246, 250], ink: [12, 11, 18], amb: [168, 164, 182], light: [255, 214, 160], rim: [255, 248, 250], mote: 'dust', style: 'block' },
  lycoris: { sky: ['#010002', '#07030d', '#2c0f3a'], fog: [52, 26, 66], body: [6, 3, 10], stone: [44, 34, 56], edge: [222, 180, 246], ink: [1, 0, 3], amb: [156, 142, 172], light: [206, 116, 255], rim: [222, 176, 255], mote: 'dust', style: 'block' },
});
// ---------- set pieces of the further regions ----------
const LILY = (c, x, y, h, r, col = '#b3122a', hi = '#ff5a68') => { const k = r(-14, 14), X = x + k, Y = y - h; ink(c, [[x, y + 2], [x + k * .3, y - h * .5], [X, Y]], 2.2, '#20131c'); for (let i = 0; i < 9; i++) { const a = -PI + (i + .5) / 9 * PI + r(-.1, .1), L = r(14, 20); ribbon(c, [[X, Y], [X + Math.cos(a) * L * .7, Y + Math.sin(a) * L * .8], [X + Math.cos(a) * L * 1.15, Y + Math.sin(a) * L * .4 + 3]], t => 1.7 * (1 - t) + .4, i % 2 ? col : hi); ink(c, [[X, Y], [X + Math.cos(a) * L, Y + Math.sin(a) * L * 1.1 - 5], [X + Math.cos(a) * L * 1.4, Y + Math.sin(a) * L * 1.2 - 3]], .8, hi); } };
const SEWN = (c, x, y, w, Z, r, a = 0, open = 0) => { // an eye that was closed with thread
  c.save(); c.translate(x, y); c.rotate(a); const h = w * .42; blob(c, [[-w * .62, 0], [-w * .3, -h], [w * .3, -h], [w * .62, 0], [w * .3, h], [-w * .3, h]], lg(c, 0, -h, 0, h, rgb(Z.hi), rgb(Z.base), rgb(Z.lo)), rgb(Z.ink), 2); if (open) { blob(c, [[-w * .46, 0], [0, -h * .55], [w * .46, 0], [0, h * .55]], '#f0e6da', rgb(Z.ink), 1.6); ell(c, 0, 0, h * .46, h * .5, '#8a1420', rgb(Z.ink), 1.2); ell(c, 0, 0, h * .18, h * .3, '#080306'); } else { ink(c, [[-w * .52, -2], [0, h * .32], [w * .52, -2]], 2.4, rgb(Z.ink)); for (let i = 0; i < 7; i++) { const k = (i / 6 - .5) * w * .84, q = h * .3 * (1 - Math.abs(i / 6 - .5) * 2) - 1; line(c, [[k - 2, q - h * .3], [k + 3, q + h * .34]], '#5a1018', 1.8); } } for (let i = 0; i < 3; i++) if (r() < .6) { const X = r(-w * .3, w * .3); ribbon(c, [[X, h * .3], [X + r(-3, 3), h + r(10, w * .7)]], t => 1.8 * (1 - t) + .4, 'rgba(110,8,20,.8)'); } c.restore(); };
const TOOTH = (c, x, y, w, h, r, Z, up = 1) => { const p = [[x - w * .5, y + up * 6], [x - w * .56, y - up * h * .55], [x - w * .34, y - up * h * .96], [x - w * .06, y - up * h * .86], [x + w * .22, y - up * h], [x + w * .54, y - up * h * .6], [x + w * .5, y + up * 6]]; blob(c, p, lg(c, x - w * .5, y - up * h, x + w * .5, y, rgb(mix(Z.edge, [255, 250, 236], .4)), rgb(mix(Z.stone, Z.edge, .66)), rgb(mix(Z.ink, Z.stone, .8))), rgb(Z.ink), 2.2); line(c, [[x - w * .2, y - up * h * .8], [x - w * .24, y - up * h * .2]], 'rgba(255,255,246,.5)', 2); if (r() < .5) line(c, [[x + w * .1, y - up * h * .9], [x + w * .16, y - up * h * .5], [x + w * .04, y - up * h * .2]], rgb(Z.ink, .7), 1.4); };
Object.assign(DRESS, {
  // the last street: narrow houses leaning on each other so as not to fall
  tenement() { },
  barricade() { },
  lanterns() { },
  notices() { },
  // the forest that grew out of the wedding: every tree has a guest
  bough() { },
  bloom() { },
  briar() { },
  // the wedding that never ended
  feast(c, x, y, r, e, w = 9) { DRESS.table(c, x, y - 90, r, e, w); for (let X = x + 30; X < x + w * T; X += r(70, 110)) DRESS.bloom(c, X, y - 96, r, e, 4); },
  bride() { },
  // organ made of windpipes
  organ() { },
  cantor() { },
  // men poured into men
  mould() { },
  crucible() { },
  gear() { },
  tooth() { },
  sphincter() { },
  sleepless() { },
  courtier() { },
  mirror() { },
  lilies() { },
  marker() { },
});
for (const k of ['tenement', 'lanterns', 'bough', 'organ', 'cantor', 'mould', 'crucible', 'gear', 'sphincter', 'sleepless', 'mirror', 'bride', 'feast', 'barricade', 'notices']) DRESS[k].back = 1;
for (const k of ['lanterns', 'crucible', 'gear', 'sphincter', 'sleepless', 'bloom']) DRESS[k].thin = 1;
// soft masses: roots, meat, wax. lobes laid along a wall
const MEATWALL = (c, q, r, B, len, dep, rows, lum, vein) => { const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .6 : .85; for (let row = rows - 1; row >= 0; row--) for (let s = -10; s < q.len + 10;) { const l = r(len[0], len[1]), k = lum * K * [1, .5, .22][row], p = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; p.push(Terrain.at(q, s + l / 2 + Math.cos(a) * l * .56, dep * .6 + row * dep + Math.sin(a) * dep * .66 * r(.8, 1.1))); } const X = p.map(v => v[0]), Y = p.map(v => v[1]); blob(c, p, lg(c, Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), rgb(mix(B.ink, mix(B.stone, B.edge, .3), k)), rgb(mix(B.ink, B.stone, k * .8)), rgb(mix(B.ink, B.stone, k * .25))), rgb(B.ink), 2); if (vein && row === 0 && r() < .6) line(c, p.slice(2, 6), `rgba(150,20,40,${.5 * K})`, 1.6); s += l * r(.7, .95); } };

// ---------- 5. Vesperholt, the last street with lamps in it ----------
RB.town = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  face(c, q, r, B) { const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .5 : .8; for (let row = 3; row >= 0; row--) for (let s = r(8); s < q.len; s += 25) { const [x, y] = Terrain.at(q, s + (row % 2) * 12, 22 + row * 19), k = [.8, .46, .24, .1][row] * K * r(.7, 1.1); GV.path(c, [[x - 11, y - 8], [x + 11, y - 8 + r(-1, 1)], [x + 12, y + 8], [x - 12, y + 8]]); c.fillStyle = lg(c, 0, y - 8, 0, y + 8, rgb(mix(B.ink, mix(B.stone, [92, 70, 54], r(.6)), k * 1.2)), rgb(mix(B.ink, B.stone, k * .6))); c.fill(); c.strokeStyle = rgb(B.ink); c.lineWidth = 1.8; c.stroke(); } if (q.kind === 'left' || q.kind === 'right') for (let s = r(60, 140); s < q.len; s += r(120, 260)) { const [x, y] = Terrain.at(q, s, 10); for (let i = 0; i < 5; i++) line(c, [[x - 6 + i * 3, y], [x - 6 + i * 3, y + 12]], rgb(B.edge, .5), 1.2); line(c, [[x - 9, y + 8], [x + 9, y + 3]], rgb(B.edge, .5), 1.2); } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};

// ---------- 6. the Thornweald: white fog, black trees, one colour ----------
RB.weald = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  back() { },
  face(c, q, r, B) { const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .6 : .85; for (let row = 2; row >= 0; row--) for (let i = 0; i < q.len / 34 + 1; i++) { const p = []; let s = r(-20, q.len), d = 8 + row * 24 + r(-6, 8); for (let k = 0; k < 6; k++) { p.push(Terrain.at(q, clamp(s, -6, q.len + 6), d)); s += r(14, 40); d += r(-10, 10); } const k = [.95, .55, .26][row] * K; ribbon(c, p, t => r(6, 11) * (1 - t * .6), rgb(mix(B.ink, mix(B.stone, [84, 62, 58], .4), k)), rgb(B.ink), 1.8); line(c, p.map(v => [v[0], v[1] - 3]), rgb(B.edge, .3 * k), 1.2); } for (let s = r(80, 200); s < q.len; s += r(180, 460)) { const [x, y] = Terrain.at(q, s, 24); talons(c, x, y, r(TAU), 12, 4, rgb(mix(B.ink, [190, 174, 164], .55 * K)), .3); } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};

// ---------- 7. the Drowned Cathedral: a church built like the inside of a throat ----------
RB.cathedral = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  back() { },
  face(c, q, r, B) { const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .55 : .8; if (q.kind === 'left' || q.kind === 'right') { for (let s = 0; s < q.len; s += 17) { const [x, y] = Terrain.at(q, s, 19); ell(c, x, y, 21, 10, lg(c, x - 20, 0, x + 20, 0, rgb(mix(B.ink, mix(B.stone, B.edge, .2), K * (q.kind === 'left' ? .9 : .4))), rgb(mix(B.ink, B.stone, K * .5)), rgb(mix(B.ink, B.stone, K * (q.kind === 'left' ? .3 : .8)))), rgb(B.ink), 2); } } else { RT.courses(c, q, r, B, [50, 110], 26, 3); for (let s = r(40, 120); s < q.len - 30; s += r(140, 330)) { const [x, y] = Terrain.at(q, s, 34); blob(c, [[x - 14, y - 6], [x, y - 13], [x + 14, y - 6], [x + 9, y + 12], [x - 9, y + 12]], '#02090c', rgb(mix(B.stone, B.edge, .3), K), 2.4); teeth(c, x - 11, y - 5, x + 11, y - 5, 5, 6, '#9ab4a8'); } } for (let s = r(20); s < q.len; s += r(30, 90)) { const [x, y] = Terrain.at(q, s, 6); ell(c, x, y, r(3, 10), r(2, 4), 'rgba(70,130,110,.6)'); } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};

// ---------- 8. the Ember Foundry: where they tried to melt the undying down ----------
RB.foundry = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  face(c, q, r, B) { const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .6 : .85; for (let row = 2; row >= 0; row--) for (let s = -r(40); s < q.len;) { const l = r(70, 130), k = [.95, .5, .2][row] * K, [x, y] = Terrain.at(q, s, 12 + row * 34), v = q.uy === 0, X = v ? (q.ux > 0 ? x : x - l) : (q.nx > 0 ? x : x - 34), Y = v ? (q.ny > 0 ? y : y - 34) : (q.uy > 0 ? y : y - l), W = v ? l : 34, H = v ? 34 : l; c.fillStyle = lg(c, X, Y, X + W * .4, Y + H, rgb(mix(B.ink, mix(B.stone, B.edge, .16), k)), rgb(mix(B.ink, B.stone, k * .6))); c.fillRect(X, Y, W, H); c.strokeStyle = rgb(B.ink); c.lineWidth = 2.4; c.strokeRect(X, Y, W, H); for (const [a, b] of [[6, 6], [W - 6, 6], [6, H - 6], [W - 6, H - 6]]) { ell(c, X + a, Y + b, 2.6, 2.6, rgb(mix(B.ink, B.edge, .5 * k)), rgb(B.ink), 1); } if (r() < .3) { const X2 = X + r(8, W - 8); line(c, [[X2, Y + 4], [X2 + r(-5, 5), Y + H - 4]], 'rgba(150,60,20,.5)', 3); } s += l; } for (let s = r(90, 260); s < q.len; s += r(260, 600)) { const [x, y] = Terrain.at(q, s, 30); line(c, [[x - 16, y], [x - 4, y + 4], [x + 6, y - 5], [x + 18, y + 2]], '#ff7a22', 3.4); line(c, [[x - 14, y], [x - 4, y + 4], [x + 6, y - 5], [x + 16, y + 2]], '#ffe39a', 1.2); } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};

// ---------- 9. the Sanguine Depths: you are in the mouth now ----------
RB.depths = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  back() { },
  face(c, q, r, B) { MEATWALL(c, q, r, B, [50, 120], 32, 3, .95, 1); for (let s = r(60, 160); s < q.len; s += r(150, 380)) { const [x, y] = Terrain.at(q, s, 30); if (r() < .5) for (let i = 0; i < 4; i++) TOOTH(c, x + i * 13 - 20, y + 6, 13, r(12, 20), r, B); else { ell(c, x, y, 10, 8, rgb(mix(B.stone, [255, 250, 220], .6)), rgb(B.ink), 1.8); ell(c, x, y, 3, 3, '#7a1420'); } } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};

// ---------- 10. the Sleepless Throne: a white palace with its eyelids sewn ----------
RB.castle = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  face(c, q, r, B) { RT.courses(c, q, r, B, [90, 170], 38, 3, 1); const K = q.kind === 'top' ? 1 : .8, Z = { hi: mix(B.stone, B.edge, .5), base: mix(B.ink, B.stone, .8 * K), lo: mix(B.ink, B.stone, .4 * K), ink: B.ink }; for (let s = r(70, 160); s < q.len - 40; s += r(200, 420)) { const [x, y] = Terrain.at(q, s, 32); SEWN(c, x, y, 40, Z, r, q.uy ? 1.57 : 0); } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};

// ---------- 11. the Lycoris: nothing at all, and flowers standing in it ----------
RB.lycoris = {
  sky() { },
  far() { },
  mid() { },
  near() { },
  face(c, q, r, B) { const K = q.kind === 'top' ? 1 : q.kind === 'under' ? .5 : .7; for (let s = 0; s < q.len; s += r(26, 60)) { const p = [Terrain.at(q, s, 6), Terrain.at(q, s + r(10, 40), r(24, 50)), Terrain.at(q, s + r(-20, 20), r(60, 120))]; line(c, p, `rgba(190,130,230,${.4 * K})`, 1.3); const [x, y] = p[1]; if (r() < .5) shard(c, [[x - r(8, 18), y], [x, y - r(8, 16)], [x + r(8, 20), y + 4], [x, y + r(8, 18)]], lg(c, x - 10, y - 10, x + 12, y + 12, `rgba(120,86,150,${.5 * K})`, 'rgba(14,6,22,.6)'), rgb(B.ink), 1.4); } },
  cap() { },
  under() { },
  ledge() { },
  spikes() { },
  prop() { },
  big() { },
  ceil() { },
  fore() { },
};
