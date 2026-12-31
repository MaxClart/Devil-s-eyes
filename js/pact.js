'use strict';
// ---------- THE PACT WITH THE EYE (idea 8): three of her lives, for ever, against a forbidden power ----------
// Loaded last. Obtained in the Lidless Womb (s3), once the Unborn is dead: what it left behind is shut, and opens only for someone with one life left.
// G.flags.pact_ok = it has seen her fight on one life; G.flags.pact = lives given. Nothing gives them back: not an Eye, not a new journey.
// The power, the Lidless Hour (down + power key): the Eye opens over the world, foes and thrown things stop; her blows leave
// their mark and wound nobody, until it shuts and they all fall at once. Never in a boss fight (Max, 2026-12-31: too strong).
const Pact = {
  LIVES: 3, LEFT: 3, COST: 60, LIFE: 5.5, WAIT: 45, AT: ['s3', 16, 17], rest: 0, open: null, trial: null, fall: [],
  WAVES: [['nurseling', 'nurseling'], ['molar', 'nurseling'], ['molar', 'molar']],
  get has() { return !!G.flags.pact && !G.ord; }, get ready() { return this.has && !this.open && this.rest <= 0; }, get enough() { return G.hero.maxhp >= this.LIVES + this.LEFT; },
  // a great one is awake: the Eye stays shut, and shuts at once if it was open
  get great() { const b = G.boss; return !!(G.devilFight || b && b.awake && !b.down && !b.dead || G.foes.some(f => !f.dead && !f.down && (f.isBoss && f.awake || f.mod && f.mod.boss && f.met))); },
  look(h) { // the Eye opens
    h.blood -= this.COST; this.open = { t: 0, shut: 0, room: G.room.id }; this.rest = this.WAIT; h.pulse = 1; const s = eyeOver(this.open); shake(16); G.hitstop = Math.max(G.hitstop, .1); Snd.s('gaze'); Snd.s('slam', .5); Snd.s('bell', .5); Snd.heart(); return s;
  },
  // every wound that waited, one after the other
  close() { const o = this.open; o.shut = o.t; Snd.s('gazeoff'); Snd.s('bell', .8); const L = G.foes.filter(f => f.pact && !f.dead).sort((a, b) => a.x - b.x), gap = Math.min(.13, .8 / Math.max(1, L.length)); this.fall = L.map((f, i) => [o.t + .34 + i * gap, f]); o.end = o.t + .5 + L.length * gap; },
  strike(f) {
    const m = f.pact; f.pact = null; if (!m || f.dead) return; const y = f.y - (f.h || 80) * .5, d = m.d * 1.5;
    G.shots.push(verdict(f.x, y, m)); shake(7 + Math.min(12, m.n * 1.4)); G.hitstop = Math.max(G.hitstop, .07); Snd.s('hitbig'); Snd.s('slam', .5); this.falling = 1; try { f.hurt(d, m.dir, { heavy: true, through: true, push: 260 }); } finally { this.falling = 0; }
  },
  end() { for (const f of G.foes) f.pact = null; this.open = null; this.fall = []; },
  sign() { const h = G.hero; G.flags.pact = this.LIVES; delete G.flags.pact_ok; h.maxhp -= this.LIVES; h.hp = h.maxhp; h.blood = h.maxblood; this.rest = 0; this.at = G.time; G.things = G.things.filter(o => o.t !== 'shuteye'); G.award = { t: 0, id: 'pact' }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); },
};
Object.defineProperty(ABILITIES, 'pact', { enumerable: false, value: ['The Lidless Hour', 'The world stops under its look, and the wounds fall together when it shuts. Never in a boss fight.', () => `${keyName('down')} + ${keyName('power')}  open the Eye, for ${Pact.COST} blood`] });
const pSeg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

