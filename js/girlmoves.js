'use strict';
// ---------- more life for the girl (2026-12-25): a layer of movement on top of Hero.animate. Pictures only: speed, timing, reach and hit boxes stay as they are ----------
// The poses of the moves stay in h._base; h.P is that pose plus the springs here. h.life holds what js/girldoll.js needs: turn (width of a turn), lid, wing, two (both hands on the haft), pray (a hand on the Eye).
const PULL = [1.5, (o, q, w) => { const k = Math.sin(q * PI); o.lean = .17 * k; o.hx = 7 * k; o.head = .12 * k; o.hy = 2.5 * k; w.slide = 9 * k; }]; // drags the heavy blade a little closer
const GirlMoves = {
  // [stiffness, damping]
  K: { lean: [170, .62], head: [120, .55], hx: [190, .7], hy: [260, .62], sx: [170, .7], sy: [170, .7], sa: [120, .72], fx: [300, .9], fy: [300, .9], bx: [300, .9], by: [300, .9] },
  // small acts while she stands and waits: [seconds, what she does at 0..1]
  ACTS: [
    PULL,
    [2.8, (o, q, w) => { const k = Math.sin(q * PI); o.head = Math.sin(q * TAU) * .32 * k; o.lean = -Math.sin(q * TAU) * .09; o.hx = Math.sin(q * TAU) * 3.4; }], // looks behind her, then ahead
    [2.5, (o, q, w) => { // heaves the scythe up, lets it wheel once over her head, and it falls back to the floor. One flowing move that starts and ends in the way she stands
      const S = (a, b) => { const x = clamp((q - a) / (b - a), 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); }, dip = S(0, .13) * (1 - S(.13, .3)), up = S(.14, .4) * (1 - S(.6, .8)), hit = S(.76, .81) * (1 - S(.82, 1)); w.twirl = q;
      o.hy = 6 * dip - 30 * up + 9 * hit; o.lean = -.1 * dip + .1 * Math.sin((q - .14) / .66 * TAU) * up + .2 * hit; o.hx = -4 * dip + 3 * up; o.head = .1 * dip - .24 * up + .16 * hit; o.fx = 7 * dip + 6 * hit; o.bx = -7 * dip - 7 * hit; o.fy = -13 * up; o.by = -17 * up; /* the wings carry her off the floor */ w.wing = .9 * up + .12 * Math.sin(q * 46) * up + .35 * hit; }],
    PULL,
    [3.2, (o, q, w) => { const k = Math.sin(q * PI); o.head = -.3 * k; o.lean = -.09 * k; o.hy = -2.4 * k; w.wing = .85 * k; w.lid = q > .3 && q < .75 ? 1 : 0; }], // stretches, wings wide, eye shut
    [3.4, (o, q, w) => { const s = Math.sin(q * TAU * 2.5), k = Math.min(1, Math.sin(q * PI) * 2); o.lean = s * .14 * k; o.hx = s * 6.5 * k; o.head = -s * .17 * k; o.hy = -Math.abs(s) * 2.4 * k; o.fy = Math.min(0, -s * 5) * k; o.by = Math.min(0, s * 4) * k; }], // rocks from foot to foot like a child
    PULL,
    [3, (o, q, w) => { const k = Math.min(1, Math.sin(q * PI) * 1.8); o.head = .3 * k; o.lean = .12 * k; o.hy = 3 * k; w.pray = q > .2 && q < .82 ? 1 : 0; }], // looks down at the Eye and touches it
  ],
  foeNear(h) { for (const f of G.foes || []) if (!f.dead && !f.ghost && Math.abs(f.x - h.x) < 430 && Math.abs(f.y - h.y) < 190) return sgn(f.x - h.x) || 1; const b = G.boss; return b && !b.dead && !b.down && Math.abs(b.x - h.x) < 700 ? sgn(b.x - h.x) || 1 : 0; },
  // the weight of the scythe: down on the floor whenever she does not strike with it. Where its point moves over the floor it scratches: sparks, grit, a glowing line and a scraping sound
  scars: [],
  weigh(h, L, w, dt, s, sp, calm) {
    const move = s === 'move', on = move && !w.one && !h.noScythe && !L.wall ? 1 : 0, was = L.drag || 0; L.drag = on ? damp(was, 1, 13, dt) : damp(was, 0, s === 'atk' || s === 'charge' || s === 'dodge' ? 42 : 15, dt); if (on && L.drag > .995) L.drag = 1; if (!on && L.drag < .01) L.drag = 0;
    if (L.slide === undefined) { L.slide = 17; L.air = 0; L.floor = 1.5; L.airA = -2.6; L.far = 0; L.rasp = 0; L.tq = 0; L.tw = 0; }
    const run = clamp(sp / 200, 0, 1), hopS = calm || !h.ground ? 0 : Math.max(0, Math.sin(h.run * TAU * 2)) * 2.6 * run; L.slide = damp(L.slide, lerp(17, -4, run) + w.slide, 9, dt); L.air = damp(L.air, h.ground ? 0 : 1, h.ground ? 24 : 9, dt); L.airA = damp(L.airA, -2.55 - clamp(h.vy / 700, -1, 1) * .42, 7, dt);
    if (w.twirl !== undefined) { if (L.tq < .1 && w.twirl >= .1) L.woosh = 0; L.tq = w.twirl; L.tw = 1; if (!L.woosh && L.tq > .36) { L.woosh = 1; Snd.hiss(240, 900, .55, .13, .9, 'bandpass', 0, .22); } L.big = 1; } else if (L.tw) { L.tw = L.tq > .95 ? 0 : damp(L.tw, 0, 15, dt); if (L.tw < .01) { L.tw = 0; L.big = 0; } }
    const tip = h.tip, x = tip ? h.x + h.dir * (h.life.turn || 1) * tip[0] : 0, back = h.x - h.dir * 58, room = G.room; L.wall = room && move && room.at(Math.floor(back / T), Math.floor((h.y - 14) / T)) === 1; const under = room ? room.at(Math.floor(back / T), Math.floor((h.y + 6) / T)) : 1, hold = under === 1 || under === 2;
    L.floor = damp(L.floor, hold ? 1.5 - hopS : 5, 30, dt); if (!tip || !hold || h !== G.hero) { L.tx = undefined; L.down = false; return; }
    if (!L.down) { L.down = true; if (L.tx === undefined && h.ground) { FX.dust(x, h.y, 3, -h.dir); this.sparks(x, h.y, -h.dir, 4); Snd.tone(150, 62, .13, .1, 'triangle'); Snd.hiss(1900, 500, .07, .07, 1.4); if (L.big && L.tw === 1) { L.big = 0; shake(1.6); this.sparks(x, h.y, h.dir, 5); FX.dust(x, h.y, 5, -h.dir); Snd.tone(90, 38, .22, .16); } } }
    const d = L.tx === undefined ? 0 : x - L.tx; L.tx = x; const v = Math.abs(d) / Math.max(dt, .001); L.rasp -= dt; if (v < 9 || Math.abs(d) > 60 || hopS > 1.7) return;
    const z = sgn(d), k = clamp(v / 260, .12, 1), last = this.scars[this.scars.length - 1]; if (last && last.y === h.y && G.time - last.t < .08 && last.room === room && Math.abs(last.b - (x - d)) < 3 && Math.abs(last.b - last.a) < 26) { last.b = x; last.t = G.time; } else this.scars.push({ a: x - d, b: x, y: h.y, t: G.time, room, j: Math.random() }); if (this.scars.length > 160) this.scars.shift();
    L.far += Math.abs(d); if (L.far > 11) { L.far = 0; if (Math.random() < .35 + k * .5) this.sparks(x, h.y, z, 1 + (k > .7 ? 1 : 0)); if (Math.random() < .3 * k) FX.dust(x, h.y, 1, -z); }
    if (L.rasp <= 0) { L.rasp = .085 + Math.random() * .03; const p = .85 + Math.random() * .3; Snd.hiss((1500 + 1500 * k) * p, (1000 + 900 * k) * p, .15, .022 + .038 * k, 3.2, 'bandpass', 0, .03, .15); if (Math.random() < .22) Snd.tone(2300 * p, 1900 * p, .1, .006 + .006 * k, 'triangle', 0, .4); }
  },
  sparks(x, y, z, n) { for (let i = 0; i < n; i++) { const up = 90 + Math.random() * 250; FX.add({ k: 'spark', x, y: y - 3, vx: z * (40 + Math.random() * 260), vy: -up, g: 900, life: Math.min(.42, up / 470), s: 1 + Math.random() * 1.2, col: [255, 120 + Math.random() * 70, 90] }); } }, // up from the floor, gone before they fall back through it
  drawScars(c) { // a scratch in the floor: hot at first, then a pale cut that fades
    const S = this.scars; while (S.length && (G.time - S[0].t > 3.2 || G.time < S[0].t || S[0].room !== G.room)) S.shift(); if (!S.length) return; c.save(); c.lineCap = 'round';
    for (const q of S) { const e = clamp((G.time - q.t) / 3.2, 0, 1), f = 1 - e, y = q.y + 1 + q.j * 1.4; for (const [w, col] of [[3.4, 'rgba(20,6,14,' + .6 * f + ')'], [1.3, e < .16 ? 'rgba(255,' + Math.round(150 - e * 700) + ',90,' + f + ')' : 'rgba(236,226,232,' + .5 * f + ')']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(q.a, y); c.lineTo(q.b, y); c.stroke(); } } c.restore();
  },
  add(h, dt) {
    const L = h.life || (h.life = { c: {}, v: {}, still: 0, act: 0, at: 0, turn: 1, turnT: 9, land: 9, hard: 0, skid: 9, flip: 9, hop: 9, guard: 0, wing: 0, lid: 0, blink: 2, dir: h.dir, g: h.ground, vy: 0, vx: 0 }), s = h.state, t = G.time, o = {}, w = { slide: 0, spin: 0, wing: 0, lid: 0, one: 0, pray: 0 }, sp = Math.abs(h.vx), move = s === 'move', hot = s === 'atk' || s === 'charge' || s === 'dodge' || s === 'parry';
    for (const k of ['turnT', 'land', 'skid', 'flip', 'hop']) L[k] += dt;
    L.T = t; // what has just happened
    if (h.dir !== L.dir) { L.dir = h.dir; if (move) L.turnT = 0; } if (h.ground && !L.g) { L.land = 0; L.hard = clamp((L.vy - 180) / 700, .15, 1); } if (!h.ground && L.g && h.vy < -120) L.hop = 0; if ((h.wingT || 0) > (L.wt || 0) + .1) L.flip = 0; L.wt = h.wingT || 0; { const f = L.flip; L.faint = f < .85 && !h.ground && !hot ? Math.min(1, f / .07) * (f < .5 ? 1 : 1 - (f - .5) / .35) : damp(L.faint || 0, 0, 16, dt); } // jumping in the air: no spin, white angel wings open behind her nearly see-through (Doll.angel) and her own step aside
    if (h.ground && move && L.vx > 190 && sp < 60 && L.skid > .3) L.skid = 0; L.g = h.ground; L.vy = h.vy; L.vx = Math.max(sp, L.vx - 1400 * dt);
    const calm = move && h.ground && sp < 25 && G.state === 'play' && !G.scene; const foe = move ? this.foeNear(h) : 0; L.guard = damp(L.guard, foe ? 1 : 0, foe ? 7 : 3, dt); const tired = move && h.hp <= Math.max(1, h.maxhp * .25) ? 1 : 0; L.tired = damp(L.tired || 0, tired, 4, dt);
    L.still = calm && !foe && !tired ? L.still + dt : 0; if (!L.still) L.at = 0;
    if (calm) {
      const b = Math.sin(t * 1.9), g = L.guard, d = L.tired; o.hy = b * .5; o.hx = Math.sin(t * .8) * .9; o.head = Math.sin(t * .8 + 1) * .035;
      if (g > .02) { const p = Math.sin(t * 5.2); o.lean = (o.lean || 0) + .15 * g; o.head -= .1 * g; o.hy += (5.5 + p * .8) * g; o.fx = 9 * g; o.bx = -9 * g; o.sx = (-1 + p * .5) * g; o.sy = -3 * g; w.spin += .5 * g; w.wing = .42 * g; } // low and ready
      if (d > .02) { const p = Math.sin(t * 3.4); o.lean = (o.lean || 0) + (.2 + p * .035) * d; o.head += (.2 + p * .06) * d; o.hy += (5 + p * 1.6) * d; w.wing -= .1 * d; if (p > .72) w.lid = 1; } // leans on the scythe and breathes hard
      if (L.still > 2.6) { L.at += dt; const [T0, fn] = this.ACTS[L.act % this.ACTS.length], q = L.at / T0; if (q < 1) { const e = {}; fn(e, q, w); for (const k in e) o[k] = (o[k] || 0) + e[k]; } else if (q > 1 + 2.1 / T0) { L.at = 0; L.act++; } }
      if (In.down && In.down.up) { o.head = -.32; o.lean = -.08; } else if (In.down && In.down.down) { o.head = .34; o.lean = .16; o.hy = 6; }
    } else if (move && h.ground) { // running: the body rolls with every step, and leans into the first ones
      const r = h.run * TAU, k = clamp(sp / 260, 0, 1); o.hx = Math.sin(r * 2) * 1.2 * k; o.lean = Math.sin(r * 2 + .8) * .035 * k + clamp((sp - L.vx + 1) * .0004, -.05, .1); o.head = Math.sin(r * 2 + 2) * .05 * k; o.sy = Math.sin(r * 2 + 1) * 1.6 * k;
    } else if (move) { const q = clamp(h.vy / 600, -1, 1); o.head = q * .1; o.lean = -q * .06; if (q > .1) { o.fx = 5 * q; o.bx = -4 * q; } }
    // short ones, each fading by itself
    const E = (x, T) => x < T ? 1 - x / T : 0, land = E(L.land, .26 + L.hard * .16), skid = E(L.skid, .34), hop = E(L.hop, .2);
    if (land && !hot) { const k = land * land * L.hard; o.hy = (o.hy || 0) + 22 * k; o.lean = (o.lean || 0) + .3 * k; o.head = (o.head || 0) + .16 * k; o.fx = (o.fx || 0) + 8 * k; o.bx = (o.bx || 0) - 8 * k; w.wing += .6 * k; }
    if (skid && move) { o.lean = (o.lean || 0) - .3 * skid; o.hx = (o.hx || 0) - 5 * skid; o.hy = (o.hy || 0) + 4 * skid; o.fx = (o.fx || 0) + 15 * skid; o.head = (o.head || 0) + .14 * skid; w.wing += .3 * skid; if (L.skid < .1) FX.dust(h.x + h.dir * 12, h.y, 1, h.dir); }
    if (hop && !hot) { o.hy = (o.hy || 0) - 4 * hop; o.lean = (o.lean || 0) - .1 * hop; o.head = (o.head || 0) - .16 * hop; o.by = (o.by || 0) + 5 * hop; }
    if (s === 'heal') { const b = Math.sin(t * 3); o.hy = 11 + b * .8; o.fx = 5; o.bx = -9; o.lean = .1; o.head = .3 + b * .02; w.pray = 1; w.lid = 1; w.wing = .5 + b * .06; } // kneels, a hand on the Eye, wings round her
    else if (s === 'sit') { const b = Math.sin(t * 1.3); o.head = .07 * b + .05; o.lean = .03 * b; o.hy = b * .7; w.lid = t % 9 > 4 ? 1 : 0; w.wing = .12 + .05 * b; }
    else if (s === 'hurt') { o.hx = Math.sin(t * 70) * 1.6; o.head = -.12; w.lid = 1; } else if (s === 'dead') w.lid = 1; else if (s === 'charge') { o.head = -.08; w.wing = .1; } else if (s === 'parry') w.wing = h.pwon > 1 ? 1.5 : h.pwon ? .6 : .2; else if (s === 'atk') { const m = h.mv, a = m ? clamp((h.t - m.on[0]) / .12, 0, 1) - clamp((h.t - m.on[1]) / .2, 0, 1) : 0; o.head = -.14 * a; }
    for (const k in this.K) { const [K0, z] = this.K[k], D = 2 * z * Math.sqrt(K0), n = Math.ceil(dt / .008), d = dt / n, to = o[k] || 0; let c = L.c[k] || 0, v = L.v[k] || 0; if ((s === 'atk' || s === 'charge' || s === 'parry') && (k === 'sx' || k === 'sy' || k === 'sa' || k === 'lean' || k === 'hx' || k === 'hy')) { c *= Math.exp(-dt * 26); v = 0; } else for (let i = 0; i < n; i++) { v += ((to - c) * K0 - v * D) * d; c += v * d; } L.c[k] = c; L.v[k] = v; }
    // a quick turn on the heel
    let turn = 1; if (L.turnT < .15 && move) { const q = L.turnT / .15; turn = -Math.cos(q * PI); } L.turn = Math.abs(turn) < .14 ? .14 * (turn < 0 ? -1 : 1) : turn;
    L.wing = damp(L.wing, w.wing, 9, dt); L.blink -= dt; if (L.blink < -.13) L.blink = 1.6 + (Math.sin(t * 77) * .5 + .5) * 3.4; L.lid = damp(L.lid, w.lid || L.blink < 0 ? 1 : 0, 38, dt); L.pray = damp(L.pray || 0, w.pray, 10, dt); L.one = w.one;
    this.weigh(h, L, w, dt, s, sp, calm);
    const P = Object.assign({}, h._base); for (const k in this.K) P[k] = (P[k] || 0) + (L.c[k] || 0); if (!hot) P.sa += w.spin; return P;
  },
};
{ const an = Hero.prototype.animate; Hero.prototype.animate = function (dt) { if (this.form === 'angel' || !Doll.ready()) return an.apply(this, arguments); if (this._base && this.P === this._shown) this.P = this._base; an.apply(this, arguments); this._base = this.P; if (this.noLife) return; this._shown = this.P = GirlMoves.add(this, dt); }; }
{ const dr = Hero.prototype.draw; Hero.prototype.draw = function (c) { if (this === G.hero && GirlMoves.scars.length && this.form !== 'angel') GirlMoves.drawScars(c); return dr.apply(this, arguments); }; }
