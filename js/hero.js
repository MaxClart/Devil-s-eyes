'use strict';
// ---------- Auren, the girl: rig, cloth and hair, movement, the Blood Scythe's moves ----------
const REST = { hx: 0, hy: 0, lean: 0, head: 0, fx: 9, fy: 0, bx: -10, by: 0, sx: 15, sy: 20, sa: -1.48, sf: -1, two: 0, ax: -10, ay: 30, rot: 0 };
const pose = o => Object.assign({}, REST, o);
function mixPose(a, b, t) { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); o.two = t < .5 ? a.two : b.two; return o; }
const LEG = .55; // foot offsets of a pose, in her pixels
const G_UP = 2400, G_DN = 2750, JUMP = 908, RUN = 335;
// each move: key poses, active window, sweet spot (the moment to press again), damage box in front of him
const K = (t, o, e) => ({ t, p: pose(o), e });
const MOVES = {
  l1: { dur: .42, on: [.07, .18], sweet: .25, dmg: 10, push: 190, next: 'l2', snd: 'slash', box: [-30, -118, 122, 4], step: 210, k: [K(0, { lean: -.12, sx: -6, sy: -8, sa: -2.7, sf: 1, two: 1, fx: 12, bx: -16 }), K(.065, { lean: -.2, hx: -4, sx: -9, sy: -10, sa: -2.9, sf: 1, two: 1, fx: 12, bx: -18 }), K(.175, { lean: .3, hx: 10, hy: 4, sx: 23, sy: 12, sa: .95, sf: 1, two: 1, fx: 30, bx: -24 }, 1), K(.42, { lean: .2, hx: 6, hy: 2, sx: 16, sy: 20, sa: 1.35, sf: 1, two: 1, fx: 26, bx: -20 })] },
  l2: { dur: .42, on: [.06, .17], sweet: .25, dmg: 11, push: 190, next: 'l3', snd: 'slash2', box: [-30, -138, 122, 0], step: 180, k: [K(0, { lean: .28, hx: 6, hy: 6, sx: 10, sy: 24, sa: 1.7, sf: -1, two: 1, fx: 26, bx: -20 }), K(.055, { lean: .3, hx: 6, hy: 8, sx: 6, sy: 26, sa: 1.95, sf: -1, two: 1, fx: 26, bx: -20 }), K(.165, { lean: -.12, hx: 8, sx: 16, sy: -14, sa: -1.9, sf: -1, two: 1, fx: 28, bx: -18 }, 1), K(.42, { lean: -.06, hx: 4, sx: 8, sy: -10, sa: -2.3, sf: -1, two: 1, fx: 22, bx: -16 })] },
  l3: { dur: .5, on: [.08, .27], sweet: .33, dmg: 14, push: 240, next: 'l4', snd: 'slash', both: 1, box: [-118, -112, 124, 0], step: 240, k: [K(0, { lean: -.05, sx: -4, sy: 4, sa: -2.5, sf: 1, two: 1, fx: 18, bx: -16 }), K(.075, { lean: -.2, hy: 6, sx: -10, sy: 8, sa: -2.9, sf: 1, two: 1, fx: 14, bx: -18 }), K(.27, { lean: .2, hx: 8, hy: -6, sx: 14, sy: 8, sa: 3.7, sf: 1, two: 1, fx: 22, fy: -4, bx: -24 }, 1), K(.5, { lean: .05, hx: 4, sx: -2, sy: 2, sa: 4, sf: 1, two: 1, fx: 20, bx: -16 })] },
  l4: { dur: .66, on: [.15, .28], sweet: .48, dmg: 24, push: 420, heavy: 1, next: 'l1', snd: 'heavy', box: [-20, -140, 150, 6], step: 330, slam: 1, k: [K(0, { lean: -.2, hy: -2, sx: -2, sy: -8, sa: -2.3, sf: 1, two: 1 }), K(.14, { lean: -.34, hx: -6, hy: -14, sx: -8, sy: -24, sa: -2.95, sf: 1, two: 1, fx: 14, fy: -16, bx: -14, by: -8 }), K(.27, { lean: .5, hx: 16, hy: 10, sx: 24, sy: 16, sa: 1.2, sf: 1, two: 1, fx: 38, bx: -28 }, 1), K(.66, { lean: .36, hx: 12, hy: 8, sx: 20, sy: 22, sa: 1.36, sf: 1, two: 1, fx: 34, bx: -24 })] },
  air: { dur: .36, on: [.05, .16], sweet: .22, dmg: 10, push: 160, next: 'air2', snd: 'slash', box: [-34, -122, 120, 24], k: [K(0, { lean: -.1, sx: -6, sy: -10, sa: -2.6, sf: 1, two: 1, fx: 14, fy: -18, bx: -12, by: -8 }), K(.05, { lean: -.15, sx: -8, sy: -12, sa: -2.8, sf: 1, two: 1, fx: 14, fy: -20, bx: -14, by: -10 }), K(.16, { lean: .3, sx: 20, sy: 14, sa: 1.5, sf: 1, two: 1, fx: 18, fy: -14, bx: -22, by: -14 }, 1), K(.36, { lean: .2, sx: 12, sy: 20, sa: 1.8, sf: 1, two: 1, fx: 16, fy: -12, bx: -18, by: -12 })] },
  air2: { dur: .36, on: [.05, .16], sweet: .22, dmg: 11, push: 160, next: 'air', snd: 'slash2', box: [-34, -136, 120, 10], k: [K(0, { lean: .2, sx: 8, sy: 22, sa: 1.9, sf: -1, two: 1, fx: 16, fy: -12, bx: -18, by: -12 }), K(.05, { lean: .24, sx: 4, sy: 24, sa: 2.1, sf: -1, two: 1, fx: 16, fy: -12, bx: -18, by: -12 }), K(.16, { lean: -.1, sx: 16, sy: -14, sa: -1.8, sf: -1, two: 1, fx: 16, fy: -18, bx: -16, by: -8 }, 1), K(.36, { lean: 0, sx: 8, sy: -8, sa: -2.2, sf: -1, two: 1, fx: 14, fy: -14, bx: -16, by: -8 })] },
  up: { dur: .4, on: [.06, .18], sweet: .25, dmg: 11, push: 60, next: 'l1', snd: 'slash2', box: [-78, -205, 84, -70], k: [K(0, { lean: .1, hy: 4, sx: 14, sy: 16, sa: .6, sf: -1, two: 1 }), K(.055, { lean: .16, hy: 6, sx: 14, sy: 18, sa: .8, sf: -1, two: 1 }), K(.18, { lean: -.16, hy: -4, sx: 0, sy: -24, sa: -3.1, sf: -1, two: 1 }, 1), K(.4, { lean: -.05, sx: 0, sy: -14, sa: -2.9, sf: -1, two: 1 })] },
  down: { dur: .36, on: [.05, .2], sweet: .24, dmg: 10, push: 0, next: 'air', snd: 'slash', box: [-72, -44, 80, 78], pogo: 1, k: [K(0, { lean: .3, sx: 18, sy: 8, sa: -.6, sf: 1, two: 1, fx: 10, fy: -22, bx: -14, by: -20 }), K(.045, { lean: .35, sx: 18, sy: 10, sa: -.75, sf: 1, two: 1, fx: 12, fy: -26, bx: -14, by: -24 }), K(.19, { lean: .2, sx: 2, sy: 26, sa: 2.75, sf: 1, two: 1, fx: 14, fy: -28, bx: -16, by: -26 }, 1), K(.36, { lean: .1, sx: -2, sy: 24, sa: 2.9, sf: 1, two: 1, fx: 12, fy: -18, bx: -14, by: -14 })] },
  heavy: { dur: .58, on: [.05, .2], sweet: .42, dmg: 30, push: 460, heavy: 1, next: 'l1', snd: 'heavy', box: [-50, -132, 158, 6], step: 560, slam: 1, k: [K(0, { lean: -.24, hx: -8, hy: 9, sx: -15, sy: 4, sa: -3.25, sf: 1, two: 1, fx: 22, bx: -24 }), K(.045, { lean: -.3, hx: -10, hy: 9, sx: -16, sy: 0, sa: -3.45, sf: 1, two: 1, fx: 22, bx: -26 }), K(.19, { lean: .46, hx: 16, hy: 9, sx: 24, sy: 12, sa: 1.15, sf: 1, two: 1, fx: 40, bx: -32 }, 1), K(.58, { lean: .3, hx: 10, hy: 6, sx: 18, sy: 20, sa: 1.4, sf: 1, two: 1, fx: 32, bx: -24 })] },
  dash: { dur: .42, on: [.04, .16], sweet: .27, dmg: 15, push: 260, next: 'l1', snd: 'slash2', box: [-20, -120, 138, 4], step: 520, k: [K(0, { lean: .5, hx: 4, hy: 10, sx: -8, sy: 22, sa: 2.7, sf: -1, two: 1, fx: 26, bx: -30 }), K(.16, { lean: .05, hx: 12, sx: 22, sy: -6, sa: -1.2, sf: -1, two: 1, fx: 32, bx: -24 }, 1), K(.42, { lean: 0, hx: 6, sx: 12, sy: -8, sa: -1.7, sf: -1, two: 1, fx: 24, bx: -18 })] },
  cast: { dur: .46, on: [9, 9], sweet: .36, dmg: 0, next: 'l1', snd: 'heavy', box: [0, 0, 0, 0], k: [K(0, { lean: -.2, sx: -8, sy: -8, sa: -2.9, sf: 1, two: 1, fx: 14, bx: -18 }), K(.12, { lean: -.26, sx: -10, sy: -10, sa: -3.1, sf: 1, two: 1, fx: 14, bx: -20 }), K(.22, { lean: .34, hx: 8, sx: 24, sy: 8, sa: .7, sf: 1, two: 1, fx: 28, bx: -24 }, 1), K(.46, { lean: .2, hx: 6, sx: 18, sy: 18, sa: 1.2, sf: 1, two: 1, fx: 26, bx: -20 })] },
  storm: { dur: .78, on: [.06, .66], sweet: .7, dmg: 9, push: 90, multi: .13, next: 'l1', snd: 'heavy', both: 1, box: [-125, -190, 125, 10], k: [K(0, { hy: 6, sx: 4, sy: -4, sa: -2.5, sf: 1, two: 1, fx: 16, bx: -16 }), K(.66, { hy: -2, sx: 2, sy: -16, sa: -2.5 + TAU * 3, sf: 1, two: 1, fx: 14, bx: -14 }, 2), K(.78, { sx: 6, sy: 0, sa: -2 + TAU * 3, sf: 1, two: 1 })] },
  fall: { dur: 9, on: [.12, 9], sweet: 9, dmg: 26, push: 200, heavy: 1, next: 'l1', snd: 'heavy', both: 1, box: [-52, -60, 60, 50], k: [K(0, { lean: -.2, sx: -2, sy: -24, sa: -2.4, sf: 1, two: 1, fy: -20, by: -20 }), K(.12, { lean: .5, sx: 10, sy: 24, sa: 1.35, sf: 1, two: 1, fx: 6, fy: -30, bx: -22, by: -34 }, 1), K(9, { lean: .5, sx: 10, sy: 24, sa: 1.35, sf: 1, two: 1, fx: 6, fy: -30, bx: -22, by: -34 })] },
};
function movePose(m, t) { const k = m.k; if (t <= k[0].t) return k[0].p; for (let i = 1; i < k.length; i++) if (t <= k[i].t) { let q = (t - k[i - 1].t) / (k[i].t - k[i - 1].t); q = k[i].e === 1 ? (q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2) : k[i].e === 2 ? q : easeOut(q); return mixPose(k[i - 1].p, k[i].p, q); } return k[k.length - 1].p; }

