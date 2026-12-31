'use strict';
// ---------- the sleepless: common enemies and projectiles ----------
// Behaviour is written as generator functions: each `yield` hands back the frame's dt.
class Foe {
  constructor(type, x, y) {
    const s = SPEC[type]; Object.assign(this, { type, x, y, vx: 0, vy: 0, w: s.w, h: s.h, hp: s.hp, max: s.hp, poiseMax: s.poise || 30, poise: s.poise || 30, fly: !!s.fly, solid: !s.fly, foe: true, dir: rnd() < .5 ? -1 : 1, t: rnd(9), flash: 0, m: 'idle', q: 0, tears: s.tears, contact: s.contact === undefined ? 1 : s.contact, kx: 0, home: [x, y], col: s.col || RED, grav: s.fly ? 0 : 1, burn: 0, seen: false });
    if (s.fly) this.y = y - (s.lift || 0); this.s = s; this.ai = this.brain();
  }
  *brain() { while (true) { this.m = 'idle'; yield* this.s.ai(this); yield 0; } }
  boxes() { return [{ x0: this.x - this.w / 2, x1: this.x + this.w / 2, y0: this.y - this.h, y1: this.y }]; }
  get hd() { return G.hero.x - this.x; }
  face() { this.dir = sgn(this.hd); }
  sees(r = 520, ry = 170) { const h = G.hero; if (h.state === 'dead') return false; const ok = Math.abs(this.hd) < r && Math.abs(h.y - this.y) < ry && lineClear(this.x, this.y - this.h * .6, h.x, h.y - 50); if (ok) this.seen = true; return ok; }
  *wait(t, fn) { let e = 0; while (e < t) { const dt = yield; e += dt; this.q = Math.min(1, e / t); if (fn) fn(dt, this.q); } }
  *mode(m, t, fn) { this.m = m; this.q = 0; yield* this.wait(t, fn); }
  // a damaging box in front (local units, mirrored by facing)
  strike(b, d = 1) { if (b[2] > 60 && b[0] >= -30) { if (!this.swB || G.time - this.swE > .12) this.swT = G.time; this.swB = b; this.swE = G.time; } const f = this.dir, B = { x0: this.x + (f > 0 ? b[0] : -b[2]), x1: this.x + (f > 0 ? b[2] : -b[0]), y0: this.y + b[1], y1: this.y + b[3] }; this.dbg = B; if (overlap(B, heroBox())) return G.hero.hurt(d, sgn(G.hero.x - this.x), { blade: this }); return false; }
  edge(d = this.dir) { const px = this.x + d * (this.w / 2 + 10); return !blockedAt(px, this.y + 8, this) && !ledgeAt(Math.floor(px / T), Math.floor((this.y + 8) / T)) || [3, 4].includes(G.room.at(Math.floor(px / T), Math.floor((this.y - 6) / T))); }
  tell(x = 30, y = -60) { Snd.s('warn'); this.glintAt = { x, y, t: G.time }; }
  hurt(d, dir, o = {}) {
    if (this.dead || this.ghost) return false;
    if (this.s.guard && this.m !== 'stun' && this.m !== 'atk' && !o.heavy && dir === -this.dir && !o.through) { Snd.s('clang'); FX.sparks(o.x || this.x, o.y || this.y - 40, -dir, 10); this.kx = dir * 120; this.blocked = G.time; return false; }
    if (this.m === 'stun') d *= 1.6; this.hp -= d; this.flash = .11; this.kick = 1; this.seen = true; this.kx = dir * (o.push || 120) * (this.s.mass ? .25 : 1); this.poise -= d * (o.heavy ? 1.8 : 1); Snd.s(o.heavy ? 'hitbig' : 'hit'); const bx = o.x || this.x, by = o.y || this.y - this.h / 2;
    if (this.s.noblood) FX.sparks(bx, by, dir, 14, this.col); FX.blood(bx, by, dir, o.heavy ? 22 : 11, o.heavy ? 1.15 : .8); if (o.rip) { FX.ring(bx, by, 130, RED, .35, 6); }
    if (this.hp <= 0) { this.die(dir); return true; }
    if (this.poise <= 0 && !this.isBoss) { this.poise = this.poiseMax; this.ai = this.stunned(this.s.stun || .9); }
    return true;
  }
  *stunned(t) { yield* this.mode('stun', t); this.ai = this.brain(); yield 0; }
  die(dir = 1) { this.dead = true; Snd.s('foedie'); G.hitstop = Math.max(G.hitstop, .09); FX.blood(this.x, this.y - this.h / 2, dir, 34, 1.1); FX.burst(this.x, this.y - this.h / 2, 22, this.col); FX.ring(this.x, this.y - this.h / 2, 90, this.col, .4); FX.add({ k: 'rest', x: this.x, y: this.y - this.h * .6, vx: 0, vy: 0, life: 1.25, s: clamp(this.w * .34, 12, 34), col: this.col }); let n = this.tears; if (G.hero.has('lens')) n = Math.round(n * 1.4); if (n) FX.tears(this.x, this.y - this.h / 2, n); if (this.key) G.dead[this.key] = 1; }
  update(dt) {
    this.t += dt; this.flash -= dt; if (this.m !== this.pm) { this.kick = this.m === 'wind' ? .55 : this.m === 'atk' ? -.7 : this.kick || 0; this.pm = this.m; } if (this.ground && !this.pg && this.vy > 200) this.kick = 1; this.pg = this.ground; this.kick = damp(this.kick || 0, 0, 11, dt); if (this.burn > 0) { this.burn -= dt; this.hp -= 7 * dt; if (Math.random() < .4) FX.add({ k: 'mote', x: this.x + rnd(-this.w / 2, this.w / 2), y: this.y - rnd(this.h), vx: 0, vy: -60, life: .5, s: 2.4, col: [255, 130, 50] }); if (this.hp <= 0 && !this.dead) return this.die(); }
    if (this.poise < this.poiseMax) this.poise = Math.min(this.poiseMax, this.poise + this.poiseMax * .09 * dt);
    const r = this.ai.next(dt); if (r.done) this.ai = this.brain(); if (this.dead) return; if (this.m === 'stun') this.vx = damp(this.vx, 0, 8, dt);
    if (this.grav && !this.ghost && !this.noclip) this.vy = Math.min(1000, this.vy + 2300 * this.grav * dt); this.kx *= Math.exp(-9 * dt); if (!this.solid || !this.edge(sgn(this.kx || 1))) moveBodyOr(this, this.kx * dt, dt); else moveBodyOr(this, 0, dt);
    if (this.ground && this.vy > 0) this.vy = 0;
    if (this.contact && this.m !== 'stun' && !this.ghost) { const B = heroBox(), h = G.hero; if (this.boxes().some(b => overlap({ x0: b.x0 + 10, x1: b.x1 - 10, y0: b.y0 + 12, y1: b.y1 }, B))) { // the great ones only wound with a blow. Standing close to them is brave, not fatal
        if (!this.isBoss || ['roll', 'charge', 'lunge', 'dive', 'spin', 'air', 'thrust'].includes(this.m)) h.hurt(this.contact, sgn(h.x - this.x), { body: this }); else if (h.state !== 'dodge' && h.state !== 'dead') moveBody(h, sgn(h.x - this.x) * 190 * dt, 0); } }
    if (this.y > G.room.h * T + 200) this.dead = true;
  }
  draw(c) {
    const art = d => { d.save(); d.scale(this.dir, 1); this.s.draw(d, this, this.t); d.restore(); };
    c.save(); c.translate(this.x + (this.m === 'stun' ? Math.sin(G.time * 50) * 1.5 : 0), this.y); if (this.alpha !== undefined) c.globalAlpha = this.alpha; const B = BIOME[G.room.b], S2 = (this.s.big || 190), au = AURA[this.type]; if (au) glow(c, au[0] * this.dir, au[1], au[2] * (1 + (this.m === 'wind' ? this.q * .5 : 0)), this.col || RED, au[3]); if (UNDER[this.type]) UNDER[this.type](c, this);
    { c.save(); const k = this.kick || 0; if (this.grav || this.fly) c.scale(1 + k * .13, 1 - k * .12); figure(c, art, { own: this, w: S2, up: S2 * 1.2, down: S2 * .42, rim: rgb(B.rim), line: '#0b0812', shade: rgb(toned(B.ink, .06)), depth: this.s.depth ? this.s.depth : this.type === 'ysolde' ? 3 : this.isBoss ? 7 : 5, rimA: .7, lw: this.isBoss ? 2.2 : 1.8, flash: this.flash > 0 ? (this.flash > .05 ? 'rgba(255,240,234,.96)' : 'rgba(226,24,44,.62)') : null }); c.restore(); } if (this.swB && G.time - this.swT < .24) { c.save(); c.scale(this.dir, 1); swipe(c, this.swB, (G.time - this.swT) / .24, this.col === RED ? [255, 210, 200] : this.col); c.restore(); }
    if (this.glintAt && G.time - this.glintAt.t < .3) { const q = (G.time - this.glintAt.t) / .3; const gx = this.glintAt.x * this.dir; glint(c, gx, this.glintAt.y, 44 * (1 - q) + 4, '#fff', q * 1.5); glow(c, gx, this.glintAt.y, 60, [255, 90, 80], 1 - q); }
    if (this.m === 'stun') for (let i = 0; i < 3; i++) { const a = G.time * 5 + i * 2.1; glint(c, Math.cos(a) * 26, -this.h - 14 + Math.sin(a) * 6, 8, '#ffd9b0'); } if (G.gaze > .5 && this.hp < this.max && !this.isBoss) { c.fillStyle = 'rgba(10,2,6,.7)'; c.fillRect(-24, -this.h - 26, 48, 5); c.fillStyle = '#d3121f'; c.fillRect(-23, -this.h - 25, 46 * Math.max(0, this.hp / this.max), 3); } c.restore();
  }
}
function moveBodyOr(e, k, dt) { if (e.ghost || e.noclip) { e.x += e.vx * dt + k; e.y += e.vy * dt; e.hitX = 0; } else moveBody(e, e.vx * dt + k, e.vy * dt); }
const heroBox = () => { const h = G.hero, low = h.state === 'dodge' || h.state === 'sit'; return { x0: h.x - 12, x1: h.x + 12, y0: h.y - (low ? 56 : 86), y1: h.y - 4 }; };
// the pale arc a blow leaves behind
function swipe(c, b, q, col) { const w = b[2] - Math.max(0, b[0] * .5), h = b[3] - b[1], cy = (b[1] + b[3]) / 2, a = 1 - q; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; if (h < 56) { const g = lg(c, b[2] - w * 1.25, 0, b[2] + 10, 0, rgb(col, 0), rgb(col, .55), 'rgba(255,252,244,.95)'); c.fillStyle = g; c.beginPath(); c.moveTo(b[2] - w * 1.25, cy); c.quadraticCurveTo(b[2] - w * .3, cy - 9 * a, b[2] + 14, cy); c.quadraticCurveTo(b[2] - w * .3, cy + 9 * a, b[2] - w * 1.25, cy); c.fill(); } else { c.translate(b[2] - w, cy); c.scale(1, h / (2 * w) * 1.08); const e0 = -1.35, e1 = lerp(.2, 1.25, Math.min(1, q * 2.2)), N = 16; c.beginPath(); for (let i = 0; i <= N; i++) { const an = lerp(e0, e1, i / N); c.lineTo(Math.cos(an) * w, Math.sin(an) * w); } for (let i = N; i >= 0; i--) { const an = lerp(e0, e1, i / N), t = w * (1 - .34 * Math.sin(i / N * PI)); c.lineTo(Math.cos(an) * t, Math.sin(an) * t); } c.closePath(); c.fillStyle = lg(c, w * .3, -w, w * .8, w, rgb(col, 0), rgb(col, .5), 'rgba(255,252,244,.9)'); c.fill(); } c.restore(); }
const spawnFoe = (t, x, y) => { const f = new Foe(t, x, y); G.foes.push(f); return f; };

