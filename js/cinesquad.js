'use strict';
// ---------- the prince's royal guard, seen only in the opening: silver and white harness, long capes, war horses ----------
// GUARD holds one entry per man: helm, plume, cape, weapon and his own way of walking. Mount is a horse on four planted hooves with its rider.
const GOLD = '#c9ab6a', NAVY = '#3a3450', SK = '#2b2440';
const silver = (c, a, b) => celBand(c, a[0], a[1], b[0], b[1], '#8a84a6', [.34, '#c9c5de'], [.7, '#ffffff'], '#ffffff');
const CAPES = { ivory: ['#ffffff', '#fbfaff', '#cfcbe2'], frost: ['#e6e3f2', '#c3bedb', '#9d98ba'], navy: ['#5a5276', '#3a3450', '#241c2e'] };
const GUARD = {
  scout: { helm: 'sallet', cape: 'frost', n: 2, bow: 1, st: 43, bob: .5, swing: .5, lean: .05 },
  vet: { helm: 'crown', cape: 'navy', n: 3, great: 1, sword: 0, st: 40, bob: .7, swing: .2, lean: 0 },
  heavy: { helm: 'armet', cape: 'ivory', n: 3, plume: '#3a3450', shield: 1, sword: 1, st: 37, bob: 1.5, swing: .3, lean: .06 },
  halb: { helm: 'wing', cape: 'ivory', n: 2, pole: 'banner', st: 39, bob: .6, swing: .4, lean: -.02 },
  lan1: { helm: 'wing', cape: 'frost', n: 3, pole: 'lance', sword: 1, st: 42, bob: .5, swing: .45, lean: .01 },
  lan2: { helm: 'armet', cape: 'ivory', n: 3, plume: '#f4f5fb', pole: 'lance', st: 38, bob: 1, swing: .4, lean: .03 },
  grd1: { helm: 'mask', cape: 'navy', n: 3, pole: 'glaive', st: 40, bob: .3, swing: .3, lean: -.04 },
  grd2: { helm: 'sallet', cape: 'ivory', n: 3, plume: '#7f1626', shield: 1, sword: 1, st: 41, bob: 1.2, swing: .5, lean: .07 },
  lan3: { helm: 'mask', cape: 'ivory', n: 3, sword: 1, st: 44, bob: .4, swing: .55, lean: 0 },
  lan4: { helm: 'armet', cape: 'frost', n: 2, plume: '#3a3450', pole: 'glaive', st: 38, bob: .9, swing: .35, lean: .02 },
  cav1: { helm: 'wing', cape: 'ivory', n: 3, pole: 'lance', cloth: 'ivory' }, cav2: { helm: 'mask', cape: 'navy', n: 3, pole: 'lance', cloth: 'navy' },
  cav3: { helm: 'armet', cape: 'frost', n: 3, plume: '#f4f5fb', pole: 'lance', cloth: 'ivory' }, cav4: { helm: 'crown', cape: 'ivory', n: 3, pole: 'banner', cloth: 'frost' },
};
// joints of a man: from the hips up, and two legs to where the feet are
function manRig(q, hip, a, b, l1 = 31.5, l2 = 30.5) {
  const s = Math.sin(q.lean), c = Math.cos(q.lean), at = (x, y) => [hip[0] + x * c - y * s, hip[1] + x * s + y * c], ch = at(0, -33), neck = at(1.5, -40), ha = q.lean * .5 + q.head, hd = [neck[0] + Math.sin(ha) * 10 + 1, neck[1] - Math.cos(ha) * 9.4], hs = Math.sin(ha) * HK, hc = Math.cos(ha) * HK, H = (x, y) => [hd[0] + x * hc - y * hs, hd[1] + x * hs + y * hc];
  const shN = at(1, -32), shF = at(-5, -32), hN = [ch[0] + q.nx, ch[1] + 3 + q.ny], hF = [ch[0] + q.fx, ch[1] + 3 + q.fy], fN = [a[0], a[1] - 5], fF = [b[0], b[1] - 5];
  return { hip, at, ch, neck, hd, ha, H, shN, shF, hN, hF, fN, fF, kN: ik(hip, fN, l1, l2, -1), kF: ik([hip[0] - 2, hip[1]], fF, l1, l2, -1), eN: ik(shN, hN, 21, 20, 1), eF: ik(shF, hF, 21, 20, 1) };
}
const guardCloth = (m, o, x, y) => { m.cape = Array.from({ length: o.n }, () => new Chain(8, 11.4, 190, .95)); m.flag = o.pole === 'banner' ? [0, 1].map(() => new Chain(8, 9.6, 210, .34)) : o.pole === 'lance' ? [0, 1].map(() => new Chain(5, 7.4, 210, .3)) : []; m.plume = o.plume ? new Chain(7, 6.4, 160, .4) : null; for (const c of m.cape) c.snap(x, y - 97, -1.5); for (const c of m.flag) c.snap(x, y - 190, -7); if (m.plume) m.plume.snap(x, y - 125, -2); };
function clothStep(m, R, dt, t, floor) {
  const o = m.o, W = p => [m.x + p[0] * m.dir, m.y + p[1]], n = Math.max(1, Math.ceil(dt / .0085)), d = dt / n, wind = -60 + Math.sin(t * 1.1 + m.seed) * 70 - m.v * 1.3, top = o.pole === 'banner' ? 184 : 172, gap = o.pole === 'banner' ? 40 : 13;
  for (let i = 0; i < n; i++) { m.cape.forEach((c, j) => { const a = W(R.at(4 - j * 7, -35 + j * 1.6)); c.step(a[0], a[1], d, wind, 0, m.dir * (.5 + j * 1.35 / Math.max(1, m.cape.length - 1) * 2)); }); if (m.plume) { const a = W(R.H(-4, -15)); m.plume.step(a[0], a[1], d, wind, -300, m.dir); } m.flag.forEach((c, j) => { const a = W(m.pole(R, top - j * gap)); c.step(a[0], a[1], d, wind * 2.2 - m.dir * 260 + Math.sin(t * 4.2 + j + m.seed) * 260, Math.sin(t * 5.5 + j * .8) * 260, m.dir); }); }
  for (const c of m.cape) for (const p of c.p) if (p.y > floor) p.y = p.py = floor;
}
// small private habits, so no two men move alike: a look into the trees, a glance down, a hand to the hilt, a roll of the shoulders
function habit(m, t) { const P = 5.2 + (m.seed % 7) * .6, u = (t + m.seed * 1.37) % P, k = Math.floor((t + m.seed * 1.37) / P + m.seed) % 4, w = Math.sin(clamp(u / 2.1, 0, 1) * PI); return w <= 0 ? [0, 0, 0, 0] : [[-.32 * w, 0, 0, 0], [.24 * w, .03 * w, 0, 0], [.08 * w, 0, 9 * w, -7 * w], [-.1 * w, -.06 * w, -2 * w, -4 * w]][k]; }

