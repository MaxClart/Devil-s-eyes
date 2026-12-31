'use strict';
// ---------- the lesser angels of Lycoris (redesign of 2026-12-22, matching the Angel: porcelain, ink lines, feathers, broken halos) ----------
// bloomward: the Veiled Mourner. petalwisp: the Little Watcher. gravebloom: the Interred. Ids are kept so rooms and saves still fit.
const LF = { sk: '#fbf4fb', sk2: '#d3bfe0', ink: '#24103a', hA: '#8f7ab4', hB: '#d8caee', hC: '#fdf9ff', rose: '#c4306e' };
// a small halo. n fringe hairs, broken 0..1 leaves gaps
Lyc.halo = function (c, x, y, rx, ry, rot, t, broken = 0, front = null, flat = null) {
  c.save(); c.translate(x, y); c.rotate(rot); const n = 28; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = a + TAU / n * 1.15; if (front !== null && (Math.sin(a) > 0) !== front || ((i * 7) % 11) / 11 < broken) continue; const p = [Math.cos(a) * rx, Math.sin(a) * ry], q = [Math.cos(b) * rx, Math.sin(b) * ry], L = 2 + (i % 3) + Math.sin(t * 5 + i); line(c, [p, [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L]], flat || (i % 3 ? '#e2a8ff' : '#ff6f9c'), .8); line(c, [p, q], flat || '#a24ae6', rx * .16 + 2); if (!flat) line(c, [p, q], '#ffffff', rx * .08 + 1); } c.restore();
};
// thrown feathers: straight, or hanging in the air for `hang` seconds before they fly at the hero
Lyc.featherDraw = function (c) { const a = this.ang === undefined ? Math.atan2(this.vy, this.vx) : this.ang, s = this.r * 4.4; glow(c, this.x, this.y, s, this.col, .55); Angel.feather(c, this.x - Math.cos(a) * s * .6, this.y - Math.sin(a) * s * .6, a, s * 1.2, this.r * .62, -.06, lg(c, this.x - Math.cos(a) * s, this.y - Math.sin(a) * s, this.x + Math.cos(a) * s * .6, this.y + Math.sin(a) * s * .6, '#8a3fd0', '#e9d4ff', '#ffffff'), 'rgba(214,40,110,.8)', 1.2); };
Lyc.dart = (x, y, vx, vy, o = {}) => shoot(x, y, vx, vy, { r: 9, col: [226, 160, 255], look: 'lycpetal', draw: Lyc.featherDraw, ...o });
Lyc.hangDart = function (x, y, tx, ty, hang, sp = 760) { // a feather glides to (tx,ty), turns to face the hero, then flies
  const s = { x, y, r: 9, t: 0, life: hang + 2.2, foe: true, cut: true, col: [226, 160, 255], vx: 0, vy: 0, ang: -PI / 2, draw: Lyc.featherDraw, up(s, dt) {
    if (s.t < hang) { s.x = damp(s.x, tx, 7, dt); s.y = damp(s.y, ty, 7, dt); const h = G.hero, w = Math.atan2(h.y - 50 - s.y, h.x - s.x); let d = w - s.ang; while (d > PI) d -= TAU; while (d < -PI) d += TAU; if (s.t < hang - .22) s.ang += d * Math.min(1, dt * 8); return; }
    if (!s.go) { s.go = 1; s.vx = Math.cos(s.ang) * sp; s.vy = Math.sin(s.ang) * sp; Snd.s('slash2', 1.5); }
    s.x += s.vx * dt; s.y += s.vy * dt; if (overlap({ x0: s.x - 9, x1: s.x + 9, y0: s.y - 9, y1: s.y + 9 }, heroBox())) { G.hero.hurt(1, sgn(s.vx), { shot: s }); s.gone = true; } if (blockedAt(s.x, s.y, {})) { s.gone = true; FX.burst(s.x, s.y, 6, s.col); }
  } }; G.shots.push(s); return s;
};

