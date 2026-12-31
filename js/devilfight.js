'use strict';
// ---------- THE DEVIL FIGHT: Auren in her final form and the Lycoris Queen against the colossal Devil ----------
// He stands behind the whole room: body in the backdrop (DF.backdrop), arms, hands and head in front of it. Only his head can be wounded, and only when it is down.
// How it comes down: every blow on a hand that is stuck in the floor, every shot of the Queen and every survived attack adds STRAIN; at 1 his head falls (dfWindow).
// Three phases with their own life bar, names and words from FINALE.phases (js/chronicle3.js). The Queen kneels when wounded: hold USE beside her to mend her with blood.
// Other scenes (generators, all optional):  DevilMerge.play(ctx) when phase 3 breaks, DevilTeaser.play(ctx) after the fall. DevilFight.begin() starts it all.
// Afterwards: flags devil_slain + land_empty (every ordinary enemy is gone, bosses stay). Final form: js/aurenfinal.js. Test: tests/devilfight.js
BOSS_INFO.devil = { name: 'The Devil', title: 'The Watchman Who Never Slept', say: [], end: '' };
ROOMS.dv1 = { name: "The Sleeper's Hollow", b: 'lycoris', w: 44, h: 30, S: [], X: {}, P: [[5, 22, 7], [32, 22, 7]], O: [], D: [['lilies', 6, 27, 30, 240]] };
if (typeof LAYOUT !== 'undefined') LAYOUT.dv1 = [2790, -330];
const DF = window.DevilFight = { PH: [1000, 1250, 1500], WIN: [5.4, 4.9, 4.4], CAP: [360, 420, 480], STRAIN: [230, 290, 340], on: () => !!G.devilFight, body: null };
// How hard he is, by trial. Nothing here adds health or damage: it is time, rhythm and company. (dfK(b) picks the row; Story keeps the plain fight.)
//   warn: length of every warning   rest: pause after an attack   speed: things that cross the floor   feint: chance that a palm or a clap holds back once   chain: chance that the next attack follows at once
//   more: extra blows per attack and the hard patterns below   caught: how long a hand stays stuck   win: length of a bow   bows: attacks until he bows by himself   gain: strain for an attack survived
//   aid: how much the Queen's blows bend him   queen: what his blows cost her   mend: life given back between phases   eye: [seconds of healing before he strikes, warning], null = he lets you   lone: seconds between the lone spears, by phase   drag: how much slower wounds close near him
const DFK = {
  story: { warn: 1.2, rest: 1.35, speed: .9, feint: 0, chain: 0, more: 0, caught: 1.1, win: 1.1, bows: 4, gain: .22, aid: 1, queen: .8, mend: 4, eye: null, lone: [0, 0, 0], drag: 0 },
  nightmare: { warn: .84, rest: .48, speed: 1.09, feint: .35, chain: .44, more: 1, caught: .82, win: .85, bows: 6, gain: .11, aid: .5, queen: 1.15, mend: 1, eye: [.3, .74], lone: [0, 3, 2.1], drag: .22 },
  devil: { warn: .8, rest: .36, speed: 1.12, feint: .42, chain: .55, more: 2, caught: .78, win: .8, bows: 7, gain: .1, aid: .46, queen: 1.25, mend: 1, eye: [.26, .7], lone: [0, 3, 2.2], drag: .12 } };
const dfK = () => DFK[typeof Trial !== 'undefined' ? Trial.id : 'nightmare'] || DFK.nightmare; DF.K = DFK;
const DFC = [255, 70, 84], DFV = [206, 130, 255], DFUP = 590, DFLOW = 262;
{ const im = DF.body = new Image(); im.src = 'art/char/devil/body.webp?v=2'; DF.arm = new Image(); DF.arm.src = 'art/char/devil/arm.webp?v=2'; }
const dfFloor = () => (G.room.h - FLOOR) * T, dfArena = () => [3.2 * T, (G.room.w - 3.2) * T], dfMid = () => G.room.w * T / 2;
const dfWords = (n, i = 0) => { const p = typeof FINALE !== 'undefined' && FINALE.phases[n]; return p ? p.say[i] : ''; };
const dfName = n => (typeof FINALE !== 'undefined' && FINALE.phases[n] || {}).name || ['The Watching', 'The Hand in the Dark', 'The Open Eye'][n];

// ---------- wounds: hero and Queen in one box ----------
function dfStrike(B, dq = 34) { const h = G.hero, Q = G.queen; if (overlap(B, heroBox())) h.hurt(1, sgn(h.x - (B.x0 + B.x1) / 2), { blade: G.boss || {} }); if (Q && !Q.down && overlap(B, { x0: Q.x - 30, x1: Q.x + 30, y0: Q.y - 150, y1: Q.y })) Q.hit(dq * dfK().queen); }
// where a blow will land: a red pool on the floor that fills up, and a faint column above it
function dfMark(c, x, w, h, q, fl) {
  const a = clamp(q * 2.4, 0, 1), hot = q > .78; c.save(); c.fillStyle = lg(c, 0, fl - h, 0, fl, 'rgba(255,40,70,0)', `rgba(255,40,70,${(hot ? .42 : .2) * a})`); c.fillRect(x - w / 2, fl - h, w, h);
  ell(c, x, fl - 1, w / 2 * a, 11, `rgba(20,0,8,${.55 * a})`, `rgba(255,120,130,${.9 * a})`, 2.2); ell(c, x, fl - 1, w / 2 * q, 9 * q, `rgba(255,60,84,${hot ? .85 : .5})`); c.restore();
}

// ---------- his hands ----------
// H: s = which arm (-1 left, 1 right), (x, y) = wrist, S = size, down = fingers closed downward, stuck > 0 = caught in the floor and open to blows
const dfHand = s => ({ s, x: 0, y: 0, S: 150, down: .1, stuck: 0, hot: 0, hit: 0, busy: false, set: false });
const dfRest = (b, H) => [b.X + H.s * 560, b.floor - 330 + Math.sin(G.time * .8 + H.s) * 12 + (b.hy - (b.floor - DFUP)) * .12];
function* dfTo(b, H, x, y, t, k = ease) { const x0 = H.x, y0 = H.y; let e = 0; while (e < t) { const dt = yield; e += dt; const q = k(Math.min(1, e / t)), tx = typeof x === 'function' ? x() : x; H.x = lerp(x0, tx, q); H.y = lerp(y0, y, q); } }
const dfPick = (b, x) => { const L = b.hands.filter(H => !H.busy), n = L.length ? L : b.hands; return n.reduce((a, H) => Math.abs(b.X + H.s * 300 - x) < Math.abs(b.X + a.s * 300 - x) ? H : a); };
const dfTarget = b => { const h = G.hero, Q = G.queen, [A, B] = dfArena(); return clamp(Q && !Q.down && Math.random() < .12 + b.ph * .06 ? Q.x : h.x + h.vx * .22, A + 70, B - 70); };
// one palm: it follows you, stops, falls, and for a moment it cannot be pulled out
function* dfPalm(b, H, o = {}) {
  const fl = b.floor, K = dfK(), k = [1, .84, .72][b.ph - 1] * K.warn, [A, B] = dfArena(); H.busy = true; H.set = true; let tx = dfTarget(b); const W = 210, hold = (o.hold || .5) * k, lock = .24 * k;
  const m = { x: tx, y: fl, r: 1, life: 9, t: 0, D: hold + lock + .36, dz: { x: tx, w: W / 2, h: 190 }, up(s) { s.x = s.dz.x = tx; if (s.done) s.gone = true; }, draw(c) { dfMark(c, tx, W, 420, clamp(this.t / this.D, 0, 1), fl); } }; G.shots.push(m); H.down = .1;
  yield* dfTo(b, H, () => tx, fl - 430, .26); let e = 0; Snd.s('warn', .6); while (e < hold) { const dt = yield; e += dt; tx = clamp(damp(tx, G.hero.x, 3.4, dt), A + 60, B - 60); H.x = tx; H.y = fl - 430 - 30 * e / hold; H.down = lerp(.1, .55, e / hold); }
  if (Math.random() < (o.feint === undefined ? K.feint : o.feint)) { // held back: the hand stops above you, the mark empties and follows you once more
    yield* dfTo(b, H, tx, fl - 300, .12); H.down = .2; Snd.s('wing', .8); FX.ring(tx, fl - 250, 150, [255, 255, 255], .3, 5); m.t = 0; m.D = .16 + .4 * k + lock + .1; yield* dfTo(b, H, tx, fl - 430, .16);
    e = 0; while (e < .4 * k) { const dt = yield; e += dt; tx = clamp(damp(tx, G.hero.x, 5, dt), A + 60, B - 60); H.x = tx; H.down = lerp(.2, .55, e / (.4 * k)); } Snd.s('warn', .5); }
  yield* dfTo(b, H, tx, fl - 490, lock); H.down = .8; yield* dfTo(b, H, tx, fl - 96, .1, q => q * q); m.done = 1; H.hit = 1; Snd.s('slam', 1.25); shake(17); G.hitstop = Math.max(G.hitstop, .04);
  FX.dust(tx, fl, 30); FX.debris(tx, fl, 18, BIOME.lycoris.stone); FX.ring(tx, fl - 12, 240, DFC, .45, 9); FX.petals(tx, fl - 30, 18, [255, 60, 80]); dfStrike({ x0: tx - W / 2, x1: tx + W / 2, y0: fl - 190, y1: fl });
  if (o.waves !== 0) for (const d of [-1, 1]) G.shots.push(floorWave(tx + d * 50, fl, d, 330 + b.ph * 35, DFC)); yield* dfStuck(b, H, (o.stuck || 1.15) * K.caught);
}
function* dfStuck(b, H, t) { H.stuck = t; let e = 0; while (e < t && !b.next && b.strain < 1) { const dt = yield; e += dt; H.stuck = Math.max(.01, t - e); H.hit = Math.max(0, H.hit - dt * 3); } H.stuck = 0; Snd.s('wing', .5); yield* dfBack(b, H); }
function* dfBack(b, H, t = .5) { const x0 = H.x, y0 = H.y, d0 = H.down; let e = 0; while (e < t) { const dt = yield; e += dt; const q = ease(Math.min(1, e / t)), r = dfRest(b, H); H.x = lerp(x0, r[0], q); H.y = lerp(y0, r[1], q) - Math.sin(q * PI) * 60; H.down = lerp(d0, .1, q); } H.busy = H.set = false; }
// several things at once: every routine gets the same dt until all are done
function* dfAll(...L) { L = L.map(g => (g.next(), g)); while (L.length) { const dt = yield; L = L.filter(g => !g.next(dt).done); } }
function* dfLate(t, g) { let e = 0; while (e < t) e += yield; yield* g; }
function* dfWait(b, t) { let e = 0; while (e < t && !b.next) { const dt = yield; e += dt; } }

