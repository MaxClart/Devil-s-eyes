'use strict';
// ---------- THE LYCORIS ANGEL: the endgame boss, her waking, her weakening, and the absorption ----------
BOSS_INFO.angel = { name: 'Lycoris Angel', title: 'Warden of Farewells', say: [], end: '' };

// ---- small stage tools: captions, letterbox, camera, overlays ----
const Cap = { say(text, dur = 3, who) { G.cap = { text, t: 0, dur, who }; } };
(() => {
  const ct0 = camTarget;
  camTarget = function (h) { const L = G.camLook; if (!L) { const p = ct0(h), b = G.boss; if (b && b.id === 'angel') { const w = G.room.w * T, hh = G.room.h * T; p[0] = clamp(p[0] + clamp((b.x - h.x) * .42, -330, 330), 0, w - VW); p[1] = clamp(p[1] - clamp((h.y - b.y) * .3, 0, 50), 0, hh - VH); } return p; } const W = G.room.w * T, H = G.room.h * T; let x = L.x - VW / 2, y = L.y - VH / 2; x = W <= VW ? (W - VW) / 2 : clamp(x, 0, W - VW); y = H <= VH ? (H - VH) / 2 : clamp(y, 0, H - VH); return [x, y]; };
  const hud0 = drawHUD;
  drawHUD = function (c, dt) {
    const S = G.scene; if (!S || !S.hud) hud0(c, dt);
    if (G.flags.angel && !S) Lyc.badge(c);
    if (S) { S.bars = damp(S.bars, S.barT === undefined ? 1 : S.barT, 3, dt || .016); const bh = 78 * S.bars; c.fillStyle = '#040106'; c.fillRect(0, 0, VW, bh); c.fillRect(0, VH - bh, VW, bh); if (S.wash > .01) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, VW / 2, VH / 2, 80, 760, `rgba(190,30,120,${S.wash * .55})`, `rgba(70,10,120,${S.wash * .7})`); c.fillRect(0, 0, VW, VH); c.restore(); } if (S.flash > .01) { c.fillStyle = `rgba(255,${210 - S.flash * 40 | 0},255,${S.flash})`; c.fillRect(0, 0, VW, VH); } }
    const K = G.cap; if (K) { K.t += dt || .016; const a = clamp(Math.min(K.t * 4, (K.dur - K.t) * 3), 0, 1); c.globalAlpha = a; text(c, K.text, VW / 2, VH - (S ? 104 : 118), 25, K.who === 'eye' ? '#ffb0bc' : K.who === 'auren' ? '#e8ecff' : '#f0d4ff', 'center', { it: 1, sp: 1 }); c.globalAlpha = 1; if (K.t > K.dur) G.cap = null; }
  };
  // clean stage when a room loads
  const lr0 = loadRoom; loadRoom = function (id) { if (G.scene && G.hero) { G.hero.auto = null; } G.scene = null; G.camLook = null; G.cap = null; G.wallBroken = false; return lr0(id); };
  // the boss is spawned asleep inside the wall
  const sb0 = spawnBoss; spawnBoss = function (id, x, y) { const b = sb0(id, x, y); if (id === 'angel') { b.y = b.floor - 280; b.m = 'wall'; b.pose = { eye: 0, wall: 1, wing: 0, kn: 0, cry: 0 }; b.dir = -1; b.ghost = true; b.rage = angelRage; b.dcv = 0; } return b; };
  const st0 = startBoss; startBoss = function (b) { if (b.id !== 'angel') return st0(b); angelStart(b); };
})();

