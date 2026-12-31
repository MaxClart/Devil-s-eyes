'use strict';
// ---------- the Veins of the Eye: gifts bought with tears at a shrine, vows of the scythe, and what the Devil leaves behind ----------
// Everything is a flag in the save: deep_<vein> = owned, off_<vein> = asleep, vow_<vow> = learned, vow = the one she keeps.
// The Eye holds only so many open veins (four, and one more for each great one felled), so every build is a choice. Ordeals use none of this.
const VEINS = {
  // the scythe
  moon: { b: 0, n: 0, name: 'Second Moon', text: 'The last cut of a clean cadence throws a small crescent.' }, patience: { b: 0, n: 1, name: 'Reaper\'s Patience', text: 'Walk while a heavy blow gathers, and gather it a quarter faster.' }, grave: { b: 0, n: 2, name: 'Open Grave', text: 'A foe whose stance is broken takes a third more.' }, memory: { b: 0, n: 3, name: 'Long Memory', text: 'A riposte waits twice as long to be used.' }, last: { b: 0, n: 4, name: 'The Last Swath', text: 'A heavy blow ends any lesser foe below a quarter of its life, and bites great ones twice as deep near their end.' },
  // the blood
  harvest: { b: 1, n: 0, name: 'Red Harvest', text: 'Every kill gives blood.' }, thrift: { b: 1, n: 1, name: 'Vein Thrift', text: 'A quarter of the blood in every art comes back.' }, ringmend: { b: 1, n: 2, name: 'Thorned Mending', text: 'When a wound closes, thorns burst out around you.' }, ward: { b: 1, n: 3, name: 'Blood Ward', text: 'With ninety blood or more, a wound is paid with sixty blood and not with life.' }, lastdrop: { b: 1, n: 4, name: 'The Last Drop', text: 'With one life left, blood arts cost nothing.' },
  // the wings
  petal: { b: 2, n: 0, name: 'Black Petals', text: 'Rolling through a foe cuts it.' }, air: { b: 2, n: 1, name: 'Borrowed Air', text: 'A cut that lands in the air gives back the leap and the step, once each jump.' }, still: { b: 2, n: 2, name: 'Stillness', text: 'A perfect dodge holds the world still for longer.' }, answer: { b: 2, n: 3, name: 'Steel Answers', text: 'Meeting a blow with a blow gives blood and opens a riposte.' }, fallen: { b: 2, n: 4, name: 'Soft Landing', text: 'Falling on a foe from above strikes half again as wide and wakes the cadence.' },
};
const VEINCOST = [120, 260, 480, 800, 1200], VEINBRANCH = ['Scythe', 'Blood', 'Wings'];
const VOWS = {
  harvest: { name: 'Vow of the Harvest', text: 'The scythe as it was forged. No gift, no price.', from: null },
  toll: { name: 'Vow of the Bell', text: 'Slow, long and heavy. Blows reach further, strike a third harder and break stances.', from: 'osmund', spd: .84, dmg: 1.32, reach: 1.14, push: 1.4, stance: .5 },
  wheel: { name: 'Vow of the Thornwheel', text: 'Quick and light. At the third cadence every cut strikes on both sides.', from: 'maelis', spd: 1.22, dmg: .8, reach: 1, push: .7, stance: 0 },
  thirst: { name: 'Vow of Thirst', text: 'Cuts drink half again as much blood and a perfect heavy blow throws a crescent. Mending costs more.', from: 'vulcar', spd: 1, dmg: .92, reach: 1, push: 1, stance: 0, drink: 1.6 },
};
// only on a journey begun on Devil and never softened
Object.assign(RELICS, { curfew: ['Curfew Clapper', 'A perfect dodge tolls, and foes nearby lose their footing.', 0, 1], coal: ['Coal of the Saint', 'A perfect heavy blow leaves everything near it burning.', 0, 1], lidless: ['Lidless Seal', 'Unwounded, you strike a third harder. The first wound takes two lives.', 0, 1], doll: ['Ysolde\'s Doll', 'Once between rests, a killing blow is refused.', 0, 1] });
Object.assign(RELIC, {
  curfew(c) { poly(c, [[-9, 8], [-7, -4], [-3, -11], [3, -11], [7, -4], [9, 8]], lg(c, -9, -10, 9, 8, '#cdbfb4', '#6a5a58', '#1a1016'), '#08040a', 1.4); ell(c, 0, 11, 3.4, 4, '#c4162c', '#08040a', 1); line(c, [[-5, 2], [-1, -3], [1, 3], [4, -1]], '#14080c', 1.3); },
  coal(c) { poly(c, [[-11, 6], [-8, -6], [0, -11], [9, -5], [11, 7], [2, 11]], '#1a0f12', '#050205', 1.4); line(c, [[-7, 3], [-2, -3], [3, 1], [7, -2]], '#ff7a3c', 2); line(c, [[-2, -3], [-1, -8]], '#ffb060', 1.5); line(c, [[3, 1], [2, 8]], '#ff5a2c', 1.7); },
  lidless(c) { Dk.eye(c, 0, 0, 14, 1); for (const s of [-1, 1]) line(c, [[-10, s * 8], [0, s * 11], [10, s * 8]], '#c9b8b0', 1.6); },
  doll(c) { poly(c, [[-7, 12], [-4, -1], [4, -1], [7, 12]], '#e9e2ea', '#120a14', 1.3); ell(c, 0, -5, 5, 5.5, '#f3ecf0', '#120a14', 1.2); line(c, [[-5, -6], [-6, 3]], '#d8d2de', 2); line(c, [[5, -6], [6, 3]], '#d8d2de', 2); for (const s of [-1, 1]) { line(c, [[s * 2.6, -6], [s * 1.2, -4.4]], '#1a0a10', 1); line(c, [[s * 1.2, -6], [s * 2.6, -4.4]], '#1a0a10', 1); } ell(c, 0, 4, 1.6, 1.6, '#c4162c'); },
});
SHOPS.nib.push({ id: 'hook3', name: 'Third Hook', desc: 'A third relic may be worn.', cost: 420, need: 'boss_maelis', buy() { MAX_WORN = 3; } });