class Chain { // verlet strand
  constructor(n, seg, stiff = 0, heavy = 1) { this.n = n; this.seg = seg; this.stiff = stiff; this.heavy = heavy; this.p = []; for (let i = 0; i < n; i++) this.p.push({ x: 0, y: 0, px: 0, py: 0 }); }
  snap(x, y, dx = 0) { this.p.forEach((q, i) => { q.x = q.px = x + dx * i; q.y = q.py = y + i * this.seg; }); }
  step(x, y, dt, wx, wy, dir) {
    const p = this.p, dr = Math.pow(.02, dt); p[0].x = p[0].px = x; p[0].y = p[0].py = y;
    if (Math.abs(p[1].x - x) > 260 || Math.abs(p[1].y - y) > 260) return this.snap(x, y);
    for (let i = 1; i < this.n; i++) { const q = p[i], vx = (q.x - q.px) * dr, vy = (q.y - q.py) * dr; q.px = q.x; q.py = q.y; q.x += vx + (wx * (i / this.n) - dir * this.stiff) * dt * dt; q.y += vy + (1500 * this.heavy + wy) * dt * dt; }
    for (let k = 0; k < 3; k++) for (let i = 1; i < this.n; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, f = (d - this.seg) / d; if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * .35; a.y += dy * f * .35; b.x -= dx * f * .65; b.y -= dy * f * .65; } }
  }
}

