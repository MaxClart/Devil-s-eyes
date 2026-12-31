'use strict';
// ---------- THE NEW BROOD: seventy creatures, six or seven to a zone ----------
// Every creature = its body and numbers, how it keeps its distance, and the blows it picks from. Each blow is told before it lands.
{
  const near = (sp, d, t = 2.4) => function* (f) { let e = 0; f.m = 'walk'; while ((Math.abs(f.hd) > d || e < .25) && e < t) { const dt = yield; e += dt; f.face(); f.vx = f.ground && f.edge() ? 0 : f.dir * (Math.abs(f.hd) > d ? sp : 0); } f.vx = 0; };
  const apart = (sp, a, b, t = 1.3) => function* (f) { let e = 0; f.m = 'walk'; const T1 = rnd(t * .5, t); while (e < T1) { const dt = yield; e += dt; f.face(); const d = Math.abs(f.hd), v = d < a ? -sp : d > b ? sp * .8 : 0; f.vx = f.edge(sgn(v * f.dir)) ? 0 : f.dir * v; } f.vx = 0; };
  const round = (ox, oy, t = 1.5) => function* (f) { f.m = 'idle'; yield* hover(f, rnd(t * .7, t * 1.3), ox, oy); };
  const still = t => function* (f) { yield* f.mode('idle', rnd(t * .6, t * 1.3), () => { f.vx = 0; f.face(); }); };
  const wave = (f, d, sp, col) => G.shots.push(floorWave(f.x + d * 40, f.y, d, sp, col || f.col));
  const shot = (f, x, y, a, sp, o = {}) => shoot(f.x + f.dir * x, f.y + y, Math.cos(a) * sp, Math.sin(a) * sp, { r: 9, col: f.col, ...o });
  const aim = (f, x, y) => Math.atan2(G.hero.y - 46 - f.y - y, G.hero.x - f.x - f.dir * x);
  // the blows. h: height of the body
  const B = {
    cut: (R, w = .45, sp = 260, rest = .8) => function* (f) { const h = f.h; f.tell(R * .3, -h * .8); yield* f.mode('wind', w, brake(f)); f.vx = f.edge() ? 0 : f.dir * sp; Snd.s('slash', .7); yield* f.mode('atk', .18, () => { if (f.edge()) f.vx = 0; f.strike([0, -h, R, -4]); }); yield* f.mode('rest', rest, brake(f)); },
    twice: (R, w = .4, sp = 300, rest = 1) => function* (f) { const h = f.h; for (let i = 0; i < 2; i++) { f.face(); if (!i) f.tell(R * .3, -h * .8); yield* f.mode(i ? 'wind2' : 'wind', i ? w * .55 : w, brake(f)); f.vx = f.edge() ? 0 : f.dir * sp; Snd.s(i ? 'slash2' : 'slash', .7); yield* f.mode('atk', .16, () => { if (f.edge()) f.vx = 0; f.strike([0, -h, R + i * 12, -4]); }); } yield* f.mode('rest', rest, brake(f)); },
    thrust: (R, w = .55, rest = .9) => function* (f) { const h = f.h; f.tell(R * .5, -h * .55); yield* f.mode('wind', w, brake(f)); f.vx = f.edge() ? 0 : f.dir * 420; Snd.s('slash2', .8); yield* f.mode('thrust', .2, () => { if (f.edge()) f.vx = 0; f.strike([10, -h * .68, R, -h * .34]); }); yield* f.mode('rest', rest, brake(f)); },
    smash: (R, w = .75, sp = 330, rest = 1.1) => function* (f) { const h = f.h; f.tell(R * .5, -h); yield* f.mode('wind', w, brake(f)); Snd.s('slam'); shake(6); FX.dust(f.x + f.dir * R * .6, f.y, 12); wave(f, 1, sp); wave(f, -1, sp); yield* f.mode('atk', .18, () => f.strike([0, -h, R, 0])); yield* f.mode('rest', rest, brake(f)); },
    leap: (R, w = .42, up = -380, rest = .8) => function* (f) { f.tell(10, -f.h); yield* f.mode('wind', w, brake(f)); hop(f, f.dir * clamp(Math.abs(f.hd) * 1.8, 160, 560), up); Snd.s('wing', .6); f.m = 'air'; let hit = 0; yield* landed(f, () => { if (!hit && f.vy > -120) hit = f.strike([-R * .4, -f.h, R, 0]) ? 1 : 0; }); f.vx = 0; Snd.s('land'); FX.dust(f.x, f.y, 6); yield* f.mode('rest', rest, brake(f)); },
    charge: (sp = 420, w = .6, t = 1.2, rest = 1.1) => function* (f) { f.tell(f.w * .5, -f.h * .6); yield* f.mode('wind', w, brake(f)); f.hitX = 0; Snd.s('heavy', .7); let e = 0, hit = 0; f.m = 'charge'; while (e < t) { const dt = yield; e += dt; if (f.ground && f.edge()) break; f.vx = f.dir * sp; if (Math.random() < .3) FX.dust(f.x, f.y, 1); if (!hit) hit = f.strike([0, -f.h * .9, f.w * .8, -2]) ? 1 : 0; if (f.hitX === f.dir) { Snd.s('slam', .8); shake(4); f.vx = 0; yield* f.mode('stun', .9); return; } } f.vx = 0; yield* f.mode('rest', rest, brake(f)); },
    toss: (n = 1, o = {}, w = .55, rest = .9) => function* (f) { f.tell(12, -f.h * .8); yield* f.mode('wind', w, brake(f)); for (let i = 0; i < n; i++) { f.face(); Snd.s('shot', .7); lob(f, 14, -f.h * .8, { r: 11, col: f.col, tt: .8 + i * .18, ...o }); yield* f.mode('atk', .2, brake(f)); } yield* f.mode('rest', rest, brake(f)); },
    fan: (n = 3, sp = 300, gap = .24, w = .6, rest = 1) => function* (f) { f.tell(20, -f.h * .6); yield* f.mode('wind', w, brake(f)); f.face(); const a = aim(f, 16, -f.h * .6); for (let i = 0; i < n; i++) shot(f, 16, -f.h * .6, a + (i - (n - 1) / 2) * gap, sp); yield* f.mode('atk', .25, brake(f)); yield* f.mode('rest', rest, brake(f)); },
    volley: (n = 3, sp = 380, w = .6, rest = 1.1) => function* (f) { f.tell(26, -f.h * .6); yield* f.mode('wind', w, brake(f)); for (let i = 0; i < n; i++) { f.face(); shot(f, 22, -f.h * .6, aim(f, 22, -f.h * .6), sp); yield* f.mode('atk', .19, brake(f)); } yield* f.mode('rest', rest, brake(f)); },
    burst: (n = 8, sp = 220, w = .7, rest = 1.2) => function* (f) { f.tell(0, -f.h); yield* f.mode('wind', w, brake(f)); const a = rnd(6.28); for (let i = 0; i < n; i++) shot(f, 0, -f.h * .6, a + i / n * 6.283, sp, { life: 2 }); Snd.s('bell', .5); yield* f.mode('atk', .25, brake(f)); yield* f.mode('rest', rest, brake(f)); },
    ring: (R = 260, w = .75, rest = 1.1) => function* (f) { f.tell(0, -f.h); yield* f.mode('wind', w, brake(f)); Snd.s('bell', .8); G.shots.push(waveShot(f.x, f.y - f.h * .5, R, f.col)); yield* f.mode('atk', .25, brake(f)); yield* f.mode('rest', rest, brake(f)); },
    spin: (R, t = .9, sp = 260, w = .5, rest = 1.1) => function* (f) { f.tell(0, -f.h * .7); yield* f.mode('wind', w, brake(f)); Snd.s('slash', .8); let e = 0; f.m = 'spin'; while (e < t) { const dt = yield; e += dt; f.vx = f.ground && f.edge() ? 0 : f.dir * sp; if (e % .3 < dt) Snd.s('slash2', .4); f.strike([-R, -f.h, R, -2]); } f.vx = 0; yield* f.mode('rest', rest, brake(f)); },
    dive: (sp = 520, w = .5, rest = .7) => function* (f) { f.face(); f.tell(14, -f.h * .5); yield* f.mode('wind', w, brake(f)); f.face(); const a = Math.atan2(G.hero.y - 30 - f.y, f.hd); f.vx = Math.cos(a) * sp; f.vy = Math.sin(a) * sp; Snd.s('wing', .7); let hit = 0; yield* f.mode('dive', .62, () => { if (!hit) hit = f.strike([-f.w * .5, -f.h, f.w * .7, 0]) ? 1 : 0; if (f.ground) f.vy = 0; }); let e = 0; while (e < rest) { const dt = yield; e += dt; f.m = 'rest'; f.vx = damp(f.vx, 0, 3, dt); f.vy = damp(f.vy, -130, 3, dt); } },
    rain: (n = 3, w = .5, rest = .9) => function* (f) { yield* hover(f, .7, 0, 190, 3); f.tell(0, 4); yield* f.mode('wind', w, brake(f)); for (let i = 0; i < n; i++) { shoot(f.x + (i - (n - 1) / 2) * 34, f.y, 0, 90, { r: 10, g: 760, col: f.col }); yield* f.mode('atk', .13, brake(f)); } yield* f.mode('rest', rest, brake(f)); },
    blink: (R, w = .5, rest = 1) => function* (f) { f.tell(0, -f.h * .6); yield* f.mode('wind', .3, brake(f)); Snd.s('wing', .4); FX.burst(f.x, f.y - f.h / 2, 10, f.col); yield* f.wait(.28, (dt, q) => { f.alpha = 1 - q * .92; }); const h = G.hero, x = h.x - (h.dir || 1) * 70; const ok = !blockedAt(x, f.y - f.h * .5, f) && (f.fly || blockedAt(x, f.y + 8, f)); if (ok) f.x = x; if (f.fly) f.y = h.y - 10; f.face(); yield* f.wait(.16, (dt, q) => { f.alpha = q; }); f.alpha = undefined; f.tell(R * .4, -f.h * .7); yield* f.mode('wind2', w, brake(f)); Snd.s('slash', .8); yield* f.mode('atk', .18, () => f.strike([-6, -f.h, R, 0])); yield* f.mode('rest', rest, brake(f)); },
    trail: (n = 4, w = .6, rest = 1, look = 0) => function* (f) { f.tell(20, -f.h * .4); yield* f.mode('wind', w, brake(f)); for (let i = 0; i < n; i++) { const x = f.x + f.dir * (52 + i * 44); if (!blockedAt(x, f.y - 12, f) && blockedAt(x, f.y + 8, f)) G.shots.push(look ? bilePool(x, f.y, f.col, 24, 1.3) : firePool(x, f.y, f.col, 1.2, 22)); Snd.s('fire', .5); yield* f.mode('atk', .1, brake(f)); } yield* f.mode('rest', rest, brake(f)); },
    trap: (o = {}, rest = .7) => function* (f) { f.tell(0, -10); yield* f.mode('wind2', .4, brake(f)); G.shots.push(groundTrap(f.x + f.dir * 46, f.y, f.col, o)); Snd.s('clang', .5); yield* f.mode('atk', .15); yield* f.mode('rest', rest, brake(f)); },
    under: (R, w = .5, rest = 1) => function* (f) { f.tell(0, -10); yield* f.mode('wind', .34, brake(f)); Snd.s('slam', .4); const y = f.y; f.sunk = 1; f.ghost = 1; f.grav = 0; try { yield* f.wait(.22, (dt, q) => { f.alpha = 1 - q; FX.dust(f.x, y, 1); }); let e = 0; while (e < .8) { const dt = yield; e += dt; const to = G.hero.x, v = clamp((to - f.x) * 5, -340, 340), nx = f.x + v * dt; if (blockedAt(nx, y + 8, { foe: true }) && !blockedAt(nx, y - 14, { foe: true })) f.x = nx; if (Math.random() < .5) FX.dust(f.x, y, 1); } f.alpha = 0; f.tell(0, -8); yield* f.wait(w, () => { if (Math.random() < .6) FX.dust(f.x + rnd(-14, 14), y, 1); }); } finally { f.alpha = undefined; f.sunk = 0; f.ghost = 0; f.grav = 1; f.vx = f.vy = 0; f.y = y; } f.face(); Snd.s('slam', .8); yield* f.mode('atk', .22, () => f.strike([-R, -f.h, R, 0])); yield* f.mode('rest', rest, brake(f)); },
    back: (then, sp = -330) => function* (f) { f.face(); if (!f.edge(-f.dir)) { hop(f, f.dir * sp, -200); f.m = 'air'; yield* landed(f); f.vx = 0; } yield* then(f); },
  };
  // [zone, picture height, w, h, hp, tears, poise, colour, sees, approach, blows, extras]
  const R = {
    ossuarist: ['crypt', 104, 46, 92, 46, 14, 26, [214, 196, 160], 560, apart(60, 170, 330), [B.toss(2, { r: 12 }), B.cut(74)]],
    ribcrab: ['crypt', 58, 78, 44, 40, 12, 34, [224, 206, 176], 460, near(118, 90), [B.cut(76, .36, 300), B.charge(360, .5, .8)], { guard: 1 }],
    waxling: ['crypt', 48, 30, 42, 14, 5, 8, [255, 190, 110], 420, near(90, 130), [B.leap(38, .34, -340, .5)], { onDie: f => G.shots.push(firePool(f.x, f.y, [255, 170, 80], 1.6, 26)) }],
    coffinback: ['crypt', 84, 100, 70, 96, 22, 70, [190, 160, 120], 460, near(40, 130), [B.smash(100, .8, 300), B.charge(300, .7, 1.4)], { mass: 1, stun: 1.6 }],
    plaguedoctor: ['crypt', 142, 44, 122, 62, 20, 34, [176, 206, 120], 640, apart(80, 160, 300), [B.toss(3, { r: 10 }, .6), B.trail(4, .5, .9, 1), B.cut(96, .5)]],
    crowwidow: ['black', 92, 52, 66, 44, 16, 22, [200, 40, 60], 640, round(170, 120), [B.dive(560, .45), B.fan(3, 320)], { fly: 1, lift: 80, flap: 6 }],
    stakebearer: ['black', 128, 42, 106, 58, 16, 34, [170, 60, 50], 560, near(76, 150), [B.thrust(150, .6), B.twice(110, .5, 220)]],
    cartwheel: ['black', 82, 66, 74, 50, 14, 40, [190, 120, 80], 620, near(90, 240, 1.2), [B.charge(520, .7, 1.7, 1.3), B.back(B.charge(430, .4, 1.2))], { roll: 1, stun: 1.3 }],
    ironmaiden: ['keep', 136, 62, 124, 120, 28, 80, [170, 150, 160], 480, near(44, 90), [B.cut(100, .7, 120, 1.2), B.burst(9, 260, .8)], { mass: 1, noblood: 1, stun: 1.6 }],
    gargoyle: ['keep', 96, 60, 72, 66, 20, 46, [180, 176, 190], 560, round(200, 150), [B.dive(600, .6, .9), B.rain(3)], { fly: 1, lift: 100, noblood: 1, flap: 4 }],
    boltwarden: ['keep', 118, 46, 102, 60, 18, 34, [230, 190, 130], 780, apart(70, 260, 480), [B.volley(1, 640, .8, .7), B.volley(3, 460, .7), B.back(B.volley(1, 600, .5, .8))]],
    halberdier: ['keep', 142, 46, 116, 82, 24, 44, [210, 50, 50], 600, near(96, 150), [B.thrust(164, .55), B.spin(120, .5, 160, .5), B.smash(130, .75)]],
    helmsnail: ['keep', 74, 80, 58, 84, 18, 90, [170, 180, 200], 380, near(26, 120), [B.trail(4, .7, 1.2, 1), B.charge(240, .7, 1)], { guard: 1, mass: 1, noblood: 1 }],
    hookhog: ['larder', 78, 92, 64, 78, 20, 48, [220, 70, 60], 600, near(110, 260, 1), [B.charge(560, .55, 1.6, 1), B.leap(84, .4, -320)], { mass: 1 }],
    grubcrown: ['larder', 62, 82, 48, 56, 16, 36, [226, 200, 130], 440, near(50, 170), [B.toss(3, { r: 9 }, .5), B.leap(70, .6, -300, 1)]],
    tongueworm: ['larder', 92, 40, 78, 44, 14, 30, [220, 60, 70], 520, still(.9), [B.under(50, .45), B.fan(3, 280, .3, .5)]],
    saltcook: ['larder', 128, 72, 112, 112, 28, 66, [240, 226, 210], 520, near(54, 110), [B.smash(112, .7, 300), B.toss(2, { r: 14 }, .6), B.twice(110, .55, 160)], { mass: 1, stun: 1.5 }],
    skinbat: ['larder', 58, 64, 38, 20, 7, 10, [200, 90, 80], 560, round(130, 130, 1), [B.dive(600, .32, .5)], { fly: 1, lift: 90, flap: 12 }],
    lamplouse: ['town', 96, 60, 56, 48, 14, 30, [255, 206, 130], 480, near(84, 150), [B.trail(4, .55), B.leap(66, .45)]],
    ratcourier: ['town', 82, 34, 72, 34, 12, 18, [190, 160, 130], 560, near(200, 90, 1.6), [B.twice(64, .28, 340, .6), B.back(B.toss(2, { r: 8 }, .3, .6)), B.trap({ w: 22 })]],
    crier: ['town', 134, 40, 116, 60, 20, 30, [240, 200, 120], 640, apart(76, 150, 300), [B.ring(300, .75), B.cut(88, .45)], { cry: 1 }],
    marionette: ['town', 128, 42, 112, 56, 18, 24, [226, 206, 190], 560, near(150, 100, 1.8), [B.spin(84, .9, 240, .45), B.twice(92, .3, 320, .8)], { noblood: 1 }],
    chimneyghost: ['town', 116, 50, 96, 42, 16, 24, [140, 130, 150], 560, round(180, 60), [B.blink(84, .4), B.trail(3, .5), B.fan(3, 240)], { fly: 1, lift: 40, noblood: 1 }],
    owlwitch: ['weald', 122, 54, 92, 70, 24, 34, [230, 206, 170], 680, round(220, 130), [B.fan(5, 330, .2, .6), B.dive(560, .5), B.blink(80, .45)], { fly: 1, lift: 90, flap: 3 }],
    briarwolf: ['weald', 78, 90, 62, 56, 18, 32, [210, 50, 60], 640, near(230, 170, 1.4), [B.leap(84, .36, -330, .6), B.charge(500, .45, .8, .8)]],
    sporeknight: ['weald', 132, 46, 104, 66, 20, 38, [216, 186, 150], 560, near(80, 150), [B.thrust(158, .55), B.burst(7, 170, .7)], { onDie: f => { for (let i = -1; i < 2; i++) G.shots.push(bilePool(f.x + i * 40, f.y, [200, 170, 120], 20, 1.8)); } }],
    hornhare: ['weald', 74, 42, 52, 30, 10, 16, [220, 200, 180], 600, near(170, 190, 1), [B.leap(56, .3, -470, .4), B.charge(520, .4, .6, .6)]],
    logmimic: ['weald', 66, 100, 50, 72, 20, 54, [170, 120, 80], 230, still(.7), [B.leap(96, .3, -280, 1), B.under(66, .5)], { mass: 1, noblood: 1 }],
    organist: ['cathedral', 118, 60, 92, 80, 26, 44, [190, 220, 230], 660, apart(50, 180, 380), [B.ring(320, .8), B.volley(4, 340, .6), B.smash(90, .7)]],
    anglernun: ['cathedral', 144, 44, 124, 72, 24, 36, [170, 236, 220], 600, near(60, 120), [B.cut(104, .5, 240), B.toss(3, { r: 9 }, .55), B.blink(100, .5)]],
    jellyveil: ['cathedral', 118, 54, 84, 40, 14, 20, [214, 236, 250], 560, round(120, 170), [B.burst(8, 190, .7), B.rain(4, .4)], { fly: 1, lift: 110 }],
    urchinpriest: ['cathedral', 96, 46, 78, 54, 16, 30, [120, 90, 160], 540, apart(70, 130, 280), [B.burst(12, 280, .8, 1.3), B.charge(380, .5, .7)]],
    eelbundle: ['cathedral', 66, 88, 48, 62, 18, 36, [190, 210, 210], 480, near(96, 120), [B.twice(98, .4, 260), B.fan(4, 260, .28)]],
    bellowsbeast: ['foundry', 92, 100, 78, 98, 26, 60, [255, 140, 60], 560, near(60, 180), [B.trail(6, .65, 1.1), B.charge(420, .6, 1.1), B.fan(5, 300, .16, .7)], { mass: 1, noblood: 1 }],
    clinkerbird: ['foundry', 78, 58, 52, 40, 14, 28, [255, 150, 80], 620, round(190, 160), [B.dive(640, .5, .9), B.rain(3, .4)], { fly: 1, lift: 100, noblood: 1, flap: 6 }],
    gearwright: ['foundry', 98, 50, 82, 68, 20, 40, [230, 170, 90], 560, near(74, 100), [B.spin(76, .7, 200, .5), B.toss(2, { r: 13 }, .5), B.trap({ w: 28 })]],
    slagwolf: ['foundry', 80, 92, 62, 66, 20, 40, [255, 110, 50], 640, near(210, 180, 1.3), [B.leap(86, .38, -340, .6), B.trail(5, .45, .8)], { noblood: 1, onDie: f => G.shots.push(firePool(f.x, f.y, [255, 120, 50], 2, 40)) }],
    anvilhead: ['foundry', 136, 76, 120, 134, 34, 90, [255, 160, 90], 520, near(56, 110), [B.smash(124, .75, 380), B.charge(460, .7, 1.3, 1.2), B.twice(116, .6, 200)], { mass: 1, stun: 1.7 }],
    veinjelly: ['depths', 124, 56, 84, 52, 18, 26, [230, 60, 70], 580, round(100, 170), [B.rain(4, .45), B.burst(9, 210, .7)], { fly: 1, lift: 110 }],
    ribleech: ['depths', 58, 86, 44, 60, 16, 36, [190, 50, 60], 460, near(80, 130), [B.leap(82, .45, -300), B.trail(3, .5, .9, 1)]],
    spinecrawler: ['depths', 56, 106, 40, 58, 18, 32, [230, 214, 196], 560, near(190, 120, 1.6), [B.charge(480, .4, 1, .8), B.under(70, .4)]],
    palehand: ['depths', 72, 72, 56, 64, 18, 40, [226, 200, 190], 520, near(160, 110, 1.6), [B.leap(74, .4, -430, .8), B.cut(84, .4, 340)]],
    heartpod: ['depths', 104, 54, 88, 76, 22, 60, [230, 50, 60], 560, still(1), [B.ring(280, .7), B.fan(5, 260, .3, .55), B.burst(10, 200, .8)], { mass: 1, contact: 1 }],
    mirrorguard: ['castle', 134, 48, 116, 92, 30, 54, [226, 232, 250], 560, near(84, 130), [B.cut(108, .45, 320), B.fan(3, 460, .14, .55), B.charge(400, .5, .8)], { guard: 1, noblood: 1 }],
    harlequin: ['castle', 136, 40, 114, 76, 28, 32, [230, 50, 70], 640, apart(200, 170, 320, 1), [B.fan(5, 420, .13, .45, .8), B.spin(86, .7, 320, .35, .9), B.blink(92, .35, .8)]],
    clockbutler: ['castle', 150, 42, 130, 88, 30, 42, [236, 216, 170], 620, near(92, 160), [B.thrust(170, .5, .8), B.twice(124, .36, 300), B.ring(300, .7)], { noblood: 1 }],
    stonelion: ['castle', 98, 108, 82, 130, 34, 86, [250, 226, 180], 560, near(90, 190), [B.leap(110, .5, -380, 1), B.charge(500, .6, 1.2), B.smash(110, .7, 360)], { mass: 1, noblood: 1, stun: 1.6 }],
    quillscribe: ['castle', 112, 46, 94, 70, 24, 32, [60, 40, 80], 640, apart(80, 160, 340), [B.thrust(120, .5), B.trail(5, .5, .9, 1), B.volley(4, 360, .5)]],
    petalfox: ['lycoris', 84, 74, 60, 74, 26, 34, [255, 60, 80], 680, near(250, 160, 1.2), [B.blink(80, .35, .7), B.fan(5, 340, .2, .45), B.leap(76, .32, -360, .6)]],
    lanternmonk: ['lycoris', 140, 44, 110, 84, 28, 40, [255, 190, 130], 600, apart(70, 130, 280), [B.trail(5, .5), B.cut(120, .45, 260), B.ring(300, .7)]],
    ferryghost: ['lycoris', 142, 46, 112, 90, 28, 44, [170, 200, 220], 580, near(76, 140), [B.spin(126, .55, 180, .5), B.under(70, .5), B.smash(130, .7, 340)]],
    crystalmantis: ['lycoris', 126, 56, 104, 86, 30, 38, [230, 230, 250], 640, near(170, 130, 1.6), [B.twice(118, .32, 380, .8), B.leap(110, .4, -400, .8), B.thrust(140, .45)], { noblood: 1 }],
    // eighteen more, most of them fly or are small and quick
    koighost: ['lycoris', 84, 84, 50, 46, 18, 20, [230, 90, 120], 600, round(150, 100, 1.2), [B.dive(520, .42, .6), B.fan(4, 300, .22, .5)], { fly: 1, lift: 80 }],
    papercrane: ['lycoris', 88, 62, 48, 26, 12, 10, [250, 236, 240], 640, round(190, 150, 1), [B.dive(680, .34, .5), B.fan(3, 420, .16, .4, .7)], { fly: 1, lift: 100, noblood: 1, flap: 9 }],
    lilytoad: ['lycoris', 66, 60, 46, 44, 16, 22, [240, 50, 80], 520, near(110, 170, 1), [B.leap(60, .32, -420, .4), B.toss(2, { r: 9 }, .4, .6)]],
    skullwasp: ['crypt', 80, 60, 46, 30, 12, 12, [226, 206, 150], 600, round(160, 120, 1), [B.dive(620, .34, .5), B.volley(2, 420, .42, .7)], { fly: 1, lift: 90, flap: 16 }],
    urnimp: ['crypt', 80, 32, 60, 28, 12, 12, [190, 176, 150], 560, near(220, 120, 1.4), [B.twice(58, .26, 340, .5), B.toss(1, { r: 13 }, .35, .6)]],
    glassheron: ['cathedral', 104, 74, 58, 48, 18, 22, [150, 220, 240], 660, round(210, 130), [B.dive(600, .45, .7), B.rain(4, .4), B.fan(5, 340, .18, .55)], { fly: 1, lift: 100, noblood: 1, flap: 5 }],
    candlecrab: ['cathedral', 72, 64, 46, 42, 14, 30, [255, 214, 140], 460, near(130, 90), [B.twice(70, .32, 260, .7), B.trail(3, .4, .7)], { guard: 1 }],
    emberdrake: ['foundry', 98, 72, 58, 56, 20, 28, [255, 130, 50], 660, round(200, 120), [B.fan(3, 360, .2, .5), B.dive(580, .45, .7), B.rain(3, .4)], { fly: 1, lift: 90, flap: 6 }],
    sparkbeetle: ['foundry', 50, 62, 36, 30, 12, 26, [255, 180, 80], 520, near(190, 80, 1.4), [B.charge(520, .35, .7, .6), B.leap(56, .3, -300, .5)], { noblood: 1, onDie: f => G.shots.push(firePool(f.x, f.y, [255, 150, 60], 1.4, 26)) }],
    nervefly: ['depths', 78, 70, 40, 28, 12, 10, [240, 70, 80], 620, round(150, 140, .9), [B.dive(700, .32, .5), B.burst(6, 230, .5, .8)], { fly: 1, lift: 100, flap: 18 }],
    marrowflea: ['depths', 64, 50, 44, 26, 10, 12, [230, 200, 180], 600, near(120, 210, .8), [B.leap(54, .24, -500, .35), B.leap(54, .3, -340, .4)]],
    swordswan: ['castle', 108, 80, 60, 64, 24, 28, [240, 236, 250], 660, round(200, 130), [B.dive(640, .42, .7), B.fan(5, 440, .13, .5), B.spin(80, .6, 240, .4, .8)], { fly: 1, lift: 90, flap: 5 }],
    porcelaincat: ['castle', 66, 70, 46, 38, 16, 16, [250, 226, 180], 620, near(250, 130, 1.2), [B.leap(66, .28, -360, .45), B.twice(64, .24, 340, .5)], { noblood: 1 }],
    laundryghost: ['town', 112, 48, 80, 38, 14, 18, [226, 220, 226], 560, round(120, 70), [B.blink(76, .36, .7), B.dive(480, .42, .7)], { fly: 1, lift: 50, noblood: 1 }],
    lanternpup: ['town', 62, 66, 44, 28, 10, 14, [255, 196, 110], 600, near(240, 120, 1.2), [B.leap(62, .28, -300, .45), B.charge(480, .35, .6, .6)]],
    ashlocust: ['black', 76, 72, 44, 32, 12, 14, [200, 60, 50], 620, round(170, 110, 1), [B.dive(620, .34, .5), B.spin(60, .5, 300, .3, .6)], { fly: 1, lift: 80, flap: 16 }],
    cleaverfly: ['larder', 88, 60, 60, 46, 16, 24, [200, 60, 70], 600, round(110, 90, 1.1), [B.dive(560, .4, .7), B.spin(78, .6, 220, .4, .8)], { fly: 1, lift: 70, flap: 18 }],
    thornsquirrel: ['weald', 68, 44, 44, 26, 10, 12, [190, 60, 60], 600, near(210, 160, 1), [B.leap(56, .24, -430, .4), B.fan(3, 340, .2, .4, .6)]],
  };
  for (const [n, [zone, H, w, h, hp, tears, poise, col, r, go, blows, x = {}]] of Object.entries(R)) {
    const art = Alive.A[n]; if (art && !art.H) art.H = H; let last = null;
    SPEC[n] = { w, h, hp, tears, poise, col, big: Math.round(H * 2.4), zone, brood4: 1, ...x, *ai(f) { if (f.fly) yield* drift(f, r); else yield* patrol(f, 40, r, 190); if (x.cry && !f.met) { f.met = 1; Snd.s('bell', .7); alarm(f, 800); } yield* go(f); if (!knows(f, r * 1.25, f.fly ? 460 : 300)) return; let e = 0; while (!mayStrike(.35) && e < .8) { const dt = yield; e += dt; brake(f)(dt); } f.face(); const P = blows.filter(b => blows.length < 2 || b !== f.lastBlow), b = P[Math.floor(Math.random() * P.length)]; f.lastBlow = b; yield* b(f); }, draw(c, f) { if (!Alive.draw(c, n, f, 1, { bare: 1 })) { ell(c, 0, -H * .5, w * .4, H * .45, '#2a2030', FK, 1); } } };
  }
  window.BROOD4 = Object.fromEntries(Object.entries(R).map(([n, q]) => [n, q[0]]));
}