// ---------- the attacks ----------
const DFA = {
  // The palms fall one after the other
  *palms(b) { const K = dfK(), n = b.ph + 1 + K.more; let last = null; const L = []; for (let i = 0; i < n; i++) { const H = last ? b.hands.find(q => q !== last) : dfPick(b, G.hero.x); last = H; L.push(dfLate(i * [1.05, .8, .66][b.ph - 1] * Math.max(.8, K.warn), (function* () { while (H.busy) yield; if (!b.next && b.strain < 1) yield* dfPalm(b, H, { stuck: i === n - 1 ? 1.9 : 1.0 }); })())); } yield* dfAll(...L); },
  // The arm drags its claws across the whole floor. Jump it, or stand above
  *rake(b) {
    const fl = b.floor, [A, B] = dfArena(), K = dfK(), n = (b.ph > 1 ? 2 : 1) + (K.more ? 1 : 0); let d = G.hero.x < dfMid() ? 1 : -1; for (let i = 0; i < n && !b.next; i++, d = -d) { const H = b.hands[d > 0 ? 0 : 1]; while (H.busy) yield; H.busy = H.set = true; H.down = .2; const x0 = d > 0 ? A - 20 : B + 20; H.cut = d; yield* dfTo(b, H, x0, fl - 92, .45 * K.warn);
      const mk = { x: x0, y: fl, r: 1, life: .62 * K.warn, t: 0, up() { }, draw(c) { const q = this.t / (.62 * K.warn), X = d > 0 ? A - 60 : B + 60; c.fillStyle = lg(c, X, 0, X + d * 1500 * q, 0, 'rgba(255,50,76,.5)', 'rgba(255,50,76,0)'); c.fillRect(d > 0 ? X : X - 1500 * q, fl - 70, 1500 * q, 70); } }; G.shots.push(mk); Snd.s('warn'); yield* dfWait(b, .62 * K.warn);
      Snd.s('slash2', 1.2); let e = 0; const V = (740 + b.ph * 70) * K.speed; while ((d > 0 ? H.x < B + 30 : H.x > A - 30) && e < 4) { const dt = yield; e += dt; H.x += d * V * Math.min(1, e * 4) * dt; H.y = fl - 92 + Math.sin(e * 40) * 3; dfStrike({ x0: H.x - 62, x1: H.x + 62, y0: fl - 74, y1: fl }, 36); if (Math.random() < .7) FX.dust(H.x - d * 40, fl, 2, -d); if (Math.random() < .5) FX.petals(H.x, fl - 16, 2, [255, 60, 80]); shake(3); }
      H.cut = 0; yield* dfBack(b, H, .55); }
  },
  // The Watching: his sight is a lamp. Slower than you are, but whoever stays in it is seen, and what he sees burns
  *watch(b, alone = true) {
    const fl = b.floor, [A, B] = dfArena(), D = 4.2 + b.ph * .5, L = b.lamp = { x: b.X, k: 0, seen: 0, r: 92 }; Snd.s('gaze'); let e = 0, pal = .9;
    while (e < D && !b.next && b.strain < 1) { const dt = yield; e += dt; L.k = Math.min(1, e / .7, (D - e) / .3); const d = G.hero.x - L.x, V = (235 + b.ph * 26) * Math.min(1.12, dfK().speed); if (e > .7) L.x = clamp(L.x + clamp(d * 4, -V, V) * dt, A, B); const inn = e > .7 && Math.abs(d) < L.r; L.seen = clamp(L.seen + (inn ? dt / .62 : -dt * 1.2), 0, 1);
      if (L.seen >= 1) { L.seen = 0; Snd.s('beam', .8); const x = G.hero.x; for (let i = -1; i < 2; i++) G.shots.push(eruption(x + i * 78, DFC, .42 + Math.abs(i) * .1, 'fire', 330, 30)); }
      pal -= dt; if (alone && (b.ph > 1 || dfK().more) && pal <= 0) { pal = dfK().more ? .8 : 1.5; const x = dfK().more ? clamp(G.hero.x + G.hero.vx * .5, A, B) : rnd(A, B); G.shots.push(lightSpear(x, DFC, .8 * dfK().warn)); } }
    b.lamp = null; yield* dfWait(b, .5);
  },
  // He weeps: sheets of tears, each with one dry place, and the dry place wanders
  *weep(b) {
    const fl = b.floor, [A, B] = dfArena(), n = 6 + b.ph * 2, gw = 168 - b.ph * 12; b.mouth = .6; Snd.s('water', 1); let gap = clamp(G.hero.x + rnd(-160, 160), A + 90, B - 90), d = rnd() < .5 ? -1 : 1;
    for (let i = 0; i < n && !b.next; i++) { const g0 = gap; G.shots.push({ x: g0, y: fl, r: 1, life: 1.5, t: 0, up() { }, draw(c) { const a = Math.min(1, this.t * 4, (1.5 - this.t) * 4) * .5; ell(c, g0, fl - 1, gw / 2, 8, `rgba(210,240,255,${a * .4})`, `rgba(235,250,255,${a})`, 2); } });
      for (let x = A - 20 + (i % 2) * 33; x < B + 30; x += 66) if (Math.abs(x - gap) > gw / 2) shoot(x, fl - 700 - (x * 7 % 40), 0, 400 + b.ph * 30, { r: 9, col: DFC, look: 'tear', life: 2.6, quiet: 1 });
      yield* dfWait(b, (0.74 - b.ph * .07) * Math.max(.82, dfK().warn)); gap += d * rnd(110, 190); if (gap > B - 90 || gap < A + 90) { d = -d; gap = clamp(gap, A + 90, B - 90); } } b.mouth = 0; yield* dfWait(b, 1);
  },
  // Both hands close on you: go up, or dash through at the last moment. Afterwards both are caught
  *clap(b) {
    const fl = b.floor, [A, B] = dfArena(), [L, R] = b.hands; while (L.busy || R.busy) yield; L.busy = R.busy = L.set = R.set = true; L.down = R.down = 0; const cx = clamp(G.hero.x, A + 190, B - 190); b.mouth = .4; Snd.s('warn', 1.2);
    yield* dfAll(dfTo(b, L, Math.max(A - 40, cx - 520), fl - 150, .5), dfTo(b, R, Math.min(B + 40, cx + 520), fl - 150, .5)); const T0 = [.6, .6, .48][b.ph - 1] * dfK().warn + (Math.random() < dfK().feint ? .42 : 0), m = { x: cx, y: fl, r: 1, life: T0 + .2, t: 0, D: T0 + .18, dz: { x: cx, w: 170, h: 176 }, up() { }, draw(c) { const q = Math.min(1, this.t / (T0 + .16)); for (const s of [-1, 1]) { const X = cx + s * 430 * (1 - q); c.fillStyle = lg(c, X, 0, X + s * 260, 0, 'rgba(255,50,76,.6)', 'rgba(255,50,76,0)'); c.fillRect(Math.min(X, X + s * 260), fl - 180, 260, 180); } ell(c, cx, fl, 60 + 60 * q, 9, null, `rgba(255,190,200,${q})`, 2.4); } }; G.shots.push(m);
    const l0 = L.x, r0 = R.x; let e = 0; while (e < T0) { const dt = yield; e += dt; L.x = l0 - 34 * Math.sin(e / T0 * PI / 2); R.x = r0 + 34 * Math.sin(e / T0 * PI / 2); }
    yield* dfAll(dfTo(b, L, cx - 66, fl - 120, .18, q => q * q), dfTo(b, R, cx + 66, fl - 120, .18, q => q * q)); Snd.s('slam', 1.4); shake(22); L.hit = R.hit = 1; dfStrike({ x0: cx - 170, x1: cx + 170, y0: fl - 176, y1: fl }, 46); FX.ring(cx, fl - 90, 360, DFC, .5, 11); FX.dust(cx, fl, 30); FX.burst(cx, fl - 100, 40, DFC, 620); b.mouth = 0;
    yield* dfAll(dfStuck(b, L, 1.9 * dfK().caught), dfStuck(b, R, 1.9 * dfK().caught));
  },
  // A hundred and one spears: a tide from one side, two tides that leave the middle, then the ones with a name on them
  *spears(b) {
    const [A, B] = dfArena(), n = 13, W = (B - A) / n, s = G.hero.x < dfMid() ? 1 : -1, at = i => A + (i + .5) * W; b.mouth = .5; Snd.s('bell', 1); const hole = (Math.random() * (n - 4) | 0) + 2;
    for (let i = 0; i < n; i++) { const j = s > 0 ? i : n - 1 - i; if (j !== hole && j !== hole + 1) G.shots.push(lightSpear(at(j), DFC, .7 + i * .05)); } yield* dfWait(b, 1.2 * dfK().warn);
    if (b.ph > 1) { const c0 = clamp(((G.hero.x - A) / W | 0) + (rnd() < .5 ? -2 : 2), 1, n - 2); for (let i = 0; i < n; i++) if (Math.abs(i - c0) > 1) G.shots.push(lightSpear(at(i), DFC, .8 + (6 - Math.min(6, Math.abs(i - c0))) * .05)); yield* dfWait(b, 1.15); }
    for (let i = 0; i < 3 + b.ph + dfK().more * 2 && !b.next; i++) { G.shots.push(lightSpear(clamp(G.hero.x + G.hero.vx * .3, A, B), DFC, Math.max(.46, .52 * dfK().warn))); yield* dfWait(b, .27); }
    const Q = G.queen; if (b.ph > 1 && Q && !Q.down && !b.next) { Cap.say('"Behind me!"', 1.2); G.shots.push(lightSpear(Q.x, DFC, .55)); yield* dfWait(b, .58); Q.hit(38); } b.mouth = 0; yield* dfWait(b, .9);
  },
  // He cries out: rings of sound. Dash through the edge
  *wail(b) { b.mouth = 1; b.tilt = 0; Snd.s('charge'); yield* dfWait(b, .6); for (let i = 0; i < b.ph + dfK().more && !b.next; i++) { Snd.s('scream', 1.2); G.shots.push(waveShot(b.X, b.floor - 70, 1300, DFC, 540, 18)); shake(12); b.shk = 1; yield* dfWait(b, .8); } b.shk = 0; b.mouth = 0; yield* dfWait(b, .7); },
  // He tries to eat her. His own weight holds him there
  *bite(b) {
    const fl = b.floor, [A, B] = dfArena(), x0 = b.X, y0 = b.hy; b.mouth = 1; Snd.s('scream', 1); let tx = clamp(G.hero.x, A + 170, B - 170), e = 0; const m = { x: tx, y: fl, r: 1, life: 1.5, t: 0, D: 1.2, get dz() { return { x: tx, w: 172, h: 330 }; }, up(s) { if (s.done) s.gone = true; }, draw(c) { dfMark(c, tx, 340, 330, clamp(this.t / 1.2, 0, 1), fl); } }; G.shots.push(m);
    while (e < .85) { const dt = yield; e += dt; const q = ease(e / .85); if (e < .6) tx = clamp(damp(tx, G.hero.x, 3, dt), A + 170, B - 170); b.X = lerp(x0, tx, q); b.hy = y0 - 50 * q; b.tilt = .1 * Math.sin(e * 9); } b.tilt = 0; b.X = tx; yield* dfWait(b, .22); const y1 = b.hy; e = 0; while (e < .13) { const dt = yield; e += dt; const q = Math.min(1, e / .13); b.hy = lerp(y1, fl - DFLOW + 34, q * q); b.low = q; }
    m.done = 1; Snd.s('slam', 1.5); shake(26); G.hitstop = .06; b.mouth = .05; dfStrike({ x0: tx - 172, x1: tx + 172, y0: fl - 330, y1: fl }, 60); FX.dust(tx, fl, 44); FX.debris(tx, fl, 26, BIOME.lycoris.stone); FX.ring(tx, fl - 20, 380, DFC, .5, 12); for (const d of [-1, 1]) G.shots.push(floorWave(tx + d * 180, fl, d, 420, DFC));
    yield* dfOpen(b, 2.6, .5); yield* dfRise(b);
  },
  // Phase 3. The eye he kept shut burns a line from one end of the hollow to the other, and the ground answers behind it
  *eye(b) {
    const [A, B] = dfArena(), fl = b.floor, s = G.hero.x < b.X ? 1 : -1, x0 = s > 0 ? A - 30 : B + 30, x1 = s > 0 ? B + 30 : A - 30, bm = b.ray = { x: x0, k: 0 }; Snd.s('charge'); let e = 0; while (e < 1 && !b.next) { const dt = yield; e += dt; bm.k = e * .5; } Snd.s('beam', 1.4); bm.k = 1; e = 0; const D = 1.5; let next = 0;
    while (e < D && !b.next) { const dt = yield; e += dt; bm.x = lerp(x0, x1, e / D); shake(4); const [ox, oy] = dfThird(b), a = Math.atan2(fl - oy, bm.x - ox); beamHit(ox, oy, a, 1600, 15); if (Math.random() < .8) FX.burst(bm.x, fl - 4, 3, DFC, 300); next -= dt; if (next <= 0) { next = .14; G.shots.push(eruption(bm.x, DFC, .75, 'fire', 170, 24)); } const Q = G.queen; if (Q && !Q.down && Math.abs(bm.x - Q.x) < 40) Q.hit(30); }
    b.ray = null; yield* dfWait(b, 1.1);
  },
  // Phase 3. He breathes in, and everything goes to him
  *breath(b) {
    const h = G.hero, fl = b.floor, [A, B] = dfArena(); b.mouth = 1; b.inhale = 1; Snd.s('wing', 1.4); let e = 0; const D = 2.7, y0 = b.hy; while (e < D && !b.next) { const dt = yield; e += dt; const k = Math.min(1, e / .5), d = b.X - h.x; b.hy = lerp(y0, fl - DFLOW - 110, ease(Math.min(1, e / 1))); if (h.state !== 'dead' && Math.abs(d) > 20) h.x = clamp(h.x + sgn(d) * 205 * k * dt, A - 20, B + 20); for (let i = 0; i < 2; i++) { const q = rnd() < .5 ? -1 : 1, x = b.X + q * rnd(300, 800); FX.add({ k: 'mote', x, y: rnd(fl - 420, fl - 10), vx: -q * rnd(500, 800), vy: 0, life: .55, s: rnd(2, 4), col: i ? DFC : [255, 255, 255] }); } if (e > .8 && Math.random() < dt * 4) shoot(rnd() < .5 ? A : B, fl - rnd(30, 150), 0, 0, { r: 10, col: DFC, life: 2.2, quiet: 1, wall: false, up0: 1 }); for (const q of G.shots) if (q.up0 || q.o && q.o.up0) q.vx = damp(q.vx || 0, sgn(b.X - q.x) * 430, 4, dt); }
    b.inhale = 0; const m = { x: b.X, y: fl, r: 1, life: .62, t: 0, D: .62, dz: { x: b.X, w: 200, h: 340 }, up() { }, draw(c) { dfMark(c, b.X, 400, 340, Math.min(1, this.t / .5), fl); } }; G.shots.push(m); yield* dfWait(b, .5); const y1 = b.hy; e = 0; while (e < .12) { const dt = yield; e += dt; const q = Math.min(1, e / .12); b.hy = lerp(y1, fl - DFLOW + 34, q); b.low = q; } b.mouth = .05; Snd.s('slam', 1.5); shake(28); dfStrike({ x0: b.X - 200, x1: b.X + 200, y0: fl - 340, y1: fl }, 60); FX.dust(b.X, fl, 44); FX.ring(b.X, fl - 20, 460, DFC, .55, 12); G.shots.push(waveShot(b.X, fl - 60, 900, DFC, 430, 16)); yield* dfOpen(b, 2.6, .5); yield* dfRise(b);
  },
  // ---- the hard patterns (Nightmare and Devil) ----
  // A comb of spears: every beat falls between the teeth of the last one, and sometimes on the same place again
  *comb(b, n = 3 + b.ph, W = 180) {
    const K = dfK(), [A, B] = dfArena(), D = Math.max(.5, .7 * K.warn); let o = rnd(W); b.mouth = .5; Snd.s('bell', 1.1);
    for (let i = 0; i < n + K.more && !b.next; i++) { for (let x = A - 20 + o % W; x < B + 20; x += W) G.shots.push(lightSpear(x, DFC, D)); yield* dfWait(b, Math.max(.5, .7 * K.warn)); if (Math.random() < .78) o += W / 2; }
    b.mouth = 0; yield* dfWait(b, D);
  },
  // Both arms cross the floor, one from each wall, the second a moment after the first
  *cross(b) {
    const K = dfK(), fl = b.floor, [A, B] = dfArena(), late = rnd(.32, .8), V = (700 + b.ph * 50) * K.speed; for (const H of b.hands) while (H.busy) yield; for (const H of b.hands) H.busy = H.set = true;
    const one = function* (H, d, wait) {
      const x0 = d > 0 ? A - 20 : B + 20; H.down = .2; H.cut = d; yield* dfTo(b, H, x0, fl - 92, .45 * K.warn); yield* dfWait(b, wait); const D = .6 * K.warn;
      G.shots.push({ x: x0, y: fl, r: 1, life: D, t: 0, up() { }, draw(c) { const q = this.t / D; c.fillStyle = lg(c, x0, 0, x0 + d * 1500 * q, 0, 'rgba(255,50,76,.5)', 'rgba(255,50,76,0)'); c.fillRect(d > 0 ? x0 : x0 - 1500 * q, fl - 70, 1500 * q, 70); } }); Snd.s('warn'); yield* dfWait(b, D);
      Snd.s('slash2', 1.2); let e = 0; while ((d > 0 ? H.x < B + 30 : H.x > A - 30) && e < 4 && !b.next) { const dt = yield; e += dt; H.x += d * V * Math.min(1, e * 4) * dt; H.y = fl - 92 + Math.sin(e * 40) * 3; dfStrike({ x0: H.x - 62, x1: H.x + 62, y0: fl - 74, y1: fl }, 30); if (Math.random() < .7) FX.dust(H.x - d * 40, fl, 2, -d); shake(3); } H.cut = 0; yield* dfBack(b, H, .55); };
    const L = [one(b.hands[0], 1, 0), one(b.hands[1], -1, late)]; if (Math.random() < .5) { L[0] = one(b.hands[0], 1, late); L[1] = one(b.hands[1], -1, 0); } yield* dfAll(...L); yield* dfWait(b, .2);
  },
  // Tears from above, and an arm across the floor while you stand in the dry place
  *flood(b) { yield* dfAll(DFA.weep(b), dfLate(1.6, DFA.rake(b))); },
  // Phase 3. Spears between the palms
  *storm(b) { yield* dfAll(DFA.palms(b), dfLate(.7, DFA.comb(b, 3, 250))); },
  // Phase 3, once, when a third of him is left: everything he has, in one breath. Whoever is still standing sees him bow for a long time
  *last(b) {
    b.said = 1; b.mouth = 1; Snd.s('scream', 1.5); shake(20); b.rage = 3; FX.ring(b.X, b.hy, 700, DFC, .9, 12); Cap.say('"STAY. WITH. ME."', 2, 'eye'); yield* dfWait(b, 1.1); b.mouth = 0;
    for (const a of ['cross', 'comb', 'clap', 'palms']) { if (b.next || b.strain >= 1) break; yield* DFA[a](b); } b.rage = 2; b.strain = 1; b.long = 1;
  },
  // Phase 3. Lamp and palms together
  *all(b) { yield* dfAll(DFA.watch(b, false), dfLate(1.2, DFA.palms(b))); },
};
const DFPOOL = [[['palms', 3], ['rake', 2], ['watch', 2.2], ['weep', 2]], [['palms', 2], ['clap', 2.4], ['spears', 2.6], ['rake', 1.3], ['weep', 1.2], ['wail', 1.4], ['bite', 1.8]], [['eye', 2.4], ['breath', 2.2], ['all', 1.8], ['clap', 1.4], ['spears', 1.5], ['wail', 1.3], ['palms', 1], ['bite', 1.2]]];