class Knight extends Walker {
  constructor(kind, x, y) { const o = GUARD[kind]; super(x, 1, { hipH: 57, reach: 61.4, up: -3.4, st: o.st }); this.kind = kind; this.o = o; this.y = this.ty = y; this.act = 'stand'; this.q = { hy: 1, lean: 0, head: 0, nx: 4, ny: 32, fx: 0, fy: 32, wa: 1 }; this.seed = Object.keys(GUARD).indexOf(kind) * 1.7 + .3; this.lit = 0; guardCloth(this, o, x, y); }
  step(dt, t) {
    const A = ACTS[this.act], q = this.q, o = this.o; this.slots = A.sl || [9, -10]; this.walk(dt); const mv = Math.abs(this.v) > 8, s = this.sw, br = Math.sin(t * 1.7 + this.seed) * .6, calm = this.act === 'stand' || this.act === 'halt', g = calm ? habit(this, t) : [0, 0, 0, 0], rest = o.sword ? [8, 27] : [4, 33];
    const nx = o.pole ? (mv ? 12 : 19) : A.nx === undefined ? (mv ? 3 + s * o.swing : rest[0]) + g[2] : A.nx, ny = o.pole ? (mv ? 14 : 17) : A.ny === undefined ? rest[1] + g[3] : A.ny;
    const k = this.act === 'reach' || this.act === 'alarm' || this.act === 'recoil' ? 10 : 6.5, D = (n, v) => { q[n] = damp(q[n], v, k, dt); };
    D('hy', (A.hy || -4) + br * .5 + (mv ? Math.abs(s) * .05 * o.bob : 0)); D('lean', A.lean + o.lean + g[1] + (mv ? .05 + Math.sin(s * .1) * .02 * o.bob : 0)); D('head', A.head - o.lean * .6 + g[0]); D('nx', nx); D('ny', ny + br); D('fx', A.fx === undefined ? (mv ? -1 - s * o.swing : -2) : A.fx); D('fy', A.fy === undefined ? 32 - Math.abs(s) * .05 : A.fy); D('wa', mv ? 1 : 0);
    this.R = this.rig(); clothStep(this, this.R, dt, t, this.y - 3);
  }
  // a point on the pole he carries, measured up from its foot
  pole(R, u) { const h = R.hN, a = this.q.wa * .13, foot = lerp(-h[1] - .5, -h[1] - 7, this.q.wa); return [h[0] + Math.sin(a) * (u - foot), h[1] - Math.cos(a) * (u - foot)]; }
  rig() { return manRig(this.q, [0, -62 + Math.max(this.need, this.q.hy)], this.foot(0), this.foot(1)); }
  draw(c) { const sq = this.tt < 1 ? Math.max(.58, Math.abs(Math.cos(this.tt * PI))) : 1; c.save(); c.translate(this.x, this.y); const ink = guardInk(this, 130, 236, 34); twos(this, c, this.seed / 1.7 | 0, { w: 130, up: 258, down: 40 }, c => { c.save(); c.scale(this.dir * sq * .93, 1.08); figure(c, d => { const R = this.R || this.rig(); gBack(d, this, R); gLegs(d, this, R); gTorso(d, this, R); }, ink); c.restore(); }); c.restore(); }
}
// In a crowd each man is painted every second frame and his finished picture is laid down in between, half of them at a time.
// Painting all of them every frame costs too much on a full-size screen.
function twos(m, c, i, o, art) {
  const W = o.w + 4, U = o.up + 4, H = U + o.down + 4, w = Math.ceil(W * 2 * RS), h = Math.ceil(H * RS), K = G.cine; if (!K || !K.crowd) { m.pic = null; art(c); return; }
  if (!m.pic || m.pic.width < w || m.pic.height < h || m.pr !== RS || (K.fr + i) % 2 === 0) { if (!m.pic || m.pic.width < w || m.pic.height < h) m.pic = mkCanvas(w, h); m.pr = RS; m.px = m.x; m.py = m.y; const d = m.pic.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, m.pic.width, m.pic.height); d.setTransform(RS, 0, 0, RS, W * RS, U * RS); art(d); }
  c.drawImage(m.pic, 0, 0, w, h, m.px - m.x - W, m.py - m.y - U, w / RS, h / RS);
}
const guardInk = (m, w, up, down) => ({ man: m.kind, lit: m.lit, w, up, down, rim: rgb(mix([232, 240, 255], [255, 58, 62], m.lit)), line: SK, shade: rgb(mix([126, 118, 172], [120, 34, 66], m.lit)), depth: 3.6, rimA: .2 + .75 * m.lit, lw: .55 });