// ---- behaviour
// one long wing for an arm. Sweeps twice, throws feathers when you keep away, and drops from the air if you hide above her
SPEC.bloomward = {
  w: 48, h: 124, hp: 110, tears: 38, poise: 56, mass: 1, col: [214, 150, 255], big: 330, depth: 3, stun: 1.3, *ai(f) {
    yield* patrol(f, 42, 460, 110); yield* chase(f, 86, 190, 3); if (!f.sees(520, 130)) return;
    if (Math.abs(f.hd) > 230 && Math.random() < .6) { f.tell(10, -130); yield* f.mode('sing', .7, brake(f)); for (const d of [-.22, 0, .22]) { const a = Math.atan2(G.hero.y - 60 - (f.y - 100), f.hd) + d; Lyc.dart(f.x + f.dir * 14, f.y - 100, Math.cos(a) * 340, Math.sin(a) * 340, { life: 2.4 }); } yield* f.mode('rest', .9, brake(f)); return; }
    f.tell(54, -110); yield* f.mode('wind', .62, brake(f)); f.vx = f.dir * 120; Snd.s('wing', .8); yield* f.mode('atk', .2, () => f.strike([0, -118, 176, -22])); f.vx = 0; yield* f.mode('rest', .3, brake(f));
    if (G.hero.state !== 'dead' && Math.abs(f.hd) < 210) { f.face(); f.tell(54, -50); yield* f.mode('wind2', .44); Snd.s('wing', 1); yield* f.mode('atk2', .2, () => f.strike([-10, -60, 176, 0])); } yield* f.mode('rest', 1, brake(f));
  }
};
// an eye held up by four small wings. Darts, or dives with its wings folded flat
SPEC.petalwisp = {
  w: 34, h: 40, hp: 38, tears: 18, poise: 16, fly: 1, lift: 90, depth: 3, col: [236, 160, 255], *ai(f) {
    yield* drift(f, 560); yield* hover(f, rnd(1, 1.7), 240, 150, 2.2); if (!f.sees(640, 420)) return; f.tell(0, -36); yield* f.mode('wind', .55, brake(f));
    if (Math.random() < .5) { for (const d of [-60, 0, 60]) Lyc.hangDart(f.x, f.y - 20, f.x + d, f.y - 70 + Math.abs(d) * .4, .75 + (d + 60) * .0014, 520); f.vx = -f.dir * 160; yield* f.mode('rest', 1, brake(f, 3)); }
    else { const h = G.hero, a = Math.atan2(h.y - 46 - (f.y - 18), h.x - f.x); f.vx = Math.cos(a) * 560; f.vy = Math.sin(a) * 560; f.dir = sgn(f.vx); Snd.s('wing', 1.4); yield* f.mode('atk', .5, () => { f.strike([-16, -34, 16, 0]); if (f.hitX || f.ground) { f.vx *= .5; f.vy = -120; } if (Math.random() < .5) FX.petals(f.x, f.y - 16, 1, [220, 170, 255]); }); yield* f.mode('rest', .55, dt => { f.vx = damp(f.vx, 0, 4, dt); f.vy = damp(f.vy, -120, 4, dt); }); }
  }
};
// an angel buried to the waist, wrapped in her own wings. She strikes the earth and lilies answer under your feet
SPEC.gravebloom = {
  w: 54, h: 66, hp: 84, tears: 30, poise: 46, mass: 1, col: [255, 120, 180], big: 260, depth: 3, stun: 1.2, *ai(f) {
    f.vx = 0; while (!f.sees(620, 300)) { f.m = 'idle'; yield; } f.face(); f.tell(0, -90); yield* f.mode('wind', .75);
    for (let i = 0; i < 3; i++) { Lyc.stalk(G.hero.x + G.hero.vx * .3 + (i - 1) * 60, .62, 170, 30); Snd.s('land', .8); shake(2); yield* f.mode('sing', .42); } yield* f.mode('rest', 1.5);
  }
};