// ---- behaviours
function* patrol(f, sp, r, ry) { f.m = 'walk'; let e = rnd(1, 3); while (!f.sees(r, ry)) { const dt = yield; e -= dt; if (f.hitX === f.dir || f.ground && f.edge()) { f.dir *= -1; f.vx = 0; f.hitX = 0; } if (e <= 0) { e = rnd(2, 4); f.m = f.m === 'walk' ? 'idle' : 'walk'; } f.vx = f.m === 'walk' ? f.dir * sp : 0; } }
function* chase(f, sp, near, max = 3) { f.m = 'walk'; let e = 0; while (Math.abs(f.hd) > near && e < max) { const dt = yield; e += dt; f.face(); f.vx = f.ground && f.edge() ? 0 : f.dir * sp; } f.vx = 0; f.face(); }
function* hover(f, t, ox, oy, sp = 2.2) { let e = 0; const side = f.x < G.hero.x ? -1 : 1; while (e < t) { const dt = yield; e += dt; f.face(); const tx = G.hero.x + side * ox + Math.sin(f.t * 1.3) * 34, ty = G.hero.y - oy + Math.sin(f.t * 2.1) * 20; f.vx = damp(f.vx, clamp((tx - f.x) * sp, -230, 230), 3, dt); f.vy = damp(f.vy, clamp((ty - f.y) * sp, -230, 230), 3, dt); } }
function* drift(f, r) { f.m = 'idle'; while (!f.sees(r, 420)) { const dt = yield; f.vx = damp(f.vx, (f.home[0] + Math.sin(f.t * .5) * 90 - f.x), 2, dt); f.vy = damp(f.vy, (f.home[1] - (f.s.lift || 0) + Math.sin(f.t * 1.1) * 22 - f.y) * 2, 2, dt); if (Math.abs(f.vx) > 12) f.dir = sgn(f.vx); } }
const brake = (f, k = 7) => dt => { f.vx = damp(f.vx, 0, k, dt); if (f.fly) f.vy = damp(f.vy, 0, k, dt); };