// ---- its light
function eyeOver(o) {
  const sd = Math.random() * 90, open = () => o.shut ? 1 - ease(pSeg(o.t, o.shut, o.shut + .26)) : easeOut(pSeg(o.t, .02, .42)) * (1 - .8 * Math.exp(-Math.pow((o.t - 2.7) / .07, 2)));
  return { pw: 'pact', x: G.hero.x, y: G.hero.y - 70, vx: 0, vy: 0, r: 1, t: 0, life: 20, col: RED, draw() { }, mid(c) {
      for (const f of G.foes) if (f.pact) { const h = f.h || 80; for (const m of f.pact.L) { const u = G.time - m.t, k = 1 + .7 * Math.exp(-u * 14); GLFX.add('cut', f.x + m.x, f.y - h * .5 + m.y, 96 * k, 24 * k, m.a, Math.min(.4, u * 1.5), G.time, m.a * 7, 'moon', .8 + 1.2 * Math.exp(-u * 9)); } } GLFX.flush(c); },
    hasUnder: () => true, dim: () => .62 * Math.min(1, open() * 1.4), up() { this.t = o.t; if (Pact.open !== o) this.gone = true; },
    under(c) {
      const k = open(), X = G.cam.x + VW / 2, Y = G.cam.y + 262, h = G.hero, lx = clamp((h.x - X) / 640, -1, 1), t = o.t;
      if (k > .01) { GLFX.add('rays', X, Y, 900, 620, .1, .4, t, sd, 'moon', .3 * k); GLFX.add('eye', X, Y, 600, 330, Math.sin(t * .5) * .012, Math.min(.995, k), t, lx, 'moon', 1); }
      GLFX.add('ring', X, Y, 1000, 700, sd, (t - .05) / .8, t, sd, 'moon', 1); if (o.shut) { GLFX.add('flare', X, Y, 1100, 150, 0, (t - o.shut - .16) / .5, t, sd, 'moon', 1.4); GLFX.sparks({ x: X, y: Y, t: t - o.shut - .16, n: 90, v: 1100, g: 300, size: 5, life: 1, mat: 'moon', type: 0, seed: sd, drag: 3, spread: 300 }); }
      GLFX.flush(c);
    } };
}
function verdict(x, y, m) {
  const sd = Math.random() * 90, R = 180 + Math.min(10, m.n) * 14; return { pw: 'pact', x, y, vx: 0, vy: 0, r: 1, t: 0, life: 1.2, col: RED, up(s, dt) { s.t += dt; if (s.t > s.life) s.gone = true; }, hasUnder: t => t < .9,
    under(c) { const t = this.t; GLFX.add('burst', x, y, R * .8, R * .8, sd, t / .7, t, sd, 'blood', 1.1); GLFX.add('ring', x, y, R * 1.5, R * 1.5, sd, t / .55, t, sd, 'moon', .9); GLFX.flush(c); },
    draw() { }, mid(c) { const t = this.t; m.L.forEach((q, i) => GLFX.add('cut', x + q.x * (1 + t), y + q.y * (1 + t), R * (1.35 + (i % 3) * .3), 46, q.a, (t - i * .022) / .55, t, q.a * 7, i % 3 ? 'moon' : 'blood', 1.4)); const a = m.L[0].a; GLFX.add('slash', x, y, R * 1.15, R * .5, a, t / .4, t, sd, 'blood', 1.2); GLFX.add('flare', x, y, R * 2, R * .5, m.L[0].a, t / .24, t, sd, 'moon', 1.4); GLFX.sparks({ x, y, t, n: 46, v: 950, g: 700, size: 5, life: 1, mat: 'blood', type: 1, seed: sd, drag: 3 }); GLFX.flush(c); } };
}