function angelStart(b) {
  const h = G.hero, seen = G.flags.met_angel; G.flags.met_angel = 1; for (const g of G.gates) if (g.boss) g.shut = true; Snd.s('gate'); b.awake = true; h.auto = { dir: 0, t: 9999 }; h.vx = 0; In.clear();
  G.scene = { bars: 0, hud: true, wash: 0, flash: 0 }; b.ai = angelIntro(b, seen); b.m = 'wall';
}
function* angelIntro(b, seen) {
  const h = G.hero, sp = seen ? 2.6 : 1, W = t => b.wait(t / sp), S = G.scene, P = b.pose; Snd.play('none'); G.camLook = { x: b.x - 220, y: b.floor - 330 };
  yield* W(1.6); // stillness. a statue in a wall of flowers
  yield* b.wait(2.2 / sp, (dt, q) => { P.eye = ease(q); if (Math.random() < dt * 3) FX.add({ k: 'mote', x: b.x + rnd(-60, 60), y: b.y - rnd(40, 240), vx: 0, vy: -20, life: 1.4, s: 2, col: [255, 120, 200] }); }); Snd.s('gaze', .5);
  Cap.say('...', 1.2); yield* W(.8);
  yield* b.wait(1.5 / sp, (dt, q) => { P.wall = lerp(1, .45, ease(q)); P.armF = [14 + ease(q) * 8, -120 - ease(q) * 22]; P.head = Math.sin(q * 3) * .06; if (Math.random() < dt * 8) FX.petals(b.x + rnd(-30, 30), b.y - rnd(30, 150), 1, [190, 110, 255]); }); Snd.s('wing', .4);
  if (!seen) { Cap.say('"Is it already morning?"', 2.2); } yield* W(1.4);
  b.m = 'kneel1'; yield* b.wait(2.4 / sp, (dt, q) => { const k = ease(q); P.kn = k; P.eye = 1; P.cry = 0; P.armF = [lerp(22, 30, k), lerp(-140, -100, k)]; P.wall = lerp(.45, .2, k); P.lean = k * .14; if (q > .5 && Math.random() < dt * 5) FX.dust(b.x + rnd(-40, 40), b.y, 1, 0, [150, 80, 190]); });
  if (!seen) Cap.say('"Forgive me. I cannot stay still any longer."', 2.6); yield* W(1.8); Snd.s('bell', .7); shake(2);
  // the impact
  Snd.s('slam', 1.5); Snd.s('roar', 1.4); shake(38); S.flash = .9; G.wallBroken = true; for (const o of G.things) if (o.t === 'angelwall') o.age = 0;
  for (let i = 0; i < 3; i++) { FX.debris(b.x + rnd(-120, 120), b.y - rnd(60, 280), 12, BIOME.lycoris.stone); FX.petals(b.x + rnd(-90, 90), b.y - rnd(40, 260), 26, [200, 110, 255]); FX.ring(b.x, b.y - 140, 300 + i * 150, [255, 110, 200], .8, 10); }
  b.m = 'burst'; yield* b.wait(.55, (dt, q) => { S.flash = Math.max(0, .9 - q * 1.2); P.wing = easeOut(q); P.kn = lerp(1, .0, ease(q)); P.lean = lerp(.14, -.1, q); P.wa = lerp(-.4, -.2, q); P.armF = [26, -230]; P.armB = [-4, -234]; P.wall = 0; shake(14 * (1 - q)); if (Math.random() < dt * 40) { FX.debris(b.x + rnd(-140, 140), b.y - rnd(60, 300), 2, BIOME.lycoris.stone); } });
  b.m = 'rise'; Snd.s('wing', 1.2); const y0 = b.y, y1 = b.floor - 190; yield* b.wait(1.5 / sp, (dt, q) => { const k = easeOut(q); b.y = lerp(y0, y1, k); b.x = lerp(b.x, b.x - 180, k * .03); P.flap = Math.sin(q * 26) * .8; P.wing = 1; P.kn = 0; P.lean = 0; P.armF = null; P.armB = null; if (Math.random() < dt * 20) FX.petals(b.x + rnd(-120, 40), b.y - rnd(60, 240), 1, [200, 110, 255]); G.camLook.x = lerp(G.camLook.x, b.x - 160, 2 * dt); });
  b.pose = null; b.ghost = false; b.m = 'idle'; G.boss = b; G.scene = null; G.camLook = null; h.auto = null; In.clear(); G.bossCard = { t: 0, name: 'Lycoris Angel', title: 'Warden of Farewells' }; Snd.s('roar', 1.7); shake(12); Snd.play('angel');
  b.ai = b.brain(); yield 0;
}
function* angelRage() {
  const f = this; f.vx = f.vy = 0; f.ghost = true; f.noclip = false; f.m = 'roar'; Snd.s('roar', .8); Snd.s('scream', .7); shake(20); FX.ring(f.x, f.y - 150, 520, [255, 120, 210], 1, 12); FX.petals(f.x, f.y - 160, 70, [210, 130, 255]); FX.feathers(f.x, f.y - 160, 18);
  Cap.say('"I only wanted to keep them company."', 3.4); LycArts.setShore(1); LycArts.impact(.2, 1); LycArts.mandala(f, 160, 330, LycArts.red, 1.8); f.sang = 0; Snd.play('angel2'); const y0 = f.y;
  yield* f.wait(1.6, (dt, q) => { f.dcv = lerp(0, .55, ease(q)); f.y = lerp(y0, f.floor - 70, ease(q)); if (Math.random() < dt * 30) FX.petals(f.x + rnd(-140, 60), f.y - rnd(60, 260), 1, [180, 120, 200]); });
  yield* f.wait(.6); f.ghost = false;
}

