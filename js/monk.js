'use strict';
// ---------- THE LANTERN MONK: a mini boss of Lycoris, in The Far Side of Sleep (xy25) ----------
// A Boss like the great ones (gates, card, life bar, flags.boss_lantern), but not one of the seven: nothing in the story waits for him. Body: ACTORART.lantern + BOSSACT.lantern.
{
  const ID = 'lantern', PALE = [176, 206, 255], WRATH = [255, 74, 84], ROOM = 'xy25';
  BOSS_INFO[ID] = { name: 'The Lantern Monk', title: 'Who Walks the Sleepless Home', say: ['"This is as far as the lanterns go, child."', '"Set down the scythe. Or I will have to put you out."'], end: '"Carry it a while, then... It is only heavy in the dark."' };
  const gr0 = grant; grant = function (id) { if (id) gr0(id); };
  const lampAt = f => { const L = f.lampAt || [44, -112]; return [f.x + L[0] * f.dir, f.y + L[1]]; };
  const drift = (f, n, col) => { for (let i = 0; i < n; i++) FX.add({ k: 'mote', x: f.x + rnd(-46, 46), y: f.y - rnd(10, 200), vx: rnd(-50, 50), vy: -rnd(10, 60), life: rnd(.5, 1.1), s: rnd(2, 4), col: col || f.col }); };
  const fadeOut = function* (f, t = .34) { f.m = 'vanish'; f.ghost = true; f.vx = 0; Snd.s('wing', .5); drift(f, 26); yield* f.wait(t, (dt, q) => { f.alpha = 1 - q; if (Math.random() < .5) drift(f, 1); }); f.alpha = 0; };
  const fadeIn = function* (f, t, m) { f.m = m; f.q = 0; f.face(); drift(f, 18); yield* f.wait(t, (dt, q) => { f.alpha = Math.min(1, q * 1.6); }); f.alpha = 1; f.ghost = false; };
  // a small lamp of his: it rests in the air a while, then goes for her. The scythe can cut it
  const wisp = (f, a, wait, col) => { const o = shoot(f.x, f.y - 110, 0, 0, { r: 13, col, life: wait + 2.4, wall: false, quiet: 1 }); o.up = (s, dt) => { if (s.t < wait) { if (f.dead || f.down) { s.gone = true; return; } const R = 40 + 74 * Math.min(1, s.t / .5), q = a + s.t * 1.9; s.x = f.x + Math.cos(q) * R; s.y = f.y - 128 + Math.sin(q) * R * .72; s.vx = s.vy = 0; } else { if (!s.off) { s.off = 1; const h = G.hero, g = Math.atan2(h.y - 48 - s.y, h.x - s.x); s.vx = Math.cos(g) * 470; s.vy = Math.sin(g) * 470; Snd.s('shot', .7); } s.x += s.vx * dt; s.y += s.vy * dt; const y1 = G.room.h * T - FLOOR * T; if (s.y > y1) s.gone = true; if (overlap({ x0: s.x - 11, x1: s.x + 11, y0: s.y - 11, y1: s.y + 11 }, heroBox())) { if (G.hero.hurt(1, sgn(s.vx || 1), { shot: s }) !== false) s.gone = true; } } }; const d0 = o.draw; o.draw = function (c) { lamp(c, o.x, o.y, .42, o.col, 1); if (d0) d0.call(o, c); }; return o; };
  // the painted lantern itself, wherever a light of his hangs
  const lamp = (c, x, y, k, col, a, tilt = 0) => { const S = Actors.A[ID], p = S && S.by && S.by.lamp; c.save(); c.globalAlpha *= a; if (!NOGLOW) glow(c, x, y, 120 * k + 40, col, .75); c.translate(x, y); c.rotate(tilt); if (p && p.im.complete && p.im.naturalWidth) { const h = 74 * k / .6 * .9, w = h * p.w / p.h; c.drawImage(p.im, -w / 2, -h * .55, w, h); } else ell(c, 0, 0, 12 * k * 2, 15 * k * 2, rgb(col, .9), OI, 1.4); c.restore(); };
  // the lights go out: only she and his lanterns can be seen. Two of the three lanterns are empty; the true one swings
  let night = null; const gloom = f => {
    const o = { x: f.x, y: f.y, r: 1, t: 0, life: 99, k: 0, lamps: [], f, up(s, dt) { if (f.m === 'stun' || f.down || f.dead || !f.dark) s.end = 1; s.k = clamp(s.k + (s.end ? -1.8 : 1.7) * dt, 0, 1); if (s.end && s.k <= 0) { s.gone = true; f.dark = 0; } },
      draw(c) {
        const W = VW / 4, H = VH / 4, n = night || (night = mkCanvas(W, H)), g = n.getContext('2d'), X = G.cam.x, Y = G.cam.y, hole = (x, y, r, a) => { const q = g.createRadialGradient((x - X) / 4, (y - Y) / 4, 2, (x - X) / 4, (y - Y) / 4, r / 4); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(.5, `rgba(0,0,0,${a * .75})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); };
        g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(7,3,16,.93)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; hole(G.hero.x, G.hero.y - 50, 190, 1); for (const l of o.lamps) hole(l.x, l.y, 150 * l.a, .85); if (f.alpha > .3) hole(f.x, f.y - 90, 210, f.alpha); for (const s of G.shots) if (s !== o && s.r) hole(s.x, s.y - 20, 100, .7);
        c.save(); c.globalAlpha = o.k; c.imageSmoothingEnabled = true; c.drawImage(n, X - 4, Y - 4, VW + 8, VH + 8); c.restore(); for (const l of o.lamps) lamp(c, l.x, l.y, .62, f.col, l.a * o.k, l.real ? Math.sin(G.time * 5.5) * .34 : 0);
      } }; G.shots.push(o); return o; };

  BOSSES[ID] = SPEC[ID] = {
    w: 62, h: 176, hp: 1250, poise: 200, tears: 320, big: 420, col: PALE, music: 'boss_hunt',
    draw(c, f) { // only his face in the dialogue box: the painted parts as they lie, close up (in the fight js/actors.js draws him)
      const A = window.ACTORART && ACTORART[ID], S = Actors.art(ID) && Actors.A[ID]; if (!A || !S || !S.by) { ell(c, 0, -90, 30, 90, '#d8d2dc', OI, 2); return; }
      c.save(); c.translate(8, -146); c.scale(1.35, 1.35); c.translate(-4, 160); for (const n of ['smokeL', 'smokeR', 'body', 'armF', 'head']) { const p = A.pieces.find(q => q.n === n), i = S.by[n] && S.by[n].im; if (p && i && i.complete && i.naturalWidth) c.drawImage(i, (p.x - A.foot[0] / 10 * p.W) / A.px, (p.y - A.foot[1] / 10 * p.H) / A.px, p.w / A.px, p.h / A.px); } c.restore(); },
    *ai(f) {
      const p2 = f.phase > 1, [A, B] = arena(), h = G.hero; f.alpha = 1; f.ghost = false;
      yield* f.mode('walk', rnd(.35, .75), () => { f.face(); f.vx = f.dir * (Math.abs(f.hd) > 230 ? 170 : Math.abs(f.hd) < 110 ? -120 : 0); }); f.vx = 0; f.face(); const far = Math.abs(f.hd) > 280;
      f.since = (f.since || 0) + 1;
      switch (f.force || (p2 && f.since > 5 ? (f.since = 0, f.last = 'dark') : pickMove(f, [['staff', far ? .8 : 2.2], ['toll', 1.3], ['lights', far ? 2 : 1.2], ['step', 1.5], ['wisps', p2 ? 1.6 : .8]]))) {
        // the staff: down, up, and in the second half a thrust after it
        case 'staff': {
          f.tell(30, -190); yield* f.mode('wSweep', .5); f.vx = f.dir * (far ? 820 : 430); Snd.s('slash', .75); yield* f.mode('sweep', .2, () => f.strike([6, -170, 172, -8])); f.vx = 0; FX.dust(f.x + f.dir * 130, f.floor, 8); shake(3);
          yield* f.mode('wFan', .28); f.face(); f.vx = f.dir * 360; Snd.s('slash2', .8); yield* f.mode('fan', .2, () => f.strike([0, -220, 150, -30])); f.vx = 0;
          if (p2 || Math.random() < .35) { f.face(); f.tell(60, -100); yield* f.mode('wThrust', .36); f.vx = f.dir * 860; Snd.s('slash2', .9); yield* f.mode('thrust', .2, () => f.strike([10, -118, 196, -64])); f.vx = 0; }
          yield* f.mode('rest', .85); break;
        }
        // the foot of the staff on the floor: one ring to dash through, two waves to jump
        case 'toll': {
          f.tell(20, -200); yield* f.mode('wToll', .68); for (let i = 0; i < (p2 ? 2 : 1); i++) { if (i) yield* f.mode('wToll', .42); Snd.s('bell', .8); Snd.s('slam'); shake(9); FX.dust(f.x + f.dir * 40, f.floor, 16); FX.ring(f.x + f.dir * 40, f.floor, 90, f.col, .35, 6); G.shots.push(waveShot(f.x, f.floor - 90, 360, f.col)); for (const d of [-1, 1]) G.shots.push(floorWave(f.x + d * 46, f.floor, d, p2 ? 440 : 380, f.col)); yield* f.mode('toll', .34); }
          yield* f.mode('rest', .95); break;
        }
        // the procession: lamplight walks along the floor towards her
        case 'lights': {
          f.tell(40, -170); yield* f.mode('wRaise', .6); Snd.s('bell', .5); const d = f.dir, n = 9; for (let i = 0; i < n; i++) { const x = f.x + d * (92 + i * 92); if (x < A || x > B) break; G.shots.push(eruption(x, f.col, .5 + i * .12, 'light', 170, 25)); }
          yield* f.mode('raise', .8); if (p2) { const s = d > 0 ? B : A; for (let i = 0; i < 8; i++) { const x = s - d * (30 + i * 92); if (x < A || x > B) break; G.shots.push(eruption(x, f.col, .55 + i * .12, 'light', 170, 25)); } Snd.s('bell', .6); yield* f.mode('raise', .9); }
          yield* f.mode('rest', .75); break;
        }
        // smoke: gone here, and falling on her there
        case 'step': {
          f.tell(0, -120); for (let i = 0; i < (p2 ? 2 : 1); i++) {
            yield* fadeOut(f); if (i) { const side = h.x > (A + B) / 2 ? -1 : 1; f.x = inArena(h.x + side * 150); f.y = f.floor; f.face(); f.tell(30, -190); yield* fadeIn(f, .42, 'wSweep'); f.vx = f.dir * 380; Snd.s('slash', .8); yield* f.mode('sweep', .2, () => f.strike([6, -170, 172, -8])); f.vx = 0; break; }
            f.noclip = true; f.x = inArena(h.x); f.y = f.floor - 250; f.vx = f.vy = 0; f.tell(0, -40); f.m = 'wDive'; yield* f.wait(.44, (dt, q) => { f.q = q; f.vy = 0; f.y = f.floor - 250; f.alpha = Math.min(1, q * 2); if (q < .55) f.x = damp(f.x, inArena(h.x), 9, dt); }); f.ghost = false; f.m = 'dive'; Snd.s('slash2', .7); yield* glide(f, f.x, f.floor, .16, () => f.strike([-46, -80, 46, 10])); slamAt(f.x, f.floor, 104, f.col); if (p2) for (const d of [-1, 1]) G.shots.push(floorWave(f.x + d * 40, f.floor, d, 400, f.col)); yield* f.mode('land', .5);
          }
          yield* f.mode('rest', .75); break;
        }
        // little lamps that wait round him and go one after the other
        case 'wisps': {
          f.tell(40, -190); yield* f.mode('wRaise', .5); const n = p2 ? 6 : 4; for (let i = 0; i < n; i++) wisp(f, i / n * TAU, 1 + i * .34, f.col); Snd.s('bell', .4); yield* f.mode('raise', .7); yield* f.mode('walk', .34 * n, () => { f.face(); f.vx = f.dir * (Math.abs(f.hd) > 260 ? 90 : -60); }); f.vx = 0; yield* f.mode('rest', .8); break;
        }
        // the lights go out. Three lanterns, one of them held: the one that swings
        case 'dark': {
          f.tell(40, -190); yield* f.mode('wRaise', .6); Snd.s('scream', .5); f.dark = 1; const N = gloom(f); yield* f.mode('raise', .3); yield* fadeOut(f, .5);
          for (let r = 0; r < 3; r++) {
            const spots = [], real = Math.floor(Math.random() * 3); for (let i = 0; i < 3; i++) { let x = A + (B - A) * (.14 + .36 * i) + rnd(-50, 50); if (Math.abs(x - h.x) < 170) x += x < h.x ? -(170 - h.x + x) : 170 - x + h.x; spots.push(clamp(x, A + 20, B - 20)); }
            N.lamps = spots.map((x, i) => ({ x, y: f.floor - 118, a: 0, real: i === real })); f.x = spots[real]; f.y = f.floor; f.face(); f.m = 'vigil'; Snd.s('bell', .35); yield* f.wait(r ? .8 : 1.05, dt => { for (const l of N.lamps) l.a = Math.min(1, l.a + dt * 3); });
            f.face(); N.lamps = N.lamps.filter(l => l.real); f.tell(50, -100); yield* fadeIn(f, .34, 'wThrust'); N.lamps = []; f.vx = f.dir * 1050; Snd.s('slash2', .9); yield* f.mode('thrust', .26, () => f.strike([10, -118, 196, -64])); f.vx = 0; yield* f.mode('rest', .5); if (r < 2) yield* fadeOut(f, .3);
          }
          f.dark = 0; yield* f.mode('rest', 1.5); break;
        }
      }
    },
    // the end: down on one knee, the lantern set on the floor, the smoke leaves him
    *fall(f) { f.dark = 0; f.alpha = 1; f.noclip = false; f.y = Math.min(f.y, f.floor); let e = 0, k = 0; while (e < 3.4) { const dt = yield; e += dt; k -= dt; f.q = Math.min(1, e / 1.3); f.y = Math.min(f.floor, f.y + 500 * dt); f.vx = f.vy = 0; if (k <= 0) { k = .09; drift(f, e > 1.6 ? 5 : 2, e < 1.4 ? f.col : PALE); if (Math.random() < .4) FX.petals(f.x + rnd(-40, 40), f.y - rnd(20, 150), 1); } f.lampK = clamp(1 - (e - 1.2) / 1.6, 0, 1); f.alpha = 1 - clamp((e - 2.3) / 1, 0, 1); } f.finish(); },
  };
  const sb0 = spawnBoss; spawnBoss = function (id, x, y) { const b = sb0(id, x, y); if (id !== ID) return b; b.col = PALE; b.ai = (function* () { while (true) { b.m = 'vigil'; b.face(); yield; } })(); const r0 = b.rage; b.rage = function* () { b.alpha = 1; b.col = WRATH; b.since = 9; yield* r0.call(b); }; return b; };
  // he stands alone at the end of his road, and nowhere else
  for (const R of Object.values(ROOMS)) if (R.F && R.F.some(q => q[0] === 'lanternmonk')) R.F = R.F.filter(q => q[0] !== 'lanternmonk');
  if (window.NEWFOES) for (const k in NEWFOES) NEWFOES[k] = NEWFOES[k].filter(q => q[0] !== 'lanternmonk');
  const R = ROOMS[ROOM]; R.F = []; for (const o of R.O || []) if (o[0] === 'lore') o[1] = 38; /* the old stone waits behind him */ (R.O = R.O || []).push(['boss', 29, 18, ID]);
}

// how he moves. F: the arm with the staff, B: the arm with the lantern (- lifts forward, + swings back). w turns the staff in his hand
BOSSACT.lantern = {
  room: { from: 1, hi: '#fffdf8', mid: '#f6eaea', low: '#b094b8', rim: '#e8dcff' }, line: 1.9, wash: .42, gown: true, gait: /^walk$/,
  loose: (v, S) => clamp((v[1] - S.P[1]) / -S.P[1], 0, 1) * .3 + clamp((Math.abs(v[0] - S.P[0]) - 40) / 80, 0, .5),
  idle: { F: [-.1, -.1, 0], B: [-.75, -.5, 0] }, walk: { tb: .05, F: [-.12, -.1, 0], B: [-.8, -.45, 0] },
  vigil: { tb: .1, hd: .16, F: [-.05, -.05, 0], B: [-.35, -.55, 0] },
  wSweep: [[0, {}], [.7, { px: -16, py: 8, tb: -.2, hd: .12, F: [-2.4, -.5, 0], w: -.7, B: [-.9, -.45, 0], fb: [-18, 0] }], [1, { px: -20, py: 10, tb: -.24, hd: .14, F: [-2.55, -.55, 0], w: -.85, B: [-1.0, -.4, 0], fb: [-20, 0] }]],
  sweep: [[0, { px: 22, py: 16, tb: .34, hd: -.2, F: [-1.05, -.15, 0], w: .15, B: [1.15, -.2, 0], ff: [34, 0], fb: [-14, 0] }], [1, { px: 26, py: 22, tb: .42, hd: -.24, F: [-.75, -.1, 0], w: .2, B: [1.3, -.2, 0], ff: [36, 0], fb: [-14, 0] }]],
  wFan: [[0, { px: 18, py: 22, tb: .36, F: [-.5, -.1, 0], w: .3 }], [1, { px: -8, py: 26, tb: .26, hd: -.1, F: [.75, .1, 0], w: .45, B: [-.5, -.7, 0], fb: [-22, 0] }]],
  fan: [[0, { px: 18, py: 2, tb: -.1, hd: -.05, F: [-1.7, -.3, 0], w: -.2, B: [1.0, -.3, 0], ff: [28, 0] }], [1, { px: 20, py: -4, tb: -.24, hd: -.1, F: [-2.3, -.4, 0], w: -.4, B: [1.15, -.3, 0], ff: [30, 0] }]],
  wThrust: [[0, {}], [1, { px: -26, py: 18, tb: -.1, hd: .1, F: [.85, -1.35, 0], w: -.5, B: [-.9, -.5, 0], fb: [-28, 0] }]],
  thrust: [[0, { px: 36, py: 18, tb: .38, hd: -.3, F: [-1.35, .1, 0], w: .1, B: [1.25, -.2, 0], ff: [48, 0], fb: [-22, 0] }], [1, { px: 40, py: 20, tb: .4, hd: -.3, F: [-1.4, .1, 0], w: .15, B: [1.35, -.2, 0], ff: [48, 0], fb: [-22, 0] }]],
  wToll: [[0, {}], [.8, { py: -6, tb: -.14, hd: .16, F: [-1.7, -.5, 0], w: 2.7, B: [-1.2, -.4, 0] }], [1, { py: -8, tb: -.16, hd: .18, F: [-1.8, -.5, 0], w: 2.85, B: [-1.3, -.4, 0] }]],
  toll: { px: 8, py: 16, tb: .2, hd: .1, F: [-.85, -.55, 0], w: 1.75, B: [-1.6, -.5, 0], ff: [16, 0] },
  wRaise: [[0, {}], [.4, { py: 14, tb: .16, hd: .14, B: [-.5, -.5, 0] }], [1, { py: -6, tb: -.2, hd: -.2, B: [-1.5, -.2, 0], F: [.25, -.1, 0], ff: [10, 0] }]],
  raise: { py: -8, tb: -.22, hd: -.24, B: [-1.6, -.2, 0], F: [.3, -.1, 0], ff: [10, 0] },
  vanish: { py: 10, tb: .16, hd: .24, F: [-.3, -.7, 0], B: [-.4, -1.0, 0] },
  wDive: { py: -6, tb: -.16, hd: .3, F: [-2.0, -.35, 0], w: 3.0, B: [-1.5, -.2, 0] },
  dive: { py: 10, tb: .26, hd: .1, F: [-.9, -.3, 0], w: 1.8, B: [1.5, -.1, 0] },
  land: [[0, { py: 44, tb: .36, hd: .1, F: [-.8, -.4, 0], w: 1.75, B: [-1.1, -.2, 0], ff: [22, 0], fb: [-22, 0] }], [1, { py: 14, tb: .14, F: [-.3, -.2, 0], w: .6, B: [-.8, -.4, 0] }]],
  rest: [[0, { px: 6, py: 18, tb: .24, hd: .2, F: [-.2, -.1, 0], B: [-.4, -.4, 0] }], [1, { py: 2, tb: .05, F: [-.1, -.1, 0], B: [-.7, -.5, 0] }]],
  stun: { px: -4, py: 40, tb: .42, hd: .36, F: [-.35, -.2, 0], B: [-.8, -.3, 0] },
  roar: [[0, { py: 18, tb: .24, hd: .3, F: [-.2, -.2, 0], B: [-.5, -.5, 0] }], [.35, { py: -10, tb: -.24, hd: -.3, F: [.6, -.3, 0], B: [-1.6, -.2, 0], ff: [12, 0] }], [1, { py: -10, tb: -.26, hd: -.32, F: [.65, -.3, 0], B: [-1.7, -.2, 0], ff: [12, 0] }]],
  fallen: [[0, { px: -8, py: 4, tb: -.22, hd: -.3, F: [-.8, -.3, 0], B: [-.4, -.4, 0] }], [.45, { px: 4, py: 42, tb: .28, hd: .3, F: [-.6, -.4, 0], w: .6, B: [-1.0, -.3, 0] }], [1, { px: 6, py: 58, tb: .4, hd: .46, F: [-.7, -.5, 0], w: .7, B: [-1.3, -.15, 0] }]],
  live(f, s, m) { const t = G.time; if (m === 'walk' || m === 'idle' || m === 'vigil') return { F: [Math.sin(t * 1.5) * .04, Math.sin(t * 1.5 - .7) * .05, 0], B: [Math.sin(t * 1.4 + 1) * .06, Math.sin(t * 1.4 + .3) * .09, 0], hd: Math.sin(t * 1.1) * .03 }; if (m === 'raise' || m === 'roar') return { B: [Math.sin(t * 9) * .06, Math.sin(t * 9 - .8) * .08, 0] }; if (m === 'stun') return { tb: Math.sin(t * 4) * .03, py: Math.sin(t * 4) * 2 }; },
  // his lantern lights him and everything near it
  light(c, f, s, R, S) { const r = R.armB; if (!r) return; const p = S.by.lamp, o = r.J[r.J.length - 1], k = f.lampK === undefined ? 1 : f.lampK, y = o[1] + (p ? p.drop || 40 : 40); f.lampAt = [o[0], y]; if (k <= 0) return; const fl = .82 + Math.sin(G.time * 7) * .06 + Math.sin(G.time * 17) * .04, up = /^(w?[rR]aise|roar|dark)/.test(f.m) ? 1.5 : 1; glow(c, o[0], y, 78 * up, f.col, .5 * k * fl); glow(c, o[0], y, 190 * up, f.col, .2 * k * fl); },
};