const O1 = '#100c18';
const eyeDot = (c, x, y, r, col = '#ffd79a', p = '#1a0608') => { glow(c, x, y, r * 5, [255, 190, 120], .5); ell(c, x, y, r, r * 1.1, col); ell(c, x + r * .25, y, r * .36, r * .42, p); };
const SPEC = {
  // ---- a corpse that was never allowed to lie down
  shroud: {
    w: 40, h: 78, hp: 34, tears: 6, poise: 24, *ai(f) { yield* patrol(f, 48, 420, 90); yield* chase(f, 92, 92); if (!f.sees(460, 110)) return; f.tell(26, -52); yield* f.mode('wind', .46, brake(f)); f.vx = f.dir * 430; Snd.s('slash', .7); yield* f.mode('atk', .2, () => f.strike([6, -70, 74, -8])); yield* f.mode('rest', .75, brake(f)); }
  },
  // ---- a candle that refuses to go out
  wraith: {
    w: 38, h: 60, hp: 26, tears: 8, poise: 16, fly: 1, lift: 70, col: [255, 190, 110], *ai(f) { yield* drift(f, 560); yield* hover(f, rnd(1.1, 1.8), 270, 150); if (!f.sees(640, 420)) return; f.tell(10, -66); yield* f.mode('wind', .55, brake(f)); const a = Math.atan2(G.hero.y - 60 - f.y + 40, f.hd); shoot(f.x + f.dir * 14, f.y - 40, Math.cos(a) * 270, Math.sin(a) * 270, { r: 12, col: [255, 180, 90], home: 1.1, life: 3.2, look: 'flame' }); f.vx = -f.dir * 150; yield* f.mode('rest', .5, brake(f, 3)); }
  },
  // ---- ossuary guard: patient, shielded, must be opened with a heavy blow or from behind
  guard: {
    w: 46, h: 96, hp: 62, tears: 16, poise: 34, guard: 1, stun: 1.5, *ai(f) { yield* patrol(f, 40, 440, 90); yield* chase(f, 74, 150); if (!f.sees(500, 110)) return; yield* f.mode('guard', rnd(.25, .7), () => { f.face(); f.vx = 0; }); f.tell(50, -56); yield* f.mode('wind', .52, brake(f)); f.vx = f.dir * 330; Snd.s('heavy', 1.2); yield* f.mode('atk', .24, () => f.strike([10, -70, 138, -30])); f.vx = 0; yield* f.mode('atk', .5, brake(f)); }
  },
  // ---- a hound grown through with briars
  hound: {
    w: 66, h: 50, hp: 30, tears: 8, poise: 18, *ai(f) { yield* patrol(f, 80, 520, 130); yield* chase(f, 265, 190, 2); if (!f.sees(560, 180)) return; f.tell(34, -42); yield* f.mode('wind', .36, brake(f, 12)); f.vx = f.dir * 560; f.vy = -430; f.ground = false; Snd.s('slash2', .7); yield* f.mode('atk', .12); while (!f.ground) { f.strike([0, -48, 50, -4]); yield; } f.vx *= .4; yield* f.mode('rest', .55, brake(f)); }
  },
  // ---- a woman who stood still long enough
  rose: {
    w: 46, h: 88, hp: 38, tears: 10, poise: 30, mass: 1, *ai(f) { f.vx = 0; while (!f.sees(580, 260)) { f.m = 'idle'; yield; } f.face(); yield* f.mode('guard', rnd(.5, 1)); f.face(); f.tell(0, -84); yield* f.mode('wind', .6); const a = Math.atan2(G.hero.y - 55 - (f.y - 78), f.hd); Snd.s('shot'); for (const d of [-.26, 0, .26]) shoot(f.x + f.dir * 12, f.y - 78, Math.cos(a + d) * 380, Math.sin(a + d) * 380, { r: 8, col: [230, 60, 80], look: 'thorn', life: 2 }); FX.petals(f.x, f.y - 80, 10); yield* f.mode('atk', .35); yield* f.mode('rest', 1.1); }
  },
  moth: {
    w: 38, h: 38, hp: 18, tears: 5, poise: 10, fly: 1, lift: 60, col: [150, 230, 200], *ai(f) { yield* drift(f, 520); yield* hover(f, rnd(.8, 1.5), 170, 190, 2.8); if (!f.sees(620, 420)) return; f.tell(0, -30); yield* f.mode('wind', .4, brake(f, 9)); const h = G.hero, a = Math.atan2(h.y - 46 - (f.y - 18), h.x - f.x); f.vx = Math.cos(a) * 620; f.vy = Math.sin(a) * 620; f.dir = sgn(f.vx); Snd.s('wing', 1.4); yield* f.mode('atk', .46, () => { if (f.hitX || f.ground) { f.vx *= .5; f.vy = -120; } }); yield* f.mode('rest', .5, (dt) => { f.vx = damp(f.vx, 0, 4, dt); f.vy = damp(f.vy, -120, 4, dt); }); }
  },
  // ---- choir of the drowned
  choir: {
    w: 42, h: 78, hp: 40, tears: 12, poise: 24, fly: 1, lift: 70, col: [120, 226, 244], *ai(f) { yield* drift(f, 560); yield* hover(f, rnd(1, 1.7), 210, 120, 1.8); if (!f.sees(600, 420)) return; f.tell(4, -64); yield* f.mode('wind', .75, brake(f)); Snd.s('scream', 1.2); G.shots.push(waveShot(f.x, f.y - 44, 300, [130, 230, 250])); yield* f.mode('atk', .5); yield* f.mode('rest', .7, brake(f)); }
  },
  bell: {
    w: 74, h: 112, hp: 110, tears: 28, poise: 60, mass: 1, big: 270, stun: 1.6, *ai(f) { yield* patrol(f, 32, 480, 120); yield* chase(f, 58, 150, 4); if (!f.sees(560, 140)) return; f.tell(30, -126); yield* f.mode('wind', .78, brake(f)); Snd.s('bell', .8); Snd.s('slam'); shake(9); FX.dust(f.x + f.dir * 70, f.y, 16); for (const d of [-1, 1]) G.shots.push(floorWave(f.x + f.dir * 60, f.y, d, 360, [130, 230, 250])); yield* f.mode('atk', .16, () => f.strike([10, -130, 118, 0])); yield* f.mode('rest', 1.05); }
  },
  // ---- foundry hands
  smith: {
    w: 56, h: 100, hp: 92, tears: 22, poise: 46, mass: 1, col: [255, 150, 70], big: 250, *ai(f) { yield* patrol(f, 52, 480, 110); yield* chase(f, 120, 120, 3); if (!f.sees(540, 140)) return; f.tell(10, -124); yield* f.mode('wind', .5, brake(f)); f.vx = f.dir * 260; Snd.s('heavy'); yield* f.mode('atk', .16, () => f.strike([0, -118, 112, 0])); hitFloor(f, 78); f.vx = 0; yield* f.mode('rest', .16); if (G.hero.state !== 'dead' && Math.abs(f.hd) < 230) { f.face(); f.tell(-30, -60); yield* f.mode('wind2', .36); f.vx = f.dir * 360; Snd.s('heavy'); yield* f.mode('atk2', .2, () => f.strike([-10, -80, 124, -14])); f.vx = 0; } yield* f.mode('rest', .95, brake(f)); }
  },
  slag: {
    w: 46, h: 54, hp: 40, tears: 12, poise: 26, col: [255, 150, 70], *ai(f) { yield* patrol(f, 34, 620, 300); f.face(); if (Math.abs(f.hd) < 150) { f.vx = -f.dir * 130; yield* f.mode('walk', .5, () => { if (f.edge(sgn(f.vx))) f.vx = 0; }); f.vx = 0; } f.face(); f.tell(6, -66); yield* f.mode('wind', .55, brake(f)); Snd.s('fire'); const dx = G.hero.x - f.x, tt = .95; shoot(f.x + f.dir * 10, f.y - 52, clamp(dx / tt, -560, 560), -560 + clamp((G.hero.y - f.y) * .6, -260, 200), { r: 13, g: 1180, col: [255, 140, 50], look: 'slag', life: 4, pool: 1 }); yield* f.mode('atk', .3); yield* f.mode('rest', 1); }
  },
  // ---- of the depths
  eyeling: {
    w: 44, h: 44, hp: 34, tears: 12, poise: 20, fly: 1, lift: 60, *ai(f) { yield* drift(f, 620); yield* hover(f, rnd(1, 1.6), 250, 130, 2.4); if (!f.sees(700, 460)) return; const a = Math.atan2(G.hero.y - 52 - (f.y - 22), f.hd); f.beam = { a, k: 0 }; f.tell(0, -22); yield* f.mode('wind', .72, dt => { brake(f, 8)(dt); f.beam.k = f.q * .3; }); Snd.s('beam'); f.beam.k = 1; yield* f.mode('atk', .34, dt => { f.vx = -Math.cos(a) * 60; f.vy = -Math.sin(a) * 60; beamHit(f.x, f.y - 22, a, 900, 12); }); f.beam = null; yield* f.mode('rest', .8, brake(f)); }
  },
  crawl: { // clings above, drops, then scuttles
    w: 48, h: 36, hp: 36, tears: 10, poise: 22, *ai(f) { if (!f.started) { f.started = true; let ty = Math.floor(f.y / T); while (ty > 0 && !blockedAt(f.x, ty * T - 10, f)) ty--; f.ceilY = ty * T; f.grav = 0; f.y = f.ceilY + f.h; f.up = 1; while (!(Math.abs(f.hd) < 95 && G.hero.y > f.y - 20 && G.hero.y - f.y < 600) && f.hp === f.max) { f.vx = 0; f.vy = 0; f.m = 'idle'; yield; } f.tell(0, -10); yield* f.mode('wind', .26); f.grav = 1; while (!f.ground) { yield; } f.up = 0; Snd.s('land'); FX.dust(f.x, f.y, 8); yield* f.mode('rest', .35); } yield* patrol(f, 110, 420, 100); yield* chase(f, 210, 110, 1.6); if (!f.sees(460, 130)) return; f.tell(24, -28); yield* f.mode('wind', .34, brake(f)); f.vx = f.dir * 470; f.vy = -260; Snd.s('slash2', .8); yield* f.mode('atk', .3, () => f.strike([0, -40, 46, 0])); yield* f.mode('rest', .6, brake(f)); }
  },
  // ---- the Queen's wakeful knights
  knight: {
    w: 46, h: 104, hp: 120, tears: 34, poise: 58, big: 260, noblood: 0, col: [250, 236, 200], *ai(f) { yield* patrol(f, 60, 560, 130); yield* chase(f, 165, 150, 2.4); if (!f.sees(620, 180)) return; const combo = Math.random() < .55; f.tell(20, -112); yield* f.mode('wind', .42, brake(f)); f.vx = f.dir * 420; Snd.s('slash', .7); yield* f.mode('atk', .17, () => f.strike([0, -112, 122, -4])); f.vx = 0; yield* f.mode('rest', .13); if (combo) { f.face(); yield* f.mode('wind2', .26); f.vx = f.dir * 460; Snd.s('slash2', .7); yield* f.mode('atk2', .17, () => f.strike([0, -112, 122, -4])); f.vx = 0; } else if (Math.abs(f.hd) > 120 || Math.random() < .4) { f.face(); f.tell(60, -62); yield* f.mode('wind3', .42); f.vx = f.dir * 900; Snd.s('dodge'); yield* f.mode('atk3', .24, () => f.strike([0, -78, 112, -40])); f.vx *= .2; } yield* f.mode('rest', .8, brake(f)); }
  },
  seraph: {
    w: 46, h: 76, hp: 66, tears: 26, poise: 34, fly: 1, lift: 60, big: 270, col: [255, 236, 190], *ai(f) { yield* drift(f, 660); yield* hover(f, rnd(1, 1.6), 230, 220, 2); if (!f.sees(720, 520)) return; f.tell(0, -106); yield* f.mode('wind', .5, brake(f)); for (let i = 0; i < 3; i++) { G.shots.push(lightSpear(G.hero.x + G.hero.vx * .25)); yield* f.mode('atk', .34, brake(f)); } yield* f.mode('rest', .9, brake(f)); }
  },
};
function hitFloor(f, ox, r = 60) { Snd.s('slam'); shake(7); const x = f.x + f.dir * ox; FX.dust(x, f.y, 14); FX.sparks(x, f.y - 8, 1, 8, [255, 180, 90]); FX.sparks(x, f.y - 8, -1, 8, [255, 180, 90]); FX.debris(x, f.y, 8, BIOME[G.room.b].stone); }

