'use strict';
// ---------- The Turned Blade: parry and perfect parry, and Ser Corvin's first drill, where she learns it ----------
// Only a wound that names its striker can be turned: hurt(d, dir, { blade: foe } | { body: foe } | { shot: shot }). Fire, light, song and the ground name nobody, so they go through the guard.
// Every turned blow is told to Parry.heard and kept in Parry.last { perfect, kind, by, id, move, air, order, t }: fusions of powers listen there.
const Parry = {
  READY: .03, PERFECT: .06, OPEN: .19, END: .5, STALE: .6, // seconds: guard comes up, perfect touch, whole guard, end of a missed one, how long haste spoils the next
  last: null, heard: [], drill: null, want: false,
  can(h) { return !!(h.ab.parry || this.drill); },
  // is the guard up right now, and how well
  grade(h) { if (h.state !== 'parry' || h.pwon) return 0; const t = h.t - this.READY, k = typeof Trial !== 'undefined' && Trial.k.perfect || 1; if (t < 0 || t > (h.pstale ? this.OPEN * .5 : this.OPEN)) return 0; return !h.pstale && t <= this.PERFECT * k ? 2 : 1; },
};
{
  const H = Hero.prototype, WHITE = [255, 236, 226];
  H.tryParry = function (mx) {
    if (In.buf.parry === undefined || !Parry.can(this) || !In.take('parry', .15)) return false; if (mx) this.dir = mx;
    this.pstale = G.time < (this.pbad || 0); this.pwon = 0; this.to('parry'); this.lockX = 0; Snd.s('slash2', this.pstale ? .55 : 1.7); return true;
  };
  H.sParry = function (dt, mx) {
    this.gravity(dt); if (this.ground) this.vx = damp(this.vx, 0, this.pwon ? 9 : 16, dt); else this.steer(mx, dt, .45);
    if (this.pwon) { // the blow is turned: she may answer at once
      if (this.t > .04) { if (this.tryParry(mx) || this.tryDodge(mx)) return; if (In.take('light', .3)) { const u = In.down.up, d = In.down.down; this.attack(u ? 'up' : d && !this.ground ? 'down' : this.ground ? 'l1' : 'air'); return; } if (In.take('heavy', .3)) { this.to('charge'); this.readyS = false; Snd.s('charge'); return; } if (this.trySpecial() || this.tryJump()) { if (this.state === 'parry') this.to('move'); return; } }
      if (this.t > .26) this.to('move'); return;
    }
    if (this.t >= Parry.END) { this.pbad = G.time + Parry.STALE; this.to('move'); }
  };
  const sweep = (up, t) => { const e = easeOut(clamp(t / .11, 0, 1)), r = ease(clamp((t - .17) / .09, 0, 1)); return { ...up, lean: lerp(lerp(.34, -.3, e), -.14, r), hx: lerp(12, -5, e), hy: lerp(11, 2, e), head: -.2 * e, sx: lerp(26, 9, e), sy: lerp(22, -24, e), sa: lerp(lerp(.9, -2.15, e), -1.5, r), fx: 28, bx: -26 }; };
  // the haft stands before her. When it holds, the shock runs back through her arms
  H.parryPose = function (t) {
    const air = !this.ground, up = { lean: -.14, hx: 0, hy: 6, head: -.05, sx: 22, sy: 6, sa: -1.12, sf: -1, two: 1, fx: 18, bx: -20 }; let o = up;
    if (this.pwon) { const q = clamp(t / .24, 0, 1), k = 1 - q * q; o = this.pwon > 1 ? sweep(up, t) /* the blow is thrown up and away */ : { ...up, lean: -.14 - .24 * k, hx: -9 * k, hy: 8, sx: lerp(12, 22, q), sy: 8, sa: lerp(-1.5, -1.12, q), fx: 22, bx: -26 }; }
    else if (t > Parry.READY + Parry.OPEN) { const q = clamp((t - Parry.READY - Parry.OPEN) / .14, 0, 1); o = { ...up, lean: lerp(-.14, .32, q), head: .18 * q, sx: lerp(22, 12, q), sy: lerp(6, 25, q), sa: lerp(-1.12, -2.5, q), hy: 6 + 4 * q }; } // missed: the weight pulls it back and she is open
    if (air) o = { ...o, fy: -14, by: -18 }; return pose(o);
  };
  H.turnBlow = function (S, kind, g, key) {
    const by = S || {}, P = g > 1, foe = by.x !== undefined && kind !== 'shot', x = this.x + this.dir * 34, y = this.y - 60; this.pwon = g; this.t = 0; this.pbad = 0; this.sq = P ? -.25 : .2;
    this.inv = Math.max(this.inv, P ? .34 : .24); this.turned = foe ? { by, key, m: by.m, t: G.time + .8 } : null; this.vx = -this.dir * (P ? 70 : this.ground ? 330 : 210); this.pulse = P ? 1 : .5;
    G.hitstop = Math.max(G.hitstop, P ? .2 : .07); shake(P ? 15 : 5); ParryFX.make(this, by, P, x, y); Snd.s(P ? 'parryperfect' : 'parry'); FX.sparks(x, y, this.dir, P ? 26 : 9);
    if (P) { G.slow = Math.max(G.slow, .26); this.gain(18); this.rip = Math.max(this.rip, 1.3); } else this.gain(4);
    const move = by.moveN || by.last || by.m || (kind === 'shot' ? 'shot' : ''), e = Parry.last = { perfect: P, kind, by, id: by.id || by.type || kind, move, air: !this.ground, order: Object.keys(this.ab).filter(k => this.ab[k]), t: G.time };
    if (kind === 'shot') { by.gone = true; if (P) Parry.send(this, by); }
    else if (foe && by !== Parry.drill?.f && by.hurt) {
      if (!by.isBoss) by.kx = this.dir * (P ? 320 : 170);
      if (P) { if (by.isBoss) by.poise = Math.max(0, by.poise - by.poiseMax * .28); const was = by.hp; by.hurt(6 * (1 + .35 * this.weapon), this.dir, { through: 1, push: 260, x: x + this.dir * 14, y }); by.flash = 0; if (!by.isBoss && !by.dead && !by.ghost && by.hp <= was && by.anchorY === undefined && by.m !== 'stun') { by.beam = null; by.poise = by.poiseMax; by.ai = by.stunned(1.05); by.m = 'stun'; } }
    }
    for (const f of Parry.heard) f(e, this);
  };
  // a perfect touch sends what was thrown back to where it came from
  Parry.send = function (h, s) {
    const D = h.dir, L = G.foes.filter(f => !f.dead && !f.ghost && sgn(f.x - h.x) === D && Math.abs(f.x - h.x) < 760 && Math.abs(f.y - h.y) < 420).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], x = h.x + D * 34, y = h.y - 60, a = L ? Math.atan2(L.y - L.h * .5 - y, L.x - x) : D > 0 ? 0 : PI, v = 860, r = Math.max(9, s.r || 9);
    G.shots.push(Object.assign({}, s.vx === undefined ? { r: 11, col: s.col || [255, 220, 210] } : s, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, foe: false, cut: false, gone: false, hit: 0, t: 0, life: 1.5, up(q, dt) {
      q.x += q.vx * dt; q.y += q.vy * dt; if (Math.random() < .8) FX.add({ k: 'mote', x: q.x, y: q.y, vx: 0, vy: 0, life: .3, s: 2.6, col: WHITE }); const B = { x0: q.x - r, x1: q.x + r, y0: q.y - r, y1: q.y + r };
      for (const f of G.foes) if (!f.dead && !f.ghost && f.boxes().some(b => overlap(b, B))) { q.gone = true; f.hurt(16 * (1 + .35 * h.weapon), D, { heavy: 1, through: 1, push: 220, x: q.x, y: q.y }); G.hitstop = Math.max(G.hitstop, .05); FX.burst(q.x, q.y, 14, WHITE); return; }
      if (blockedAt(q.x, q.y, { foe: true })) { q.gone = true; FX.burst(q.x, q.y, 8, WHITE); }
    } }));
  };
  const hu0 = H.hurt; H.hurt = function (d, dir, o = {}) {
    const S = o.blade || o.body || o.shot, D = Parry.drill;
    if (this.state === 'dead' || this.inv > 0 || G.state !== 'play') return hu0.call(this, d, dir, o);
    if (S && this.turned) { if (this.turned.by === S && this.turned.key === o.key && this.turned.m === S.m && G.time < this.turned.t) return false; this.turned = null; } // one turned blow stays turned to its end
    const g = o.hard ? 0 : Parry.grade(this);
    if (g && S && dir === -this.dir) { // facing it. Bumping into something that is not attacking is no feat
      if (o.body && ['idle', 'walk', 'rest', 'guard'].includes(S.m)) { this.inv = .2; this.vx = -this.dir * 260; Snd.s('clang', 1.2); return false; }
      this.turnBlow(S, o.blade ? 'blade' : o.body ? 'body' : 'shot', g, o.key); return false;
    }
    if (D && S === D.f && this.hp <= 1) { Parry.end(false); this.inv = 1; return false; } // a lesson does not kill
    const r = hu0.call(this, d, dir, o); if (r && g && !S && !o.hard) { Snd.s('parrymiss'); FX.text(this.x, this.y - 142, 'No blade turns this', '#c9a7a7', 18); } return r;
  };
  // the right trigger dodges until she can parry. After that it parries, and B still dodges
  const po0 = In.poll; In.poll = function () { const on = G.hero && Parry.can(G.hero); PAD.dodge = on ? [1] : [1, 7]; PAD.parry = on ? [7] : []; return po0.apply(this, arguments); };

  // ================= the drill: the guard Ser Corvin used to be strikes, and she must turn four blows in a row, the last at the first touch =================
  const BLOWS = [['wind', .66, 'atk', 420], ['wind2', 1.0, 'atk2', 420], ['wind3', .5, 'atk3', 760], ['wind', .84, 'atk', 460]];
  Parry.begin = function () {
    const h = G.hero, A = 38 * T, B = 53 * T, side = h.x - A > 330 ? -1 : 1, x = clamp(h.x + side * 250, A, B), f = new Foe('knight', x, 25 * T); h.dir = side; h.hp = Math.max(h.hp, Math.min(h.maxhp, 3)); this.want = false;
    Object.assign(f, { ghost: true, contact: 0, tears: 0, alpha: 0, seen: true, dir: -side, hp: 9999, max: 9999, own: 1 }); f.hurt = () => false; Object.defineProperty(f, 'second', { get: () => 1, set() { } }); /* no unforeseen second blow from trial.js in a lesson */ f.sees = () => true; const D = this.drill = { f, n: 0, t: 0, room: G.room.id, say: 0, x0: A - 60, x1: B + 60 };
    f.brain = function* () { while (true) { // it keeps its distance, shows the blow, and gives it
      f.m = 'walk'; let e = 0, side = sgn(f.x - G.hero.x) || 1; const room = q => { const x = G.hero.x + q * 150; return x > D.x0 && x < D.x1; }; if (!room(side) && room(-side)) side = -side;
      while (e < 2.6) { const dt = yield; e += dt; const w = G.hero.x + side * 150 - f.x; if (Math.abs(w) < 16) { f.vx = 0; f.face(); if (e > .55) break; continue; } f.dir = sgn(w); f.vx = f.dir * (Math.abs(w) > 170 ? 240 : 150); }
      const [w, T0, a, v] = BLOWS[D.n % 4]; f.vx = 0; f.face(); f.tell(20, -112); yield* f.mode(w, T0, () => { f.vx = 0; }); const n = D.n, dir = f.dir; D.hit = 0; f.vx = dir * v; Snd.s('slash', .7); yield* f.mode(a, .17, () => { if (f.x < D.x0 && f.vx < 0 || f.x > D.x1 && f.vx > 0 || Math.abs(f.hd) < 60) f.vx = 0; if (!D.hit && f.strike([0, -112, 122, -4])) { D.hit = 1; D.n = 0; D.say = 0; } }); f.vx = 0; yield* f.mode('rest', .5);
    } }; f.ai = f.brain(); G.foes.push(f); Snd.s('bell', .8); FX.ring(x, 25 * T - 50, 150, [236, 224, 214], .6, 4); In.clear();
  };
  Parry.end = function (won) {
    const D = this.drill; if (!D) return; this.drill = null; const f = D.f; f.dead = true; if (G.room && G.room.id === D.room) { FX.ring(f.x, f.y - 50, 170, [236, 224, 214], .7, 4); FX.feathers(f.x, f.y - 50, 8); }
    if (won) G.later = { t: .7, fn: () => grant('parry') }; else { G.hero.to('move'); toast(D.left ? 'The drill can wait. It has waited long enough' : 'Enough. Catch your breath, and ask again'); }
  };
  Parry.heard.push((e, h) => { const D = Parry.drill; if (!D || e.by !== D.f) return; if (D.n < 3) D.n++; else if (e.perfect) { D.n = 4; Parry.end(true); } else D.say = 1; });
  Parry.step = function (dt) {
    { const h = G.hero, q = h && h.turned; if (q && q.by.m !== q.m) h.turned = null; } // the next blow is a new one
    if (this.want && G.state === 'play' && !G.trans && !this.drill) this.begin(); const D = this.drill; if (!D) return; const h = G.hero, f = D.f; D.t += dt; f.alpha = Math.min(.8, D.t * 1.6) + Math.sin(D.t * 5) * .05;
    if (h.state === 'dead' || G.room.id !== D.room) { this.drill = null; f.dead = true; } else if (Math.abs(h.x - f.x) > 660 || Math.abs(h.y - f.y) > 260) { D.left = 1; this.end(false); }
  };
  const uw0 = updateWorld; updateWorld = function (dt) { uw0(dt); Parry.step(dt); };
  const hd0 = drawHUD; drawHUD = function (c, dt) {
    hd0(c, dt); const D = Parry.drill; if (!D) return; const a = clamp(D.t * 2, 0, 1); c.save(); c.globalAlpha = a; Dk.shade(c, VH - 150, VH, .62);
    text(c, D.n < 3 ? `${keyName('parry')}  turn the blow as it lands. Face it` : D.say ? 'Later still. Let it touch the blade' : 'Now a perfect one: at the first touch', VW / 2, VH - 96, 21, '#e6dcd8', 'center', { it: 1, sp: .5 });
    for (let i = 0; i < 4; i++) { const x = VW / 2 + (i - 1.5) * 40, y = VH - 62, on = i < D.n, r = i === 3 ? 15 : 11; poly(c, [[x, y - r], [x + r * .62, y], [x, y + r], [x - r * .62, y]], on ? '#e02a3e' : 'rgba(20,4,10,.8)', on ? '#ffd9d0' : '#8c5a5e', 1.4); if (on) glow(c, x, y, 20, RED, .6); } c.restore();
  };

  // ---- where it is learned: Ser Corvin at the Last Barricade, and after him the place where he stood
  { const t0 = NPCS.corvin.talk; NPCS.corvin.talk = f => { const first = !f.corvin1, L = t0(f), h = G.hero; if (h.ab.parry) return L; if (first) return [...L, 'You carry that blade like something you were handed. Speak to me again, and I will show you the first drill. My arms still have it.']; if (Parry.drill) return ['Eyes on him. Not on me.'];
    return [...(f.corvinDrill ? ['Again, then.'] : [() => { f.corvinDrill = 1; }, 'The first drill. They teach it before they give you a sword.', 'You do not stop a blow. You are small, and it is not interested. You turn it, a little, at the moment it arrives.', 'I cannot show you. I have forgotten how I look when I do it. But the guard I used to be still walks this street, and he has never missed a morning.']), 'Four in a row. The last one as it touches you, and not before.', () => { Parry.want = true; }]; }; }
  (ROOMS.v1.O = ROOMS.v1.O || []).push(['drillpost', 53, 25, 0, 'v1:drillpost']);
  const mt0 = makeThing; makeThing = function (t, x, y, data, key) {
    if (t !== 'drillpost') return mt0.apply(this, arguments); if (!G.flags.boss_maelis || G.hero.ab.parry || G.ord) return null;
    return { t, x, y, data, key, age: 0, prompt: 'keep his watch', reach: 64, light: { r: 170, col: [255, 190, 120] }, use() { if (Parry.drill || Parry.want) return; Snd.s('uiok'); openDialog({ name: 'Ser Corvin\'s Post', lines: ['A candle burns where Ser Corvin stood. Someone small keeps it lit.', 'The stones are worn in the shape of two boots. When you stand in them, a guard comes down the street for the morning drill.', 'Four in a row. The last one as it touches you, and not before.', () => { Parry.want = true; }], tablet: true }); }, update(dt) { this.age += dt; if (G.hero.ab.parry) this.gone = true; },
      draw(c) { ell(c, x, y - 1, 13, 3, 'rgba(236,220,206,.9)', '#2a1c20', 1.2); poly(c, [[x - 5, y - 1], [x - 4.4, y - 19], [x + 4, y - 20], [x + 5, y - 1]], lg(c, x - 5, 0, x + 5, 0, '#fbf4ea', '#cdbdb4', '#8c7a7c'), '#1c1016', 1.4); flame(c, x, y - 20, .85, this.age); } };
  };
  // journeys that had already passed Corvin are told once
  const lr0 = loadRoom; loadRoom = function (id) { Parry.drill = null; Parry.want = false; const r = lr0.apply(this, arguments), f = G.flags; if (G.hero && !G.hero.ab.parry && f.boss_maelis && !f.toldDrill && !G.ord && (id === 'v1' || id === 'v2')) { f.toldDrill = 1; toast('A candle is burning at the Last Barricade, where Ser Corvin stood'); } return r; };
}
