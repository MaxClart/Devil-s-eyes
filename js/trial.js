'use strict';
// ---------- THE THREE TRIALS: difficulty that changes how the world behaves, not how much life it has ----------
// Loaded after every creature and boss file. Works by wrapping Foe / Hero methods, so each creature keeps its own behaviour.
// The chosen trial is saved in G.flags.trial, so old saves simply continue on Nightmare.
const TRIALS = {
  //        wind-up, rest, boss wind-up, boss rest, attackers at once, pause between them, chance of a second blow, evade, punishes healing
  story: { name: 'Story', sub: 'The Eye is kind', wind: 1.32, rest: 1.35, bwind: 1.25, brest: 1.35, crowd: 1, gap: .75, follow: 0, evade: 0, heal: 0, pogo: 0, press: 0, stun: 1.2, elite: 0, extra: 0, perfect: 1.7, clash: .2, inv: 1.5, hazard: 1, regen: 60, mend: 1.4, greed: 0, boss: [1, 1, 1.15], p2: .36, more: [0, 0, 0], third: 0,
    lines: ['Foes give long warnings and come at you one at a time.', 'Once between rests, the Eye refuses a killing blow.', 'If you fall, you wake at the last door you came through and keep your tears.', 'Healing is quicker and blood returns by itself.'] },
  nightmare: { name: 'Nightmare', sub: 'As it was meant to be', wind: 1, rest: .85, bwind: 1, brest: .88, crowd: 2, gap: .3, follow: .36, evade: .3, heal: .6, pogo: 3, press: 4, stun: .85, elite: .06, extra: 0, perfect: 1, clash: .12, inv: 1, hazard: 1, regen: 30, mend: 1, greed: 7, boss: [1.35, 1.35, .85], p2: .52, more: [.22, .34, .34], third: 0,
    lines: ['Foes attack in pairs, chain their blows, slip away from yours and rush you when you heal.', 'Marked elites walk among them. Bosses know their whole art.', 'Greed is answered: strike a resting boss too long and it strikes back.'] },
  devil: { name: 'Devil', sub: 'Nothing here is allowed to die', wind: .88, rest: .64, bwind: .9, brest: .68, crowd: 3, gap: .14, follow: .62, evade: .5, heal: 1, pogo: 2, press: 3, stun: .65, elite: .2, extra: .5, perfect: .8, clash: .1, inv: .85, hazard: 2, regen: 12, mend: .88, greed: 5, boss: [1.6, 1.8, .65], p2: .62, more: [.4, .5, .6], third: .27, rise: 1, debt: 6, camp: 2.8,
    lines: ['The slain get up again unless a heavy blow, a riposte or a blood art ends them, or you cut what remains.', 'A mended wound is a debt: until you land six clean cuts, the next blow takes two lives.', 'More foes, ambushes and elites. Thorns and water wound twice. Stand still and the ground finds you.', 'Bosses learn new attacks and a third, last phase. Only here are the Devil\'s rewards.'] },
};
const Trial = {
  list: ['story', 'nightmare', 'devil'], last: -9,
  get id() { return TRIALS[G.flags.trial] ? G.flags.trial : 'nightmare'; },
  get k() { return this.mod || (G.flags.plus ? this.deeper(this.id, G.flags.plus) : TRIALS[this.id]); }, // `mod` lets a custom challenge bring its own rules
  // New Game Plus: the same trial, with more marks, more company and great ones who know more
  deeper(id, n) { n = Math.min(n, 4); const q = id + n; this.D = this.D || {}; if (this.D[q]) return this.D[q]; const K = TRIALS[id]; return this.D[q] = Object.assign({}, K, { elite: K.elite + .1 * n, extra: Math.min(.85, K.extra + .2 * n), follow: Math.min(.85, K.follow + .1 * n), crowd: K.crowd + (n > 1 ? 1 : 0), boss: [K.boss[0] * (1 + .15 * n), K.boss[1] * (1 + .15 * n), K.boss[2]], more: K.more.map(m => Math.min(.7, m + .06 * n)), third: K.third || (n > 1 && id !== 'story' ? .24 : 0) }); },
  set(id) { const f = G.flags, from = this.id; if (id !== 'devil') f.trialBroken = 1; else if (from !== 'devil') f.trialBroken = 1; f.trial = id; },
  // the pack takes turns: may this one begin a blow now?
  may(f) { if (f.linked || f.isBoss || f.anchorY !== undefined) return true; const K = this.k; if (G.time - this.last < K.gap && G.time >= this.last) return false; let n = 0; for (const g of G.foes) if (g !== f && g.linked && !g.dead && !g.isBoss && G.time - g.linkT < 3.5 && Math.abs(g.x - f.x) < 1000) n++; return n < K.crowd; },
  link(f) { if (!f.linked) { f.linked = 1; f.linkT = this.last = G.time; } },
};
const WIND_RE = /^(w(?!alk|ilt|eak|all|ake)\w*|crouch|aim|squint|fold|lift|rear|swing|tip|sew)$/, REST_RE = /^(rest|land|stunned|stuck)$/, FREE_RE = /^(walk|idle|stalk|run|guard|glide|run)$/;
// the two great ones who hang out of reach give fewer openings, so they rest longer and add fewer of the new blows
const EASE = { thalassa: 1, unborn: 1 };
const SMALL = { nurseling: 1, sewnhalf: 1 };

