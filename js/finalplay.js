'use strict';
// ---------- AFTER THE ENDING: the journey goes on in the same world, and Auren keeps her final form ----------
// On whenever flags.devil_slain is set (a journey that has beaten the Devil). Nothing here runs before that; New Game Plus begins with fresh flags, so she is the girl again there.
// Two halves that do not know each other:  MOVES (FMOVES, wings, arts: timing, reach, damage)  and  LOOK (FinalPlay.look: turns what she does into options for AurenFinal.draw).
// A new painting of her only has to keep AurenFinal.draw(c, t, o) and AurenFinal.blade. The Lycoris Angel form stays on the switch key.
// Katana: light x4, up, down, dash cut | heavy held = the Drawn Cut, one line through everything | special = Black Moon | up+special = Four Wings | down+special = the Still Sword (air: the Fall)
// Wings: two more flaps in the air, hold jump to glide.
const FMOVES = (() => {
  // the key poses of the old moves, told faster: a katana weighs less than the scythe
  const quick = (id, f, o = {}) => { const m = MOVES[id]; return { ...m, dur: m.dur * f, on: m.on.map(v => v * f), sweet: m.sweet * f, k: m.k.map(q => ({ ...q, t: q.t * f })), ...o }; };
  const still = [K(0, { lean: .1, hy: 6, sx: 4, sy: 22, sa: 2.4, sf: 1, two: 1, fx: 20, bx: -20 }), K(.16, { lean: .3, hy: 12, sx: -8, sy: 24, sa: 2.75, sf: 1, two: 1, fx: 24, bx: -24 }), K(.62, { lean: .3, hy: 12, sx: -8, sy: 24, sa: 2.75, sf: 1, two: 1, fx: 24, bx: -24 }), K(.74, { lean: .05, hy: 2, sx: 18, sy: 10, sa: .3, sf: 1, two: 1, fx: 26, bx: -22 }, 1), K(.95, { sx: 14, sy: 18, sa: .7, sf: 1, two: 1 })];
  return {
    l1: quick('l1', .8, { dmg: 11, step: 240 }), l2: quick('l2', .8, { dmg: 11, step: 220 }), l3: quick('l3', .84, { dmg: 15, step: 260 }), l4: quick('l4', .9, { dmg: 25, step: 400 }),
    air: quick('air', .85), air2: quick('air2', .85), up: quick('up', .85, { dmg: 12 }), down: quick('down', .9), dash: quick('dash', .9, { dmg: 17, step: 800 }),
    heavy: quick('heavy', .9, { dmg: 32, step: 1150 }), cast: quick('cast', .9), storm: quick('storm', 1, { dmg: 9 }), fall: { ...MOVES.fall, dmg: 28 },
    fstill: { dur: .95, on: [9, 9], sweet: .82, dmg: 0, next: 'l1', snd: 'heavy', box: [0, 0, 0, 0], k: still },
  };
})();
const FinalPlay = {
  FLAPS: 2, GLIDE: 2.2,
  unlocked: () => !!(G.flags && G.flags.devil_slain),
  // the first fight with the Devil keeps its own dress and rules (js/aurenfinal.js)
  on(h) { return !!h && h === G.hero && h.form !== 'angel' && this.unlocked() && G.state !== 'cine' && !(G.devilFight && !G.ord); },
  S: { t: 0, sw: 0, v: 0, air: 0, cr: 0, off: 0, turn: 1, ang: 2.9, land: 0, w: .6, dash: 0, eye: 1, sit: 0 },
};