// ---- the fight ----
const lerpAng = (a, b, t) => lerp(a, b, t);
SPEC.angel = {
  w: 64, h: 250, fly: 1, lift: 150, hp: 2800, poise: 260, tears: 0, mass: 1, big: 460, depth: 3, col: [226, 110, 255], music: 'angel',
  // ---- her rites (2026-12-24, third design). Every effect and wound lives in js/lycarts.js; here she only decides, moves and rests.
  // First half, the garden: thread, scythe, waltz, cage, wheel, organ, fall. Second half, the Other Shore: tide and a Hundred Farewells join, everything chains, and she tires.
  *ai(f) {
    const L = LycArts, p2 = f.phase > 1, A = arena()[0], B = Math.min(arena()[1], G.room.id === 'ly4' ? 46.4 * T : 1e9), mid = (A + B) / 2, FL = f.floor, hero = G.hero, IN = (x, m = 60) => clamp(x, A + m, B - m);
    f.halo = 0; f.dcv = p2 ? .3 + .5 * clamp(1 - f.hp / (f.max * .52), 0, 1) : 0;
    const rest = function* (t) { yield* f.mode('rest', t * (p2 ? 1.45 : 1)); };
    const side = () => hero.x < mid ? 1 : -1, near = d => IN(hero.x + (f.x < hero.x ? -d : d));
    const hits = b => B2 => { const d = f.dir; return overlap({ x0: f.x + (d > 0 ? b[0] : -b[2]), x1: f.x + (d > 0 ? b[2] : -b[0]), y0: f.y + b[1], y1: f.y + b[3] }, B2); }, blow = b => L.wound({ side: 'foe', x: f.x }, hits(b));
    const forced = f.next; f.next = null; let move = forced;
    if (!move && p2 && !f.sang) { f.sang = 1; move = 'hundred'; }
    if (!move) { const far = Math.abs(f.hd) > 460; move = pickMove(f, p2 ? [['tide', 1.5], ['thread', 1.3], ['scythe', far ? .7 : 1.5], ['waltz', 1.4], ['cage', 1.2], ['organ', 1], ['hundred', f.hp < f.max * .25 ? .9 : .35]] : [['thread', 1.5], ['scythe', far ? .8 : 2], ['waltz', 1.5], ['cage', 1.3], ['wheel', 1.4], ['organ', 1.2], ['fall', 1.4]]); }
    switch (move) {
      // RED THREAD: she strings the air, then pulls. The gaps are always there; the second web leans the other way
      case 'thread': {
        yield* glide(f, IN(hero.x + side() * 360, 90), FL - 170, .5, () => f.face()); f.face(); f.tell(56, -215); yield* f.mode('wCast', .35);
        for (let v = 0; v < (p2 ? 3 : 2); v++) {
          f.face(); const s = v % 2 ? 1 : -1, cx = hero.x + hero.vx * .25, D = v ? .82 : 1.02;
          if (v < 2) for (let i = -3; i <= 3; i++) { const x = cx + i * 172 + rnd(-14, 14); if (x > A - 120 && x < B + 120) L.thread({ x0: x - s * 170, y0: FL + 6, x1: x + s * 210, y1: FL - 600, delay: D + Math.abs(i) * .05, quiet: i !== 0 }); }
          else { L.thread({ x0: A - 40, y0: FL - 34, x1: B + 40, y1: FL - 34, delay: 1 }); L.thread({ x0: A - 40, y0: FL - 236, x1: B + 40, y1: FL - 236, delay: 1, quiet: 1 }); }
          f.m = 'string'; yield* f.wait(D - .1); f.m = 'pull'; f.q = 0; yield* f.wait(.38);
        }
        yield* rest(.75); break; }
      // PETAL SCYTHE: low, rising, and down. The first is leapt, the second thrown, the third splits the ground in lilies
      case 'scythe': {
        yield* glide(f, near(190), FL - 18, .42, () => f.face()); f.face(); f.tell(110, -60); yield* f.mode('wWing', .52);
        f.m = 'wing'; f.vx = f.dir * 330; Snd.s('heavy', .9); L.arc({ on: f, ax: 40, ay: -70, x: f.x, y: f.y, dir: f.dir, r: 262, a0: -.9, a1: 1.05, w: 92, sy: .34, life: .34, show: 1 }); yield* f.wait(.17, () => blow([-20, -92, 300, 0])); f.vx = 0; yield* f.wait(.14);
        f.face(); f.tell(70, -30); yield* f.mode('wWing2', p2 ? .3 : .4); f.m = 'wing2'; Snd.s('slash', .7); f.vx = f.dir * 160; L.arc({ on: f, ax: 30, ay: -130, x: f.x, y: f.y, dir: f.dir, r: 210, a0: 1.3, a1: -1.5, w: 84, life: .34 }); L.arc({ side: 'foe', x: f.x + f.dir * 120, y: FL - 96, dir: f.dir, sp: 640, r: 104, a0: -1.25, a1: 1.25, w: 46, life: 1.5 }); yield* f.wait(.18, () => blow([-20, -300, 240, -10])); f.vx = 0; yield* f.wait(.22);
        f.face(); f.tell(0, -285); yield* f.mode('wOver', .56); f.m = 'over'; f.q = 0; Snd.s('heavy', .7); L.arc({ on: f, ax: 24, ay: -120, x: f.x, y: f.y, dir: f.dir, r: 240, a0: -2.1, a1: 1.15, w: 104, life: .4 }); const d = f.dir, x0 = f.x; yield* f.wait(.12, () => blow([0, -300, 262, 0])); shake(13); Snd.s('slam', .8); L.impact(.07); FX.debris(x0 + d * 190, FL, 14, BIOME[G.room.b].stone); FX.dust(x0 + d * 190, FL, 16);
        for (let i = 0; i < 8; i++) { const x = x0 + d * (250 + i * 104); if (x > A - 20 && x < B + 20) L.stem({ x, delay: .16 + i * .075, h: 200 + i * 10, y: FL, quiet: i % 2 }); }
        if (p2) for (let i = 0; i < 6; i++) { const x = x0 - d * (130 + i * 118); if (x > A - 20 && x < B + 20) L.stem({ x, delay: .5 + i * .075, h: 220, y: FL, quiet: i % 2 }); }
        yield* f.mode('over', .3); yield* rest(1); break; }
      // SIX-WING WALTZ: she cuts through you and is gone; a breath later her echo makes the same cut
      case 'waltz': {
        const n = p2 ? 4 : 3; let s = sgn(f.x - hero.x) || 1;
        for (let i = 0; i < n; i++) {
          let x0 = hero.x + s * 340; if (x0 < A + 30 || x0 > B - 30) { s = -s; x0 = IN(hero.x + s * 340, 30); } const hi = i % 2 ? 1 : 0; yield* glide(f, x0, FL - 14 - hi * 96, i ? .24 : .45); f.dir = -s; f.tell(60, -150); yield* f.mode('wLunge', i ? .3 : .5);
          const x1 = IN(hero.x - s * 340, 30), y = FL - 74 - hi * 74, pic = L.snap((f.m = 'lunge', f), L.red, 640, 640, 200); Snd.s('wing', 1.4); L.cutline({ x0, y0: y, x1, y1: y, w: 24, hw: 34, ox: x0 }); L.echo({ pic, delay: .62, dx: (x1 - x0) * .3, fn: () => L.cutline({ x0, y0: y, x1, y1: y, w: 18, hw: 30, ox: x0 }) });
          const xs = f.x; f.noclip = true; yield* f.wait(.13, (dt, q) => { f.x = lerp(xs, x1, easeOut(q)); FX.petals(f.x, f.y - 110, 2, L.red.g); }); f.noclip = false; f.m = 'lunge'; yield* f.wait(.12); s = -s; }
        f.face(); yield* rest(1.05); break; }
      // THE CLOSING FLOWER: three flowers where you stand, where you go, and where you stop
      case 'cage': {
        yield* glide(f, IN(hero.x + side() * 330, 90), FL - 200, .5, () => f.face()); f.face(); f.tell(30, -262); yield* f.mode('wCast', .4);
        const n = p2 ? 5 : 4; for (let i = 0; i < n; i++) { f.face(); f.m = i % 2 ? 'string' : 'cast'; L.cage({ x: IN(hero.x + hero.vx * (i ? .3 : .1), 0), y: Math.min(FL - 60, hero.y - 50), r: 150 + (i === n - 1 ? 70 : 0), delay: i === n - 1 ? 1.15 : .92 }); yield* f.wait(i === n - 2 ? .75 : .56); }
        yield* f.wait(.7); yield* rest(.8); break; }
      // THE HALO WHEEL: thrown on its rim, turned back by the wall, caught again. Plumes fall while it rolls
      case 'wheel': {
        const s = side(); yield* glide(f, s > 0 ? B - 110 : A + 110, FL - 60, .65, () => f.face()); f.dir = -s; f.tell(0, -300); yield* f.mode('wHalo', .7); f.halo = 1; Snd.s('heavy', 1.3); L.wheel({ x: f.x - s * 70, y0: FL - 220, dir: -s, sp: 660, turns: 1, arena: [A, B] }); f.m = 'throw'; yield* f.wait(.75);
        for (let i = 0; i < 5; i++) { L.plume({ x: IN(hero.x + hero.vx * .35 + rnd(-30, 30), 10), delay: .72, y: FL }); f.m = 'throw'; yield* f.wait(.5); }
        let e = 0; while (e < 3 && G.shots.some(q => q.r === 54 && !q.gone)) { const dt = yield; e += dt; } f.halo = 0; Snd.s('get', 1.3); yield* rest(.8); break; }
      // THE FEATHER ORGAN: the sky is a row of keys. They are struck in order, then back again, with one rest left in each bar
      case 'organ': {
        yield* glide(f, mid, FL - 330, .65); f.tell(0, -170); yield* f.mode('wCocoon', .6); Snd.s('bell', .8); f.m = 'open'; f.q = 0; const n = Math.floor((B - A) / 78);
        for (let v = 0; v < (p2 ? 3 : 2); v++) { const g = clamp(Math.round((hero.x - A) / 78) + (Math.random() < .5 ? -3 : 3), 1, n - 3); for (let i = 0; i <= n; i++) if (i < g || i > g + 1) L.plume({ x: A + 10 + i * 78, delay: 1 + (v % 2 ? n - i : i) * .05, y: FL, len: 170 }); yield* f.wait(1 + n * .05 + .25); }
        yield* glide(f, f.x, FL - 10, .6); yield* rest(1.1); break; }
      // THE FALL: folded wings, straight down. A flower opens where she lands
      case 'fall': {
        yield* glide(f, IN(hero.x + side() * 130, 30), FL - 400, .5); f.face(); f.tell(0, -230); yield* f.mode('wDive', .5, (dt, q) => { if (q < .7) f.x = damp(f.x, IN(hero.x, 20), 7, dt); });
        const x = f.x, y0 = f.y; L.cutline({ x0: x, y0: y0 - 200, x1: x, y1: FL, w: 40, show: 1, snd: 'wing' }); f.m = 'dive'; f.noclip = true; yield* f.wait(.16, (dt, q) => { f.y = lerp(y0, FL, q * q); blow([-54, -240, 54, 0]); }); f.noclip = false; f.y = FL; L.impact(.09); slamAt(x, FL, 130, L.red.g); L.mandala({ x, y: FL }, 40, 230, L.red, .9);
        for (let i = 1; i <= 6; i++) for (const d of [-1, 1]) { const X = x + d * (60 + i * 112); if (X > A - 20 && X < B + 20) L.stem({ x: X, delay: .2 + i * .1, h: 180 + i * 12, y: FL, quiet: d > 0 || i % 2 }); } yield* f.mode('land', .5); yield* rest(1); break; }
      // THE RED TIDE: the river answers her. Two waves, and the flowers wait where you land
      case 'tide': {
        yield* glide(f, mid, FL - 270, .7); f.tell(0, -240); yield* f.mode('sing', .55); Snd.s('scream', .7); const s = side();
        L.tide({ dir: s }); yield* f.mode('sing', 1.1); L.tide({ dir: -s, h: 96 }); yield* f.mode('sing', .9); L.cage({ x: hero.x, y: FL - 70, r: 140, delay: 1.05 }); yield* f.mode('sing', 1.1); L.tide({ dir: s, sp: 520, h: 112 }); yield* f.mode('sing', 1.3); yield* glide(f, f.x, FL - 10, .6); yield* rest(1.1); break; }
      // A HUNDRED FAREWELLS: her eyes, then the whole sky strung through you, cut after cut, and one flower for everything at the end. It empties her
      case 'hundred': {
        yield* glide(f, mid, FL - 250, .7); f.ghost = true; f.tell(0, -212); yield* f.mode('wCocoon', .5); Snd.s('gaze', .8); Snd.s('scream', .6);
        L.scene(1.05, (c, t, q) => { c.fillStyle = `rgba(6,0,8,${.6 * Math.min(1, t * 6) * (1 - clamp((t - .85) / .2, 0, 1))})`; c.fillRect(0, 0, VW, VH); const k = easeOut(clamp(t / .16, 0, 1)) * (1 - ease(clamp((t - .85) / .2, 0, 1))); L.eyes(c, VH * .43, 250, k, t, L.red); if (t > .2) { c.globalAlpha = k; text(c, 'A HUNDRED FAREWELLS', VW / 2, VH * .77, 40, '#fff4f5', 'center', { sp: 12 }); c.globalAlpha = 1; } }); yield 0;
        f.m = 'open'; f.q = 0; const n = 9; for (let i = 0; i < n; i++) { const a = [-.35, .5, 1.25, -.9, .1, -1.35, .8, -.6, .3][i], cx = hero.x + hero.vx * .22, cy = clamp(hero.y - 50, FL - 300, FL - 40), R = 900; L.thread({ x0: cx - Math.cos(a) * R, y0: cy - Math.sin(a) * R, x1: cx + Math.cos(a) * R, y1: cy + Math.sin(a) * R, delay: .68, w: 19, ox: cx }); f.m = i % 2 ? 'string' : 'pull'; f.q = 0; yield* f.wait(.36 - i * .008); }
        yield* f.wait(.7); f.tell(0, -170); const far = hero.x < mid ? 1 : -1; L.cage({ x: mid, y: FL - 150, r: 420, delay: 1.5, n: 17 }); Cap.say('"Stay where the petals are not."', 1.6); yield* f.mode('wCocoon', 1.45); L.impact(.16, 1); f.m = 'open'; f.q = 0; yield* f.wait(.5);
        f.ghost = false; yield* glide(f, f.x, FL, .7); yield* f.mode('stunned', 3); break; }
    }
  },
  // when her health reaches zero: the absorption
  *fall(f) {
    LycArts.setShore(0); G.lycCut = null; const h = G.hero; f.alpha = 1; f.noclip = false; f.ghost = true; f.dcv = 1; h.auto = { dir: 0, t: 9999 }; G.scene = { bars: 0, hud: true, wash: 0, flash: 0 }; Snd.play('none'); f.pose = { eye: 1, cry: 1, wing: 1, kn: 0, wa: 0 }; const P = f.pose; f.m = 'kneelfall';
    G.camLook = { x: (f.x + h.x) / 2, y: f.floor - 170 }; const y0 = f.y;
    yield* f.wait(1.9, (dt, q) => { f.y = lerp(y0, f.floor, ease(q)); P.wing = lerp(1, .35, ease(q)); P.kn = ease(q); P.lean = ease(q) * .1; P.flap = Math.sin(q * 9) * .4 * (1 - q); if (Math.random() < dt * 24) FX.petals(f.x + rnd(-120, 30), f.y - rnd(60, 250), 1, [180, 110, 210]); f.dir = sgn(h.x - f.x) || f.dir; G.camLook.x = (f.x + h.x) / 2; }); f.y = f.floor; Snd.s('land'); shake(8);
    { P.noHalo = 1; const hx = f.x + f.dir * 6, hy = f.y - 235; G.shots.push({ x: hx, y: hy, r: 1, t: 0, vy: -60, life: 1.5, up(s, dt) { if (s.hit) return; s.vy += 620 * dt; s.y += s.vy * dt; s.x += f.dir * 46 * dt; if (s.y > f.floor - 8) { s.y = f.floor - 8; s.hit = s.t; Snd.s('break', 1.5); Snd.s('bell', 1.6); FX.burst(s.x, s.y, 26, [255, 230, 255], 300); FX.ring(s.x, s.y, 190, [240, 200, 255], .8, 4); } }, draw(c) { const k = this.hit ? clamp((this.t - this.hit) / .8, 0, 1) : 0; if (k >= 1) return; c.save(); c.globalAlpha *= 1 - k; glow(c, this.x, this.y, 80, [255, 210, 255], .6 * (1 - k)); Lyc.halo(c, this.x, this.y, 38 + k * 30, 11 + k * 3, this.t * 1.4 * (this.hit ? 0 : 1), this.t, .3 + k * .6); c.restore(); } }); }
    Snd.play('angel2'); Cap.say('"...no."', 1.5);
    const walk = () => { const dx = f.x - h.x; h.dir = sgn(dx); h.auto = { dir: Math.abs(dx) > 140 ? sgn(dx) : 0, t: .2 }; G.camLook.x = (f.x + h.x) / 2; };
    yield* f.wait(1.7, (dt, q) => { walk(); P.wing = lerp(.35, .2, ease(q)); P.head = -.22 * q; const k = ease(q); P.armF = [lerp(30, 84, k), lerp(-100, -176, k)]; P.armB = [lerp(-20, 78, k), lerp(-104, -168, k)]; });
    Cap.say('"Please... not yet. I haven\'t finished."', 2.6); yield* f.wait(2.6, () => walk());
    Cap.say('"They still need someone to see them off. Please... don\'t let me end."', 3.2); yield* f.wait(3, () => walk());
    // the Eye answers
    Cap.say('The Devil\'s Eye shudders against her chest.', 2.2, 'eye'); G.gazing = true; h.blood = h.maxblood; Snd.s('gaze'); let pulse = 0;
    const eyePos = () => { const R = h.rig(); return h.W(R.at(8, -22.5)); };
    yield* f.wait(2.4, (dt, q) => { walk(); h.pulse = 1; G.scene.wash = q * .5; shake(2 + q * 5); pulse -= dt; if (pulse <= 0) { pulse = .32 - q * .18; const e = eyePos(); FX.ring(e[0], e[1], 120 + q * 160, [255, 40, 90], .6, 6); Snd.s('pdodge', .6); } if (Math.random() < dt * 30) { const e = eyePos(); FX.add({ k: 'mote', x: e[0] + rnd(-50, 50), y: e[1] + rnd(-50, 50), vx: 0, vy: 0, life: .5, s: 2.4, col: [255, 60, 110] }); } });
    Cap.say('"...Forgive me."', 2.2, 'auren'); h.auto = { dir: 0, t: 9999 }; h.dir = sgn(f.x - h.x); yield* f.wait(1.2);
    // the soul is pulled out, the body follows
    const parts = [], scene = { x: f.x, y: f.y, r: 1, t: 0, life: 999, up(s, dt) { s.t += dt; for (const p of parts) p.t += dt; }, draw(c) { const e = eyePos(), q = this.T || 0; for (const p of parts) { const u = clamp((p.t - p.delay) / p.dur, 0, 1); if (u <= 0 || u >= 1) continue; const k = easeIn(u), px = lerp(p.x0, e[0], k) + Math.cos(p.a + u * 7) * p.sw * Math.sin(u * PI), py = lerp(p.y0, e[1], k) + Math.sin(p.a + u * 7) * p.sw * Math.sin(u * PI); if (p.kind) glow(c, px, py, 12, [255, 80, 140], .8 * (1 - u * .4)); else if (p.fth) { c.save(); c.globalAlpha *= 1 - u * .3; Angel.feather(c, px, py, p.a + u * 8, p.s * 5 * (1 - u * .7), p.s * .55 * (1 - u * .6), -.1, u < .5 ? '#f4e6ff' : '#ffb0cc', 'rgba(190,30,90,.7)', 1); c.restore(); } else Lyc.petal(c, px, py, p.s * (1 - u * .5), p.a + u * 9, p.col, 1 - u * .3); } glow(c, e[0], e[1], 70 + q * 150, [255, 40, 100], .5 + q * .5); glow(c, e[0], e[1], 40 + q * 90, [210, 120, 255], .4 + q * .5); if (this.soul) { const u = this.soul, sx = lerp(f.x, e[0], easeIn(u)) + Math.sin(u * 14) * 40 * (1 - u), sy = lerp(f.y - 160, e[1], easeIn(u)) - Math.sin(u * PI) * 90, s = lerp(.55, .05, easeIn(u)); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * (1 - u * .4); c.translate(sx, sy + 125 * s); c.rotate(u * 3.1 * (f.dir || 1)); c.scale(s * f.dir, s); Angel.draw(c, { t: G.time, kn: 1, wing: .5, decay: .2, eye: 1, wb: 0, glow: 1, own: scene }); c.restore(); glow(c, sx, sy, 60, [255, 180, 230], .9 * (1 - u)); } } };
    G.shots.push(scene); f.m = 'absorbed';
    const emit = (n, q) => { for (let i = 0; i < n; i++) parts.push({ x0: f.x + rnd(-60, 70), y0: f.y - rnd(20, 250), t: 0, delay: rnd(0, .25), dur: rnd(.9, 1.6), a: rnd(TAU), sw: rnd(30, 120), kind: Math.random() < .3, fth: Math.random() < .45, s: rnd(5, 12), col: Math.random() < .5 ? 'rgb(190,100,255)' : 'rgb(255,70,130)' }); };
    Snd.s('heal', .6); Snd.s('roar', .6);
    yield* f.wait(5.2, (dt, q) => { scene.T = q; G.scene.wash = .5 + Math.sin(q * 22) * .12 + q * .3; h.pulse = 1; shake(3 + q * 6); P.wing = lerp(.2, .06, q); f.alpha = 1 - clamp((q - .22) / .72, 0, 1); if (q > .12) emit(Math.round(dt * 150 * (1 - q * .4))); if (q > .18) scene.soul = clamp((q - .18) / .6, 0, 1); if (Math.random() < dt * 3) { const e = eyePos(); FX.ring(e[0], e[1], 260, [255, 90, 190], .7, 8); } if (q > .15 && Math.random() < dt * 2.5) Snd.s('perfect', .6 + Math.random() * .5); });
    scene.soul = 1; Snd.s('get'); Snd.s('hitbig'); shake(24); G.scene.flash = 1; const e = eyePos(); for (let i = 0; i < 3; i++) FX.ring(e[0], e[1], 300 + i * 160, [255, 120, 200], 1, 12); FX.petals(e[0], e[1], 50, [220, 120, 255]); FX.burst(e[0], e[1], 60, [255, 60, 120], 560); G.gazing = false;
    yield* f.wait(.2); f.alpha = 0; f.ghost = true; scene.gone = true; G.boss = null; G.flags.boss_angel = 1; G.flags.angel = 1; G.flags.form = 'auren'; h.hp = h.maxhp; h.blood = h.maxblood; openArena(); Save.write();
    yield* f.wait(1.6, (dt, q) => { G.scene.flash = Math.max(0, 1 - q * 1.2); G.scene.wash = Math.max(0, .8 - q * .8); });
    if (typeof DW !== 'undefined') yield* DW.play(f); // the Devil wakes (js/devilwake*.js)
    f.dead = true; G.scene.barT = 0; G.camLook = null; h.auto = null; Snd.play('lycoris'); In.clear();
    G.later = { t: .9, fn: () => { G.scene = null; openDialog({ name: 'The Devil\'s Eye', tablet: true, lines: ['It is not a death. It is a keeping. The Eye closes on her the way a hand closes on a flower, and something that was never meant to end is, for the first time, held.', 'Something stirs behind it that is not you. It is patient. It is grateful. It is afraid, a little, of the dark that you carry.', `Her wings are yours to wear now. Press ${keyName('switch')} to change between Auren and the Lycoris Angel, in the field or in the middle of a fight.`, `As her, ${keyName('special')} ties your enemies with the Red Thread. With up, a flower closes on them and bursts her marks. With down, a garden of rest grows at your feet.`, `Six petals light as she fights. When all six burn, press ${keyName('heavy')} and ${keyName('special')} together.`], after: () => { toast(`Lycoris Angel joined you. ${keyName('switch')}: switch character`); Save.write(); } }); } };
    while (true) { yield; }
  },
  draw(c, f, t) {
    const dc = f.dcv || 0, o = { t, wing: .85, flap: Math.sin(t * 4) * .7, decay: dc, eye: 1, wsz: 1.1 - dc * .3, brooch: 'bud', cry: f.phase > 1 || f.m === 'kneelfall' ? 1 : .3, glow: .9, hl: 1.2, bud: 1 }, q = f.q || 0, m = f.m;
    if (m === 'wWing' || m === 'wWing2') { o.wing = 1; o.wa = lerp(0, -1.1, ease(q)); o.wb = o.wa; o.lean = -.1 * q; o.armF = [10, -250]; o.flap = 0; }
    else if (m === 'wing' || m === 'wing2') { o.wing = 1; o.wa = lerp(-1.1, 3.1, easeOut(Math.min(1, q * 1.6))); o.wingFront = true; o.lean = .18; o.wsz = 1.25 - dc * .3; o.flap = 0; }
    else if (m === 'wCast' || m === 'cast' || m === 'sing') { o.armF = [34, -262 + Math.sin(t * 6) * 4]; o.armB = [-6, -262]; o.glow = 1.3; o.wing = m === 'sing' ? .7 : 1; o.flap = Math.sin(t * 7) * .5; }
    else if (m === 'wHalo') { o.armF = [lerp(27, 10, ease(q)), lerp(-103, -285, ease(q))]; o.wing = 1; o.lean = -.12 * q; o.flap = 0; o.crown = 1 + q * .8; }
    else if (m === 'throw') { o.armF = [62, -196]; o.lean = .12; o.wing = 1; o.flap = Math.sin(t * 3) * .4; }
    else if (m === 'wCocoon') { o.wing = lerp(1, .55, ease(q)); o.wa = lerp(0, 3.3, ease(q)); o.wb = lerp(0, 2.2, ease(q)); o.wingFront = true; o.head = .25 * q; o.eye = 1 - q; o.flap = 0; }
    else if (m === 'open') { const k = easeOut(Math.min(1, q * 7)); o.wing = lerp(.55, 1, k); o.wa = lerp(3.3, 0, k); o.wb = lerp(2.2, 0, k); o.armF = [58, -215]; o.armB = [-50, -212]; o.head = -.2; o.flap = Math.sin(t * 5) * .3 * k; }
    else if (m === 'string') { o.wing = 1; o.armF = [64, -236 + Math.sin(t * 9) * 5]; o.armB = [-58, -232 - Math.sin(t * 9) * 5]; o.glow = 1.3; o.flap = Math.sin(t * 5) * .4; }
    else if (m === 'pull') { const k = easeOut(Math.min(1, q * 3)); o.wing = 1; o.wa = lerp(0, -.7, k); o.wb = o.wa; o.armF = [lerp(64, 20, k), lerp(-236, -150, k)]; o.armB = [lerp(-58, 16, k), lerp(-232, -160, k)]; o.lean = .14 * k; o.head = .12 * k; o.flap = 0; }
    else if (m === 'wOver') { o.wing = 1; o.wa = lerp(0, -1.3, ease(q)); o.wb = o.wa; o.lean = -.24 * ease(q); o.armF = [lerp(27, -4, ease(q)), -288]; o.flap = 0; o.wsz = 1.15 + q * .12 - dc * .3; }
    else if (m === 'over') { o.wing = 1; o.wa = 3; o.wb = 2.2; o.wingFront = true; o.lean = .42; o.armF = [70, -112]; o.wsz = 1.25 - dc * .3; o.flap = 0; }
    else if (m === 'wDive') { o.wing = 1; o.wa = -1; o.wb = -.8; o.lean = -.3 * q; o.armF = [-20, -230]; }
    else if (m === 'dive') { o.lean = 1.1; o.wing = .15; o.armF = [70, -180]; o.armB = [50, -190]; o.flap = 0; }
    else if (m === 'wLunge') { o.wing = 1; o.wa = lerp(0, -1.2, q); o.lean = -.2 * q; o.armF = [-10, -200]; }
    else if (m === 'lunge') { o.wing = 1; o.wa = 2.5; o.wingFront = true; o.lean = .5; o.armF = [70, -190]; }
    else if (m === 'wSpin') { o.wing = 1; o.wa = -.8; o.glow = 1.4 * q + .8; o.armF = [30, -260]; o.armB = [-30, -260]; }
    else if (m === 'spin') { o.wing = 1; o.wa = t * 26; o.wb = -t * 22; o.wingFront = true; o.wsz = 1.3; o.glow = 1.5; }
    else if (m === 'rest' || m === 'land') { o.wing = .5; o.flap = 0; o.head = -.3; o.lean = .12; o.eye = .8; }
    else if (m === 'stunned') { o.kn = .55; o.wing = .15; o.eye = .45; o.cry = 1; o.lean = .2; o.flap = 0; }
    else if (m === 'roar') { o.wing = 1; o.armF = [20, -260]; o.armB = [-20, -260]; o.glow = 1.6; o.head = -.25; }
    if (f.pose) Object.assign(o, f.pose); if (o.kn && !f.pose) o.kn = o.kn;
    if (f.pose && f.pose.eye !== undefined && !f.pose.wing) o.showWing = 0;
    if (f.halo) o.noHalo = 1; if (o.air === undefined) o.air = clamp((f.floor - f.y - 20) / 70, 0, 1) * (1 - (o.kn || 0));
    Angel.draw(c, o);
  },
};
AURA.angel = [0, -150, 190, .45];