// ---------- projectiles and hazards ----------
function shoot(x, y, vx, vy, o) { const s = Object.assign({ x, y, vx, vy, r: 10, foe: true, cut: true, life: 3, dmg: 1, col: RED, t: 0, wall: true }, o); Snd.s(o.quiet ? '' : 'shot'); G.shots.push(s); return s; }
function updateShots(dt) {
  const h = G.hero; for (const s of G.shots) {
    s.t += dt; if (s.up) { s.up(s, dt); if (s.t > s.life) s.gone = true; continue; }
    if (s.g) s.vy += s.g * dt; if (s.home) { const a = Math.atan2(s.vy, s.vx), b = Math.atan2(h.y - 50 - s.y, h.x - s.x); let d = b - a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; const v = Math.hypot(s.vx, s.vy), n = a + clamp(d, -s.home * dt, s.home * dt); s.vx = Math.cos(n) * v; s.vy = Math.sin(n) * v; }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.foe && !s.gone && s.t > (s.arm || 0)) { const B = heroBox(); if (overlap({ x0: s.x - s.r * .8, x1: s.x + s.r * .8, y0: s.y - s.r * .8, y1: s.y + s.r * .8 }, B)) { if (h.hurt(s.dmg, sgn(s.vx || 1), { shot: s })) s.gone = true; } }
    if (s.wall && blockedAt(s.x, s.y, { foe: true })) { s.gone = true; FX.burst(s.x, s.y, 8, s.col); if (s.pool) { const y = groundUnder(s.x, s.y - 30); if (Math.abs(y - s.y) < 60) G.shots.push((s.bile ? bilePool : firePool)(s.x, y, s.col)); Snd.s(s.bile ? 'splat' : 'fire', 1.2); } } if (s.t > s.life) s.gone = true;
  } G.shots = G.shots.filter(s => !s.gone);
}
function firePool(x, y, col, life = 1.9, w = 34) { return { x, y, r: 1, life, t: 0, up(s, dt) { if (Math.random() < .5) FX.add({ k: 'mote', x: x + rnd(-w, w), y: y - 4, vx: 0, vy: -rnd(40, 120), life: .5, s: 2.6, col }); if (s.t > .12 && overlap({ x0: x - w, x1: x + w, y0: y - 34, y1: y }, heroBox())) G.hero.hurt(1, sgn(G.hero.x - x)); }, draw(c) { const a = clamp((life - this.t) * 3, 0, 1); c.globalAlpha = a; for (let i = 0; i < w / 6; i++) flame(c, x - w + i * 12, y, 1.2 + Math.sin(this.t * 9 + i * 2) * .4, this.t + i); c.globalAlpha = 1; glow(c, x, y - 10, w * 2.6, col, .6 * a); } }; }
// expanding ring of song: only its edge hurts, so dodge through it
function waveShot(x, y, R, col, sp = 330, w = 15) { return { x, y, r: 0, life: R / sp, t: 0, up(s, dt) { s.r += sp * dt; const h = G.hero, d = dist(x, y, h.x, clamp(y, h.y - 80, h.y - 8)); if (Math.abs(d - s.r) < w && s.t > .08) h.hurt(1, sgn(h.x - x)); }, draw(c) { const a = clamp((this.life - this.t) * 3, 0, 1); for (const [q, lw] of [[0, 4], [-9, 2], [-18, 1]]) if (this.r + q > 0) { c.strokeStyle = rgb(col, a * (q ? .5 : .95)); c.lineWidth = lw; c.beginPath(); c.arc(x, y, this.r + q, 0, TAU); c.stroke(); } for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + this.t; glow(c, x + Math.cos(an) * this.r, y + Math.sin(an) * this.r, 26, col, a * .6); } } }; }
// shockwave along the ground: jump it or dodge it
function floorWave(x, y, d, sp, col, life = 1.4, hh = 46) { return { x, y, r: 1, life, t: 0, up(s, dt) { s.x += d * sp * dt; if (blockedAt(s.x + d * 12, s.y - 14, { foe: true }) || !blockedAt(s.x, s.y + 8, { foe: true }) && !ledgeAt(Math.floor(s.x / T), Math.floor((s.y + 8) / T))) s.gone = true; if (Math.random() < .6) FX.dust(s.x, s.y, 1, d); if (overlap({ x0: s.x - 15, x1: s.x + 15, y0: s.y - hh, y1: s.y }, heroBox())) G.hero.hurt(1, d); }, draw(c) { for (let i = 0; i < 4; i++) { const X = this.x - d * i * 13, H = hh * (1 - i * .2) * (.9 + Math.sin(this.t * 30 + i) * .12); blob(c, [[X - 9, this.y], [X - d * 3, this.y - H * .6], [X + d * 11, this.y - H], [X + d * 7, this.y - H * .4], [X + 9, this.y]], rgb(col, .8 - i * .18)); } glow(c, this.x, this.y - 18, 64, col, .6); } }; }
function beamHit(x, y, a, L, w) { const B = heroBox(), cx = (B.x0 + B.x1) / 2; for (const cy of [B.y0 + 14, (B.y0 + B.y1) / 2, B.y1 - 14]) { const dx = cx - x, dy = cy - y, t = dx * Math.cos(a) + dy * Math.sin(a), d = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (t > 0 && t < L && d < w + 12) { G.hero.hurt(1, sgn(Math.cos(a))); return; } } }
function drawBeam(c, x, y, a, k, L = 900, col = [255, 60, 60], w = 12) { c.save(); c.translate(x, y); c.rotate(a); c.globalCompositeOperation = 'lighter'; if (k < 1) { c.strokeStyle = rgb(col, .25 + k * 1.6); c.lineWidth = 1 + k * 4; c.setLineDash([14, 8]); c.lineDashOffset = -G.time * 130; c.beginPath(); c.moveTo(14, 0); c.lineTo(L, 0); c.stroke(); } else { const f = 1 + Math.sin(G.time * 90) * .14; for (const [q, al] of [[2.6, .22], [1.5, .45], [.6, 1]]) { c.fillStyle = al === 1 ? '#fff0ea' : rgb(col, al); c.fillRect(8, -w * q * f, L, w * 2 * q * f); } } c.restore(); }
function lightSpear(x, col = [255, 232, 170], delay = .62) { const gy = groundUnder(x, G.hero.y - 60, 24); return { x, y: gy, r: 1, life: delay + .26, t: 0, up(s) { if (s.t > delay && !s.hit) { s.hit = true; Snd.s('clang', .8); shake(4); FX.burst(x, gy - 8, 12, col); } if (s.t > delay && s.t < delay + .14 && overlap({ x0: x - 17, x1: x + 17, y0: gy - 620, y1: gy }, heroBox())) G.hero.hurt(1, sgn(G.hero.x - x)); }, draw(c) { if (this.t < delay) { const q = this.t / delay; c.fillStyle = lg(c, 0, gy - 620, 0, gy, rgb(col, 0), rgb(col, .12 + q * .28)); c.fillRect(x - 17 * (1 - q * .6), gy - 620, 34 * (1 - q * .6), 620); ell(c, x, gy, 24 * q, 5 * q, null, rgb(col, .9), 2); } else { const q = (this.t - delay) / .26, Y = gy; c.globalAlpha = 1 - q * q; blob(c, [[x, Y + 10], [x + 8, Y - 44], [x + 3, Y - 64], [x + 4, Y - 300], [x - 4, Y - 300], [x - 3, Y - 64], [x - 8, Y - 44]], '#fffdf0', rgb(col), 2); c.globalAlpha = 1; glow(c, x, Y - 50, 130, col, 1 - q); } } }; }
function makeCrescent(h) { const d = h.dir, hit = new Set(), dmg = 22 * (1 + .35 * h.weapon); return { x: h.x + d * 60, y: h.y - 56, r: 40, life: .75, t: 0, up(s, dt) { s.x += d * 880 * dt; FX.add({ k: 'blood', x: s.x - d * 20, y: s.y + rnd(-40, 40), vx: -d * 60, vy: 0, g: 600, life: .4, s: rnd(1, 3) }); const B = { x0: s.x - 30, x1: s.x + 30, y0: s.y - 52, y1: s.y + 50 }; for (const f of G.foes) if (!f.dead && !hit.has(f) && f.boxes().some(b => overlap(b, B))) { hit.add(f); f.hurt(dmg, d, { push: 240, x: f.x, y: s.y }); G.hitstop = .05; shake(5); FX.slash(f.x, s.y, rnd(-.6, .6), 70); } for (const o of G.things) if (o.box && !o.gone && !hit.has(o) && overlap(o.box(), B)) { hit.add(o); o.hit(d); } for (const q of G.shots) if (q.cut && q.foe && dist(q.x, q.y, s.x, s.y) < 60) { q.gone = true; FX.burst(q.x, q.y, 8, q.col); } if (blockedAt(s.x + d * 10, s.y, {})) { s.gone = true; FX.burst(s.x, s.y, 20, RED); Snd.s('splat'); } }, draw(c) { c.save(); c.translate(this.x, this.y); c.scale(d, 1); const a = clamp((this.life - this.t) * 5, 0, 1); c.globalAlpha = a; for (let i = 0; i < 5; i++) { const y = -42 + i * 21, L = 34 + Math.sin(this.t * 40 + i * 2) * 16 - Math.abs(i - 2) * 5; ribbon(c, [[-14 + (1 - Math.abs(y) / 52) * 16, y * .9], [-22 - L * .4, y * .9 + 5], [-24 - L, y * .8 - 3]], t => 7 * Math.sin((.1 + t * .9) * PI) + .2, '#8c0a1c', O1, 1.3); } for (const [o, col] of [[-10, O1], [5, O1], [-6, '#8c0a1c'], [0, '#e8283a']]) { c.beginPath(); c.moveTo(o - 24, -58); c.quadraticCurveTo(o + 46, 0, o - 24, 56); c.quadraticCurveTo(o + 12, 0, o - 24, -58); c.fillStyle = col; c.fill(); } ribbon(c, [[-20, -52], [8, -24], [13, 0], [8, 24], [-20, 50]], t => 2.6 * Math.sin((.04 + t * .92) * PI), '#ffe9df'); c.restore(); glow(c, this.x, this.y, 90, RED, .8 * a); } }; }
function drawShots(c) {
  for (const f of G.foes) if (f.beam) drawBeam(c, f.x, f.y - (f.beam.oy || 22), f.beam.a, f.beam.k, 900, f.beam.col, f.beam.w);
  for (const s of G.shots) { if (s.draw) { c.save(); s.draw(c); c.restore(); continue; } const a = Math.atan2(s.vy, s.vx); glow(c, s.x, s.y, s.r * 4, s.col, .7); c.save(); c.translate(s.x, s.y); c.rotate(a);
    if (s.look === 'flame') { blob(c, [[s.r, 0], [0, -s.r * .8], [-s.r * 2.4, Math.sin(s.t * 20) * 4], [0, s.r * .8]], '#ffb54f'); ell(c, 2, 0, s.r * .55, s.r * .45, '#fff6dc'); eyeDot(c, 4, 0, 2.4, '#fff', '#4d1010'); } else if (s.look === 'thorn') { poly(c, [[s.r * 2.2, 0], [-s.r, -s.r * .6], [-s.r * 1.6, 0], [-s.r, s.r * .6]], '#b3223e', O1, 1.3); line(c, [[-s.r, 0], [s.r * 1.6, 0]], '#ff9aa0', 1.3); } else if (s.look === 'slag') { c.rotate(s.t * 8); poly(c, [[13, 0], [6, -11], [-8, -10], [-13, 2], [-5, 12], [9, 9]], '#5a2a18', O1, 1.6); ell(c, 0, 0, 6, 5.4, '#ffc061'); } else if (s.look === 'tear') { blob(c, [[s.r * 1.2, 0], [0, -s.r * .7], [-s.r * 2, 0], [0, s.r * .7]], '#bdeffa', '#1b5a74', 1.3); } else if (s.look === 'sword') { blob(c, [[46, 0], [30, -5], [-22, -4], [-22, 4], [30, 5]], '#fffdf4', '#8d89ae', 1.2); c.fillStyle = '#e8c576'; c.fillRect(-25, -11, 5, 22); c.fillRect(-40, -2.5, 16, 5); } else { ell(c, 0, 0, s.r, s.r, rgb(s.col), '#fff', 1.4); } c.restore(); }
}