// ---- harness
const far = (a, f) => rgb(f ? mix(a, [122, 114, 156], .5) : mix(a, [255, 253, 255], a[0] > 150 ? .55 : .1));
function pLeg(c, hip, k, f, pitch, fr) {
  const an = Math.atan2(f[1] - k[1], f[0] - k[0]), on = t => [lerp(k[0], f[0], t), lerp(k[1], f[1], t)]; limb(c, hip, k, 7.8, 5.5, far([158, 168, 194], fr), SK, 1.08, 1.1); limb(c, k, f, 5.7, 3.7, far([188, 197, 219], fr), SK, 1.18, 1.1); const m = t => [lerp(hip[0], k[0], t), lerp(hip[1], k[1], t)]; line(c, [m(.3), m(.92)].map(p => [p[0] + 2.4, p[1]]), far([246, 249, 255], fr), 1.3); line(c, [on(.22), on(.86)].map(p => [p[0] + 1.6, p[1]]), far([255, 255, 255], fr), 1.2); line(c, [on(.16), on(.9)].map(p => [p[0] - 1.8, p[1]]), far([112, 122, 152], fr), 1);
  c.save(); c.translate(...f); c.rotate(clamp((an - PI / 2) * .35, -.5, .5) * (f[1] < -6 ? 1 : 0) + (pitch || 0)); blob(c, [[-5, -4], [-5.4, 4.6], [3, 5], [16.5, 5.2], [10, .4], [4, -4.8]], far([166, 176, 200], fr), SK, 0.55); for (const x of [2, 5.6, 9.2]) line(c, [[x, -2.8 + x * .24], [x + .8, 4.4]], far([92, 100, 128], fr), .8); line(c, [[-3, -3], [4, -3.6], [11, 1.4]], far([250, 252, 255], fr), .8); c.restore();
  c.save(); c.translate(...k); c.rotate(an - PI / 2); poly(c, [[-4, -3], [-11, -6.4], [-8.4, 0], [-10, 4.6], [-3, 3.4]], far([214, 221, 236], fr), SK, 0.45); blob(c, [[-5, 3.4], [-5.6, -4], [0, -7.8], [6.8, -3.4], [7.2, 2], [1, 6.2]], far([226, 232, 244], fr), SK, 0.55); line(c, [[-4.6, 3], [1, 5.4], [6.6, 1.8]], far([200, 160, 82], fr), 1.1); c.restore();
}
function pArm(c, s, e, h, fr) {
  const g = Math.atan2(h[1] - e[1], h[0] - e[0]), on = t => [lerp(e[0], h[0], t), lerp(e[1], h[1], t)]; limb(c, s, e, 6.2, 4.8, far([160, 170, 196], fr), SK, 1.08, 1.1); limb(c, e, h, 5.2, 3.6, far([190, 199, 221], fr), SK, 1.12, 1.1); line(c, [on(.18), on(.9)].map(p => [p[0], p[1] - 1.7]), far([255, 255, 255], fr), 1.1);
  c.save(); c.translate(...e); c.rotate(g); poly(c, [[2, -3], [-4, -9.6], [-6.4, -3], [-5, 3.6], [2, 4]], far([222, 229, 242], fr), SK, 0.45); ell(c, 0, 0, 4.2, 4.2, far([236, 240, 250], fr), SK, 0.45); c.restore();
  c.save(); c.translate(...h); c.rotate(g); poly(c, [[-9, -6.2], [0, -4], [0, 4], [-9, 5.6]], far([214, 221, 236], fr), SK, 0.5); line(c, [[-8.6, -5.6], [-8.6, 5]], far([200, 160, 82], fr), 1.3); blob(c, [[-1, -3.6], [4, -3.8], [7, -1], [6.4, 2.8], [2, 4], [-1.4, 3.4]], far([146, 156, 184], fr), SK, 0.5); line(c, [[3, -2.6], [5.6, .6]], far([70, 76, 104], fr), .8); c.restore();
}
const wing = (c, H, x, y, k, n = 4) => { for (let i = n - 1; i >= 0; i--) { const L = (25 - i * 4) * k, a = -2.5 - i * .27, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, nx = -Math.sin(a) * 2.6 * k, ny = Math.cos(a) * 2.6 * k; blob(c, [H(x, y), H(lerp(x, ex, .5) + nx, lerp(y, ey, .5) + ny), H(ex, ey), H(lerp(x, ex, .55) - nx, lerp(y, ey, .55) - ny)], i % 2 ? '#c3cce0' : '#f3f6fc', SK, 0.45); line(c, [H(x, y), H(lerp(x, ex, .85), lerp(y, ey, .85))], '#8b96b6', .7); } };

