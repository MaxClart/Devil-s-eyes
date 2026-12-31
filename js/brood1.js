'use strict';
// ---------- creatures of the Black Kingdom ----------
Object.assign(SPEC, {
  // ---- two plague dead sewn back to back in one sack to save on burials. The one behind can also see you
  sewn: { w: 46, h: 88, hp: 38, tears: 7, poise: 26, big: 210, col: [190, 60, 50], *ai(f) {
      yield* patrol(f, 40, 420, 100); f.m = 'walk'; let e = 0; while (Math.abs(f.hd) > 96 && e < 3.4) { const dt = yield; e += dt; if (sgn(f.hd) !== f.dir && Math.abs(f.hd) > 150) f.face(); f.vx = f.ground && f.edge() ? 0 : f.dir * (76 + Math.sin(f.t * 5) * 40); } if (!f.sees(460, 120)) return;
      if (sgn(f.hd) !== f.dir) { f.tell(-34, -66); yield* f.mode('wind2', .42, brake(f)); f.vx = -f.dir * 260; Snd.s('slash', .6); yield* f.mode('atk2', .2, () => f.strike([-88, -84, -4, -8])); }
      else { f.tell(28, -80); yield* f.mode('wind', .52, brake(f)); f.vx = f.dir * 330; Snd.s('slash', .7); yield* f.mode('atk', .22, () => f.strike([4, -98, 94, -6])); }
      yield* f.mode('rest', .7, brake(f)); },
    onDie(f, dir) { const g = spawnFoe('sewnhalf', f.x - dir * 14, f.y); g.dir = f.dir; g.told = G.time; hop(g, -dir * 160, -260); },
    draw() { } },
  sewnhalf: { w: 50, h: 30, hp: 13, tears: 3, poise: 8, big: 130, col: [190, 60, 50], *ai(f) { f.m = 'walk'; let e = 0; while (e < rnd(.6, 1.3) || Math.abs(f.hd) > 130) { const dt = yield; e += dt; f.face(); f.vx = f.ground && f.edge() ? 0 : f.dir * 125 * (Math.sin(f.t * 9) > -.2 ? 1.2 : .1); if (e > 5) break; } f.tell(20, -26); yield* f.mode('wind', .34, brake(f)); hop(f, f.dir * 380, -230); Snd.s('slash2', .6); yield* landed(f, () => { f.m = 'atk'; f.strike([0, -40, 48, 0]); }, .8); yield* f.mode('rest', .8, brake(f)); },
    draw() { } },

  // ---- it was a mourner. It eats at the pits, sorts what is left by size, and does not like to be watched
  gleaner: { w: 42, h: 118, hp: 48, tears: 12, poise: 26, big: 250, col: [220, 160, 110], *ai(f) {
      f.vx = 0; f.m = 'feed'; while (!knows(f, 400, 170)) { if (Math.random() < .012) { FX.blood(f.x + f.dir * 34, f.y - 14, f.dir, 4, .4); Snd.s('splat', .5); } yield; } if (!f.up1) { f.up1 = 1; f.tell(10, -110); yield* f.mode('rise', .55, () => f.face()); }
      f.m = 'walk'; let e = 0; while (e < rnd(.5, 1.1)) { const dt = yield; e += dt; f.face(); const d = Math.abs(f.hd), v = d > 300 ? 150 : d < 190 ? -120 : 0; f.vx = f.edge(sgn(f.dir * v)) ? 0 : f.dir * v; } f.vx = 0; if (!knows(f, 640, 260)) { f.up1 = 0; return; }
      if (Math.abs(f.hd) < 130 && Math.random() < .55 && !f.edge(-f.dir)) { yield* f.mode('crouch', .16); hop(f, -f.dir * 430, -380); f.m = 'air'; yield* landed(f); }
      if (Math.abs(f.hd) > 190) { f.face(); f.tell(-12, -128); yield* f.mode('wind2', .5, brake(f)); Snd.s('shot', .7); lob(f, 16, -112, { tt: .75, r: 13, col: [226, 206, 180], sp: 1, draw(c) { c.save(); c.translate(this.x, this.y); c.rotate(this.t * 15); CAD.bone(c, 0, 0, 0, 34, '#d8c8b0'); ell(c, -17, 0, 5, 4, '#7a1a20'); c.restore(); } }); yield* f.mode('throw', .3); yield* f.mode('rest', .55, brake(f)); }
      else { f.face(); f.tell(40, -90); yield* f.mode('wind', .4, brake(f)); for (let i = 0; i < 2; i++) { f.vx = f.dir * 330; Snd.s('slash2', .8); yield* f.mode(i ? 'atk2' : 'atk', .19, () => f.strike([6, -104, 104, -10])); f.vx = 0; yield* f.mode('mid', .15); f.face(); } yield* f.mode('rest', .75, brake(f)); } },
    draw() { } },

  // ---- somebody's body, run on its hands, with the ribs broken open into a mouth. They hunt in threes and wait for each other
  muzzle: { w: 76, h: 54, hp: 30, tears: 9, poise: 18, big: 190, col: [210, 70, 60], *ai(f) {
      f.m = 'walk'; let e = 0; while (!knows(f, 560, 200)) { const dt = yield; e -= dt; if (f.hitX === f.dir || f.ground && f.edge()) { f.dir *= -1; f.hitX = 0; } if (e <= 0) { e = rnd(1, 3); f.m = f.m === 'walk' ? 'sniff' : 'walk'; } f.vx = f.m === 'walk' ? f.dir * 60 : 0; }
      if (!f.cried) { f.cried = 1; f.face(); f.tell(40, -48); Snd.s('scream', .7); alarm(f, 700); yield* f.mode('howl', .5, brake(f)); } const P = G.foes.filter(g => g.type === 'muzzle' && !g.dead), side = P.length > 1 ? (P.indexOf(f) % 2 ? 1 : -1) : (f.x < G.hero.x ? -1 : 1); e = 0; f.m = 'run';
      while (e < 1.5) { const dt = yield; e += dt; const tx = G.hero.x + side * 215, d = tx - f.x; if (Math.abs(d) < 26) break; const v = sgn(d); if (f.hitX === v || f.ground && f.edge(v)) break; f.dir = v; f.vx = v * 300; } f.vx = 0; f.face(); let n = 0; f.m = 'stalk'; while (!mayStrike(.7) && n < 2) { const dt = yield; n += dt; f.face(); f.vx = Math.sin(f.t * 3) * 30; } if (!knows(f, 460, 260)) return;
      f.tell(38, -44); yield* f.mode('wind', .36, brake(f, 12)); hop(f, f.dir * clamp(Math.abs(f.hd) * 2.4, 330, 620), -430); Snd.s('slash2', .6); yield* landed(f, () => { f.m = 'atk'; f.strike([-4, -56, 56, -4]); }); f.vx *= .3; yield* f.mode('rest', .5, brake(f)); },
    draw() { } },

  // ---- hanged people, cut down and used as a face by something that is mostly legs
  strider: { w: 56, h: 212, hp: 92, tears: 30, poise: 60, mass: 1, big: 330, contact: 0, stun: 1.7, col: [200, 170, 140], boxes(f) { const d = f.dr || 0; return [{ x0: f.x - 32, x1: f.x + 32, y0: f.y - 210 + d, y1: f.y - 120 + d }, { x0: f.x - 24, x1: f.x + 24, y0: f.y - 122, y1: f.y }]; }, *ai(f) {
      f.dr = 0; yield* patrol(f, 34, 620, 320); f.m = 'walk'; let e = 0; while (Math.abs(f.hd) > 150 && e < 4) { const dt = yield; e += dt; f.face(); f.vx = f.ground && f.edge() ? 0 : f.dir * 92; } f.vx = 0; if (!f.sees(640, 340)) return;
      if (Math.abs(f.hd) < 62) { f.tell(0, -150); yield* f.mode('wind2', .55, (dt, q) => { f.dr = q * 22; }); Snd.s('heavy', .9); yield* f.mode('drop', .16, (dt, q) => { f.dr = 22 + q * 92; f.strike([-52, -120, 60, 0]); }); shake(5); yield* f.mode('bite', .45, () => { f.dr = 114; }); yield* f.mode('rest', .9, (dt, q) => { f.dr = 114 * (1 - q); }); f.dr = 0; }
      else for (let i = 0; i < (f.hp < f.max * .5 ? 3 : 2); i++) { f.face(); f.tell(60, -110); f.leg = i % 2; yield* f.mode('lift', i ? .42 : .66, () => { f.tx = clamp(Math.abs(f.hd), 50, 210); }); Snd.s('slash', .9); yield* f.mode('stab', .15, () => f.strike([f.tx - 26, -150, f.tx + 26, 0])); shake(4); FX.dust(f.x + f.dir * f.tx, f.y, 8); yield* f.mode('stuck', .28); } yield* f.mode('rest', 1.05); },
    draw() { } },

  // ---- a belly that kept being filled. The hands inside are trying to get out
  churn: { w: 92, h: 82, hp: 96, tears: 24, poise: 70, mass: 1, big: 240, stun: 1.6, col: [170, 176, 84], *ai(f) {
      f.m = 'walk'; let e = 0; while (!knows(f, 560, 260)) { const dt = yield; e += dt; if (f.hitX === f.dir || f.ground && f.edge()) { f.dir *= -1; f.hitX = 0; } f.vx = f.dir * 24 * Math.max(0, Math.sin(f.t * 2.4)); } e = 0; while (e < rnd(.7, 1.5)) { const dt = yield; e += dt; f.face(); f.vx = f.edge() ? 0 : f.dir * 58 * Math.max(0, Math.sin(f.t * 3.4)); } f.vx = 0;
      if (Math.abs(f.hd) < 150) { f.tell(0, -84); yield* f.mode('wind2', .8, brake(f)); Snd.s('slam', .8); shake(8); yield* f.mode('slam', .16, () => f.strike([-78, -60, 78, 0])); for (const d of [-1, 1]) G.shots.push(floorWave(f.x + d * 50, f.y, d, 300, [170, 60, 50], .8, 40)); yield* f.mode('rest', 1.1); }
      else { f.face(); f.tell(26, -78); yield* f.mode('wind', .75, brake(f)); Snd.s('splat', .9); for (let i = 0; i < 3; i++) { const s = lob(f, 24, -72, { ...bile(), tt: .8 + i * .16, r: 11 + i }); s.vx *= .84 + i * .16; } yield* f.mode('spew', .4); yield* f.mode('rest', 1.3); } },
    onDie(f) { const x = f.x, y = f.y; G.shots.push({ x, y, r: 1, life: .85, t: 0, up(s) { if (s.t > .62 && !s.done) { s.done = 1; Snd.s('splat'); shake(7); FX.blood(x, y - 30, 1, 26, 1.1); FX.blood(x, y - 30, -1, 26, 1.1); FX.ring(x, y - 30, 130, [180, 180, 80], .35, 6); if (dist(x, y - 30, G.hero.x, G.hero.y - 45) < 125) G.hero.hurt(1, sgn(G.hero.x - x)); G.shots.push(bilePool(x, y, [150, 160, 70], 60, 3)); } }, draw(c) { if (this.done) return; const q = this.t / .62, R = 26 + q * 26 + Math.sin(this.t * 50) * 3; ell(c, x, y - R * .7, R * 1.3, R * .8, lg(c, 0, y - R * 1.5, 0, y, '#b8a070', '#6a3a30', '#2a0c10'), FK, 2); for (let i = 0; i < 5; i++) line(c, [[x, y - R * .7], [x + Math.cos(i * 1.3) * R, y - R * .7 + Math.sin(i * 1.3) * R * .6]], `rgba(255,220,120,${q})`, 1 + q * 2); glow(c, x, y - R * .7, R * 3, [220, 200, 90], q * .7); } }); },
    draw() { } },

  // ---- the Brood's huntsman. It chose its face from several. It watches how you fight, and steps back when you swing
  flensman: { w: 50, h: 128, hp: 150, tears: 46, poise: 70, big: 330, stun: 1.2, col: [255, 90, 60], *ai(f) {
      yield* patrol(f, 46, 640, 200); if (!f.met) { f.met = 1; f.face(); yield* f.mode('look', .7, brake(f)); alarm(f, 900); } let e = 0; const keep = rnd(190, 260), T1 = rnd(.6, 1.5); f.m = 'walk';
      while (e < T1) { const dt = yield; e += dt; f.face(); const d = Math.abs(f.hd), h = G.hero; if (/atk|charge/.test(h.state) && d < 175 && !f.edge(-f.dir) && (f.bs || 0) < G.time) { f.bs = G.time + 1.6; hop(f, -f.dir * 470, -210); f.m = 'back'; yield* landed(f); f.vx = 0; e = T1; break; } const v = d > keep + 40 ? 130 : d < keep - 40 ? -95 : Math.sin(f.t * 1.4) * 40; f.vx = f.edge(sgn(f.dir * v)) ? 0 : f.dir * v; f.m = 'walk'; } f.vx = 0; if (!f.sees(760, 260)) return; f.face(); const d = Math.abs(f.hd), low = f.hp < f.max * .45;
      if (d > 240 && Math.random() < .75) { f.tell(-20, -128); yield* f.mode('swing', .7, brake(f)); Snd.s('slash', 1.1); const y0 = f.y - 74, x0 = f.x + f.dir * 30, a = clamp(Math.atan2(G.hero.y - 46 - y0, Math.abs(f.hd)), -.6, .6); f.hook = { L: 0, a }; let hit = 0; yield* f.mode('hook', .4, (dt, q) => { f.hook.L = Math.sin(Math.min(1, q * 1.25) * PI / 2) * 440; const x = x0 + f.dir * Math.cos(a) * f.hook.L, y = y0 + Math.sin(a) * f.hook.L; if (!hit && overlap({ x0: x - 24, x1: x + 24, y0: y - 20, y1: y + 20 }, heroBox()) && G.hero.hurt(1, -f.dir, { blade: f })) hit = 1; if (hit) { G.hero.vx = -f.dir * 520; } }); yield* f.mode('reel', .3, (dt, q) => { f.hook.L *= 1 - q * .5; if (hit) G.hero.vx = -f.dir * 480; }); f.hook = null; if (hit) { f.face(); f.tell(30, -120); yield* f.mode('wind', .4); Snd.s('heavy'); yield* f.mode('atk', .2, () => f.strike([0, -130, 118, 0])); } yield* f.mode('rest', .8, brake(f)); }
      else { f.tell(24, -132); yield* f.mode('wind', .46, brake(f)); f.vx = f.dir * 440; Snd.s('slash'); yield* f.mode('atk', .18, () => f.strike([0, -130, 118, -4])); f.vx = 0; f.face(); yield* f.mode('wind2', .24); f.vx = f.dir * 400; Snd.s('slash2'); yield* f.mode('atk2', .18, () => f.strike([0, -84, 128, -20])); f.vx = 0; if (low) { f.face(); f.tell(0, -150); yield* f.mode('wind', .5); hop(f, f.dir * 360, -420); yield* landed(f, () => { f.m = 'air'; }); Snd.s('slam'); shake(8); yield* f.mode('atk', .16, () => f.strike([-10, -120, 130, 0])); floorWave && G.shots.push(floorWave(f.x + f.dir * 80, f.y, f.dir, 380, [200, 50, 44], .8)); } yield* f.mode('rest', .95, brake(f)); } },
    draw() { } },

  // ---- a skin with nothing in it, that learned the wind
  kite: { w: 78, h: 44, hp: 26, tears: 9, poise: 12, fly: 1, lift: 90, big: 200, col: [230, 170, 140], *ai(f) {
      yield* drift(f, 620); if (!f.cry) { f.cry = 1; f.tell(0, -30); Snd.s('scream', 1.3); alarm(f, 900); yield* f.mode('cry', .5, brake(f)); } let e = 0; const S = Math.random() < .5 ? -1 : 1, T1 = rnd(1.3, 2.2); f.m = 'glide'; while (e < T1) { const dt = yield; e += dt; const h = G.hero, a = e * 1.7 * S, tx = h.x + Math.sin(a + (S > 0 ? 0 : 2)) * 280, ty = h.y - 230 + Math.sin(a * 2) * 40; f.vx = damp(f.vx, clamp((tx - f.x) * 2, -330, 330), 2.6, dt); f.vy = damp(f.vy, clamp((ty - f.y) * 2, -260, 260), 2.6, dt); if (Math.abs(f.vx) > 20) f.dir = sgn(f.vx); }
      if (!f.sees(700, 460)) return; f.face(); f.tell(10, -20); yield* f.mode('fold', .46, brake(f, 6)); const h = G.hero, vx = clamp((h.x - f.x) * 1.9, -640, 640) || 200, dy = h.y - 30 - f.y; f.dir = sgn(vx); Snd.s('wing', 1.2); yield* f.mode('swoop', .95, (dt, q) => { f.vx = vx; f.vy = Math.cos(q * PI) * dy * 3.2; if (f.hitX) f.vx = 0; f.strike([-34, -40, 40, 4]); }); yield* f.mode('glide', .6, dt => { f.vy = damp(f.vy, -160, 3, dt); f.vx = damp(f.vx, 0, 1, dt); }); },
    draw() { } },

  // ---- fat little ticks made of fingers. The Brood sheds them
  nurseling: { w: 32, h: 28, hp: 9, tears: 2, poise: 6, big: 90, col: [220, 110, 90], *ai(f) {
      f.m = 'idle'; f.vx = 0; while (!knows(f, 380, 260)) { if (Math.random() < .01) { f.dir *= -1; hop(f, f.dir * 60, -150); } yield; } yield* f.mode('idle', rnd(.05, .5)); f.face(); yield* f.mode('wind', .2, brake(f)); const d = Math.abs(f.hd), near = d < 170; if (near) f.tell(0, -22); hop(f, f.dir * (near ? clamp(d * 2.2, 200, 380) : rnd(170, 300)), near ? -400 : -rnd(220, 340)); if (f.edge() && !near) f.vx *= .3; yield* landed(f, () => { f.m = 'atk'; f.strike([-16, -28, 18, 0]); }); f.vx = 0; yield* f.mode('rest', near ? .7 : .15, brake(f)); },
    draw() { } },

  // ---- a heap of bodies by the wall. It has been a heap for so long that nobody counts it
  wallmaw: { w: 104, h: 34, hp: 78, tears: 26, poise: 50, mass: 1, big: 280, contact: 0, stun: 1.6, col: [220, 60, 50], boxes(f) { const u = f.u || 0; return [{ x0: f.x - 50, x1: f.x + 50, y0: f.y - 30 - u * 100, y1: f.y }]; }, *ai(f) {
      f.u = 0; f.vx = 0; f.m = 'idle'; while (!(f.sees(140, 150) || f.hp < f.max && Math.abs(f.hd) < 260)) yield; f.tell(0, -40); yield* f.mode('wind', .5, (dt, q) => { f.u = easeOut(q) * .85; }); Snd.s('roar', 1.4); shake(4); yield* f.mode('atk', .2, (dt, q) => { f.u = .85 + q * .15; f.strike([-58, -146, 58, 0]); }); yield* f.mode('hold', .5); let n = 0; while (Math.abs(f.hd) < 260 && n++ < 2) { f.face(); f.tell(50, -60); yield* f.mode('reach', .5); Snd.s('slash2', .7); yield* f.mode('grab', .22, () => f.strike([20, -74, 178, -2])); yield* f.mode('rest', .7); } yield* f.mode('sink', .8, (dt, q) => { f.u = 1 - q; }); f.u = 0; yield* f.mode('idle', .8); },
    draw() { } },
});
function r2(i) { return Math.sin(i * 12.9898) * .5 + Math.sin(i * 78.233) * .5; }
Object.assign(AURA, { flensman: [6, -122, 60, .25], churn: [0, -40, 70, .2], strider: [10, -200, 80, .15] });