// ---- the second blow of a chain, by kind of body
const SECOND = { sewn: 'over', gleaner: 'lunge', muzzle: 'snap', churn: 'quake', flensman: 'lunge', kite: 'dive', doorman: 'lunge', snuffer: 'over', hart: 'quake', seamstress: 'lunge', bridesmaid: 'dive', cantor: 'ring', drowner: 'quake', lamprey: 'lunge', pourman: 'quake', tongs: 'snap', nailswarm: 'dive', molar: 'quake', courtier: 'lunge', candlebearer: 'spear', chandelier: 'lunge', echo: 'over', lilyspider: 'snap', bloomward: 'quake', petalwisp: 'dive', shroud: 'lunge', guard: 'lunge', hound: 'snap', moth: 'dive', smith: 'quake', knight: 'lunge' };
const Chain2 = {
  *lunge(f, w = .34) { f.face(); f.tell(f.w * .7, -f.h * .7); yield* f.mode('wind', w, brake(f)); const d = f.dir; Snd.s('slash2', .8); yield* f.mode('atk', .2, () => { f.vx = f.edge(d) ? 0 : d * 540; f.strike([-6, -f.h, f.w / 2 + 62, -6]); }); f.vx = 0; },
  *snap(f) { f.face(); f.tell(f.w * .6, -f.h * .8); yield* f.mode('wind', .3, brake(f, 12)); const v = clamp(Math.abs(f.hd) * 2.2, 180, 520); f.m = 'atk'; hop(f, f.dir * v, -360); Snd.s('slash2', .7); yield* landed(f, () => f.strike([-10, -f.h, f.w / 2 + 26, 0])); f.vx = 0; },
  // over her head, and back again from the other side
  *over(f) { f.face(); const d = f.dir, x = G.hero.x + d * 120; if (Math.abs(f.hd) > 230 || blockedAt(x, f.y - 30, f) || Math.abs(groundUnder(x, f.y - 20) - f.y) > 30) return yield* this.lunge(f); f.tell(0, -f.h - 10); yield* f.mode('wind', .26, brake(f, 12)); hop(f, (x - f.x) / .56, -660); Snd.s('jump', .7); f.m = 'atk'; yield* landed(f); f.vx = 0; yield* this.lunge(f, .28); },
  *quake(f) { f.face(); f.tell(0, -f.h - 8); yield* f.mode('wind', .5, brake(f)); Snd.s('slam', .9); shake(7); FX.dust(f.x, f.y, 18); FX.ring(f.x, f.y - 6, 130, f.col, .35, 6); for (const d of [-1, 1]) G.shots.push(floorWave(f.x + d * 40, f.y, d, 340, f.col, .9, 42)); yield* f.mode('atk', .18, () => f.strike([-f.w / 2 - 30, -f.h * .8, f.w / 2 + 50, 0])); },
  *dive(f) { f.face(); f.tell(0, -f.h * .5); yield* f.mode('wind', .3, brake(f, 10)); const h = G.hero, a = Math.atan2(h.y - 46 - (f.y - f.h / 2), h.x - f.x); Snd.s('wing', 1.4); yield* f.mode('atk', .36, () => { f.vx = Math.cos(a) * 600; f.vy = Math.sin(a) * 600; if (f.hitX || f.ground) f.vx = f.vy = 0; f.strike([-f.w * .45, -f.h, f.w * .45, 0]); }); f.vy = -140; },
  *ring(f) { f.tell(0, -f.h); yield* f.mode('wind', .4, brake(f)); Snd.s('bell', .9); G.shots.push(waveShot(f.x, f.y - 36, 380, f.col, 430, 14)); yield* f.mode('atk', .3, brake(f)); },
  *spear(f) { f.tell(0, -f.h); yield* f.mode('wind', .4, brake(f)); for (let i = 0; i < 2; i++) { G.shots.push(lightSpear(G.hero.x + G.hero.vx * .25, f.col, .6)); yield* f.mode('atk', .26, brake(f)); } },
  *rising(f) { f.tell(0, -f.h - 14); yield* f.mode('wind', .28, brake(f, 14)); Snd.s('slash', 1.2); FX.ring(f.x, f.y - f.h, 90, f.col, .3, 5); yield* f.mode('atk', .2, () => f.strike([-f.w / 2 - 20, -f.h - 118, f.w / 2 + 20, -f.h * .4])); },
  // away from the scythe, then in again
  *evade(f) { f.face(); Snd.s('dodge', 1.2); FX.dust(f.x, f.y, 6, f.dir); hop(f, -f.dir * 430, -230); const back = -f.dir; yield* landed(f, () => { if (f.edge(back)) f.vx *= .8; }); f.vx = 0; if (Math.random() < .55 && Trial.may(f)) { Trial.link(f); f.second = 1; yield* this.lunge(f, .28); yield* f.mode('rest', .6, brake(f)); } },
};
(() => {
  const F = Foe.prototype, tell0 = F.tell, mode0 = F.mode, hurt0 = F.hurt, die0 = F.die, draw0 = F.draw, strike0 = F.strike, up0 = F.update;
  F.tell = function (x = 30, y = -60) { if (!this.isBoss && !Trial.may(this)) { this.held = [x, y]; return; } Trial.link(this); this.held = null; tell0.call(this, x, y); };
  F.mode = function* (m, t, fn) {
    const K = Trial.k, boss = this.isBoss;
    if (WIND_RE.test(m)) {
      if (!boss) { let e = 0; while (!Trial.may(this) && e < 1.5) { const dt = yield; e += dt; this.face(); this.vx = damp(this.vx, 0, 8, dt); if (this.fly) this.vy = damp(this.vy, 0, 8, dt); } Trial.link(this); if (this.held) { const p = this.held; this.held = null; tell0.call(this, ...p); } }
      t *= boss ? K.bwind : K.wind * (this.mark === 'frenzy' ? .8 : 1);
    } else if (this.held) { const p = this.held; this.held = null; tell0.call(this, ...p); }
    if (REST_RE.test(m)) {
      if (!boss && t >= .45 && !this.second && this.linked && SECOND[this.type] && Math.random() < (this.mark === 'frenzy' ? 1 : K.follow) && Math.abs(this.hd) < 290 && Math.abs(G.hero.y - this.y) < 150 && G.hero.state !== 'dead') { this.second = 1; yield* f_mid(this); yield* Chain2[SECOND[this.type]](this); }
      this.linked = 0; t = t < .3 ? t : Math.max(.28, t * (boss ? K.brest * (EASE[this.id] && this.phase < 3 ? 1.35 : 1) : K.rest * (this.mark === 'frenzy' ? .75 : 1)));
      this.m = m; this.q = 0; this.greed = 0; let e = 0; while (e < t) { const dt = yield; e += dt; this.q = Math.min(1, e / t); if (fn) fn(dt, this.q); if (boss && K.greed && this.greed >= K.greed && Boss.answer && !this.down) { this.greed = 0; yield* Boss.answer(this); return; } if (boss && K.heal && G.hero.state === 'heal' && G.hero.t > .3 && e > t * .45 && Math.random() < K.heal * dt * 6) return; }
      return;
    }
    yield* mode0.call(this, m, t, fn);
  };
  const f_mid = function* (f) { let e = 0; while (e < .1) { const dt = yield; e += dt; f.vx = damp(f.vx, 0, 10, dt); } };
  // while a creature walks or waits it also watches what she does
  F.brain = function* () { while (true) { this.m = 'idle'; this.linked = 0; this.second = 0; this.held = null; yield* watch(this, this.s.ai(this)); yield 0; } };
  const calm = f => !f.ghost && !f.noclip && !f.beam && !f.hook && !f.sink && !f.u && f.anchorY === undefined && !f.up;
  function* watch(f, g) {
    let dt = 0; for (; ;) {
      const r = g.next(dt); if (r.done) return; dt = yield; const K = Trial.k, h = G.hero; if (!K.evade || !h || SMALL[f.type] || !SECOND[f.type] || !(f.seen || f.told) || !calm(f)) continue; const d = Math.abs(f.hd), dy = Math.abs(h.y - f.y), free = FREE_RE.test(f.m), rest = f.m === 'rest';
      if (K.pogo && f.pogo >= K.pogo && (free || rest) && !f.fly) { f.pogo = 0; Trial.link(f); f.second = 1; yield* Chain2.rising(f); yield* f.mode('rest', .5, brake(f)); return; }
      // cut one of them too often without pause and it breaks out
      if (K.press && f.press >= K.press && (free || rest || f.m === 'mid') && !Trial.k.soft) { f.press = 0; Trial.link(f); f.second = 1; if (f.fly) yield* Chain2.dive(f); else if (f.s.mass) yield* Chain2.quake(f); else { yield* Chain2.evade(f); return; } yield* f.mode('rest', .55, brake(f)); return; }
      if ((free || rest) && h.state === 'heal' && h.t > .12 && d < 620 && dy < 130 && f.hs !== h.hitSet && (f.healT || 0) < G.time) { f.healT = G.time + 1.6; if (Math.random() < K.heal && Trial.may(f)) { Trial.link(f); f.second = 1; if (f.fly) yield* Chain2.dive(f); else { if (d > 150) { let e = 0; f.m = f.type === 'muzzle' ? 'run' : 'walk'; while (e < .7 && Math.abs(f.hd) > 130) { const q = yield; e += q; f.face(); f.vx = f.edge() ? 0 : f.dir * 420; } f.vx = 0; } yield* Chain2.lunge(f, .3); } yield* f.mode('rest', .6, brake(f)); return; } }
      if (free && !f.fly && !f.s.mass && f.ground && h.state === 'atk' && h.mv.dmg && h.t < h.mv.on[0] && d < 165 && dy < 90 && sgn(-f.hd) === h.dir && f.hs !== h.hitSet) { f.hs = h.hitSet; if (Math.random() < K.evade && !f.edge(-sgn(f.hd)) && !blockedAt(f.x - sgn(f.hd) * 70, f.y - 20, f)) { yield* Chain2.evade(f); return; } }
    }
  }
  F.strike = function (b, d) { G.striker = this; const r = strike0.call(this, b, d); G.striker = null; return r; };
  F.hurt = function (d, dir, o = {}) {
    const K = Trial.k, was = this.hp, h = G.hero; this.lastO = o;
    if (!this.isBoss && !this.dead) for (const g of G.foes) if (g.mark === 'ward' && g !== this && !g.dead && dist(g.x, g.y, this.x, this.y) < 330) { d *= .3; g.wardT = G.time; FX.ring(this.x, this.y - this.h / 2, 60, [255, 214, 140], .25, 3); break; }
    if (h && h.mid === 'down' && h.state === 'atk') { if (G.time - (this.pogoT || -9) > 1.6) this.pogo = 0; this.pogo = (this.pogo || 0) + 1; this.pogoT = G.time; }
    if (G.time - (this.pressT || -9) > 1.1) this.press = 0; this.press = (this.press || 0) + 1; this.pressT = G.time;
    const r = hurt0.call(this, d, dir, o); if (r) { if (this.isBoss && REST_RE.test(this.m) && !o.heavy) this.greed = (this.greed || 0) + 1; if (h && h.debt > 0 && this.hp < was) { h.debt--; if (!h.debt) { FX.text(h.x, h.y - 130, 'Debt paid', '#ffd9d4', 18); Snd.s('perfect', .8); } } } return r;
  };
  const st0 = F.stunned; F.stunned = function* (t) { this.linked = 0; this.held = null; this.press = 99; yield* st0.call(this, t * (this.isBoss ? Trial.k.boss[2] : Trial.k.stun)); };
  F.update = function (dt) { const v = this.mark === 'frenzy' && !this.dead && FREE_RE.test(this.m) ? 1.25 : 1; up0.call(this, dt * v); };

  // ---- the marked: rare elites. Always the same ones in the same places
  const MARKS = { ward: ['Warder', 'Whoever stands near a Warder is shielded. Cut the Warder down first.', [255, 206, 120]], frenzy: ['Frenzied', 'The Frenzied never let a blow stand alone.', [255, 60, 60]], weep: ['Weeping', 'A Weeping one leaves its grief behind. Step away when it falls.', [150, 200, 255]] };
  Trial.MARKS = MARKS;
  Trial.elite = (f, m) => { f.mark = m; f.tears = Math.round(f.tears * 3 + 6); f.max = f.hp = Math.round(f.hp * 1.35); f.poise = f.poiseMax = Math.round(f.poiseMax * 1.25); return f; };
  F.draw = function (c) {
    if (this.mark) { const M = MARKS[this.mark], y = this.y - this.h; glow(c, this.x, this.y - this.h / 2, this.h * .95, M[2], .3 + Math.sin(G.time * 4) * .08); if (this.mark === 'ward') for (const g of G.foes) if (g !== this && !g.dead && !g.isBoss && dist(g.x, g.y, this.x, this.y) < 330) line(c, [[this.x, this.y - this.h / 2], [(this.x + g.x) / 2, Math.min(this.y - this.h, g.y - g.h) - 14 + Math.sin(G.time * 3) * 5], [g.x, g.y - g.h / 2]], rgb(M[2], .28 + (G.time - (this.wardT || -9) < .3 ? .5 : 0)), 1.6); draw0.call(this, c); const Y = y - 30 + Math.sin(G.time * 2) * 2; Dk.hex(c, this.x, Y, 62, 26, 0, 13); c.fillStyle = 'rgba(6,2,5,.92)'; c.fill(); c.strokeStyle = rgb(M[2], .95); c.lineWidth = 1.6; c.stroke(); Dk.eye(c, this.x, Y, 17, .8 + Math.sin(G.time * 1.7) * .2, [clamp(this.hd / 300, -1, 1), 0]); return; }
    draw0.call(this, c);
  };

  // ---- Devil: nothing in Morvane is allowed to die
  F.die = function (dir) {
    const was = this.dead, o = this.lastO || {}; const r = die0.call(this, dir); if (was || !this.dead || this.isBoss) return r;
    if (this.mark === 'weep') { const x = this.x, y = this.y; for (const d of [0, -70, 70]) G.shots.push(lightSpear(x + d, [150, 200, 255], .8 + Math.abs(d) * .004)); }
    if (Trial.k.rise && !this.risen && !SMALL[this.type] && this.anchorY === undefined && !this.fly && !this.s.onDie && !o.heavy && !o.rip && G.hero.mid !== 'cast' && SECOND[this.type]) G.things.push(remains(this)); return r;
  };
  function remains(f) {
    const y = groundUnder(f.x, f.y - 20), o = { t: 'remains', x: f.x, y, k: 0, box: () => ({ x0: f.x - 40, x1: f.x + 40, y0: y - 46, y1: y }) };
    o.hit = dir => { o.gone = true; Snd.s('splat'); FX.blood(o.x, y - 16, dir, 20, .9); FX.burst(o.x, y - 16, 14, RED); FX.text(o.x, y - 60, 'Put to rest', '#e6d8d4', 15); G.hero.gain(8); };
    o.update = dt => { o.k += dt / 3.4; if (Math.random() < dt * 8) FX.add({ k: 'mote', x: o.x + rnd(-26, 26), y: y - 6, vx: 0, vy: -rnd(20, 60), life: .8, s: 2, col: RED }); if (o.k >= 1) { o.gone = true; const n = spawnFoe(f.type, f.x, y); n.risen = 1; n.tears = 0; n.seen = true; n.told = G.time; n.started = true; n.hp = Math.round(n.max * .5); n.dir = f.dir; Snd.s('scream', .6); FX.ring(f.x, y - n.h / 2, 120, RED, .5, 6); FX.blood(f.x, y - 20, 1, 18, 1); shake(4); } };
    o.draw = c => { const b = Math.pow(Math.max(0, Math.sin(o.k * o.k * 60)), 4), w = 34 + b * 6; ell(c, o.x, y - 2, w * 1.2, 7, 'rgba(70,2,12,.85)'); for (let i = 0; i < 6; i++) { const q = (i - 2.5) * 13, L = (14 + (i * 37 % 13)) * (.35 + o.k * 1.5) + b * 6; ribbon(c, [[o.x + q, y], [o.x + q * .8 + Math.sin(G.time * 9 + i) * 4 * o.k, y - L * .6], [o.x + q * .5, y - L]], t => 4.5 * (1 - t) + .6, '#7a0c1c', '#14040a', 1.1); } glow(c, o.x, y - 14, 70, RED, .3 + b * .5); c.strokeStyle = 'rgba(255,90,80,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(o.x, y - 62, 9, -PI / 2, -PI / 2 + TAU * o.k); c.stroke(); };
    return o;
  }

  // the great ones: a fight long enough to show their whole art, a stance that has to be earned
  const sb0 = spawnBoss; spawnBoss = function (id, x, y) { const b = sb0(id, x, y), k = Trial.k.boss; if (id !== 'angel') b.hp = b.max = Math.round(b.max * (b.s.fly ? 1 + (k[0] - 1.35) * .5 : k[0])); b.poise = b.poiseMax = Math.round(b.poiseMax * (EASE[id] ? 1 + (k[1] - 1) * .3 : k[1])); return b; };

  // ---- placements: elites, and on Devil more company and some that wait under the floor
  const lr0 = loadRoom; loadRoom = function (id) {
    const r = lr0.call(this, id); Trial.last = -9; const K = Trial.k, R = G.room, hasBoss = (R.def.O || []).some(o => o[0] === 'boss'); if (hasBoss || R.def.custom) return r; const base = G.foes.filter(f => f.key && !SMALL[f.type]), roll = s => (hash(id + s) % 1000) / 1000;
    for (const f of base) { if (roll(f.key + 'm') < K.elite && SECOND[f.type]) Trial.elite(f, ['ward', 'frenzy', 'weep'][hash(f.key + 'k') % 3]); }
    if (K.extra) for (const f of base) { if (G.foes.length >= 11) break; const key = f.key + 'x'; if (roll(key) >= K.extra || G.dead[key] || f.anchorY !== undefined || f.type === 'uvula' || f.type === 'bough' || f.type === 'wallmaw') continue; const s = hash(key) & 1 ? 1 : -1; let X = null; for (const q of [s * 4, -s * 4, s * 7, -s * 7]) { const x = f.home[0] + q * T, tx = x / T; if (tx < 9 || tx > R.w - 9) continue; if (f.fly || Math.abs(groundUnder(x, f.home[1] - 20) - f.home[1]) < 4 && !blockedAt(x, f.home[1] - 20, f) && !blockedAt(x, f.home[1] - 90, f)) { X = x; break; } } if (X === null) continue; const types = [...new Set(base.filter(g => g.fly === f.fly && g.s.h <= 130).map(g => g.type))], type = types.length ? types[hash(key + 't') % types.length] : f.type;
      if (!f.fly && roll(key + 'a') < .4) G.things.push(ambush(X, f.home[1], type, key)); else { const n = spawnFoe(type, X, f.home[1]); n.key = key; } }
    return r;
  };
  function ambush(x, y, type, key) { const o = { t: 'ambush', x, y, k: -1 }; o.draw = c => { if (o.k < 0) { ell(c, x, y - 1, 26, 3, 'rgba(60,4,14,.55)'); for (let i = 0; i < 4; i++) line(c, [[x - 18 + i * 12, y], [x - 16 + i * 12, y - 4 - (i % 2) * 3 - Math.max(0, Math.sin(G.time * 1.4 + i)) * 2]], 'rgba(110,20,30,.8)', 1.6); } else glow(c, x, y - 8, 90 * o.k, RED, .8); }; o.update = dt => { const h = G.hero; if (o.k < 0) { if (Math.abs(h.x - x) < 130 && Math.abs(h.y - y) < 80 && h.state !== 'dead') { o.k = 0; Snd.s('warn', .8); Snd.s('gate', 1.6); } return; } o.k += dt / .75; FX.dust(x + rnd(-24, 24), y, 1); shake(1.5); if (o.k >= 1) { o.gone = true; const f = spawnFoe(type, x, y); f.key = key; f.started = true; f.seen = true; f.told = G.time; f.face(); hop(f, 0, -420); Snd.s('roar', 1.7); FX.debris(x, y, 12, BIOME[G.room.b].stone); FX.blood(x, y - 10, 1, 14, .9); } }; return o; }
})();

// ---- what the trial means for her
(() => {
  const H = Hero.prototype, hurt0 = H.hurt, up0 = H.update, heal0 = H.sHeal, hz0 = H.hazard;
  // a blow met by a blow: swing into the strike as it lands, facing it, and both rebound. She is not hurt, and its stance breaks a little
  H.clash = function (f) { const x = (this.x + f.x) / 2, y = this.y - 62; this.inv = Math.max(this.inv, .3); this.hitSet.add(f); G.hitstop = Math.max(G.hitstop, .13); shake(10); Snd.s('clang', .8); Snd.s('perfect', .7); FX.sparks(x, y, this.dir, 16); FX.sparks(x, y, -this.dir, 16); FX.ring(x, y, 130, [255, 226, 200], .3, 6); FX.text(this.x, this.y - 130, 'Clash', '#ffe6c8', 20); this.vx = -this.dir * 300; this.cad = Math.min(3, this.cad + 1); this.cadT = 1.2; this.gain(12); this.pulse = 1; f.kx = f.isBoss ? 0 : this.dir * 260; f.hurt(9 * (1 + .35 * this.weapon), this.dir, { heavy: 1, through: 1, push: 260, x, y }); };
  H.hurt = function (d, dir, o = {}) {
    const K = Trial.k, S = G.striker; if (this.state === 'dead' || this.inv > 0 || G.state !== 'play' || G.god) return hurt0.call(this, d, dir, o);
    if (S && !o.hard && this.state === 'atk' && this.mv.dmg && this.mid !== 'down' && this.mid !== 'fall' && sgn(S.x - this.x) === this.dir) { const q = this.t - this.mv.on[0]; if (q > -.05 && q < K.clash) { G.striker = null; this.clash(S); return false; } }
    if (this.state === 'dodge' && !o.hard) { if (!this.perfect) { const w0 = this.has('choirbell') ? .2 : .13, w = w0 * K.perfect, t = this.t; this.t = t < w ? 0 : 1; const r = hurt0.call(this, d, dir, o); if (this.state === 'dodge') this.t = t; if (this.perfect) this.onPerfect && this.onPerfect(S); return r; } return hurt0.call(this, d, dir, o); }
    if (this.debt > 0 && !o.hard) { d += 1; FX.text(this.x, this.y - 140, 'The debt is taken', '#ff5a60', 20); }
    if (Trial.id === 'story' && this.hp - d <= 0 && !this.spared) { this.spared = 1; d = this.hp - 1; this.pulse = 1; FX.ring(this.x, this.y - 70, 300, RED, .8, 8); FX.text(this.x, this.y - 140, 'The Eye refuses', '#ffb3aa', 22); Snd.s('pdodge'); }
    const r = hurt0.call(this, d, dir, o); if (r) { this.debt = 0; if (this.state !== 'dead') this.inv *= K.inv; } return r;
  };
  H.hazard = function (wet) { const k = Trial.k.hazard; if (k > 1 && this.hp > 1 && this.state !== 'dead' && !G.trans && !(G.hazT > 0) && !G.god) this.hp -= k - 1; return hz0.call(this, wet); };
  H.sHeal = function (dt) { const K = Trial.k, hp = this.hp; this.t += dt * (K.mend - 1); heal0.call(this, dt); if (this.hp > hp && K.debt) { this.debt = K.debt; if (!G.flags.toldDebt) { G.flags.toldDebt = 1; toast('A mended wound is a debt. Six clean cuts pay it'); } } };
  H.update = function (dt) {
    const b = this.blood, K = Trial.k; up0.call(this, dt); if (this.state === 'dead') return; if (K.regen > 30 && this.blood < K.regen && this.blood >= 30) this.blood += 4 * dt; else if (K.regen < 30 && b < 30 && b >= K.regen && this.blood > b && this.blood - b < 5.01 * dt + .001) this.blood = b;
    if (this.state === 'sit') { this.debt = 0; this.spared = 0; }
    // Devil: the ground finds whoever stands still in a fight
    if (K.camp) { const busy = G.foes.some(f => !f.dead && (f.seen || f.isBoss && f.awake) && Math.abs(f.x - this.x) < 760 && Math.abs(f.y - this.y) < 420); this.still = busy && Math.abs(this.vx) < 30 && this.ground && !G.scene && this.state !== 'sit' ? (this.still || 0) + dt : 0; if (this.still > K.camp) { this.still = K.camp - 1.7; G.shots.push(lightSpear(this.x, [255, 80, 84], .72)); if (!G.flags.toldCamp) { G.flags.toldCamp = 1; toast('The ground finds whoever stands still'); } } }
  };
  // ---- Story: wake at the last door, tears in hand
  const eb0 = enterBy; enterBy = function (room, exit) { eb0(room, exit); const h = G.hero; G.entry = { room, x: h.safe[0], y: h.safe[1] }; };
  const rs0 = respawn; respawn = function () { const e = G.entry; if (Trial.id !== 'story' || !e || !ROOMS[e.room]) return rs0(); const s = G.shrine, h = G.hero; if (G.stain) { h.tears += G.stain.tears; G.stain = null; } h.blood = 40; h.rip = 0; h.spared = 0; G.shrine = e; begin('move'); G.shrine = s; h.auto = null; Save.write(); };
  // first meeting with each kind of elite explains it, once
  const uw0 = updateWorld; updateWorld = function (dt) { uw0(dt); if (!G.hero || G.hero.state === 'dead') return; for (const f of G.foes) if (f.mark && !G.flags['mark_' + f.mark] && Math.abs(f.x - G.hero.x) < 560 && Math.abs(f.y - G.hero.y) < 300) { G.flags['mark_' + f.mark] = 1; const M = Trial.MARKS[f.mark]; toast(M[1]); break; } };
})();