const Veins = {
  on: id => !G.ord && !!G.flags['deep_' + id] && !G.flags['off_' + id], own: id => !!G.flags['deep_' + id],
  get cap() { return 4 + Run.BOSSES.filter(b => G.flags['boss_' + b]).length + Math.min(3, G.flags.plus || 0); }, get used() { return Object.keys(VEINS).filter(v => this.on(v)).length; },
  get vow() { const v = G.flags.vow; return !G.ord && VOWS[v] && v !== 'harvest' ? VOWS[v] : null; },
  at: (b, n) => Object.keys(VEINS).find(k => VEINS[k].b === b && VEINS[k].n === n), vows: () => Object.keys(VOWS).filter(v => !VOWS[v].from || G.flags['vow_' + v]),
  open() { G.state = 'veins'; this.t = 0; this.b = 0; this.i = 0; this.msg = null; In.clear(); Snd.s('gaze'); G.flags.told_veins = 1; },
  close() { G.state = 'play'; G.hero.to('sit'); In.clear(); Snd.s('gazeoff'); Save.write(); },
  say(s, bad) { this.msg = { s, bad, t: 2.2 }; Snd.s(bad ? 'warn' : 'uiok'); },
  update(dt) {
    this.t += dt; if (this.msg && (this.msg.t -= dt) < 0) this.msg = null; if (this.t < .2) return; const n = this.b < 3 ? 5 : this.vows().length, h = G.hero, f = G.flags; if (In.hit.pause || In.hit.back) return this.close();
    if (In.hit.right) { this.b = (this.b + 1) % 4; this.i = this.b === 3 ? Math.max(0, this.vows().indexOf(f.vow || 'harvest')) : Math.min(this.i, 4); Snd.s('ui'); return; } if (In.hit.left) { this.b = (this.b + 3) % 4; this.i = this.b === 3 ? 0 : Math.min(this.i, 4); Snd.s('ui'); return; }
    const up = this.b < 3 ? 1 : -1; if (In.hit.up) { this.i = (this.i + n + up) % n; Snd.s('ui'); } if (In.hit.down) { this.i = (this.i + n - up) % n; Snd.s('ui'); } if (!In.hit.ok) return;
    if (this.b === 3) { const v = this.vows()[this.i]; f.vow = v; this.say(VOWS[v].name + ' is kept'); this.pulse = 1; return; }
    const id = this.at(this.b, this.i), prev = this.i ? this.at(this.b, this.i - 1) : null, cost = VEINCOST[this.i];
    if (this.own(id)) { if (f['off_' + id]) { if (this.used >= this.cap) return this.say('The Eye cannot hold another. Close one first, or fell a great one', 1); delete f['off_' + id]; this.say('The vein opens'); } else { f['off_' + id] = 1; this.say('The vein sleeps'); } return; }
    if (prev && !this.own(prev)) return this.say('The vein below it must be grown first', 1); if (h.tears < cost) return this.say(`It asks for ${cost} tears`, 1); h.tears -= cost; f['deep_' + id] = 1; if (this.used > this.cap) f['off_' + id] = 1; Snd.s('get'); Snd.heart && Snd.heart(); this.pulse = 1; this.say(f['off_' + id] ? 'Grown, but asleep: the Eye is full' : 'The vein grows'); Save.write();
  },
  pos(b, n) { const X = [196, 420, 644][b], s = b - 1; return [X + s * n * 13 + Math.sin(n * 2.1 + b) * 9, 500 - n * 82]; },
  draw(c) {
    const t = G.time, h = G.hero; this.pulse = Math.max(0, (this.pulse || 0) - .02); c.fillStyle = `rgba(4,0,4,${clamp(this.t * 4, 0, .93)})`; c.fillRect(0, 0, VW, VH); c.save(); c.globalAlpha = clamp(this.t * 3, 0, 1); glow(c, 420, 610, 420, RED, .16 + this.pulse * .3); panel(c, 806, 60, 420, 600, .97);
    Dk.caps(c, 'The Veins of the Eye', 420, 52, 26, '#f0e4e0', 'center', 7); text(c, `${h.tears} tears      ${this.used} of ${this.cap} veins open`, 420, 82, 18, '#c8bab6', 'center', { sp: 1 });
    // roots, then the five sisters of each branch
    for (let b = 0; b < 3; b++) { let q = [420 + (b - 1) * 40, 600]; for (let n = 0; n < 5; n++) { const id = this.at(b, n), p = this.pos(b, n), own = this.own(id), on = this.on(id) || own && !G.flags['off_' + id], m = [(q[0] + p[0]) / 2 + (b - 1 || (n % 2 ? .6 : -.6)) * -22, (q[1] + p[1]) / 2], pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push([(1 - u) * (1 - u) * q[0] + 2 * u * (1 - u) * m[0] + u * u * p[0], (1 - u) * (1 - u) * q[1] + 2 * u * (1 - u) * m[1] + u * u * p[1]]); } line(c, pts, '#0c0308', own ? 10 : 6); line(c, pts, on ? '#a5102a' : own ? '#5a1622' : '#2c1a22', own ? 6 : 2.4); if (on) { const u = (t * .7 + n * .3 + b * .2) % 1, a = pts[Math.min(10, Math.floor(u * 10))]; glow(c, a[0], a[1], 26, [255, 80, 80], .6); }
        for (const s of [-1, 1]) if (own) line(c, [pts[6], [pts[6][0] + s * 16, pts[6][1] - 8], [pts[6][0] + s * 24, pts[6][1] - 22]], on ? 'rgba(150,14,36,.8)' : 'rgba(70,20,32,.8)', 1.8); q = p; } }
    Dk.eye(c, 420, 618, 74, .82 + .1 * Math.sin(t) + this.pulse * .1, [this.b < 3 ? (this.b - 1) * .7 : .9, -.5]);
    for (let b = 0; b < 3; b++) { for (let n = 0; n < 5; n++) { const id = this.at(b, n), [x, y] = this.pos(b, n), own = this.own(id), on = own && !G.flags['off_' + id], sel = this.b === b && this.i === n; if (sel) glow(c, x, y, 62, RED, .55); ell(c, x, y, 25, 25, '#09030a', sel ? '#ff5a60' : own ? 'rgba(190,60,70,.8)' : 'rgba(150,132,132,.35)', sel ? 2.2 : 1.3); Dk.eye(c, x, y, 21, on ? .95 : own ? .12 : .02, [Math.sin(t * .8 + n + b) * .5, 0], own ? 1 : .45); if (sel) text(c, VEINS[id].name, x, y - 34, 17, '#fff', 'center', { b: 1 }); } const [x, y] = this.pos(b, 4); Dk.caps(c, VEINBRANCH[b], x, y - 56, 14, this.b === b ? '#ff9a92' : '#a88f92', 'center', 4); }
    // what is chosen
    const X = 846, W = 340; if (this.b < 3) { const id = this.at(this.b, this.i), v = VEINS[id], own = this.own(id), off = G.flags['off_' + id]; Dk.caps(c, v.name, X, 122, 20, '#f0e4e0', 'left', 2); Hall.para(c, v.text, X, 154, W, 17.5, '#d6c8c4'); text(c, own ? off ? 'asleep' : 'open' : `${VEINCOST[this.i]} tears`, X, 262, 18, own ? off ? '#a89a9c' : '#ff9a92' : h.tears >= VEINCOST[this.i] ? '#f0d8c8' : '#a8545c', 'left', { it: 1 }); text(c, `${keyName('jump')}  ${own ? off ? 'open it' : 'let it sleep' : 'grow it'}`, X + W, 262, 15, C_DIM, 'right'); }
    else { const v = VOWS[this.vows()[this.i]]; Dk.caps(c, v.name, X, 122, 18, '#f0e4e0', 'left', 1.5); Hall.para(c, v.text, X, 154, W, 17.5, '#d6c8c4'); }
    c.fillStyle = 'rgba(196,66,74,.35)'; c.fillRect(X, 292, W, 1); Dk.caps(c, 'Vows of the scythe', X, 326, 15, '#c4424a', 'left', 3); const L = this.vows(); L.forEach((k, i) => { const y = 366 + i * 42, sel = this.b === 3 && i === this.i, kept = (G.flags.vow || 'harvest') === k; if (sel) Dk.plaque(c, X + W / 2, y - 6, W + 20, 34, true, Math.max(0, Math.sin(t * 2)), false); Dk.dia(c, X + 10, y - 6, 8, kept ? '#ff4a54' : '#3a2a30'); text(c, VOWS[k].name, X + 28, y, 18, kept ? '#ffe6e0' : '#a89a9c'); if (kept) text(c, 'kept', X + W - 8, y, 15, '#ff9a92', 'right', { it: 1 }); });
    if (L.length < 4) text(c, 'The great ones carry the others', X, 366 + L.length * 42, 16, '#8a7c80', 'left', { it: 1 });
    if (this.msg) text(c, this.msg.s, 420, 686, 18, this.msg.bad ? '#ff8a84' : '#ffd8c8', 'center', { it: 1 }); text(c, `${keyName('jump')}  choose      ${keyName('pause')}  rise`, 1016, 690, 15, C_DIM, 'center'); c.restore();
  },
};

