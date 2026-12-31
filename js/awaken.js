'use strict';
// ---------- THE AWAKENED (idea 23): three great ones, already beaten, fought again with the eye open behind them ----------
// Loaded last. Built on the rematches (js/rematch.js) and so on the ordeals: she goes in with her own life, gifts and relics, and nothing of the journey is lost if she falls.
// Way in: the shut eye left in their arena. It opens once the Unborn Eye has fallen. Flags: aw_<id> = beaten awake, its power is awakened; awsaid_<id>, toldAwake = words already heard.
// Their drawings are not touched: only light, moves and time. The great eye tells the truth: wide open it is dangerous, shut the great one is blind and every wound counts x BLIND.
const Awaken = {
  BLIND: 1.35, KEY: 'unborn', on: null, // on: the fight going on { f, t, open, want, look, lum, dark, haz: [] }
  IDS: ['osmund', 'maelis', 'vulcar'],
  OF: {
    osmund: { hp: 3900, poise: 400, mat: 'pale', he: 'he is', name: 'Osmund Awake', title: 'He Will Not Lie Down Again', say: 'Curfew is over. Nobody goes back in the box.', shut: ['A lid of cold skin, shut over nothing, where Osmund put his spade down.'], open: ['Osmund fell here. What was looking through him did not.', 'His hands are asleep. The eye behind him is not, and it remembers how to dig.'], gift: 'Three more bells answer the first, each on whoever is nearest.' },
    maelis: { hp: 4100, poise: 400, mat: 'lily', he: 'she is', name: 'Maelis Awake', title: 'The Dance Has Started Over', say: 'You came back. Nobody ever comes back.', shut: ['A shut eye among the petals. Its lashes are thorns.'], open: ['The bride is gone. The eye that watched her wait is still waiting.', 'It has learned every step. It would like to be asked.'], gift: 'When the briars close, five red cuts open in the air above them.' },
    vulcar: { hp: 4800, poise: 540, mat: 'fire', he: 'he is', name: 'Vulcar Awake', title: 'He Has Counted Again', say: 'THEN THAT WAS NOT THE LAST.', shut: ['An eye shut tight in the ash. It is still warm.'], open: ['He counted eleven thousand and one, and lay down.', 'The eye behind the furnace has counted again. It finds one missing.'], gift: 'The blade of fire leaves a line behind it, and the line goes up all at once.' },
  },
  has: b => !!G.flags['aw_' + b],
  ready: b => !!G.flags['boss_' + b] && !!G.flags['boss_' + Awaken.KEY],
  duel(b) { return Object.assign(Rematch.duel(b), { id: 'awake_' + b, name: this.OF[b].name, awake: b }); },
  start(b) {
    if (G.ord || G.trans || !this.ready(b)) return false; const f = Rematch.free; Rematch.free = () => true; try { if (!Rematch.start(b)) return false; } finally { Rematch.free = f; }
    G.trans.go = () => { Ord.start(this.duel(b), { form: G.hero.form === 'angel' ? 'angel' : 'auren' }); G.fade = 1; }; return true;
  },
};
{
  const { kick, lum, base, seg01, wound, at, nearest } = PowerFX.kit, X = GLFX, K = () => Trial.k.bwind || 1, gy = () => (G.room.h - FLOOR) * T;
  // how far she is from a line through (ax, ay)
  const near = (ax, ay, a) => { const h = G.hero, s = Math.sin(a), k = Math.cos(a); let m = 1e9; for (const o of [18, 48, 80]) m = Math.min(m, Math.abs((h.x - ax) * s - (h.y - o - ay) * k)); return m; };
  const wounds = (d, o) => G.hero.hurt(1, d || 1, o);

  // ================= what the eye does to the room. A red hair of light = it is about to; the great one's own matter = now =================
  // each: { t, d: delay, end, up(), under(), over(c) }. All of them are laid in one go; everything pointed goes in under(), behind Auren
  const put = z => { const A = Awaken.on; if (A) A.haz.push(Object.assign({ t: 0, sd: rnd(90) | 0, mat: A.mat }, z)); return z; };
  // a line across the whole room (from: it starts at the great one and goes one way)
  const line = (x, y, a, d, o = {}) => {
    d *= K(); const hold = o.hold || .1, L = o.len || 1500, w = o.w || 24, cx = x + (o.from ? Math.cos(a) * L / 2 : 0), cy = y + (o.from ? Math.sin(a) * L / 2 : 0);
    return put({ d, end: d + hold + .42,
      up() { if (this.t < d || this.t > d + hold) return; if (!this.hit) { this.hit = 1; Snd.s('slash2', .75); shake(7); } const h = G.hero; if (near(x, y, a) < w && (!o.from || (h.x - x) * Math.cos(a) > 0)) wounds(sgn(h.x - x)); },
      under() {
        const t = this.t, z = t - d; if (z < 0) { const q = t / d; X.add('cut', cx, cy, L / 2, 9 + 9 * q, a, .13, t, this.sd, 'moon', .35 + 1.1 * q * q); if (w > 30) X.add('beam', cx, cy, L / 2, w * 1.3, a, .5, t, this.sd, 'moon', .16 + .2 * q); return; }
        const q = z < hold ? .06 : .06 + (z - hold) / .46; X.add('beam', cx, cy, L / 2, w * 3.4, a, q, z, this.sd, this.mat, 1.5); X.add('cut', cx, cy, L / 2, w * 1.5, a, .12 + z, z, this.sd, 'bone', 1.7 * (1 - seg01(z, hold, hold + .25)));
      },
      over() { const z = this.t - d; if (z < 0) return; const sx = clamp(G.hero.x, cx - L / 2, cx + L / 2); X.sparks({ x: sx, y: Math.abs(Math.cos(a)) > .3 ? y + (sx - x) * Math.tan(a) : y, t: z, n: 26, v: 900, g: 700, size: 4.5, life: .6, mat: this.mat, type: 0, seed: this.sd, drag: 3, spread: 240 }); } });
  };
  // it comes out of the floor
  const column = (x, d, o = {}) => {
    d *= K(); const w = o.w || 40, H = o.H || 300, y = gy(); if (x < arena()[0] - 30 || x > arena()[1] + 30) return;
    return put({ d, end: d + .62,
      up() { if (this.t < d) return; if (!this.hit) { this.hit = 1; if (!o.quiet) Snd.s(this.mat === 'fire' ? 'fire' : 'break', .8); shake(o.quiet ? 3 : 6); } if (this.t < d + .26 && overlap({ x0: x - w, x1: x + w, y0: y - H * 1.25, y1: y }, heroBox())) wounds(sgn(G.hero.x - x)); },
      under() {
        const t = this.t, z = t - d; if (z < 0) { const q = t / d; X.add('flare', x, y - 4, w * (2.4 - q), 20, 0, .12, t, this.sd, 'moon', .5 + 1.1 * q); X.add('cut', x, y - H * .6 * q, H * .6 * q + 6, 12, PI / 2, .13, t, this.sd, 'moon', .3 + .9 * q * q); return; }
        X.add('pillar', x, y - H + 26, w * 3.1, H, 0, .02 + z / .62, z, this.sd, this.mat, 1.5); X.add('flare', x, y - 16, w * 5, 60, 0, z / .3, z, this.sd, this.mat, 1); if (!o.quiet) X.add('smoke', x, y - 24, w * 3.4, 70, 0, z / .62, z, this.sd, this.mat, .8, .6);
      } });
  };
  // a blade that runs along the ground. It names itself, so it can be turned or cut
  const runner = (x, d, sp = 520) => {
    const y = gy(), H = 64, s = { x, y: y - 34, r: 26, vx: d * sp, vy: 0, t: 0, life: 2.6, foe: true, cut: true, col: Awaken.on ? Awaken.on.f.col : RED, run: { sd: rnd(90) | 0, mat: Awaken.on ? Awaken.on.mat : 'pale', d, H }, draw() { },
      up(s, dt) { s.x += s.vx * dt; if (blockedAt(s.x + d * 14, y - 20, { foe: true })) s.gone = true; if (overlap({ x0: s.x - 20, x1: s.x + 20, y0: y - H, y1: y }, heroBox()) && wounds(d, { shot: s })) s.gone = true; } }; G.shots.push(s); return s;
  };
  // a blow around a point: she must not be there
  const blast = (x, y, R, d) => {
    d *= K(); return put({ d, end: d + .95,
      up() { if (this.t < d || this.hit) return; this.hit = 1; const big = R > 260, h = G.hero; Snd.s('slam'); Snd.s('hitbig', .7); kick(x, y, big ? .16 : .08, '#ff5040', 1); shake(big ? 26 : 14); FX.dust(x, gy(), 18); if (Math.hypot(h.x - x, h.y - 48 - y) < R + 10) wounds(sgn(h.x - x)); },
      under() {
        const t = this.t, z = t - d; if (z < 0) { const q = t / d; X.add('rays', x, y, R, R, t * .7, .3, t, this.sd, 'moon', .2 + .7 * q); const u = R / .863, v = u * (2.1 - 1.1 * q); X.add('ring', x, y, u, u, 0, .55, t, this.sd, 'moon', 2 + 3 * q); X.add('ring', x, y, v, v, 0, .55, t, this.sd + 3, 'bone', 3 * q); X.add('smoke', x, gy() - 24, R * 1.1, 60, 0, .4, t, this.sd, 'moon', .6 * q, .5); X.add('flare', x, y, R * (1.2 - q), 40, t * 2, .1, t, this.sd, 'moon', 1.2 * q); return; }
        X.add('rays', x, y, R * 2.4, R * 2, this.sd, z / .8, z, this.sd, 'moon', 1); X.add('burst', x, y, R * 1.35, R * 1.25, this.sd, z / .95, z, this.sd, this.mat, 1.35); X.add('ring', x, y, R * 1.5, R * 1.4, 0, z / .6, z, this.sd, this.mat, 1.1); X.add('smoke', x, gy() - 40, R * 1.5, R * .5, 0, z / .95, z, this.sd, this.mat, 1, .8);
      },
      over(c) { const z = this.t - d; if (z < 0) return; X.sparks({ x, y, t: z, n: 120, v: R * 5, g: 900, size: 6, life: .95, mat: this.mat, type: 0, seed: this.sd, drag: 2.8, spread: 40 }); if (z < .3) X.ripple(c, x, y, 30 + R * 4 * z, 110, .1 * (1 - z / .3)); } });
  };
  // a slow ring that goes out from the great one: roll through it
  const pulse = (x, y, R, len = 1.5) => put({ d: 0, end: len,
    up() { const q = this.t / len, r = R * (.1 + .84 * (1 - Math.pow(1 - q, 3))), h = G.hero, D = Math.hypot(h.x - x, clamp(y, h.y - 80, h.y - 8) - y); if (q > .05 && q < .7 && Math.abs(D - r) < 14) wounds(sgn(h.x - x)); },
    under() { X.add('ring', x, y, R, R, 0, this.t / len, this.t, this.sd, this.mat, 2); X.add('ring', x, y, R * .99, R * .99, 0, this.t / len, this.t, this.sd, 'moon', 1.3); } });
  Awaken.make = { line, column, runner, blast, pulse, put };

  // ================= the room of the eye: one thing that holds all the light of the fight =================
  const stage = A => {
    const f = A.f, s = base(G.hero, 'awake', 1e9, { col: [255, 90, 80] }), chest = () => f.y - f.h * .55; s.dim = () => .34 * A.lum + .3 * A.dk; s.hasUnder = () => true; s.up = () => { s.x = f.x; s.y = f.y - 90; }; s.up();
    s.under = c => {
      const t = A.t, y = gy(), ex = G.room.w * T / 2, ey = y - 315, o = clamp(A.open, .012, .995), fy = chest(), al = f.alpha === undefined ? 1 : f.alpha;
      const z = t - A.burst; if (z < 1.3) { X.add('rays', f.x, fy, 1100, 900, 3, z / 1.1, z, 3, 'moon', 1.2); X.add('burst', f.x, fy, 760, 640, 3, z / 1.3, z, 3, 'moon', 1); X.add('ring', f.x, fy, 1000, 800, 0, z / .9, z, 3, 'moon', 1.2); }
      X.add('rays', ex, ey, 880, 560, .1, .35, t, 7, 'moon', (.18 + .3 * o) * A.lum); X.add('eye', ex, ey, 540, 268, Math.sin(t * .5) * .012, o, t, A.look, 'moon', (.52 + .45 * A.flash) * A.lum); if (z < .8) X.add('burst', f.x, fy, 330, 300, 9, z / .8, z, 9, A.mat, 1.1);
      if (!f.dead && A.lum > .3) { const b = f.down ? 2 : 1, n = t / 1.3 | 0; X.add('rays', f.x, fy, 270 * b, 250 * b, t * .25, .3, t, 21, 'moon', (A.blind ? .16 : .5) * b * al); X.add('flare', f.x, fy, 210 * b, 34, 0, .16, t, 4, A.mat, .5 * b * al); X.sparks({ x: f.x, y: fy + 40, t: t % 1.3, n: 26, v: 130, g: -190, size: 4.2, life: 1.3, mat: A.mat, type: 4, seed: 5 + n, drag: 1.5, spread: f.w * .7 }); }
      for (const q of G.shots) if (q.run && !q.gone) { const { sd, mat, d, H } = q.run; X.add('slash', q.x - d * 8, y - H * .62, 96, H * 1.25, d > 0 ? 0 : PI, .2 + .1 * Math.sin(q.t * 9), q.t, sd, mat, 1.5); X.add('smoke', q.x - d * 60, y - 20, 90, 34, 0, .25, q.t, sd, mat, .8, .7); X.sparks({ x: q.x, y: y - 8, t: q.t % .3, n: 9, v: 420, g: 900, size: 3.6, life: .3, mat, type: 0, seed: sd + (q.t / .3 | 0), a0: -2.6, a1: -.5, drag: 2, spread: 12 }); }
      for (const q of A.haz) q.under && q.under(c);
      X.flush(c);
    };
    s.draw = c => { for (const z of A.haz) z.over && z.over(c); const z = A.t - A.burst, fy = chest(); if (z < 1.2) X.sparks({ x: f.x, y: fy, t: z, n: 200, v: 1900, g: 300, size: 6, life: 1.2, mat: 'moon', type: 0, seed: 8, drag: 2.4, spread: 60 }); if (z < .45) X.ripple(c, f.x, fy, 40 + 1900 * z, 170, .16 * (1 - z / .45)); X.flush(c); }; return s;
  };

  // ================= the great ones =================
  const quiet = A => { A.haz = A.haz.filter(z => z.t >= z.d); for (const s of G.shots) if (s.run) s.gone = true; };
  // the eye shuts: the great one is blind, and this is the time to wound it
  const blind = function* (f, A, t, pose) { A.want = .03; A.blind = 1; Snd.s('gazeoff'); let e = 0; f.m = pose; f.q = 0; t *= Trial.k.brest || 1; while (e < t) { const dt = yield; e += dt; f.vx = damp(f.vx, 0, 10, dt); f.q = Math.min(1, e / t); } A.blind = 0; A.want = .8; Snd.s('gaze'); };
  const go = function* (f, to, sp, most = .8) { let e = 0; f.m = 'walk'; while (Math.abs(f.hd) > to && e < most) { const dt = yield; e += dt; f.face(); f.vx = f.dir * sp; } f.vx = 0; f.face(); };
  const mids = () => { const [a, b] = arena(); return (a + b) / 2; };
  const cut = function* (f, w, a, tw, ta, box, sp) { f.face(); f.tell(20, -110); yield* f.mode(w, tw); f.vx = f.dir * sp; Snd.s('heavy', .8); yield* f.mode(a, ta, () => f.strike(box)); f.vx = 0; };
  const MOVES = {
    osmund: {
      // the bell counts, and does not count evenly
      *knell(f) {
        f.face(); f.tell(10, -160); yield* f.mode('toll', .45);
        for (const [i, w] of [.46, .46, .84, .3, .3].entries()) { Snd.s('bell', .62 + i * .05); const x = inArena(G.hero.x + G.hero.vx * .2); column(x, .6, { w: 46, H: 330 }); if (i === 2) for (const o of [-150, 150]) column(x + o, .6, { w: 34, H: 260, quiet: 1 }); yield* f.mode('toll', w); }
        yield* go(f, 170, 330, .5); yield* cut(f, 'wSweep', 'sweep', .4, .24, [0, -96, 188, -8], 340); yield* f.mode('rest', .75);
      },
      // every grave in the yard, one after the other, except two. Then back
      *rows(f) {
        f.face(); f.tell(0, -190); yield* f.mode('wSlam', .55); Snd.s('slam'); shake(10); f.m = 'slam'; const [a, b] = arena(), n = Math.floor((b - a) / 104), i0 = Math.round((G.hero.x - a) / 104); let g = clamp(i0 + (rnd() < .5 ? -2 : 2), 1, n - 2);
        for (let k = 0; k < 2; k++) { for (let i = 0; i <= n; i++) { const j = k ? n - i : i; if (j !== g && j !== g + 1) column(a + 104 * j, .82, { w: 40, H: 290, quiet: i % 3 }); yield* f.wait(.05); } g = clamp(g + (g > n / 2 ? -3 : 3), 1, n - 2); yield* f.mode('toll', .55); } yield* f.mode('rest', .8);
      },
      *great(f, A) {
        f.tell(0, -190); yield* f.mode('crouch', .4); yield* leap(f, mids(), 300, .65); blast(f.x, f.floor - 40, 190, .01); A.dark = 1; Snd.s('bell', .5); yield* f.mode('toll', .7);
        for (let i = 0; i < 4; i++) { f.tell(0, -190); yield* f.mode('crouch', i === 2 ? .62 : .32); Snd.s('jump', .5); const x = inArena(G.hero.x); blast(x, f.floor - 40, 150, .56 / K()); yield* leap(f, x, 270, .56); for (const d of [-1, 1]) runner(f.x + d * 50, d, 560); yield* f.mode('land', .2); }
        yield* f.mode('crouch', .35); yield* leap(f, mids(), 320, .6); Snd.s('bell', .4); blast(f.x, f.floor - 70, 400, 1.25); yield* f.mode('toll', 1.3); A.dark = 0; yield* blind(f, A, 2.9, 'land');
      },
    },
    maelis: {
      // red thread through wherever she stands
      *needle(f, A) {
        f.face(); f.tell(0, -170); yield* f.mode('wFan', .4); const n = A.last ? 8 : 6; let s = rnd() < .5 ? -1 : 1;
        for (let i = 0; i < n; i++) { const h = G.hero; line(h.x + h.vx * .12, h.y - 50, s * rnd(.2, 1.15), .64); s = -s; Snd.s('ready', .8 + i * .08); yield* f.mode('fan', i === 3 ? .5 : .25); }
        yield* f.mode('fan', .3); for (let i = 0; i < 2; i++) yield* cut(f, 'wLunge', 'lunge', i ? .3 : .42, .22, [0, -126, 132, -64], 1000); yield* f.mode('rest', .8);
      },
      // she crosses the hall twice, and the floor remembers where she stepped
      *veil(f) {
        for (let k = 0; k < 2; k++) {
          f.tell(0, -170); yield* f.mode('wFan', k ? .32 : .45); const to = BM.far(f.x), d = f.dir = sgn(to - f.x); let nx = f.x + d * 90; Snd.s('scream', 1.2);
          yield* glide(f, to, f.floor, .92, () => { f.m = 'spin'; f.strike([-92, -110, 92, -6]); while ((f.x - nx) * d > 0) { column(nx, .5, { w: 32, H: 230, quiet: 1 }); nx += d * 128; } });
          f.dir = -d; for (let i = 0; i < 2; i++) { runner(f.x - d * 60, -d, 640 - i * 130); yield* f.mode('fan', .3); }
        } yield* f.mode('rest', .8);
      },
      *great(f, A) {
        f.tell(0, -170); yield* f.mode('crouch', .35); yield* glide(f, mids(), f.floor - 330, .5); A.dark = 1; Snd.s('scream', .7); const up = f.floor - 330;
        for (let k = 0; k < 3; k++) {
          const h = G.hero, a0 = k * .39 + .2, x = h.x, y = h.y - 50; for (let i = 0; i < 4; i++) line(x, y, a0 + i * PI / 4, .86, { w: 20 }); Snd.s('charge', 1.2); let e = 0; f.m = 'hang'; f.noclip = true; while (e < .98 * K()) { e += yield; f.vx = f.vy = 0; f.y = up; }
          f.tell(0, 0); const tx = inArena(G.hero.x); blast(tx, f.floor - 40, 150, .42 / K()); yield* glide(f, tx, up, .3); yield* glide(f, tx, f.floor, .12, () => f.strike([-44, -60, 44, 10])); if (k < 2) { yield* f.mode('land', .24); yield* glide(f, inArena(f.x + (f.x < mids() ? 200 : -200)), up, .34); }
        } for (const d of [-1, 1]) runner(f.x + d * 40, d, 600); A.dark = 0; f.noclip = false; yield* blind(f, A, 2.8, 'land');
      },
    },
    vulcar: {
      // the furnace door: low or high. Over one, under the other
      *breath(f, A) {
        yield* go(f, 420, 260, .4); f.tell(30, -90); yield* f.mode('crouch', .4); let p = -1;
        for (let i = 0; i < (A.last ? 4 : 3); i++) { f.face(); let hi = rnd() < .45 ? 1 : 0; if (hi === p && i > 1) hi = 1 - hi; p = hi; Snd.s(hi ? 'ready' : 'warn'); line(f.x + f.dir * 40, f.floor - (hi ? 176 : 26), f.dir > 0 ? 0 : PI, .68, { from: 1, w: hi ? 62 : 32, hold: .24, len: 1700 }); yield* f.mode('open', 1.02 * K()); } yield* f.mode('rest', .85);
      },
      // half the floor, then the other half
      *forge(f, A) {
        f.face(); f.tell(0, -190); yield* f.mode('wSlam', .55); slamAt(f.x + f.dir * 130, f.floor, 88, f.col); const [a, b] = arena(), S = 112, n = Math.floor((b - a) / S);
        for (let k = 0; k < (A.last ? 4 : 3); k++) { for (let i = 0; i <= n; i++) if ((i + k) % 2) column(a + 40 + i * S, .72, { w: 36, H: 270, quiet: i % 4 }); Snd.s('charge'); yield* f.mode('slam', .66 * K()); }
        f.face(); f.tell(0, -190); yield* f.mode('wSlam', .45); slamAt(f.x + f.dir * 130, f.floor, 100, f.col); for (const d of [-1, 1]) runner(f.x + f.dir * 130, d, 620); yield* f.mode('slam', .2, () => f.strike([0, -180, 190, 0])); yield* f.mode('rest', .9);
      },
      // one, and two
      *great(f, A) {
        f.tell(0, -120); yield* f.mode('crouch', .35); yield* leap(f, mids(), 320, .7); slamAt(f.x, f.floor, 130, f.col); A.dark = 1; Snd.s('charge', .6); Snd.s('roar', .7); const R = 350, D = 1.75 * K(); blast(f.x, f.floor - 80, R, 1.75); let e = 0; f.m = 'open';
        while (e < D) { const dt = yield; e += dt; const h = G.hero; if (h.state !== 'dodge' && h.state !== 'dead') moveBody(h, sgn(f.x - h.x) * 170 * dt, 0); if (rnd() < .7) FX.add({ k: 'mote', x: h.x + rnd(-90, 90), y: h.y - rnd(120), vx: sgn(f.x - h.x) * 420, vy: 0, life: .45, s: 2.6, col: f.col }); }
        const [a, b] = arena(); for (const x of [a + 30, a + 130, b - 130, b - 30]) column(x, .7, { w: 40, H: 320 }); pulse(f.x, f.floor - 60, 900, 1.5); yield* f.mode('open', .55); blast(f.x, f.floor - 80, R * .86, .95); yield* f.mode('open', 1.1 * K()); A.dark = 0; yield* blind(f, A, 3.1, 'open');
      },
    },
  };
  Awaken.MOVES = MOVES;
  const wake = function* (f, A, t) { A.flash = 1; f.ghost = true; f.m = 'roar'; f.vx = f.vy = 0; Snd.s('roar', .75); shake(18); A.burst = A.t; kick(f.x, f.y - f.h * .5, .14, '#ff4038', 1); yield* f.wait(t); f.ghost = false; };
  const brain = function* () {
    const f = this, A = Awaken.on, M = MOVES[f.id], O = BOSSMOVES[f.id], own = Object.keys(M).filter(k => k !== 'great'), any = L => L[Math.floor(Math.random() * L.length)]; f.vx = 0;
    if (!A.begun) { A.begun = 1; f.ghost = true; f.m = 'roar'; G.hero.inv = Math.max(G.hero.inv, 2.8); A.want = .1; A.dark = .9; Snd.heart(); yield* f.wait(1.15); Snd.heart(); yield* f.wait(.35); G.bossCard = null; A.want = .85; Snd.s('gaze'); A.say = 3.4; yield* wake(f, A, 1); A.dark = 0; }
    while (true) {
      const q = f.hp / f.max; if (!A.g1 && q < .66 || !A.g2 && q < .33) { if (A.g1) { A.g2 = A.last = 1; f.phase = 3; } A.g1 = 1; quiet(A); A.want = 1; f.moveN = 'awake:great'; yield* wake(f, A, .75); yield* M.great(f, A); yield 0; continue; }
      A.want = .8; const r = Math.random(); A.turn = (A.turn || 0) + 1;
      if (A.turn === 1 || r < .5) { const n = A.lastN = any(own.filter(k => k !== A.lastN)); f.moveN = 'awake:' + n; yield* go(f, 360, 300, .5); yield* M[n](f, A); }
      else if (r < .7) { const n = any(Object.keys(O).filter(k => O[k][1] < 3 && k !== f.last)); f.last = f.moveN = n; f.face(); yield* O[n][3](f); }
      else { f.moveN = ''; yield* f.s.ai(f); }
      yield 0;
    }
  };
  const sb = spawnBoss; spawnBoss = function (id, x, y) {
    const f = sb.apply(this, arguments), b = G.ord && G.ord.o.awake; if (!b || b !== id) return f; const O = Awaken.OF[b]; // ideas 24, 25 and 80 to 82 (it adapts, it remembers, its rank) can change O or MOVES before this line
    f.hp = f.max = Math.round(O.hp * Trial.k.boss[0] / 1.35); f.poise = f.poiseMax = O.poise; f.phase = 2; f.awk = 1; f.brain = brain;
    const A = Awaken.on = { f, b, mat: O.mat, t: 0, open: .012, want: .012, look: 0, lum: 0, dark: 0, dk: 0, flash: 0, burst: -9, haz: [], say: 0 }; A.shot = stage(A);
    const hu = f.hurt; f.hurt = function (d, dir, o) { const p = this.poiseMax, r = hu.call(this, A.blind ? d * Awaken.BLIND : d, dir, o); if (this.poiseMax > p) { quiet(A); A.dark = A.blind = 0; A.want = .3; this.poiseMax = this.poise = p; } return r; };
    const di = f.die; f.die = function () { if (this.down) return; A.haz = []; A.dark = A.blind = 0; A.want = .012; A.flash = 1; A.burst = A.t; const sl = FX.slash; FX.slash = () => { }; try { di.apply(this, arguments); } finally { FX.slash = sl; } kick(this.x, this.y - this.h * .5, .22, '#ff3040', 1); }; return f;
  };
  const sB = startBoss; startBoss = function (f) { sB(f); if (f.awk && G.bossCard) { G.bossCard.name = Awaken.OF[f.id].name; G.bossCard.title = Awaken.OF[f.id].title; } };
  // the time of the eye
  let wait = 0; const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); const A = Awaken.on; if (A && A.f.awake) { A.t += dt; A.open = damp(A.open, A.want * (Math.sin(A.t * .9) > .996 ? .1 : 1), 5, dt); A.look = damp(A.look, clamp((G.hero.x - G.room.w * T / 2) / 420, -1, 1), 4, dt); A.dk = damp(A.dk, A.dark, 4, dt); A.lum = damp(A.lum, 1, 2.5, dt); A.flash = Math.max(0, A.flash - dt * 1.4); A.say = Math.max(0, A.say - dt); if (!G.shots.includes(A.shot)) G.shots.push(A.shot); }
    const F = G.flags; if (!F.toldAwake && !G.ord && F['boss_' + Awaken.KEY] && G.state === 'play' && !G.boss && !G.scene && !G.dlg && !G.trans && !G.later && G.hero.state === 'move' && Awaken.IDS.some(Awaken.ready) && (wait += dt) > 6) { F.toldAwake = 1; toast('Three eyes have opened, where Osmund, Maelis and Vulcar fell'); }
  };
  const us = updateShots; updateShots = function (dt) { us(dt); const A = Awaken.on; if (!A) return; for (const z of A.haz) { z.t += dt; if (G.hero.state !== 'dead') z.up(); } A.haz = A.haz.filter(z => z.t < z.end); };
  const lr = loadRoom; loadRoom = function (id) { Awaken.on = null; const r = lr.apply(this, arguments); if (!G.ord) for (const [t, x, y, b] of ROOMS[id].O || []) if (t === 'boss' && Awaken.OF[b] && G.flags['boss_' + b]) mark(b, (x + .5) * T, y * T); return r; };
  // its own name on the bar and in the hall
  const hd = drawHUD; drawHUD = function (c, dt) {
    const A = Awaken.on; if (!A) return hd(c, dt); const I = BOSS_INFO[A.b], O = Awaken.OF[A.b]; BOSS_INFO[A.b] = { ...I, name: O.name, title: O.title }; try { hd(c, dt); } finally { BOSS_INFO[A.b] = I; }
    if (A.say > 0) { c.save(); c.globalAlpha = clamp(Math.min(A.say, (3.4 - A.say) * 3), 0, 1); text(c, `"${O.say}"`, VW / 2, VH - 152, 27, '#f0e4e0', 'center', { it: 1 }); c.restore(); } else if (A.blind) text(c, 'The eye is shut. Strike now', VW / 2, VH - 152, 23, '#ffd9d0', 'center', { it: 1 });
  };

  // ================= won: straight back to where she stood, and the gift =================
  const up = update; update = function (dt) {
    const S = G.ord; if (!(S && S.o.awake && S.end && S.end.won && S.end.t > 1.3)) return up(dt); const b = S.o.awake; Ord.leave(); const F = G.flags, first = !F['aw_' + b]; F['aw_' + b] = 1; Save.write();
    if (first) G.later = { t: 1.3, fn: () => { G.award = { t: 0, id: 'aw_' + b }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); } }; else toast(`${Awaken.OF[b].name} has fallen again`);
  };
  for (const b of Awaken.IDS) {
    const P = POWERS[b], plain = P.text, g = Awaken.OF[b].gift; Object.defineProperty(P, 'text', { enumerable: true, configurable: true, get: () => Awaken.has(b) ? `${plain} Awakened: ${g[0].toLowerCase() + g.slice(1)}` : plain });
    Object.defineProperty(ABILITIES, 'aw_' + b, { enumerable: false, value: [P.name + ', Awakened', g, () => Powers.slot(1) === b ? `${keyName('power')}  use it alone, for the same blood` : Powers.slot(2) === b ? `${keyName('up')} + ${keyName('power')}  use it alone, for the same blood` : `Rest at an Eye and press ${keyName('power')} to carry it`] });
  }
  const da = drawAward; drawAward = function (c) { da(c); const a = G.award; if (!a || !/^aw_/.test(a.id)) return; const q = ease(clamp(a.t * 1.6, 0, 1)); PowerFX.icon(c, a.id.slice(3), VW / 2, 226, 118 * (.8 + .2 * q), q); Dk.caps(c, 'The eye behind it is yours', VW / 2, 390, 15, `rgba(224,96,106,${q})`, 'center', 5); };
  const pb = Plus.begin; Plus.begin = function (slot, d) { const r = pb.apply(this, arguments); for (const k in d.flags) if (/^aw_/.test(k)) G.flags[k] = d.flags[k]; Save.write(); return r; };

  // ================= the awakened powers: a second wave, when the power is used alone and not in a fusion =================
  const GIFT = Awaken.GIFT = {
    osmund(s, h) {
      const L = []; Snd.s('bell', .8); s.up = () => { for (let i = 0; i < 3; i++) if (at(s, .95 + i * .24)) { const f = nearest(h.x, h.y - 60, 620), x = f ? f.x : h.x + h.dir * (150 + i * 130), y = PowerFX.floorAt(x, f ? f.y : h.y) || h.y; L.push({ x, y, t0: s.t, sd: i * 7 + 2 }); Snd.s('bell', .9 + i * .15); shake(8); wound(s, { x0: x - 74, x1: x + 74, y0: y - 330, y1: y + 6 }, 13, { heavy: true, slow: 1.5 }, 'b' + i); } };
      s.under = c => { for (const q of L) { const z = s.t - q.t0; X.add('pillar', q.x, q.y - 330, 250, 360, 0, .02 + z / .75, z, q.sd, 'pale', 1.6); X.add('flare', q.x, q.y - 30, 420, 90, 0, z / .35, z, q.sd, 'pale', 1.3); X.add('ring', q.x, q.y - 20, 260, 70, 0, z / .5, z, q.sd, 'moon', 1.4); X.add('burst', q.x, q.y - 30, 170, 130, q.sd, z / .7, z, q.sd, 'pale', 1.1); X.add('smoke', q.x, q.y - 20, 190, 70, 0, z / .8, z, q.sd, 'pale', 1, .7); } X.flush(c); };
    },
    maelis(s, h) {
      const d = h.dir, x0 = h.x + d * 330, y0 = h.y - 70, L = [-.75, .5, -.2, 1.05, .1]; s.up = () => { L.forEach((a, i) => { if (at(s, .5 + i * .07)) { Snd.s('slash2', 1 + i * .12); shake(5); wound(s, { x0: x0 - 280, x1: x0 + 280, y0: y0 - 110, y1: y0 + 70 }, 8, { mark: 1.5 }, 'c' + i); } }); };
      s.under = c => { L.forEach((a, i) => { const z = s.t - .5 - i * .07; if (z < 0) return; X.add('cut', x0, y0 + (i % 2 ? 12 : -12), 400, 34, a * d, .1 + z * .9, z, i * 5, i % 2 ? 'bone' : 'moon', 1.9); X.add('beam', x0, y0, 400, 70, a * d, z / .45, z, i * 5, 'lily', 1.2); }); const z = s.t - .82; X.add('ring', x0, y0, 420, 300, 0, z / .6, z, 4, 'lily', 1.8); X.add('flare', x0, y0, 620, 120, 0, z / .4, z, 4, 'lily', 1.6); X.add('rays', x0, y0, 560, 460, 4, z / .7, z, 4, 'moon', 1); X.flush(c); };
    },
    vulcar(s, h) {
      const d = h.dir, L = []; for (let i = 0; i < 7; i++) { const x = h.x + d * (110 + i * 92), y = PowerFX.floorAt(x, h.y - 30, 260); if (y === null) break; L.push([x, y]); }
      s.up = () => { if (at(s, .72)) { Snd.s('fire'); Snd.s('slam'); kick(h.x + d * 300, h.y - 60, .08, '#ff8a40', 1); shake(16); for (const [x, y] of L) wound(s, { x0: x - 50, x1: x + 50, y0: y - 280, y1: y + 4 }, 30, { heavy: true, burn: 2.5 }, 'line'); } };
      s.under = c => { const z = s.t - .72; L.forEach(([x, y], i) => { if (z < 0) X.add('flare', x, y - 6, 90, 20, 0, .12, s.t, i, 'fire', .4 + s.t); else { X.add('pillar', x, y - 250, 120, 280, 0, .02 + z / .85, z, i * 3, 'fire', 1.4); if (i % 2) X.add('smoke', x, y - 30, 170, 70, 0, z, z, i, 'fire', 1, .7); } }); X.flush(c); };
    },
  };
  Powers.heard.push(e => { if (e.with || !Awaken.has(e.id) || !GIFT[e.id]) return; const h = G.hero, s = base(h, 'awgift', 2.3, { hasUnder: () => true, draw() { }, dim: t => .3 * seg01(t, 0, .2) * (1 - seg01(t, 1.2, 1.8)) }); GIFT[e.id](s, h); G.shots.push(s); });

  // ================= the eye in the arena =================
  function mark(b, x, y) {
    const W = G.room.w * T, busy = q => G.things.some(o => o.t !== 'lycfx' && o.x !== undefined && Math.abs(o.x - q) < 150 && Math.abs(o.y - y) < 160); let px = x; for (const d of [0, 190, -190, 330, -330, 470, -470]) { const q = x + d; if (q < 5 * T || q > W - 5 * T || busy(q)) continue; const g = groundUnder(q, y - 30); if (Math.abs(g - y) > 50) continue; px = q; y = g; break; }
    const O = Awaken.OF[b], say = l => openDialog({ name: 'The eye it left', tablet: true, lines: l });
    G.things.push({ t: 'awakemark', x: px, y, boss: b, age: rnd(9), k: 0, reach: 84, light: { r: 190, col: [255, 110, 100] }, can: () => !G.boss && Stations.calm(), get prompt() { return !Awaken.ready(b) ? 'touch the shut eye' : G.flags['awsaid_' + b] ? 'fight ' + O.name : 'look into the eye'; },
      use() {
        Snd.s('uiok'); if (!Awaken.ready(b)) return say([...O.shut, 'Something far below keeps it shut. It would open if the Unborn Eye fell.']);
        if (!G.flags['awsaid_' + b]) { G.flags['awsaid_' + b] = 1; Save.write(); return say([...O.open, `A red line of light shows where it will strike. When the great eye shuts, ${O.he} blind: strike then.`, 'You go in with all that is yours, and lose nothing if you fall. Look again, and it begins.']); } if (Stations.calm()) Awaken.start(b);
      },
      update(dt) { this.age += dt; this.k = damp(this.k, Awaken.ready(b) ? clamp(1.25 - Math.abs(G.hero.x - px) / 420, .2, .95) : .02, 4, dt); if (Math.random() < dt * 6 * this.k) FX.add({ k: 'mote', x: px + rnd(-60, 60), y: y - rnd(4, 60), vx: 0, vy: -rnd(20, 50), life: 1.5, s: 2, col: [255, 90, 84] }); },
      draw(c) { const t = this.age, Y = y - 104 + Math.sin(t * 1.2) * 5; lum(c, px, Y, 150, [255, 60, 50], .1 + .25 * this.k); if (this.k > .1) X.add('rays', px, Y, 210, 150, .1, .35, t, 5, 'moon', .5 * this.k); X.add('eye', px, Y, 92, 48, 0, clamp(this.k * (Math.sin(t * .8) > .985 ? .2 : 1), .015, .99), t, clamp((G.hero.x - px) / 260, -1, 1), 'moon', .95); X.add('flare', px, y - 3, 90, 12, 0, .15, t, 2, 'moon', .3 + .5 * this.k); X.flush(c); } });
  }
}