// ================= moves =================
{
  const H = Hero.prototype, KEYS = Object.keys(FMOVES), on = h => FinalPlay.on(h), A = window.LycArts, VIO = A.vio;
  const reach0 = AurenFinal.on; AurenFinal.on = h => reach0(h) || on(h); // her long blade and its violet stroke (Hero.sweep, Hero.trail)
  const upd = H.update; H.update = function (dt) {
    if (!on(this)) { if (this._fin) { this._fin = 0; delete this.noLife; } return upd.call(this, dt); }
    if (!this._fin) { this._fin = 1; this.noLife = true; this.snapCloth(); } // the girl's idle games and her dragging scythe are not hers any more
    if (this.ground || this.state === 'wall') { this.fflap = FinalPlay.FLAPS; this.fglide = 0; }
    const st0 = this.state, g0 = this.ground, vy0 = this.vy, old = {}; for (const k of KEYS) { old[k] = MOVES[k]; MOVES[k] = FMOVES[k]; } try { upd.call(this, dt); } finally { for (const k of KEYS) if (old[k]) MOVES[k] = old[k]; else delete MOVES[k]; }
    if (!on(this)) return; if (!g0 && this.ground && vy0 > 240) FinalPlay.S.land = clamp(vy0 / 900, .3, 1);
    if (this.state === 'dodge' && st0 !== 'dodge') { this.fpic = null; try { this.fpic = A.snap(this, VIO, 230, 240, 60); this.fpic.hx = this.x; this.fpic.hy = this.y; this.fpic.d = this.dir; } catch { } A.spray(this.x, this.y - 70, { n: 6, dir: this.dir > 0 ? PI : 0, spread: .5, sp: 300, L: 26, feather: 1 }); }
    if (this.state === 'atk') this.fart();
  };
  const at0 = H.attack; H.attack = function (id) { if (on(this) && id === 'cast' && In.down.down && this.ground) id = 'fstill'; at0.call(this, id); this.fdone = 0; };
  // what each blow leaves in the air, once, at the moment it lands
  H.fart = function () {
    const m = this.mv, t = this.t, id = this.mid, d = this.dir, x = this.x, y = this.y; if (this.fdone) return;
    if (id === 'heavy' && t > m.on[0]) { this.fdone = 1; if (this.power > 1.5) { A.ghosts(this, 4, .035); A.dusk(.5, .4); A.cutline({ side: 'ally', x0: x - d * 60, y0: y - 66, x1: x + d * 520, y1: y - 78, w: 26, dmg: 16, delay: .2, push: 60, ox: x }); this.inv = Math.max(this.inv, .22); } }
    else if (id === 'l4' && t > m.on[1] - .03) { this.fdone = 1; A.arc({ side: 'ally', x: x + d * 80, y: y - 66, dir: d, sp: 820, r: 88, a0: -1.3, a1: 1.3, w: 46, life: .42, dmg: 9 }); if (this.ground) A.quake(x + d * 100, y, 170); }
    else if (id === 'dash' && t > m.on[0]) { this.fdone = 1; A.ghosts(this, 3, .04); }
    else if (id === 'storm') { this.fdone = 1; A.dusk(.8, .4); const Y = y - 90; A.ringOut(x, Y, 260, VIO); A.spray(x, Y, { n: 20, sp: 620, L: 40, feather: 1, life: 1.2 }); for (let i = 0; i < 4; i++) { const a = [-2.5, -2.05, -1.09, -.64][i]; A.cutline({ side: 'ally', x0: x, y0: Y, x1: x + Math.cos(a) * 340, y1: Y + Math.sin(a) * 340, w: 22, hw: 46, dmg: 12, delay: .16 + i * .07, push: 80, ox: x }); } Snd.s('wing', 1.2); }
    else if (id === 'fall' && t > .1) { this.fdone = 1; A.dive(this); }
    else if (id === 'fstill' && t > .1) { this.fdone = 1; // she does not move; everything near her is cut, and only then does the sound arrive
      A.dusk(1, .55); const L = G.foes.filter(f => !f.dead && !f.ghost && Math.abs(f.x - x) < 460 && Math.abs(f.y - y) < 320), cx = L.length ? L.reduce((s, f) => s + f.x, 0) / L.length : x + d * 170, cy = L.length ? L.reduce((s, f) => s + f.y - Math.min(f.h * .5, 120), 0) / L.length : y - 80; for (let i = 0; i < 7; i++) { const a = -1.35 + i * .43 + rnd(-.1, .1), r = 230; A.cutline({ side: 'ally', x0: cx - Math.cos(a) * r, y0: cy - Math.sin(a) * r * .8, x1: cx + Math.cos(a) * r, y1: cy + Math.sin(a) * r * .8, w: 16, dmg: 7, delay: .42 + i * .045, push: 0, ox: x }); } }
  };
  // her special flies as a black and violet moon in place of the blood crescent
  const mc0 = makeCrescent; makeCrescent = function (h) { if (!on(h)) return mc0(h); const d = h.dir, o = { side: 'ally', dir: d, sp: 900, a0: -1.45, a1: 1.45, life: .72, push: 200 }; if (h.mid === 'cast') { A.arc({ ...o, x: h.x + d * 70, y: h.y - 70, r: 116, w: 62, dmg: 19 }); A.arc({ ...o, sp: 700, x: h.x + d * 30, y: h.y - 70, r: 80, w: 40, dmg: 8 }); } else A.arc({ ...o, x: h.x + d * 60, y: h.y - 60, r: 70, w: 36, life: .4, dmg: 14 }); return { x: h.x, y: h.y, r: 1, t: 0, life: .01, col: VIO.g, up() { }, draw() { } }; };
  const flap = h => { h.vy = -JUMP * .9; h.sq = -.5; h.wingT = .5; h.spring = false; Snd.s('wing', 1.1); A.spray(h.x, h.y - 60, { n: 9, dir: PI / 2, spread: .9, sp: 420, L: 28, feather: 1 }); A.ringOut(h.x, h.y - 6, 120, VIO, .3, .4); };
  const tj = H.tryJump; H.tryJump = function () { const r = tj.call(this); if (r || !on(this)) return r; if (!this.ground && this.coyote <= 0 && this.fflap > 0 && In.take('jump')) { this.fflap--; flap(this); return true; } return false; };
  const sm = H.sMove; H.sMove = function (dt, mx, locked) { sm.call(this, dt, mx, locked); this.fgl = false; if (on(this) && !locked && !this.ground && this.state === 'move' && In.down.jump && this.vy > 60 && this.fglide < FinalPlay.GLIDE) { this.vy = Math.min(this.vy, 105); this.fglide += dt; this.fgl = true; } };
  // the shadows of a dodge are pictures of her, not of the girl
  const si = H.silhouette; H.silhouette = function (c, g) { if (!on(this)) return si.call(this, c, g); const p = this.fpic; if (!p) return; c.globalAlpha *= .55; c.translate(g.x, g.y); c.scale(g.dir * p.d, 1); c.drawImage(p.s, p.x - p.hx, p.y - p.hy, p.w, p.h); };
  // on the floor her long stroke is cut off where the floor begins
  const tr = H.trail; H.trail = function (c) { if (!on(this) || !this.ground) return tr.call(this, c); c.save(); c.beginPath(); c.rect(this.x - 500, this.y - 600, 1000, 606); c.clip(); try { tr.call(this, c); } finally { c.restore(); } };
  // the girl's halo, pendant and wing lights belong to the girl
  const dr = H.draw; H.draw = function (c) { if (!on(this)) return dr.call(this, c); const own = ['haloForm', 'wingForm', 'noEye'].map(k => [k, Object.prototype.hasOwnProperty.call(this, k), this[k]]); this.haloForm = this.wingForm = 0; this.noEye = true; try { dr.call(this, c); } finally { for (const [k, had, v] of own) if (had) this[k] = v; else delete this[k]; } };
}