const HELM = {
  // a winged circlet over long white hair, the face bare
  wing(c, a, H, R) { kHair(c, H, a, { len: 34 }); kFace(c, R, { eye2: '#5f6f96' }); kFringe(c, H); blob(c, [H(-11, -5), H(-9, -12), H(-1, -17), H(6, -13.4), H(8.4, -8), H(1, -9.6), H(-6, -8)], silver(c, H(-10, -6), H(5, -16)), SK, .5); poly(c, [H(6, -13), H(11.4, -7), H(7.4, -7.4)], '#ffffff', SK, .5); wing(c, H, -4, -7, 1.1, 5); ell(c, ...H(-3, -7), 2, 2, GOLD, SK, .4); },
  // tournament helm: a long beaked visor, a comb, a fall of horsehair
  armet(c, a, H) { if (a.plume) { const pl = chainL(a, [a.plume])[0]; for (let i = 0; i < 5; i++) ribbon(c, pl.map((p, j) => [p[0] - i * .5, p[1] + (i - 2) * j * 1.5]), t => (3.6 - i * .2) * Math.sin(Math.min(1, .25 + t) * PI * .6) * (1 - t * .7), rgb(toned(a.pc, [-.4, -.15, .05, .22, -.25][i])), i ? null : SK, 0.5); } blob(c, [H(-10, 11), H(-12.4, 1), H(-9.6, -10), H(-1, -16), H(7, -11.6), H(9.4, -4), H(8, 7), H(5, 13.6), H(-3, 14)], silver(c, H(-12, 2), H(9, -13)), SK, 0.6); blob(c, [H(-9, -11), H(-1, -19.4), H(6.6, -13), H(-1, -15.6)], '#e9eef8', SK, 0.45); blob(c, [H(-1, -9), H(8, -9), H(19.6, 2), H(12, 8), H(4, 12), H(-1, 4)], silver(c, H(0, 10), H(14, -8)), SK, 0.6); line(c, [H(3.6, -5), H(12, -3.2)], '#07060f', 2.5); for (const [x, y] of [[9, 2], [12, 2.8], [15, 3.2], [10.4, 5.2]]) ell(c, ...H(x, y), .75, .75, '#0b0a14'); ell(c, ...H(-1, -3), 2.6, 2.6, GOLD, SK, 0.4); line(c, [H(0, -8), H(-.4, 4), H(4, 11)], GOLD, 0.7); },
  // a calm silver face with no eyes behind it, under a tall crest
  mask(c, a, H) { blob(c, [H(-4, -12), H(-14, -20), H(-10, -30), H(2, -27), H(9, -13)], silver(c, H(-12, -14), H(6, -28)), SK, 0.5); for (let i = 0; i < 4; i++) line(c, [H(-2 + i * 2.6, -13), H(-9 + i * 3.4, -26)], '#8b96b6', .8); blob(c, [H(-10, 11), H(-12, 0), H(-9, -10), H(-1, -15), H(6, -11.6), H(8.4, -5), H(8, 7), H(4, 13), H(-4, 14)], silver(c, H(-12, 2), H(9, -12)), SK, 0.6); blob(c, [H(0, -9), H(6.4, -9.6), H(8.2, -4.6), H(8.4, -1.6), H(11.2, 2.8), H(9.2, 4), H(9.4, 6.6), H(7.4, 11), H(2.4, 11.6), H(-1, 4)], '#f6f8fd', SK, 0.5); line(c, [H(3.4, -1.2), H(5.8, -.2), H(8, -1)], '#10101c', 1.5); line(c, [H(3, -4), H(6, -5), H(8, -4)], '#9aa4c2', .9); line(c, [H(6.6, 6.8), H(9, 6.4)], '#5b6488', 1); line(c, [H(5, 1), H(4.4, 5), H(5, 8)], GOLD, 0.56); line(c, [H(-9, -9), H(-1, -14), H(5, -11)], '#ffffff', 1); },
  // a sallet pushed back from the face, hair spilling out beneath it
  sallet(c, a, H, R) { const cols = a.kind === 'scout' ? ['#6a6080', '#463d5c', '#2b2440'] : undefined; if (a.plume) HELM.tail(c, a); kHair(c, H, a, { len: a.kind === 'scout' ? 17 : 26, cols }); kFace(c, R, { eye2: '#8a5a6c', brow: cols && '#463d5c' }); kFringe(c, H, { cols }); blob(c, [H(-19, 1), H(-13, -5), H(-10, -13), H(-1, -18), H(6, -15), H(9.6, -9.6), H(3, -8.6), H(-6, -5.4)], silver(c, H(-14, -2), H(7, -16)), SK, .5); blob(c, [H(-1, -16), H(7, -18.6), H(13, -14), H(11, -9.4), H(4, -11)], silver(c, H(3, -10), H(9, -18)), SK, .5); line(c, [H(3, -13.4), H(11.4, -13)], '#241c2e', .9); line(c, [H(-18, .6), H(-6, -4.6), H(4, -7.8), H(9.6, -9)], GOLD, .7); ell(c, ...H(-3, -9), 1.6, 1.6, GOLD, SK, .4); },
  tail(c, a) { const pl = chainL(a, [a.plume])[0]; for (let i = 0; i < 4; i++) ribbon(c, pl.map((p, j) => [p[0], p[1] + (i - 1.5) * j * 1.2]), t => 3 * (1 - t * .6), rgb(toned(a.pc, [-.35, 0, .2, -.15][i])), i ? null : SK, 0.5); },
  // bareheaded officers: long pale hair under a winged circlet
  crown(c, a, H, R) { const vet = a.kind === 'vet'; kHair(c, H, a, { len: vet ? 32 : 40, n: 12, cols: vet ? ['#e9e6f4', '#b0a9c8', '#6d658a'] : ['#fff7e6', '#e6d3b0', '#a98f86'] }); kFace(c, R, vet ? { scar: 1, eye2: '#77708c' } : { eye2: '#7a6a4c', brow: '#b39a78' }); kFringe(c, H, { cols: vet ? ['#e9e6f4', '#b0a9c8'] : ['#fff7e6', '#e6d3b0'] }); line(c, [H(-12, -4), H(-2, -9), H(8, -8.4)], SK, 2.6); line(c, [H(-12, -4), H(-2, -9), H(8, -8.4)], '#ffffff', 1.9); line(c, [H(-12, -3.4), H(-2, -8.4), H(8, -7.8)], GOLD, .5); wing(c, H, -4, -8, .7, 4); },
};
function gBack(c, a, R) {
  const o = a.o, A = R.at, K = chainL(a, a.cape), cp = CAPES[o.cape];
  if (o.bow) { const bow = [A(-29, 14), A(-25, -8), A(-15, -30), A(-13, -52), A(-6, -70)]; line(c, bow, SK, 2.3); line(c, bow, '#dfe5f2', 2.6); line(c, [bow[0], bow[4]], 'rgba(240,240,250,.8)', .7); c.save(); c.translate(...A(-9, -24)); c.rotate(a.q.lean - .42); for (const [x, y] of [[-3, -36], [0, -41], [3, -37]]) { line(c, [[x, -20], [x, y]], '#cfc3a4', 1.1); poly(c, [[x, y - 6], [x + 2.3, y - 1], [x + 2, y + 7], [x, y + 5], [x - 2, y + 7], [x - 2.3, y - 1]], '#fbfbff', SK, 0.35); } rr(c, -5.4, -22, 10.8, 40, 3, '#3a3450', SK, .6); for (const y of [-15, 10]) line(c, [[-5, y], [5, y]], GOLD, 1.05); c.restore(); }
  if (o.great) { c.save(); c.translate(...A(-10, -20)); c.rotate(a.q.lean + .5); rr(c, -3.6, -26, 7.2, 92, 2.4, '#e4e8f4', SK, .6); line(c, [[1.4, -22], [1.4, 60]], '#8f9ab8', 1.4); for (const y of [-18, 14, 48]) rr(c, -4, y, 8, 3.4, 1, GOLD, SK, .6); poly(c, [[-15, -33], [0, -29.4], [15, -33], [13, -27], [0, -25], [-13, -27]], '#eef2fa', SK, 0.5); rr(c, -1.9, -53, 3.8, 23, 1.6, NAVY, SK, .6); ell(c, 0, -56, 4.2, 4.2, GOLD, SK, 0.5); c.restore(); }
  if (o.shield) { c.save(); c.translate(...A(-14, -16)); c.rotate(a.q.lean + .06); const sh = [[-14, -40], [0, -44], [15, -39], [15, -8], [8, 26], [0, 46], [-9, 25], [-15, -8]]; blob(c, sh, celBand(c, -15, -30, 15, 30, '#ffffff', '#d3d9ea', '#8d97b6'), SK, 0.75); c.save(); c.scale(.86, .88); blob(c, sh, null, GOLD, 1.12); c.restore(); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) ribbon(c, [[d * 1.4, 6 - i * 4], [d * (6 + i), -6 - i * 5], [d * (11 - i), -22 - i * 4]], t => 2 * (1 - t) + .3, i % 2 ? '#6a6288' : NAVY); c.restore(); }
  kCloak(c, K, { cols: cp, fold: o.cape === 'navy' ? 'rgba(20,14,34,.8)' : '#cfcbe2', light: 'rgba(255,255,255,.5)', trim: GOLD });
}
function gLegs(c, a, R) {
  pLeg(c, [R.hip[0] - 2, R.hip[1]], R.kF, R.fF, a.f[1].p, 1); pLeg(c, R.hip, R.kN, R.fN, a.f[0].p, 0);
  // the long white surcoat, split for walking
  const A = R.at, kx = k => lerp(R.hip[0], k[0], .82), ky = Math.min(R.hip[1] + 42, Math.max(R.kN[1], R.kF[1]) + 13), lo = Math.min(kx(R.kN), kx(R.kF)) - 9, hi = Math.max(kx(R.kN), kx(R.kF)) + 8, mid = (lo + hi) / 2, sk = [A(-9, -6), A(9, -6), [hi + 2, ky], [mid + 5, ky + 5], [mid - 3, ky + 6], [lo - 2, ky + 2]];
  blob(c, sk, celBand(c, ...A(-9, -4), ...A(11, 10), '#a4adca', '#eef1f9', '#ffffff'), SK, 0.6); c.save(); c.beginPath(); curve(c, sk, true); c.clip(); for (const t of [.2, .4, .66, .84]) line(c, [[lerp(A(-8, 0)[0], A(8, 0)[0], t), R.hip[1] - 4], [lerp(lo, hi, t), ky + 10]], 'rgba(82,92,134,.5)', 1.5); line(c, [[lo - 4, ky - 1.5], [mid - 3, ky + 2.6], [mid + 5, ky + 1.6], [hi + 4, ky - 3.4]], GOLD, 1.19); line(c, [[mid + 1, R.hip[1] + 12], [mid + 2, ky + 8]], 'rgba(40,46,84,.75)', 1.3); c.restore();
}
function gTorso(c, a, R) {
  const o = a.o, A = R.at, H = R.H; pArm(c, R.shF, R.eF, R.hF, 1);
  // tassets, cuirass, filigree
  for (const [x, d] of [[-5.6, .2], [5.6, -.2]]) { c.save(); c.translate(...A(x, 0)); c.rotate(a.q.lean * .4 + d); for (const i of [1, 0]) { const y = i * 5.6; blob(c, [[-7, -4 + y], [7, -4 + y], [7.8, 4 + y], [0, 9 + y], [-7.8, 4 + y]], ['#e6ebf6', '#b6c0d8'][i], SK, 0.5); line(c, [[-7.2, 4 + y], [0, 8.4 + y], [7.2, 4 + y]], GOLD, 0.56); } c.restore(); }
  const cu = [A(-8.6, 1), A(-6, -10), A(-9.6, -23), A(-9.4, -35), A(0, -40), A(9.6, -35.6), A(12, -24.6), A(6.6, -10), A(8.8, 1)]; blob(c, cu, silver(c, A(-11, -16), A(13, -26)), SK, 0.65); line(c, [A(4.6, -37), A(9.6, -23), A(4.4, -9)], '#ffffff', 1.5); for (const y of [-13, -8.4]) line(c, [A(-8, y), A(0, y + 2.6), A(8.6, y - .6)], '#6d7798', 1); for (const q of [0, 1]) curl(c, ...A(1.4 + q * 3, -24 - q * 4), 3.2, -1.7 + q * .8, q ? 1 : -1, .85, GOLD); for (let i = 0; i < 3; i++) ribbon(c, [A(-1, -17), A(-4 - i * 1.4, -24 - i * 2), A(-5 - i * 1.2, -31 - i)], t => 1.3 * (1 - t) + .2, '#8f9ab8');
  ribbon(c, [A(-9, -1), A(0, .8), A(9.4, -1)], () => 2.3, NAVY, SK, 0.4); ell(c, ...A(5, -.4), 2.4, 2.6, GOLD, SK, 0.4);
  if (o.sword) { c.save(); c.translate(...A(-2, 1)); c.rotate(a.q.lean + .62); rr(c, -2.3, 0, 4.6, 48, 2, '#dfe5f2', SK, .6); rr(c, -2.6, 40, 5.2, 8, 1.6, GOLD, SK, .6); poly(c, [[-9, -4], [0, -1.6], [9, -4], [7, .8], [0, 1.6], [-7, .8]], '#eef2fa', SK, 0.45); rr(c, -1.6, -15, 3.2, 12, 1.4, NAVY, SK, .6); ell(c, 0, -17, 2.8, 2.8, GOLD, SK, 0.4); c.restore(); }
  blob(c, [A(-9, -34), H(-7.6, 9), H(1, 13), H(7.4, 10.6), A(9.4, -35), A(0, -31)], '#a7b1cd', SK, 0.5); line(c, [A(-8, -35), A(0, -32), A(8.8, -35.4)], GOLD, 0.7);
  a.pc = a.pc || (o.plume ? [1, 3, 5].map(i => parseInt(o.plume.slice(i, i + 2), 16)) : null); HELM[o.helm](c, a, H, R);
  if (o.pole) gPole(c, a, R); pArm(c, R.shN, R.eN, R.hN, 0);
  for (let i = 2; i >= 0; i--) { const p = [A(-8 + i, -35 + i * 3.4), A(-2, -42 + i * 4), A(6, -41 + i * 4), A(11 - i, -33.6 + i * 3.4), A(4, -29 + i * 3.6), A(-5, -29.6 + i * 3.6)]; blob(c, p, ['#f6f8fd', '#ccd4e6', '#99a4c2'][i], SK, 0.55); line(c, [p[5], p[4], p[3]], GOLD, 0.63); } line(c, [A(-6, -37), A(1, -41), A(9, -37.6)], '#ffffff', 1.3);
}
function gPole(c, a, R) {
  const o = a.o, P = u => a.pole(R, u), F = chainL(a, a.flag), L = o.pole === 'banner' ? 188 : o.pole === 'lance' ? 178 : 142;
  if (o.pole === 'banner') { const top = F[0], bot = F[1], n = top.length - 1, at = (u, v) => { const f = u * n, i = Math.min(n - 1, f | 0), k = f - i; return [lerp(lerp(top[i][0], top[i + 1][0], k), lerp(bot[i][0], bot[i + 1][0], k), v), lerp(lerp(top[i][1], top[i + 1][1], k), lerp(bot[i][1], bot[i + 1][1], k), v)]; }, E = []; for (let i = 0; i <= 10; i++) E.push(at(i / 10, 0)); E.push(at(.8, .5)); for (let i = 10; i >= 0; i--) E.push(at(i / 10, 1)); c.beginPath(); E.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = celBand(c, ...at(0, 0), ...at(1, .5), '#ffffff', '#dde2f0', '#9aa4c4'); c.fill(); c.save(); c.clip(); for (const v of [.07, .93]) line(c, Array.from({ length: 11 }, (_, i) => at(i / 10, v)), GOLD, 1.68); for (let i = 0; i < 6; i++) ribbon(c, [at(.2, .62), at(.34 + i * .06, .52 - i * .05), at(.5 + i * .06, .2 + i * .08)], t => 2 * (1 - t) + .4, i % 2 ? '#6a6288' : NAVY); for (let i = 1; i < 7; i++) line(c, [at(i / 7, 0), at(i / 7 + .03, .5), at(i / 7, 1)], i % 2 ? 'rgba(60,70,120,.3)' : 'rgba(255,255,255,.6)', 2.6); c.restore(); c.strokeStyle = SK; c.lineWidth = .65; c.stroke(); }
  else if (o.pole === 'lance') { c.beginPath(); F[0].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); const e = F[0][4], b = F[1][4]; c.lineTo((e[0] + b[0]) / 2 + 9 * Math.sign(F[0][0][0] - e[0]), (e[1] + b[1]) / 2); for (let i = 4; i >= 0; i--) c.lineTo(...F[1][i]); c.closePath(); c.fillStyle = a.seed % 2 > 1 ? NAVY : '#f3f5fb'; c.fill(); c.strokeStyle = SK; c.lineWidth = .65; c.stroke(); }
  const p0 = P(a.low || 0), p1 = P(L), up = Math.atan2(p1[1] - P(0)[1], p1[0] - P(0)[0]) + PI / 2; line(c, [p0, p1], SK, 2.4); line(c, [p0, p1], '#e2e6f1', 2.9); line(c, [[p0[0] + .8, p0[1]], [p1[0] + .8, p1[1]]], '#ffffff', .8); for (const v of [60, 118, L - 4]) ell(c, ...P(v), 2.8, 1.8, GOLD, SK, 0.4);
  c.save(); c.translate(...p1); c.rotate(up); if (o.pole === 'glaive') { blob(c, [[-2, 2], [-3, -14], [2, -38], [9, -48], [10, -24], [5, -4], [2, 2]], silver(c, [-3, -10], [10, -30]), SK, 0.55); poly(c, [[-2, -6], [-12, -14], [-9, -5], [-13, 1], [-2, 0]], '#dfe5f2', SK, 0.45); line(c, [[1, -4], [4, -24], [8, -42]], '#8b96b6', .9); } else { blob(c, [[0, 2], [-4.6, -8], [0, -26], [4.6, -8]], '#eef2fa', SK, 0.55); line(c, [[0, 0], [0, -23]], '#7f8aab', .9); poly(c, [[-7, -2], [0, 1], [7, -2], [0, 4]], GOLD, SK, 0.4); } c.restore();
}