// ---- the rules
{
  const FP = Foe.prototype, up = FP.update, hu = FP.hurt, H = Hero.prototype;
  FP.update = function (dt) { if (!Pact.open || this.isBoss) return up.call(this, dt); this.flash = Math.max(0, this.flash - dt); };
  FP.hurt = function (d, dir, o = {}) {
    if (!Pact.open || this.isBoss || Pact.falling || this.dead || this.ghost) return hu.apply(this, arguments);
    const m = this.pact = this.pact || { d: 0, n: 0, L: [], dir }; m.d += d; m.n++; m.dir = dir; const h = this.h || 80; if (m.L.length > 8) m.L.shift(); m.L.push({ x: rnd(-.3, .3) * this.w, y: rnd(-.3, .3) * h, a: rnd(-.9, .9) + (dir < 0 ? PI : 0), t: G.time }); this.flash = .09; Snd.s('hit', .6); return true;
  };
  const us = updateShots; updateShots = function (dt) { if (!Pact.open) return us(dt); const held = G.shots.filter(s => s.foe); G.shots = G.shots.filter(s => !s.foe); us(dt); G.shots = held.concat(G.shots); };
  // the cuts hang over the foes but always behind Auren: nothing pointed ever crosses her
  const dr = H.draw; H.draw = function (c) { if (this === G.hero && G.state !== 'pact') for (const s of G.shots) if (s.mid) s.mid(c); dr.apply(this, arguments); };
  // it drinks what her blows bring while it looks
  const gn = H.gain; H.gain = function (n) { if (!Pact.open) gn.call(this, n); };
  const at = H.attack; H.attack = function () { this.pactq = 0; return at.apply(this, arguments); };
  const tp = H.tryPower; H.tryPower = function () {
    if (!Pact.has || !In.down.down || In.buf.power === undefined) return tp.call(this); if (!In.take('power')) return false;
    if (!Pact.ready || Pact.great || this.blood < Pact.COST) { Snd.s('gazeoff'); FX.text(this.x, this.y - 120, Pact.open ? 'it is looking' : Pact.great ? 'the Eye stays shut in a boss fight' : Pact.rest > 0 ? 'the Eye is shut' : 'not enough blood', '#d88', 16); return false; }
    this.attack('cast'); this.thrown = false; this.pactq = 1; return true;
  };
  const mc = makeCrescent; makeCrescent = function (h) { if (!h.pactq) return mc(h); h.pactq = 0; if (Pact.great) { Snd.s('gazeoff'); return { t: 0, life: 0, x: h.x, y: h.y, up() { }, draw() { } }; } return Pact.look(h); };
  const lr = loadRoom; loadRoom = function () { Pact.end(); Pact.trial = null; return lr.apply(this, arguments); };
  const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); const P = Pact, h = G.hero; if (P.rest > 0 && !P.open) P.rest -= dt; if (h.state === 'sit') P.rest = 0;
    if (P.open) { const o = P.open; o.t += dt; G.near = null; if (h.state === 'dead') P.end(); else { if (!o.shut && (o.t >= P.LIFE || P.great)) P.close(); while (P.fall.length && P.fall[0][0] <= o.t) P.strike(P.fall.shift()[1]); if (o.shut && o.t >= o.end) P.end(); } }
    if (P.trial) { G.near = null; testing(dt); }
    if (!G.flags.toldPact && G.flags.boss_unborn && !G.flags.pact && G.state === 'play' && !G.ord && !G.boss && !G.scene && G.room.id === P.AT[0] && h.state === 'move') { P.told = (P.told || 0) + dt; if (P.told > 2) { G.flags.toldPact = 1; toast('The Womb is not empty. Something in it is still shut'); } }
  };
  const pb = Plus.begin; Plus.begin = function (slot, d) { const r = pb.apply(this, arguments); for (const k of ['pact', 'toldPact']) if (d.flags[k]) G.flags[k] = d.flags[k]; Save.write(); return r; };

  // ---- the shut eye, and what it asks to see
  const spawn = () => { const P = Pact, T0 = P.trial; T0.wait = 0; P.WAVES[T0.n].forEach((id, i) => { const x = (P.AT[1] + (i ? 12 : -10)) * T, f = new Foe(id, x, P.AT[2] * T); f.dir = i ? -1 : 1; f.seen = true; f.ofEye = 1; f.tears = 0; G.foes.push(f); G.shots.push(verdict(x, f.y - 50, { n: 0, L: [{ x: 0, y: 0, a: i ? PI : 0 }] })); }); Snd.s('bell', .6); shake(8); T0.n++; };
  function testing(dt) {
    const q = Pact.trial, h = G.hero; if (h.state === 'dead') { Pact.trial = null; return; }
    if (h.hp > 1) { G.foes = G.foes.filter(f => !f.ofEye); Pact.trial = null; Snd.s('gazeoff'); toast('She mended. It has shut'); return; }
    if (G.foes.some(f => f.ofEye && !f.dead)) return; q.wait += dt; if (q.wait < 1.1) return; if (q.n < Pact.WAVES.length) return spawn(); Pact.trial = null; G.flags.pact_ok = 1; Snd.s('secret'); Snd.heart(); shake(12); Save.write(); toast('It has seen enough. It is open');
  }
  const say = lines => openDialog({ name: 'The Shut Eye', tablet: true, lines });
  function shuteye(x, y) {
    const o = { t: 'shuteye', x, y, k: 0, age: 0, reach: 90, light: { r: 260, col: [255, 70, 70] }, can: () => !Pact.trial, get prompt() { return G.flags.pact_ok ? 'offer' : G.hero.hp === 1 && Pact.enough ? 'meet its gaze' : 'listen'; },
      update(dt) { this.age += dt; const w = G.flags.pact_ok ? .92 : Pact.trial ? .3 + Pact.trial.n * .12 : G.hero.hp === 1 && Pact.enough ? .24 : .0; this.k = damp(this.k, w, 3, dt); },
      use() {
        if (!Pact.enough) return say([`It counts her lives through the lid. ${G.hero.maxhp}.`, `"Three are my price, and three must stay in you. Come back when you hold six."`]);
        if (G.flags.pact_ok) return Screen.open(); if (G.hero.hp > 1) return say(['The Unborn is dead. What it saw with is not.', '"You are too alive. I open for those who have one life left."', '"Come to me with one, and do not mend. I will send you three times two of mine. Then we will speak of a price."']);
        Pact.trial = { n: 0, wait: .2 }; Snd.s('gaze'); shake(10); toast('One life. Do not mend');
      },
      draw(c) {
        const Y = y - 168, t = this.age, br = 1 + .02 * Math.sin(t * 1.3); c.save(); c.translate(x, Y); // a dark swelling in the wall, its folds, and roots that hold it
        for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .3 * Math.sin(i * 5.1), q = 210 + 70 * Math.abs(Math.sin(i * 3.7)), C = Math.cos(a), S = Math.sin(a) * .62, w = Math.sin(i * 7.3) * 34; for (const [lw, col] of [[15, 'rgba(26,4,12,.85)'], [7, 'rgba(92,20,34,.9)'], [1.6, 'rgba(255,110,104,.35)']]) { const p = []; for (let j = 0; j <= 8; j++) { const v = j / 8, d = 96 + (q - 70) * v, W = w * 2.2 * v * v + 9 * Math.sin(v * 7 + i * 2) * v; p.push([C * d - S * W, S * d + C * W + 26 * v * v]); } ribbon(c, p, v => lw * (1 - v * .92), col); } }
        c.save(); c.scale(br, .62 * br); c.fillStyle = rg(c, 0, 0, 20, 216, 'rgba(16,2,8,.98)', 'rgba(38,7,16,0)'); c.fillRect(-216, -216, 432, 432); c.fillStyle = rg(c, 0, 0, 40, 180, 'rgba(12,1,6,1)', 'rgba(20,3,9,.2)'); c.beginPath(); c.arc(0, 0, 180, 0, TAU); c.fill(); c.restore();
        for (const d of [-1, 1]) for (let j = 1; j < 6; j++) { const s = (13 + j * 14) * (d < 0 ? 1 : .74) * (1 + this.k * .12), p = []; for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; p.push([u * (170 - j * 7), d * Math.pow(1 - u * u, .8) * s + Math.sin(i * 1.3 + j * 2) * 1.6]); } ribbon(c, p, v => (6 - j * .7) * Math.sin(PI * clamp(v, .02, .98)), `rgba(${112 - j * 12},${26 - j * 3},${40 - j * 4},.75)`); }
        c.restore();
        GLFX.add('eye', x, Y + 4, 164, 92, 0, clamp(.035 + .012 * Math.sin(t * 1.6) + this.k * .95, .01, .995), t, clamp((G.hero.x - x) / 400, -1, 1), 'moon', .95); GLFX.flush(c);
      } }; return o;
  }
  (ROOMS[Pact.AT[0]].O = ROOMS[Pact.AT[0]].O || []).push(['shuteye', Pact.AT[1], Pact.AT[2], 0, 'pact:eye']);
  const mt = makeThing; makeThing = function (t, x, y) { return t !== 'shuteye' ? mt.apply(this, arguments) : G.flags.boss_unborn && !G.flags.pact && !G.ord ? shuteye(x, y) : null; };

  // ---- the price: hold the key, and three lives leave one by one
  const Screen = Pact.screen = {
    t: 0, k: 0, open() { G.state = 'pact'; this.t = this.k = 0; this.n = 0; In.clear(); Snd.s('gaze'); }, close() { G.state = 'play'; G.hero.to('move'); In.clear(); Snd.s('gazeoff'); },
    update(dt) {
      this.t += dt; if (this.t < .6) return; if (In.hit.pause || In.hit.back) return this.close(); if (In.down.use) this.armed = this.armed || In.hit.use; else this.armed = 0;
      this.k = this.armed ? this.k + dt / 3.6 : Math.max(0, this.k - dt * 1.6); const n = Math.min(3, Math.floor(this.k * 3)); if (n > this.n) { Snd.s('break'); Snd.heart(); shake(10); this.fl = this.t; } this.n = n; if (this.k >= 1) Pact.sign();
    },
    draw(c) {
      const q = ease(clamp(this.t * 1.8, 0, 1)), h = G.hero, Y = 272, k = this.k, N = h.maxhp; c.fillStyle = `rgba(3,0,4,${.95 * q})`; c.fillRect(0, 0, VW, VH); c.save(); c.translate(-G.cam.x, -G.cam.y); const X0 = G.cam.x + VW / 2, Y0 = G.cam.y + Y, x = i => VW / 2 + (i - (N - 1) / 2) * 54, y = 508;
      GLFX.add('rays', X0, Y0, 800, 420, .1, .4, this.t, 3, 'moon', .22 + k * .5); GLFX.add('eye', X0, Y0, 470, 200, 0, Math.min(.995, q * (.86 + .13 * k)), this.t * (1 + k), Math.sin(this.t * .4) * .15 * (1 - k), 'moon', .95 + k * .35);
      for (let i = 0; i < 3; i++) { const u = clamp(k * 3 - i, 0, 1), px = x(N - 1 - i); if (u > 0) for (let j = 0; j < 9; j++) { const z = (j / 9 + this.t * .9) % 1; if (z < u || u >= 1) { const e = z * z, bx = mix(px, VW / 2, e) + Math.sin(z * 5 + i * 2) * 26 * (1 - z), by = mix(y, Y, e); GLFX.add('orb', G.cam.x + bx, G.cam.y + by, 26 * (1 - z * .5), 26 * (1 - z * .5), 0, .4, this.t, j + i * 9, 'moon', .9 * Math.sin(z * PI)); } } }
      GLFX.flush(c); c.restore(); c.globalAlpha = q;
      text(c, 'It never opens in a boss fight.', VW / 2, 631, 19, '#ff9a92', 'center'); Dk.caps(c, 'The Pact', VW / 2, 62, 30, '#efe2dd', 'center', 10); rule(c, VW / 2, 78, 320);
      for (let i = 0; i < N; i++) { const j = N - 1 - i, u = j < 3 ? clamp(k * 3 - j, 0, 1) : 0, s = (j < 3 && u > 0 && u < 1 ? rnd(-2, 2) : 0); if (j < 3) glow(c, x(i), y, 40, RED, .25 + .3 * u); c.save(); c.translate(x(i) + s, y + s); c.scale(1.35, 1.35); blit(c, Orn.stone(u < 1), -20, -25); c.restore(); if (j < 3) { Dk.dia(c, x(i), y - 42, 5, '#ff4a54'); } }
      Dk.caps(c, `Give three of your ${N} lives, for ever`, VW / 2, 572, 24, '#ff9a92', 'center', 4);
      text(c, `The Lidless Hour: foes stop, your wounds wait, and all fall together when the Eye shuts.`, VW / 2, 606, 19, '#d8c8c4', 'center'); text(c, 'No Eye and no new journey gives them back. Shards you find later still count.', VW / 2, 655, 17, '#a89a9c', 'center', { it: 1 });
      c.fillStyle = 'rgba(80,30,36,.8)'; c.fillRect(VW / 2 - 180, 672, 360, 3); c.fillStyle = '#ff3a48'; c.fillRect(VW / 2 - 180, 672, 360 * Math.min(1, k), 3); Dk.caps(c, `hold ${keyName('use')}  give them      ${keyName('pause')}  walk away`, VW / 2, 699, 14, '#b8a8a8', 'center', 3); c.globalAlpha = 1;
    },
  };
  const u0 = update; update = function (dt) { if (G.state === 'pact') { In.poll(); G.time += dt; Screen.update(dt); return; } u0(dt); };
  const d0 = draw; draw = function (dt) { d0(dt); if (G.state === 'pact') { const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; Screen.draw(c); } };
  Run.STATES.pact = 1;

  // ---- the corner of the screen: three stones shut for ever, and the Eye's own sign
  const sign = (c, x, y, r, on, k) => { c.fillStyle = 'rgba(5,1,4,.94)'; c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.fill(); drawEye(c, x, y, r * 1.18, { frame: false, dil: .55, lid: on ? 0 : 1 - .8 * k, a: on ? .16 : 0 }); c.lineWidth = 1.6; c.strokeStyle = 'rgba(150,132,132,.35)'; c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,58,72,.9)'; c.beginPath(); c.arc(x, y, r + 3, -PI / 2, -PI / 2 + TAU * k); c.stroke(); };
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); const h = G.hero; if (!Pact.has || !h || G.scene) return;
    for (let i = h.maxhp; i < h.maxhp + G.flags.pact; i++) { const x = 168 + i * 31, y = 50 + i % 2 * 5; c.save(); c.globalAlpha = .5; c.translate(x, y); blit(c, Orn.stone(false), -20, -25); c.restore(); c.lineCap = 'round'; for (const [w, col] of [[5, 'rgba(5,0,3,.95)'], [2, '#e8303e']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - 10, y - 2); c.quadraticCurveTo(x, y + 7, x + 10, y - 2); c.stroke(); } }
    const o = Pact.open, k = o ? Math.max(0, 1 - o.t / Pact.LIFE) : 1 - clamp(Pact.rest / Pact.WAIT, 0, 1); sign(c, 160, 166, 16, !!o || k >= 1 && h.blood >= Pact.COST && !Pact.great, Pact.great && !o ? 0 : k);
  };
}