// ================= look =================
// what she is doing -> options for AurenFinal.draw. Units are those of the figure (1 = AurenFinal.scale pixels), origin between her feet, facing right
FinalPlay.look = function (c, h, P, R) {
  const S = this.S, t = G.time, dt = clamp(t - S.t, 0, .05), SC = AurenFinal.scale || .87, st = h.state, sp = Math.abs(h.vx) / RUN, air = !h.ground; S.t = t;
  const go = (k, to, r) => S[k] = damp(S[k], to, r, dt), k = GK / SC, q = p => [p[0] * k, p[1] * k], swing = (st === 'atk' && h.mid !== 'fall') || st === 'charge' || st === 'parry', rest = st === 'sit', down = st === 'dead', kneel = rest || down || st === 'wake';
  const to = clamp(h.vx * h.dir * .06, -22, 24); for (let i = 0; i < 4; i++) { S.v += ((to - S.sw) * 90 - S.v * 9) * dt / 4; S.sw += S.v * dt / 4; } S.land = Math.max(0, S.land - dt * 4.2);
  go('air', air ? clamp(h.vy / 700, -1, 1) : 0, 9); go('turn', h.dir, 24); const run = !air && st === 'move' ? clamp(sp, 0, 1) : 0, beat = Math.sin(h.run * TAU * 2);
  let lean = P.lean * .75, head = P.head * .7, crouch = clamp(P.hy / 30, 0, .4) + S.land * .45, wings = .6 + Math.sin(t * 1.1) * .03, wb = Math.sin(t * 1.1) * .12, eyes = 1, y = 0, hand = null, hand2 = null;
  if (st === 'move' && !air) { lean = .17 * run; head = -.08 * run + Math.sin(t * .8) * .025 * (1 - run); crouch = S.land * .5; y = -Math.abs(beat) * 3.4 * run; wings += .12 * run; wb += beat * .2 * run; }
  if (air && st === 'move') { lean = h.vy < 0 ? .12 : -.02; wings = h.fgl ? 1.12 : h.vy < 0 ? .95 : 1.02; wb = h.wingT > 0 ? Math.cos((.5 - h.wingT) * 13) : h.fgl ? Math.sin(t * 5) * .25 : clamp(-h.vy / 900, -.6, .5) + Math.sin(t * 11) * .12; }
  if (st === 'dodge') { lean = .5; head = -.2; wings = .3; wb = -.6; crouch = .22; } if (st === 'wall') { lean = -.05; wings = .75; wb = .3; }
  if (st === 'hurt') { lean = -.34; head = -.26; wings = .95; wb = .7; eyes = 0; } if (st === 'heal') { crouch = .55; head = .22; lean = .08; wings = .34; eyes = 0; }
  if (st === 'broken') { const q = clamp((h.t - .14) / .2, 0, 1) * (1 - clamp((h.t - .8) / .2, 0, 1)); crouch = .55 * q; wings = lerp(.95, .2, q); wb = lerp(.6, -.1, q); eyes = h.t < .5 ? 0 : 1; }
  if (kneel) { const up = st === 'wake' ? 1 - ease(clamp((h.t - .5) / 1.2, 0, 1)) : 1; crouch = (down ? 1 : .92) * up; head = (down ? .38 : .2 + Math.sin(t * 1.3) * .03) * up; lean = (down ? .2 : .05) * up; wings = down ? .06 : lerp(.6, .24, up); wb = Math.sin(t * 1.3) * .06; eyes = down || rest && t % 9 > 4 || st === 'wake' && h.t < 1 ? 0 : 1; }
  if (swing || st === 'atk') { wings = lerp(.74, 1.05, clamp(h.wo, 0, 1)); wb = clamp(h.wb * 1.6, -1, 1); }
  go('cr', crouch, st === 'atk' ? 30 : 13); go('w', wings, 11); go('eye', eyes, 30);
  // the blade. In a blow its tip runs where the scythe's tip ran, so reach and hits are those of the moves; at rest it hangs behind her and its point brushes the floor
  const lift = (h.lift || 0) * .7 / SC, f2 = Math.abs(P.sf) < .15 ? .15 * sgn(P.sf) : P.sf; S.off = st === 'atk' ? 1.169 : damp(S.off, 0, 10, dt); let blade, back = false;
  if (st === 'atk' || st === 'charge' || st === 'parry' || st === 'duel' || st === 'rend' || st === 'broken') {
    const a = P.sa + Math.atan2(f2 * Math.sin(S.off), Math.cos(S.off)), g = q(R.grip); hand = q(R.hF); hand[1] += lift; if (P.two) hand2 = [g[0] - Math.cos(a) * 24, g[1] + lift - Math.sin(a) * 24]; else { hand2 = q(R.hB); hand2[1] += lift; }
    back = P.sx < 3 && !P.two; S.ang = Math.atan2(Math.sin(a), Math.cos(a)); if (S.ang < 0) S.ang += TAU; blade = c2 => { c2.save(); c2.translate(0, lift); c2.scale(1 / SC, 1 / SC); AurenFinal.blade(c2, R.grip[0] * GK, R.grip[1] * GK, a, f2); c2.restore(); };
  } else {
    hand = air ? [-16, -78] : st === 'wall' ? [22, -122] : [lerp(-20, -26, run), -56 + S.cr * 24]; const floor = Math.asin(clamp((-hand[1] - 3) / 212, 0, .9)), want = st === 'wall' ? 1.75 : air ? PI + .12 - S.air * .3 : st === 'dodge' ? PI + .08 : PI - floor + (run > .3 ? .1 + Math.abs(beat) * .02 : 0);
    go('ang', want, st === 'dodge' ? 30 : 12); back = true; if (st === 'heal') hand2 = [16, -84]; else if (st === 'hurt') hand2 = [34, -92]; blade = c2 => { c2.save(); c2.translate(hand[0], hand[1]); c2.scale(1.15, 1.15); AurenFinal.blade(c2, 0, 0, S.ang, -1); c2.restore(); };
  }
  if (h.noScythe) blade = null;
  c.save(); c.translate(0, -(h.lift || 0) * .7 + y); const tw = S.turn * h.dir; c.scale(SC * (Math.abs(tw) < .16 ? .16 * (tw < 0 ? -1 : 1) : tw), SC);
  AurenFinal.draw(c, t, { lean, head, sway: S.sw, air: S.air, crouch: clamp(S.cr, 0, 1), fly: air, wings: S.w, beat: clamp(wb, -1, 1), hand, hand2, eyes: S.eye > .5 ? 1 : 0, glow: 1 + h.pulse * .6, behind: back ? blade : null, held: back ? null : blade }); c.restore();
};
{ const d0 = drawAuren; drawAuren = function (c, h, P, R) { if (!FinalPlay.on(h)) return d0.apply(this, arguments); FinalPlay.look(c, h, P, R); }; }

// told once, when the journey goes on
{ const up0 = updateWorld; updateWorld = function (dt) {
  up0(dt); const h = G.hero; if (G.flags.told_after || !FinalPlay.on(h) || G.ord || G.scene || G.trans || G.later || G.devilFight || G.state !== 'play' || h.state !== 'move' || !h.ground) return; G.flags.told_after = 1;
  G.banner = { t: 0, title: 'Auren', sub: 'the road goes on, and she keeps her wings' }; toast(`Hold ${keyName('jump')} in the air to glide. Two more flaps wait in her wings`); toast(`${keyName('down')} + ${keyName('special')}: the Still Sword.  ${keyName('up')} + ${keyName('special')}: Four Wings`); toast(`On the map, ${keyName('heavy')} calls back any great one she has beaten`);
}; }
