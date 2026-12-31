'use strict';
// ---------- THE BLADE REMEMBERS (idea 10): a duel won against a great one leaves its strength in the scythe, for one blow ----------
// Loaded last, after duel.js. Learned in a fight: a duel against a great one with all four beats caught, and the blow that follows must wound. Saved in G.flags.memory.
// Held for HOLD seconds, lost at the first wound. The next swing spends it, whether it meets something or not: the shadow of the great one strikes with her.
const Memory = {
  HOLD: 6, BASE: 22, SHARP: 6, REACH: 370, // damage of the shadow: BASE + SHARP for each beat caught sharp (times the scythe's own level)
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
  const W = 460, UP = 470, DOWN = 130, Z = 1.25; let A = null, B = null, E = null;
  // `g` is a copy of the foe made by twin(): it must own what the painted figure keeps on its owner (_pup, _act, _cloth, _gv), or it is drawn from the foe's last picture, turned the foe's way
  const twin = f => { const g = Object.create(f); g.put = o => { for (const n in o) Object.defineProperty(g, n, { value: o[n], writable: true, configurable: true }); }; g.put({ x: 0, y: 0, vx: 0, vy: 0, kick: 0, alpha: 1, flash: 0, swB: null, glintAt: null, beam: null, beams: null, down: false, dead: false, floor: 0, _pup: null, _act: null, _cloth: null, _gv: null }); return g; };
  const shade = (c, g, x, y, dir, m, q, col, al, k = 1, rot = 0) => {
    if (al <= .01 || window.NO_PAINT) return; if (!A) { A = mkCanvas(W * 2 * Z | 0, (UP + DOWN) * Z | 0); B = mkCanvas(A.width, A.height); E = mkCanvas(A.width, A.height); }
    const a = A.getContext('2d'), b = B.getContext('2d'); g.put({ dir, m, q, pm: m }); if (g._pup) g._pup.key = '';
    for (const t of [a, b]) { t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1; t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, A.width, A.height); }
    a.setTransform(Z, 0, 0, Z, W * Z, UP * Z); a.save(); NOGLOW++; try { g.draw(a); } finally { NOGLOW--; } a.restore();
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = rgb(col, 1); b.fillRect(0, 0, B.width, B.height); // the edge
    a.globalCompositeOperation = 'source-atop'; const l = a.createLinearGradient(0, UP * Z * .5, 0, UP * Z); l.addColorStop(0, rgb([col[0] * .2, col[1] * .07, col[2] * .13], .84)); l.addColorStop(1, 'rgba(6,1,5,.93)'); a.fillStyle = l; a.fillRect(0, 0, A.width, A.height);
    const w = W * 2 * k, hh = (UP + DOWN) * k, X0 = -W * k, Y0 = -UP * k; const e = E.getContext('2d'); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, E.width, E.height);
    for (const [r, v] of [[9, .16], [6, .3], [3.4, .95]]) { e.globalAlpha = v; for (let i = 0; i < 8; i++) e.drawImage(B, Math.cos(i * PI / 4) * r, Math.sin(i * PI / 4) * r); } e.globalAlpha = 1; e.drawImage(A, 0, 0); // put together first, so it fades as one thing and keeps its colour
    c.save(); c.translate(x, y); c.rotate(rot * dir); c.globalAlpha = al; c.drawImage(E, X0, Y0, w, hh); c.restore();
  };
  const tip = h => { const R = h.rig(); return h.W(heldPoint(R.grip[0], R.grip[1], h.P.sa, h.P.sf, [52, 62])); };

  // ---- held: it stands behind her, and burns along the blade
  const hold = (h, M) => {
    const [mat] = Memory.of(M.id), col = TINT[mat], sd = rnd(90) | 0, g = twin(M.foe), s = base(h, 'memory', 99, { col, M }); let off = 0;
    const al = () => easeOut(seg01(s.t, 0, .35)) * (off ? 1 - seg01(s.t, off, off + .18) : M.left < 1.6 ? .55 + .45 * Math.sin(M.left * 16) : 1);
    s.up = (_, dt) => { s.x = h.x; s.y = h.y - 60; if (Memory.on !== M && !off) off = s.t; if (off && s.t > off + .18) s.gone = true; }; s.dim = () => .22 * al(); s.hasUnder = () => true;
    s.under = c => { const a = al(), t = s.t, x = h.x - h.dir * 46; lum(c, x, h.y - 100, 260, col, .3 * a); X.add('smoke', x, h.y - 90, 190, 170, 0, .3 + .05 * Math.sin(t * 2), t, sd, mat, .9 * a, .7 * a); X.flush(c); shade(c, g, x, h.y, h.dir, 'idle', 0, col, .82 * a, 1.12); };
    s.draw = c => { const a = al(), [x, y] = tip(h), t = s.t, n = Math.floor(t / .14); X.add('flare', x, y, 130 + 20 * Math.sin(t * 21), 40, h.P.sa, .14, t, sd, mat, 1.1 * a); X.add('flare', x, y, 74, 30, h.P.sa + 1.4, .12, t, sd + 5, mat, .8 * a); for (const i of [n, n - 1, n - 2, n - 3]) if (i >= 0) X.sparks({ x, y, t: t - i * .14, n: 7, v: 150, g: -240, size: 3.6, life: .56, mat, type: 4, seed: sd + i * 3.1, drag: 2, spread: 14 }); X.flush(c); };
    return s;
  };

  // ---- given back. It rears up behind her, twice her great one's size, then goes through her blow and falls on the foe. All of it runs on a real clock (s.c), so it lives through the freeze
  const T1 = .24, T2 = T1 + .34;
  const blow = (h, M) => {
    const [mat, o, end] = Memory.of(M.id), col = TINT[mat], sd = rnd(90) | 0, d = h.dir, x0 = h.x, y0 = h.y, dmg = Memory.BASE + Memory.SHARP * M.sharp, g = twin(M.foe), s = base(h, 'memory', 99, { col, c: 0 }), hex = rgb(col, 1), snd = Object.values(Fusion.kit.MATTER).find(m => m[0] === mat)[2]; let hit = 0, fx = x0 + d * 230, fy = y0 - 90, far = 0; { const f = M.foe, D = (f.x - x0) * d; if (!f.dead && !f.down && D > -40 && D < Memory.REACH && Math.abs(f.y - y0) < 220) { fx = f.x; fy = mid(f); s.sure = 1; } }
    const cut = (dm, key) => { const pr = new Map(foes().map(f => [f, f.hp])), B = { x0: Math.min(x0 - d * 40, x0 + d * Memory.REACH), x1: Math.max(x0 - d * 40, x0 + d * Memory.REACH), y0: y0 - 250, y1: y0 + 14 }; wound(s, B, dm, { push: 260, heavy: true, dir: d, ...o }, key); for (const [f, v] of pr) if (f.hp < v || f.dead) { if (!hit) { fx = f.x; fy = mid(f); far = f; } hit++; } };
    Snd.s('charge'); Snd.s('roar', .7); shake(6);
    s.dim = () => .82 * seg01(s.c, 0, .12) * (1 - seg01(s.c, T2 - .04, T2 + .3)); s.hasUnder = () => true;
    s.up = () => { const once = k => s.c >= k && PowerFX.kit.at(Object.assign(s, { t: Math.max(s.t, k) }), k);
      if (once(T1)) { cut(dmg, 'main'); kick(x0 + d * 200, y0 - 90, .17, hex, 1); thud(hit ? .17 : .05, hit ? 26 : 12); Snd.s('slam'); Snd.s('parryperfect'); Snd.s('hitbig'); Snd.s(snd);
        const won = [...foes(), far].some(f => f && f.isBoss && s.sets.main.has(f)); if (won && far && window.dfStrain && far.id === 'devil') dfStrain(far, .2);
        if (M.learn) { if (won) { G.flags.memory = G.flags.memory_new = 1; tell('The blade remembers'); } else tell('It struck nothing, and was gone'); } for (const q of Memory.heard) q({ id: M.id, dmg, hit }, h); if (end === 'feed' && hit) h.blood = Math.min(h.maxblood, h.blood + 30); }
      if (once(T2) && (hit || end === 'echo')) { if (far && !far.dead) { fx = far.x; fy = mid(far); } kick(fx, fy, .12, hex, 1); shake(20); Snd.s('slam', .8); Snd.s(snd, .8); if (end === 'echo') { cut(dmg * .4, 'echo'); Snd.s('slash2'); } else if (end !== 'feed') wound(s, { x0: fx - 120, x1: fx + 120, y0: y0 - 260, y1: y0 + 14 }, 8, o, 'end'); }
      if (s.c > T2 + 1) s.gone = true; };
    // three crescents, one inside the other, as high as the room
    const arc = (e, k, tilt) => { if (e < 0 || e > .62) return; const u = easeOut(seg01(e, 0, .2)); for (const [f, q, p] of [[0, 1, 2.4], [70, .82, 1.7], [-90, .66, 1.3]]) X.add('slash', x0 + d * (170 + f + 210 * u), y0 - 130, 440 * k * q, 330 * k * q, (d > 0 ? 0 : PI) + tilt * d, .04 + e / .66, e, sd + f, mat, p); };
    const at = c => c < T1 - .05 ? [-78 - 26 * easeOut(seg01(c, 0, T1 - .05)), 1.1 + .75 * easeOut(seg01(c, 0, .17)), -.24 * easeOut(seg01(c, 0, .17)), 0] : (u => [lerp(-104, 190, u), 1.85 + .1 * u, lerp(-.24, .3, u), u])(easeOut(seg01(c, T1 - .05, T1 + .06)));
    s.under = c => { const t = s.c, e = t - T1, z = t - T2, [px, k, rot] = at(t), a = 1 - seg01(e, .2, .44), x = x0 + d * px;
      lum(c, x0, y0 - 130, 620, col, .5 * a * seg01(t, 0, .12)); X.add('rays', x, y0 - 170, 760, 620, sd, .15 + t * .5, t, sd, mat, .8 * a); X.add('smoke', x0 - d * 60, y0 - 60, 420, 190, 0, .1 + t * .55, t, sd + 2, mat, 1.1, .8 * a);
      if (e > 0) { X.add('smoke', x0 + d * 210, y0 - 40, 470, 150, 0, e / 1.1, e, sd, mat, 1.1, .7); if (hit || s.sure) X.add('flare', fx, fy, 1250, 210, 0, e / .4, e, sd, mat, 1.7); } X.flush(c);
      if (e > -.05 && a > .3) for (const i of [2, 1]) { const [qx, qk, qr] = at(t - i * .03); shade(c, g, x0 + d * qx, y0, d, M.m, .3, col, .28 * a, qk, qr); } // what it leaves behind as it goes
      shade(c, g, x, y0, d, e < -.05 ? 'raise' : M.m, e < -.05 ? seg01(t, 0, .17) : .25 + .75 * seg01(e, .12, .5), col, a, k, rot);
      if (z > 0 && (hit || s.sure) && end !== 'feed') { X.add('rays', fx, fy, 720, 600, sd, z / .7, z, sd + 8, mat, 1.1); X.flush(c); } };
    s.draw = c => { const t = s.c, e = t - T1, z = t - T2; if (e < 0) { const [x, y] = tip(h), n = Math.floor(t / .05); X.add('flare', x, y, 200 + 900 * t, 50 + 160 * t, 0, .1, t, sd, mat, 1.5); for (const i of [n, n - 1]) if (i >= 0) X.sparks({ x, y, t: t - i * .05, n: 14, v: 420, g: -200, size: 4, life: .3, mat, type: 0, seed: sd + i, drag: 3, spread: 30 }); X.flush(c); return; }
      const X1 = hit || s.sure ? fx : x0 + d * 300, Y1 = hit || s.sure ? fy : y0 - 90; arc(e, 1, -.14); if (end === 'echo') arc(z, 1.05, .5);
      X.add('cut', x0 + d * 560, y0 - 100, 490 * easeOut(seg01(e, 0, .05)), 60, d * -.12, .08 + e * 1.3, e, sd, mat, 2 * (1 - seg01(e, .24, .6))); X.add('cut', X1 + d * 20, Y1 - 60, 330 * easeOut(seg01(e, .02, .08)), 38, PI / 2 + d * .5, .1 + e * 1.4, e, sd + 3, mat, 1.5 * (1 - seg01(e, .2, .5)));
      X.sparks({ x: X1, y: Y1, t: e, n: hit || s.sure ? 130 : 50, v: 1700, g: 800, size: 5.4, life: 1, mat, type: 0, seed: sd, a0: d > 0 ? -1.05 : PI - 1.05, a1: d > 0 ? 1.05 : PI + 1.05, drag: 2.6, spread: 22 }); X.sparks({ x: X1, y: y0 - 10, t: e, n: 34, v: 900, g: 1300, size: 7, life: 1.1, mat, type: 3, seed: sd + 5, a0: -2.5, a1: -.6, drag: 1, spread: 90 });
      if (hit || s.sure) X.add('burst', X1, Y1, 330, 300, sd, e / .8, e, sd, mat, 1.2);
      if (z > 0 && (hit || s.sure)) { if (end === 'column' || end === 'ring') for (let i = 0; i < 5; i++) { const q = z - i * .055, x = fx + d * (i * 118 - 90); if (q > 0) X.add('pillar', x, y0 - 170 + i * 12, 78, 250 - i * 22, 0, q / .72, q, sd + i, mat, 1.35); } // it runs along the ground
        if (end === 'ring' || end === 'feed') X.add('ring', fx, fy, 560, 560, 1, z / .6, z, sd + 1, mat, .9); if (end !== 'column') { X.add('burst', fx, fy, 440, 400, sd + 2, z / .85, z, sd + 5, mat, 1.3); X.sparks({ x: fx, y: fy, t: z, n: 90, v: 1300, g: 500, size: 5, life: .95, mat, type: 4, seed: sd + 9, drag: 2.4, spread: 40 }); } }
      if (e < .3) X.ripple(c, X1, Y1, 40 + 1300 * e, 110, .1 * (1 - e / .3)); else if ((hit || s.sure) && z > 0 && z < .3) X.ripple(c, fx, fy, 40 + 1100 * z, 90, .08 * (1 - z / .3)); X.flush(c); };
    return s;
  };

  // ---- when it comes, when it is spent, when it goes
  Duel.heard.push((e, h) => {
    if (!e.won || !e.foe.isBoss || e.foe.dead || e.foe.down) return; const learn = !Memory.known; if (learn && (G.ord || !e.marks.every(m => m > 0))) { if (!G.ord) tell('The blade almost kept it'); return; }
    const M = Memory.on = { foe: e.foe, id: e.foe.id, m: e.m || 'atk', sharp: e.marks.filter(m => m > 1).length, left: Memory.HOLD, learn }; G.shots.push(hold(h, M)); Snd.s('ready'); Snd.heart(); tell(nameOf(M.id) + ' is in the blade');
  });
  Memory.lose = why => { if (!Memory.on) return; Memory.on = null; if (why) { tell(why); Snd.s('gazeoff'); } };
  const at = H.attack; H.attack = function (id) { const M0 = Memory.on; if (M0 && this === G.hero && /^l[123]$/.test(id)) id = 'l4'; const r = at.call(this, id), M = Memory.on; /* she puts her whole weight in it */ if (M && this === G.hero && this.mv && this.mv.dmg) { Memory.on = null; this.great = this.hitSet; G.shots.push(blow(this, M)); } return r; };
  // her own scythe lands inside the great blow: no small marks and no freeze of its own
  const sw = H.sweep; H.sweep = function () { if (!this.great || this.great !== this.hitSet) return sw.apply(this, arguments); const a = FX.slash, b = FX.ring, z = G.hitstop; FX.slash = FX.ring = () => { }; try { return sw.apply(this, arguments); } finally { FX.slash = a; FX.ring = b; G.hitstop = z; } };
  const rising = () => G.shots.some(s => s.pw === 'memory' && s.c !== undefined && s.c < T1); // while it rises over her nothing reaches her
  const hu = H.hurt; H.hurt = function () { if (this === G.hero && rising()) return false; const r = hu.apply(this, arguments); if (r && this === G.hero) Memory.lose('The wound let it out'); return r; };
  const lr = loadRoom; loadRoom = function () { Memory.on = Memory.say = null; return lr.apply(this, arguments); };
  const u0 = update; update = function (dt) { if (G.state === 'play') for (const s of G.shots) if (s.pw === 'memory' && s.c !== undefined) s.c += dt; if (G.state === 'play' && Memory.say && (Memory.say.t += dt) > 1.9) Memory.say = null; u0(dt); };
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
