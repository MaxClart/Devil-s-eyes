'use strict';
// ---------- THE LOCKED BLADES (idea 9): when two blows cross at the same instant, a short trial of strength decides who is pushed back ----------
// Loaded last. Learned from the two swords left locked on the Warden's Walk (b6) once its Warden is dead: three duels won in a row. Saved in G.flags.duel.
// The crossing: her blow and a foe's blow both begin to bite within Duel.CROSS seconds, face to face, on the ground, and she had not wounded it just before (trading blows is not a crossing).
// A looser meeting stays the plain rebound of js/trial.js (H.clash), learned or not.
// The duel: BEATS closes on the crossing point one after the other. A blow key as it closes pushes; at any other moment the grip slips. Nobody is ever wounded by it.
const Duel = {
  CROSS: .04, HIT: .075, SHARP: .035, LEAD: .62, GAPS: [.52, .46, .4], TAIL: .16, // seconds
  FORCE: .5, GREAT: .62, GOOD: .34, PERFECT: .46, SLIP: .24, REST: 8, REST_GREAT: 14, BLOOD: 15, NEED: 3, WARDEN: 'osmund', AT: ['b6', 24, 17],
  open: null, rest: 0, drill: null, want: false, heard: [], // heard: called with { won, sharp, foe } after each duel
  get known() { return !!G.flags.duel; },
  get soft() { return typeof Trial !== 'undefined' && Trial.k.perfect || 1; },
  can(h, f) { return (this.known || this.drill && this.drill.f === f) && !this.open && (this.rest <= 0 || !!this.drill) && f instanceof Foe && !f.fly && !f.dead && (!f.ghost || this.drill && this.drill.f === f) && h.ground && G.state === 'play' && !G.scene && !G.trans && !(typeof Pact !== 'undefined' && Pact.open); },
  // did the two blows cross
  crossed(h, f, dir) {
    const m = h.mv, w = this.CROSS * this.soft; if (h.state !== 'atk' || !m || !m.dmg || m.multi || h.mid === 'fall' || h.mid === 'land' || h.mid === 'up' || h.mid === 'down') return false;
    if (dir !== -h.dir || f.dir !== -h.dir || Math.abs(h.t - m.on[0]) > w || !f.swB || G.time - f.swT > w + .012) return false;
    const w0 = f.woundBy === h.hitSet ? f.woundP : f.woundT; return !(G.time - w0 < .7); // the last wound that was not this very swing
  },
};
{
  const H = Hero.prototype, FP = Foe.prototype, PALE = '#e9dccb', HERS = '#ff4452';

  // ================= the duel =================
  Duel.start = function (h, f) {
    const L = [this.LEAD]; for (const g of this.GAPS) L.push(L[L.length - 1] + g);
    const o = this.open = { h, f, t: 0, pos: 0, i: 0, marks: L.map(() => 0), L, end: L[L.length - 1] + this.TAIL, force: f.isBoss ? this.GREAT : this.FORCE, D: h.dir, stop: [], sd: Math.random() * 90, hit: -9, slip: -9, grind: 0, x: 0, y: 0, now: h.dir, m: f.m };
    // the rest of the world holds its breath
    for (const g of G.foes) { o.stop.push([g, Object.prototype.hasOwnProperty.call(g, 'update') ? g.update : null]); g.update = () => { }; g.vx = 0; g.kx = 0; g.flash = 0; }
    h.to('duel'); h.vx = 0; h.cad = 0; delete In.buf.light; delete In.buf.heavy; G.slow = 0; this.place(o); G.shots.push(o.fx = light(o)); shake(9); Snd.s('parry', .7); Snd.s('clang', .6); FX.sparks(o.x, o.y, h.dir, 22); FX.sparks(o.x, o.y, -h.dir, 14);
  };
  Duel.place = function (o) { const h = o.h, f = o.f, gap = Math.abs(f.x - h.x), a = clamp(gap - f.w * .5 - 6, 34, 74); o.x = h.x + o.D * a; o.y = h.y - 66; };
  Duel.push = function (o, ok) { o.pos = clamp(o.pos + (ok > 1 ? this.PERFECT : ok ? this.GOOD : -this.SLIP), -1.05, 1.05); };
  Duel.step = function (dt) {
    const o = this.open, h = o.h, f = o.f; o.t += dt; G.slow = 0; G.near = null; const p0 = o.pos, w = this.HIT * Math.min(1.5, this.soft);
    if (o.t > .3) o.pos -= o.force * dt; // it leans on her all the time
    const press = o.t > .16 && (In.hit.light || In.hit.heavy), b = o.L[o.i];
    if (press) {
      const e = b === undefined ? 9 : Math.abs(o.t - b); let r = 0; if (e <= w) { r = e <= this.SHARP * Math.min(1.5, this.soft) ? 2 : 1; o.marks[o.i++] = r; } else if (b !== undefined && b - o.t < .22) o.marks[o.i++] = -1; // too early spends the beat
      this.push(o, r); if (r) { o.hit = o.t; o.hot = r; shake(r > 1 ? 8 : 5); Snd.s('parry', .8 + o.i * .12 + (r > 1 ? .2 : 0)); FX.sparks(o.x, o.y, o.D, r > 1 ? 24 : 12); } else { o.slip = o.t; Snd.s('parrymiss'); shake(3); }
    }
    while (o.i < o.L.length && o.t > o.L[o.i] + w) { o.marks[o.i++] = -1; o.slip = o.t; }
    f.q = Math.max(f.q || 0, Math.min(.42, (f.q || 0) + dt * 5)); // its blow comes down as far as her blade
    o.grind -= dt; if (o.grind <= 0) { o.grind = .13; Snd.s('clang', .34 + Math.random() * .1 + o.pos * .08); FX.sparks(o.x, o.y, Math.random() < .5 ? 1 : -1, 3); }
    // the lock slides with whoever gives ground
    const s = (o.pos - p0) * 44 * o.D; if (s) { const a = h.x, vy = [h.vy, f.vy]; moveBody(h, s, 0); if (!f.noclip) moveBody(f, h.x - a, 0); else f.x += h.x - a; [h.vy, f.vy] = vy; } this.place(o);
    if (o.pos >= 1) this.finish(true); else if (o.pos <= -1) this.finish(false); else if (o.t >= o.end) this.finish(o.pos > 0);
  };
  Duel.release = function () { const o = this.open; if (!o) return; this.open = null; for (const [g, u] of o.stop) if (u) g.update = u; else delete g.update; if (o.h.state === 'duel') o.h.to('move'); if (o.fx) o.fx.off = o.fx.t; delete In.buf.light; delete In.buf.heavy; };
  Duel.finish = function (won) {
    const o = this.open, h = o.h, f = o.f, D = o.D, sharp = o.marks.every(m => m > 1), d = this.drill && this.drill.f === f; this.release(); this.rest = f.isBoss ? this.REST_GREAT : this.REST;
    h.turned = { by: f, key: undefined, m: f.m, t: G.time + .8 }; h.inv = Math.max(h.inv, won ? .45 : .6); G.shots.push(breakaway(o, won)); shake(won ? 15 : 10); G.hitstop = Math.max(G.hitstop, won ? .13 : .08);
    if (won) {
      Snd.s('parryperfect'); h.vx = -D * 60; h.pulse = 1; h.gain(10); if (sharp) h.rip = Math.max(h.rip, 1.5); FX.dust(f.x, f.y, 14, D);
      if (!d) { f.kx = D * (f.isBoss ? 820 : f.s.mass ? 900 : 1700); if (f.isBoss) f.poise = Math.max(1, f.poise - f.poiseMax * .22); else { f.beam = null; f.poise = f.poiseMax; f.ai = f.stunned(1.15); f.m = 'stun'; } } else f.vx = D * 300;
    } else { Snd.s('break'); h.to('hurt'); h.vx = -D * 760; h.blood = Math.max(0, h.blood - this.BLOOD); FX.dust(h.x, h.y, 14, -D); }
    for (const q of this.heard) q({ won, sharp, foe: f, marks: o.marks, m: o.m }, h);
  };

  // ---- how the two of them meet
  const hu = H.hurt; H.hurt = function (d, dir, o = {}) {
    if (Duel.open && Duel.open.h === this) return false; const S = o.blade, D = Duel.drill;
    if (S && !o.hard && this.inv <= 0 && this === G.hero && Duel.can(this, S) && Duel.crossed(this, S, dir)) { Duel.start(this, S); return false; }
    if (D && S === D.f && this.hp <= 1 && this.inv <= 0) { Duel.end(false); this.inv = 1; return false; } // a lesson does not kill
    return hu.call(this, d, dir, o);
  };
  const fh = FP.hurt; FP.hurt = function () { const r = fh.apply(this, arguments); if (r && G.hero) { if (this.woundBy !== G.hero.hitSet) { this.woundP = this.woundT; this.woundBy = G.hero.hitSet; } this.woundT = G.time; } return r; };
  const up = H.update; H.update = function (dt) { if (!Duel.open || Duel.open.h !== this) return up.call(this, dt); this.t += dt; this.pulse = Math.max(.35, this.pulse - dt); Duel.step(dt); if (Duel.open) { this.animate(dt); this.cloth(dt); } };
  const us = updateShots; updateShots = function (dt) { if (!Duel.open) return us(dt); const all = G.shots, mine = all.filter(s => s.duel); G.shots = mine; us(dt); G.shots = all.filter(s => !s.duel || !s.gone); };
  // both hands on the haft, feet dug in: she leans into it, and is bent back when it wins
  Duel.pose = function () {
    const o = Duel.open, q = o ? o.pos : 0, j = Math.sin(G.time * 47) * .9, k = o ? Math.exp(-Math.max(0, o.t - o.hit) * 9) : 0, l = o ? Math.exp(-Math.max(0, o.t - o.slip) * 8) : 0;
    return pose({ lean: .2 + .2 * q + .12 * k - .2 * l, head: -.1 - .1 * q, hx: 3 + 8 * q + 4 * k - 5 * l + j * .4, hy: 9 - 2 * k + 3 * l, sx: 20 + 5 * q + 4 * k - 5 * l + j, sy: 3 - 3 * k, sa: -1.02 + .24 * q + .16 * k - .22 * l + j * .012, sf: -1, two: 1, fx: 24, bx: -31 });
  };

  // ================= its light =================
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  function light(o) {
    const base = { duel: 1, pw: 'duel', x: o.x, y: o.y, vx: 0, vy: 0, r: 1, t: 0, life: 9, col: RED, off: 0 };
    const A = s => s.off ? 1 - seg(s.t, s.off, s.off + .12) : easeOut(seg(s.t, 0, .1));
    return Object.assign(base, { up(s, dt) { s.t += dt; s.x = o.x; s.y = o.y; if (s.off && s.t > s.off + .12) s.gone = true; }, dim: () => .5 * A(base), hasUnder: () => true,
      under(c) { const a = A(this), t = this.t, x = o.x, y = o.y; GLFX.add('rays', x, y, 430, 430, t * .3, .35, t, o.sd, 'moon', .5 * a); GLFX.add('smoke', x, y + 20, 250, 120, t * .2, .35, t, o.sd, 'blood', .8 * a, .5 * a); GLFX.flush(c); },
      draw(c) {
        const a = A(this), t = o.t, x = o.x, y = o.y, h = Math.exp(-Math.max(0, t - o.hit) * 9), s = Math.exp(-Math.max(0, t - o.slip) * 9), n = Math.floor(this.t / .16);
        GLFX.add('flare', x, y, 200 + 330 * h, 60 + 70 * h, -.95 * o.D, .12 + .05 * Math.sin(t * 40), t, o.sd, 'moon', (.6 + .9 * h - .35 * s) * a); GLFX.add('flare', x, y, 170 + 160 * h, 44, .8 * o.D, .16, t, o.sd + 4, 'bone', .5 * a);
        for (const i of [n, n - 1, n - 2]) if (i >= 0) GLFX.sparks({ x, y, t: this.t - i * .16, n: 16, v: 620, g: 900, size: 3.4, life: .42, mat: i % 2 ? 'moon' : 'iron', type: 0, seed: o.sd + i * 3.1, drag: 3, spread: 6 });
        if (t - o.hit < .45) { const u = (t - o.hit) / .45, S = o.hot > 1 ? 1.3 : 1; for (const d of [-.95, .8]) GLFX.add('cut', x, y, 190 * S * (.6 + .6 * easeOut(u)), 24 * S, d * o.D, .2 + u * .8, t, o.sd + d, 'moon', 1.5 * (1 - u)); GLFX.sparks({ x, y, t: t - o.hit, n: o.hot > 1 ? 60 : 30, v: 900 * S, g: 800, size: 4, life: .6, mat: 'moon', type: 0, seed: o.sd + o.i * 5, drag: 3, spread: 8 }); if (o.hot > 1 && u < .3) GLFX.ripple(c, x, y, 30 + 700 * u, 50, .05 * (1 - u / .3)); }
        GLFX.flush(c); if (this.off) return; c.save(); c.translate(x, y); c.lineCap = 'round';
        // the beats: two arcs, one from each of them, closing on the diamond around the crossing
        const near = o.L[o.i], R = 34, lit = near !== undefined && Math.abs(t - near) <= Duel.HIT;
        const dia = (r, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(0, -r); c.lineTo(r, 0); c.lineTo(0, r); c.lineTo(-r, 0); c.closePath(); c.stroke(); };
        c.globalAlpha = a; dia(R, 5, 'rgba(8,1,5,.7)'); dia(R, lit ? 3.4 : 1.8, lit ? '#fff4ea' : s > .3 ? '#7a5a5e' : 'rgba(255,226,214,.8)');
        for (let i = o.i; i < Math.min(o.L.length, o.i + 2); i++) { const u = o.L[i] - t; if (u > .62 || u < -Duel.HIT) continue; const r = R + 170 * Math.max(0, u) / .62, k = a * clamp((.62 - u) * 5, 0, 1) * (i === o.i ? 1 : .35);
          for (const d of [-1, 1]) for (const [w, col] of [[8, 'rgba(8,1,5,.55)'], [i === o.i ? 4 : 2.5, d === o.D ? PALE : HERS]]) { c.globalAlpha = k; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(d * r * .3, -r * .7); c.lineTo(d * r, 0); c.lineTo(d * r * .3, r * .7); c.stroke(); } }
        // who is winning: a thin line between them, red is hers
        c.globalAlpha = a; const Y = -112, W = 120, m = clamp(o.pos, -1, 1) * W * o.D; c.lineWidth = 8; c.strokeStyle = 'rgba(8,1,5,.75)'; c.beginPath(); c.moveTo(-W, Y); c.lineTo(W, Y); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = HERS; c.beginPath(); c.moveTo(-o.D * W, Y); c.lineTo(m, Y); c.stroke(); c.strokeStyle = PALE; c.beginPath(); c.moveTo(m, Y); c.lineTo(o.D * W, Y); c.stroke();
        c.fillStyle = '#fff4ea'; c.strokeStyle = 'rgba(8,1,5,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(m, Y - 11); c.lineTo(m + 7, Y); c.lineTo(m, Y + 11); c.lineTo(m - 7, Y); c.closePath(); c.fill(); c.stroke();
        c.restore();
        if (!Duel.drill && (G.flags.duelN || 0) < 4) { c.save(); c.globalAlpha = a * easeOut(seg(t, .02, .2)); text(c, `${keyName('light')}  as the edges close`, x, y - 146, 20, '#ffe9e0', 'center'); c.restore(); }
      } });
  }
  // the eye comes closer while they push
  let zq = 0; const ZT = { x: 0, y: 0 }; Duel.zoom = () => { const o = Duel.open; if (o) { ZT.x = o.x; ZT.y = o.y + 6; } return zq > .004 ? [1 + .3 * ease(zq), ZT] : null; }; Duel.near = dt => { zq = clamp(zq + (Duel.open ? dt / .22 : -dt / .3), 0, 1); };
  const dw = drawWorld; drawWorld = function (c, dt) {
    const Z = G.opts.shake === 0 || G.opts.shake === false ? null : Duel.zoom(); if (!Z) return dw(c, dt); const px = clamp(ZT.x - G.cam.x - G.cam.sx, 0, VW), py = clamp(ZT.y - G.cam.y - G.cam.sy, 0, VH); c.save(); c.translate(px, py); c.scale(Z[0], Z[0]); c.translate(-px, -py); dw(c, dt); c.restore();
  };
  function breakaway(o, won) {
    const x = o.x, y = o.y, D = won ? o.D : -o.D, sd = o.sd + 7, M = won ? 'moon' : 'bone';
    return { duel: 1, pw: 'duel', x, y, vx: 0, vy: 0, r: 1, t: 0, life: 1.1, col: RED, up(s, dt) { s.t += dt; if (s.t > s.life) s.gone = true; }, dim: t => .5 * (1 - seg(t, .08, .4)), hasUnder: t => t < .9,
      under(c) { const t = this.t; GLFX.add('rays', x, y, 620, 520, sd, .2 + t * .8, t, sd, M, .8 * (1 - seg(t, .1, .5))); if (won) GLFX.add('burst', x + D * 70, y, 240, 200, sd, t / .7, t, sd, 'blood', .9); GLFX.add('smoke', x + D * 120, o.h.y - 20, 260, 90, 0, t / 1.1, t, sd, won ? 'blood' : 'bone', 1, .6); GLFX.flush(c); },
      draw(c) { const t = this.t; GLFX.add('slash', x + D * (40 + 260 * easeOut(seg(t, 0, .4))), y, 250, 170, D > 0 ? 0 : PI, t / .5, t, sd, won ? 'blood' : 'bone', 1.4); GLFX.add('flare', x, y, 780, 130, 0, t / .35, t, sd, M, 1.1); for (const i of [-1, 0, 1]) GLFX.add('cut', x + D * 60, y, 420 * easeOut(seg(t, 0, .1)), 34, i * .42, .2 + t * 1.6, t, sd + i, M, 1.3 * (1 - seg(t, .2, .5))); GLFX.sparks({ x, y, t, n: 90, v: 1250, g: 700, size: 4.5, life: .9, mat: M, type: 0, seed: sd, a0: D > 0 ? -.9 : PI - .9, a1: D > 0 ? .9 : PI + .9, drag: 3, spread: 16 }); GLFX.flush(c); if (t < .3) GLFX.ripple(c, x, y, 40 + 900 * t, 70, .07 * (1 - t / .3)); } };
  }

  // ================= where it is learned: two swords that were never pulled apart =================
  Object.defineProperty(ABILITIES, 'duel', { enumerable: false, value: ['The Locked Blades', 'Strike at the very instant a foe strikes, and neither blow lands. The stronger will throws the other back.', () => `${keyName('light')} at the same moment as its blow, face to face. Then ${keyName('light')} each time the edges close`] });
  Duel.begin = function () {
    const h = G.hero, A = 17 * T, B = 41 * T, side = h.x - A > 330 ? -1 : 1, x = clamp(h.x + side * 250, A, B), f = new Foe('knight', x, this.AT[2] * T); h.dir = side; h.hp = Math.max(h.hp, Math.min(h.maxhp, 3)); this.want = false;
    Object.assign(f, { ghost: true, contact: 0, tears: 0, alpha: 0, seen: true, dir: -side, hp: 9999, max: 9999, own: 1 }); f.hurt = () => false; Object.defineProperty(f, 'second', { get: () => 1, set() { } }); f.sees = () => true;
    const D = this.drill = { f, n: 0, t: 0, room: G.room.id, x0: A - 60, x1: B + 60 };
    f.brain = function* () { while (true) { // it keeps its distance, shows the blow, gives it
      f.m = 'walk'; let e = 0, s = sgn(f.x - G.hero.x) || 1; const room = q => { const X = G.hero.x + q * 130; return X > D.x0 && X < D.x1; }; if (!room(s) && room(-s)) s = -s;
      while (e < 2.6) { const dt = yield; e += dt; const w = G.hero.x + s * 130 - f.x; if (Math.abs(w) < 16) { f.vx = 0; f.face(); if (e > .6) break; continue; } f.dir = sgn(w); f.vx = f.dir * (Math.abs(w) > 170 ? 240 : 150); }
      f.vx = 0; f.face(); f.tell(20, -112); yield* f.mode('wind', .74, () => { f.vx = 0; }); let hit = 0; const d = f.dir; f.vx = d * 420; Snd.s('slash', .7);
      yield* f.mode('atk', .17, () => { if (f.x < D.x0 && f.vx < 0 || f.x > D.x1 && f.vx > 0 || Math.abs(f.hd) < 60) f.vx = 0; if (!hit && !(G.hero.inv > 0) && overlap(f.reachBox(), heroBox())) { f.strike([0, -112, 122, -4]); hit = 1; } }); f.vx = 0; yield* f.mode('rest', .7);
    } }; f.reachBox = () => ({ x0: f.x + (f.dir > 0 ? 0 : -122), x1: f.x + (f.dir > 0 ? 122 : 0), y0: f.y - 112, y1: f.y - 4 }); f.ai = f.brain(); G.foes.push(f); Snd.s('bell', .8); FX.ring(x, f.y - 50, 150, [236, 224, 214], .6, 4); In.clear();
  };
  Duel.end = function (won) {
    const D = this.drill; if (!D) return; this.release(); this.drill = null; const f = D.f; f.dead = true; if (G.room && G.room.id === D.room) { FX.ring(f.x, f.y - 50, 170, [236, 224, 214], .7, 4); FX.feathers(f.x, f.y - 50, 8); }
    if (won) { G.flags.duel = 1; this.rest = 0; G.later = { t: .9, fn: () => { G.award = { t: 0, id: 'duel' }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); } }; } else { if (G.hero.state !== 'dead') G.hero.to('move'); toast(D.left ? 'He goes back to his sword. He is used to waiting' : 'Enough. Catch your breath, and touch the swords again'); }
  };
  Duel.heard.push((e, h) => { const D = Duel.drill; if (!D) { if (e.won) G.flags.duelN = (G.flags.duelN || 0) + 1; return; } if (D.f !== e.foe) return; D.n = e.won ? D.n + 1 : 0; D.lost = !e.won; if (D.n >= Duel.NEED) Duel.end(true); });
  const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); Duel.near(dt); const h = G.hero, f = G.flags; if (Duel.rest > 0 && !Duel.open) Duel.rest -= dt; if (Duel.open) G.near = null; if (h.state === 'sit') Duel.rest = 0;
    if (Duel.want && G.state === 'play' && !G.trans && !Duel.drill) Duel.begin(); const D = Duel.drill;
    if (D) { G.near = null; D.t += dt; D.f.alpha = Math.min(.8, D.t * 1.6) + Math.sin(D.t * 5) * .05; if (h.state === 'dead' || G.room.id !== D.room) { Duel.release(); Duel.drill = null; D.f.dead = true; } else if (!Duel.open && (Math.abs(h.x - D.f.x) > 660 || Math.abs(h.y - D.f.y) > 260)) { D.left = 1; Duel.end(false); } }
    if (!f.toldDuel && Duel.ready() && !Duel.known && G.state === 'play' && !G.boss && !G.scene && !G.dlg && h.state === 'move' && ROOMS[G.room.id].b === 'keep') { Duel.told = (Duel.told || 0) + dt; if (Duel.told > 2.4) { f.toldDuel = 1; toast('Two swords are still locked on the Warden\'s Walk, and one of them is moving'); } }
  };
  Duel.ready = () => !!G.flags['boss_' + Duel.WARDEN] && !G.ord;
  const lr = loadRoom; loadRoom = function () { Duel.release(); Duel.drill = null; Duel.want = false; return lr.apply(this, arguments); };
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); const D = Duel.drill; if (!D) return; const a = clamp(D.t * 2, 0, 1); c.save(); c.globalAlpha = a; Dk.shade(c, VH - 150, VH, .62);
    text(c, Duel.open ? `${keyName('light')}  each time the edges close on the diamond. Any other moment slips` : D.lost ? 'He held. Three in a row, from the first' : `${keyName('light')}  at the same instant as his blow. Face him`, VW / 2, VH - 96, 21, '#e6dcd8', 'center', { it: 1, sp: .5 });
    for (let i = 0; i < Duel.NEED; i++) { const x = VW / 2 + (i - 1) * 44, y = VH - 62, on = i < D.n, r = 13; poly(c, [[x, y - r], [x + r * .62, y], [x, y + r], [x - r * .62, y]], on ? '#e02a3e' : 'rgba(20,4,10,.8)', on ? '#ffd9d0' : '#8c5a5e', 1.4); if (on) glow(c, x, y, 20, RED, .6); } c.restore();
  };
  // an old straight sword: point in the stones, leaning
  const sword = (c, a, s, cold) => {
    c.save(); c.rotate(a); c.scale(s, s); const L = 150; poly(c, [[-5, 6], [-6.4, -L + 40], [6.4, -L + 40], [5, 6]], lg(c, -6, 0, 6, 0, cold ? '#59606a' : '#8d8a8c', '#e6e0da', '#4a434c'), '#120a10', 1.6); c.strokeStyle = 'rgba(30,20,28,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L + 46); c.stroke();
    poly(c, [[-25, -L + 36], [-22, -L + 43], [22, -L + 43], [25, -L + 36], [0, -L + 32]], lg(c, 0, -L + 32, 0, -L + 43, '#b59a78', '#3d2a28'), '#120a10', 1.6); poly(c, [[-3.6, -L + 33], [-3, -L + 4], [3, -L + 4], [3.6, -L + 33]], '#3a1a22', '#120a10', 1.4); c.strokeStyle = 'rgba(190,140,120,.4)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-3.4, -L + 9 + i * 5); c.lineTo(3.4, -L + 12 + i * 5); c.stroke(); } ell(c, 0, -L, 5.4, 5.4, '#a58c70', '#120a10', 1.4); c.restore();
  };
  const say = lines => openDialog({ name: 'The Locked Swords', tablet: true, lines });
  function swords(x, y) {
    return { t: 'lockedswords', x, y, age: 0, reach: 84, light: { r: 190, col: [255, 170, 140] }, can: () => !Duel.known && !Duel.drill && !Duel.want, prompt: 'touch the swords',
      use() { Snd.s('uiok'); const f = G.flags; if (!Duel.ready()) return say(['Two swords, their edges bitten into each other. Someone tried to part them, and gave up.', 'They do not move. While the Warden stands in his yard, nothing on this wall dares to.']); say([...(f.duelTold ? [] : [() => { f.duelTold = 1; }, 'Two men of this gate drew on each other the night the refugees knocked. One wanted it open.', 'Their blades met and neither would step back. When the others came in the morning they took the men away, and could not part the swords.']), 'One of them is still pushing. Strike when he strikes, at the same instant, and push back.', 'Three times in a row.', () => { Duel.want = true; }]); },
      update(dt) { this.age += dt; }, draw(c) {
        const t = this.age, on = !Duel.known, live = on && Duel.ready(), j = live ? Math.sin(t * 31) * .006 * (Math.sin(t * .9) > .2 ? 1 : 0) : 0; ell(c, x, y - 1, 74, 7, 'rgba(6,2,6,.5)', null, 0); c.save(); c.translate(x - 50, y); if (on) sword(c, .62 + j, 1, 1); else sword(c, 1.32, 1, 1); c.restore(); c.save(); c.translate(x + 50, y); sword(c, on ? -.62 + j : -.16, 1, 0); c.restore();
        if (live) { const k = .5 + .5 * Math.sin(t * 2.3), n = Math.floor(t / .9); GLFX.add('flare', x, y - 70, 130, 46, .4, .2, t, 3, 'moon', .3 + .3 * k); if (n % 2) GLFX.sparks({ x, y: y - 70, t: t - n * .9, n: 9, v: 230, g: 700, size: 3, life: .6, mat: 'iron', type: 0, seed: n * 3.7, drag: 2, spread: 4 }); GLFX.flush(c); }
      } };
  }
  (ROOMS[Duel.AT[0]].O = ROOMS[Duel.AT[0]].O || []).push(['lockedswords', Duel.AT[1], Duel.AT[2], 0, 'duel:swords']);
  const mt = makeThing; makeThing = function (t, x, y) { return t !== 'lockedswords' ? mt.apply(this, arguments) : G.ord ? null : swords(x, y); };
  // the way of it is not forgotten on a new journey, like the other gifts
  const pb = Plus.begin; Plus.begin = function (slot, d) { const r = pb.apply(this, arguments); for (const k of ['duel', 'duelN', 'toldDuel']) if (d.flags[k]) G.flags[k] = d.flags[k]; Save.write(); return r; };
}