// ---- looks
const lfHair = (c, x, y, r, t, n = 7) => { for (let i = 0; i < n; i++) { const a = -2.9 + i * (3.4 / (n - 1)), e = [x + Math.cos(a) * r, y + Math.sin(a) * r * .9]; const p = [[x - 1, y - r * .75], [x + Math.cos(a) * r * .8, y - r * .55 + Math.sin(a) * r * .35], e, [e[0] + Math.cos(a) * r * .3, e[1] + r * .42 + Math.sin(t * 2 + i)], [e[0] + Math.cos(a) * r * .62, e[1] + r * .34 + Math.sin(t * 2 + i)]]; ribbon(c, p, u => r * .27 * Math.pow(Math.sin(PI * clamp(.14 + u * .86, 0, 1)), .75) + .3, lg(c, x, y - r, x, y + r * .7, LF.hC, LF.hB, LF.hC), LF.ink, 1); } };
Object.assign(SPEC.bloomward, { draw(c, f, t) {
  const w = f.m === 'walk' ? Math.sin(t * 6) : 0, wi = f.m === 'wind' || f.m === 'wind2' ? ease(f.q) : 0, low = f.m === 'wind2' || f.m === 'atk2', at = f.m === 'atk' || f.m === 'atk2' ? easeOut(Math.min(1, f.q * 1.5)) : 0, sing = f.m === 'sing' ? ease(f.q) : 0, b = Math.sin(t * 1.7) * 1.4, ln = -.12 * wi + .2 * at + .05, bow = .42 - sing * .7 - wi * .2;
  Angel.wing(c, -6, -88 + b, -PI / 2 - 1.25 - sing * .5 + Math.sin(t * 1.5) * .04, .35 + sing * .5, 78, -1, { t, lite: 1 }, 4, true); // the withered wing behind
  c.save(); c.translate(0, -50); c.rotate(ln); c.translate(0, 50);
  for (let i = 0; i < 9; i++) { const k = (i / 8 - .5) * 2, sw = Math.sin(t * 1.5 + i) * 3, d = i % 2, p = [[k * 6, -84 + b], [k * 11, -52], [k * 19 + sw * .5 - w * 2, -22], [k * 27 + sw - w * 4 + Math.sign(k) * 5, -3 - d * 5]]; ribbon(c, p, u => 6.4 * (.7 + u * .8) * Math.pow(Math.sin(PI * clamp(.16 + u * .84, 0, 1)), .55) + .3, d ? lg(c, 0, -84, 0, 0, '#a0205c', '#6d2cb0', '#3a1466') : lg(c, 0, -84, 0, 0, '#fdf6ff', '#d2b0ee', '#7a34c0'), LF.ink, 1.1); }
  blob(c, [[-9, -106 + b], [-11, -96 + b], [-6, -76 + b], [7, -76 + b], [10, -94 + b], [8, -106 + b]], lg(c, -11, 0, 10, 0, LF.sk2, LF.sk, LF.sk), LF.ink, 1.2);
  ribbon(c, [[-7, -99 + b], [-13, -84 + b], [2, -80 + b - sing * 22], [9, -85 + b - sing * 30]], u => 3 - u * 1.4, LF.sk2, LF.ink, 1); Lyc.lily(c, 10, -87 + b - sing * 32, 13, -PI / 2 + .3, { t, pal: 0, open: .3 + sing * .7, stamens: 4, noGlow: 1 }); // the lily she carries
  c.save(); c.translate(2, -108 + b); c.rotate(bow); Lyc.halo(c, -4, -36, 17, 5, -.2, t, .25, false); limb(c, [-1, 4], [0, -6], 3, 3, LF.sk, LF.ink, 1, 1);
  blob(c, [[-6, -22], [3, -23], [8, -16], [9, -9], [6, -2], [1, 0], [-5, -6]], lg(c, -6, 0, 9, 0, LF.sk2, LF.sk, LF.sk), LF.ink, 1); // a face without eyes, only the tracks of weeping
  ink(c, [[3, -10], [6, -8.6], [8.4, -10]], 1.4, LF.ink); line(c, [[5, -8.6], [5, -3], [4.4, 3]], '#e01e52', 1.2); lfHair(c, 0, -13, 12, t); Lyc.halo(c, -4, -36, 17, 5, -.2, t, .25, true); c.restore();
  const base = low ? .5 : -1.9, ax = at ? lerp(low ? 1.25 : -2, low ? -.25 : .32, at) : lerp(-2.45 + Math.sin(t * 1.5) * .05 + w * .04, base - (low ? -.75 : .1), wi) - sing * .1;
  Angel.wing(c, 4, -95 + b, ax, at ? 1 : lerp(.12, .8, Math.max(wi, sing * .6)), at ? 168 : lerp(108, 150, wi), at || low ? 1 : ax < -PI / 2 ? -1 : 1, { t, lite: 1 }, 1); // the arm that is a wing
  c.restore();
} });
Object.assign(SPEC.petalwisp, { draw(c, f, t) {
  const b = Math.sin(t * 4) * 3, wi = f.m === 'wind' ? ease(f.q) : 0, at = f.m === 'atk', y = -20 + b, fl = Math.sin(t * 15) * .32, R = 11 + wi * 2;
  for (let i = 0; i < 5; i++) { const a = PI / 2 + (i - 2) * .26, L = 26 + (i % 2) * 9, p = [[0, y + 8], [Math.cos(a) * L * .6 + Math.sin(t * 3 + i) * 3, y + Math.sin(a) * L * .7], [Math.cos(a) * L - (at ? 14 : 0) + Math.sin(t * 3 + i + 1) * 5, y + Math.sin(a) * L]]; line(c, p, LF.ink, 2.6); line(c, p, '#ff7aa8', 1.2); ell(c, p[2][0], p[2][1], 1.9, 2.3, LYC.gold, LF.ink, .7); }
  for (const m of [-1, 1]) { const o = { t, lite: 1 }; Angel.wing(c, m * 6, y + 4, m > 0 ? .55 - fl * .6 - wi * .3 : PI - .55 + fl * .6 + wi * .3, at ? .3 : .8, 34, m, o, 2, m < 0); const th = at ? 2.2 : .95 + fl + wi * -.45; Angel.wing(c, m * 5, y - 4, m > 0 ? -PI / 2 + th : -PI / 2 - th, at ? .3 : 1, 56, m, o, 1, m < 0); }
  Lyc.halo(c, 0, y - 24 - wi * 4, 13, 4, -.15, t, .1, false); Lyc.halo(c, 0, y - 24 - wi * 4, 13, 4, -.15, t, .1, true);
  ell(c, 0, y, R, R, rg(c, -3, y - 4, 1, R, '#ffffff', '#fbeef8', '#c9a4de'), LF.ink, 1.4); for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4; line(c, [[Math.cos(a) * R * .95, y + Math.sin(a) * R * .95], [Math.cos(a + .2) * R * .62, y + Math.sin(a + .2) * R * .62]], 'rgba(214,40,100,.6)', .8); }
  ell(c, 3, y, R * .52, R * .56, rg(c, 3, y, 1, R * .56, '#ff5a92', '#b3123f', '#4a0620'), LF.ink, .8); ell(c, 3.6, y, R * .14, R * (.42 - wi * .2), '#14020a'); ell(c, 1, y - 3, 1.6, 1.4, '#fff');
  const lid = f.m === 'rest' ? .55 : .2 - wi * .15; blob(c, [[-R, y - 1], [-R * .7, y - R * .8], [0, y - R * 1.06], [R * .7, y - R * .8], [R, y - 1], [R * .5, y - R * (1 - lid * 1.5)], [-R * .5, y - R * (1 - lid * 1.5)]], LF.sk2, LF.ink, 1.1);
} });
Object.assign(SPEC.gravebloom, { draw(c, f, t) {
  const o = f.m === 'wind' ? ease(f.q) : f.m === 'sing' ? 1 : f.m === 'idle' ? 0 : .6, slam = f.m === 'sing' ? Math.sin(Math.min(1, f.q * 2) * PI) : 0, b = Math.sin(t * 1.3) * 1.3, w = { t, lite: 1 }, hy = -44 - o * 16 + b + slam * 5;
  Angel.wing(c, 4, -30 + b, lerp(.7, -.75, o), lerp(.3, 1, o), lerp(62, 100, o), 1, w, 2, true); Angel.wing(c, -6, -30 + b, lerp(PI - .7, PI + .75, o), lerp(.3, 1, o), lerp(62, 100, o), -1, w, 3, true);
  blob(c, [[-11, -4], [-10, -20], [-11, hy + 12], [-3, hy + 6], [6, hy + 6], [12, hy + 13], [10, -20], [11, -4]], lg(c, -12, 0, 12, 0, LF.sk2, LF.sk, LF.sk), LF.ink, 1.2); line(c, [[0, hy + 14], [1, -22], [0, -4]], 'rgba(120,80,150,.45)', 1);
  c.save(); c.translate(3, hy); c.rotate(.75 - o * .95); Lyc.halo(c, -5, -34, 16, 5, -.25, t, .4, false); limb(c, [-1, 9], [0, -2], 3.2, 3, LF.sk, LF.ink, 1, 1); blob(c, [[-7, -17], [3, -19], [9, -12], [10, -4], [7, 3], [1, 5], [-5, -1]], lg(c, -7, 0, 9, 0, LF.sk2, LF.sk, LF.sk), LF.ink, 1);
  if (o > .3) { ell(c, 5, -4, 3.4, 4.2 * o, '#24000c', LF.ink, .8); ell(c, 5.4, -4, 1.3, 2.2 * o, '#ff2d62'); line(c, [[5, 0], [5.4, 5], [4.6, 11]], '#e01e52', 1.4); } lfHair(c, 0, -9, 13, t); Lyc.halo(c, -5, -34, 16, 5, -.25, t, .4, true); c.restore();
  for (const s of [-1, 1]) { const hx = s * lerp(18, 34, o), y = lerp(-3, -40, o * (1 - slam)) - (o ? 0 : 0); ribbon(c, [[s * 9, hy + 15], [s * lerp(22, 32, o), lerp(-22, -36, o)], [hx, y]], u => 3.6 - u * 1.4, s < 0 ? LF.sk2 : LF.sk, LF.ink, 1.1); for (let i = 0; i < 4; i++) { const a = PI / 2 + (i - 1.5) * .42 - s * .35; ribbon(c, [[hx, y], [hx + Math.cos(a) * 6, y + Math.sin(a) * 6], [hx + Math.cos(a) * 11, y + Math.sin(a) * 11]], u => 1.6 * (1 - u * .7) + .3, LF.sk, LF.ink, .8); } }
  if (o < .95) { c.save(); c.globalAlpha *= 1 - o; Angel.wing(c, 14, -52 + b, 1.95, .5, 66, -1, w, 1); Angel.wing(c, -14, -52 + b, PI - 1.95, .5, 66, 1, w, 5); c.restore(); } // asleep: wrapped in her wings
  for (let i = 0; i < 6; i++) Lyc.lily(c, -30 + i * 12, -1 - (i % 2) * 6, 9 + (i % 3) * 2, -PI / 2 + (i - 2.5) * .2, { t: t + i, pal: i % 3 ? 0 : 3, stamens: 4, noGlow: 1 });
} });
Object.assign(AURA, { bloomward: [4, -146, 60, .35], petalwisp: [0, -22, 58, .45], gravebloom: [0, -70, 60, .3] });