const DFHARD = [[['cross', 2], ['comb', 2.2]], [['cross', 1.8], ['comb', 1.8], ['flood', 1.8]], [['storm', 2.2], ['cross', 1.6], ['flood', 1.5], ['comb', 1.2]]];

// ---------- his head ----------
function* dfMoveHead(b, y, low, t) { const y0 = b.hy, l0 = b.low, x0 = b.X; let e = 0; while (e < t) { const dt = yield; e += dt; const q = ease(Math.min(1, e / t)); b.hy = lerp(y0, y, q); b.low = lerp(l0, low, q); b.X = lerp(x0, low > .5 ? x0 : dfMid(), q); } }
function* dfRise(b) { Snd.s('wing', .9); b.mouth = .3; yield* dfMoveHead(b, b.floor - DFUP, 0, .85); b.mouth = 0; b.X = dfMid(); }
function* dfOpen(b, len, k = 1) { b.vuln = true; b.winDmg = 0; FX.text(b.X, b.hy - 236, 'his head! strike!', '#ffe2e6', 24); let e = 0; const cap = DF.CAP[b.ph - 1] * k; while (e < len && b.winDmg < cap && !b.next) { const dt = yield; e += dt; b.open = 1 - e / len; } b.vuln = false; b.open = 0; }
function* dfWindow(b) {
  b.strain = 0; b.lamp = b.ray = null; b.shots = 0; for (const s of G.shots) if (s.foe || s.up) s.life = Math.min(s.life, s.t + .15); Snd.s('hitbig'); Snd.s('roar', .8); G.slow = Math.max(G.slow || 0, .35); shake(14); b.eyes = .55; b.mouth = .7;
  for (const H of b.hands) { H.busy = H.set = true; H.stuck = 0; } const [L, R] = b.hands, fl = b.floor; yield* dfAll(dfMoveHead(b, fl - DFLOW, 1, .62), dfTo(b, L, b.X - 430, fl - 100, .6), dfTo(b, R, b.X + 430, fl - 100, .6)); Snd.s('slam', 1.1); shake(16); FX.dust(b.X, fl, 34); FX.petals(b.X, fl - 30, 36, [255, 60, 80]); b.mouth = .15;
  yield* dfOpen(b, DF.WIN[b.ph - 1] * (b.long ? 1.25 : dfK().win)); b.long = 0; b.eyes = 1; if (b.next) return; yield* dfAll(dfRise(b), dfBack(b, L, .8), dfBack(b, R, .8));
}
const dfScale = b => 2.62 + b.low * .3 + (b.rage || 0) * .12, dfThird = b => [b.X, b.hy - 34 * dfScale(b)];

