'use strict';
// ---------- CURSED CHARMS (idea 14): a gift, a curse, and one way to master the curse ----------
// Loaded last, after wear.js. Seven charms, each nailed in a box somewhere in the world; the box lends its charm for a trial and opens once she has mastered it.
// Saved in G.flags.cursed = { own: [ids], worn: [ids], fed: { id: deaths since it was hung } }. Old saves simply have none.
// For ideas 15, 16, 19: Cursed.worn (ids in effect now), Cursed.has(id), Cursed.elems (their elements, same words as POWERS[id].elem), Cursed.MAX, Cursed.heard (told { id, what }).
const CURSED = {
  lullaby: { name: 'The Nurse\'s Handbell', elem: 'iron', mat: 'iron', at: ['xb2', 27, 13], where: 'Tinker\'s Rest, on the road of the hanged', foes: ['sewn', 'muzzle'], need: 4, goal: 'cut sleepers',
    gift: 'A perfect dodge or parry puts common foes to sleep. The first cut on a sleeper bites two and a half times as deep.', curse: 'With foes near, a dodge that avoids nothing costs 12 blood.', turn: 'Three perfect in a row, no dodge wasted: they sleep twice as long and 40 blood comes back.' },
  vow: { name: 'The Bride\'s Knot', elem: 'thorn', mat: 'lily', at: ['xt4', 28, 16], where: 'The Petal Drift, in the weald', foes: ['bridesmaid', 'seamstress'], need: 3, goal: 'slay the betrothed, unhurt',
    gift: 'The first foe she cuts is her betrothed: she strikes it half again as hard, a great one a quarter.', curse: 'Its blade and body take one life more, and all others feel only half of her blows until it dies.', turn: 'Three betrothed slain in a row without a wound: a life comes back.' },
  hourglass: { name: 'The Drowned Hourglass', elem: 'tide', mat: 'sea', at: ['xd15', 11, 12], where: 'The Drowned Library, under the cathedral', foes: ['lamprey', 'cantor'], need: 2, goal: 'wash a wound away',
    gift: 'A wound does not fall at once. It waits in the glass for six seconds.', curse: 'When it falls, it takes twice the lives.', turn: 'Land eight blows before it falls, and it is washed away.' },
  candle: { name: 'The Endless Candle', elem: 'fire', mat: 'fire', at: ['xe4', 15, 12], where: 'Anvil Row, in the foundry', foes: ['tongs', 'tongs'], need: 2, goal: 'let the full flame out',
    gift: 'Every blow that lands feeds the flame: up to half again as much damage at ten blows. A wound puts it out.', curse: 'Four seconds without landing a blow and it dies, drinking half her blood.', turn: 'At full flame, a heavy blow lets it all out at once, and nothing is owed.' },
  tithe: { name: 'The Bitten Coin', elem: 'light', mat: 'iron', at: ['xv3', 24, 13], where: 'Crooked Lane, in the town', foes: ['ratcourier', 'snuffer'], need: 4, goal: 'slay with a heavy blow',
    gift: 'Every blow that lands spends four tears and strikes a third harder.', curse: 'When her purse is empty, she strikes a third weaker.', turn: 'A foe slain by a heavy blow pays its tears back three times over.' },
  shadow: { name: 'The Mirror Splinter', elem: 'gaze', mat: 'dark', at: ['xs12', 20, 12], where: 'The Nerve Loom, in the depths', foes: ['optic', 'molar'], need: 3, goal: 'dodge through the shadow',
    gift: 'Her shadow repeats every blow half a second later, for half the wound.', curse: 'If she stands idle near a foe for three seconds, it turns and strikes her.', turn: 'Dodge through it as it strikes: for ten seconds it cuts as deep as she does.' },
  loan: { name: 'The Angel\'s Loan', elem: 'lily', mat: 'pale', at: ['xy24', 15, 15], where: 'The Hanging Garden, among the lycoris', foes: ['mourner', 'lilyspider'], need: 8, goal: 'slay without a wound',
    gift: 'Every Eye lends her three pale lives, broken before her own.', curse: 'While the loan stands, she cannot mend.', turn: 'Slay eight foes in a row without a wound: the loan is paid, she is whole, and may mend again until the next Eye.' },
};
const Cursed = {
  ids: Object.keys(CURSED), MAX: 2, FEED: 10, heard: [], trial: null, img: {}, fx: [], S: null, last: null,
  get data() { const f = G.flags; if (!f.cursed) return { own: [], worn: [], fed: {} }; return f.cursed; },
  save() { return G.flags.cursed || (G.flags.cursed = { own: [], worn: [], fed: {} }); },
  get own() { return this.ids.filter(i => this.data.own.includes(i)); },
  get worn() { return G.ord ? [] : this.trial ? [this.trial.id] : this.data.worn; },
  has(id) { return !G.ord && (this.trial ? this.trial.id === id : !!G.flags.cursed && G.flags.cursed.worn.includes(id)); },
  get elems() { return this.worn.map(i => CURSED[i].elem); },
  fed(id) { return Math.min(this.FEED, this.data.fed[id] || 0); },
  // what the charms remember while she fights. The glass keeps its wound through doors
  fresh() { return { heat: 0, idle: 0, glass: null, vow: null, chain: 0, bells: 0, still: 0, turn: null, tame: 0, trail: [], echo: [], pale: 0, debt: 0, paid: 0, flash: {} }; },
  tell(id, what) { this.last = { id, what, t: G.time }; this.S.flash[id] = G.time; for (const q of this.heard) q(this.last); if (this.trial && this.trial.id === id && what === 'turn') { this.trial.n++; Snd.s('perfect', 1 + this.trial.n * .1); } },
  say(s, col = '#ffd9d4') { const h = G.hero; FX.text(h.x, h.y - 132, s, col, 17); },
  near(r = 700) { const h = G.hero; return G.foes.some(f => !f.dead && !f.down && (!f.isBoss || f.awake) && Math.abs(f.x - h.x) < r && Math.abs(f.y - h.y) < 420); },
  put(o) { G.shots.push({ pw: 'cursed', vx: 0, vy: 0, r: 1, t: 0, col: RED, draw() { }, up(s, dt) { s.t += dt; if (s.t > s.life) s.gone = true; }, ...o }); },
};
Cursed.S = Cursed.fresh();
for (const id of [...Cursed.ids, 'box']) { const m = Cursed.img[id] = new Image(); m.src = `art/cursed/${id}.webp?v=2`; }
{
  const C = Cursed, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), rs = () => Math.random() * 90, H = Hero.prototype, FP = Foe.prototype, mid = f => f.y - (f.h || 80) * .5;

  // ---- light
  // a great opening of it behind her
  const bloom = (x, y, mat, k = 1, o = {}) => { const sd = rs(); C.put({ x, y, life: 1.5, hasUnder: t => t < 1.4, dim: t => (o.dim ?? .5) * seg(t, 0, .05) * (1 - seg(t, .35, 1)), under(c) { const t = this.t; if (o.pillar) GLFX.add('pillar', x, y - 170 * k, 130 * k, 330 * k, 0, t / 1.1, t, sd, mat, 1.1); if (o.rays !== 0) GLFX.add('rays', x, y, 460 * k, 460 * k, .3, t / 1.2, t, sd, mat, 1); GLFX.add('burst', x, y, 230 * k, 230 * k, sd, t / .75, t, sd, mat, 1.2); GLFX.add('ring', x, y, 430 * k, 430 * k, sd, t / .7, t, sd + 3, mat, 1); GLFX.add('flare', x, y, 560 * k, 170 * k, 0, t / .35, t, sd, mat, 1.2); GLFX.add('smoke', x, y + 20, 260 * k, 170 * k, 0, (t - .1) / 1.2, t, sd + 5, mat, .7); GLFX.sparks({ x, y, t, n: 60, v: 780 * k, g: o.g ?? 260, size: 4, life: 1.2, mat, type: o.type || 0, seed: sd, drag: 3 }); GLFX.flush(c); } }); };
  const dying = (x, y, mat) => { const sd = rs(); C.put({ x, y, life: 1.3, hasUnder: t => t < 1.2, dim: t => .35 * (1 - seg(t, .2, 1)), under(c) { const t = this.t; GLFX.add('smoke', x, y - 20, 200, 180, 0, t / 1.2, t, sd, 'dark', 1); GLFX.add('ring', x, y, 260, 260, sd, t / .8, t, sd, mat, .7); GLFX.sparks({ x, y, t, n: 26, v: 260, g: 420, size: 3, life: .9, mat, type: 4, seed: sd, drag: 2 }); GLFX.flush(c); } }); };
  const cutAt = (x, y, dir, mat, k) => { const sd = rs(), a = rnd(-.5, .5) + (dir < 0 ? PI : 0); C.put({ x, y, life: .6, mid(c) { const t = this.t; GLFX.add('slash', x, y, 190 * k, 100 * k, a, t / .4, t, sd, mat, 1.3); GLFX.add('burst', x, y, 80 * k, 80 * k, sd, t / .4, t, sd, mat, .9); GLFX.sparks({ x, y, t, n: 20, v: 480, g: 300, size: 3, life: .55, mat, type: 0, seed: sd, drag: 3 }); GLFX.flush(c); } }); };

  // ---- each charm
  const lose = () => { const S = C.S, h = G.hero; // a true wound
    if (C.has('candle') && S.heat) { S.heat = 0; dying(h.x, h.y - 60, 'fire'); } S.chain = S.bells = S.paid = 0; if (S.vow) S.vow.hurt = 1; };
  const release = f => { const S = C.S, h = G.hero, x = h.x + h.dir * 90, y = h.y - 60; S.heat = 0; bloom(x, y, 'fire', 1.25, { pillar: 1, dim: .65 }); shake(16); G.hitstop = Math.max(G.hitstop, .14); Snd.s('slam', .7); Snd.s('fire', .7); C.say('The flame is let out', '#ffc08a'); C.tell('candle', 'turn'); h.pulse = 1;
    for (const q of G.foes) if (!q.dead && !q.ghost && Math.abs(q.x - x) < 270 + q.w / 2 && Math.abs(mid(q) - y) < 230) { q.hurt(34 * (1 + .35 * h.weapon), sgn(q.x - h.x), { heavy: 1, through: 1, push: 420 }); q.burn = Math.max(q.burn || 0, 3); } };
  const betroth = f => { C.S.vow = { f, t: 0, hurt: 0 }; C.S.flash.vow = G.time; Snd.s('bell', 1.5); FX.text(f.x, f.y - (f.h || 80) - 26, 'betrothed', '#ffb0b8', 17); bloom(f.x, mid(f), 'lily', .6, { dim: .2, rays: 0, type: 2 }); };
  const sleep = (k = 1) => { const h = G.hero, T0 = 2.6 * k; let n = 0; bloom(h.x, h.y - 70, 'iron', k > 1 ? 1.4 : .9, { dim: .4 }); Snd.s('bell', k > 1 ? .6 : .9);
    for (const f of G.foes) if (!f.dead && !f.ghost && !f.isBoss && !(f.mod && f.mod.boss) && typeof f.stunned === 'function' && Math.abs(f.x - h.x) < 560 && Math.abs(f.y - h.y) < 320) { f.ai = f.stunned(T0); f.dozing = G.time + T0; n++; } return n; };
  const perfect = () => { if (!C.has('lullaby')) return; const S = C.S, h = G.hero; S.bells++; S.flash.lullaby = G.time; if (S.bells >= 3) { S.bells = 0; sleep(2); h.blood = Math.min(h.maxblood, h.blood + 40); C.say('The whole room sleeps', '#ffe2b0'); C.tell('lullaby', 'master'); } else sleep(); };
  const pay = () => { const S = C.S, h = G.hero; S.debt = 0; S.paid = 0; h.hp = h.maxhp; bloom(h.x, h.y - 70, 'pale', 1.2, { pillar: 1, type: 2, g: -60 }); Snd.s('heal'); C.say('The loan is paid', '#e6f6ff'); C.tell('loan', 'master'); };
  const lend = () => { const S = C.S, h = G.hero; if (S.pale === 3 && S.debt && !S.paid) return; S.pale = 3; S.debt = 1; S.paid = 0; S.flash.loan = G.time; bloom(h.x, h.y - 60, 'pale', .8, { dim: .3, type: 2, g: -80 }); Snd.s('wing', .7); };

  // a blow of hers has landed
  function landed(f, h) {
    const S = C.S, heavy = h.mv && h.mv.heavy, dead = f.dead || f.down;
    if (C.has('candle')) { S.idle = 0; if (S.heat >= 10 && h.mid === 'heavy') release(f); else if (S.heat < 10) { S.heat++; if (S.heat === 10) { Snd.s('ready'); S.flash.candle = G.time; C.say(`Full flame. ${keyName('heavy')} lets it out`, '#ffc08a'); } } }
    if (S.glass && C.has('hourglass') && ++S.glass.n >= 8) { S.glass = null; bloom(h.x, h.y - 60, 'sea', 1.1, { type: 1 }); Snd.s('water'); C.say('Washed away', '#bdeef8'); C.tell('hourglass', 'turn'); }
    if (C.has('tithe')) { if (h.tears > 0) { h.tears = Math.max(0, h.tears - 4); FX.sparks(f.x, mid(f), -h.dir, 5, [255, 200, 110]); if (!h.tears) { Snd.s('gazeoff'); C.say('The purse is empty', '#d8b070'); } } }
    if (C.has('vow') && !S.vow && !dead) betroth(f);
  }
  // something of hers died, however it died
  function slain(f) {
    const S = C.S, h = G.hero, d = C.data; if (!h || h.state === 'dead') return; if (G.flags.cursed && !C.trial) for (const i of C.worn) { d.fed[i] = (d.fed[i] || 0) + 1; if (d.fed[i] === C.FEED) toast(`${CURSED[i].name} is fed. It would let go now, at an Eye`); }
    if (S.vow && S.vow.f === f) { if (!S.vow.hurt) { S.chain++; bloom(f.x, mid(f), 'lily', .9, { dim: .35, type: 2 }); C.tell('vow', 'turn'); if (S.chain >= 3) { S.chain = 0; if (h.hp < h.maxhp) h.hp++; Snd.s('heal'); C.say('A life comes back', '#ffc4cc'); C.tell('vow', 'master'); } } S.vow = null; }
    if (C.has('tithe') && swinging && h.mv && h.mv.heavy) { bloom(f.x, mid(f), 'iron', .8, { dim: .3, type: 3, g: 900 }); if (f.tears) FX.tears(f.x, mid(f), f.tears * 2); Snd.s('get', 1.3); C.tell('tithe', 'turn'); }
    if (C.has('loan')) { S.paid++; C.tell('loan', 'turn'); if (S.paid >= 8 && S.debt) pay(); }
  }

  // ---- her blows
  let swinging = 0;
  const sw = H.sweep; H.sweep = function (m) {
    if (this !== G.hero || !C.worn.length) return sw.call(this, m); const L = G.foes.filter(f => !this.hitSet.has(f) && !f.dead).map(f => [f, f.hp]); swinging = 1; try { sw.call(this, m); } finally { swinging = 0; }
    for (const [f, hp] of L) if (this.hitSet.has(f) && (f.hp < hp || f.dead)) landed(f, this);
  };
  const df = H.dmgFor; H.dmgFor = function (m) { let d = df.call(this, m); if (C.has('candle')) d *= 1 + .05 * C.S.heat; if (C.has('tithe')) d *= this.tears > 0 ? 1.33 : .67; return d; };
  const fh = FP.hurt; FP.hurt = function (d, dir, o = {}) {
    const v = C.S.vow; if (v && C.has('vow')) d *= v.f === this ? this.isBoss ? 1.25 : 1.5 : .5;
    const zz = this.dozing > G.time && C.has('lullaby'); if (zz) { d *= 2.5 / 1.6; o = { ...o, through: true }; } const hp = this.hp, r = fh.call(this, d, dir, o);
    if (zz && (r || this.hp < hp)) { this.dozing = 0; cutAt(this.x, mid(this), dir, 'iron', 1.2); Snd.s('hitbig', .8); C.tell('lullaby', 'turn'); if (!this.dead) this.ai = this.brain(); } return r;
  };
  const fd = FP.die; FP.die = function () { const was = this.dead, r = fd.apply(this, arguments); if (!was && C.worn.length) slain(this); return r; };

  // ---- her wounds
  const hu = H.hurt; H.hurt = function (d, dir, o = {}) {
    if (this !== G.hero || !C.worn.length || this.state === 'dead') return hu.apply(this, arguments);
    const S = C.S, by = o.blade || o.body || G.striker, p = this.perfect && this.state === 'dodge', dodging = this.state === 'dodge'; if (S.vow && by === S.vow.f && C.has('vow')) d++;
    const glass = C.has('hourglass') && !S.glass && !o.hard && !o.cursed, loan = C.has('loan') && S.pale > 0, hp = this.hp, held = glass || loan; if (held) this.hp += 100; if (glass) Injuries.wait = Math.max(Injuries.wait, .02); // a wound that waits breaks nothing yet
    let r; try { r = hu.call(this, d, dir, o); } finally { if (held) this.hp -= 100; } let lost = hp - this.hp;
    if (dodging && !r) { this.saved = 1; if (!p && this.perfect) perfect(); } if (lost <= 0) return r;
    if (glass) { this.hp = hp; S.glass = { t: 0, d: lost, n: 0 }; bloom(this.x, this.y - 60, 'sea', .7, { rays: 0, type: 1, dim: .4 }); Snd.s('water', .8); if (this.state === 'dead') this.to('hurt'); C.say('It waits', '#bdeef8'); return r; }
    if (loan) { const k = Math.min(S.pale, lost); S.pale -= k; lost -= k; this.hp = hp - lost; S.flash.loan = G.time; bloom(this.x, this.y - 60, 'pale', .7, { rays: 0, type: 2, dim: .4 }); FX.feathers(this.x, this.y - 60, 14); Snd.s('break'); if (this.hp <= 0 && this.state !== 'dead') { this.to('dead'); this.die(); } }
    lose(); if (C.trial && lost > 0) C.trial.lost += lost; return r;
  };
  const sh = H.sHeal; H.sHeal = function (dt) { if (C.has('loan') && C.S.debt) { this.to('move'); if (!(G.time - (this.noMend || -9) < 1)) { this.noMend = G.time; Snd.s('gazeoff'); C.say(`She cannot mend. ${8 - C.S.paid} more to pay`, '#cfe4ee'); } return; } sh.call(this, dt); };
  const td = H.tryDodge; H.tryDodge = function (mx) { const r = td.call(this, mx); if (r) { this.saved = 0; this.bellAsk = C.has('lullaby') && C.near(); } return r; };
  Parry.heard.push(q => { if (q.perfect) perfect(); });

  // ---- the shadow: what she did half a second ago
  const canTurn = h => h.state === 'move' && Math.abs(h.vx) < 25 && h.ground;
  function shadow(dt) {
    const S = C.S, h = G.hero; S.trail.push({ x: h.x, y: h.y, P: h.P, dir: h.dir, t: G.time, atk: h.state === 'atk' }); while (S.trail.length && G.time - S.trail[0].t > .52) S.trail.shift(); if (S.tame > 0) S.tame -= dt;
    if (h.state === 'atk' && h.mv.dmg && h.mid !== 'fall' && h.t >= h.mv.on[0] && S.lastSet !== h.hitSet && !(h.mv.multi && h.t > h.mv.on[0] + .05)) { S.lastSet = h.hitSet; S.echo.push({ t: .5, box: h.boxOf(h.mv.box), d: h.dmgFor(h.mv), dir: h.dir, x: h.x + h.dir * 60, y: h.y - 60 }); }
    for (const e of S.echo) { e.t -= dt; if (e.t > 0) continue; e.gone = 1; cutAt(e.x, e.y, e.dir, 'dark', S.tame > 0 ? 1.15 : .85); let n = 0; for (const f of G.foes) if (!f.dead && !f.ghost && f.boxes().some(b => overlap(b, e.box))) { f.hurt(e.d * (S.tame > 0 ? 1 : .5), e.dir, { push: 60, x: clamp(f.x, e.box.x0, e.box.x1), y: mid(f) }); n++; } if (n) { Snd.s('hit', .7); shake(2); } } S.echo = S.echo.filter(e => !e.gone);
    if (S.turn) { const q = S.turn; q.t += dt; if (!q.done && q.t >= .75) { q.done = 1; cutAt(h.x, h.y - 60, q.dir, 'dark', 1.5); shake(10); if (h.state === 'dodge') { S.tame = 10; h.inv = Math.max(h.inv, .5); bloom(h.x, h.y - 60, 'dark', 1); Snd.s('pdodge'); C.say('It obeys', '#cbbcff'); C.tell('shadow', 'turn'); } else h.hurt(1, q.dir, { hard: 1 }); } if (q.t > 1.1) S.turn = null; return; }
    if (canTurn(h) && C.near(620) && G.state === 'play') S.still += dt; else S.still = 0; if (S.still > 3) { S.still = 0; const d = h.dir; S.turn = { t: 0, x: h.x - d * 120, dir: d }; Snd.s('warn'); Snd.s('gaze', .6); C.say('It turns on her. Dodge', '#cbbcff'); }
  }

  const calm = h => !['duel', 'rend', 'broken', 'dead', 'wake'].includes(h.state) && !G.scene && !G.trans && G.state === 'play';
  let sat = 0, wasDodge = false;
  const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); const h = G.hero, S = C.S; if (!h || !G.room) return; if (h !== C.of) { C.of = h; C.S = C.fresh(); C.trial = null; return; } if (!C.worn.length) return;
    if (h.state === 'dead') { if (S.heat || S.glass || S.pale || S.debt) C.S = C.fresh(); C.trial = null; return; }
    if (h.state === 'sit') { S.glass = null; S.heat = 0; if (!sat && C.has('loan')) lend(); sat = 1; } else sat = 0;
    if (C.has('candle') && S.heat && G.state === 'play' && !G.scene) { S.idle += dt; if (S.idle > 4) { S.heat = 0; h.blood *= .5; dying(h.x, h.y - 60, 'fire'); Snd.s('gazeoff'); C.say('The candle dies, and drinks', '#d8a080'); C.tell('candle', 'curse'); } }
    if (S.glass) { if (calm(h)) S.glass.t += dt; if (S.glass.t >= 6 && calm(h) && h.state !== 'dodge') { const d = S.glass.d; S.glass = null; h.inv = 0; bloom(h.x, h.y - 60, 'sea', 1.2, { pillar: 1, type: 1, g: 700 }); Snd.s('water', .5); C.tell('hourglass', 'curse'); h.hurt(d * 2, 0, { hard: 1, cursed: 1 }); } }
    if (S.vow) { S.vow.t += dt; if (S.vow.f.dead || S.vow.f.down || !G.foes.includes(S.vow.f)) S.vow = null; }
    if (C.has('shadow')) shadow(dt);
    if (wasDodge && h.state !== 'dodge' && h.bellAsk) { h.bellAsk = 0; if (!h.saved && !h.perfect && h.state !== 'hurt') { S.bells = 0; const c = Math.min(12, h.blood); h.blood -= c; S.flash.lullaby = G.time; Snd.s('bell', 1.9); C.say('The bell drinks', '#d8b48a'); C.tell('lullaby', 'curse'); } } wasDodge = h.state === 'dodge';
    if (!S.aura || S.aura.gone || !G.shots.includes(S.aura)) { S.aura = { pw: 'cursed', x: h.x, y: h.y, vx: 0, vy: 0, r: 1, t: 0, life: 1e9, col: RED, draw() { }, up(s, dt) { s.t += dt; if (!C.worn.length) s.gone = true; }, mid: aura }; G.shots.push(S.aura); }
    if (C.trial) testing(dt);
  };
  const lr = loadRoom; loadRoom = function () { const S = C.S; if (C.trial) { C.trial = null; S.glass = null; S.pale = S.debt = 0; } S.vow = S.turn = S.aura = null; S.trail = []; S.echo = []; S.still = 0; return lr.apply(this, arguments); };

  // ---- what hangs around her all the time, always behind her
  const SC = document.createElement('canvas'), sc = SC.getContext('2d'); SC.width = SC.height = 440;
  const shape = (c, q, a, k = 1) => { const h = G.hero; sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'source-over'; sc.clearRect(0, 0, 440, 440); sc.save(); sc.translate(220, 300); sc.scale(q.dir, 1); drawAuren(sc, h, q.P, h.rig(q.P), h.rim || BIOME[G.room.b].rim); sc.restore(); sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'source-atop'; sc.fillStyle = lg(sc, 0, 180, 0, 300, 'rgba(66,46,128,.96)', 'rgba(8,4,20,.98)'); sc.fillRect(0, 0, 440, 440);
    c.save(); c.globalAlpha *= a; c.translate(q.x, q.y); c.scale(k, k); c.drawImage(SC, -220, -300); c.restore(); };
  function aura(c) {
    const S = C.S, h = G.hero, t = G.time, X = h.x, Y = h.y - 62, q = h.haloAt(); if (h.state === 'dead') return;
    if (C.has('shadow')) { const T0 = S.turn; if (T0) { const u = ease(seg(T0.t, .55, .78)), x = lerp(T0.x, h.x + T0.dir * 90, u), a = Math.min(1, T0.t * 6) * (1 - seg(T0.t, .85, 1.1)); GLFX.add('smoke', x, Y, 170, 150, 0, .3, t, 5, 'dark', 1 * a); GLFX.flush(c); shape(c, { x, y: h.y, dir: T0.dir, P: T0.t < .55 ? pose({ lean: -.24, hx: -8, hy: 9, sx: -15, sy: 4, sa: -3.25, sf: 1, two: 1, fx: 22, bx: -24 }) : h.P }, a, 1.25); glow(c, x + T0.dir * 8, h.y - 92, 26, RED, a); }
      else { const e = S.trail[0]; if (e && (Math.abs(e.x - h.x) + Math.abs(e.y - h.y) > 16 || S.trail.some(p => p.atk))) shape(c, e, S.tame > 0 ? .85 : .55); } if (S.tame > 0) GLFX.add('orb', X, Y, 120, 120, 0, .4, t, 4, 'dark', .7 * Math.min(1, S.tame)); }
    if (C.has('candle') && S.heat) { const k = S.heat / 10, full = S.heat >= 10, w = S.idle > 2.5 ? .55 + .45 * Math.sin(t * 24) : 1; GLFX.add('pillar', q[0], q[1] - 34 - 62 * k, 44 + 50 * k, 60 + 96 * k, 0, .26 + .05 * Math.sin(t * 7), t, 3, 'fire', (.9 + .6 * k) * w); if (full) GLFX.add('rays', X, Y, 210, 210, t * .2, .4, t, 8, 'fire', .45 * w); GLFX.sparks({ x: q[0], y: q[1] - 20, t: t * .7 % 1, n: 4 + S.heat, v: 90, g: -160, size: 2.6, life: 1, mat: 'fire', type: 4, seed: Math.floor(t * .7) * 3 % 90, drag: 1 }); }
    if (S.glass) { const u = S.glass.t / 6, R = 190 - 120 * u; GLFX.add('orb', X, Y, R, R, t, .4, t, 6, 'sea', .7 + .5 * u); for (let i = 0; i < 8 - S.glass.n; i++) { const a = i / 8 * TAU + t * (1 + u * 3); GLFX.add('orb', X + Math.cos(a) * R * .78, Y + Math.sin(a) * R * .6, 24, 24, a, .4, t, i, 'sea', 1.3); } }
    if (S.vow) { const f = S.vow.f, y = mid(f), d = Math.hypot(f.x - X, y - Y), a = Math.atan2(y - Y, f.x - X); if (d > 90) GLFX.add('beam', (X + f.x) / 2, (Y + y) / 2 + 14 * Math.sin(t * 2), d * .55, 15, a, .25 + .06 * Math.sin(t * 5), t, 7, 'lily', S.vow.hurt ? .35 : .8); GLFX.add('orb', f.x, y, (f.w || 60) * .8 + 34, (f.h || 80) * .55 + 24, 0, .4, t, 9, 'lily', .5); }
    if (C.has('tithe') && h.tears > 0 && h.state === 'atk') GLFX.sparks({ x: X, y: Y, t: h.t, n: 10, v: 260, g: 200, size: 3.2, life: .5, mat: 'iron', type: 3, seed: 5, drag: 3 });
    if (C.has('lullaby')) for (const f of G.foes) if (!f.dead && f.dozing > t) { const y = f.y - (f.h || 80) - 14; for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1, z = 11 + 12 * u; GLFX.add('orb', f.x + Math.sin(u * 5 + i) * 13 + u * 16, y - u * 62, z, z, t, .4, t, f.x + i, 'iron', 1.2 * Math.sin(u * PI)); } GLFX.add('smoke', f.x, mid(f), (f.w || 60) + 20, (f.h || 80) * .7, 0, .35, t, 2, 'iron', .55); }
    if (S.pale > 0) for (let i = 0; i < S.pale; i++) { const a = t * 1.1 + i / 3 * TAU, x = X + Math.cos(a) * 62, y = Y - 6 + Math.sin(a) * 24; GLFX.add('orb', x, y, 24, 24, a, .4, t, i, 'pale', 1.5); GLFX.add('flare', x, y, 40, 26, 0, .14, t, i, 'pale', .9); }
    GLFX.flush(c);
  }

  // ---- the nailed box and its trial: the charm is lent, and must be mastered
  const LIMIT = () => ({ story: 4, nightmare: 2, devil: 1 })[Trial.id] || 2;
  const shut = why => { const id = C.trial.id; G.foes = G.foes.filter(f => { if (f.ofBox) dying(f.x, mid(f), 'dark'); return !f.ofBox; }); C.trial = null; C.S = C.fresh(); Snd.s('gazeoff'); Snd.s('clang', .5); toast(why); };
  function send(q) { const D = CURSED[q.id], live = G.foes.filter(f => f.ofBox && !f.dead).length; if (live >= 2) return; q.wait -= 1 / 60; if (q.wait > 0) return; q.wait = live ? .9 : .35; const id = D.foes[q.sent++ % D.foes.length], h = G.hero, R = G.room; let s = q.sent % 2 ? 1 : -1, x = h.x + s * 330; const ok = x => x > 3 * T && x < (R.w - 3) * T && !blockedAt(x, q.y - 40, { foe: true }); if (!ok(x)) { s = -s; x = h.x + s * 330; } if (!ok(x)) x = q.x;
    const f = new Foe(id, x, q.y); f.dir = -s; f.seen = true; f.ofBox = 1; G.foes.push(f); f.tears = Math.min(f.tears || 0, 3); bloom(x, q.y - 60, D.mat, .6, { dim: .2, rays: 0 }); Snd.s('bell', .7); }
  function testing(dt) {
    const q = C.trial, D = CURSED[q.id]; G.near = null; q.t += dt; if (q.lost >= LIMIT()) return shut('Too many wounds. The nails go back in');
    if (q.n >= D.need) { const id = q.id; q.won = (q.won || 0) + dt; if (q.won < .9) return; G.foes = G.foes.filter(f => !f.ofBox); C.trial = null; C.S = C.fresh(); return give(id); } if (q.t > .8) send(q);
  }
  function give(id) { const d = C.save(); if (!d.own.includes(id)) d.own.push(id); G.things = G.things.filter(o => o.t !== 'cursebox'); C.shown = id; G.award = { t: 0, id: 'cursed' }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); }
  C.give = give;
  const begin1 = (id, x, y) => { const h = G.hero; C.S = C.fresh(); C.of = h; C.trial = { id, n: 0, lost: 0, t: 0, wait: .4, sent: 0, x, y }; G.foes = []; if (id === 'loan') lend(); if (id === 'tithe') h.tears = Math.max(h.tears, 60); h.hp = h.maxhp; h.blood = h.maxblood; Snd.s('gaze'); Snd.s('clang', .5); shake(10); bloom(x, y - 60, CURSED[id].mat, 1, {}); };
  Object.defineProperty(ABILITIES, 'cursed', { enumerable: false, get() { const D = CURSED[C.shown || 'candle']; return [D.name, D.gift, () => `Its curse: ${D.curse} Hang it at an Eye: sit, then ${keyName('heavy')}`]; } });
  function cursebox(x, y, id) {
    const D = CURSED[id]; return { t: 'cursebox', x, y, id, age: rnd(9), reach: 74, light: { r: 210, col: [255, 90, 80] }, can: () => !C.trial, prompt: 'listen', update(dt) { this.age += dt; const h = G.hero; if (this.age % 5 < dt && Math.abs(h.x - x) < 700) { Snd.s('clang', .35); this.kn = .35; } this.kn = Math.max(0, (this.kn || 0) - dt); if (!G.flags.metBox && Math.abs(h.x - x) < 420) { G.flags.metBox = 1; Save.write(); toast('Something knocks from inside a nailed box'); } },
      use() { Snd.s('uiok'); openDialog({ name: 'The Nailed Box', tablet: true, lines: [`"Let me out. I am ${D.name}." ${D.gift}`, `"I am cursed, and I say so. ${D.curse}"`, `"But I can be mastered. ${D.turn}"`, `"Show me. I will hang from you while you fight: ${D.goal}, ${D.need} times, and lose fewer than ${LIMIT()} ${LIMIT() > 1 ? 'lives' : 'life'}. Leave the room, and I stay nailed."`], after: () => begin1(id, x, y) }); },
      draw(c) { const m = C.img.box, on = C.trial && C.trial.id === id, k = this.kn > 0 ? Math.sin(this.age * 90) * 3 * this.kn / .35 : 0; glow(c, x, y - 60, 120 + (on ? 60 : 0), RED, .3 + .12 * Math.sin(this.age * 2) + (on ? .3 : 0)); c.fillStyle = rg(c, x, y, 4, 60, 'rgba(0,0,0,.55)', 'rgba(0,0,0,0)'); c.fillRect(x - 60, y - 8, 120, 14); if (m.naturalWidth) { const w = 104, hh = w * m.naturalHeight / m.naturalWidth; c.drawImage(m, x - w / 2 + k, y - hh + 4, w, hh); } } };
  }
  for (const id in CURSED) { const [r, x, y] = CURSED[id].at; (ROOMS[r].O = ROOMS[r].O || []).push(['cursebox', x, y, id, 'cursed:' + id]); }
  const mt = makeThing; makeThing = function (t, x, y, d) { return t !== 'cursebox' ? mt.apply(this, arguments) : G.ord || !G.flags.boss_osmund || C.data.own.includes(d) ? null : cursebox(x, y, d); };
  { let w = 0; const u1 = updateWorld; updateWorld = function (dt) { u1(dt); if (G.flags.toldBox || !G.flags.boss_osmund || G.ord || G.state !== 'play' || G.boss && !G.boss.dead || G.scene) { w = 0; return; } if ((w += dt) < 6) return; G.flags.toldBox = 1; toast('Seven boxes were nailed shut across Morvane. One of them knocks in Tinker\'s Rest'); }; }
  const pb = Plus.begin; Plus.begin = function (slot, d) { const r = pb.apply(this, arguments); for (const k of ['cursed', 'metBox', 'toldBox']) if (d.flags[k]) G.flags[k] = d.flags[k]; Save.write(); return r; };

  // ---- pictures of them
  C.icon = (c, x, y, s, id, a = 1) => { const m = C.img[id]; c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fillStyle = '#060204'; c.fill(); c.clip(); if (m.naturalWidth) c.drawImage(m, x - s * 1.04, y - s * 1.04, s * 2.08, s * 2.08); c.restore(); };
  const da = drawAward; drawAward = function (c) { da(c); const a = G.award; if (!a || a.id !== 'cursed') return; const q = ease(clamp(a.t * 1.6, 0, 1)); glow(c, VW / 2, 226, 200, RED, .5 * q); C.icon(c, VW / 2, 226, 104 * (.85 + .15 * q), C.shown, q); c.strokeStyle = `rgba(214,40,56,${q})`; c.lineWidth = 2; c.beginPath(); c.arc(VW / 2, 226, 105 * (.85 + .15 * q), 0, TAU); c.stroke(); Dk.caps(c, 'Cursed charm', VW / 2, 372, 15, `rgba(224,96,106,${q})`, 'center', 5); };

  // ---- the shelf on "What she wears"
  Wear.shelves.push({
    name: 'Cursed charms', cursed: 1, own: () => C.ids, worn: () => C.data.worn, max: () => C.MAX, show: () => C.own.length > 0 || !!G.flags.metBox, have: id => C.data.own.includes(id), info: id => [CURSED[id].name, ''], icon: (c, x, y, s, id) => C.data.own.includes(id) ? C.icon(c, x, y, s * 1.18, id) : (C.icon(c, x, y, s * 1.18, id, .13), text(c, '?', x, y + 8, 24, '#8a7476', 'center')),
    stop(id, on) { if (!C.data.own.includes(id)) return 'It is still nailed shut.'; if (on && C.fed(id) < C.FEED) return `It will not let go: ${C.FEED - C.fed(id)} more deaths.`; return ''; },
    changed(id, on) { const d = C.save(); if (on) d.fed[id] = 0; else delete d.fed[id]; C.S = C.fresh(); if (C.has('loan')) lend(); },
    detail(c, id, x, y, say, bad) {
      const D = CURSED[id], own = C.data.own.includes(id), on = C.data.worn.includes(id); Dk.caps(c, own ? D.name : 'Still nailed shut', x, y, 25, own ? '#efe2dd' : '#8a7c80', 'left', 3); y += 32;
      const para = (tag, s, col) => { Dk.caps(c, tag, x, y, 13, col, 'left', 3); let l = ''; c.font = `17px ${FONT}`; for (const w of s.split(' ')) { if (c.measureText(l + w).width > 410) { text(c, l.trim(), x + 90, y, 17, '#d2c4c0', 'left'); y += 22; c.font = `17px ${FONT}`; l = ''; } l += w + ' '; } text(c, l.trim(), x + 90, y, 17, '#d2c4c0', 'left'); y += 29; };
      if (!own) { para('Where', `A nailed box knocks in ${D.where}.`, '#c4585e'); para('How', 'Listen to it. It lends its charm for a fight: master the curse and it opens.', '#c4585e'); if (say) text(c, say, x, y + 4, 17, '#ff8a84', 'left', { b: 1 }); return; }
      para('Gift', D.gift, '#e6cfa0'); para('Curse', D.curse, '#ff5a62'); para('Master', D.turn, '#b9a8e8'); text(c, say || (on ? C.fed(id) >= C.FEED ? `${keyName('light')}  remove it` : `It holds on: ${C.FEED - C.fed(id)} more deaths before it lets go` : `${keyName('light')}  hang it. It lets go only after ${C.FEED} deaths`), x, y + 4, 17, say ? '#ff8a84' : '#e0606a', 'left', { b: 1 });
    },
  });

  // ---- the corner of the screen, at the bottom left: each charm and how it stands
  const stat = id => { const S = C.S, h = G.hero; return id === 'candle' ? [S.heat / 10, S.heat >= 10 ? `${keyName('heavy')}: let it out` : S.heat ? `flame ${S.heat} of 10` : 'unlit', S.heat && S.idle > 2.5] : id === 'hourglass' ? S.glass ? [1 - S.glass.t / 6, `${8 - S.glass.n} blows to wash it`, 1] : [0, 'empty'] : id === 'shadow' ? S.turn ? [1, `${keyName('dodge')} through it`, 1] : S.tame > 0 ? [S.tame / 10, 'it obeys'] : [S.still / 3, S.still > 1.2 ? 'keep moving' : 'it follows', S.still > 1.2] : id === 'vow' ? [S.chain / 3, S.vow ? S.vow.hurt ? 'the vow is stained' : 'kill the betrothed' : `${S.chain} of 3 slain`, 0] : id === 'tithe' ? [Math.min(1, h.tears / 100), h.tears > 0 ? 'four tears a blow' : 'empty: she is weak', h.tears <= 0] : id === 'lullaby' ? [S.bells / 3, `${S.bells} of 3 perfect`] : [S.debt ? S.paid / 8 : 1, S.debt ? `${8 - S.paid} to pay, no mending` : 'paid', S.debt && !S.pale]; };
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); const h = G.hero; if (!h || G.scene || h.state === 'dead') return; const L = C.worn, q = C.trial;
    L.forEach((id, i) => { const [k, s, bad] = stat(id), x = 50, y = VH - 52 - i * 66, fl = Math.max(0, 1 - (G.time - (C.S.flash[id] ?? -9)) * 1.6); c.fillStyle = lg(c, x, 0, x + 250, 0, [0, 'rgba(5,1,4,.82)'], [.6, 'rgba(5,1,4,.6)'], [1, 'rgba(5,1,4,0)']); c.fillRect(x, y - 22, 250, 44); glow(c, x, y, 46 + fl * 40, RED, (bad ? .4 + .25 * Math.sin(G.time * 12) : .16) + fl * .6); C.icon(c, x, y, 25 + fl * 5, id); c.lineWidth = 3; c.strokeStyle = 'rgba(120,96,98,.45)'; c.beginPath(); c.arc(x, y, 27 + fl * 5, 0, TAU); c.stroke(); c.strokeStyle = bad ? '#ff4a54' : '#e8cfc0'; c.beginPath(); c.arc(x, y, 27 + fl * 5, -PI / 2, -PI / 2 + TAU * clamp(k, 0, 1)); if (k > 0) c.stroke();
      Dk.caps(c, CURSED[id].name.replace(/^The /, ''), x + 38, y - 3, 12, '#c9b6b2', 'left', 2); text(c, s, x + 38, y + 15, 15, bad ? '#ff8a84' : '#efe2dd', 'left', { it: 1 }); });
    if (q) { const D = CURSED[q.id], y = 116; c.fillStyle = lg(c, 0, y - 48, 0, y + 60, [0, 'rgba(4,0,4,0)'], [.35, 'rgba(4,0,4,.8)'], [.86, 'rgba(4,0,4,.8)'], [1, 'rgba(4,0,4,0)']); c.fillRect(VW / 2 - 300, y - 48, 600, 108); Dk.caps(c, D.goal, VW / 2, y - 6, 20, '#f0e4de', 'center', 4); for (let i = 0; i < D.need; i++) Dk.dia(c, VW / 2 + (i - (D.need - 1) / 2) * 26, y + 14, 7, i < q.n ? '#ff3a48' : 'rgba(210,190,186,.6)'); text(c, `lives lost ${q.lost}, the box shuts at ${LIMIT()}`, VW / 2, y + 38, 17, q.lost ? '#ff8a84' : '#e0d0cc', 'center', { it: 1 }); }
  };
}
