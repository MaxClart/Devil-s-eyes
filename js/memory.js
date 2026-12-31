'use strict';
// ---------- THE BLADE REMEMBERS (idea 10): a duel won against a great one leaves its strength in the scythe, for one blow ----------
// Loaded last, after duel.js. Learned in a fight: a duel against a great one with all four beats caught, and the blow that follows must wound. Saved in G.flags.memory.
// Held for HOLD seconds, lost at the first wound. The next swing spends it, whether it meets something or not: the shadow of the great one strikes with her.
const Memory = {
  HOLD: 6, BASE: 34, SHARP: 8, REACH: 370, // damage of the shadow: BASE + SHARP for each beat caught sharp (times the scythe's own level)
  on: null, say: null, heard: [], // on: { foe, id, m, sharp, left, learn }; heard: called with { id, dmg, hit } when the blow has fallen
  get known() { return !!G.flags.memory; },
  // matter of the light, what it leaves on what it wounds, how it ends. A new great one needs one line here (else iron)
  OF: {
    osmund: ['iron', { slow: 3.5 }, 'ring'], maelis: ['blood', { root: 1.5 }, 'column'], thalassa: ['sea', { push: 480 }, 'ring'], vulcar: ['fire', { burn: 3 }, 'column'], unborn: ['gaze', { mark: 6 }, 'burst'], ysolde: ['lilac', {}, 'echo'], angel: ['lily', {}, 'echo'], lantern: ['pale', {}, 'feed'], devil: ['bone', { push: 300 }, 'burst'],
    abbess: ['bone', { root: 1.5 }, 'burst'], hangman: ['blood', { root: 1.5 }, 'burst'], gatewarden: ['iron', { push: 520 }, 'ring'], headcook: ['fire', { burn: 3 }, 'column'], ragpiper: ['gaze', { mark: 6 }, 'echo'], huntsman: ['blood', { mark: 6 }, 'burst'], anchorer: ['sea', { slow: 3.5 }, 'column'], gearduchess: ['iron', {}, 'echo'], midwife: ['gaze', { mark: 6 }, 'burst'], dancer: ['lilac', {}, 'echo'],
  },
  of(id) { return this.OF[id] || ['iron', {}, 'burst']; },
};
{
  const { base, wound, kick, thud, lum, mid, seg01, foes } = PowerFX.kit, X = GLFX, H = Hero.prototype;
  const TINT = {}; for (const m of Object.values(Fusion.kit.MATTER)) TINT[m[0]] = m[1];
  const nameOf = id => (BOSS_INFO[id] || { name: 'A great one' }).name, tell = s => { Memory.say = { t: 0, s }; };

  // ---- the shadow of the great one: its own drawing, played again and turned to dark with a burning edge
  const W = 460, UP = 470, DOWN = 130, Z = 1.25; let A = null, B = null;
  const shade = (c, f, x, y, dir, m, q, col, al, k = 1, rot = 0) => {
    if (al <= .01 || window.NO_PAINT) return; if (!A) { A = mkCanvas(W * 2 * Z | 0, (UP + DOWN) * Z | 0); B = mkCanvas(A.width, A.height); }
    const a = A.getContext('2d'), b = B.getContext('2d'), g = Object.create(f), put = o => { for (const n in o) Object.defineProperty(g, n, { value: o[n], writable: true, configurable: true }); };
    put({ x: 0, y: 0, dir, m, q, pm: m, vx: 0, vy: 0, kick: 0, alpha: 1, flash: 0, swB: null, glintAt: null, beam: null, beams: null, down: false, dead: false });
    for (const t of [a, b]) { t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1; t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, A.width, A.height); }
    a.setTransform(Z, 0, 0, Z, W * Z, UP * Z); a.save(); NOGLOW++; try { f.s.draw ? g.draw(a) : 0; } finally { NOGLOW--; } a.restore();
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = rgb(col, 1); b.fillRect(0, 0, B.width, B.height); // the edge
    a.globalCompositeOperation = 'source-atop'; const l = a.createLinearGradient(0, UP * Z * .5, 0, UP * Z); l.addColorStop(0, rgb([col[0] * .2, col[1] * .07, col[2] * .13], .84)); l.addColorStop(1, 'rgba(6,1,5,.93)'); a.fillStyle = l; a.fillRect(0, 0, A.width, A.height);
    const w = W * 2 * k, hh = (UP + DOWN) * k, X0 = -W * k, Y0 = -UP * k; c.save(); c.translate(x, y); c.rotate(rot * dir); c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * .45; for (const [i, j] of [[3, 0], [-3, 0], [0, -3], [0, 3], [7, -4], [-7, -4]]) c.drawImage(B, X0 + i, Y0 + j, w, hh); c.globalCompositeOperation = 'source-over'; c.globalAlpha = al; c.drawImage(A, X0, Y0, w, hh); c.restore();
  };
  const tip = h => { const R = h.rig(); return h.W(heldPoint(R.grip[0], R.grip[1], h.P.sa, h.P.sf, [52, 62])); };

  // ---- held: it stands behind her, and burns along the blade
  const hold = (h, M) => {
    const [mat] = Memory.of(M.id), col = TINT[mat], sd = rnd(90) | 0, s = base(h, 'memory', 99, { col, M }); let off = 0;
    const al = () => easeOut(seg01(s.t, 0, .35)) * (off ? 1 - seg01(s.t, off, off + .18) : M.left < 1.6 ? .55 + .45 * Math.sin(M.left * 16) : 1);
    s.up = (_, dt) => { s.x = h.x; s.y = h.y - 60; if (Memory.on !== M && !off) off = s.t; if (off && s.t > off + .18) s.gone = true; }; s.dim = () => .22 * al(); s.hasUnder = () => true;
    s.under = c => { const a = al(), t = s.t, x = h.x - h.dir * 46; lum(c, x, h.y - 100, 260, col, .3 * a); X.add('smoke', x, h.y - 90, 190, 170, 0, .3 + .05 * Math.sin(t * 2), t, sd, mat, .9 * a, .7 * a); X.flush(c); shade(c, M.foe, x, h.y, h.dir, 'idle', 0, col, .82 * a, 1.12); };
    s.draw = c => { const a = al(), [x, y] = tip(h), t = s.t, n = Math.floor(t / .14); X.add('flare', x, y, 130 + 20 * Math.sin(t * 21), 40, h.P.sa, .14, t, sd, mat, 1.1 * a); X.add('flare', x, y, 74, 30, h.P.sa + 1.4, .12, t, sd + 5, mat, .8 * a); for (const i of [n, n - 1, n - 2, n - 3]) if (i >= 0) X.sparks({ x, y, t: t - i * .14, n: 7, v: 150, g: -240, size: 3.6, life: .56, mat, type: 4, seed: sd + i * 3.1, drag: 2, spread: 14 }); X.flush(c); };
    return s;
  };

  // ---- given back: the shadow makes its own gesture, and the blow is as wide as the great one was
  const T1 = .13;
  const blow = (h, M) => {
    const [mat, o, end] = Memory.of(M.id), col = TINT[mat], sd = rnd(90) | 0, d = h.dir, x0 = h.x, y0 = h.y, dmg = Memory.BASE + Memory.SHARP * M.sharp, s = base(h, 'memory', 99, { col }); let hit = 0, fx = x0 + d * 190, fy = y0 - 80, far = 0; const last = end === 'echo' ? 1.5 : 1.25, ends = end === 'echo' ? T1 + .34 : T1 + .2;
    const cut = (dm, key) => { const pr = new Map(foes().map(f => [f, f.hp])), B = { x0: Math.min(x0 - d * 40, x0 + d * Memory.REACH), x1: Math.max(x0 - d * 40, x0 + d * Memory.REACH), y0: y0 - 230, y1: y0 + 14 }; const n = wound(s, B, dm, { push: 260, heavy: true, dir: d, ...o }, key); for (const [f, v] of pr) if (f.hp < v || f.dead) { if (!hit) { fx = f.x; fy = mid(f); far = f; } hit++; } return n; };
    Snd.s('charge', .8); Snd.s('roar', .5);
    s.dim = t => .6 * seg01(t, 0, .07) * (1 - seg01(t, T1 + .2, T1 + .55)); s.hasUnder = () => true;
    s.up = (_, dt) => { const once = k => PowerFX.kit.at(s, k);
      if (once(T1)) { cut(dmg, 'main'); kick(x0 + d * 170, y0 - 80, .11, rgb(col, 1), 1); thud(hit ? .13 : .04, hit ? 20 : 10); Snd.s('slam'); Snd.s('heavy'); Snd.s(Object.values(Fusion.kit.MATTER).find(m => m[0] === mat)[2]);
        const won = [...foes(), far].some(f => f && f.isBoss && s.sets.main.has(f)); if (won && far && window.dfStrain && far.id === 'devil') dfStrain(far, .2);
        if (M.learn) { if (won) { G.flags.memory = G.flags.memory_new = 1; tell('The blade remembers'); } else tell('It struck nothing, and was gone'); } for (const q of Memory.heard) q({ id: M.id, dmg, hit }, h); if (end === 'feed' && hit) h.blood = Math.min(h.maxblood, h.blood + 30); }
      if (once(ends) && (hit || end === 'echo')) { if (far && !far.dead) { fx = far.x; fy = mid(far); } if (end === 'echo') { cut(dmg * .4, 'echo'); shake(12); Snd.s('slash2'); } else if (end !== 'feed') { wound(s, { x0: fx - 120, x1: fx + 120, y0: y0 - 260, y1: y0 + 14 }, 8, o, 'end'); Snd.s('slam', .7); shake(11); } }
      if (s.t > last) s.gone = true; };
    const arc = (t, k, m) => { if (t < 0 || t > .6) return; const u = easeOut(seg01(t, 0, .22)); for (const [f, q, p] of [[0, 1, 2.2], [46, .84, 1.5], [-54, .7, 1.1]]) X.add('slash', x0 + d * (190 + f + 120 * u), y0 - 118, 330 * k * q, 250 * k * q, d > 0 ? -.12 : PI + .12, t / .6, t, sd + f, m, p); X.add('smoke', x0 + d * (200 + 90 * u), y0 - 40, 300 * k, 120, 0, t / 1.1, t, sd + 4, m, 1, .65); };
    s.under = c => { const t = s.t, a = 1 - seg01(t, T1 + .16, T1 + .5), q = seg01(t, T1 - .02, T1 + .13), g = easeOut(seg01(t, T1 - .04, T1 + .1)), x = x0 - d * (60 - 140 * g); lum(c, x, y0 - 110, 380, col, .42 * a); X.add('rays', x, y0 - 120, 460, 400, sd, .2 + t * .5, t, sd, mat, .55 * a); X.flush(c); shade(c, M.foe, x, y0, d, M.m, q, col, .95 * a, 1.12 + .22 * easeOut(seg01(t, 0, T1)) + .1 * seg01(t, T1, T1 + .4), lerp(-.3 * seg01(t, 0, T1 - .03), .2, g));
      const e = t - T1; if (e > 0) { X.add('smoke', x0 + d * 90, y0 - 60, 260, 130, 0, e / 1.1, e, sd, mat, .8, .5); if (hit) X.add('flare', fx, fy, 620, 120, 0, e / .32, e, sd, mat, 1.2); X.flush(c); } }; // long lights stay behind her: nothing pointed crosses Auren
    s.draw = c => { const t = s.t, e = t - T1, z = t - ends; if (e < 0) { const [x, y] = tip(h); X.add('flare', x, y, 240, 60, 0, .1, t, sd, mat, 1.3); X.flush(c); return; }
      arc(e, 1, mat); if (end === 'echo') arc(z, .85, mat); const X1 = hit ? fx : x0 + d * 250, Y1 = hit ? fy : y0 - 80; X.add('cut', x0 + d * 400, y0 - 86, 330 * easeOut(seg01(e, 0, .07)), 40, d * -.16, .15 + e * 1.5, e, sd, mat, 1.5 * (1 - seg01(e, .2, .55)));
      X.sparks({ x: X1, y: Y1, t: e, n: hit ? 80 : 34, v: 1250, g: 700, size: 4.6, life: .9, mat, type: 0, seed: sd, a0: d > 0 ? -.95 : PI - .95, a1: d > 0 ? .95 : PI + .95, drag: 3, spread: 18 });
      if (hit) { X.add('burst', X1, Y1, 230, 210, sd, e / .75, e, sd, mat, 1.05);
        if (z > 0) { if (end === 'ring' || end === 'feed') for (const i of [0, 1]) X.add(i ? 'ring' : 'rays', X1, Y1, 420, 420, i, z / .6, z, sd + i, mat, .9); if (end === 'column') for (const i of [-1, 0, 1]) X.add('pillar', X1 + i * 78, y0 - 120, 58, 170 - Math.abs(i) * 40, 0, (z - Math.abs(i) * .06) / .7, z, sd + i, mat, 1.1); if (end === 'burst') X.add('burst', X1, Y1, 300, 270, sd + 2, z / .8, z, sd + 5, mat, 1); } }
      if (e < .3) X.ripple(c, X1, Y1, 40 + 850 * e, 70, .07 * (1 - e / .3)); X.flush(c); };
    return s;
  };

  // ---- when it comes, when it is spent, when it goes
  Duel.heard.push((e, h) => {
    if (!e.won || !e.foe.isBoss || e.foe.dead || e.foe.down) return; const learn = !Memory.known; if (learn && (G.ord || !e.marks.every(m => m > 0))) { if (!G.ord) tell('The blade almost kept it'); return; }
    const M = Memory.on = { foe: e.foe, id: e.foe.id, m: e.m || 'atk', sharp: e.marks.filter(m => m > 1).length, left: Memory.HOLD, learn }; G.shots.push(hold(h, M)); Snd.s('ready'); Snd.heart(); tell(nameOf(M.id) + ' is in the blade');
  });
  Memory.lose = why => { if (!Memory.on) return; Memory.on = null; if (why) { tell(why); Snd.s('gazeoff'); } };
  const at = H.attack; H.attack = function (id) { const r = at.apply(this, arguments), M = Memory.on; if (M && this === G.hero && this.mv && this.mv.dmg) { Memory.on = null; G.shots.push(blow(this, M)); } return r; };
  const hu = H.hurt; H.hurt = function () { const r = hu.apply(this, arguments); if (r && this === G.hero) Memory.lose('The wound let it out'); return r; };
  const lr = loadRoom; loadRoom = function () { Memory.on = Memory.say = null; return lr.apply(this, arguments); };
  const u0 = update; update = function (dt) { if (G.state === 'play' && Memory.say && (Memory.say.t += dt) > 1.9) Memory.say = null; u0(dt); };
  let w = 0; const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); const M = Memory.on, f = G.flags, h = G.hero; if (M && G.state === 'play' && !Duel.open && (M.left -= dt) <= 0) Memory.lose('It went back to its owner'); if (h.state === 'dead') Memory.on = null; if (G.ord || G.state !== 'play') return;
    if (Duel.known && !Memory.known && !f.toldMemory && !G.boss && !G.scene && !G.dlg && !G.trans && h.state === 'move' && ROOMS[G.room.id].b === 'keep' && (Memory.told = (Memory.told || 0) + dt) > 3) { f.toldMemory = 1; toast('One of the two swords on the Warden\'s Walk is still warm'); }
    if (!f.memory_new || G.boss && !G.boss.dead || G.scene || G.dlg || G.later || G.trans || Powers.due() || !h.ground || h.state === 'dead') { w = 0; return; }
    if ((w += dt) < 1.2) return; w = 0; delete f.memory_new; G.award = { t: 0, id: 'memory' }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write();
  };

  // ---- on the screen: whose strength it is, and how long it stays
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); const S = Memory.say, M = Memory.on; if (!G.hero || !S && !M) return; const y = G.boss ? 150 : VH - 58;
    if (S) { c.save(); c.globalAlpha = ease(clamp(S.t * 6, 0, 1)) * (1 - ease(clamp((S.t - 1.5) / .4, 0, 1))); Dk.caps(c, S.s, VW / 2, y, 17, '#f3e6df', 'center', 5); c.restore(); }
    if (M) { const k = M.left / Memory.HOLD, col = rgb(TINT[Memory.of(M.id)[0]], 1), L = 130 * k; c.save(); c.lineCap = 'round'; for (const [w, s] of [[7, 'rgba(8,1,5,.75)'], [3, col]]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.moveTo(VW / 2 - L, y + 20); c.lineTo(VW / 2 + L, y + 20); c.stroke(); } c.restore(); }
  };

  // ---- where it is told: the same two swords, once they have been parted
  Object.defineProperty(ABILITIES, 'memory', { enumerable: false, value: ['The Blade Remembers', 'Win the locked blades against a great one, and your next blow is struck with its strength.', () => `Win the duel, then ${keyName('light')} or ${keyName('heavy')} within six seconds. A miss spends it, a wound lets it out`] });
  const mt = makeThing; makeThing = function (t) {
    const o = mt.apply(this, arguments); if (t !== 'lockedswords' || !o) return o; const can = o.can, use = o.use, p = o.prompt; o.can = () => can() || Duel.known && !Duel.drill && !Duel.want; Object.defineProperty(o, 'prompt', { get: () => Duel.known ? 'listen to the swords' : p });
    o.use = function () { if (!Duel.known) return use.apply(this, arguments); Snd.s('uiok'); openDialog({ name: 'The Parted Swords', tablet: true, lines: Memory.known ? ['The steel hums when your scythe comes near. It knows another blade that remembers.', 'Win the locked blades against a great one. For six seconds its strength is yours, and your next blow spends it. Do not miss. Do not bleed.'] : ['They stand apart now. But one is still warm, and pulls toward the other man\'s hand.', 'A blade that wins remembers whom it beat. Not these poor guards. It has to be someone great.', 'Lock blades with a great one and catch all four beats, not one missed. Then strike it, before six seconds are gone and before it wounds you.'] }); }; return o;
  };
  const pb = Plus.begin; Plus.begin = function (slot, d) { const r = pb.apply(this, arguments); for (const k of ['memory', 'toldMemory']) if (d.flags[k]) G.flags[k] = d.flags[k]; Save.write(); return r; };
}