SPEC.devil = { w: 330, h: 420, fly: 1, lift: 0, hp: 900, poise: 1e9, tears: 0, mass: 1, big: 600, col: DFC, music: 'boss2', *ai() { yield 0; }, draw() { } };
(() => {
  const sb0 = spawnBoss; spawnBoss = function (id, x, y) {
    const b = sb0(id, x, y); if (id !== 'devil') return b;
    Object.assign(b, { X: x, floor: y, y, contact: 0, noclip: true, ghost: false, solid: false, vuln: false, low: 0, hy: y - DFUP, ph: 1, winDmg: 0, eyes: 0, rage: 0, mouth: 0, m1: 0, strain: 0, tilt: 0, shk: 0, third: 0, red: 0, open: 0, lamp: null, ray: null, hands: [dfHand(-1), dfHand(1)], hp: DF.PH[0], max: DF.PH[0] });
    for (const H of b.hands) [H.x, H.y] = [x + H.s * 560, y - 330];
    b.headBox = () => { const k = dfScale(b); return { x0: b.X - 46 * k, x1: b.X + 46 * k, y0: b.hy - 84 * k, y1: Math.min(b.floor, b.hy + 98 * k) }; };
    b.boxes = () => { const L = b.hands.filter(H => H.stuck > 0).map(H => ({ x0: H.x - 92, x1: H.x + 92, y0: b.floor - 230, y1: b.floor })); if (b.vuln || !L.length) L.push(b.headBox()); return L; };
    b.hurt = devilHurt; b.draw = devilDraw; b.chip = devilChip; b.die = () => { }; b.update = devilUpdate; return b;
  };
  const st0 = startBoss; startBoss = function (b) { if (b.id !== 'devil') return st0(b); };
  const ct0 = camTarget; camTarget = function (h) { const p = ct0(h); if (G.devilFight && !G.camLook) { p[1] = clamp(dfFloor() - VH * .85, 0, Math.max(0, G.room.h * T - VH)); const b = G.devilFight.boss; if (b) p[0] = clamp(lerp(p[0], b.X - VW / 2, .45), 0, G.room.w * T - VW); } return p; };
  const lr0 = loadRoom; loadRoom = function (id) { if (id !== 'dv1') { G.devilFight = null; G.queen = null; } const r = lr0(id); if (id === 'dv1') { delete G.visited.dv1; dfLayer(); } if (G.flags.land_empty && !G.ord && id !== 'dv1') G.foes = G.foes.filter(f => f.isBoss); return r; };
  // the black door stands in the Queen's garden from the moment he is awake, also when that happens while you are in the room
  const uw0 = updateWorld; updateWorld = function (dt) { uw0(dt); if (G.room.id !== 'ly4' || !G.flags.wake_seen || G.flags.devil_slain || G.ord || G.scene || G.things.some(o => o.t === 'devilgate')) return; const g = devilGate(); G.things.push(g); if (!G.flags.gate_seen) { G.flags.gate_seen = 1; Snd.s('gate'); shake(8); FX.ring(g.x, g.y - 100, 260, DFC, .7, 8); Cap.say('"He is under my garden, Auren. The black door, to the west. I am with you."', 5); } };
})();
function devilGate() {
  const x = 4.4 * T, y = (G.room.h - FLOOR) * T;
  return { t: 'devilgate', x, y, reach: 130, prompt: 'enter the Hollow', use() { if (!G.scene) DF.begin(); }, draw(c) { glow(c, x, y - 120, 150, DFC, .35 + Math.sin(G.time * 2) * .1); c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-46, 0); c.lineTo(-46, -150); c.quadraticCurveTo(0, -230, 46, -150); c.lineTo(46, 0); c.closePath(); c.fillStyle = '#0a0409'; c.fill(); c.strokeStyle = 'rgba(255,90,110,.8)'; c.lineWidth = 2.4; c.stroke(); Devil.eye(c, 0, -112, 15 + Math.sin(G.time * 1.3) * 1.2, .9, [Math.sin(G.time * .7), .3], 1); c.restore(); } };
}
function devilHurt(d, dir, o = {}) {
  const f = this, h = G.hero; if (!f.awake || f.down || f.dead) return false; const x = o.x || h.x + h.dir * 50, y = o.y || h.y - 60;
  if (d < 1) { if (f.vuln) f.winDmg += d * 100; devilChip.call(f, d * 100); FX.burst(x, y, 8, DFV, 320); return true; } // a blow under 1 is the Queen's (DF.queenArt)
  if (f.vuln) {
    f.hp = Math.max(0, f.hp - d); f.flash = .12; f.winDmg += d; f.shk = 1; f.tilt = clamp(f.tilt + dir * .02, -.09, .09); Snd.s(o.heavy ? 'hitbig' : 'hit'); FX.burst(x, y, o.heavy ? 20 : 10, DFC, 400); FX.blood(x, y, dir, o.heavy ? 22 : 11, 1); FX.feathers && FX.feathers(h.x - h.dir * 20, h.y - 70, 1); shake(o.heavy ? 9 : 4); if (f.hp <= 0) f.next = true; return true;
  }
  const H = f.hands.filter(q => q.stuck > 0).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
  if (H && Math.abs(H.x - h.x) < 260) { H.hit = 1; dfStrain(f, d / DF.STRAIN[f.ph - 1]); Snd.s(o.heavy ? 'hitbig' : 'hit', .8); FX.burst(x, y, 9, DFC, 340); FX.blood(x, y, dir, 8, .8); shake(3); return true; }
  Snd.s('clang'); FX.sparks(x, y, dir, 8, [220, 150, 255]); if (!G.flags.dhint) { G.flags.dhint = 1; Cap.say('"His hands. When they are caught in the ground, strike them. He will bow."', 3.6); } return false;
}
function dfStrain(b, k) { if (b.vuln || b.down || G.scene) return; b.strain = Math.min(1, b.strain + k); }
function devilChip(d) { const f = this; if (f.down || !f.awake || G.scene) return; f.hp = Math.max(1, f.hp - d); f.flash = .06; dfStrain(f, .035 * dfK().aid); }
function devilUpdate(dt) {
  const f = this; if (G.scene && G.scene.flash > 0) G.scene.flash = Math.max(0, G.scene.flash - dt * 1.5); f.t += dt; f.flash -= dt; f.x = f.X; f.y = f.floor; f.shk = Math.max(0, f.shk - dt * 5); f.tilt = damp(f.tilt, 0, 4, dt); f.m1 = damp(f.m1, f.mouth, 12, dt); f.red = damp(f.red, [0, .4, 1][f.ph - 1], 1.2, dt);
  for (const H of f.hands) { H.hit = Math.max(0, H.hit - dt * 4); if (!H.set) { const r = dfRest(f, H); H.x = damp(H.x, r[0], 5, dt); H.y = damp(H.y, r[1], 5, dt); } }
  { const K = dfK(), h = G.hero; if (h.state === 'heal' && !f.down) h.t -= dt * K.drag; f.hcd = Math.max(0, (f.hcd || 0) - dt); if (K.eye && f.awake && !f.vuln && !f.down && !G.scene && f.hcd <= 0 && h.state === 'heal' && h.t > K.eye[0]) { f.hcd = .95; Snd.s('gaze', .8); G.shots.push(lightSpear(h.x, DFC, K.eye[1])); FX.ring(h.x, f.floor - 20, 110, DFC, .4, 5); if (!f.told) { f.told = 1; Cap.say('"He sees you mending. Only when his head is down does he look away!"', 3.4); } } }
  // from the second phase on a lone spear looks for you all the time, whatever else he does: nobody rests under him
  { const K = dfK(), h = G.hero; if (K.lone[f.ph - 1] && f.awake && !f.vuln && !f.down && !G.scene && f.last !== 'spears' && f.last !== 'comb' && f.last !== 'storm') { f.lone = (f.lone || 0) + dt; if (f.lone > K.lone[f.ph - 1]) { f.lone = 0; const [A, B] = dfArena(); G.shots.push(lightSpear(clamp(h.x + h.vx * .25, A, B), DFC, .74)); } } }
  const r = f.ai.next(dt); if (r.done) f.ai = (function* () { while (true) yield; })(); dfFlow(f, dt);
}

