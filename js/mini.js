'use strict';
// ---------- MINI BOSSES: one for every zone, each at the end of a side road (Lycoris has the Lantern Monk, js/monk.js) ----------
// Real Bosses (card, life bar, gates, flags.boss_<id>) but none of the seven: the story waits for none of them. Bodies: ACTORART.<id> + BOSSACT.<id> (js/minipose.js).
// MINI[id]: room, a: [first, last] tile of the arena, at: his tile, y: floor row. The gates of the arena are his own.
const MINI = {
  abbess: { room: 'xc7', a: [16, 37], at: 31, y: 33 }, hangman: { room: 'lb1', a: [69, 93], at: 86, y: 22 }, gatewarden: { room: 'xk7', a: [8, 42], at: 32, y: 15 }, headcook: { room: 'll1', a: [28, 58], at: 48, y: 16 },
  ragpiper: { room: 'xv12', a: [53, 80], at: 61, y: 26 }, huntsman: { room: 'xt17', a: [23, 53], at: 45, y: 33 }, anchorer: { room: 'xd30', a: [16, 48], at: 39, y: 44 }, gearduchess: { room: 'xe11', a: [40, 70], at: 60, y: 31 },
  midwife: { room: 'xs30', a: [32, 62], at: 40, y: 38 }, dancer: { room: 'xq12', a: [11, 43], at: 33, y: 18 },
};
for (const id in MINI) if (!(window.ACTORART && ACTORART[id])) delete MINI[id]; // nobody stands in the world without his painted body
{
  Object.assign(BOSS_INFO, {
    abbess: { name: 'The Bone Abbess', title: 'Who Folds the Hands of the Dead', say: ['"Hush. They have only just gone to sleep."', '"Kneel, little one. I kept a place for you."'], end: '"Then I will lie down too... Fold my hands."' },
    hangman: { name: 'The Hangman of the Causeway', title: 'Who Never Asked Their Names', say: ['"One more. There is always one more."', '"Stand still. It is quicker for both of us."'], end: '"No rope for me... Just let me fall."' },
    gatewarden: { name: 'The Gate Warden', title: 'Who Shut It From the Outside', say: ['"The gate is closed. It was closed on them, too."', '"None pass. That was the order. It is still the order."'], end: '"Open it... Somebody. Open it."' },
    headcook: { name: 'The Head Cook', title: 'Who Is Never Done Serving', say: ['"Small. Bony. It will do for the broth."', '"Sit down, sit down! Supper is standing up again!"'], end: '"Off the fire... Take it off the fire..."' },
    ragpiper: { name: 'The Rag Piper', title: 'Who Was Paid in Buttons', say: ['"They asked me to lead the rats away. They forgot to say where."', '"Do you know this one? Everyone dances to this one."'], end: '"One more tune... No. Nobody is left to pay."' },
    huntsman: { name: 'The Antler Huntsman', title: 'Who Wears What He Loved', say: ['"The white one is gone. I hunted it. I was so proud."', '"Run. Please. It is better when they run."'], end: '"So this... is how it looked at me."' },
    anchorer: { name: 'The Anchor Ringer', title: 'Who Rings Under the Water', say: ['"The bell went down. I went down after it."', '"Breathe out, child. It is easy after that."'], end: '"Listen... It is ringing. Up there."' },
    gearduchess: { name: 'The Gear Duchess', title: 'Who Was Wound for One Evening', say: ['"You are late. The dance began a hundred years ago."', '"Mind the hem, dear. It cuts."'], end: '"Wind me... once more... I had not... finished..."' },
    midwife: { name: 'The Midwife', title: 'Who Cuts Every Cord', say: ['"Another one. Let me look at you. Let me look."', '"You were born wrong, my dove. I can put that right."'], end: '"Did it cry?... Tell me that it cried."' },
    dancer: { name: 'The Dancing Master', title: 'Who Taught the Mirrors to Bow', say: ['"Chin up. Back straight. And do try to die on the beat."', '"One, two, three..."'], end: '"...and the bow. Never forget... the bow."' },
  });
  const HP = { abbess: 420, hangman: 520, gatewarden: 600, headcook: 640, ragpiper: 620, huntsman: 720, anchorer: 820, gearduchess: 960, midwife: 960, dancer: 1050 };
  const SIZE = { abbess: [58, 176], hangman: [78, 182], gatewarden: [96, 190], headcook: [104, 172], ragpiper: [52, 172], huntsman: [70, 178], anchorer: [88, 186], gearduchess: [62, 184], midwife: [54, 180], dancer: [48, 166] };
  const COL = { abbess: [238, 226, 196], hangman: [214, 74, 66], gatewarden: [186, 204, 236], headcook: [255, 150, 84], ragpiper: [255, 206, 112], huntsman: [236, 84, 104], anchorer: [112, 222, 240], gearduchess: [255, 158, 66], midwife: [255, 92, 112], dancer: [240, 220, 255] };
  const gr0 = grant; grant = function (id) { if (id) gr0(id); };

  // ---- tools they share ----
  const ends = f => [f.a0 + 70, f.a1 - 70], inA = (f, x) => clamp(x, ...ends(f)), P2 = f => f.phase > 1;
  // eruption() bursts from the bottom of the room; here from the floor he stands on
  const erupt = (f, x, delay, look, H, w) => { if (x < f.a0 + 20 || x > f.a1 - 20) return; const R = G.room; G.room = { h: f.floor / T + FLOOR }; const e = eruption(x, f.col, delay, look, H, w); G.room = R; G.shots.push(e); return e; };
  const waves = (f, sp, ox = 46, both = 1) => { for (const d of both ? [-1, 1] : [f.dir]) G.shots.push(floorWave(f.x + d * ox + (both ? 0 : f.dir * 40), f.floor, d, sp, f.col)); };
  const walk = function* (f, t, near = 120, far = 230, v = 170) { yield* f.mode('walk', t, () => { f.face(); f.vx = f.dir * (Math.abs(f.hd) > far ? v : Math.abs(f.hd) < near ? -v * .7 : 0); }); f.vx = 0; f.face(); };
  const blow = function* (f, w, m, tw, box, o = {}) { f.face(); f.tell(o.tx || 40, o.ty || -140); yield* f.mode(w, tw); f.vx = f.dir * (o.v || 0); Snd.s(o.s || 'slash', o.p || .75); yield* f.mode(m, o.t || .2, () => f.strike(box)); f.vx = 0; if (o.dust) { FX.dust(f.x + f.dir * o.dust, f.floor, 10); shake(o.shake || 4); } };
  const slam = function* (f, tw, ox, r, sp) { f.face(); f.tell(30, -200); yield* f.mode('wSlam', tw); Snd.s('heavy', .7); yield* f.mode('slam', .12, () => f.strike([0, -190, ox + 40, 0])); slamAt(f.x + f.dir * ox, f.floor, r, f.col); if (sp) for (const d of [-1, 1]) G.shots.push(floorWave(f.x + f.dir * ox + d * 30, f.floor, d, sp, f.col)); yield* f.mode('slam', .2); };
  const jump = function* (f, x, high, t, r, sp) { f.tell(0, -80); yield* f.mode('wLeap', .42); Snd.s('wing', .6); yield* leap(f, inA(f, x), high, t, 'air'); slamAt(f.x, f.floor, r, f.col); if (sp) waves(f, sp); yield* f.mode('land', .5); };
  const hop = function* (f, x, t = .3, high = 60) { yield* leap(f, inA(f, x), high, t, 'air'); };
  // something thrown: o.g pulls it down, o.land is called where it meets the floor, o.pic draws it (turned by its flight)
  const toss = (f, x, y, vx, vy, o) => { const s = shoot(x, y, vx, vy, Object.assign({ col: f.col, wall: false, quiet: 1 }, o)); const R = o.r || 12; s.up = (q, dt) => { if (o.wait && q.t < o.wait) return; q.vy += (o.g || 0) * dt; if (o.steer) o.steer(q, dt); q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < f.a0 - 60 || q.x > f.a1 + 60) q.gone = true; if (q.y > f.floor - 4) { if (o.land) o.land(q); q.gone = true; } if (overlap({ x0: q.x - R, x1: q.x + R, y0: q.y - R, y1: q.y + R }, heroBox())) if (G.hero.hurt(1, sgn(q.vx || 1), { shot: q }) !== false && !o.stay) q.gone = true; }; if (o.pic) s.draw = function (c) { c.save(); c.translate(this.x, this.y); if (o.glow !== 0) glow(c, 0, 0, R * 3.4, f.col, .45); o.pic(c, this); c.restore(); }; return s; };
  const ink = '#1a1014', steel = c => lg(c, 0, -8, 0, 8, '#f3eef2', '#a89ea9', '#57505c'), aimAt = (x, y) => Math.atan2(G.hero.y - 46 - y, G.hero.x - x);
  // a thing that falls from above after its shadow has shown on the floor
  const drop = (f, x, delay, w, draw, o = {}) => { x = clamp(x, f.a0 + 40, f.a1 - 40); const y = f.floor; G.shots.push({ x, y, r: 1, t: 0, life: delay + (o.stay || .5), up(s, dt) { const q = s.t - delay; if (q > -.02 && !s.hit) { s.hit = 1; Snd.s('slam', .8); shake(6); FX.dust(x, y, 12); if (overlap({ x0: x - w, x1: x + w, y0: y - 130, y1: y }, heroBox())) G.hero.hurt(1, sgn(G.hero.x - x)); if (o.hit) o.hit(x); } }, draw(c) { const q = clamp(this.t / delay, 0, 1), fall = clamp((this.t - delay + .16) / .16, 0, 1), up = clamp((this.t - delay - (o.stay || .5) + .2) / .2, 0, 1); ell(c, x, y - 1, w * (.4 + q * .7), 6, rgb(f.col, .16 + q * .4)); if (fall > 0) { c.save(); c.globalAlpha = 1 - up; c.translate(x, y - (1 - fall) * 520); draw(c, this); c.restore(); } } }); };
  // things that run along the floor
  const runner = (f, x, d, sp, pic, w = 22, h = 26, life = 3) => { G.shots.push({ x, y: f.floor, r: 1, t: 0, life, up(s, dt) { s.x += d * sp * dt; if (s.x < f.a0 + 4 || s.x > f.a1 - 4) s.gone = true; if (overlap({ x0: s.x - w, x1: s.x + w, y0: s.y - h, y1: s.y }, heroBox())) G.hero.hurt(1, d); }, draw(c) { c.save(); c.translate(this.x, this.y); c.scale(d, 1); pic(c, this); c.restore(); } }); };

  // ---- small pictures of what they throw ----
  const PIC = {
    bead(c) { ell(c, 0, 0, 11, 12, '#efe6d2', ink, 2); ell(c, -4, -1, 3, 4, ink); ell(c, 4, -1, 3, 4, ink); line(c, [[-3, 7], [3, 7]], ink, 1.6); },
    note(c, s) { c.rotate(Math.sin(s.t * 6) * .3); ell(c, -4, 8, 8, 6, '#2a1c20', '#ffe2a8', 1.6); line(c, [[3, 8], [3, -16], [13, -10]], '#ffe2a8', 4); line(c, [[3, 8], [3, -16], [13, -10]], '#2a1c20', 2); },
    rat(c, s) { const b = Math.abs(Math.sin(s.t * 22)) * 4; ribbon(c, [[-20, -8 - b], [-34, -13], [-46, -6 + b]], t => 3.4 * (1 - t) + .6, '#b58a8c', ink, 1.2); blob(c, [[-22, -5 - b], [-14, -20 - b], [4, -20 - b], [18, -13 - b], [27, -7 - b], [14, -2 - b], [-14, -2 - b]], '#4c4148', ink, 2); ell(c, 9, -20 - b, 5, 6, '#6a5a62', ink, 1.6); ell(c, 17, -11 - b, 2.4, 2.4, '#ff5a4a'); },
    spear(c, s) { c.rotate(Math.atan2(s.vy, s.vx)); line(c, [[-64, 0], [44, 0]], ink, 7); line(c, [[-64, 0], [44, 0]], '#8a6a5c', 3.6); poly(c, [[42, -8], [76, 0], [42, 8], [50, 0]], steel(c), ink, 2); for (const x of [-52, -44, -36]) line(c, [[x, 0], [x - 9, -8]], '#d8304a', 3); },
    pin(c, s) { c.rotate(Math.atan2(s.vy, s.vx)); line(c, [[-20, 0], [22, 0]], ink, 4.4); line(c, [[-20, 0], [22, 0]], '#f2ecee', 2.2); ell(c, -21, 0, 4.4, 4.4, '#d8304a', ink, 1.6); },
    shard(c, s) { c.rotate(Math.atan2(s.vy, s.vx)); poly(c, [[-18, -6], [4, -9], [24, 0], [-2, 8]], lg(c, -18, 0, 24, 0, '#cfc6ea', '#ffffff', '#a79ac8'), ink, 1.8); },
    soup(c, s) { c.rotate(Math.atan2(s.vy, s.vx)); blob(c, [[-22, 0], [-6, -9], [10, -10], [16, 0], [10, 10], [-6, 9]], lg(c, 0, -10, 0, 10, '#ffd08a', '#f07a34', '#8a2a18'), ink, 2); ell(c, 5, -3, 3, 2.4, '#fff0cc'); },
    cog(c, s) { c.rotate(s.t * 9); const p = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 4 < 2 ? 22 : 16; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(c, p, lg(c, -20, -20, 20, 20, '#ffd9a0', '#b8763a', '#5a3420'), ink, 2.4); ell(c, 0, 0, 7, 7, '#2a1a18', ink, 2); },
    saw(c, s) { c.translate(0, -24); c.rotate(s.t * 16); const p = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 22 : 31; p.push([Math.cos(a + (i % 2 ? 0 : .12)) * r, Math.sin(a + (i % 2 ? 0 : .12)) * r]); } poly(c, p, lg(c, -28, -28, 28, 28, '#ffffff', '#b0a4ac', '#5e545e'), ink, 2.2); ell(c, 0, 0, 9, 9, '#e08a3c', ink, 2); },
    bubble(c, s) { const r = 17 + Math.sin(s.t * 5) * 1.5; ell(c, 0, 0, r, r, 'rgba(170,240,250,.35)', '#e6fdff', 2.2); ell(c, -5, -6, 4, 3, 'rgba(255,255,255,.9)'); },
    noose(c) { line(c, [[0, -620], [0, -112]], ink, 9); line(c, [[0, -620], [0, -112]], '#b79a72', 5); for (let y = -600; y < -112; y += 14) line(c, [[-2.5, y], [2.5, y + 6]], '#6e5840', 1.6); c.beginPath(); c.ellipse(0, -72, 26, 40, 0, 0, TAU); c.strokeStyle = ink; c.lineWidth = 10; c.stroke(); c.strokeStyle = '#b79a72'; c.lineWidth = 5.6; c.stroke(); for (let i = 0; i < 4; i++) line(c, [[-7, -132 + i * 6], [7, -130 + i * 6]], i % 2 ? '#8a7050' : '#c8ab82', 5); },
    bars(c) { for (const x of [-44, -22, 0, 22, 44]) { line(c, [[x, -250], [x, -12]], ink, 11); line(c, [[x, -250], [x, -12]], '#8d8794', 6); poly(c, [[x - 7, -16], [x, 4], [x + 7, -16]], '#c9c2cc', ink, 2); } for (const y of [-220, -160, -100, -44]) { line(c, [[-54, y], [54, y]], ink, 10); line(c, [[-54, y], [54, y]], '#767080', 5.4); } },
    hand(c, s) { const q = clamp(s.t * 5, 0, 1); for (const [x, h] of [[-13, 40], [-5, 52], [4, 50], [12, 38]]) ribbon(c, [[x * .6, 4], [x, -h * q * .6], [x * 1.2 + 4, -h * q]], t => 5 * (1 - t) + 2, '#efe6d2', ink, 1.8); },
  };

  // ---- the ten ----
  const AI = {
    // CRYPT. She folds hands: the dead reach up where the girl stands, her rosary circles and strikes
    *abbess(f, h, p2) {
      yield* walk(f, rnd(.4, .8), 130, 240, 140); const far = Math.abs(f.hd) > 270;
      switch (f.force || pickMove(f, [['crozier', far ? .7 : 2.2], ['hands', 1.6], ['rosary', 1.4], ['rows', p2 ? 1.8 : 1]])) {
        case 'crozier': yield* blow(f, 'wSweep', 'sweep', .55, [6, -170, 176, -8], { v: far ? 620 : 300, dust: 130 }); if (p2 || Math.random() < .5) yield* blow(f, 'wFan', 'fan', .34, [0, -220, 160, -30], { v: 260 }); yield* f.mode('rest', .9); break;
        case 'hands': f.tell(20, -190); yield* f.mode('wRaise', .55); for (let i = 0; i < (p2 ? 5 : 3); i++) { const x = h.x + h.vx * .22; erupt(f, x, .55, 'bone', 120, 28); Snd.s('bell', .3); yield* f.mode('raise', .5); } yield* f.mode('rest', .9); break;
        case 'rosary': { f.tell(30, -180); yield* f.mode('wRaise', .5); const n = p2 ? 7 : 5; for (let i = 0; i < n; i++) { const a = i / n * TAU, s = toss(f, f.x, f.y - 100, 0, 0, { r: 12, life: 6, pic: PIC.bead, steer(q) { if (q.t < 1 + i * .28) { const R = 50 + 70 * Math.min(1, q.t * 2), b = a + q.t * 2.2; q.vx = q.vy = 0; q.x = f.x + Math.cos(b) * R; q.y = f.y - 118 + Math.sin(b) * R * .7; } else if (!q.off) { q.off = 1; const g = aimAt(q.x, q.y); q.vx = Math.cos(g) * 440; q.vy = Math.sin(g) * 440; Snd.s('shot', .8); } } }); } yield* f.mode('raise', .6); yield* walk(f, .26 * n, 150, 260, 80); yield* f.mode('rest', .8); break; }
        case 'rows': { yield* slam(f, .62, 70, 90, 0); const d = f.dir; for (let i = 0; i < 9; i++) erupt(f, f.x + d * (110 + i * 86), .35 + i * .1, 'bone', 140, 26); if (p2) for (let i = 0; i < 9; i++) erupt(f, (d > 0 ? f.a1 : f.a0) - d * (40 + i * 86), 1.25 + i * .1, 'bone', 140, 26); yield* f.mode('rest', p2 ? 1.7 : 1.1); break; }
      }
    },
    // BLACK FIELD. Slow and terribly heavy; nooses come down out of the sky
    *hangman(f, h, p2) {
      yield* walk(f, rnd(.4, .8), 100, 220, 130); const far = Math.abs(f.hd) > 290;
      switch (f.force || pickMove(f, [['chop', far ? .8 : 2.2], ['reap', far ? .6 : 1.6], ['nooses', 1.4], ['leap', far ? 2.2 : .8]])) {
        case 'chop': yield* slam(f, .72, 104, 96, p2 ? 430 : 0); if (p2) yield* slam(f, .5, 104, 96, 430); yield* f.mode('rest', 1.1); break;
        case 'reap': { yield* blow(f, 'wSweep', 'sweep', .62, [-10, -150, 200, -14], { v: 520, dust: 150, s: 'heavy' }); yield* blow(f, 'wFan', 'fan', .4, [-10, -200, 190, -30], { v: 420, s: 'heavy' }); if (p2) yield* blow(f, 'wSweep', 'sweep', .4, [-10, -150, 200, -14], { v: 620, dust: 150, s: 'heavy' }); yield* f.mode('rest', 1.1); break; }
        case 'nooses': { f.tell(20, -190); yield* f.mode('wRaise', .55); for (let i = 0; i < (p2 ? 6 : 4); i++) { drop(f, i % 3 === 2 ? h.x + rnd(-190, 190) : h.x + h.vx * .3, .62, 27, PIC.noose, { stay: .7 }); yield* f.mode('raise', p2 ? .34 : .46); } yield* f.mode('rest', .9); break; }
        case 'leap': yield* jump(f, h.x, 230, .62, 120, p2 ? 430 : 340); yield* f.mode('rest', .7); break;
      }
    },
    // KEEP. The gate is his shield: from the front nothing comes through while he holds it up
    *gatewarden(f, h, p2) {
      f.barred = 1; yield* f.mode('guard', rnd(.6, 1.1), () => { f.face(); f.vx = f.dir * (Math.abs(f.hd) > 200 ? 120 : 0); }); f.vx = 0; f.face(); const far = Math.abs(f.hd) > 260;
      switch (f.force || pickMove(f, [['mace', far ? .8 : 2.2], ['charge', far ? 2.2 : 1], ['bars', 1.4], ['bash', far ? .4 : 1.6]])) {
        case 'mace': f.barred = 0; yield* slam(f, .6, 92, 92, 360); if (p2) yield* blow(f, 'wSweep', 'sweep', .4, [0, -150, 170, -10], { v: 320, dust: 120, s: 'heavy' }); yield* f.mode('rest', 1.1); break;
        case 'charge': { f.tell(50, -90); yield* f.mode('wCharge', .6); const d = f.dir; f.m = 'charge'; let e = 0, hit = 0; Snd.s('roar', 1.3); while (e < 1.5 && !hit) { const dt = yield; e += dt; f.vx = d * (p2 ? 900 : 760); f.strike([20, -150, 92, -6]); if (Math.random() < .6) FX.dust(f.x - d * 30, f.floor, 1, -d); if ((d > 0 && f.x > f.a1 - 82) || (d < 0 && f.x < f.a0 + 82)) hit = 1; } f.vx = 0; f.barred = 0; if (hit) { shake(14); Snd.s('slam'); FX.dust(f.x + d * 60, f.floor, 20); if (p2) for (let i = 0; i < 3; i++) drop(f, h.x + (i - 1) * 170, .6 + i * .1, 44, PIC.bars); yield* f.mode('stun', 1.5); } else yield* f.mode('rest', .8); break; }
        case 'bars': { f.barred = 0; f.tell(20, -190); yield* f.mode('wRaise', .6); for (let r = 0; r < (p2 ? 3 : 2); r++) { const off = rnd(-60, 60); for (let i = -1; i <= 1; i++) if (i || r % 2) drop(f, h.x + off + i * 230, .72, 50, PIC.bars, { stay: .6 }); else drop(f, h.x, .72, 50, PIC.bars, { stay: .6 }); yield* f.mode('raise', .82); } yield* f.mode('rest', .9); break; }
        case 'bash': f.tell(60, -90); yield* f.mode('wCharge', .4); f.vx = f.dir * 640; Snd.s('heavy'); yield* f.mode('charge', .22, () => f.strike([20, -150, 96, -6])); f.vx = 0; f.barred = 0; yield* blow(f, 'wSweep', 'sweep', .34, [0, -150, 170, -10], { v: 260, dust: 120, s: 'heavy' }); yield* f.mode('rest', .9); break;
      }
    },
    // LARDER. Loud, quick with the cleaver, and the broth is boiling
    *headcook(f, h, p2) {
      yield* walk(f, rnd(.3, .6), 100, 210, 190); const far = Math.abs(f.hd) > 270;
      switch (f.force || pickMove(f, [['mince', far ? .7 : 2.2], ['broth', far ? 2 : 1], ['belly', 1.3], ['boil', p2 ? 1.8 : .9]])) {
        case 'mince': for (let i = 0; i < (p2 ? 4 : 3); i++) yield* blow(f, i % 2 ? 'wFan' : 'wSweep', i % 2 ? 'fan' : 'sweep', i ? .24 : .5, [0, -170, 158, -8], { v: 330, dust: 110, s: 'slash2' }); yield* f.mode('rest', 1.05); break;
        case 'broth': { f.tell(30, -170); yield* f.mode('wToss', .5); const n = p2 ? 5 : 3; for (let i = 0; i < n; i++) { const X = h.x + (i - (n - 1) / 2) * 120, t = .8 + i * .05, x0 = f.x + f.dir * 40, y0 = f.y - 150, g = 1300; toss(f, x0, y0, (X - x0) / t, (f.floor - y0) / t - g * t / 2, { r: 13, g, life: 3, pic: PIC.soup, land: q => { G.shots.push(firePool(q.x, f.floor, f.col, p2 ? 2.4 : 1.7, 40)); Snd.s('splat', .7); } }); } Snd.s('water', .8); yield* f.mode('toss', .5); yield* f.mode('rest', .8); break; }
        case 'belly': yield* jump(f, h.x, 200, .6, 150, p2 ? 420 : 330); yield* f.mode('rest', .8); break;
        case 'boil': { yield* slam(f, .6, 70, 80, 0); for (let i = 0; i < 5; i++) { const o = i % 2 ? 60 : 0; for (let x = f.a0 + 60 + o; x < f.a1 - 40; x += 240) erupt(f, x + rnd(-14, 14), .6, 'light', 210, 26); yield* f.mode('raise', p2 ? .55 : .7); if (i >= (p2 ? 4 : 2)) break; } yield* f.mode('rest', 1); break; }
      }
    },
    // TOWN. He never stands still, and the rats come when he plays
    *ragpiper(f, h, p2) {
      yield* walk(f, rnd(.25, .55), 170, 300, 240); const near = Math.abs(f.hd) < 190;
      switch (f.force || pickMove(f, [['flute', near ? 2.2 : 1], ['rats', 1.8], ['tune', 1.6], ['dance', p2 ? 1.8 : 1]])) {
        case 'flute': for (let i = 0; i < (p2 ? 3 : 2); i++) yield* blow(f, 'wThrust', 'thrust', i ? .24 : .42, [10, -118, 178, -60], { v: 640, s: 'slash2' }); yield* hop(f, f.x - f.dir * 260, .34, 80); yield* f.mode('rest', .75); break;
        case 'rats': { f.tell(20, -150); yield* f.mode('wPlay', .5); Snd.s('bell', .4); for (let i = 0; i < (p2 ? 7 : 5); i++) { const d = i % 2 ? -1 : 1; runner(f, d > 0 ? f.a0 + 10 : f.a1 - 10, d, rnd(330, 420), PIC.rat, 20, 24, 5); yield* f.mode('play', p2 ? .34 : .46); } yield* f.mode('rest', .9); break; }
        case 'tune': { f.tell(20, -150); yield* f.mode('wPlay', .42); for (let i = 0; i < (p2 ? 9 : 6); i++) { const d = f.dir, y0 = f.y - (i % 2 ? 60 : 130); toss(f, f.x + d * 60, y0, d * 300, 0, { r: 13, life: 4, pic: PIC.note, steer(q) { q.vy = Math.cos(q.t * 5 + i) * 150; } }); Snd.s('shot', 1 + (i % 4) * .15); yield* f.mode('play', .24); } yield* f.mode('rest', .85); break; }
        case 'dance': { for (let i = 0; i < (p2 ? 4 : 3); i++) { f.tell(0, -90); yield* f.mode('wLeap', .24); yield* leap(f, inA(f, h.x + (i % 2 ? 60 : -60)), 170, .44, 'air'); slamAt(f.x, f.floor, 74, f.col, .7); FX.petals(f.x, f.y - 60, 6, f.col); yield* f.mode('land', .16); } yield* blow(f, 'wSweep', 'sweep', .28, [-40, -160, 160, -8], { v: 200, dust: 100 }); yield* f.mode('rest', 1.1); break; }
      }
    },
    // FOREST. He keeps the distance of a hunter, then closes it in one breath
    *huntsman(f, h, p2) {
      yield* walk(f, rnd(.35, .7), 180, 330, 200); const near = Math.abs(f.hd) < 210;
      switch (f.force || pickMove(f, [['spear', near ? 2.2 : 1.2], ['hunt', near ? .8 : 2], ['thorns', 1.4], ['stag', p2 ? 1.8 : 1.1]])) {
        case 'spear': yield* blow(f, 'wThrust', 'thrust', .46, [10, -118, 200, -58], { v: 700, s: 'slash2' }); yield* blow(f, 'wSweep', 'sweep', .34, [-20, -160, 180, -8], { v: 260, dust: 130 }); if (p2) yield* blow(f, 'wThrust', 'thrust', .28, [10, -118, 200, -58], { v: 900, s: 'slash2' }); yield* f.mode('rest', .95); break;
        case 'hunt': { for (let i = 0; i < (p2 ? 3 : 2); i++) { f.face(); f.tell(40, -160); yield* f.mode('wToss', i ? .36 : .52); const x = f.x + f.dir * 40, y = f.y - 140, a = aimAt(x, y); toss(f, x, y, Math.cos(a) * 860, Math.sin(a) * 860, { r: 15, life: 2, pic: PIC.spear, cut: false, land: q => { FX.dust(q.x, f.floor, 8); shake(3); } }); Snd.s('slash2', .7); yield* f.mode('toss', .24); } yield* f.mode('rest', .7); break; }
        case 'thorns': { yield* slam(f, .56, 60, 70, 0); for (let i = 0; i < (p2 ? 4 : 3); i++) { const x = h.x + h.vx * .25; for (const d of [-1, 0, 1]) erupt(f, x + d * 74, .56 + Math.abs(d) * .1, 'tendril', 150, 22); yield* f.mode('raise', .52); } yield* f.mode('rest', .9); break; }
        case 'stag': { for (let i = 0; i < (p2 ? 2 : 1); i++) { f.face(); f.tell(30, -160); yield* f.mode('wCharge', i ? .4 : .62); const d = f.dir; f.m = 'charge'; Snd.s('roar', 1.5); let e = 0; while (e < 1.1) { const dt = yield; e += dt; f.vx = d * 880; f.strike([-10, -130, 88, -6]); if (Math.random() < .7) FX.dust(f.x, f.floor, 1, -d); if ((d > 0 && f.x > f.a1 - 90) || (d < 0 && f.x < f.a0 + 90)) break; } f.vx = 0; yield* f.mode('land', .3); } yield* f.mode('rest', .9); break; }
      }
    },
    // DROWNED CATHEDRAL. Everything he does comes slowly and then all at once
    *anchorer(f, h, p2) {
      yield* walk(f, rnd(.4, .8), 120, 240, 120); const far = Math.abs(f.hd) > 290;
      switch (f.force || pickMove(f, [['swing', far ? .8 : 2.2], ['knell', 1.4], ['tide', 1.5], ['bubbles', far ? 1.8 : 1], ['sink', p2 ? 1.6 : .8]])) {
        case 'swing': yield* blow(f, 'wSweep', 'sweep', .66, [-20, -140, 214, -4], { v: 460, dust: 160, s: 'heavy', shake: 7 }); yield* blow(f, 'wFan', 'fan', .46, [-20, -210, 200, -30], { v: 340, s: 'heavy' }); yield* f.mode('rest', 1.1); break;
        case 'knell': for (let i = 0; i < (p2 ? 2 : 1); i++) { yield* slam(f, i ? .5 : .72, 96, 100, p2 ? 440 : 370); Snd.s('bell', .6); G.shots.push(waveShot(f.x + f.dir * 96, f.floor - 70, 380, f.col)); } yield* f.mode('rest', 1.1); break;
        case 'tide': { f.tell(20, -190); yield* f.mode('wRaise', .6); Snd.s('water', .7); const d = f.dir; for (let r = 0; r < (p2 ? 3 : 2); r++) { for (let i = 0; i < 12; i++) erupt(f, (d > 0 ? f.a0 : f.a1) + d * (50 + i * 116 + (r % 2) * 58), .7 + i * .05, 'water', 230, 27); yield* f.mode('raise', .95); } yield* f.mode('rest', 1); break; }
        case 'bubbles': { f.tell(20, -160); yield* f.mode('wRaise', .5); for (let i = 0; i < (p2 ? 9 : 6); i++) { const a = -PI / 2 + f.dir * rnd(.1, 1.2); toss(f, f.x + f.dir * 30, f.y - 150, Math.cos(a) * 200, Math.sin(a) * 120, { r: 16, life: 5.5, pic: PIC.bubble, steer(q, dt) { const g = aimAt(q.x, q.y); q.vx = damp(q.vx, Math.cos(g) * 190, 1.4, dt); q.vy = damp(q.vy, Math.sin(g) * 150, 1.4, dt); } }); yield* f.mode('raise', .14); } yield* f.mode('rest', .8); break; }
        case 'sink': yield* jump(f, h.x, 240, .7, 130, p2 ? 440 : 360); for (const d of [-1, 1]) for (let i = 1; i < 4; i++) erupt(f, f.x + d * i * 100, .2 + i * .14, 'water', 190, 26); yield* f.mode('rest', .9); break;
      }
    },
    // FOUNDRY. She curtsies, and then the saw starts to turn
    *gearduchess(f, h, p2) {
      yield* walk(f, rnd(.3, .6), 140, 270, 210); const near = Math.abs(f.hd) < 230;
      switch (f.force || pickMove(f, [['parasol', near ? 2.2 : 1], ['saws', near ? 1 : 1.9], ['steam', 1.4], ['float', p2 ? 1.8 : 1.1], ['waltz', p2 ? 1.6 : .6]])) {
        case 'parasol': yield* blow(f, 'wThrust', 'thrust', .44, [10, -130, 200, -50], { v: 560, s: 'slash2' }); yield* blow(f, 'wSweep', 'sweep', .32, [-10, -170, 180, -8], { v: 320, dust: 130 }); if (p2) yield* blow(f, 'wFan', 'fan', .28, [-10, -220, 170, -30], { v: 320 }); yield* f.mode('rest', .95); break;
        case 'saws': { f.tell(40, -60); yield* f.mode('wToss', .5); for (let i = 0; i < (p2 ? 3 : 2); i++) { f.face(); runner(f, f.x + f.dir * 60, f.dir, 420 + i * 60, PIC.saw, 24, 46, 4); Snd.s('slash2', 1.2); yield* f.mode('toss', p2 ? .42 : .55); } yield* f.mode('rest', .85); break; }
        case 'steam': { f.tell(20, -190); yield* f.mode('wRaise', .5); for (let r = 0; r < (p2 ? 4 : 3); r++) { const x = h.x; for (let i = -3; i <= 3; i++) if ((i + r) % 2 === 0) erupt(f, x + i * 92, .62, 'light', 230, 27); yield* f.mode('raise', .74); } yield* f.mode('rest', .95); break; }
        case 'float': { f.tell(0, -190); yield* f.mode('wLeap', .4); f.ghost = false; const y1 = f.floor - 210; yield* glide(f, inA(f, f.x), y1, .45); f.noclip = true; let e = 0, k = 0, d = sgn(h.x - f.x) || 1; f.m = 'float'; while (e < (p2 ? 3.2 : 2.4)) { const dt = yield; e += dt; k -= dt; f.vy = 0; f.vx = 0; f.y = y1 + Math.sin(e * 4) * 14; f.x = damp(f.x, inA(f, h.x), 1.8, dt); if (k <= 0) { k = p2 ? .3 : .42; toss(f, f.x + rnd(-50, 50), f.y - 10, rnd(-90, 90), 60, { r: 17, g: 700, life: 3, pic: PIC.cog, land: q => { FX.debris(q.x, f.floor, 5, BIOME.foundry.stone); Snd.s('break', .5); } }); } } f.m = 'dive'; f.tell(0, -40); yield* f.wait(.3); yield* glide(f, f.x, f.floor, .16, () => f.strike([-60, -90, 60, 6])); f.noclip = false; slamAt(f.x, f.floor, 110, f.col); if (p2) waves(f, 420); yield* f.mode('land', .5); yield* f.mode('rest', .8); break; }
        case 'waltz': { f.tell(30, -150); yield* f.mode('wSweep', .5); const d = f.dir; f.m = 'spin'; let e = 0, dd = d; while (e < (p2 ? 2.4 : 1.7)) { const dt = yield; e += dt; f.q = e * 2.4 % 1; f.vx = dd * 470; f.strike([-120, -150, 120, -10]); if ((dd > 0 && f.x > f.a1 - 100) || (dd < 0 && f.x < f.a0 + 100)) dd = -dd; if (Math.random() < .5) FX.burst(f.x + rnd(-90, 90), f.floor - 6, 1, f.col); } f.vx = 0; yield* f.mode('rest', 1.4); break; }
      }
    },
    // DEPTHS. Shears in the hand, pins in the mouth, and the flesh of the floor does what she says
    *midwife(f, h, p2) {
      yield* walk(f, rnd(.3, .6), 130, 250, 200); const near = Math.abs(f.hd) < 220;
      switch (f.force || pickMove(f, [['snip', near ? 2.2 : 1], ['pins', 1.5], ['cords', 1.5], ['crawl', near ? .8 : 1.8]])) {
        case 'snip': for (let i = 0; i < (p2 ? 3 : 2); i++) { yield* blow(f, 'wThrust', 'thrust', i ? .3 : .48, [30, -140, 190, -40], { v: 600, s: 'slash2', p: 1.1 }); Snd.s('parry', 1.3); FX.slash(f.x + f.dir * 130, f.y - 86, 0, 130); } yield* blow(f, 'wFan', 'fan', .34, [0, -210, 170, -20], { v: 260 }); yield* f.mode('rest', .95); break;
        case 'pins': { f.tell(20, -170); yield* f.mode('wToss', .48); for (let r = 0; r < (p2 ? 3 : 2); r++) { f.face(); const x = f.x + f.dir * 30, y = f.y - 140, a = aimAt(x, y); for (const d of [-.42, -.21, 0, .21, .42]) toss(f, x, y, Math.cos(a + d) * 460, Math.sin(a + d) * 460, { r: 9, life: 3, pic: PIC.pin, glow: 0 }); Snd.s('shot', 1.3); yield* f.mode('toss', .5); } yield* f.mode('rest', .8); break; }
        case 'cords': { f.tell(20, -190); yield* f.mode('wRaise', .55); for (let r = 0; r < (p2 ? 5 : 3); r++) { const x = h.x + h.vx * .3; erupt(f, x, .5, 'tendril', 210, 26); if (p2) { erupt(f, x - 120, .62, 'tendril', 170, 22); erupt(f, x + 120, .62, 'tendril', 170, 22); } yield* f.mode('raise', .52); } yield* f.mode('rest', .9); break; }
        case 'crawl': { f.tell(0, -120); f.m = 'vanish'; f.ghost = true; Snd.s('splat', .7); yield* f.wait(.36, (dt, q) => { f.alpha = 1 - q; FX.blood(f.x + rnd(-30, 30), f.floor - 6, rnd() < .5 ? -1 : 1, 1); }); f.alpha = 0; yield* f.wait(.3); f.x = inA(f, h.x - (h.dir || 1) * 150); f.face(); f.tell(30, -150); f.m = 'wSweep'; yield* f.wait(.46, (dt, q) => { f.q = q; f.alpha = Math.min(1, q * 1.8); }); f.alpha = 1; f.ghost = false; f.vx = f.dir * 420; Snd.s('slash', .8); yield* f.mode('sweep', .2, () => f.strike([0, -170, 170, -8])); f.vx = 0; if (p2) yield* blow(f, 'wThrust', 'thrust', .3, [30, -140, 190, -40], { v: 640, s: 'slash2' }); yield* f.mode('rest', .85); break; }
      }
    },
    // CASTLE. On the beat, always: one, two, three. While he bows, do not touch him
    *dancer(f, h, p2) {
      yield* walk(f, rnd(.25, .5), 170, 300, 260); const near = Math.abs(f.hd) < 240;
      switch (f.force || pickMove(f, [['three', near ? 2.4 : 1.2], ['pass', 1.6], ['glass', near ? .9 : 1.7], ['bow', near ? 1.5 : .5], ['mirrors', p2 ? 2 : 0]])) {
        case 'three': yield* blow(f, 'wThrust', 'thrust', .42, [10, -122, 196, -66], { v: 520, s: 'slash2', p: 1.1, t: .16 }); yield* blow(f, 'wThrust', 'thrust', .22, [10, -122, 196, -66], { v: 520, s: 'slash2', p: 1.1, t: .16 }); yield* blow(f, 'wThrust', 'thrust', .34, [10, -122, 212, -66], { v: 900, s: 'slash2', p: .9 }); yield* f.mode('rest', .9); break;
        case 'pass': for (let i = 0; i < (p2 ? 3 : 2); i++) { f.face(); f.tell(50, -100); yield* f.mode('wThrust', i ? .3 : .46); const x1 = inA(f, h.x + f.dir * 230); Snd.s('slash2', .8); FX.slash((f.x + x1) / 2, f.y - 88, 0, Math.abs(x1 - f.x)); f.m = 'thrust'; yield* glide(f, x1, f.floor, .2, () => f.strike([-40, -122, 150, -60])); yield* f.mode('land', .16); } yield* f.mode('rest', .95); break;
        case 'glass': { f.tell(30, -170); yield* f.mode('wToss', .42); for (let r = 0; r < (p2 ? 3 : 2); r++) { f.face(); const x = f.x + f.dir * 40, y = f.y - 120, a = aimAt(x, y), n = 3 + r; for (let i = 0; i < n; i++) { const g = a + (i - (n - 1) / 2) * .2; toss(f, x, y, Math.cos(g) * 540, Math.sin(g) * 540, { r: 10, life: 3, pic: PIC.shard }); } Snd.s('break', 1.4); yield* f.mode('toss', .4); } yield* f.mode('rest', .75); break; }
        case 'bow': { f.face(); f.barred = 2; Snd.s('bell', 1.4); f.tell(10, -120); yield* f.mode('guard', p2 ? 1 : 1.3, () => { f.face(); if (f.riposte) f.q = 1; }); const r = f.riposte; f.barred = 0; f.riposte = 0; if (r) { yield* blow(f, 'wThrust', 'thrust', .12, [-20, -130, 230, -50], { v: 1000, s: 'slash2', p: 1.2 }); yield* f.mode('rest', .8); } else yield* f.mode('rest', .55); break; }
        case 'mirrors': { f.tell(20, -170); yield* f.mode('wRaise', .5); Snd.s('break', .8); const A = [f.a0 + 80, f.a1 - 80]; f.m = 'vanish'; f.ghost = true; yield* f.wait(.25, (dt, q) => { f.alpha = 1 - q; }); for (let i = 0; i < 3; i++) { const s = i % 2; f.x = A[s]; f.y = f.floor; f.dir = s ? -1 : 1; f.m = 'wThrust'; f.tell(50, -100); yield* f.wait(.44, (dt, q) => { f.q = q; f.alpha = Math.min(1, q * 2); }); f.ghost = false; f.m = 'thrust'; Snd.s('slash2', .8); FX.slash((A[0] + A[1]) / 2, f.y - 90, 0, A[1] - A[0]); const X = A[1 - s]; yield* glide(f, X, f.floor, .42, () => f.strike([-30, -122, 150, -60])); if (i < 2) { f.ghost = true; f.m = 'vanish'; yield* f.wait(.16, (dt, q) => { f.alpha = 1 - q; }); } } f.alpha = 1; f.ghost = false; yield* f.mode('rest', 1.5); break; }
      }
    },
  };

  // ---- the end of each: down on one knee, and what they were made of leaves them ----
  const ash = { abbess: f => FX.debris(f.x + rnd(-40, 40), f.y - rnd(20, 150), 1, '#e9dfca'), hangman: f => FX.dust(f.x + rnd(-40, 40), f.y - rnd(0, 120), 2), gatewarden: f => FX.debris(f.x + rnd(-50, 50), f.y - rnd(20, 160), 1, '#8d8794'), headcook: f => FX.dust(f.x + rnd(-50, 50), f.y - rnd(40, 170), 2), ragpiper: f => FX.petals(f.x + rnd(-40, 40), f.y - rnd(20, 150), 1, f.col), huntsman: f => FX.petals(f.x + rnd(-40, 40), f.y - rnd(20, 160), 2), anchorer: f => FX.burst(f.x + rnd(-40, 40), f.y - rnd(20, 150), 2, f.col), gearduchess: f => FX.burst(f.x + rnd(-40, 40), f.y - rnd(20, 170), 3, f.col), midwife: f => FX.petals(f.x + rnd(-40, 40), f.y - rnd(20, 160), 1), dancer: f => FX.debris(f.x + rnd(-40, 40), f.y - rnd(20, 150), 1, '#f2ecf8') };
  for (const id in MINI) {
    const [w, h] = SIZE[id], hv = ['hangman', 'gatewarden', 'headcook', 'anchorer'].includes(id);
    BOSSES[id] = SPEC[id] = {
      w, h, hp: HP[id], poise: hv ? 190 : 150, tears: 90 + Math.round(HP[id] * .16), big: 380, col: COL[id], music: 'boss_hunt', mini: 1,
      draw(c, f) { const A = window.ACTORART && ACTORART[id], S = Actors.art(id) && Actors.A[id]; if (!A || !S || !S.by) { blob(c, [[-w / 2, 0], [-w / 2.6, -h * .7], [0, -h], [w / 2.6, -h * .7], [w / 2, 0]], '#d8d2dc', OI, 2); return; } // only in the dialogue box: the painted parts as they lie, head and shoulders
        c.save(); c.translate(0, -h * .83); c.scale(1.3, 1.3); c.translate(-(A.neck[0] - A.foot[0]) / 10 * A.pieces[0].W / A.px, h * .92); for (const p of [...A.pieces].sort((a, b) => a.z - b.z)) { if (p.src2 || p.tint) continue; const i = S.by[p.n] && S.by[p.n].im; if (i && i.complete && i.naturalWidth) c.drawImage(i, (p.x - A.foot[0] / 10 * p.W) / A.px, (p.y - A.foot[1] / 10 * p.H) / A.px, p.w / A.px, p.h / A.px); } c.restore(); },
      *ai(f) { f.alpha = 1; f.ghost = false; f.barred = f.barred === 1 ? 1 : 0; yield* AI[id](f, G.hero, P2(f)); },
      *fall(f) { f.alpha = 1; f.noclip = false; f.barred = 0; let e = 0, k = 0; while (e < 3.2) { const dt = yield; e += dt; k -= dt; f.m = 'fallen'; f.q = Math.min(1, e / 1.3); f.y = Math.min(f.floor, f.y + 700 * dt); f.vx = f.vy = 0; if (k <= 0) { k = e > 1.5 ? .05 : .13; ash[id](f); } f.alpha = 1 - clamp((e - 2.2) / .9, 0, 1); } f.finish(); },
    };
    // his room: nobody else within reach of the arena
    const M = MINI[id], R = ROOMS[M.room]; if (!R) continue; const near = q => q[1] > M.a[0] - 9 && q[1] < M.a[1] + 9 && Math.abs(q[2] - M.y) < 16; R.F = (R.F || []).filter(q => !near(q)); if (window.NEWFOES && NEWFOES[M.room]) NEWFOES[M.room] = NEWFOES[M.room].filter(q => !near(q)); (R.O = R.O || []).push(['boss', M.at, M.y, id]);
  }

  // the arena is a part of the room: two gates of its own, and the fight begins only when she stands between them
  const sb0 = spawnBoss; spawnBoss = function (id, x, y) {
    const M = MINI[id]; if (!M) return sb0(id, x, y); const n = G.gates.length, b = sb0(id, x, y); G.gates.length = n;
    if (G.room.id === M.room) { b.a0 = M.a[0] * T; b.a1 = M.a[1] * T; for (const X of [b.a0 - T * .6, b.a1]) G.gates.push({ boss: true, x0: X, x1: X + T * .6, y0: b.floor - 8 * T, y1: b.floor, shut: false, k: 0 }); } else { b.a0 = 2.2 * T; b.a1 = (G.room.w - 2.2) * T; for (const e of Object.values(G.room.exits || {})) if (e.side === 'L' || e.side === 'R') { const X = e.side === 'L' ? T * .9 : G.room.w * T - T * 1.5; G.gates.push({ boss: true, x0: X, x1: X + T * .6, y0: e.p * T, y1: (e.p + DOOR) * T, shut: false, k: 0 }); } }
    const u0 = b.update; b.update = function (dt) { u0.call(this, dt); if (!this.awake || this.dead) return; this.x = clamp(this.x, this.a0 + 40, this.a1 - 40); if (!this.down) { const h = G.hero; if (h.x < this.a0 + 14) { h.x = this.a0 + 14; h.vx = Math.max(0, h.vx); } if (h.x > this.a1 - 14) { h.x = this.a1 - 14; h.vx = Math.min(0, h.vx); } } };
    // behind the gate (barred 1) nothing reaches him from the front; the Dancing Master (barred 2) answers every blow
    const h0 = b.hurt; b.hurt = function (d, dir, o) { const front = sgn(G.hero.x - this.x) === this.dir; if (this.barred && front && this.awake && !this.down && !(o && (o.gaze || o.big))) { Snd.s('parry'); FX.sparks(this.x + this.dir * 50, this.y - 90, this.dir, 10); FX.burst(this.x + this.dir * 50, this.y - 90, 8, [255, 240, 210]); if (this.barred === 2) this.riposte = 1; return h0.call(this, d * .15, dir, Object.assign({}, o, { poise: 0 })); } return h0.call(this, d, dir, o); };
    return b;
  };
  const st0 = startBoss; startBoss = function (b) { if (b.s.mini && (G.hero.x < b.a0 + 34 || G.hero.x > b.a1 - 34 || Math.abs(G.hero.y - b.floor) > 200)) return; st0(b); };
}