(() => {
  const H = Hero.prototype, on = Veins.on, F = Foe.prototype;
  // ---- the scythe's vow: tempo, reach, weight
  const at0 = H.attack; H.attack = function (id) { at0.call(this, id); const v = Veins.vow, m = this.mv; if (v && m.dmg) { const b = m.box, both = v.name === VOWS.wheel.name && this.cad >= 3 && !m.both && id !== 'up' && id !== 'down'; this.mv = Object.assign({}, m, { box: [both ? -b[2] * .92 : b[0] * v.reach, b[1] * (id === 'up' ? v.reach : 1), b[2] * v.reach, b[3]], push: (m.push || 0) * v.push, both: both ? 1 : m.both }); } this.moon = id === 'l4' && this.cad >= 2 && on('moon'); this.fired = 0; };
  const up0 = H.update; H.update = function (dt) {
    const v = Veins.vow; if (v && v.spd !== 1 && this.state === 'atk' && this.mv && this.mv.dmg && this.mid !== 'fall') this.t += dt * (v.spd - 1); if (this.state === 'dead') return up0.call(this, dt); const px = this.x; up0.call(this, dt);
    if (this.state === 'atk' && !this.fired && this.mv.on && this.t > this.mv.on[0] + .03) { const reaped = this.mid === 'heavy' && this.power > 1.5; if (this.moon || reaped && v && v.drink) { this.fired = 1; const s = makeCrescent(this); s.life = .4; if (this.moon) s.r = 28; G.shots.push(s); } else if (reaped && this.has('coal')) { this.fired = 1; const x = this.x + this.dir * 80; FX.ring(x, this.y - 10, 190, [255, 130, 60], .5, 9); for (const f of G.foes) if (!f.dead && !f.ghost && Math.abs(f.x - x) < 190 && Math.abs(f.y - this.y) < 150) f.burn = 3; } }
    if (this.state === 'dodge' && on('petal')) { this.cutset = this.t < .03 ? new Set() : this.cutset || new Set(); for (const f of G.foes) if (!f.dead && !f.ghost && !this.cutset.has(f) && f.x > Math.min(px, this.x) - f.w / 2 - 14 && f.x < Math.max(px, this.x) + f.w / 2 + 14 && this.y > f.y - f.h - 10 && this.y - 90 < f.y) { this.cutset.add(f); if (f.hurt(9 * (1 + .35 * this.weapon), this.dir, { push: 60, x: f.x, y: f.y - f.h * .5 })) { this.gain(4); FX.petals(f.x, f.y - f.h * .5, 8); } } }
    if (this.ground) this.airback = 0; if (this.state === 'sit') this.dollUsed = 0;
  };
  const dm0 = H.dmgFor; H.dmgFor = function (m) { const v = Veins.vow; let d = dm0.call(this, m) * (v ? v.dmg : 1); if (this.has('lidless') && this.hp >= this.maxhp) d *= 1.33; return d; };
  const gn0 = H.gain; H.gain = function (n) { const v = Veins.vow; gn0.call(this, v && v.drink ? n * v.drink : n); };
  const sw0 = H.sweep; H.sweep = function (m) { const n = this.hitSet.size; sw0.call(this, m); if (this.hitSet.size > n && !this.ground && !this.airback && on('air')) { this.airback = 1; this.adash = 1; this.jumps = this.ab.wings ? 1 : 0; } };
  const ch0 = H.sCharge; H.sCharge = function (dt, mx) { if (!on('patience')) return ch0.call(this, dt, mx); this.t += dt * .25; const vx = this.vx; ch0.call(this, dt, mx); if (this.state === 'charge') { this.vx = damp(vx, mx * RUN * .5, 10, dt); if (mx) this.dir = mx; } };
  const sp0 = H.trySpecial; H.trySpecial = function () { const b = this.blood, free = this.hp === 1 && on('lastdrop'); if (free && this.blood < 25) this.blood = 25; const c = this.blood, r = sp0.call(this); if (!r) { if (free) this.blood = b; return r; } if (free) this.blood = b; else if (on('thrift')) this.blood += (c - this.blood) * .25; return r; };
  const hl0 = H.sHeal; H.sHeal = function (dt) { const hp = this.hp; hl0.call(this, dt); if (this.hp > hp) { const v = Veins.vow; if (v && v.drink) this.blood = Math.max(0, this.blood - 10); if (on('ringmend')) { FX.ring(this.x, this.y - 50, 170, RED, .4, 9); Snd.s('slash2', .7); for (const f of G.foes) if (!f.dead && !f.ghost && dist(f.x, f.y - f.h / 2, this.x, this.y - 50) < 165 + f.w / 2) f.hurt(16 * (1 + .35 * this.weapon), sgn(f.x - this.x) || 1, { heavy: 1, push: 460, x: f.x, y: f.y - f.h * .5 }); } } };
  const sl0 = H.slam; H.slam = function (r, k) { const w = on('fallen'); sl0.call(this, w ? r * 1.5 : r, k); if (w) { this.cad = Math.min(3, this.cad + 1); this.cadT = 1.2; } };
  const pf0 = H.onPerfect; H.onPerfect = function (S) { if (pf0) pf0.call(this, S); if (on('memory')) this.rip = 3; if (on('still')) G.slow = Math.max(G.slow, 1.05); if (this.has('curfew')) { Snd.s('bell', .8); FX.ring(this.x, this.y - 60, 280, [230, 220, 210], .6, 8); for (const f of G.foes) if (!f.dead && !f.ghost && dist(f.x, f.y, this.x, this.y) < 280) { if (f.isBoss) f.poise = Math.max(1, f.poise - 24); else if (f.anchorY === undefined) f.ai = f.stunned(1.1); } } };
  const cl0 = H.clash; H.clash = function (f) { cl0.call(this, f); if (on('answer')) { this.gain(22); this.rip = Math.max(this.rip, 1.5); } };
  const hu0 = H.hurt; H.hurt = function (d, dir, o = {}) {
    if (this.state === 'dead' || this.inv > 0 || G.state !== 'play' || G.god || this.state === 'dodge' && !o.hard) return hu0.call(this, d, dir, o);
    if (!o.hard && this.blood >= 90 && on('ward')) { this.blood -= 60; this.inv = .9; G.hitstop = .1; shake(8); Snd.s('pdodge', .8); FX.ring(this.x, this.y - 60, 170, RED, .5, 10); FX.text(this.x, this.y - 130, 'Paid in blood', '#ff9a92', 18); this.vx = dir * 200; return false; }
    if (this.has('lidless') && this.hp >= this.maxhp && !o.hard) d += 1;
    if (this.has('doll') && this.hp - d <= 0 && !this.dollUsed) { this.dollUsed = 1; this.hp = 1; this.inv = 1.4; this.pulse = 1; Snd.s('pdodge', .7); FX.ring(this.x, this.y - 70, 300, [240, 232, 240], .8, 8); FX.text(this.x, this.y - 140, 'The doll takes it', '#f3ecf0', 20); return false; }
    return hu0.call(this, d, dir, o);
  };
  // ---- what foes feel of it
  const fh0 = F.hurt; F.hurt = function (d, dir, o = {}) { const v = Veins.vow; if (this.m === 'stun' && on('grave')) d *= 1.33; if (o.heavy && on('last')) { if (!this.isBoss && this.hp - d < this.max * .25) d = Math.max(d, this.hp); else if (this.isBoss && this.hp < this.max * .15) d *= 2; } if (v && v.stance && !this.dead) this.poise -= d * v.stance; return fh0.call(this, d, dir, o); };
  const fd0 = F.die; F.die = function (dir) { const was = this.dead, r = fd0.call(this, dir); if (!was && this.dead && on('harvest') && G.hero) G.hero.gain(9); return r; };
  // ---- what the great ones leave
  const DEVIL = { osmund: 'curfew', vulcar: 'coal', unborn: 'lidless' };
  const fin0 = Boss.prototype.finish; Boss.prototype.finish = function () { fin0.call(this); if (G.ord) return; Veins.spoils(this.id); };
  Veins.spoils = id => { const f = G.flags, h = G.hero; for (const v in VOWS) if (VOWS[v].from === id && !f['vow_' + v]) { f['vow_' + v] = 1; toast(`${VOWS[v].name}: a new way to hold the scythe. Rest at a shrine and press ${keyName('use')}`); } const r = DEVIL[id]; if (r && Trial.id === 'devil' && !f.trialBroken && !h.relics.includes(r)) { h.relics.push(r); toast(`The Devil leaves you something: ${RELICS[r][0]}`); } Save.write(); };
  // journeys that felled them before vows existed
  const cg0 = continueGame; continueGame = function () { cg0(); if (G.state !== 'play') return; for (const v in VOWS) if (VOWS[v].from && G.flags['boss_' + VOWS[v].from]) G.flags['vow_' + v] = 1; };
  const pb0 = Plus.begin; Plus.begin = function (slot, d, trial) { pb0.call(Plus, slot, d, trial); for (const k in d.flags) if (/^(vow|off_)/.test(k)) G.flags[k] = d.flags[k]; if (Deeds.has('devilend') && !G.hero.relics.includes('doll')) { G.hero.relics.push('doll'); toast('Someone has left a doll in the coffin beside you'); } MAX_WORN = G.flags.buy_hook3 ? 3 : 2; Save.write(); };
  // hooks for relics belong to the journey
  const rd0 = Save.read; Save.read = function () { try { const q = JSON.parse(localStorage.getItem(Save.key())); MAX_WORN = q && q.flags && q.flags.buy_hook3 ? 3 : 2; } catch { } return rd0.call(Save); };
  const so0 = startOpening; startOpening = function () { MAX_WORN = 2; so0(); };
  // ---- at the shrine
  const uw0 = updateWorld; updateWorld = function (dt) { const h = G.hero; if (h.state === 'sit' && h.t > .5 && In.hit.use && !G.ord && G.things.some(o => o.t === 'shrine' && Math.abs(o.x - h.x) < 90)) { Veins.open(); return; } uw0(dt); };
  const up1 = update; update = function (dt) { if (G.state === 'veins') { In.poll(); G.time += dt; Veins.update(dt); return; } up1(dt); };
  const hd0 = drawHUD; drawHUD = function (c, dt) { hd0(c, dt); const h = G.hero; if (h.state === 'sit' && h.t > .5 && !G.ord && G.state === 'play') { const s = G.things.find(o => o.t === 'shrine' && Math.abs(o.x - h.x) < 90); if (s) { Dk.hex(c, VW / 2, VH - 60, 330, 38, 0, 14); c.fillStyle = 'rgba(8,2,6,.88)'; c.fill(); text(c, keyName('use'), VW / 2 - 118, VH - 54, 18, '#ff9a92', 'center', { b: 1 }); text(c, 'tend the veins of the Eye', VW / 2 + 14, VH - 54, 18, '#f0e4e0', 'center'); } } };
  const dr0 = draw; draw = function (dt) { dr0(dt); if (G.state === 'veins') { const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; Veins.draw(c); } };
  Run.STATES.veins = 1;
})();
