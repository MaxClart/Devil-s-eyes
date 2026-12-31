'use strict';
// ---------- THE BROKEN GUARD (idea 11): a perfect parry breaks a guard, and a heavy blow through the opening is the greatest she has ----------
// Loaded last. No second gauge: the hidden posture of a great one is its old `poise`. A perfect parry already takes 28% of it (js/parry.js). When it is the PARRY that empties it, the guard breaks; when it is a wound, it only staggers, as before.
// The sign: below LOW, and once she knows how to read it, cracks of light show on the great one. She must then hold her blows and turn the next one perfectly.
// A common foe has no posture: one perfect parry breaks it. Learned at the Shut Gate (xk7) once the Gate Warden is dead. Saved in G.flags.guard.
const Guard = {
  LOW: .28, OPEN: 2.2, OPEN_LOW: 1.05, REACH: 300, DMG: 60, STRAIN: .15, // seconds, pixels, wound (times the scythe's level, and x1.6 on a stunned foe as every blow)
  NEED: 3, AT: ['xk7', 16, 15], WARDEN: 'gatewarden',
  open: null, cut: null, drill: null, want: false, heard: [], // open: { f, left, len }; cut: the great blow going on; heard: called with { foe, dmg }
  get known() { return !!G.flags.guard; },
  ready() { return !!G.flags['boss_' + this.WARDEN] && !G.ord; },
  low(f) { return f.isBoss && f.awake && !f.dead && !f.down && f.id !== 'devil' && f.m !== 'stun' && f.poise > 0 && f.poise <= f.poiseMax * this.LOW; },
};
{
  const { base, kick, thud, lum, mid, seg01 } = PowerFX.kit, X = GLFX, H = Hero.prototype, fx = f => f.X !== undefined && f.id === 'devil' ? f.X : f.x, chest = f => f.id === 'devil' ? mid(f) : f.y - f.h * .55, size = f => clamp(f.id === 'devil' ? 210 : f.h, 90, 230);

  // ================= the cracks: thin cuts of light in its body, more of them as it gives way =================
  const ANG = [.5, -.72, 1.35, -.12, 2.3, -1.25, .95, -2.05];
  const cracks = (f, n, a, t, grow = 1) => { const S = size(f), x = fx(f), y = chest(f); for (let i = 0; i < n; i++) { const r = ANG[i], L = S * (.34 + .13 * (i * 7 % 4)) * grow; X.add('cut', x + Math.cos(r) * L * .45 + (i % 3 - 1) * 9, y + Math.sin(r) * L * .45, L, 15, r, .14 + .05 * Math.sin(t * 9 + i * 2), t, i * 3.7, i % 3 ? 'moon' : 'bone', a * (.8 + .35 * Math.sin(t * 13 + i * 4))); } };
  const sign = f => { const s = base(G.hero, 'guardsign', 99, { duel: 1, k: 0 }); s.up = (_, dt) => { s.x = f.x; s.y = f.y; s.k = clamp(s.k + (Guard.low(f) && Guard.known ? dt * 6 : -dt * 4), 0, 1); if (s.k <= 0 && s.t > .1) { s.gone = true; f._sign = 0; } }; s.mid = c => { X.add('flare', fx(f), chest(f), 120, 34, .5, .16, s.t, 2, 'moon', .7 * s.k); cracks(f, 4, s.k * 1.5, s.t, 1.1); X.flush(c); }; s.draw = () => { }; return s; };
  // the guard gives: it flies apart in splinters, and what is behind it stays open
  const shatter = (f, D, o) => {
    const x = fx(f) - D * f.w * .3, y = chest(f), sd = rnd(90) | 0, s = base(G.hero, 'guard', 99, { duel: 1, c: 0 }), K = f.isBoss ? 1 : .72; s.x = x; s.y = y; let off = 0;
    s.dim = () => .6 * K * seg01(s.c, 0, .06) * (1 - seg01(s.c, .3, .7)) + (Guard.open === o ? .2 : 0); s.hasUnder = () => true;
    s.up = () => { if (Guard.open !== o && !off) off = s.c; if (off && s.c > Math.max(off + .16, 1.15)) s.gone = true; };
    s.under = c => { const t = s.c; if (t < .8) { X.add('rays', x, y, 760 * K, 640 * K, sd, .1 + t, t, sd, 'bone', 1.1 * (1 - seg01(t, .3, .8))); X.add('smoke', x, f.y - 30, 330 * K, 130 * K, 0, .1 + t, t, sd, 'bone', 1, .7); } if (Guard.open === o) { const k = Math.min(1, o.left * 4), p = .5 + .5 * Math.sin(t * 14); lum(c, fx(f), chest(f), 230 * K, [255, 60, 50], .3 * k); X.add('rays', fx(f), chest(f), 330 * K, 330 * K, t * .5, .3, t, sd + 3, 'moon', (.5 + .3 * p) * k); } X.flush(c); };
    s.mid = c => { const t = s.c, k = Guard.open === o ? Math.min(1, o.left * 4) : off ? 1 - seg01(t, off, off + .16) : 0; if (k > 0) { cracks(f, 8, 1.25 * k, t, .6 + .5 * easeOut(seg01(t, 0, .12))); X.add('flare', fx(f), chest(f), 150 + 30 * Math.sin(t * 22), 50, PI / 2, .14, t, sd, 'moon', 1.1 * k); }
      X.sparks({ x, y, t, n: 70, v: 1150 * K, g: 1500, size: 8, life: 1.05, mat: 'bone', type: 3, seed: sd, a0: D > 0 ? -1.5 : PI - .9, a1: D > 0 ? .9 : PI + 1.5, drag: 1.6, spread: 70 }); X.sparks({ x, y, t, n: 90, v: 1700 * K, g: 500, size: 4.6, life: .7, mat: 'iron', type: 0, seed: sd + 3, drag: 3.2, spread: 20 }); X.flush(c); };
    s.draw = c => { const t = s.c; if (t < .5) { X.add('burst', x, y, 300 * K, 280 * K, sd, t / .5, t, sd, 'bone', 1.1); X.add('flare', x, y, 900 * K, 130, 0, t / .3, t, sd, 'bone', 1.3); if (t < .3) X.ripple(c, x, y, 30 + 1200 * t, 100, .1 * K * (1 - t / .3)); X.flush(c); }
      if (Guard.open === o && (Guard.drill || (G.flags.guardN || 0) < 5) && t > .12) { c.save(); c.globalAlpha = Math.min(1, (t - .12) * 6); text(c, `${keyName('heavy')}  now`, fx(f), chest(f) - size(f) * .75 - 26, 22, '#ffe9e0', 'center'); c.restore(); } };
    return s;
  };
  Guard.crack = function (f, D, big) { const len = big ? this.OPEN : this.OPEN_LOW, o = this.open = { f, left: len, len, big }; G.shots.push(shatter(f, D, o)); Snd.s('break'); Snd.s('parryperfect', .7); if (f.isBoss || this.drill) Snd.s('slam'); kick(fx(f), chest(f), big ? .14 : .07, '#ffe6d8', 1); thud(big ? .24 : .16, big ? 24 : 12); return o; };

  // ---- did the parry break it. The old word "Staggered" says what it was
  let inside = 0; const rg = FX.ring; FX.ring = function () { if (!inside) return rg.apply(this, arguments); }; /* the shatter says it better */ const tx = FX.text; FX.text = function (x, y, s, ...r) { return tx.call(this, x, y, inside && s === 'Staggered' ? 'Guard broken' : s, ...r); };
  const tb = H.turnBlow; H.turnBlow = function (S, kind, g, key) { const f = S || {}, p = f.poiseMax, st = f.strain; inside = Guard.known && g > 1 ? 1 : 0; try { return tb.apply(this, arguments); } finally { inside = 0;
    if (g > 1 && this === G.hero && kind !== 'shot' && f.foe && !f.dead && !f.down) { const d = Guard.drill;
      if (d && d.f === f) Guard.turned(d, this); else if (!Guard.known) { } else if (f.id === 'devil') { if (window.dfStrain && !f.vuln) { dfStrain(f, Guard.STRAIN); if (f.strain >= 1 && st < 1) f.broke = 1; } } else if (f.isBoss ? f.poiseMax > p : f.m === 'stun') Guard.crack(f, this.dir, f.isBoss); } } };

  // ================= the great blow =================
  // 0 to T1 she gathers and the world goes dark; at T1 she is through it, and nothing happens; the cuts open one by one; at T2 all of them at once
  const T1 = .24, T2 = .66, T3 = 1.0, GAP = .055;
  const T1p = t => pose({ lean: .5 * easeOut(seg01(t, 0, .16)), head: -.3, hx: -6, hy: 9 + 9 * easeOut(seg01(t, 0, .16)), sx: -17, sy: 6, sa: -3.3 + .14 * Math.sin(t * 60) * seg01(t, .08, .2), sf: 1, two: 1, fx: 30, bx: -30 });
  Guard.pose = () => { const o = Guard.cut; if (!o) return pose({}); const t = o.t; if (t < T1) return T1p(t); const q = easeOut(seg01(t, T1, T1 + .07)), r = ease(seg01(t, T2 - .06, T2 + .1)); return pose({ lean: lerp(lerp(.5, .72, q), -.08, r), head: lerp(-.3, .16, r), hx: lerp(8, 0, r), hy: lerp(19, 5, r), sx: lerp(30, 22, r), sy: lerp(8, 12, r), sa: lerp(lerp(-3.3, .34, q), .95, r), sf: 1, two: 1, fx: lerp(36, 17, r), bx: lerp(-38, -18, r) }); };
  // where she comes out: behind it if there is ground and room, else she stays before it
  const free = (x, y, h) => { for (const dy of [10, 50, 90]) for (const dx of [-16, 16]) if (blockedAt(x + dx, y - dy, h)) return false; return blockedAt(x, y + 8, h) || ledgeAt(Math.floor(x / T), Math.floor((y + 8) / T)); };
  const landing = (h, f, D) => { const x = f.x + D * (f.w / 2 + 92), lo = f.a0 !== undefined ? f.a0 + 40 : f.isBoss ? arena()[0] : 0, hi = f.a1 !== undefined ? f.a1 - 40 : f.isBoss ? arena()[1] : 1e9; if (f.id === 'devil' || !h.ground || x < lo || x > hi) return null; for (let q = h.x; (x - q) * D > 0; q += D * 20) if (blockedAt(q, h.y - 40, h)) return null; return free(x, h.y, h) ? x : null; };
  Guard.can = function (h) { const o = this.open; if (!o || this.cut || h !== G.hero || G.scene || G.trans || Duel.open) return false; const f = o.f; return Math.abs(fx(f) - h.x) < this.REACH + f.w / 2 + (f.id === 'devil' ? 120 : 0) && (f.id === 'devil' || Math.abs(f.y - h.y) < 200); };
  Guard.strike = function (h) {
    const f = this.open.f, D = sgn(fx(f) - h.x) || h.dir, w = this.open; this.open = null; const o = this.cut = { h, f, D, t: 0, x0: h.x, x1: h.x, big: w.big, stop: [], done: 0 }; h.dir = D; const near = f.id === 'devil' ? h.x : f.x - D * (f.w / 2 + 78); o.xa = (near - h.x) * D > 0 && free(near, h.y, h) ? near : h.x; const L = landing(h, f, D); o.x2 = L === null ? o.xa : L;
    for (const g of G.foes) { o.stop.push([g, Object.prototype.hasOwnProperty.call(g, 'update') ? g.update : null]); g.update = () => { }; g.vx = g.kx = 0; }
    h.to('rend'); h.vx = h.vy = 0; h.cad = 0; h.inv = Math.max(h.inv, 1.6); G.slow = G.hitstop = 0; delete In.buf.heavy; delete In.buf.light; G.shots.push(o.fx = rend(o)); Snd.s('charge', 1.3); Snd.heart(); shake(5);
  };
  Guard.release = function () { const o = this.cut; if (!o) return; this.cut = null; for (const [g, u] of o.stop) if (u) g.update = u; else delete g.update; if (o.h.state === 'rend') o.h.to('move'); };
  Guard.step = function (dt) {
    const o = this.cut, h = o.h, f = o.f, once = k => o.t >= k && o.t - dt < k; o.t += dt; G.slow = 0; G.near = null; h.inv = Math.max(h.inv, .5);
    if (o.t < T1) h.x = lerp(o.x0, o.xa, easeOut(seg01(o.t, 0, .16))); else h.x = lerp(o.xa, o.x2, easeOut(seg01(o.t, T1, T1 + .05)));
    if (once(T1)) { shake(14); Snd.s('slash2', .6); Snd.s('parryperfect', 1.5); h.sq = -.3; kick(fx(f), chest(f), .1, '#fff', 1); FX.dust(o.x0, h.y, 10, -o.D); }
    for (let i = 1; i < 6; i++) if (once(T1 + .06 + i * GAP)) Snd.s('slash2', 1.4 + i * .13);
    if (once(T2)) {
      const dmg = this.DMG * (1 + .35 * h.weapon), hp = f.hp; o.done = 1; shake(30); kick(fx(f), chest(f), o.big ? .24 : .15, '#ff3040', 1); Snd.s('slam'); Snd.s('hitbig'); Snd.s('break', .7); Snd.s('roar', .7); h.pulse = 1; h.gain(12);
      for (const [g, u] of o.stop) if (g === f) { if (u) g.update = u; else delete g.update; }
      if (this.drill && this.drill.f === f) this.end(true); else { if (!f.isBoss) f.m = 'stun'; f.ghost = false; f.poise = 1e9; inside = 1; f.hurt(dmg, o.D, { heavy: true, through: true, push: 700, x: fx(f), y: chest(f) }); inside = 0; f.poise = f.poiseMax; f.flash = .16;
        if (!f.dead && !f.down && f.id !== 'devil') { if (f.isBoss) { f.vx = 0; f.kx = (o.x2 === o.xa ? 1 : -1) * o.D * 1300; f.ai = f.stunned(.8); } else f.ai = f.stunned(1); }
        G.flags.guardN = (G.flags.guardN || 0) + 1; for (const q of this.heard) q({ foe: f, dmg: Math.round(hp - f.hp) }, h); } }
    if (o.t >= T3) this.release();
  };
  function rend(o) {
    const f = o.f, D = o.D, x = fx(f), y = chest(f), sd = rnd(90) | 0, K = o.big ? 1 : .74, S = size(f), s = base(o.h, 'rend', 99, { duel: 1 }), gy = o.h.y;
    const CUT = [[-.34, 1.5], [.62, 1.05], [-1.08, 1], [.12, 1.2], [1.45, .95], [-.7, 1.15]]; s.x = x; s.y = y; s.dim = () => .93 * seg01(s.t, 0, .16) * (1 - seg01(s.t, T2, T2 + .34)); s.hasUnder = () => true; s.up = (_, dt) => { if (s.t > T2 + 1.15) s.gone = true; };
    s.under = c => { const t = s.t, z = t - T2; if (z < 0) { const a = seg01(t, 0, .16); lum(c, x, y, 300 * K, [255, 50, 50], .34 * a); X.add('rays', x, y, 420 * K, 420 * K, t * .4, .3, t, sd, 'moon', .55 * a * (1 + 1.2 * seg01(t, T1, T2))); X.flush(c); return; }
      X.add('rays', x, y, 1300 * K, 1000 * K, sd, z / .9, z, sd, 'moon', 1.2); X.add('rays', x, y, 800 * K, 700 * K, sd + 1, z / .6, z, sd + 5, 'bone', 1.1); X.add('smoke', x, gy - 50, 620 * K, 220 * K, 0, z / 1.15, z, sd, 'blood', 1.2, .85); for (const i of [-2, -1, 1, 2]) { const q = z - Math.abs(i) * .06; X.add('pillar', x + i * 120 * K, gy - 190 * K, 76 * K, 270 * K / (1 + .25 * Math.abs(i)), 0, q / .7, q, sd + i, 'blood', 1.2); } X.flush(c); };
    s.mid = c => { const t = s.t, z = t - T2; if (z < 0) { cracks(f, 8, 1.2 * (1 - .4 * seg01(t, T1, T1 + .1)), t, 1.1); after(c, t); X.flush(c); return; } after(c, t); X.sparks({ x, y, t: z, n: 60, v: 1300 * K, g: 1500, size: 10, life: 1.1, mat: 'bone', type: 3, seed: sd, a0: -2.9, a1: -.2, drag: 1.2, spread: S * .6 }); X.flush(c); };
    s.draw = c => { const t = s.t, e = t - T1, z = t - T2;
      if (e < 0) { const h = o.h, bx = h.x - D * 46, by = h.y - 62, n = Math.floor(t / .04); X.add('flare', bx, by, 90 + 900 * t, 30 + 130 * t, -.3 * D, .1, t, sd, 'moon', 1.4); for (const i of [n, n - 1, n - 2]) if (i >= 0) X.sparks({ x: bx, y: by, t: t - i * .04, n: 9, v: 340, g: -160, size: 3.6, life: .26, mat: 'moon', type: 0, seed: sd + i, drag: 3, spread: 26 }); X.flush(c); return; } if (z >= 0 && z < .36) X.ripple(c, x, y, 40 + 1700 * z, 150, .16 * K * (1 - z / .36)); X.flush(c); };
    // the passage: one crescent and one line from wall to wall. All of it is drawn behind her (nothing pointed over Auren)
    const after = (c, t) => { const e = t - T1, z = t - T2; if (e < 0) return;
      X.add('slash', x + D * 30, y, 470 * K, 300 * K, D > 0 ? 0 : PI, .05 + e / .42, e, sd, 'moon', 1.7 * (1 - seg01(e, .1, .26)));
      CUT.forEach(([r, k], i) => { const q = e - (i ? .06 + i * GAP : 0); if (q < 0) return; const L = (i ? 330 : 760) * k * K, g = easeOut(seg01(q, 0, .04)), v = z < 0 ? 1.5 + 2 * Math.exp(-q * 22) : 3 * (1 - seg01(z, .05, .3)); X.add('cut', x + (i % 3 - 1) * 16, y + (i % 2 ? 12 : -10), L * g, (i ? 26 : 40) * (z > 0 ? 1 + 5 * easeOut(seg01(z, 0, .2)) : 1), r * D, z < 0 ? .12 : .12 + z * 1.6, t, sd + i, i % 2 ? 'bone' : 'moon', v); if (q < .14) X.add('flare', x, y, 260 * k * K, 40, r * D, q / .14, q, sd + i, 'bone', 1.1); });
      if (z >= 0) { X.add('burst', x, y, 640 * K, 560 * K, sd, z / .85, z, sd, 'moon', 1.25); X.add('burst', x, y, 330 * K, 300 * K, sd + 2, z / .5, z, sd + 4, 'bone', .8); X.add('flare', x, y, 1500, 210 * K, 0, z / .4, z, sd, 'bone', 1.2);
        for (const d of [-1, 1]) X.add('slash', x + d * (60 + 420 * easeOut(seg01(z, 0, .4))), y, 330 * K, 380 * K, d > 0 ? 0 : PI, .04 + z / .55, z, sd + d, 'blood', 1.7);
        X.sparks({ x, y, t: z, n: 190, v: 2100 * K, g: 700, size: 6, life: 1.1, mat: 'moon', type: 0, seed: sd, drag: 2.6, spread: 30 }); X.sparks({ x, y, t: z, n: 60, v: 900 * K, g: -120, size: 5, life: 1.1, mat: 'blood', type: 4, seed: sd + 9, drag: 2, spread: S * .5 }); } };
    return s;
  }
  // the eye comes closer while nothing happens, and is thrown back at the end
  const dw = drawWorld; let zc = null, zq = 0; drawWorld = function (c, dt) { const o = Guard.cut; if (o && o.t < T2) { zc = [fx(o.f), chest(o.f)]; zq = .1 * easeOut(seg01(o.t, 0, .2)) + .22 * seg01(o.t, T1, T2); } else zq = Math.max(0, zq - dt / .3); if (zq < .004 || !zc || !G.opts.shake) return dw(c, dt); const px = clamp(zc[0] - G.cam.x, 0, VW), py = clamp(zc[1] - G.cam.y, 0, VH); c.save(); c.translate(px, py); c.scale(1 + zq, 1 + zq); c.translate(-px, -py); dw(c, dt); c.restore(); };

  // ---- the heavy key goes through the opening instead of gathering
  const to = H.to; H.to = function (s) { if (s === 'charge' && Guard.can(this)) return Guard.strike(this); return to.apply(this, arguments); };
  const up = H.update; H.update = function (dt) { if (!Guard.cut && In.buf.heavy !== undefined && (this.state === 'parry' && this.pwon || this.state === 'move') && Guard.can(this)) Guard.strike(this); /* a key pressed during the shock is not lost */ if (!Guard.cut || Guard.cut.h !== this) return up.call(this, dt); this.t += dt; this.pulse = Math.max(.3, this.pulse - dt); Guard.step(dt); this.animate(dt); this.cloth(dt); };
  const us = updateShots; updateShots = function (dt) { if (!Guard.cut) return us(dt); const all = G.shots, mine = all.filter(s => s.duel); G.shots = mine; us(dt); const kept = G.shots; G.shots = all.filter(s => !s.duel || !s.gone).concat(kept.filter(s => !all.includes(s))); };
  const hu = H.hurt; H.hurt = function (d, dir, o = {}) {
    if (Guard.cut && Guard.cut.h === this) return false; const D = Guard.drill; if (D && o.blade === D.f && this.hp <= 1 && this.inv <= 0 && !Parry.grade(this)) { Guard.end(false); this.inv = 1; return false; } // a lesson does not kill
    const r = hu.apply(this, arguments); if (r && D && this === G.hero && !D.won) { D.n = 0; D.say = 'It closed again. Three in a row, without a wound'; if (Guard.open && Guard.open.f === D.f) Guard.open = null; } return r;
  };

  // ================= where it is learned: the gate that is still held shut =================
  Object.defineProperty(ABILITIES, 'guard', { enumerable: false, value: ['The Broken Guard', 'A perfect parry breaks a guard. On a great one, wait until cracks of light show, then turn its next blow.', () => `${keyName('parry')} at the first touch, then ${keyName('heavy')} while it stands open`] });
  // each perfect touch takes a third of its hidden posture; the third one breaks it
  Guard.turned = function (D, h) { const f = D.f; D.say = ''; if (D.won) return; D.n = Math.min(this.NEED, D.n + 1); if (D.n < this.NEED) { Snd.s('break', .8 + D.n * .15); f.ai = f.reelBack(); return; } this.crack(f, h.dir, true); f.ai = f.standOpen(); };
  Guard.begin = function () {
    const h = G.hero, A = 10 * T, B = 40 * T, side = h.x > 30 * T ? -1 : 1, x = clamp(h.x + side * 270, A, B), f = new Foe('doorman', x, this.AT[2] * T); h.dir = side; h.hp = Math.max(h.hp, Math.min(h.maxhp, 3)); this.want = false;
    Object.assign(f, { ghost: true, contact: 0, tears: 0, alpha: 0, seen: true, dir: -side, hp: 9999, max: 9999, own: 1 }); f.hurt = () => false; Object.defineProperty(f, 'second', { get: () => 1, set() { } }); f.sees = () => true; const D = this.drill = { f, n: 0, t: 0, room: G.room.id, say: '', x0: A - 40, x1: B + 40 };
    f.brain = function* () { while (true) { f.m = 'guard'; let e = 0, s = sgn(f.x - G.hero.x) || 1; const room = q => { const X = G.hero.x + q * 130; return X > D.x0 && X < D.x1; }; if (!room(s) && room(-s)) s = -s;
      while (e < 2.6) { const dt = yield; e += dt; const w = G.hero.x + s * 130 - f.x; if (Math.abs(w) < 16) { f.vx = 0; f.face(); if (e > .5) break; continue; } f.dir = sgn(w); f.vx = f.dir * (Math.abs(w) > 170 ? 240 : 150); }
      const quick = D.n === 1, slow = D.n === 2; f.vx = 0; f.face(); f.tell(34, -78); yield* f.mode('wind', quick ? .48 : slow ? .95 : .7, () => { f.vx = 0; }); let hit = 0; f.vx = f.dir * 480; Snd.s('heavy', .7);
      yield* f.mode('atk', .24, () => { if (f.x < D.x0 && f.vx < 0 || f.x > D.x1 && f.vx > 0 || Math.abs(f.hd) < 66) f.vx = 0; if (!hit && !(G.hero.inv > 0) && Math.abs(f.hd) < 112) { hit = 1; f.strike([0, -108, 122, 0]); } }); f.vx = 0; yield* f.mode('rest', .6);
    } }; f.reelBack = function* () { f.vx = -f.dir * 260; yield* f.mode('rest', .55, brake(f)); f.vx = 0; f.ai = f.brain(); yield 0; }; f.standOpen = function* () { f.vx = 0; yield* f.mode('stun', Guard.OPEN); if (!D.won) { D.n = Guard.NEED - 1; D.say = `Too late. ${keyName('heavy')} while it stands open`; } f.ai = f.brain(); yield 0; };
    f.ai = f.brain(); G.foes.push(f); Snd.s('gate', .8); FX.ring(x, f.y - 50, 150, [236, 224, 214], .6, 4); In.clear();
  };
  Guard.end = function (won) {
    const D = this.drill; if (!D) return; const f = D.f; if (won) { D.won = 1; f.dead = true; this.drill = null; G.flags.guard = 1; G.later = { t: 1.7, fn: () => { G.award = { t: 0, id: 'guard' }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); } }; return; }
    this.drill = this.open = null; f.dead = true; FX.ring(f.x, f.y - 50, 170, [236, 224, 214], .7, 4); if (G.hero.state !== 'dead') G.hero.to('move'); toast(D.left ? 'The gate stays shut. It is good at that' : 'Enough. Catch your breath, and knock again');
  };
  const u0 = update; update = function (dt) { if (G.state === 'play') for (const s of G.shots) if (s.pw === 'guard') s.c += dt; u0(dt); }; // the shatter lives through the freeze
  const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); const h = G.hero, F = G.flags, o = Guard.open, D = Guard.drill; if (Guard.cut) G.near = null;
    if (o && (o.left -= dt) <= 0 || o && (o.f.dead || o.f.down || !G.foes.includes(o.f) || h.state === 'dead')) Guard.open = null; if (o && o.f.id !== 'devil' && o.f.m !== 'stun' && o.left < o.len - .1) Guard.open = null;
    if (Guard.known) for (const f of G.foes) { if (f.id === 'devil') { if (f.broke && f.vuln) { f.broke = 0; Guard.crack(f, sgn(f.X - h.x) || 1, true); } continue; }
      if (Guard.low(f)) { if (!f._sign) { f._sign = 1; G.shots.push(sign(f)); Snd.s('ready', .6); } f.poise = Math.max(1, f.poise - f.poiseMax * .06 * dt); /* it mends three times slower once it shows */ } }
    if (Guard.want && G.state === 'play' && !G.trans && !D) Guard.begin();
    if (D && !D.won) { G.near = null; D.t += dt; D.f.alpha = Math.min(.86, D.t * 1.6) + Math.sin(D.t * 5) * .05; if (h.state === 'dead' || G.room.id !== D.room) { Guard.drill = Guard.open = null; D.f.dead = true; } else if (!Guard.cut && (Math.abs(h.x - D.f.x) > 700 || Math.abs(h.y - D.f.y) > 280)) { D.left = 1; Guard.end(false); } }
    if (!F.toldGuard && Guard.ready() && !Guard.known && h.ab.parry && G.state === 'play' && !G.boss && !G.scene && !G.dlg && !G.trans && h.state === 'move' && ROOMS[G.room.id].b === 'keep' && (Guard.told = (Guard.told || 0) + dt) > 3) { F.toldGuard = 1; toast(`Someone still holds a gate shut in ${ROOMS[Guard.AT[0]].name}`); }
  };
  const lr = loadRoom; loadRoom = function () { Guard.release(); Guard.open = Guard.drill = null; Guard.want = false; return lr.apply(this, arguments); };
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); const D = Guard.drill; if (!D || D.won || Guard.cut) return; const a = clamp(D.t * 2, 0, 1); c.save(); c.globalAlpha = a; Dk.shade(c, VH - 150, VH, .62);
    text(c, Guard.open ? `${keyName('heavy')}  through the opening, now` : D.say || `${keyName('parry')}  at the first touch, three times in a row. Only a perfect parry cracks it`, VW / 2, VH - 96, 21, '#e6dcd8', 'center', { it: 1, sp: .5 });
    for (let i = 0; i < Guard.NEED; i++) { const x = VW / 2 + (i - 1) * 44, y = VH - 62, on = i < D.n, r = 13; poly(c, [[x, y - r], [x + r * .62, y], [x, y + r], [x - r * .62, y]], on ? '#e02a3e' : 'rgba(20,4,10,.8)', on ? '#ffd9d0' : '#8c5a5e', 1.4); if (on) glow(c, x, y, 20, RED, .6); } c.restore();
  };
  // his gate leaf, planted in the stones, with two hands' worth of dents where he held it
  const leaf = (c, x, y, t, live, k) => {
    ell(c, x, y - 1, 70, 7, 'rgba(6,2,6,.5)', null, 0); c.save(); c.translate(x, y); c.rotate(k ? -.05 : -.05 + (live ? Math.sin(t * 27) * .004 * (Math.sin(t * .8) > .3 ? 1 : 0) : 0)); const W = 45, HH = 156;
    poly(c, [[-W, 6], [-W, -HH + 16], [-W + 14, -HH], [W - 10, -HH - 3], [W, -HH + 12], [W, 6]], lg(c, -W, 0, W, 0, '#4d4650', '#8b8288', '#332c38'), '#120a10', 2.2); for (const X0 of [-W + 18, -W + 36, -W + 54, -W + 72]) { c.strokeStyle = 'rgba(16,8,16,.7)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(X0, 4); c.lineTo(X0 + 1, -HH + 4); c.stroke(); c.strokeStyle = 'rgba(220,210,216,.13)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X0 + 3, 4); c.lineTo(X0 + 4, -HH + 8); c.stroke(); }
    for (const Y of [-HH + 34, -84, -26]) { poly(c, [[-W - 3, Y - 7], [W + 3, Y - 9], [W + 3, Y + 5], [-W - 3, Y + 7]], lg(c, 0, Y - 8, 0, Y + 7, '#a79b98', '#3a3038'), '#120a10', 1.6); for (let i = 0; i < 5; i++) ell(c, -W + 9 + i * 18, Y - 1, 2.7, 2.7, '#c8bcb4', '#120a10', 1); } ell(c, 2, -56, 9, 11, null, '#1a1016', 3.4); c.restore();
    if (live || k) { const p = .5 + .5 * Math.sin(t * 2.1), n = Math.floor(t / 1.1); [[.9, 74], [-.6, 56], [1.7, 48]].forEach(([r, L], i) => X.add('cut', x + (i - 1) * 10, y - 78 + i * 9, L, 13, r, .15, t, i * 3, i ? 'moon' : 'bone', (k ? 1.1 : .5 + .5 * p))); if (live) { X.add('flare', x, y - 78, 110, 34, .9, .2, t, 3, 'moon', .25 + .35 * p); if (n % 2) X.sparks({ x, y: y - 78, t: t - n * 1.1, n: 9, v: 210, g: 800, size: 3, life: .6, mat: 'iron', type: 0, seed: n * 3.7, drag: 2, spread: 8 }); } X.flush(c); }
  };
  const gate = (x, y) => ({ t: 'shutgate', x, y, age: 0, reach: 84, light: { r: 190, col: [255, 150, 130] }, can: () => (Guard.ready() || !G.boss) && !Guard.drill && !Guard.want && !G.later, get prompt() { return Guard.known ? 'touch the broken gate' : Guard.ready() ? 'knock on the gate' : 'touch the gate'; },
    use() { Snd.s('uiok'); const say = l => openDialog({ name: 'The Shut Gate', tablet: true, lines: l }); if (Guard.known) return say(['The cracks are still warm. Nobody stands behind it now.', `Turn a blow at the first touch, and the guard breaks. ${keyName('heavy')} while it stands open.`, 'The great ones hide how tired they are. When light shows through the cracks, stop striking. Wait for the blow, and turn it perfectly.']);
      if (!Guard.ready()) return say(['One leaf of a gate, torn from its hinges and planted here. Fingers have worn the back of it.']); if (!G.hero.ab.parry) return say(['Something pushes back from behind it. A blade alone will not move it. You would have to turn its blows.']);
      say(['The Warden is gone, and still someone holds this shut. He never told them they could stop.', 'Striking it does nothing. It has to strike you, and be turned at the first touch. Three times, and it will break.', `Then ${keyName('heavy')}, before it closes.`, () => { Guard.want = true; }]); },
    update(dt) { this.age += dt; }, draw(c) { if (!Guard.drill) leaf(c, x, y, this.age, !Guard.known && Guard.ready() && !Guard.drill, Guard.known); } });
  (ROOMS[Guard.AT[0]].O = ROOMS[Guard.AT[0]].O || []).push(['shutgate', Guard.AT[1], Guard.AT[2], 0, 'guard:gate']);
  const mt = makeThing; makeThing = function (t, x, y) { return t !== 'shutgate' ? mt.apply(this, arguments) : G.ord ? null : gate(x, y); };
  const pb = Plus.begin; Plus.begin = function (slot, d) { const r = pb.apply(this, arguments); for (const k of ['guard', 'guardN', 'toldGuard']) if (d.flags[k]) G.flags[k] = d.flags[k]; Save.write(); return r; };
}