// ---------- weight: what hangs on him follows a moment late (only the picture, never the blows) ----------
function dfFlow(f, dt) {
  if (dt <= 0) return; const spring = (o, k, to, w, z) => { const n = Math.max(1, Math.ceil(dt * 120)), d = dt / n; for (let i = 0; i < n; i++) { o[k + 'V'] = (o[k + 'V'] || 0) + ((to - (o[k] || 0)) * w * w - (o[k + 'V'] || 0) * 2 * z * w) * d; o[k] = (o[k] || 0) + o[k + 'V'] * d; } };
  for (const H of f.hands) {
    if (H.px === undefined) { H.px = H.ex = H.x; H.py = H.ey = H.y; H.dn = H.down; H.path = []; } const vx = (H.x - H.px) / dt, vy = (H.y - H.py) / dt; H.px = H.x; H.py = H.y; H.dn = damp(H.dn, H.down, 11, dt);
    spring(H, 'sway', clamp(-vx * .00055 * (H.stuck > 0 ? .2 : 1), -.62, .62), 11, .42); spring(H, 'curl', clamp(-vy * .00035, -.4, .4), 13, .45); H.ex = damp(H.ex, H.x, 9, dt); H.ey = damp(H.ey, H.y, 10, dt); if (Math.abs(H.ex - H.x) > 150) H.ex = H.x + Math.sign(H.ex - H.x) * 150; if (Math.abs(H.ey - H.y) > 120) H.ey = H.y + Math.sign(H.ey - H.y) * 120;
    H.path.unshift([H.x, H.y, Math.hypot(vx, vy)]); if (H.path.length > 9) H.path.pop();
  }
  if (f.pX === undefined) { f.pX = f.X; f.pY = f.hy; f.pl = f.low; } const hx = (f.X - f.pX) / dt, hy = (f.hy - f.pY) / dt; f.pX = f.X; f.pY = f.hy; spring(f, 'hair', clamp(-hx * .05, -30, 30), 6, .3); spring(f, 'lift', clamp(-hy * .03, -34, 26), 7, .35); spring(f, 'nod', clamp(hx * .00016, -.12, .12) + f.tilt, 10, .5); if (f.low >= 1 && f.pl < 1) f.focus = 1; f.pl = f.low; f.focus = Math.max(0, (f.focus || 0) - dt * 2.6);
}
// brush strokes behind a hand that moves fast, as in a manga panel
function dfStreaks(c, H, S) {
  const p = H.path; if (!p || p.length < 4) return; const v = p[1][2], k = clamp((v - 620) / 900, 0, 1); if (k <= 0 || H.stuck > 0) return; const a = p[0], z = p[p.length - 1], dx = z[0] - a[0], dy = z[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; if (l > 900) return;
  c.save(); c.globalAlpha *= k; for (let i = 0; i < 11; i++) { const u = i / 10 - .5, q = (i * 37 % 11) / 11, off = u * S * 1.25, L = .55 + q * .6, P = [0, .35, .7, 1].map(t => { const j = Math.min(p.length - 1, t * (p.length - 1)), j0 = j | 0, j1 = Math.min(p.length - 1, j0 + 1), x = lerp(p[j0][0], p[j1][0], j - j0), y = lerp(p[j0][1], p[j1][1], j - j0); return [a[0] + (x - a[0]) * L + nx * off, a[1] + S * .45 + (y - a[1]) * L + ny * off]; }); ribbon(c, P, t => (i % 3 ? 3.4 : 6.5) * Math.pow(Math.sin(PI * (.05 + t * .93)), .7) * (1 - t * .5), i % 3 === 1 ? '#f4eff6' : '#0c0710'); } c.restore();
}
// lines that rush to the place where his head came down
function dfFocus(c, x, y, k) { const r = rng(77 + (k * 9 | 0)); c.save(); c.globalAlpha *= Math.min(1, k * 1.6); c.fillStyle = '#0c0710'; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU + r(-.04, .04), R = r(330, 520) + (1 - k) * 260, w = r(.006, .021), F = 1500; c.beginPath(); c.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R * .72); c.lineTo(x + Math.cos(a - w) * F, y + Math.sin(a - w) * F); c.lineTo(x + Math.cos(a + w) * F, y + Math.sin(a + w) * F); c.fill(); } c.restore(); }
// ---------- drawing ----------
// Behind the room: the sky of the phase, his shoulders and ribs. A live layer of the room's backdrop
function dfLayer() { const A = G.room && G.room.art; if (!A || !A.layers) return; const cv = mkCanvas(VW, VH); A.layers = A.layers.concat([{ f: 0, w: VW, h: VH, df: 1, get cv() { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, VW, VH); try { dfBackdrop(c); } catch (e) { if (!DF.err) { DF.err = 1; console.error(e); } } return cv; } }]); }
function dfBackdrop(c) {
  const F = G.devilFight, b = F && F.boss; if (!b) return; const cx = G.cam.x + G.cam.sx, cy = G.cam.y + G.cam.sy, t = G.time, fl = b.floor, r = b.red, k = b.eyes;
  c.fillStyle = lg(c, 0, 0, 0, VH, `rgba(${lerp(26, 70, r)},4,${lerp(34, 14, r)},${.46 + r * .34})`, `rgba(${lerp(70, 190, r)},14,${lerp(70, 34, r)},${.1 + r * .5})`); c.fillRect(0, 0, VW, VH); if (r > .5) glow(c, b.X - cx, 150, 620, [255, 40, 50], (r - .5) * (.8 + Math.sin(t * 2) * .12));
  c.save(); c.translate(-cx, -cy); const br = Math.sin(t * .55), im = DF.body, sink = (1 - Math.min(1, k * 1.2)) * 90 + b.low * 74, X = dfMid() + (b.X - dfMid()) * .35; if (im.complete && im.naturalWidth) { const w = 1560 * (1 + br * .004), h = w * im.naturalHeight / im.naturalWidth; c.drawImage(im, X - w / 2, fl + 70 - h + sink - br * 5, w, h); } c.restore();
  // ash going up, from everything that is burning under him
  for (let i = 0; i < 26; i++) { const q = (t * (.05 + (i % 5) * .012) + i * .381) % 1, x = (i * 197 + Math.sin(t * .7 + i) * 30) % VW; c.globalAlpha = Math.sin(q * PI) * .7; c.fillStyle = i % 3 ? '#1a0610' : '#ff5a6c'; c.fillRect(x, VH * (1 - q), 2 + i % 3, 2 + i % 4); } c.globalAlpha = 1;
}
// his sleeve: a mantle of black cloth from the shoulder over the elbow, open and torn over the forearm
function dfSleeve(c, a, e, w, s, S, t) {
  const dir = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, d1 = dir(a, e), d2 = dir(e, w), N = 14, up = [], lo = [], P = u => { const q = 1 - u, m = [e[0] - (d2[0] - d1[0]) * 10, e[1] - (d2[1] - d1[1]) * 10]; return [q * q * a[0] + 2 * q * u * m[0] + u * u * w[0], q * q * a[1] + 2 * q * u * m[1] + u * u * w[1]]; };
  const nr = u => { const p = P(Math.max(0, u - .02)), q = P(Math.min(1, u + .02)), d = dir(p, q); return d[0] * s < 0 || (Math.abs(d[0]) < .2 && d[1] > 0) ? [d[1] * 1, -d[0] * 1] : [d[1], -d[0]]; };
  for (let i = 0; i <= N; i++) { const u = i / N, p = P(u), n = nr(u), k = S * (.36 - .1 * Math.sin(u * PI) + .06 * u); up.push([p[0] + n[0] * k * .8, p[1] + n[1] * k * .8]); lo.push([p[0] - n[0] * k, p[1] - n[1] * k]); }
  const n1 = nr(1), tip = P(1), hem = []; for (let i = 0; i <= 8; i++) { const u = i / 8, L = (i % 2 ? .5 : .12) + .06 * Math.sin(t * 1.4 + i * 1.7), k = lerp(.34, -.42, u) * S; hem.push([tip[0] + n1[0] * k + d2[0] * S * L, tip[1] + n1[1] * k + d2[1] * S * L]); }
  // black sinew drips from the underside
  for (let i = 1; i < 13; i++) { const u = i / 13, p = P(u), L = S * (.55 + (i * 37 % 50) / 80), z = Math.sin(t * .9 + i * 1.3) * 12; ribbon(c, [[p[0], p[1]], [p[0] + z * .4, p[1] + S * .3 + L * .4], [p[0] + z, p[1] + S * .3 + L]], v => S * .05 * (1 - v) * (1 - v) + 1.2, i % 3 ? '#0c0710' : '#3c3048', '#0c0710', 1.4); }
  // the painted arm, bent along the curve; a dark one lies under it until the picture is there
  const pic = DF.arm, ready = pic.complete && pic.naturalWidth, thin = ready ? .5 : 1, slim = i => { const u = clamp((i / N - .5) / .5, 0, 1); return 1 - .66 * u * u * (3 - 2 * u); }, low = [...lo].reverse(); c.beginPath(); up.forEach((p, i) => { const q = lo[i], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; c.lineTo(lerp(m[0], p[0], thin * slim(i)), lerp(m[1], p[1], thin * slim(i))); }); if (!ready) hem.forEach(p => c.lineTo(p[0], p[1])); low.forEach((q, i) => { const p = up[N - i], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; c.lineTo(lerp(m[0], q[0], thin * slim(N - i)), lerp(m[1], q[1], thin * slim(N - i))); }); c.closePath(); c.fillStyle = '#0c0710'; c.fill();
  if (ready) { const w = pic.naturalWidth, h = pic.naturalHeight, D = up.map((p, i) => { const G2 = 1.16 * slim(i), q = lo[i], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return [[lerp(m[0], p[0], G2), lerp(m[1], p[1], G2)], [lerp(m[0], q[0], G2), lerp(m[1], q[1], G2)]]; }); for (let i = 0; i < N; i++) { const x0 = w * i / N, x1 = w * (i + 1) / N, A = D[i], B = D[i + 1]; Doll.tri(c, pic, [x0, 0], [x1, 0], [x0, h], A[0], B[0], A[1]); Doll.tri(c, pic, [x1, 0], [x1, h], [x0, h], B[0], B[1], A[1]); } }
  // the skin ends in torn tendons that hold on to the bones of the forearm
  for (let i = 0; i < 7; i++) { const k = lerp(.12, -.14, i / 6) * S, q = [tip[0] + n1[0] * k, tip[1] + n1[1] * k], g = S * (.3 + .26 * ((i * 5 % 7) / 6)), sw = Math.sin(t * 1.1 + i) * 4; ribbon(c, [[q[0] - d2[0] * S * .2, q[1] - d2[1] * S * .2], [q[0] + d2[0] * g * .5 + n1[0] * k * .2, q[1] + d2[1] * g * .5 + n1[1] * k * .2], [q[0] + d2[0] * g - n1[0] * k * .3 + sw, q[1] + d2[1] * g - n1[1] * k * .3 + 6]], v => S * .015 * Math.pow(Math.sin(PI * (.03 + v * .94)), .8) + .4, i % 3 === 1 ? '#0c0710' : i % 3 ? '#e4dce9' : '#8f8499', '#0c0710', 1.3); }
}
function dfArm(c, b, H) {
  const S = H.S, el = [lerp(H.x, H.ex === undefined ? H.x : H.ex, .8) + H.s * S * .86, lerp(H.y, H.ey === undefined ? H.y : H.ey, .7) - S * 1.42], sh = [dfMid() + (b.X - dfMid()) * .35 + H.s * 390, b.floor - 730 + b.low * 74], t = G.time; Devil.model(); const M = Devil.M, dx = sh[0] - el[0], dy = sh[1] - el[1];
  const j = H.stuck > 0 ? Math.sin(t * 46) * 2.4 : 0, L = Math.hypot(dx, dy) || 1;
  dfStreaks(c, H, S); Devil.handLit = 1.2; Devil.handSway = [H.sway || 0, H.curl || 0]; Devil.hand(c, H.x + j, H.y, S, H.s, H.dn === undefined ? H.down : H.dn, t); Devil.handLit = 0; Devil.handSway = null;
  dfSleeve(c, sh, el, [lerp(el[0], H.x, .42), lerp(el[1], H.y, .42)], H.s, S, t); if (H.stuck > 0) { const a = .55 + Math.sin(t * 9) * .25; ell(c, H.x, b.floor - 2, 96, 9, null, `rgba(255,226,232,${a})`, 2.4); glow(c, H.x, H.y + 30, 130, [255, 200, 210], .2 * a); } if (H.hit > 0) glow(c, H.x, H.y + 30, 170, DFC, H.hit * .6);
}
function devilDraw(c) {
  const f = this, h = G.hero, fl = f.floor, t = G.time, sc = dfScale(f), hx = f.X + f.shk * Math.sin(t * 90) * 7, hy = f.hy + Math.sin(t * .9) * 7 * (1 - f.low); if (!Devil.done2) Devil.paint(); c.save(); const nx = dfMid() + (f.X - dfMid()) * .35, ny = fl - 700 + f.low * 74;
  // the neck: a rope of cords from the shoulders to the back of the skull
  for (let i = 0; i < 9; i++) { const u = i / 8 - .5, w = Math.sin(t * .8 + i) * 6; ribbon(c, [[nx + u * 190, ny + 70], [lerp(nx, hx, .5) + u * 130 + w, lerp(ny, hy, .4)], [hx + u * 96, hy - 60 * sc * .8]], v => (15 - v * 5) * Math.pow(Math.min(1, v * 3 + .02), .8), ['#150d1c', '#d8d0e0', '#5a4c68'][i % 3], '#0c0710', 2.2); }
  for (const H of f.hands) dfArm(c, f, H);
  if (f.lamp) { const L = f.lamp, a = L.k * (.32 + L.seen * .4), col = L.seen > .02 ? `255,${200 - 140 * L.seen | 0},${190 - 110 * L.seen | 0}` : '255,240,214'; c.save(); c.globalCompositeOperation = 'lighter'; for (const ex of [-19, 18]) { c.fillStyle = lg(c, 0, hy, 0, fl, `rgba(${col},${a})`, `rgba(${col},${a * .35})`); c.beginPath(); c.moveTo(hx + ex * sc - 6, hy + 8 * sc); c.lineTo(hx + ex * sc + 6, hy + 8 * sc); c.lineTo(L.x + L.r, fl); c.lineTo(L.x - L.r, fl); c.fill(); } c.restore(); ell(c, L.x, fl - 1, L.r, 12, `rgba(${col},${.35 * L.k})`, `rgba(${col},${L.k})`, 2.4); if (L.seen > 0) { c.strokeStyle = `rgba(255,70,90,${L.k})`; c.lineWidth = 5; c.beginPath(); c.arc(h.x, h.y - 150, 15, -PI / 2, -PI / 2 + TAU * L.seen); c.stroke(); } }
  c.save(); c.translate(hx, hy); c.rotate(Math.sin(t * .6) * .02 + (f.nod === undefined ? f.tilt : f.nod)); Devil.sway = [(f.hair || 0) / sc, (f.lift || 0) / sc]; c.scale(sc, sc); if (f.inhale) glow(c, 0, 62, 60, [0, 0, 0], .9);
  Devil.face(c, t, { eyes: clamp(f.eyes, 0, 1), more: f.ph > 2 ? 1 : f.ph > 1 ? .62 : 0, grin: clamp(.12 + f.m1 * .95, 0, 1), look: f.lamp ? [clamp((f.lamp.x - f.X) / 600, -1, 1), .9] : [clamp((h.x - f.X) / 700, -1, 1), clamp((h.y - f.hy) / 500, -.6, 1)], lit: .8 + Math.max(0, f.flash) * 3, halo: 1, mad: f.awake ? [.7, .85, 1][f.ph - 1] : .5 });
  Devil.sway = null; if (f.third > 0) { c.save(); c.translate(0, -34); c.scale(.8, 1); Devil.eye(c, 0, 0, 13.4, f.third, f.ray ? [clamp((f.ray.x - f.X) / 500, -1, 1), .9] : [clamp((h.x - f.X) / 600, -1, 1), clamp((h.y - f.hy) / 600, -.6, 1)], 1); c.restore(); glow(c, 0, -34, 44 + Math.sin(t * 5) * 4, [255, 40, 50], .45 * f.third); }
  c.restore();
  if (f.ray) { const [ox, oy] = dfThird(f), a = Math.atan2(fl - oy, f.ray.x - ox), L = Math.hypot(fl - oy, f.ray.x - ox) + 8; drawBeam(c, ox, oy, a, f.ray.k, L, [255, 44, 56], 15); if (f.ray.k >= 1) { glow(c, f.ray.x, fl - 6, 130, DFC, .9); glow(c, ox, oy, 120, [255, 200, 190], .9); } }
  if (f.focus > 0) dfFocus(c, hx, hy, f.focus);
  if (f.flash > 0) glow(c, hx, hy, 300, [255, 120, 120], clamp(f.flash * 5, 0, .6));
  if (f.vuln) { const a = .5 + Math.sin(t * 8) * .2, w = 230; c.strokeStyle = `rgba(255,232,238,${a})`; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.X - w * f.open, fl + 13); c.lineTo(f.X + w * f.open, fl + 13); c.stroke(); }
  c.restore();
}
// words in this fight stand clear of his life bar; his own are cut into the picture
function dfCaption(c, K, dt) {
  K.t += dt || .016; const a = clamp(Math.min(K.t * 5, (K.dur - K.t) * 3), 0, 1), him = K.who === 'eye', big = him && K.text === K.text.toUpperCase(), y = G.boss && !G.scene ? 214 : VH - 112, j = big ? Math.max(0, 1 - K.t * 2.4) * 7 : 0, sz = big ? 32 : 26; if (K.t > K.dur) { G.cap = null; return; }
  c.save(); c.globalAlpha = a; c.font = `${big ? 700 : 'italic 500'} ${sz}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; const x = VW / 2 + Math.sin(K.t * 90) * j; c.strokeStyle = 'rgba(8,1,8,.88)'; c.lineWidth = big ? 9 : 7; c.strokeText(K.text, x, y, VW - 90); c.fillStyle = him ? '#ff8c9c' : K.who === 'auren' ? '#f2f3ff' : '#f0d4ff'; c.fillText(K.text, x, y, VW - 90); c.restore();
}
// how close he is to bowing: a thin line over his life bar
{ const h0 = drawHUD; drawHUD = function (c, dt) {
  const K = G.devilFight && G.cap; if (K) G.cap = null; h0.apply(this, arguments); if (K) { if (!G.cap) G.cap = K; dfCaption(c, K, dt); } const b = G.boss; if (!b || b.id !== 'devil' || !b.awake || b.down) return; const w = 620, x = (VW - w) / 2, y = VH - 66, s = b.vuln ? b.open : b.strain; c.fillStyle = 'rgba(10,2,10,.7)'; c.fillRect(x, y, w, 4); c.fillStyle = b.vuln ? '#fff' : '#d9a4ff'; c.fillRect(x + w / 2 * (1 - s), y, w * s, 4); for (let i = 0; i < 3; i++) ell(c, VW / 2 + (i - 1) * 22, VH - 28, 5, 5, i < b.ph - 1 ? 'rgba(20,6,14,.9)' : '#e0303c', '#f0c8cc', 1.2); }; }

// ---------- the Queen at her side ----------
function dfQueenLook(Q) { const t = G.time + 5, k = Q.down ? 1 : 0, ch = clamp(Q.charge / 1.2, 0, 1), a = Q.act; return { t, wing: Q.down ? .25 : .82 + ch * .3, flap: Q.down ? -.2 : Math.sin(t * 3) * .3 + (a > 0 ? a * .5 : 0), eye: Q.down ? .25 : 1, glow: .9 + ch * .6, hl: 1.1, bud: 1, brooch: 'bud', cry: 0, kn: k, head: Q.down ? .35 : 0, air: Q.down ? 0 : .5, lean: Q.down ? .25 : clamp(Q.vx * Q.dir * .0006, -.1, .2), ...(ch > 0 ? { armF: [70, -250 - ch * 20], armB: [40, -240] } : a > 0 ? { armF: [120, -215] } : {}) }; }
function dfPetal(x, y, a, sp, dmg, big) { // a lily that finds his head
  return { x, y, r: 1, life: 1.9, t: 0, a, up(s, dt) { const b = G.boss; if (!b || !b.headBox) { s.gone = true; return; } const B = b.headBox(), tx = b.X, ty = (B.y0 + B.y1) / 2, w = Math.atan2(ty - s.y, tx - s.x); let d = w - s.a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; s.a += clamp(d, -7 * dt, 7 * dt) * Math.min(1, s.t * 3); s.x += Math.cos(s.a) * sp * dt; s.y += Math.sin(s.a) * sp * dt; if (Math.random() < .5) FX.petals(s.x, s.y, 1, [225, 170, 255]); if (dist(s.x, s.y, tx, ty) < 110) { s.gone = true; b.chip(dmg); FX.burst(s.x, s.y, 7, DFV, 260); } }, draw(c) { glow(c, this.x, this.y, big ? 46 : 30, DFV, .8); c.save(); c.translate(this.x, this.y); c.rotate(this.a); for (let i = -2; i < 3; i++) { ribbon(c, [[0, 0], [-14, i * 7], [-30 - Math.abs(i) * -4, i * 10 + Math.sin(this.t * 14 + i) * 3]], v => (big ? 5 : 3.4) * Math.sin((.1 + v * .88) * PI) + .3, i % 2 ? '#e9c6ff' : '#fff', '#3a1648', .9); } c.restore(); } };
}
// her great arts, shared with her own fight (js/lycarts.js), in violet: they wound him, never Auren
DF.queenArt = function (Q, b) {
  const L = LycArts, B = b.headBox(), x = b.X, y = (B.y0 + B.y1) / 2, o = { side: 'ally', raw: 1, push: 0 }, stuck = b.hands.find(H => H.stuck > .5), cut = (a, D, R = 330) => L.cutline({ ...o, dmg: .06, x0: x - Math.cos(a) * R, y0: y - Math.sin(a) * R, x1: x + Math.cos(a) * R, y1: y + Math.sin(a) * R, delay: D, w: 20 });
  if (b.vuln) { if (Q.turn = !Q.turn) L.cage({ ...o, dmg: .26, x, y: y + 40, r: 190, n: 11, delay: .8 }); else for (let i = 0; i < 5; i++) cut(-.9 + i * .47 + rnd(-.1, .1), .12 + i * .13); return; }
  if (stuck) { for (let i = -2; i < 3; i++) L.stem({ ...o, dmg: .05, x: stuck.x + i * 52, h: 250 - Math.abs(i) * 40, delay: .16 + Math.abs(i) * .07, quiet: i !== 0 }); return; }
  const a = rnd(-.5, .5); cut(a, .3); cut(a + 1.3, .48); if (b.ph > 1) cut(a - .8, .66); if (Q.cry !== b.ph) { Q.cry = b.ph; L.mandala(Q, 100, 190, L.vio, 1); }
};
function makeQueen(x, y) {
  return { t: 'queen', x, y, vx: 0, hp: 120, max: 120, down: false, heal: 0, cd: 2.4, arts: 5, chorus: 9, charge: 0, act: 0, dir: 1, age: 0, flash: 0, inv: 0, s: .62, soft: .42, light: { r: 170, col: [214, 176, 255] },
    hit(d) { if (this.down || this.inv > 0 || G.scene || G.god) return; this.hp -= d; this.flash = .25; this.inv = .7; Snd.s('hurt', .6); FX.feathers(this.x, this.y - 90, 8); FX.petals(this.x, this.y - 90, 8, [210, 160, 255]); if (this.hp > 0) return; this.hp = 0; this.down = true; this.heal = this.charge = 0; shake(8); Snd.s('break', .8); FX.ring(this.x, this.y - 90, 260, DFV, .6, 6); Cap.say(G.flags.qdown ? '"Auren..."' : '"I cannot rise, Auren. Lend me your blood."', 2.8); G.flags.qdown = 1; },
    update(dt) {
      const h = G.hero, b = G.boss, fl = dfFloor(); this.age += dt; this.flash -= dt; this.inv -= dt; this.act = Math.max(0, this.act - dt * 2.4);
      if (this.down) { this.y = damp(this.y, fl, 6, dt); this.vx = 0; const near = Math.abs(h.x - this.x) < 130 && h.state !== 'dead' && h.state !== 'hurt', on = this.on = In.down.use && near && h.blood > .5;
        if (on) { this.heal += dt / 1.8; h.blood = Math.max(0, h.blood - 9 * dt); h.pulse = 1; if (Math.random() < dt * 60) { const k = rnd(), a = rnd(TAU); FX.add({ k: 'mote', x: h.x + Math.cos(a) * 10, y: h.y - 74 + k * 12, vx: (this.x - h.x) * 1.7, vy: -30 + k * 40, life: .6, s: rnd(2, 5), col: k < .5 ? [255, 60, 90] : [255, 220, 240] }); } if (this.heal >= 1) this.rise(); } else this.heal = Math.max(0, this.heal - dt * .3); return; }
      this.hp = Math.min(this.max, this.hp + dt); const [A, B] = dfArena(), tx = clamp(h.x - h.dir * 170, A + 20, B - 20), ty = fl - 120 + Math.sin(this.age * 1.6) * 14; this.vx = damp(this.vx, clamp((tx - this.x) * 2.2, -420, 420), 4, dt); this.x += this.vx * dt; this.y = damp(this.y, ty, 3.5, dt); if (b && !b.down) this.dir = sgn(b.X - this.x) || 1; if (!b || !b.awake || b.down || G.scene) return;
      this.cd -= dt; this.arts -= dt; if (!b.vuln) this.chorus -= dt;
      if (this.cd <= 0) { this.cd = b.vuln ? 1.1 : 2.1; this.act = 1; for (let i = -1; i < 2; i++) G.shots.push(dfPetal(this.x + this.dir * 40, this.y - 118, -PI / 2 + this.dir * (.5 + i * .5), 760, 4)); Snd.s('shot', .4); }
      if (this.arts <= 0 && window.LycArts) { this.arts = b.vuln ? 2.6 : 5.6; this.act = 1; DF.queenArt(this, b); }
      if (this.chorus <= 0) { this.charge += dt; if (Math.random() < dt * 40) { const a = rnd(TAU); FX.add({ k: 'mote', x: this.x + Math.cos(a) * 120, y: this.y - 100 + Math.sin(a) * 120, vx: -Math.cos(a) * 160, vy: -Math.sin(a) * 160, life: .7, s: 3, col: DFV }); } if (this.charge > 1.2) { this.charge = 0; this.chorus = 17; this.act = 1; Snd.s('bell', 1); shake(5); FX.ring(this.x, this.y - 100, 520, DFV, .7, 8); FX.text(this.x, this.y - 210, 'Chorus of Farewells', '#f0d4ff', 20); for (let i = 0; i < 9; i++) G.shots.push(dfPetal(this.x, this.y - 110, -PI / 2 + (i - 4) * .32, 820, 5, 1)); dfStrain(b, .3 * dfK().aid); } }
    },
    rise() { this.down = false; this.hp = this.max; this.heal = 0; this.chorus = Math.min(this.chorus, 1.5); this.act = 1; Snd.s('get', .8); Snd.s('heal'); shake(6); FX.ring(this.x, this.y - 90, 320, [255, 120, 150], .7, 9); FX.ring(this.x, this.y - 90, 220, DFV, .5, 6); FX.petals(this.x, this.y - 90, 40, [240, 180, 255]); FX.feathers(this.x, this.y - 90, 14); Cap.say(['"With you."', '"Again, then."', '"Your blood is warm, little one."'][Math.random() * 3 | 0], 1.8); },
    draw(c) {
      c.save(); c.translate(this.x, this.y); if (this.flash > 0) c.globalAlpha *= .55 + Math.sin(G.time * 70) * .3; const ch = clamp(this.charge / 1.2, 0, 1); glow(c, 0, -90, 150 + ch * 110, DFV, (.24 + ch * .4) * (this.down ? .3 : 1)); c.save(); c.scale(this.s * this.dir, this.s); AngelDoll.show(c, dfQueenLook(this), this, null, this.s); c.restore(); // her painted model, the same one as in her own fight
      if (this.down) { c.globalAlpha = 1; const r = 24, y = -196; ell(c, 0, y, r, r, 'rgba(16,2,12,.8)', 'rgba(255,200,215,.5)', 1.5); c.strokeStyle = '#ff5a78'; c.lineWidth = 5; c.beginPath(); c.arc(0, y, r - 3, -PI / 2, -PI / 2 + TAU * this.heal); c.stroke(); text(c, keyName('use'), 0, y + 6, 17, '#ffe6ec', 'center'); text(c, 'hold to mend her', 0, y - 34, 17, '#f4dcff', 'center', { it: 1 }); if (this.on) { const h = G.hero, hx = h.x - this.x, hy = h.y - this.y - 62; c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) ribbon(c, [[hx, hy], [hx * .5, Math.min(hy, -70) - 40 + Math.sin(G.time * 7 + i * 2) * 22], [0, -74]], v => 4 * Math.sin((.1 + v * .8) * PI), ['rgba(255,40,70,.8)', 'rgba(255,150,170,.6)', 'rgba(255,240,245,.6)'][i]); } }
      else if (this.hp < this.max * .98) { c.globalAlpha = .9; c.fillStyle = 'rgba(16,4,18,.7)'; c.fillRect(-34, -196, 68, 5); c.fillStyle = '#d9a4ff'; c.fillRect(-34, -196, 68 * this.hp / this.max, 5); }
      c.restore();
    } };
}

// ---------- the course of the fight ----------
function* dfBrain(b) {
  yield* dfIntro(b); let n = 0, last = null;
  while (true) {
    if (b.next) { yield* dfPhaseEnd(b); if (b.finished) while (true) yield; n = 0; last = null; continue; }
    const K = dfK(); if (b.strain >= 1 || n >= K.bows) { n = 0; yield* dfWindow(b); if (!b.next) yield* dfWait(b, .5); continue; }
    const P = (K.more ? DFPOOL[b.ph - 1].concat(DFHARD[b.ph - 1]) : DFPOOL[b.ph - 1]).filter(q => q[0] !== last); let s = P.reduce((a, q) => a + q[1], 0) * Math.random(), pick = P[0][0]; for (const q of P) { s -= q[1]; if (s <= 0) { pick = q[0]; break; } } if (K.more && b.ph === 3 && !b.said && b.hp < b.max * .35) pick = 'last'; if (DF.force) { pick = DF.force; DF.force = null; }
    last = b.last = pick; const hp = G.hero.hp; yield* DFA[pick](b); n++; if (!b.next) { dfStrain(b, K.gain * (G.hero.hp >= hp ? 1 : .5)); if (Math.random() >= K.chain) yield* dfWait(b, (.7 - b.ph * .1) * K.rest); }
  }
}
function dfBars(o = {}) { G.scene = { bars: 0, hud: false, wash: 0, flash: 0, barT: 1, ...o }; const h = G.hero; h.auto = { dir: 0, t: 9999 }; h.vx = 0; In.clear(); }
function dfGo() { G.scene = null; G.camLook = null; G.hero.auto = null; In.clear(); }
function* dfTime(b, t, fn) { let e = 0; while (e < t) { const dt = yield; e += dt; if (fn) fn(Math.min(1, e / t), dt); } }
function* dfIntro(b) {
  const h = G.hero, S = G.scene, D = G.devilFight, again = G.flags.met_devil; Snd.s('heart'); yield* dfTime(b, again ? .5 : 1.6);
  // the ground breathes, then two lamps open in the dark
  const y0 = b.floor - 440; yield* dfTime(b, again ? 1 : 2.6, (q, dt) => { b.eyes = ease(clamp(q * 1.3 - .3, 0, 1)); b.hy = lerp(y0, b.floor - DFUP, ease(q)); shake(2 + q * 5); if (Math.random() < dt * 14) FX.dust(rnd(200, G.room.w * T - 200), b.floor, 2); }); b.eyes = 1; Snd.s('roar', 1.7); shake(28); S.flash = .5; b.mouth = 1; yield* dfTime(b, .9); b.mouth = 0;
  if (!again) { const L = typeof FINALE !== 'undefined' ? FINALE.devil : ['"YOU CANNOT BEAT ME."']; b.mouth = .5; Cap.say(L[0], 2.8, 'eye'); yield* dfTime(b, 3); b.mouth = 0; Cap.say('"Auren. Take what is left of my wings."', 2.6); yield* dfTime(b, 2.6); }
  // her final form
  Snd.s('charge'); yield* dfTime(b, again ? .5 : 1.3, (q, dt) => { D.rise = q; h.pulse = 1; for (let i = 0; i < 3; i++) { const a = rnd(TAU), r = 190; FX.add({ k: 'mote', x: h.x + Math.cos(a) * r, y: h.y - 60 + Math.sin(a) * r, vx: -Math.cos(a) * r * 2, vy: -Math.sin(a) * r * 2, life: .5, s: rnd(2, 5), col: i % 2 ? [255, 255, 255] : [190, 90, 255] }); } });
  D.form = 1; D.rise = 0; D.born = G.time; S.flash = 1; shake(24); Snd.s('hitbig'); Snd.s('wing', 1.6); FX.ring(h.x, h.y - 60, 520, [255, 255, 255], .7, 12); FX.ring(h.x, h.y - 60, 360, DFV, .9, 8); FX.feathers(h.x, h.y - 70, 46); if (!again) { G.banner = { t: 0, title: 'Auren', sub: 'her final form' }; yield* dfTime(b, 3.4); Cap.say('"I am done running from you."', 2.2, 'auren'); yield* dfTime(b, 2.3); } else yield* dfTime(b, .7);
  G.flags.met_devil = 1; b.awake = true; b.shown = b.hp; G.boss = b; dfGo(); h.blood = 60; G.bossCard = { t: 0, name: 'The Devil', title: dfName(0) }; Snd.play('boss2'); Cap.say(dfWords(0), 2.8, 'eye');
}
function* dfPhaseEnd(b) {
  const h = G.hero, Q = G.queen; b.next = false; b.vuln = false; b.lamp = b.ray = null; b.inhale = 0; b.strain = 0; G.shots = []; Snd.s('hitbig'); Snd.s('scream', 1.4); shake(30); G.slow = .9; FX.ring(b.X, b.hy, 640, DFC, 1, 14); FX.burst(b.X, b.hy, 70, DFC, 680);
  if (b.ph >= 3) { yield* dfFinale(b); return; }
  dfBars({ hud: true, flash: .9 }); b.mouth = 1; Snd.play('none'); for (const H of b.hands) { H.busy = H.set = true; H.stuck = 0; } yield* dfTime(b, 1.1, q => { b.shk = 1 - q; b.tilt = Math.sin(q * 14) * .1 * (1 - q); });
  if (Q.down) Q.rise(); Q.hp = Q.max; h.hp = Math.min(h.maxhp, h.hp + dfK().mend); h.blood = Math.max(h.blood, 50); yield* dfAll(dfMoveHead(b, b.floor - DFUP, 0, 1.1), dfBack(b, b.hands[0], 1), dfBack(b, b.hands[1], 1)); b.mouth = 0;
  if (b.ph === 1) { Cap.say(dfWords(1), 3.2, 'eye'); b.eyes = .4; yield* dfTime(b, 3); b.eyes = 1; Cap.say('"Stay close. I will take what I can for you."', 2.4); yield* dfTime(b, 2.4); }
  else { b.eyes = 0; Snd.s('heart'); Cap.say(dfWords(2), 3.4, 'eye'); yield* dfTime(b, 2.6); Snd.s('gaze', 1.4); yield* dfTime(b, 1.6, q => { b.third = ease(q); b.eyes = q; shake(q * 14); }); b.third = 1; G.scene.flash = 1; Cap.say('"You never let anyone stop. Not even the dead."', 2.6, 'auren'); yield* dfTime(b, 2.4); }
  b.ph++; b.hp = b.max = DF.PH[b.ph - 1]; b.shown = 0; b.winDmg = 0; b.rage = b.ph - 1; b.mouth = 1; Snd.s('roar', 1.9); shake(26); G.banner = { t: 0, title: dfName(b.ph - 1), sub: 'the Devil wakes further' }; Snd.play(b.ph === 2 ? 'final' : 'angel2'); yield* dfTime(b, 1); b.mouth = 0; for (const H of b.hands) H.busy = H.set = false; dfGo(); Q.chorus = 5;
}
// phase 3 broken: the one attack of both, the Devil's end, the empty land, a look at what comes next
function* dfFinale(b) {
  const h = G.hero, Q = G.queen; b.down = true; b.awake = false; G.boss = null; b.mouth = 1; if (Q.down) Q.rise(); Snd.play('none'); G.bossCard = null; dfBars({ flash: 1 }); yield* dfTime(b, 1.2, q => { b.shk = 1; });
  const ctx = { boss: b, hero: h, queen: Q, drawAuren: AurenFinal.draw, scene: G.scene }; if (window.DevilMerge && DevilMerge.play) yield* DevilMerge.play(ctx); if (!G.scene) dfBars();
  b.mouth = .2; b.hy = b.floor - DFLOW - 60; b.low = 1; G.cap = null; Cap.say('"...oh. It was only a hand."', 3.2, 'eye'); yield* dfTime(b, 3.6, (q, dt) => { b.hy += dt * 22; b.eyes = 1 - q; b.third = 1 - Math.min(1, q * 2); b.red = 1 - q; for (const H of b.hands) { H.set = true; H.y += dt * 90; } if (Math.random() < dt * 26) FX.petals(b.X + rnd(-170, 170), b.hy + rnd(-200, 200), 6, [255, 255, 255]); });
  G.flags.boss_devil = G.flags.devil_slain = G.flags.land_empty = 1; try { if (window.Run && Run.boss) Run.boss('devil', 1); } catch { } Cap.say('Far away, something lets go. Across the land, the dead stop walking.', 4, 'eye'); yield* dfTime(b, 4.2);
  if (window.DevilTeaser && DevilTeaser.play) yield* DevilTeaser.play({ hero: h, queen: Q, scene: G.scene });
  b.finished = true; G.devilFight = null; G.cap = null; dfGo(); h.hp = h.maxhp; G.trans = { t: 0, out: true, go: () => { loadRoom('ly4'); h.x = 6 * T; h.y = dfFloor(); h.vx = h.vy = 0; h.dir = 1; snapCam(); Save.write(); } };
}
DF.begin = function () {
  if (G.devilFight || G.scene) return; const h = G.hero; h.form = 'auren'; G.trans = { t: 0, out: true, go: () => {
    G.devilFight = { form: 0, rise: 0 }; loadRoom('dv1'); G.devilFight = G.devilFight || { form: 0, rise: 0 }; const fl = dfFloor(), W = G.room.w * T; h.x = W / 2 - 330; h.y = fl; h.vx = h.vy = 0; h.dir = 1; h.hp = h.maxhp; h.blood = 60;
    const b = G.devilFight.boss = spawnBoss('devil', W / 2, fl); b.awake = false; b.ai = dfBrain(b); b.eyes = 0; const Q = G.queen = makeQueen(h.x - 170, fl - 120); G.things.push(Q); snapCam(); dfBars({ hud: false }); Snd.play('none'); } };
};
