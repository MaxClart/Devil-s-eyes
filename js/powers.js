'use strict';
// ---------- the powers of the great ones: one for each one beaten, two carried, changed only at an Eye ----------
// Everything is a flag in the save: pw_<boss> = taken, pw1 and pw2 = the two carried, in order. The order matters later (fusions).
// form, move, elem and trait describe a power for the fusions: the first power of a pair will give its form and movement, the second its element and trait.
const POWERS = {
  osmund: { name: 'Curfew Bell', flag: 'boss_osmund', from: 'Osmund', cost: 40, form: 'fall', move: 'drop', elem: 'iron', trait: 'slow', text: 'A bell falls on the nearest foe ahead. Its toll runs along the ground, and those it reaches grow slow.' },
  maelis: { name: 'Bridal Thorns', flag: 'boss_maelis', from: 'Maelis', cost: 35, form: 'wave', move: 'ground', elem: 'thorn', trait: 'root', text: 'Briars tear up through the floor, one after the other, and hold what they catch.' },
  thalassa: { name: 'Held Note', flag: 'boss_thalassa', from: 'Thalassa', cost: 35, form: 'ring', move: 'spread', elem: 'tide', trait: 'push', text: 'One drowned note, in every direction. It throws foes back and puts out what they have thrown.' },
  vulcar: { name: 'Forge Heart', flag: 'boss_vulcar', from: 'Vulcar', cost: 40, form: 'blade', move: 'cross', elem: 'fire', trait: 'burn', text: 'Her scythe goes white in the heat of his forge and throws a blade of fire taller than any knight. The floor burns where it has passed.' },
  unborn: { name: 'The Open Lid', flag: 'boss_unborn', from: 'The Unborn', cost: 45, form: 'eye', move: 'hover', elem: 'gaze', trait: 'mark', text: 'An eye opens above her and stares one foe to death. What it looks at is easier to wound.' },
  ysolde: { name: 'Twelfth Stroke', flag: 'boss_ysolde', from: 'Ysolde', cost: 40, form: 'dash', move: 'through', elem: 'time', trait: 'echo', text: 'She is already on the other side. The wounds arrive when the hour does.' },
  angel: { name: 'Farewell Lilies', flag: 'boss_angel', from: 'The Angel of Lycoris', cost: 35, form: 'swarm', move: 'seek', elem: 'lily', trait: 'seek', text: 'A flower opens behind her. Its petals find whoever is near.' },
  lantern: { name: 'Borrowed Lantern', flag: 'boss_lantern', from: 'The Lantern Monk', cost: 40, form: 'orbit', move: 'circle', elem: 'light', trait: 'guard', text: 'For fifteen seconds his lantern walks around her. In its light she runs faster, strikes a quarter harder and her blood comes back. Now and then it stops a thing thrown at her.' },
  devil: { name: 'The Watchman\'s Hand', flag: 'devil_slain', from: 'Vael', cost: 50, form: 'grasp', move: 'rise', elem: 'bone', trait: 'hold', text: 'A hand as large as a house closes on the nearest foe ahead, and closes again.' },
};
const Powers = {
  ids: Object.keys(POWERS), has: id => !!G.flags['pw_' + id], get own() { return this.ids.filter(this.has); }, slot: n => { const id = G.flags['pw' + n]; return id && POWERS[id] && Powers.has(id) ? id : null; }, last: null, heard: [],
  // put a power in a slot. The same power is never carried twice: it changes places instead
  carry(id, n) { const f = G.flags, o = n === 1 ? 2 : 1; if (f['pw' + n] === id) { f['pw' + n] = ''; return 0; } if (f['pw' + o] === id) f['pw' + o] = f['pw' + n] || ''; f['pw' + n] = id; return 1; },
  take(id) { const f = G.flags; if (f['pw_' + id]) return false; f['pw_' + id] = 1; if (!this.slot(1)) f.pw1 = id; else if (!this.slot(2)) f.pw2 = id; return true; },
  due: () => Powers.ids.find(id => G.flags[POWERS[id].flag] && !Powers.has(id)),
};
{
  const H = Hero.prototype;
  // the award screen reads ABILITIES by name. These stay hidden from every loop over the gifts, because they are not gifts of hers
  for (const id of Powers.ids) Object.defineProperty(ABILITIES, 'pw_' + id, { enumerable: false, value: [POWERS[id].name, POWERS[id].text, () => Powers.slot(1) === id ? `${keyName('power')}  use it, for blood` : Powers.slot(2) === id ? `${keyName('up')} + ${keyName('power')}  use it, for blood` : `Rest at an Eye and press ${keyName('power')} to carry it`] });

  // ---- casting: the gesture is hers, what leaves the scythe is theirs
  const ts = H.trySpecial; H.trySpecial = function () { return this.tryPower() || ts.call(this); };
  H.tryPower = function () {
    if (In.buf.power === undefined) return false; const id = In.down.up && Powers.slot(2) || Powers.slot(1) || Powers.slot(2); if (!In.take('power') || !id) return false; const P = POWERS[id];
    if (this.blood < P.cost) { Snd.s('gazeoff'); FX.text(this.x, this.y - 120, 'not enough blood', '#d88', 16); return false; }
    this.attack('cast'); this.thrown = false; this.pwq = id; this.pwlag = Fusion.ready() ? .27 : 0; return true; // the blood is paid when it leaves her hand
  };
  const at = H.attack; H.attack = function (id) { this.pwq = this.pwz = null; this.pwlag = 0; return at.apply(this, arguments); };
  const mc = makeCrescent; makeCrescent = function (h) {
    const id = h.pwq, two = h.pwz; if (!id) return mc(h); h.pwq = h.pwz = null; const after = Parry.last && G.time - Parry.last.t < 1.6 ? Parry.last : null, s = two ? Fusion.fire(h, id, two, after) : PowerFX.fire[id](h); if (!s) { Snd.s('gazeoff'); FX.text(h.x, h.y - 120, 'no ground for it here', '#d88', 16); return { t: 0, life: 0, x: h.x, y: h.y, up() { }, draw() { } }; }
    h.blood -= two ? Fusion.cost(id, two) : POWERS[id].cost; const e = Powers.last = { id, t: G.play, air: !h.ground, with: two || null, slot: Powers.slot(1) === id ? 1 : 2, order: [Powers.slot(1), Powers.slot(2)], after }; for (const fn of Powers.heard) fn(e); return s;
  };

  // ---- what they leave on a foe: held in place, slowed, or seen
  const FP = Foe.prototype, up = FP.update, hu = FP.hurt;
  FP.update = function (dt) { if (!(this.pw_root > 0 || this.pw_slow > 0 || this.pw_mark > 0)) return up.call(this, dt); const x = this.x, held = this.pw_root > 0 && !this.isBoss, slow = this.pw_slow > 0; for (const k of ['pw_root', 'pw_slow', 'pw_mark']) this[k] = Math.max(0, (this[k] || 0) - dt); up.call(this, slow ? dt * (this.isBoss ? .85 : .5) : dt); if (held && !this.dead) { this.x = x; this.vx = 0; } if (slow && Math.random() < dt * 7) FX.add({ k: 'dust', x: this.x + rnd(-this.w / 2, this.w / 2), y: this.y - 4, vx: 0, vy: -20, life: .6, s: 4, col: [96, 84, 88] }); };
  FP.hurt = function (d, dir, o) { if (G.hero && G.hero.pw_light > 0) FX.burst(this.x, this.y - (this.h || 80) * .55, 9, [200, 234, 240], 300); return hu.call(this, d * (this.pw_mark > 0 ? 1.15 : 1) * (G.hero && G.hero.pw_light > 0 ? 1.25 : 1), dir, o); };
  // in the lantern's light: quicker feet and blood that returns
  const hup = H.update; H.update = function (dt) { if (!(this.pw_light > 0)) return hup.call(this, dt); this.pw_light -= dt; if (this.state !== 'dead') this.blood = Math.min(this.maxblood, this.blood + 1.6 * dt); const x = this.x, st = this.state; const r = hup.call(this, dt), dx = this.x - x; if (st === 'move' && this.state === 'move' && Math.abs(dx) > .01 && Math.abs(dx) < 14) moveBody(this, dx * .15, 0); return r; };

  // ---- taking them. The great one falls, its own gift comes first, then this
  let wait = 0; const uw = updateWorld; updateWorld = function (dt) {
    const h = G.hero; if (h.state === 'sit' && h.t > .5 && In.hit.power && !G.ord && Powers.own.length && G.things.some(o => o.t === 'shrine' && Math.abs(o.x - h.x) < 90)) { Screen.open(); return; } uw(dt);
    if (G.ord || G.state !== 'play') return; const id = Powers.due(); if (!id || G.boss && !G.boss.dead || G.scene || G.dlg || G.later || Parry.drill || !h.ground || h.state === 'dead') { wait = 0; return; }
    wait += dt; if (wait < 1.6) { if (wait > .3 && Math.random() < dt * 60) { const a = rnd(TAU), r = 230; FX.add({ k: 'mote', x: h.x + Math.cos(a) * r, y: h.y - 60 + Math.sin(a) * r, vx: -Math.cos(a) * r * 1.7, vy: -Math.sin(a) * r * 1.7, life: .55, s: rnd(2, 4), col: RED }); } return; }
    wait = 0; Powers.take(id); G.award = { t: 0, id: 'pw_' + id }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write();
  };
  // journeys that beat them before the powers existed
  const cg = continueGame; continueGame = function () { cg.apply(this, arguments); if (!G.hero || !G.flags || G.ord) return; let n = 0, id; while ((id = Powers.due()) && n < 20) { Powers.take(id); n++; } if (n) { toast(`${n === 1 ? 'One power' : n + ' powers'} of the great ones you beat ${n === 1 ? 'is' : 'are'} yours. Rest at an Eye and press ${keyName('power')}`); Save.write(); } };
  const pb = Plus.begin; Plus.begin = function (slot, d) { const r = pb.apply(this, arguments); for (const k in d.flags) if (/^pw(_|\d)/.test(k)) G.flags[k] = d.flags[k]; Save.write(); return r; };
  const da = drawAward; drawAward = function (c) { da(c); const a = G.award; if (!a || !/^pw_/.test(a.id)) return; const q = ease(clamp(a.t * 1.6, 0, 1)); PowerFX.icon(c, a.id.slice(3), VW / 2, 226, 118 * (.8 + .2 * q), q); Dk.caps(c, 'Taken from ' + POWERS[a.id.slice(3)].from, VW / 2, 390, 15, `rgba(224,96,106,${q})`, 'center', 5); };

  // ---- the screen at the Eye: nine around one
  const Screen = Powers.screen = {
    i: 0, t: 0, look: [0, 0], fl: [0, 0],
    open() { G.state = 'powers'; this.t = 0; this.i = Math.max(0, Powers.ids.indexOf(Powers.slot(1) || Powers.own[0])); this.msg = 0; In.clear(); Snd.s('gaze'); },
    close() { G.state = 'play'; G.hero.to('sit'); In.clear(); Snd.s('gazeoff'); Save.write(); },
    update(dt) {
      this.t += dt; this.fl = this.fl.map(v => Math.max(0, v - dt)); const a = this.i / 9 * TAU - PI / 2; this.look = [damp(this.look[0], Math.cos(a), 8, dt), damp(this.look[1], Math.sin(a), 8, dt)]; if (this.t < .2) return; if (In.hit.pause || In.hit.back) return this.close();
      const s = (In.hit.right || In.hit.down ? 1 : 0) - (In.hit.left || In.hit.up ? 1 : 0); if (s) { this.i = (this.i + s + 9) % 9; Snd.s('ui'); return; }
      const n = In.hit.heavy ? 2 : In.hit.light || In.hit.ok ? 1 : 0; if (n) { const id = Powers.ids[this.i]; if (!Powers.has(id)) { Snd.s('warn'); return; } Powers.carry(id, n); this.fl[n - 1] = .5; Snd.s('uiok'); } else if (In.hit.power && this.t > .3) this.close();
    },
    draw(c) {
      const q = ease(clamp(this.t * 3.2, 0, 1)), id = Powers.ids[this.i], P = POWERS[id], own = Powers.has(id), cx = 402, cy = 366, R = 232; c.fillStyle = `rgba(3,0,4,${.9 * q})`; c.fillRect(0, 0, VW, VH); c.globalAlpha = q;
      c.save(); c.translate(cx, cy); ParryFX.brush(c, (u, v) => { const a = u * 3 - PI / 2, r = R + v * 11; return [Math.cos(a) * r, Math.sin(a) * r]; }, 18, 12, 3, .28, ['#1c0a10', '#5e0f1e', '#2a0c14', '#7d1626', '#8a7472'], 1); c.restore();
      const beat = Math.pow(Math.max(0, Math.sin(G.time * 2.1)), 8); glow(c, cx, cy, 210, RED, .16 + beat * .1); drawEye(c, cx, cy, 92 + beat * 2, { frame: false, lx: this.look[0], ly: this.look[1], a: .3, dil: own ? .75 : 1.15, lid: .1 + .9 * (1 - q) });
      Powers.ids.forEach((k, i) => { const a = i / 9 * TAU - PI / 2, on = i === this.i, x = cx + Math.cos(a) * R * (.9 + .1 * q), y = cy + Math.sin(a) * R * (.9 + .1 * q), r = on ? 53 : 41, h = Powers.has(k), s = Powers.slot(1) === k ? 1 : Powers.slot(2) === k ? 2 : 0; if (on) glow(c, x, y, 100, RED, .5 + beat * .2); c.fillStyle = '#060204'; c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.fill(); if (h) PowerFX.icon(c, k, x, y, r, on || s ? 1 : .66); else { Dk.dia(c, x, y, 7, 'rgba(150,132,132,.3)'); } c.strokeStyle = on ? '#e0303c' : s ? 'rgba(224,60,70,.7)' : 'rgba(150,132,132,.32)'; c.lineWidth = on ? 2.6 : 1.4; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.stroke(); if (s) { const bx = x + Math.cos(a) * (r + 22), by = y + Math.sin(a) * (r + 22); Dk.dia(c, bx, by, 14, '#120307'); Dk.dia(c, bx, by, 12, '#b0182c'); text(c, String(s), bx, by + 5, 15, '#fff0ea', 'center', { b: 1 }); } });
      const x = 744; Dk.caps(c, 'Powers', x, 118, 17, '#c4424a', 'left', 7); rule(c, x + 210, 134, 420);
      Dk.caps(c, own ? P.name : 'Not yet taken', x, 190, 31, own ? '#efe2dd' : '#8a7c80', 'left', 4); text(c, own ? `Taken from ${P.from}` : G.flags['met_' + id] || G.flags.boss_angel ? `${P.from} still holds it` : 'One you have not met still holds it', x, 222, 18, '#e0606a', 'left', { it: 1 });
      if (own) { const y = lines(c, P.text, x, 266, 440, 20, 29); poly(c, [[x + 7, y + 14], [x + 14, y + 26], [x + 7, y + 36], [x, y + 26]], '#c4162c', '#050105', 1); text(c, `${P.cost} blood`, x + 26, y + 32, 18, '#e8c8c0'); }
      [1, 2].forEach(n => { const s = Powers.slot(n), X = x + 52 + (n - 1) * 232, Y = 498, f = this.fl[n - 1]; if (f > 0) glow(c, X, Y, 130, RED, f * 1.6); c.fillStyle = '#060204'; c.beginPath(); c.arc(X, Y, 50, 0, TAU); c.fill(); if (s) PowerFX.icon(c, s, X, Y, 45); c.strokeStyle = s ? 'rgba(224,60,70,.75)' : 'rgba(150,132,132,.35)'; c.lineWidth = 1.8; c.beginPath(); c.arc(X, Y, 49, 0, TAU); c.stroke(); Dk.caps(c, n === 1 ? 'First' : 'Second', X + 64, Y - 12, 15, '#a89a9c', 'left', 3); text(c, n === 1 ? keyName('power') : `${keyName('up')} + ${keyName('power')}`, X + 64, Y + 16, 18, '#e0606a', 'left', { b: 1 }); });
      const cap = `${keyName('light')}  carry first      ${keyName('heavy')}  carry second      ${keyName('pause')}  rise`; Dk.caps(c, cap, VW / 2, VH - 46, 13, '#8a7c80', 'center', 3); c.globalAlpha = 1;
    },
  };
  const lines = (c, s, x, y, w, size, lh) => { c.font = `${size}px ${FONT}`; let l = ''; for (const k of s.split(' ')) { if (c.measureText(l + k).width > w) { text(c, l.trim(), x, y, size, '#c8bab6'); y += lh; c.font = `${size}px ${FONT}`; l = ''; } l += k + ' '; } text(c, l.trim(), x, y, size, '#c8bab6'); return y; };
  const u0 = update; update = function (dt) { if (G.state === 'powers') { In.poll(); G.time += dt; Screen.update(dt); return; } u0(dt); };
  const d0 = draw; draw = function (dt) { d0(dt); if (G.state === 'powers') { const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; Screen.draw(c); } };
  Run.STATES.powers = 1;

  // ---- the two she carries, under her blood
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); const h = G.hero, own = Powers.own.length; if (!own) return;
    [1, 2].forEach(n => { const id = Powers.slot(n); if (!id) return; const x = n === 1 ? 60 : 112, y = n === 1 ? 182 : 178, r = n === 1 ? 23 : 18, ok = h.blood >= POWERS[id].cost; c.fillStyle = 'rgba(5,1,4,.92)'; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.fill(); if (ok && n === 1) glow(c, x, y, r * 2, RED, .22); PowerFX.icon(c, id, x, y, r, ok ? 1 : .34); c.strokeStyle = ok ? 'rgba(214,40,56,.75)' : 'rgba(150,132,132,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.stroke(); if (id === 'lantern' && h.pw_light > 0) { glow(c, x, y, r * 2, [150, 205, 220], .2); c.strokeStyle = '#e6f3f1'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 5, -PI / 2, -PI / 2 + TAU * clamp(h.pw_left || 0, 0, 1)); c.stroke(); } });
    if (h.state === 'sit' && h.t > .5 && !G.ord && G.state === 'play' && G.things.some(o => o.t === 'shrine' && Math.abs(o.x - h.x) < 90)) { Dk.hex(c, VW / 2, VH - 106, 330, 38, 0, 14); c.fillStyle = 'rgba(8,2,6,.88)'; c.fill(); text(c, keyName('power'), VW / 2 - 118, VH - 100, 18, '#ff9a92', 'center', { b: 1 }); text(c, 'choose two powers', VW / 2 + 14, VH - 100, 18, '#f0e4e0', 'center'); }
  };
}