class Hero {
  constructor() {
    Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0, w: 30, h: 94, dir: 1, ground: false, state: 'move', t: 0, coyote: 0, jumps: 0, inv: 0, dcd: 0, hp: 5, maxhp: 5, blood: 0, maxblood: 100, tears: 0, weapon: 0, ab: {}, relics: [], worn: [], cad: 0, cadT: 0, rip: 0, run: 0, sq: 0, hitSet: new Set(), ghosts: [], safe: [0, 0], phase: 0, air: 0, pulse: 0, P: pose({}), drop: 0 });
    this.lift = 0; this.wo = .15; this.wb = 0; // wings: open 0..1 and beat
    this.hair = [0, 1, 2, 3, 4, 5].map(i => new Chain(8, (5.9 + i % 3 * .6) * GK, 90, .55)); this.lock = new Chain(6, 3.9 * GK, -20, .6); this.cape = [0, 1].map(() => new Chain(6, 4.6 * GK, 170, .5)); this.tails = [0, 1, 2, 3, 4].map(j => new Chain(4, 5.7 * GK, (2 - j) * 60, .9)); // hair, front lock, ribbon tails, skirt
  }
  has(r) { return this.worn.includes(r); }
  snapCloth() { for (const c of [...this.hair, this.lock, ...this.cape, ...this.tails]) c.snap(this.x, this.y - (this.form === 'angel' ? 80 : 50), -this.dir); }
  // ---- update
  update(dt) {
    const I = In.down; this.t += dt; this.inv -= dt; this.dcd -= dt; this.rip -= dt; this.drop -= dt; this.pulse = Math.max(0, this.pulse - dt * 1.6); this.sq = damp(this.sq, 0, 12, dt); this.cadT -= dt; if (this.cadT <= 0 && this.cad) this.cad = 0;
    if (this.blood < 30 && this.state !== 'dead') this.blood = Math.min(30, this.blood + 5 * dt);
    let mx = (I.right ? 1 : 0) - (I.left ? 1 : 0); if (this.auto) { mx = this.auto.dir; this.auto.t -= dt; if (this.auto.t <= 0) this.auto = null; }
    const locked = this.auto || G.trans;
    this.coyote = this.ground ? .09 : this.coyote - dt; if (this.ground) { this.jumps = this.ab.wings ? 1 : 0; this.adash = 1; this.air = 0; } else this.air += dt;
    const inVeil = G.gates.some(g => g.veil && this.x + 17 > g.x0 && this.x - 17 < g.x1 && this.y > g.y0 - 1 && this.y - this.h < g.y1 + 1); if (this.phase > 0 && inVeil) this.phase = Math.max(this.phase, .06); else if (this.state !== 'dodge') this.phase = 0; // never let a veil close around him
    switch (this.state) {
      case 'move': this.sMove(dt, mx, locked); break; case 'atk': this.sAtk(dt, mx); break; case 'charge': this.sCharge(dt, mx); break; case 'dodge': this.sDodge(dt); break; case 'parry': this.sParry(dt, mx); break; case 'broken': this.sBroken(dt); break;
      case 'wall': this.sWall(dt, mx); break; case 'heal': this.sHeal(dt); break; case 'hurt': this.gravity(dt); this.vx *= Math.exp(-3 * dt); if (this.t > .26) this.to('move'); break;
      case 'sit': this.vx = 0; this.gravity(dt); if (this.t > .6 && (mx || In.hit.jump || In.hit.light)) this.to('move'); break;
      case 'dead': this.vx *= Math.exp(-4 * dt); if (!this.ground) this.gravity(dt * .4); break; case 'wake': this.vx = 0; if (this.t > 1.2 && In.any) { this.to('move'); } break;
    }
    const v0 = this.vy; moveBody(this, this.vx * dt, this.vy * dt); if (this.ceil) this.vy = Math.max(0, this.vy * .2);
    if (this.ground) { if (v0 > 260 && this.air > .12) { this.sq = Math.min(1, v0 / 1100); Snd.s('land'); FX.dust(this.x, this.y, v0 > 800 ? 10 : 5); if (v0 > 950) shake(3); } this.vy = Math.min(this.vy, 0); }
    // hazards
    if (this.state !== 'dead') { const tx = Math.floor(this.x / T); for (const yy of [this.y - 4, this.y - 22]) { const v = G.room.at(tx, Math.floor(yy / T)); if (v === 3 && yy % T > 8 || v === 4 && yy % T > 12) { this.hazard(v === 4); break; } } }
    if (this.ground && this.state === 'move') { this.safeT = (this.safeT || 0) + dt; const ty = Math.floor((this.y + 2) / T), a = G.room.at(Math.floor((this.x - 24) / T), ty), b = G.room.at(Math.floor((this.x + 24) / T), ty); if (this.safeT > .25 && (a === 1 && b === 1 || a === 2 && b === 2)) { this.safe = [this.x, this.y]; } } else this.safeT = 0;
    // the gaze
    if (In.hit.gaze && this.ab.gaze && !locked && this.state !== 'dead') { G.gazing = !G.gazing && this.blood > 4; Snd.s(G.gazing ? 'gaze' : 'gazeoff'); if (G.gazing) { FX.ring(this.x, this.y - 74, 260, RED, .7); this.pulse = 1; } }
    if (G.gazing) { this.blood -= 5.5 * dt; if (this.blood <= 0) { this.blood = 0; G.gazing = false; Snd.s('gazeoff'); } }
    for (const g of this.ghosts) g.a -= dt * 3.6; this.ghosts = this.ghosts.filter(g => g.a > 0);
    this.animate(dt); this.cloth(dt);
  }
  to(s) { this.state = s; this.t = 0; }
  gravity(dt) { this.vy = Math.min(1000, this.vy + (this.vy < 0 ? G_UP : G_DN) * dt); }
  steer(mx, dt, k = 1) { const acc = this.ground ? 3600 : 2500, tv = mx * RUN * k; this.vx += clamp(tv - this.vx, -acc * dt, acc * dt); }
  sMove(dt, mx, locked) {
    if (this.lockX > 0) { this.lockX -= dt; mx = 0; } else this.steer(mx, dt); if (mx) this.dir = mx; this.gravity(dt); if (locked) return;
    if (this.tryJump()) return; if (In.rel.jump && this.vy < -200 && !this.spring) this.vy *= .46; if (this.vy >= 0) this.spring = false;
    if (this.tryParry(mx)) return; if (this.tryDodge(mx)) return;
    if (In.take('light', .16)) { const u = In.down.up, d = In.down.down; this.attack(u ? 'up' : d && !this.ground ? 'down' : this.ground ? 'l1' : 'air'); return; }
    if (In.take('heavy')) { this.to('charge'); this.readyS = false; Snd.s('charge'); return; }
    if (this.trySpecial()) return;
    if (In.down.heal && this.ground && this.blood >= 33 && this.hp < this.maxhp) { this.to('heal'); this.vx = 0; return; }
    if (this.ab.grip && !this.ground && this.hitX && mx === this.hitX && this.vy > -120 && G.room.at(Math.floor((this.x + mx * 24) / T), Math.floor((this.y - 50) / T)) === 1) { this.to('wall'); this.wdir = mx; this.jumps = this.ab.wings ? 1 : 0; this.adash = 1; Snd.s('clang', .6); FX.sparks(this.x + mx * 16, this.y - 70, -mx, 5); }
  }
  tryJump() {
    if (In.buf.jump === undefined) return false;
    if (this.ground && In.down.down && In.take('jump')) { const ty = Math.floor((this.y + 2) / T); if ([-12, 0, 12].some(d => ledgeAt(Math.floor((this.x + d) / T), ty)) && ![-14, 14].some(d => G.room.at(Math.floor((this.x + d) / T), ty) === 1)) { this.drop = .16; this.y += 3; return true; } In.buf.jump = G.time; }
    if (this.coyote > 0 && In.take('jump')) { this.vy = -JUMP; this.coyote = 0; this.ground = false; this.sq = -.5; this.spring = false; Snd.s('jump'); this.beat = .3; FX.dust(this.x, this.y, 5); if (!In.down.jump) this.vy *= .6; return true; }
    if (this.jumps > 0 && this.coyote <= 0 && In.take('jump')) { this.jumps--; this.vy = -JUMP * .93; this.sq = -.5; this.wingT = .5; this.spring = false; Snd.s('wing'); FX.feathers(this.x, this.y - 50, 9); return true; } return false;
  }
  tryDodge(mx) {
    if (this.dcd > 0 || In.buf.dodge === undefined) return false; if (!this.ground && !(this.ab.step && this.adash)) return false; if (!In.take('dodge', .18)) return false;
    if (mx) this.dir = mx; if (!this.ground) this.adash = 0; this.to('dodge'); this.perfect = false; this.inv = Math.max(this.inv, .0); this.phase = this.ab.step ? .26 : 0; Snd.s('dodge'); FX.dust(this.x, this.y, 6, -this.dir); return true;
  }
  trySpecial() {
    if (In.buf.special === undefined) return false; const u = In.down.up, d = In.down.down, cost = 25; let m = null;
    if (u && this.ab.storm) m = 'storm'; else if (d && !this.ground && this.ab.grip) m = 'fall'; else if (this.ab.crescent) m = 'cast'; if (!m) return false; if (!In.take('special')) return false;
    if (this.blood < cost) { Snd.s('gazeoff'); FX.text(this.x, this.y - 120, 'not enough blood', '#d88', 16); return false; } this.blood -= cost; this.attack(m); this.thrown = false; return true;
  }
  attack(id) {
    const m = MOVES[id]; this.to('atk'); this.mv = m; this.mid = id; this.hitSet = new Set(); this.queue = false; this.early = false; this.slammed = false; this.glinted = false; this.multiT = 0; this.ripNow = this.rip > 0 && m.dmg > 0; if (this.ripNow) this.rip = 0;
    const mx = (In.down.right ? 1 : 0) - (In.down.left ? 1 : 0); if (mx) this.dir = mx; setTimeout(() => { }, 0); this.sounded = false; this.cadT = Math.max(this.cadT, m.dur + .5);
  }
  dmgFor(m) { let d = m.dmg * (1 + .35 * this.weapon) * (1 + .2 * this.cad); if (this.ripNow) d *= 2.2; if (m.heavy && this.mid === 'heavy') d *= this.power || 1; if (m.heavy && this.has('cinder')) d *= 1.3; if (this.has('thorn') && this.hp <= 2) d *= 1.4; return d; }
  sAtk(dt, mx) {
    const m = this.mv, t = this.t, on = t >= m.on[0] && t <= m.on[1];
    if (!this.sounded && t >= m.on[0] - .02 || this.mid === 'cast' && !this.sounded && t > .1) { this.sounded = true; Snd.s(m.snd); }
    if (this.mid === 'fall') { this.vx *= .9; this.vy = t < .12 ? -120 : 1250; if (Math.random() < .7) FX.add({ k: 'mote', x: this.x + rnd(-14, 14), y: this.y - rnd(80), vx: 0, vy: -90, life: .4, s: 3, col: RED }); if (this.ground && t > .14) { this.slam(170, 1); this.inv = Math.max(this.inv, .2); this.mv = { ...m, dur: t + .28, on: [9, 9], sweet: t + .16, k: [K(0, MOVES.l4.k[2].p), K(9, (MOVES.l4.k[3] || MOVES.l4.k[2]).p)] }; this.mid = 'land'; } }
    else if (this.ground) { if (t < m.on[1] && m.step && t > m.on[0] - .03) { const near = G.foes.some(f => f.solid && Math.abs(f.x - this.x) < f.w / 2 + 46 && sgn(f.x - this.x) === this.dir && Math.abs(f.y - this.y) < 90); this.vx = near ? 0 : this.dir * m.step; } else this.vx = damp(this.vx, 0, 13, dt); this.gravity(dt); }
    else { this.steer(mx, dt, .9); this.gravity(dt * (this.mid === 'storm' ? .12 : 1)); if (this.mid === 'storm') this.vy = Math.min(this.vy, 40); if (In.rel.jump && this.vy < -200 && !this.spring) this.vy *= .46; }
    if (on && m.dmg) { if (m.multi) { this.multiT -= dt; if (this.multiT <= 0) { this.multiT = m.multi; this.hitSet = new Set(); Snd.s('slash'); } } this.sweep(m); }
    if (m.slam && !this.slammed && t > m.on[1] - .02 && this.ground) { this.slammed = true; FX.dust(this.x + this.dir * 90, this.y, 9, this.dir); shake(this.mid === 'heavy' && this.power > 1.2 ? 7 : 4); if (this.mid === 'heavy' && this.power > 1.5) { FX.ring(this.x + this.dir * 90, this.y, 130, RED, .4, 8); Snd.s('slam', 1.3); } }
    if (this.mid === 'cast' && !this.thrown && t > (this.pwlag || .17)) { this.thrown = true; G.shots.push(makeCrescent(this)); shake(4); }
    // rhythm: strike again as the blade glints. Too early breaks the cadence, though the blow still follows.
    const win = this.has('rose') ? .24 : .16, sw = m.sweet; if (this.mid !== 'fall' && t >= sw && !this.glinted) { this.glinted = true; if (m.dmg) this.glintT = G.time; }
    if (In.hit.light && t > .03) { In.buf.light = undefined; if (t < sw) { if (!this.queue) { this.queue = true; this.early = true; } } else { if (t < sw + win && m.dmg && !this.early) { this.cad = Math.min(3, this.cad + 1); this.pulse = .6; Snd.s('perfect', 1 + this.cad * .12); FX.text(this.x, this.y - 124, ['', 'Cadence', 'Cadence II', 'Cadence III'][this.cad], '#ffd9d4', 15 + this.cad * 2); } this.chain(m, mx); return; } }
    if (t > m.on[1] || t < m.on[0] * .7) { if (this.tryParry(mx) || this.tryDodge(mx)) return; } if (t > m.on[1] + .05 && this.mid !== 'fall' && this.tryJump()) { this.to('move'); return; }
    if (t > sw && In.take('heavy')) { this.to('charge'); this.readyS = false; return; } if (t > sw && this.trySpecial()) return;
    if (t >= m.dur) { if (this.queue) { if (this.cad) { this.cad = 0; } this.chain(m, mx); } else this.to('move'); }
  }
  chain(m, mx) { const u = In.down.up, d = In.down.down; if (mx) this.dir = mx; this.attack(u ? 'up' : d && !this.ground ? 'down' : this.ground ? (m.next && m.next[0] === 'l' ? m.next : 'l1') : m.next === 'air2' ? 'air2' : 'air'); }
  boxOf(b) { const d = this.dir; return { x0: this.x + (d > 0 ? b[0] : -b[2]), x1: this.x + (d > 0 ? b[2] : -b[0]), y0: this.y + b[1], y1: this.y + b[3] }; }
  sweep(m) {
    const B = this.boxOf(window.AurenFinal && AurenFinal.on(this) ? m.box.map((v, i) => i % 2 ? v * (v < -90 || v > 20 ? 1.25 : 1) : v * 1.4) : m.box); let any = false; // the final form's huge katana reaches further
    for (const f of G.foes) { if (this.hitSet.has(f) || f.dead || f.ghost) continue; if (!f.boxes().some(b => overlap(B, b))) continue; this.hitSet.add(f); const cx = clamp(f.x, B.x0 + 14, B.x1 - 14), cy = clamp(f.y - f.h * .55, B.y0 + 14, B.y1 - 10); const ok = f.hurt(this.dmgFor(m), m.both ? sgn(f.x - this.x) : this.dir, { heavy: m.heavy, push: m.push, x: cx, y: cy, rip: this.ripNow }); any = true;
      if (ok) { this.gain(m.heavy ? 12 : 7); G.hitstop = Math.max(G.hitstop, m.heavy || this.ripNow ? .1 : m.multi ? .025 : .055); shake(m.heavy || this.ripNow ? 8 : 4); FX.slash(cx, cy, rnd(-.9, .9), m.heavy ? 95 : 62); if (m.heavy && this.has('cinder')) f.burn = 2; } else { G.hitstop = .05; this.vx = -this.dir * 240; shake(3); } }
    for (const o of G.things) if (o.box && !o.gone && !this.hitSet.has(o) && overlap(B, o.box())) { this.hitSet.add(o); o.hit(this.dir); any = true; G.hitstop = Math.max(G.hitstop, .03); }
    for (const s of G.shots) if (s.foe && s.cut && !s.gone && overlap(B, { x0: s.x - s.r, x1: s.x + s.r, y0: s.y - s.r, y1: s.y + s.r })) { s.gone = true; FX.burst(s.x, s.y, 9, s.col || RED); Snd.s('clang', 1.3); this.gain(4); any = true; }
    if (m.pogo && !this.hitSet.pg) { const tx = Math.floor(this.x / T), ty = Math.floor((this.y + 44) / T); if (G.room.at(tx, ty) === 3 || G.room.at(tx, Math.floor((this.y + 16) / T)) === 3) { any = true; Snd.s('clang'); FX.sparks(this.x, this.y + 30, 1, 5); } if (any) { this.hitSet.pg = true; this.vy = -660; this.spring = true; this.jumps = this.ab.wings ? 1 : 0; this.adash = 1; } }
  }
  gain(n) { this.blood = Math.min(this.maxblood, this.blood + n * (1 + this.cad * .18) * (this.ab.awake ? 1.5 : 1)); }
  slam(r, k) { Snd.s('slam'); shake(11); FX.ring(this.x, this.y, r * 1.3, RED, .45, 9); FX.dust(this.x, this.y, 22); FX.burst(this.x, this.y - 10, 22, RED, 420); for (const f of G.foes) if (!f.dead && !f.ghost && Math.abs(f.x - this.x) < r + f.w / 2 && Math.abs(f.y - this.y) < 130) { if (f.hurt(MOVES.fall.dmg * k * (1 + .35 * this.weapon), sgn(f.x - this.x), { heavy: 1, push: 380, x: f.x, y: f.y - f.h * .5 })) this.gain(8); } }
  sCharge(dt, mx) {
    this.vx = damp(this.vx, 0, 10, dt); this.gravity(dt); if (mx && this.t < .1) this.dir = mx; const full = .5; if (Math.random() < .6) { const a = rnd(TAU), q = rnd(50, 110); FX.add({ k: 'mote', x: this.x + Math.cos(a) * q, y: this.y - 60 + Math.sin(a) * q, vx: -Math.cos(a) * q * 2.6, vy: -Math.sin(a) * q * 2.6, life: .36, s: 2, col: RED }); }
    if (this.t > full && !this.readyS) { this.readyS = true; Snd.s('ready'); this.glintT = G.time; this.pulse = 1; } if (this.tryParry(mx) || this.tryDodge(mx)) return;
    if (!In.down.heavy || this.t > 1.5) { const t = this.t; this.power = t < full ? .55 + t * .5 : t < full + .22 ? 1.7 : 1.2; if (this.power > 1.5) { Snd.s('perfect', .8); FX.text(this.x, this.y - 124, 'Reaped', '#ffb3aa', 20); } this.attack('heavy'); if (t < .1) this.mv = { ...MOVES.heavy, dur: .5 }; }
  }
  sDodge(dt) {
    const D = .23, g = this.ground; this.vx = this.dir * 800 * (this.t < D * .75 ? 1 : .55); this.vy = g ? Math.max(this.vy, 0) + 10 : 0; this.phase -= dt; if (Math.random() < .7) { this.ghosts.push({ x: this.x, y: this.y, P: this.P, dir: this.dir, a: .62 }); }
    if (this.ab.step) FX.add({ k: 'mote', x: this.x - this.dir * 10, y: this.y - rnd(10, 90), vx: -this.dir * 40, vy: 0, life: .4, s: 2.6, col: RED });
    if (this.t > .08 && In.take('light', .1)) { this.dcd = .25; this.attack(this.ground ? 'dash' : 'air'); return; } if (this.t >= D) { this.dcd = this.has('feather') ? .16 : .36; this.vx *= .45; this.to('move'); }
  }
  sWall(dt, mx) {
    this.dir = this.wdir; this.vx = this.wdir * 60; this.vy = Math.min(this.vy + 1200 * dt, In.down.down ? 360 : 85); if (Math.random() < .25) FX.sparks(this.x + this.wdir * 17, this.y - 78, -this.wdir, 1);
    if (In.take('jump')) { this.vx = -this.wdir * 330; this.vy = -JUMP * .94; this.lockX = .13; this.dir = -this.wdir; this.coyote = 0; this.spring = false; Snd.s('jump'); FX.dust(this.x + this.wdir * 14, this.y - 20, 5); this.to('move'); return; }
    if (this.dcd <= 0 && In.take('dodge')) { this.dir = -this.wdir; this.adash = 0; this.to('dodge'); this.phase = .26; Snd.s('dodge'); return; }
    if (this.ground || mx !== this.wdir || !this.hitX && this.t > .05 || G.room.at(Math.floor((this.x + this.wdir * 24) / T), Math.floor((this.y - 50) / T)) !== 1) { this.vx = 0; this.to('move'); }
  }
  sHeal(dt) {
    this.vx = 0; this.gravity(dt); const D = this.has('ring') ? .58 : .95; this.pulse = this.t / D; if (Math.random() < .7) { const a = rnd(TAU); FX.add({ k: 'mote', x: this.x + Math.cos(a) * 70, y: this.y - 70 + Math.sin(a) * 60, vx: -Math.cos(a) * 170, vy: -Math.sin(a) * 150, life: .4, s: 2.4, col: RED }); }
    if (this.tryParry(0) || this.tryDodge(0)) return; if (!In.down.heal) { this.to('move'); return; } if (this.t >= D) { this.blood -= 33; this.hp = Math.min(this.maxhp, this.hp + 1); Snd.s('heal'); FX.ring(this.x, this.y - 70, 120, RED); FX.burst(this.x, this.y - 70, 18, [255, 120, 120]); if (this.blood >= 33 && this.hp < this.maxhp) this.t = 0; else this.to('move'); }
  }
  // returns true if the blow landed
  hurt(d, dir, o = {}) {
    if (this.state === 'dead' || this.inv > 0 || G.state !== 'play' || G.god) return false;
    if (this.state === 'dodge' && !o.hard) { if (!this.perfect && this.t < (this.has('choirbell') ? .2 : .13)) { this.perfect = true; this.rip = 1.5; G.slow = .5; Snd.s('pdodge'); this.pulse = 1; this.gain(this.has('choirbell') ? 22 : 10); FX.ring(this.x, this.y - 70, 240, RED, .6, 4); FX.text(this.x, this.y - 130, 'The Eye opens', '#ff8a84', 18); this.inv = .4; } return false; }
    this.hp -= d; this.inv = 1.15; this.cad = 0; this.vx = dir * 330; this.vy = -330; this.to(this.hp <= 0 ? 'dead' : 'hurt'); G.hitstop = .14; shake(13); G.hurtT = 1; Snd.s('hurt'); FX.burst(this.x, this.y - 44, 14, [255, 226, 230]); FX.petals(this.x, this.y - 44, 7); FX.feathers(this.x, this.y - 44, 4);
    if (this.hp <= 0) this.die(); return true;
  }
  hazard(wet) { if (this.state === 'dead' || G.trans || G.hazT > 0) return; Snd.s(wet ? 'water' : 'hurt'); if (wet) FX.burst(this.x, this.y - 20, 24, LIQUID[G.room.b][2]); if (!G.god) { this.inv = 0; this.state = 'move'; this.hurt(1, 0, { hard: 1 }); } if (this.state === 'dead') return; G.trans = { t: 0, out: true, quick: true, go: () => { this.x = this.safe[0]; this.y = this.safe[1]; this.vx = this.vy = 0; this.inv = 1; this.to('move'); this.snapCloth(); } }; }
  die() { this.hp = 0; this.vy = -240; this.inv = 99; G.gazing = false; Snd.s('die'); Snd.play('none'); G.slow = .9; G.deadT = 0; if (this.tears > 0) { G.stain = { room: G.room.id, x: this.safe[0], y: this.safe[1], tears: this.tears }; this.tears = 0; } FX.feathers(this.x, this.y - 44, 12); FX.petals(this.x, this.y - 44, 10); Save.write(); }

  // ---- animation
  animate(dt) {
    let p, k = 18; const s = this.state, t = this.t, g = G.time;
    if (s === 'atk') { p = movePose(this.mv, t); k = t < .04 ? 46 : 90; }
    else if (s === 'charge') { const q = Math.min(1, t / .5), j = Math.sin(g * 60) * q * .7; p = pose({ lean: -.24 * q, hx: -8 * q + j, hy: 9 * q, sx: -15 * q, sy: 4, sa: -3.25, sf: 1, two: 1, fx: 14 + 8 * q, bx: -14 - 10 * q, head: .14 }); if (!this.ground) { p.fy = -14; p.by = -20; } k = 20; }
    else if (s === 'dodge') { p = pose({ lean: .92, hx: 2, hy: 15, head: -.5, fx: 27, fy: this.ground ? 0 : -14, bx: -38, by: this.ground ? -3 : -20, sx: -15, sy: 20, sa: 2.95, sf: 1, two: 0, ax: 12, ay: 24 }); k = 34; }
    else if (s === 'parry') { p = this.parryPose(t); k = 58; }
    else if (s === 'duel') { p = Duel.pose(); k = 34; }
    else if (s === 'rend') { p = Guard.pose(); k = 70; }
    else if (s === 'broken') { p = Posture.pose(this, t); k = t < .14 ? 60 : 26; }
    else if (s === 'wall') p = pose({ lean: -.06, hx: 1, sx: 16, sy: -24, sa: -1.15, sf: 1, fx: 14, fy: -26, bx: 4, by: -2, ax: -6, ay: 26, head: -.1 });
    else if (s === 'heal') p = pose({ lean: -.06, head: -.28 * Math.min(1, t * 4), hy: 1, ax: 9, ay: 7, sx: 17, sy: 20 });
    else if (s === 'sit') p = pose({ hy: 24, hx: -3, lean: .16, head: .22, fx: 20, bx: -22, by: -2, sx: 17, sy: 4, sa: -1.45, ax: -6, ay: 30 });
    else if (s === 'hurt') p = pose({ lean: -.5, head: -.3, hx: -4, fx: 18, fy: this.ground ? 0 : -14, bx: -8, by: -6, sx: -6, sy: 14, sa: -2.5, sf: -1, ax: 14, ay: 4 });
    else if (s === 'dead') { const q = ease(clamp(t / .7, 0, 1)); p = pose({ hy: 32 * q, lean: .3 * q, head: .62 * q, fx: 13, bx: -26, by: -2, sx: 20 + q * 8, sy: 18 + q * 60, sa: lerp(-1.4, .06, q), sf: lerp(-1, -.24, q), ax: 14, ay: 30 }); k = 9; }
    else if (s === 'wake') { const q = ease(clamp((t - .5) / 1.3, 0, 1)); p = pose({ hy: 27 * (1 - q), lean: .5 * (1 - q), head: .5 * (1 - q), fx: 14, bx: -20 + q * 10, sx: 16, sy: 16, sa: -1.45 }); }
    else if (!this.ground) { const q = clamp(this.vy / 500, -1, 1); p = q < 0 ? pose({ lean: .14, head: -.08, hy: -2, fx: 12, fy: -22 * -q - 4, bx: -13, by: -2, sx: -12, sy: 20, sa: 2.45, sf: 1, ax: 13, ay: 19 }) : pose({ lean: -.03, head: .12, fx: 11, fy: -8 - 5 * q, bx: -13, by: -15 * q - 2, sx: -13, sy: 12 - 8 * q, sa: 2.65 + q * .35, sf: 1, ax: 18, ay: 8 - 10 * q }); k = 14; }
    else if (Math.abs(this.vx) > 40) {
      const sp = Math.abs(this.vx) / RUN; this.run = (this.run + dt * (this.form === 'angel' ? sp * 1.72 : .9 + sp * 1.55)) % 1; const st = Math.floor(this.run * 2); if (st !== this.lst) { this.lst = st; Snd.s('step'); if (sp > .8) FX.dust(this.x - this.dir * 8, this.y, 1, -this.dir); }
      const ft = q => { q %= 1; if (q < .46) return [lerp(27, -27, q / .46), 0]; const u = (q - .46) / .54; return [lerp(-27, 27, ease(u)), -Math.sin(u * PI) * 17 - (u < .45 ? Math.sin(u / .45 * PI) * 8 : 0)]; }, a = ft(this.run), b = ft(this.run + .5), bob = Math.abs(Math.sin(this.run * TAU));
      p = pose({ lean: .23, head: -.11, hx: 3, hy: 4 - bob * 6, fx: a[0], fy: a[1], bx: b[0], by: b[1], sx: -14 + Math.sin(this.run * TAU) * 2, sy: 21, sa: 2.78 + Math.sin(this.run * TAU * 2) * .035, sf: 1, ax: 12 + Math.sin(this.run * TAU) * 10, ay: 23 - Math.cos(this.run * TAU) * 3 }); k = 24; if (sp < .6 && this.form !== 'angel') { const w = 1 - sp; p.lean = .06; p.head = -.02; p.hy = 1 - bob * 2; p.fx *= .8; p.bx *= .8; p.fy *= .55; p.by *= .55; }
    } else { const b = Math.sin(g * 1.9); p = pose({ hy: .6 + b * .8, lean: -.03 + b * .008, head: .03 - b * .015, sy: 20 + b * .7 }); k = 11; }
    const P = this.P; let da = p.sa - P.sa; if (s !== 'atk') { while (da > PI) { P.sa += TAU; da -= TAU; } while (da < -PI) { P.sa -= TAU; da += TAU; } } else if (t < .03) { while (P.sa - p.sa > PI) P.sa -= TAU; while (P.sa - p.sa < -PI) P.sa += TAU; }
    const q = 1 - Math.exp(-k * dt), o = {}; for (const key in p) o[key] = lerp(P[key], p[key], q); o.two = p.two; if (s === 'atk' && t > .05) o.sa = p.sa; this.P = o; this.wings(dt);
  }
  // the wings answer what she does: folded at rest, thrown wide for a blow or a fall, down for a leap. They also carry her small body up to swing the scythe
  wings(dt) {
    const s = this.state, g = G.time, t = this.t, sp = Math.abs(this.vx) / RUN; let o = .12 + Math.sin(g * 1.3) * .03, b = Math.sin(g * 1.3) * .03, k = 9, lift = 0; this.beat = Math.max(0, (this.beat || 0) - dt);
    if (s === 'atk') { o = 1; const m = this.mv; b = t < m.on[0] ? .32 : t < m.on[1] ? -.3 : .02; k = 20; lift = m.heavy ? 18 : 14; if (t > m.on[1] + .12 && this.ground) { o = .6; lift = 7; } if (this.mid === 'storm') b = Math.sin(t * 26) * .3; }
    else if (s === 'charge') { const q = Math.min(1, t / .5); o = q; b = .35 * q + Math.sin(g * 50) * .012 * q; lift = 9 * q; } else if (s === 'dodge') { o = .02; b = -.12; k = 26; } else if (s === 'wall') { o = .55; b = .15; } else if (s === 'heal' || s === 'sit' || s === 'broken' && t > .16) { o = .02; b = -.05; k = 5; }
    else if (s === 'hurt') { o = .8; b = .25; k = 22; } else if (s === 'dead') { o = .2; b = -.22; k = 3; } else if (s === 'wake') { o = 0; b = -.15; }
    else if (!this.ground) { const q = clamp(this.vy / 600, -1, 1); o = q < 0 ? .72 : .75 + q * .25; b = q < 0 ? -.1 + q * .2 : .1 + q * .22 + Math.sin(g * 15) * .05; k = 13; if (this.wingT > 0) { o = 1; b = Math.cos((.5 - this.wingT) * 13) * .55; k = 30; } else if (this.beat > 0) { b = this.beat > .2 ? .3 : -.42; k = 24; } }
    else if (sp > .15) { o = .16 + sp * .2; b = -.04 + Math.sin(this.run * TAU * 2) * .06; }
    this.wo = damp(this.wo, o, k, dt); this.wb = damp(this.wb, b, k, dt); this.lift = damp(this.lift, lift, 20, dt);
  }
  haloAt() { const q = haloSpot(this, this.rig()); if (typeof Doll !== 'undefined' && Doll.ready()) q[1] += 11; return this.W(q); }
  wingRoot() { return this.W(this.rig().at(-5, -28)); }
  // Her rig. Poses keep the units of the old, taller body and are scaled here, and at(x, y) still takes the old torso coordinates.
  // The scythe is as large as ever: it is kept out of the floor, and her hands take whatever part of the haft they can reach.
  rig(P = this.P) {
    if (this.form === 'angel') return this.rigTall(P);
    const Z = .56, L = this.lift || 0, hip = [P.hx * .6, -25 + P.hy * .5 - L], s = Math.sin(P.lean), c = Math.cos(P.lean), at = (x, y) => [hip[0] + (x * c - y * s) * Z, hip[1] + (x * s + y * c) * Z];
    const ch = at(0, -31), neck = at(1, -37), ha = P.lean * .5 + P.head, hd = [neck[0] + Math.sin(ha) * 12 + .6, neck[1] - Math.cos(ha) * 12.4], shF = at(0, -29), shB = at(-5, -29), f = P.sf, ca = Math.cos(P.sa), sa = Math.sin(P.sa), R = 19;
    const fell = this.state === 'dead', bare = this.noScythe || fell, want = [ch[0] + P.sx * .82, ch[1] + (P.sy + 3) * .82], g = [want[0] + (P.two ? 0 : 7.5 * clamp((.6 - Math.abs(ca)) * 3, 0, 1)), want[1]], near = p => { const u = clamp((p[0] - g[0]) * ca + (p[1] - g[1]) * sa, -54, 34); return [u, g[0] + u * ca, g[1] + u * sa]; };
    const n0 = near(shF), d = Math.hypot(n0[1] - shF[0], n0[2] - shF[1]); if (d > R && !fell) { g[0] -= (n0[1] - shF[0]) * (1 - R / d); g[1] -= (n0[2] - shF[1]) * (1 - R / d); }
    if (this.ground) { let low = -99; for (const q of [[-72, 1], [76, -36], [86, 20], [78, 60], [42, 92], [16, 100]]) low = Math.max(low, g[1] + q[0] * sa + q[1] * f * ca); const m = P.two ? 12 : 1; if (low > m) g[1] -= low - m; }
    const free = [ch[0] + P.ax * .56, ch[1] + P.ay * .56], fit = (sh, p) => { const x = p[0] - sh[0], y = p[1] - sh[1], l = Math.hypot(x, y); return l > R + 1 ? [sh[0] + x / l * (R + 1), sh[1] + y / l * (R + 1)] : p; }; let hF, hB;
    if (bare) { hF = fit(shF, want); hB = fit(shB, P.two ? [want[0] - 4, want[1] + 2] : free); } else { let u = near([shF[0] + 7, shF[1] + 6])[0]; hF = [g[0] + u * ca, g[1] + u * sa]; u += u > 20 ? -9 : 9; hB = P.two ? [g[0] + u * ca, g[1] + u * sa] : fit(shB, free); }
    const fF = [P.fx * LEG, Math.min(-3, P.fy * LEG - 3 - L)], fB = [P.bx * LEG, Math.min(-3, P.by * LEG - 3 - L * .8)], kF = ik([hip[0] + 1, hip[1]], fF, 12, 11.6, -1), kB = ik([hip[0] - 1.5, hip[1]], fB, 12, 11.6, -1), eF = ik(shF, hF.slice(), 10, 10.4, 1), eB = ik(shB, hB.slice(), 10, 10.4, 1);
    return { hip, ch, neck, hd, ha, at, shF, shB, hF, hB, fF, fB, kF, kB, eF, eB, grip: g };
  }
  rigTall(P = this.P) { // the Lycoris Angel form keeps the tall body
    const hip = [P.hx, -53 + P.hy], s = Math.sin(P.lean), c = Math.cos(P.lean), up = (x, y) => [hip[0] + x * c - y * s * -1 * -1, hip[1] + x * s + y * c];
    const at = (x, y) => [hip[0] + x * c - y * s, hip[1] + x * s + y * c]; // y is negative going up the spine
    const ch = at(0, -31), neck = at(1, -37), hd = [neck[0] + Math.sin(P.lean * .5 + P.head) * 13 + 1.5, neck[1] - Math.cos(P.lean * .5 + P.head) * 11.5];
    const grip = [ch[0] + P.sx, ch[1] + 3 + P.sy], shF = at(0, -29), shB = at(-5, -29), off = P.two ? scythePoint(grip[0], grip[1], P.sa, 1, [-24, 0]) : [ch[0] + P.ax, ch[1] + P.ay];
    const fF = [P.fx, P.fy - 4], fB = [P.bx, P.by - 4], g2 = grip.slice(), o2 = off.slice(); const kF = ik(hip, fF, 27, 26, -1), kB = ik([hip[0] - 2, hip[1]], fB, 27, 26, -1), eF = ik(shF, g2, 20, 19.5, 1), eB = ik(shB, o2, 20, 19.5, 1);
    return { hip, ch, neck, hd, ha: P.lean * .5 + P.head, at, shF, shB, hF: g2, hB: o2, fF, fB, kF, kB, eF, eB, grip: g2 };
  }
  W(p) { return [this.x + p[0] * this.dir * GK, this.y + p[1] * GK]; }
  cloth(dt) {
    const R = this.rig(), n = Math.max(1, Math.ceil(dt / .0085)), d = dt / n, w = Math.sin(G.time * 1.3) * 90 + Math.sin(G.time * 3.1) * 50 - 40 * this.dir, hs = Math.sin(R.ha), hc = Math.cos(R.ha), H = (x, y) => this.W([R.hd[0] + x * hc - y * hs, R.hd[1] + x * hs + y * hc]);
    const ha = [[-4, -8], [-7, -6], [-9, -2], [-9, 2], [-7, 5], [-4, 7]], wind = w * .8 - this.vx * 1.5;
    for (let i = 0; i < n; i++) {
      this.hair.forEach((c, j) => { const a = H(...ha[j]); c.step(a[0], a[1], d, wind + Math.sin(G.time * 2.3 + j) * 100, -this.vy * (this.vy > 0 ? 1.1 : .6), this.dir); }); const l = H(-3.4, 4); this.lock.step(l[0], l[1], d, w * .5, -this.vy * .3, this.dir);
      this.cape.forEach((c, j) => { const q = this.W(R.at(-9.6, -4 + j)); c.step(q[0], q[1], d, wind * 1.15 + Math.sin(G.time * 2 + j * 1.8) * 110, -this.vy * .8, this.dir * (.7 + j * .5)); });
      this.tails.forEach((c, j) => { const q = this.W(R.at(-8 + j * 4, 1)); c.step(q[0], q[1], d, wind * .5, -this.vy * .35, this.dir); });
    }
  }
  // ---- drawing
  draw(c) {
    for (const g of this.ghosts) { c.save(); c.globalAlpha = g.a * .5; this.silhouette(c, g); c.restore(); }
    if (this.inv > 0 && this.inv < 2 && this.state !== 'dodge' && this.state !== 'parry' && this.state !== 'dead' && Math.sin(G.time * 42) > .45) c.globalAlpha = .5;
    c.save(); c.translate(this.x, this.y); c.scale(this.dir * (1 + this.sq * .12), 1 - this.sq * .14); const B = BIOME[G.room ? G.room.b : 'crypt'];
    drawAuren(c, this, this.P, this.rig(), this.rim || B.rim); c.restore(); if (!this.noEye) { const R = this.rig(), q = this.W(R.at(8, -22.5)), pu = Math.max(this.pulse, G.gaze); glow(c, q[0], q[1], 26 + pu * 26, RED, .22 + pu * .6); } { const hf = Girl.amt(this, 'haloForm'), wf = Girl.amt(this, 'wingForm'); if (hf > 0) { const q = this.haloAt(); glow(c, q[0], q[1], 36 + this.pulse * 14, RED, hf * (.3 + Math.sin(G.time * 1.7) * .05 + this.pulse * .3)); } if (wf > 0 && (this.state === 'atk' || this.state === 'charge')) { const q = this.wingRoot(); glow(c, q[0] - this.dir * 34, q[1] - 24, 90, RED, .14 * this.wo); } } c.globalAlpha = 1;
    if (this.state === 'atk') this.trail(c);
    if (this.glintT && G.time - this.glintT < .16) { const R = this.rig(), q = (G.time - this.glintT) / .16, tp = this.W(heldPoint(R.grip[0], R.grip[1], this.P.sa, this.P.sf, [52, 62])); glint(c, tp[0], tp[1], 34 * (1 - q) + 6, '#fff', q); glow(c, tp[0], tp[1], 46, [255, 180, 170], 1 - q); }
    if (this.wingT > 0) { this.wingT -= 1 / 60; const q = this.wingRoot(); glow(c, q[0], q[1], 110, this.life && this.life.faint > .02 ? [228, 236, 255] : RED, this.wingT * .7); }
  }
  silhouette(c, g) { c.translate(g.x, g.y); c.scale(g.dir * GK, GK); const R = this.rig(g.P), col = 'rgba(214,20,40,.8)', w = R.at(-5, -28); poly(c, [R.at(-8, -30), R.at(8, -30), [R.kF[0] + 6, R.kF[1] + 7], [R.kB[0] - 5, R.kB[1] + 6]], col); limb(c, R.kF, R.fF, 2.6, 2, col); limb(c, R.kB, R.fB, 2.6, 2, col); ell(c, R.hd[0], R.hd[1], 11.5, 12, col); ribbon(c, [[R.hd[0] - 5, R.hd[1]], [R.hd[0] - 22, R.hd[1] + 8], [R.hd[0] - 42, R.hd[1] + 11]], t => 8 * (1 - t), col); if (Girl.amt(this, 'wingForm') > .5) ribbon(c, [w, [w[0] - 26, w[1] - 14], [w[0] - 92, w[1] + 16]], t => 13 * (1 - t) + 1, col); }
  trail(c) {
    const m = this.mv, t = this.t; if (!m.dmg && this.mid !== 'cast') return; const t0 = this.mid === 'cast' ? .13 : m.on[0], t1 = this.mid === 'cast' ? .22 : m.on[1], span = m.multi ? .12 : .1; if (t < t0 || t > t1 + .13 || this.mid === 'fall') return; const e = Math.min(t, t1), fade = t > t1 ? 1 - (t - t1) / .13 : 1, N = 18, out = [], inn = [], mid = [], long = window.AurenFinal && AurenFinal.on(this); const s0 = Math.max(t0 - .01, e - span);
    for (let i = 0; i <= N; i++) { const P = movePose(m, lerp(s0, e, i / N)), R = this.rig(P), g = R.grip; if (long) { const along = k => this.W(heldPoint(g[0], g[1], P.sa, P.sf, [40 * k, 94 * k])), q = i / N; out.push(along(1.62)); inn.push(along(lerp(1.56, .8, q))); mid.push(along(1.3)); continue; } out.push(this.W(heldPoint(g[0], g[1], P.sa, P.sf, [40, 94]))); const q = i / N; inn.push(this.W(heldPoint(g[0], g[1], P.sa, P.sf, [lerp(50, 58, q), lerp(84, 22, q)]))); mid.push(this.W(heldPoint(g[0], g[1], P.sa, P.sf, [47, lerp(90, 66, q)]))); }
    const shape = (a, b) => { c.beginPath(); a.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = b.length - 1; i >= 0; i--) c.lineTo(b[i][0], b[i][1]); c.closePath(); }, thin = out.map((p, i) => [lerp(p[0], inn[i][0], 1 - fade), lerp(p[1], inn[i][1], 1 - fade)]);
    // a brush loaded with blood: ink edge, crimson body, pale cutting lip, loose bristles trailing behind
    const hot = this.ripNow || this.cad >= 2 || m.heavy, V = window.AurenFinal && AurenFinal.on(this) /* final form: violet, black and white */, a0 = out[0], a1 = out[N], G3 = (...k) => lg(c, a0[0], a0[1], a1[0], a1[1], ...k); c.save(); c.lineJoin = 'round'; c.globalAlpha = Math.min(1, fade * 1.6);
    shape(thin, inn); c.strokeStyle = V ? G3('rgba(10,4,20,0)', 'rgba(10,4,20,.8)', '#0c0516') : G3('rgba(20,2,10,0)', 'rgba(20,2,10,.8)', '#16030b'); c.lineWidth = 6; c.stroke(); c.fillStyle = V ? G3('rgba(40,12,80,0)', hot ? '#5a26a8' : '#43198a', hot ? '#a45cff' : '#8a48ea') : G3('rgba(120,0,16,0)', hot ? '#c4122a' : '#a80f24', hot ? '#ff4a3c' : '#ee2238'); c.fill();
    for (let k = 0; k < 4; k++) { const u = .3 + k * .17, s0 = 2 + k * 3, p = []; for (let i = s0; i <= N; i += 2) p.push([lerp(thin[i][0], inn[i][0], u), lerp(thin[i][1], inn[i][1], u)]); if (p.length > 2) ribbon(c, p, q => .4 + Math.sin(q * PI) * (k % 2 ? 2.4 : 3.4), k % 2 ? V ? '#170a2c' : '#5c0616' : V ? '#d9baff' : hot ? '#ffc09a' : '#ff7a74'); }
    c.globalAlpha = fade; ribbon(c, thin, q => .3 + q * q * (hot ? 7 : 5), V ? G3('rgba(232,220,255,0)', 'rgba(232,220,255,.85)', '#ffffff') : G3('rgba(255,220,210,0)', 'rgba(255,220,210,.8)', '#fffaf4')); c.restore(); glow(c, a1[0], a1[1], 80, V ? [170, 100, 255] : RED, fade * .7);
    if (!V && t < t1 && Math.random() < .9) for (let i = 0; i < (hot ? 4 : 2); i++) { const p = out[N - (Math.random() * 8 | 0)], q = out[N - 9]; FX.add({ k: 'blood', x: p[0], y: p[1], vx: (a1[0] - q[0]) * rnd(2, 5), vy: (a1[1] - q[1]) * rnd(2, 5), g: 900, life: rnd(.2, .5), s: rnd(1, 3) }); }
  }
}
// Her drawing is in model-girl.js
