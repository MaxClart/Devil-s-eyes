'use strict';
// ---------- THE LYCORIS ANGEL as a second playable character ----------
// Unlocked by absorbing her. Same body, life, blood and progression as Auren, but her own look, her own moves and her own rules (third design, 2026-12-24):
// petal blades, a double flap and a glide, and Bloom marks that her heavier blows burst. Every art and its look is in js/angelarts.js.
// special = Red Thread | up+special = the Closing Flower | down+special = Garden of Rest (air: the Fall) | dodge = she turns to petals and an echo cuts the way she went
// Six petals round the badge fill as she fights; with all six, heavy+special together = Higan.
const AMOVES = (() => {
  const k = (lean = 0, o = {}) => [K(0, { lean: lean - .1, ...o }), K(.2, { lean, ...o }), K(.5, { lean: lean * .5, ...o })];
  const m = (o, lean) => ({ push: 170, k: k(lean), ...o });
  return {
    l1: m({ dur: .34, on: [.06, .15], sweet: .2, dmg: 9, next: 'l2', snd: 'slash', box: [-24, -130, 150, 4], step: 190 }, .15),
    l2: m({ dur: .34, on: [.05, .15], sweet: .2, dmg: 9, next: 'l3', snd: 'slash2', box: [-24, -84, 150, 4], step: 170 }, .22),
    l3: m({ dur: .44, on: [.07, .24], sweet: .28, dmg: 12, push: 230, next: 'l4', snd: 'slash', both: 1, box: [-122, -120, 126, 0], step: 200 }, .1),
    l4: m({ dur: .62, on: [.14, .27], sweet: .44, dmg: 22, push: 380, heavy: 1, next: 'l1', snd: 'heavy', box: [-20, -140, 172, 6], step: 300, slam: 1 }, .3),
    air: m({ dur: .32, on: [.05, .14], sweet: .2, dmg: 9, push: 150, next: 'air2', snd: 'slash', box: [-34, -122, 126, 24] }, .12),
    air2: m({ dur: .32, on: [.05, .14], sweet: .2, dmg: 9, push: 150, next: 'air', snd: 'slash2', box: [-34, -136, 126, 10] }, .06),
    up: m({ dur: .36, on: [.06, .17], sweet: .22, dmg: 10, push: 60, next: 'l1', snd: 'slash2', box: [-82, -214, 88, -60] }, -.1),
    down: m({ dur: .34, on: [.05, .19], sweet: .22, dmg: 9, push: 0, next: 'air', snd: 'slash', box: [-72, -44, 80, 78], pogo: 1 }, .3),
    heavy: m({ dur: .56, on: [.05, .2], sweet: .4, dmg: 28, push: 440, heavy: 1, next: 'l1', snd: 'heavy', both: 1, box: [-132, -140, 172, 6], step: 0, slam: 1 }, .1),
    dash: m({ dur: .4, on: [.04, .15], sweet: .26, dmg: 14, push: 240, next: 'l1', snd: 'slash2', box: [-20, -115, 146, 4], step: 500 }, .5),
    aweb: m({ dur: .5, on: [9, 9], sweet: .4, dmg: 0, next: 'l1', snd: 'heavy', box: [0, 0, 0, 0] }, -.1),
    agarden: m({ dur: .55, on: [9, 9], sweet: .45, dmg: 0, next: 'l1', snd: 'heavy', box: [0, 0, 0, 0] }, .2),
    abloom: m({ dur: .6, on: [9, 9], sweet: .5, dmg: 0, next: 'l1', snd: 'heavy', box: [0, 0, 0, 0] }, -.15),
    fall: m({ dur: 9, on: [.12, 9], sweet: 9, dmg: 26, push: 200, heavy: 1, next: 'l1', snd: 'heavy', both: 1, box: [-52, -60, 60, 50] }, .4),
  };
})();
(() => {
  const H = Hero.prototype, MOVE_KEYS = Object.keys(AMOVES), saved = {};
  const swap = on => { for (const k of MOVE_KEYS) { if (on) { saved[k] = MOVES[k]; MOVES[k] = AMOVES[k]; } else MOVES[k] = saved[k]; } };
  H.form = 'auren'; H.swcd = 0; H.flaps = 1; H.glideT = 0; H.higan = 0;
  const isA = h => h.form === 'angel';
  const mark = (f, h) => { if (!f || f.dead || !f.hp) return; if (G.time - (f.bloomAt || -99) > 7) f.bloom = 0; f.bloom = Math.min(3, (f.bloom || 0) + 1); f.bloomAt = G.time; FX.petals(f.x, f.y - f.h * .8, 3, [210, 130, 255]); light(h, .22); };
  const light = (h, n) => { const a = h.higan; h.higan = Math.min(6, a + n); if (a < 6 && h.higan >= 6) { Snd.s('ready'); h.pulse = 1; LycArts.ringOut(h.x, h.y - 70, 230, LycArts.red); LycArts.spray(h.x, h.y - 80, { pal: LycArts.red, n: 14, sp: 420, L: 28, feather: .3 }); FX.text(h.x, h.y - 150, `Higan: ${keyName('heavy')} + ${keyName('special')}`, '#ffc4d0', 18); } };
  const detonate = (f, h) => { if (!f || f.dead || G.time - (f.bloomAt || -99) > 7 || !f.bloom) return; const n = f.bloom; f.bloom = 0; const x = f.x, y = f.y - f.h * .6; f.hurt(n * 11 * (1 + .35 * h.weapon), sgn(f.x - h.x), { heavy: 1, push: 160, x, y }); LycArts.burstMark(x, y, n); Snd.s('perfect', .8 + n * .12); h.gain(n * 4); light(h, n * .18); G.hitstop = Math.max(G.hitstop, .06); };
  Lyc.mark = mark; Lyc.detonate = detonate;
  // wrappers
  const upd = H.update; H.update = function (dt) {
    this.swcd -= dt; if (this.form === 'angel' && !this.ahair) { this.ahair = [0, 1, 2, 3, 4, 5].map(i => new Chain(10, 8 + i % 3 * .9, 160, .5)); this.ahair.forEach(c => c.snap(this.x, this.y - 100, -this.dir)); }
    if (In.hit.switch && G.flags.angel && this.trySwitch()) { }
    if (!isA(this)) return upd.call(this, dt);
    this.aw = this.aw || 0; if (this.ground) { this.flaps = 1; this.glideT = 0; }
    if (this.higan >= 6 && In.down.heavy && In.buf.special !== undefined && ['move', 'atk', 'charge'].includes(this.state) && !this.auto && !G.scene) { In.take('special'); this.higan = 0; this.to('move'); this.vx = 0; LycArts.higan(this); return; }
    const st0 = this.state, x0 = this.x; swap(true); try { upd.call(this, dt); } finally { swap(false); }
    this.gliding = false; const mid = this.mid; LycArts.presence(this, dt);
    if (this.state === 'atk' && !this.bfx && this.mv && this.t >= this.mv.on[0] - .012) { this.bfx = true; if (mid === 'fall') LycArts.dive(this); else if (this.mv.dmg) LycArts.slash(this, mid); }
    if (this.state === 'atk' && this.slammed && !this.qfx) { this.qfx = true; LycArts.quake(this.x + this.dir * 90, this.y, mid === 'heavy' ? 260 : 200); }
    if (this.state === 'atk' && !this.afx) { const t = this.t; if (mid === 'aweb' && t > .1) { this.afx = true; LycArts.web(this); } else if (mid === 'abloom' && t > .12) { this.afx = true; LycArts.bloom(this); } else if (mid === 'agarden' && t > .16) { this.afx = true; LycArts.garden(this); }
      else if (mid === 'l4' && this.slammed) { this.afx = true; LycArts.arc({ side: 'ally', x: this.x + this.dir * 70, y: this.y - 62, dir: this.dir, sp: 760, r: 92, a0: -1.3, a1: 1.3, w: 52, life: .55, dmg: 10, onhit: f => mark(f, this) }); } }
    if (mid === 'land' && this._mid === 'fall') LycArts.crater(this); this._mid = mid;
    // the Veil: she comes apart in petals; her echo stays where she was and cuts along the way she went
    if (this.state === 'dodge' && st0 !== 'dodge') LycArts.veil(this, x0);
  };
  const att = H.attack; H.attack = function (id) { att.call(this, id); this.afx = this.bfx = this.qfx = false; };
  const ts = H.trySpecial; H.trySpecial = function () {
    if (!isA(this)) return ts.call(this); if (In.buf.special === undefined) return false; const u = In.down.up, d = In.down.down, m = u ? 'abloom' : d ? this.ground ? 'agarden' : 'fall' : 'aweb'; if (!In.take('special')) return false;
    if (this.blood < 25) { Snd.s('gazeoff'); FX.text(this.x, this.y - 120, 'not enough blood', '#d88', 16); return false; } this.blood -= 25; this.attack(m); this.thrown = false; return true;
  };
  const tj = H.tryJump; H.tryJump = function () { const r = tj.call(this); if (r || !isA(this)) return r; if (!this.ground && this.coyote <= 0 && this.flaps > 0 && In.take('jump')) { this.flaps--; this.vy = -JUMP * .92; this.sq = -.5; this.wingT = 0; this.spring = false; Snd.s('wing', 1.1); LycArts.spray(this.x, this.y - 60, { n: 9, dir: PI / 2, spread: .8, sp: 420, L: 28, feather: .8 }); LycArts.ringOut(this.x, this.y - 6, 120, LycArts.vio, .3, .4); return true; } return false; };
  const sm = H.sMove; H.sMove = function (dt, mx, locked) { sm.call(this, dt, mx, locked); if (isA(this) && !this.ground && this.state === 'move' && In.down.jump && this.vy > 60 && this.glideT < 1.8) { this.vy = Math.min(this.vy, 92); this.glideT += dt; this.gliding = true; if (mx) this.vx += mx * 900 * dt * (Math.abs(this.vx) < RUN * 1.1 ? 1 : 0); if (Math.random() < dt * 14) FX.petals(this.x - this.dir * 18, this.y - 70, 1, [200, 120, 255]); } };
  const td = H.tryDodge; H.tryDodge = function (mx) { if (!isA(this) || this.ground || !this.adash) return td.call(this, mx); const had = this.ab.step; this.ab.step = 1; try { return td.call(this, mx); } finally { this.ab.step = had; } };
  const sw = H.sweep; H.sweep = function (m) { if (!isA(this)) return sw.call(this, m); const before = new Set(this.hitSet); sw.call(this, m); for (const f of this.hitSet) if (f && f.foe && !before.has(f)) { if (m.heavy && (this.mid === 'heavy' || this.mid === 'l4' && this.cad >= 2)) { mark(f, this); detonate(f, this); } else if (this.mid === 'heavy' || this.mid === 'fall') detonate(f, this); else mark(f, this); } };
  const sl = H.slam; H.slam = function (r, k) { const rg0 = FX.ring; if (isA(this)) FX.ring = () => { }; try { sl.call(this, r, k); } finally { FX.ring = rg0; } if (isA(this)) for (const f of G.foes) if (!f.dead && Math.abs(f.x - this.x) < r + 40) detonate(f, this); };
  const cl = H.cloth; H.cloth = function (dt) {
    if (!isA(this)) return cl.call(this, dt); const n = Math.max(1, Math.ceil(dt / .0085)), d = dt / n, w = Math.sin(G.time * 1.3) * 90 + Math.sin(G.time * 3.1) * 50 - 40 * this.dir, wind = w - this.vx * 1.5;
    for (let i = 0; i < n; i++) this.ahair.forEach((c, j) => { const a = this.W([-2 - j * .6, -106 + j * 1.4]); c.step(a[0], a[1], d, wind + Math.sin(G.time * 2.3 + j) * 90, -this.vy * .7, this.dir); });
  };
  const dr = H.draw; H.draw = function (c) { if (!isA(this)) { dr.call(this, c); if (G.flags.angel && !this.noEye && G.room) { const R = this.rig(), q = this.W(R.at(8, -22.5)); glow(c, q[0], q[1], 26, [200, 110, 255], .3 + Math.sin(G.time * 2) * .08); } return; } this.drawAngel(c); };
  H.trySwitch = function () {
    if (this.swcd > 0 || G.trans || G.state !== 'play' || !['move', 'atk', 'charge'].includes(this.state) || this.auto || G.scene) return false;
    if (this.state === 'atk' && this.t < this.mv.on[1] + .04 && this.mv.dmg) return false;
    const to = isA(this) ? 'auren' : 'angel', pic = LycArts.snap(this, to === 'auren' ? LycArts.vio : null); this.form = to; G.flags.form = to; this.swcd = 1.1; this.inv = Math.max(this.inv, .5); this.cad = 0; this.to('move'); this.aw = 0; if (to === 'angel' && !this.ahair) { this.ahair = [0, 1, 2, 3, 4, 5].map(i => new Chain(10, 8 + i % 3 * .9, 160, .5)); } if (this.ahair) this.ahair.forEach(c => c.snap(this.x, this.y - 100, -this.dir)); this.snapCloth();
    this.pulse = 1; if (to === 'angel') { this.aw = 1; LycArts.awaken(this, !H.woke, pic); H.woke = 1; } else LycArts.unveil(this, pic); return true;
  };
  // ---- drawing
  H.drawAngel = function (c) {
    const P = this.P, st = this.state, t = this.t, g = G.time, s = .58, air = !this.ground, mid = this.mid, m = this.mv, dtt = Math.min(.05, g - (this._dt || g)); this._dt = g;
    let target = st === 'atk' ? .95 : st === 'dodge' ? 1 : air ? (this.gliding ? 1 : .8) : Math.abs(this.vx) > 40 ? .3 : 0; if (st === 'sit' || st === 'dead' || st === 'wake') target = 0; this.aw = damp(this.aw || 0, target, 9, dtt);
    const o = { t: g, lean: P.lean * .8, head: P.head * .6, wing: this.aw, flap: Math.sin(g * (air ? 13 : 3)) * (air ? .9 : .25), sway: clamp(this.vx * this.dir / RUN, -1, 1), vx: this.vx * this.dir, brooch: 'eye', look: this.look ? [this.look[0], this.look[1]] : null, glow: Math.max(this.pulse, G.gaze) + .2, wsz: 1, crown: .7, cry: st === 'hurt' || st === 'dead' ? 1 : .15, hl: 1, air: air ? .8 : 0 };
    o.hairPts = this.ahair ? this.ahair.map(ch => ch.p.map(p => [(p.x - this.x) * this.dir / s, (p.y - this.y) / s])) : null;
    if (st === 'atk' && m) { const q = clamp(t / (m.on[1] > 8 ? m.dur * .5 : m.on[1] + .04), 0, 1), u = ease(q);
      if (mid === 'l1' || mid === 'air') { o.wa = lerp(-.9, 3.0, u); o.wingFront = true; } else if (mid === 'l2' || mid === 'air2') { o.wa = lerp(2.9, -.2, u); o.wingFront = true; } else if (mid === 'l3') { o.wa = lerp(-.9, 2.9, u); o.wb = o.wa; o.wingFront = true; } else if (mid === 'l4' || mid === 'heavy') { o.wa = lerp(-1.2, 3.3, u); o.wb = lerp(-1, 2.4, u); o.wingFront = true; o.wsz = 1.25; } else if (mid === 'up') { o.wa = lerp(-1, .5, u); o.wingFront = true; } else if (mid === 'down') { o.wa = lerp(0, 3.6, u); o.wingFront = true; } else if (mid === 'dash') { o.wa = 2.4; o.wingFront = true; o.lean = .6; } else if (mid === 'aweb') { const v = easeOut(clamp((t - .26) / .12, 0, 1)); o.armF = [lerp(66, 22, v), lerp(-228, -150, v)]; o.armB = [lerp(-58, 14, v), lerp(-228, -160, v)]; o.glow = 1.4; o.wa = -.6 * v; o.lean = .16 * v; } else if (mid === 'abloom' || mid === 'agarden') { const dn = mid === 'agarden'; o.armF = dn ? [60, -96] : [34, -250]; o.armB = dn ? [-40, -110] : [-4, -250]; o.glow = 1.4; o.wa = .1; if (dn) o.lean = .22; } else if (mid === 'fall' || mid === 'land') { o.wing = .15; o.lean = .5; o.head = .2; }
    } else if (st === 'dodge') { o.lean = .9; o.wa = -.6; o.wingFront = false; } else if (st === 'charge') { const q = Math.min(1, t / .5); o.wa = -1.3 * q; o.wb = o.wa; o.wsz = 1 + q * .25; o.glow = 1 + q; o.armF = [30, -245]; o.armB = [-4, -248]; } else if (st === 'heal') { o.armF = [26, -250]; o.head = -.3; o.glow = 1 + Math.sin(g * 14) * .3; } else if (st === 'sit' || st === 'dead') { o.kn = 1; o.eye = st === 'dead' ? 0 : 1; o.lean = .15 + (st === 'dead' ? .3 : 0); } else if (st === 'hurt') { o.lean = -.35; o.eye = .5; }
    else if (!air && Math.abs(this.vx) > 40) { o.lean = .22; o.dy = Math.sin(g * 14) * 2; }
    if (this.inv > 0 && this.inv < 2 && st !== 'dodge' && st !== 'dead' && Math.sin(g * 42) > .45) c.globalAlpha = .5;
    if (st === 'dodge') { LycArts.veilDraw(c, this); return; }
    c.save(); c.translate(this.x, this.y); c.scale(this.dir * (1 + this.sq * .12), 1 - this.sq * .14); const B = BIOME[G.room ? G.room.b : 'crypt'];
    figure(c, d => { d.scale(s, s); Angel.draw(d, o); }, { w: 262, up: 262, down: 62, rim: rgb(B.rim), line: '#0d0416', shade: 'rgb(40,20,84)', depth: 3.5, rimA: .8, lw: 1.5 });
    c.restore(); c.globalAlpha = 1;
  };
  // the badge: who she is now, and six petals that light one after another
  Lyc.badge = c => {
    const h = G.hero; if (!h) return; const x = VW - 74, y = VH - 76, a = h.form === 'angel', cd = clamp(h.swcd / 1.1, 0, 1), full = h.higan >= 6, t = G.time, P = full ? LycArts.red : LycArts.vio; c.save(); c.globalAlpha = a ? 1 : .8; if (full && a) glow(c, x, y, 74, P.g, .5 + Math.sin(t * 5) * .2);
    for (let i = 0; i < 6; i++) { const q = clamp(h.higan - i, 0, 1), an = -PI / 2 + i / 6 * TAU; LycArts.petal(c, x + Math.cos(an) * 25, y + Math.sin(an) * 25, an, 22, 6.5, .35, q >= 1 ? P : { ...LycArts.vio, mid: '#2a1840', deep: '#1a0c2c', hot: '#4a3468', core: '#4a3468' }, q >= 1 ? 1 : .55 + q * .3); }
    ell(c, x, y, 25, 25, '#0c0416', a ? P.hot : '#ff6a72', 2.2); if (cd > 0) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, 25, -PI / 2, -PI / 2 + TAU * cd); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); }
    if (a) LycArts.front(c, x, y, 21, t * .3, P); else { line(c, [[x - 10, y + 10], [x - 2, y - 12], [x + 10, y - 8]], '#ff6a72', 2.6); } text(c, full && a ? `${keyName('heavy')} + ${keyName('special')}` : keyName('switch'), x, y + 64, 13, full && a ? '#ffc4d0' : '#d8c8e8', 'center'); c.restore(); };
  // keep the chosen form on load and respawn
  const bg0 = begin; begin = function (st) { bg0(st); const h = G.hero; h.form = G.flags.angel && G.flags.form === 'angel' ? 'angel' : 'auren'; h.swcd = 0; if (h.form === 'angel') { h.ahair = [0, 1, 2, 3, 4, 5].map(i => new Chain(10, 8 + i % 3 * .9, 160, .5)); h.ahair.forEach(cc => cc.snap(h.x, h.y - 100, -h.dir)); } };
  // bloom marks above foes
  const fd = Foe.prototype.draw; Foe.prototype.draw = function (c) { fd.call(this, c); if (this.bloom && !NOGLOW) LycArts.marks(c, this); };
})();