// ---- a war horse. Two walkers, one for each pair of legs, keep all four hooves planted
class Mount {
  constructor(kind, x, y) {
    this.kind = kind; this.o = GUARD[kind]; this.dir = 1; this.y = y; this.seed = Object.keys(GUARD).indexOf(kind) * 1.7 + .3; this.lit = 0; this.act = 'stand'; this.rear = 0; this.rv = 0; this.low = 24; const o = { hipH: 66, reach: 70, up: -2, st: 45, slots: [7, -7] };
    this.F = new Walker(x + 42, 1, { ...o }); this.B = new Walker(x - 45, 1, { ...o }); this.F.y = this.B.y = this.F.ty = this.B.ty = y; this.B.since = 24; this.q = { lean: 0, head: 0, nx: 14, ny: 12, fx: 20, fy: 22, wa: .3 }; this.neck = 0; this.toss = 0; guardCloth(this, this.o, x, y - 60); this.mane = Array.from({ length: 7 }, () => new Chain(4, 6, 60, .8)); this.tail = [0, 1, 2].map(() => new Chain(7, 10, 60, .9)); this.R = this.rig(); for (const c of [...this.mane, ...this.tail]) c.snap(x, y - 110, -1);
  }
  get x() { return (this.F.x + this.B.x + 3) / 2; } get v() { return this.F.v; } get f() { return [...this.F.f, ...this.B.f]; }
  go(x, sp) { this.F.go(x + 42, sp); this.B.go(x - 45, sp); return this; }
  set onStep(f) { this.F.onStep = this.B.onStep = f; }
  // body space tips back over the hind legs when it rears
  tip(p) { const a = -this.rear * .62, o = [-40, -58], x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * Math.cos(a) - y * Math.sin(a), o[1] + x * Math.sin(a) + y * Math.cos(a)]; }
  rig() { const q = this.q, bob = this.bob || 0, hip = this.tip([-6, -124 + bob]), foot = this.tip([9, -70 + bob]); return manRig({ ...q, lean: q.lean - this.rear * .1 }, hip, [foot[0], foot[1] + 5], [foot[0] - 3, foot[1] + 5], 30, 28); }
  pole(R, u) { const h = R.hN, a = .1 - this.rear * .3; return [h[0] + Math.sin(a) * (u - 62), h[1] - Math.cos(a) * (u - 62)]; }
  step(dt, t) {
    this.F.walk(dt); this.B.walk(dt); const mv = Math.abs(this.v) > 8, q = this.q, ph = this.F.x * .095, g = habit(this, t), to = this.act === 'rear' ? .72 + .28 * Math.sin(t * 5.2) : this.act === 'shy' ? .06 + .05 * Math.sin(t * 3 + this.seed) : 0; this.rv += ((to - this.rear) * 46 - this.rv * 9) * dt; this.rear = Math.max(0, this.rear + this.rv * dt);
    this.bob = damp(this.bob || 0, mv ? Math.sin(ph * 2) * 1.6 : Math.sin(t * 1.3 + this.seed) * .5, 10, dt); this.toss = damp(this.toss, this.act === 'shy' ? Math.sin(t * 5 + this.seed) * .5 - .35 : this.act === 'rear' ? -.5 : mv ? Math.sin(ph * 2 + 1) * .12 : Math.sin(t * .7 + this.seed) * .1 + g[0] * .5, 8, dt);
    q.lean = damp(q.lean, (mv ? .03 + Math.sin(ph * 2) * .035 : 0) + this.rear * .55, 8, dt); q.head = damp(q.head, g[0] + (this.act === 'stand' ? 0 : .2), 5, dt); q.ny = 13 + Math.sin(t * 1.6 + this.seed) * .6; this.R = this.rig(); clothStep(this, this.R, dt, t, this.y - 30);
    const n = Math.max(1, Math.ceil(dt / .0085)), d = dt / n, w = -50 - this.v * 1.2 + Math.sin(t + this.seed) * 50; for (let i = 0; i < n; i++) { this.mane.forEach((c, j) => { const p = this.tip(this.nk(j / 6, -7)); c.step(this.x + p[0], this.y + p[1], d, w, 0, .5); }); this.tail.forEach((c, j) => { const p = this.tip([-74, -108 + j * 2 + (this.bob || 0)]); c.step(this.x + p[0], this.y + p[1], d, w + Math.sin(t * 1.9 + j) * 120, 0, 1); }); }
  }
  // a point along the neck, 0 at the withers and 1 at the poll, off to one side of it
  nk(u, off) { const k = this.toss, a = [40, -108], b = [56, -136], e = [74 - k * 10, -158 + k * 16], x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * b[0] + u * u * e[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * b[1] + u * u * e[1]; return [x + off * .82, y + off * .56 + (this.bob || 0)]; }
  hoof(w, i, front) { const p = w.foot(i), X = p[0] + w.x - this.x, r = front ? clamp(this.rear * 2.2, 0, 1) : 0; if (!r) return [X, p[1]]; const c = this.tip([58 + i * 9, -44 - i * 12 - Math.sin(G.cine.t * 9 + i * 2.4) * 7]); return [lerp(X, c[0], r), lerp(p[1], c[1], r)]; }
  draw(c) { const i = this.no === undefined ? this.no = Object.keys(GUARD).indexOf(this.kind) : this.no; c.save(); c.translate(this.x, this.y); twos(this, c, i, { w: 196, up: 300, down: 30 }, c => figure(c, d => this.paint(d), guardInk(this, 196, 300, 30))); c.restore(); }
  leg(c, top, ft, bend, hind, fr) {
    const f = [ft[0], ft[1] - 9], k = ik(top, f, hind ? 33 : 32, hind ? 34 : 33, bend), T = a => far(a, fr); limb(c, top, k, hind ? 13 : 10, 5.4, T([206, 209, 222]), SK, 1.1, 1.1); limb(c, k, f, 5.2, 3.6, T([196, 199, 214]), SK, .96, 1.1); ell(c, ...k, 5, 5.4, T([214, 217, 229]), null); line(c, [[k[0] + 1.6, k[1]], [f[0] + 1.4, f[1]]], T([246, 247, 252]), 1.2);
    blob(c, [[f[0] - 4.4, f[1] - 6], [f[0] + 3.6, f[1] - 5], [f[0] + 5, f[1] + 3], [f[0] - 2, f[1] + 5], [f[0] - 7, f[1] + 3]], T([244, 245, 251]), SK, 0.45); poly(c, [[f[0] - 4, f[1] + 2], [f[0] + 4, f[1] + 2], [f[0] + 7.4, f[1] + 9], [f[0] - 5.4, f[1] + 9]], T([70, 70, 88]), SK, 0.5);
  }
  paint(c) {
    const b = this.bob || 0, Q = p => this.tip([p[0], p[1] + b]), o = this.o, cp = CAPES[o.cloth], dk = o.cloth === 'navy', F = i => this.hoof(this.F, i, 1), B = i => this.hoof(this.B, i, 0), sw = (this.F.sw || 0) * .16;
    for (const ch of chainL(this, this.tail)) ribbon(c, ch, t => 4.6 * Math.sin(Math.min(1, .3 + t) * PI * .7) + .4, celBand(c, ...ch[0], ...ch[6], '#ffffff', '#c9cfe2', '#8790b2'), SK, 0.5);
    this.leg(c, Q([40, -80]), F(1), -1, 0, 1); this.leg(c, Q([-50, -80]), B(1), 1, 1, 1); this.leg(c, Q([46, -80]), F(0), -1, 0, 0); this.leg(c, Q([-44, -80]), B(0), 1, 1, 0);
    // neck and head
    const N = (u, w) => this.tip(this.nk(u, w)), hd = this.tip(this.nk(1, 4)), ha = .92 + this.toss * .7 - this.rear * .62, J = (x, y) => [hd[0] + x * Math.cos(ha) - y * Math.sin(ha), hd[1] + x * Math.sin(ha) + y * Math.cos(ha)];
    blob(c, [N(0, -22), N(.5, -11), N(1, -7), N(1, 9), N(.5, 19), N(0, 32), Q([40, -70])], celBand(c, ...N(.5, -12), ...N(.5, 20), '#ffffff', '#dfe2ec', '#9ea5bf'), SK, 0.6); for (const e of [-3, 3]) blob(c, [J(-4, e - 3), J(-15, e * 1.4 - 6), J(-6, e - 7)], '#e6e8f1', SK, 0.45);
    blob(c, [J(-7, -7), J(4, -9.6), J(20, -7.4), J(35, -6), J(39, 0), J(35, 6.4), J(24, 6), J(12, 12), J(0, 11), J(-8, 4)], celBand(c, ...J(10, -9), ...J(10, 12), '#ffffff', '#dadde9', '#969db9'), SK, 0.6); ell(c, ...J(36, -1.6), 1.7, 1.1, '#2a2436'); line(c, [J(30, 4.6), J(37, 3.6)], '#4a4258', 1);
    blob(c, [J(-6, -8.4), J(4, -11), J(20, -9), J(32, -7), J(29, -2.6), J(16, -3), J(8, -4), J(0, -1)], silver(c, J(20, -2), J(6, -12)), SK, 0.5); poly(c, [J(3, -10), J(-1, -23), J(8, -10)], '#f4f7fd', SK, 0.45); ell(c, ...J(9, -1.4), 2.3, 1.8, '#0a0812'); if (this.act !== 'stand') ell(c, ...J(9.8, -1.8), 1, .7, '#fff'); line(c, [J(-5, -7), J(14, -8.4), J(30, -6)], GOLD, 0.56);
    for (let i = 0; i < 5; i++) { const u = .16 + i * .17; poly(c, [N(u, -12 + u * 2), N(u + .15, -11 + u * 2), N(u + .13, 1), N(u - .02, 2)], i % 2 ? '#d5dcec' : '#f2f5fb', SK, 0.45); } chainL(this, this.mane).forEach((m, i) => ribbon(c, m, t => 3.8 * (1 - t * .8) + .3, i % 2 ? '#ffffff' : '#ccd2e4', SK, 0.4));
    line(c, [J(33, 3), N(.4, 12), Q([16, -116])], '#3a3450', 1.6); line(c, [J(33, 3), J(12, 5), J(-3, 7)], '#3a3450', 1.8); ell(c, ...J(33, 3), 2, 2, GOLD, SK, 0.35);
    // caparison: it swings with the stride
    const hem = []; for (let i = 0; i <= 12; i++) { const u = i / 12; hem.push(Q([lerp(62, -84, u) + sw * Math.sin(u * 5), -40 + Math.sin(u * 13 + G.cine.t * 1.7 + this.seed) * 2.4 + (i % 2 ? 4 : 0) - this.rear * 4])); }
    const top = [Q([-84, -86]), Q([-76, -108]), Q([-58, -117]), Q([-30, -113]), Q([0, -110]), Q([26, -112]), Q([44, -112]), Q([60, -98]), Q([66, -78])]; c.beginPath(); c.moveTo(...hem[0]); for (const p of hem) c.lineTo(...p); for (const p of top) c.lineTo(...p); c.closePath(); c.lineJoin = 'round'; c.fillStyle = celBand(c, ...Q([-10, -116]), ...Q([-10, -38]), ...cp); c.fill(); c.save(); c.clip(); for (let i = 1; i < 12; i++) { const u = i / 12, h = hem[i]; ribbon(c, [Q([lerp(56, -76, u), -108]), Q([lerp(58, -80, u) + sw, -76]), h], t => .4 + t * 2.6, i % 2 ? (dk ? 'rgba(4,6,24,.5)' : 'rgba(78,88,132,.34)') : 'rgba(255,255,255,.35)'); }
    line(c, hem.map(p => [p[0], p[1] - 5]), GOLD, 1.54); line(c, hem.map(p => [p[0], p[1] - 9]), dk ? '#e6eaf5' : NAVY, 1.2); for (const X of [-52, 38]) for (const d of [-1, 1]) for (let i = 0; i < 4; i++) ribbon(c, [Q([X + d * 1.5, -62 - i * 2]), Q([X + d * (6 + i), -72 - i * 3]), Q([X + d * (12 - i), -84 - i * 2.4])], t => 1.9 * (1 - t) + .3, dk ? '#e9edf8' : i % 2 ? '#6a6288' : NAVY); c.restore(); c.strokeStyle = SK; c.lineWidth = .65; c.stroke();
    // saddle, then the rider
    const R = this.R; gBack(c, this, R); blob(c, [Q([-30, -112]), Q([-26, -128]), Q([-18, -119]), Q([4, -118]), Q([12, -127]), Q([15, -112]), Q([0, -106])], '#3a3450', SK, 0.55); pLeg(c, R.hip, R.kN, R.fN, .15, 0); line(c, [Q([2, -110]), [R.fN[0] + 1, R.fN[1] + 5]], '#241c2e', 1.5); gTorso(c, this, R);
  }
}
