'use strict';
// ---------- two powers in one wound: the first gives the form, the second the matter and what it does, the moment gives the way it comes ----------
// 9 powers x 8 others x 3 moments (on the ground, in the air, after a turned blow) = 216 fusions. Nothing is written by hand for one pair:
//   FORM[a][g|a|p](S) lays out strikes, MATTER[b] paints them, TRAIT[b] changes what they do.
// Learned at an Eye the first time she rests with two powers (flag pw_fuse). Found fusions are flags too: pw_f_<a>_<b>_<moment> (the notebook, idea 6, reads them).
const Fusion = {
  ready: () => !!G.flags.pw_fuse && !!Powers.slot(1) && !!Powers.slot(2),
  cost: (a, b) => Math.round((POWERS[a].cost + POWERS[b].cost) * .8),
  NOUN: { osmund: ['Curfew', 'Gallows Drop', 'Last Judgment'], maelis: ['Procession', 'Rootfall', 'Wedding Ring'], thalassa: ['Chorus', 'Undertow', 'Held Breath'], vulcar: ['Sunder', 'Felling', 'Threefold Harvest'], unborn: ['Vigil', 'Halo', 'Verdict'], ysolde: ['Passing', 'Descent', 'Thirteenth Hour'], angel: ['Farewell', 'Rain', 'Homecoming'], lantern: ['Round', 'Spiral', 'Crown'], devil: ['Grasp', 'Jaws', 'Open Grave'] },
  WORD: { osmund: 'Iron', maelis: 'Briar', thalassa: 'Drowned', vulcar: 'Burning', unborn: 'Staring', ysolde: 'Belated', angel: 'Lily', lantern: 'Lantern', devil: 'Bone' },
  WHEN: ['on the ground', 'in the air', 'after a parry'],
  name(a, b, g) { return `${this.WORD[b]} ${this.NOUN[a]['gap'.indexOf(g)]}`; },
  key: (a, b, g) => `pw_f_${a}_${b}_${g}`, known(a, b, g) { return !!G.flags[this.key(a, b, g)]; }, get found() { let n = 0; for (const k in G.flags) if (k.startsWith('pw_f_') && G.flags[k]) n++; return n; },
};
{
  const { INK, BONE, IRON, SEA, FIRE, GOLD, PALE, LILY, LILAC, RED1, pull, lum, foes, mid, aim, nearest, box, wound, erase, at, thud, base, seg01 } = PowerFX.kit, floorAt = PowerFX.floorAt;
  const kick = (x, y, z, col) => PowerFX.kit.kick(x, y, z, col, 1);
  // matter: its colours in js/glfx.js, its light, its sound, what flies off it: [type, size, speed, weight, how many]
  const MATTER = { osmund: ['iron', [255, 200, 130], 'clang', [0, 5, 1300, 900, 1]], maelis: ['blood', [255, 60, 70], 'slash2', [1, 8, 1000, 1500, .8]], thalassa: ['sea', [120, 190, 214], 'heavy', [1, 7, 1050, 1500, 1]], vulcar: ['fire', [255, 130, 50], 'fire', [0, 4.5, 1150, 260, 1.1]], unborn: ['gaze', [240, 90, 160], 'gaze', [0, 4, 1250, 0, 1]], ysolde: ['lilac', [160, 100, 240], 'perfect', [0, 4, 1350, 0, 1]], angel: ['lily', [255, 150, 150], 'wing', [2, 9, 850, 170, .8]], lantern: ['pale', [150, 205, 220], 'shrine', [4, 5, 700, -160, 1]], devil: ['bone', [255, 220, 190], 'break', [3, 10, 1050, 1500, .7]] };
  const mat = id => { const m = MATTER[id]; return { n: m[0], col: m[1], snd: m[2], bit: m[3], hex: rgb(m[1], 1) }; };

  // ================= the nine forms. S: { h, d, x, y: her feet, gy: the floor, f: the foe ahead, tx, ty: where it lands, g } =================
  // a strike: { k, t: when, L: how long, x, y, w: width, a: angle, v: speed, dmg, key, gap, r: reach }
  //   column stands on the floor · burst opens in place · blade is a crescent that flies along its angle · fall is one coming down on (x, y) and breaking open there
  const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)), A90 = PI / 2;
  const FORM = {
    osmund: {
      g: S => [{ k: 'fall', t: .05, x: S.tx, w: 600, dmg: 34, big: 1 }, { k: 'fall', t: .24, x: S.tx + S.d * 190, w: 430, dmg: 16 }, { k: 'fall', t: .4, x: S.tx - S.d * 170, w: 430, dmg: 16 }],
      a: S => [{ k: 'fall', t: .08, x: S.x + S.d * 50, w: 900, dmg: 46, big: 2 }, ...row(6, i => ({ k: 'column', t: .3 + (i >> 1) * .07, x: S.x + S.d * 50 + (i % 2 ? 1 : -1) * (190 + (i >> 1) * 130), w: 210 - (i >> 1) * 25, dmg: 9, key: 'c' }))],
      p: S => row(6, i => ({ k: 'fall', t: .04 + i * .09, x: S.x + S.d * (i % 2 ? -1 : 1) * (130 + (i >> 1) * 185), w: 500, dmg: 26, big: i < 2 ? 1 : 0, key: 'f' + (i >> 1) })),
    },
    maelis: {
      g: S => row(8, i => ({ k: 'column', t: .02 + i * .06, x: S.x + S.d * (95 + i * 98), w: 170 + i * 26, a: S.d * .14, dmg: 17, key: 'c' + i % 3, big: i === 7 ? 1 : 0 })),
      a: S => [{ k: 'burst', t: .02, x: S.x, y: S.gy - 40, w: 520, dmg: 14, key: 'b' }, ...row(10, i => ({ k: 'column', t: .06 + (i >> 1) * .07, x: S.x + (i % 2 ? 1 : -1) * (60 + (i >> 1) * 120), w: 290 - (i >> 1) * 28, a: (i % 2 ? 1 : -1) * .2, dmg: 17, key: 'c' + (i >> 1) % 2, big: i < 1 ? 1 : 0 }))],
      p: S => [...row(10, i => ({ k: 'column', t: .02 + (i >> 1) * .06, x: S.x + (i % 2 ? 1 : -1) * (560 - (i >> 1) * 110), w: 230, a: (i % 2 ? -1 : 1) * .24, dmg: 15, key: 'i' + (i >> 1) % 2 })), ...row(8, i => ({ k: 'column', t: .5 + (i >> 1) * .05, x: S.x + (i % 2 ? 1 : -1) * (120 + (i >> 1) * 125), w: 330, a: (i % 2 ? 1 : -1) * .16, dmg: 18, key: 'o' + (i >> 1) % 2, big: i ? 0 : 1 }))],
    },
    thalassa: {
      g: S => row(3, i => ({ k: 'burst', t: .02 + i * .2, x: S.x, y: S.y - 62, w: 620 + i * 300, dmg: 18, back: 1, own: 1, big: i === 2 ? 1 : 0, rot: i * 1.3 })),
      a: S => [{ k: 'burst', t: .02, x: S.x, y: S.y - 62, w: 700, dmg: 20, back: 1, own: 1, big: 1 }, ...row(8, i => ({ k: 'blade', t: .06, L: .6, x: S.x + Math.cos(i * PI / 4) * 90, y: S.y - 62 + Math.sin(i * PI / 4) * 90, w: 290, a: i * PI / 4, v: 860, dmg: 20, key: 'r' + i % 2 }))],
      p: S => [...row(8, i => ({ k: 'blade', t: .02, L: .3, x: S.x + Math.cos(i * PI / 4 + .4) * 540, y: S.y - 62 + Math.sin(i * PI / 4 + .4) * 400, w: 300, a: i * PI / 4 + .4 + PI, v: 1450, dmg: 14, key: 'in' })), { k: 'burst', t: .36, x: S.x, y: S.y - 62, w: 1350, dmg: 46, back: 1, own: 1, big: 2 }],
    },
    vulcar: {
      g: S => [{ k: 'blade', t: .02, L: .85, x: S.x + S.d * 40, y: S.gy - 175, w: 620, a: S.d > 0 ? 0 : PI, v: 1200, dmg: 38, floor: 1, trail: 95, end: 1, big: 1 }],
      a: S => [{ k: 'blade', t: .02, L: .7, x: S.x + S.d * 30, y: S.y - 70, w: 560, a: S.d > 0 ? .72 : PI - .72, v: 1300, dmg: 34, dive: 1, big: 1 }],
      p: S => [0, 1, 2].map(i => ({ k: 'blade', t: .02 + i * .13, L: .75, x: S.x, y: S.gy - [170, 200, 170][i], w: [640, 540, 640][i], a: i === 1 ? -A90 : (i ? -S.d : S.d) > 0 ? 0 : PI, v: 1150, dmg: 32, floor: i !== 1, trail: i !== 1 ? 130 : 0, end: i !== 1, big: 1, key: 'b' + i })),
    },
    unborn: {
      g: S => [{ k: 'eye', t: 0, L: 2.1, x: S.tx - S.d * 60, y: Math.min(S.gy - 330, S.ty - 250), w: 210 }, ...row(5, i => ({ k: 'blade', t: .3 + i * .28, L: .4, from: 0, w: 270, v: 1350, dmg: 15, key: 'e' + i }))],
      a: S => [{ k: 'eye', t: 0, L: 2.4, x: S.x, y: S.y - 215, w: 180, follow: 1 }, ...row(7, i => ({ k: 'blade', t: .25 + i * .25, L: .42, from: 0, w: 240, v: 1350, dmg: 11, key: 'e' + i }))],
      p: S => { const L = foes().filter(f => dist(f.x, f.y, S.x, S.y) < 720).slice(0, 4), P = L.length ? L.map(f => [f.x, f.y, f]) : [[S.tx, S.gy, null]]; return P.flatMap(([x, y, f], i) => [{ k: 'eye', t: i * .06, L: .75, x, y: y - 330, w: 170, on: f }, { k: 'fall', t: .5 + i * .07, x, y, w: 620, dmg: 58, on: f, big: 1, key: 'v' + i }]); },
    },
    ysolde: {
      g: S => [{ k: 'dash', t: 0, L: .15, vx: S.d * 2450, vy: 0 }, ...row(5, i => ({ k: 'burst', t: .42 + i * .055, along: (i + .5) / 5, w: 470, dmg: 23, key: 'l' + i % 2, big: i === 4 ? 1 : 0, rot: i * 2 }))],
      a: S => [{ k: 'dash', t: 0, L: .3, vx: S.d * 1500, vy: 1900 }, { k: 'burst', t: .36, along: 1, w: 980, dmg: 40, big: 2, land: 1, key: 'm' }, ...row(3, i => ({ k: 'burst', t: .26 + i * .05, along: (i + .5) / 4, w: 380, dmg: 14, key: 't', rot: i }))],
      p: S => [{ k: 'dash', t: 0, L: .13, vx: S.d * 2500, vy: 0 }, { k: 'dash', t: .2, L: .13, vx: -S.d * 2500, vy: 0 }, ...row(6, i => ({ k: 'burst', t: .48 + i * .045, along: (i * 5 % 6 + .5) / 6, w: 520, dmg: 26, key: 'l' + i % 2, rot: i * 2 })), { k: 'burst', t: .82, along: .5, w: 1050, dmg: 20, key: 'z', big: 2 }],
    },
    angel: {
      g: S => row(9, i => { const a = A90 + (i - 4) * .3; return { k: 'blade', t: .04 + i * .05, L: 1.1, x: S.x - S.d * Math.sin(a) * 70, y: S.y - 80 - Math.cos((i - 4) * .3) * 90, w: 190, a: -A90 - S.d * (i - 4) * .3, v: 640, home: 9, dmg: 9.5, key: 'h' + i }; }),
      a: S => row(12, i => ({ k: 'fall', t: .05 + i * .075, x: S.tx + ((i * 5) % 12 - 5.5) * 58, w: 300, dmg: 19, key: 'r' + i % 6 })),
      p: S => row(12, i => ({ k: 'blade', t: .02, L: 1.7, x: S.x, y: S.y - 62, w: 200, a: i / 12 * TAU, v: 760, spin: .55, home: 12, orb: [i / 12 * TAU, 60, 210], dmg: 9, key: 'h' + i })),
    },
    lantern: {
      g: S => row(3, i => ({ k: 'blade', t: .02, L: 4.2, w: 270, orb: [i / 3 * TAU, 165, 165], spin: 9, turn: 5.2, dmg: 8.5, gap: .42, key: 'o' })),
      a: S => row(4, i => ({ k: 'blade', t: .02, L: 1.7, w: 300, orb: [i / 4 * TAU, 60, 560], spin: 9, turn: 5.6, fix: 1, dmg: 15, gap: .3, key: 'o' })),
      p: S => row(6, i => ({ k: 'blade', t: .02, L: 1.75, w: 260, orb: [i / 6 * TAU, 140, 140], spin: 1.1, turn: 7.5, v: 1150, dmg: 12, gap: .36, key: 'o', loose: 24 })),
    },
    devil: {
      g: S => [...[1, -1].map(s => ({ k: 'blade', t: .04, L: .24, x: S.tx + s * 420, y: S.ty, w: 440, a: s > 0 ? PI : 0, v: 1500, dmg: 12, key: 'j' })), ...[1, -1].map(s => ({ k: 'column', t: .26, x: S.tx + s * 90, w: 250, a: -s * .3, dmg: 0 })), { k: 'burst', t: .3, x: S.tx, y: S.ty, w: 640, dmg: 20, key: 'x' }, { k: 'burst', t: .62, x: S.tx, y: S.ty, w: 1000, dmg: 32, key: 'y', big: 2, rot: 1 }],
      a: S => [{ k: 'column', t: .05, x: S.tx - 95, w: 300, a: .14, dmg: 14, key: 'u' }, { k: 'column', t: .05, x: S.tx + 95, w: 300, a: -.14, dmg: 14, key: 'u' }, { k: 'fall', t: .22, x: S.tx, w: 700, dmg: 40, big: 2, key: 'w' }, { k: 'burst', t: .6, x: S.tx, y: S.ty, w: 640, dmg: 14, key: 'y' }],
      p: S => [...row(6, i => ({ k: 'column', t: .03 + i * .045, x: S.tx + (i - 2.5) * 118, w: 280, a: -(i - 2.5) * .15, dmg: 13, key: 'u' })), { k: 'fall', t: .5, x: S.tx, w: 820, dmg: 40, big: 2, key: 'w' }, { k: 'burst', t: .78, x: S.tx, y: S.ty, w: 1250, dmg: 16, key: 'y', rot: 2 }],
    },
  };

  // ================= what the second power does with them =================
  const TRAIT = {
    osmund: { o: { slow: 3.5 } }, maelis: { o: { root: 1.5 }, hit(s, f) { s.add({ k: 'column', t: s.t + .16, x: f.x, y: f.y, w: 170, dmg: 6, key: 'root' }); } },
    thalassa: { o: { push: 430 }, wide: 1 }, vulcar: { o: { burn: 3 }, hit(s, f) { s.add({ k: 'column', t: s.t + .5, x: f.x, y: f.y, w: 200, dmg: 7, key: 'burn' }); } },
    unborn: { o: { mark: 6 }, hit(s, f) { s.add({ k: 'burst', t: s.last + .25, on: f, x: f.x, y: mid(f), w: 420, dmg: 9, key: 'mark' }); } },
    ysolde: { o: {}, echo: 1 }, angel: { o: {}, seek: 1 }, lantern: { o: {}, guard: 1, hit(s) { if (s.fed < 24) { s.fed += 4; s.h.blood = Math.min(s.h.maxblood, s.h.blood + 4); } } },
    devil: { o: {}, hit(s, f, q) { if (!f.isBoss) s.held.push([f, lerp(f.x, q.X, .5), s.t + .55]); s.add({ k: 'burst', t: s.t + .4, on: f, x: f.x, y: mid(f), w: 380, dmg: 13, key: 'crush' }); } },
  };

  const MUL = { osmund: 1, maelis: 1.25, thalassa: 1, vulcar: 1.2, unborn: .85, ysolde: 1.15, angel: .72, lantern: 1.1, devil: 1.1 };

  // ================= the thing itself =================
  // `C` is a counter-fusion (js/counter.js): { foe, two }. Then `a` is the power of the great one struck, `b` and `C.two` the two she carries
  const both = (A, B) => ({ o: { ...A.o, ...B.o }, wide: A.wide || B.wide, echo: A.echo || B.echo, seek: A.seek || B.seek, guard: A.guard || B.guard, hit: A.hit || B.hit ? (s, f, q) => { if (A.hit) A.hit(s, f, q); if (B.hit) B.hit(s, f, q); } : null });
  // its end: the matters of the two she carries cross on the great one, and its own opens where they meet
  const cross = (S, C, b, t) => [[1, b, -.42], [-1, C.two || b, .42]].map(([s, m, w]) => ({ k: 'blade', t, L: .3, on: C.foe, off: [-Math.cos(w) * 330 * s, -Math.sin(w) * 330 * s], x: S.tx - Math.cos(w) * 330 * s, y: S.ty - Math.sin(w) * 330 * s, w: 640, a: s > 0 ? w : w + PI, v: 2000, dmg: 9, key: 'x' + s, big: 1, mt: mat(m) })).concat({ k: 'burst', t: t + .2, on: C.foe, x: S.tx, y: S.ty, w: 1150, dmg: 26, key: 'xx', big: 2, al: .8 });
  Fusion.mat = mat; Fusion.kit = { MATTER, FORM, both, row }; Fusion.skies = () => []; Fusion.SKY = {}; // js/unstable.js fills these two (idea 5)
  Fusion.fire = (h, a, b, after, C) => {
    const g = after ? 'p' : h.ground ? 'g' : 'a', d = h.dir, gy = floorAt(h.x, h.y) ?? h.y + 200, f = C && !C.foe.dead && C.foe || aim(h, -40, 560) || nearest(h.x, h.y - 60, 460), S = { h, d, x: h.x, y: h.y, gy, f, g, tx: f ? f.x : h.x + d * 250, ty: f ? mid(f) : h.y - 70 };
    if (f) { const y = floorAt(f.x, f.y); if (y !== null) S.gy = y; } if (a === 'vulcar' || a === 'maelis' || a === 'thalassa') S.gy = gy;
    const W = C ? [] : Fusion.skies(), K = W.map(i => Fusion.SKY[i]), dye = K.find(k => k.mat), tr = K.reduce((t, k) => k.tr ? both(t, k.tr) : t, C && C.two ? both(TRAIT[b], TRAIT[C.two]) : TRAIT[b]), M = mat(dye ? dye.mat : b), N = mat(dye ? b : C && C.two || a), M0 = M, mul = MUL[a] * (C ? .75 : 1), Q = [], L = FORM[a][g](S);
    if (C) { if (C.two) L.forEach((q, i) => { if (i % 2) q.mt = N; }); L.push(...cross(S, C, b, Math.max(...L.map(q => q.k === 'dash' ? q.t + q.L : q.t)) + .3)); for (const q of L) if (q.k === 'burst' && q.key === 'xx') q.mt = mat(a); }
    if (dye) L.forEach((q, i) => { if (i % 2) q.mt = N; }); for (const k of K) if (k.price) k.price(L, h, Fusion.cost(a, b));
    const end = Math.max(...L.map(q => q.t + (q.k === 'fall' ? .2 : 0)));
    const s = base(h, 'fusion', 99, { a, b, g, skies: W, col: M.col, last: end, fed: 0, held: [], path: [[h.x, h.y - 62]], hurtBy: new Set(), add(o) { if (Q.length < 90) Q.push({ ...o, born: 1 }); } });
    for (const q of L) Q.push(q); if (tr.echo) for (const q of L) if (q.dmg && q.k !== 'dash' && !/^x/.test(q.key || '')) Q.push({ ...q, t: q.t + .62, dmg: q.dmg * .4, key: 'echo' + (q.key || ''), al: .62, trail: 0, end: 0, big: 0, L: q.k === 'blade' && q.L > 2 ? q.L - .62 : q.L });
    if (K.length) { const late = Math.max(...L.map(q => q.t + (q.k === 'fall' ? .3 : q.k === 'blade' ? Math.min(q.L, .7) : .2))); for (const k of K) k.lay(s, S, late); }
    if (tr.guard) h.inv = Math.max(h.inv, .7); Snd.s('charge'); Snd.s(M.snd); const seed = rnd(90) | 0, hang = g === 'a' && a !== 'ysolde' ? .3 : 0; s.T = Math.max(1.1, ...Q.map(q => q.t + (q.L || .75) + .8));

    const opt = q => ({ ...tr.o, heavy: q.big > 0, push: q.orb && a === 'lantern' ? 10 : tr.o.push || (q.big ? 260 : 90) }), told = new Set();
    const strike = (q, B, gap) => { if (!q.dmg) return; const n0 = new Map(G.foes.map(e => [e, e.hp])), n = wound(s, B, q.dmg * mul, { ...opt(q), dir: sgn(q.v ? Math.cos(q.a) : 0) || undefined }, q.key || q.k + q.t, gap || 0); if (tr.wide) erase(q.X, q.Y, q.w * .5); if (!n) return; if (!C) for (const [e, hp] of n0) if (hp > 0 && (e.dead || e.down || e.hp <= 0) && Fusion.slew) Fusion.slew(e); thud(q.big ? .08 : .025, q.big ? 15 : 5); Snd.s(q.big ? 'hitbig' : 'hit'); if (tr.hit) for (const [e, hp] of n0) if (e.hp < hp && (!told.has(e) || b === 'lantern') && !q.born) { told.add(e); tr.hit(s, e, q); } };
    const boom = q => { Snd.s(q.big ? 'slam' : 'heavy', q.big ? 1 : .5); Snd.s(M.snd, .6); shake(q.big ? 16 : 6); if (q.big) kick(q.X, q.Y, q.big > 1 ? .13 : .08, M.hex); };
    const land = q => { q.hit = s.t; q.X = q.x; q.Y = q.y - q.w * .16; strike(q, { x0: q.x - q.w * .34, x1: q.x + q.w * .34, y0: q.y - q.w * .55, y1: q.y + 8 }); boom(q); FX.dust(q.x - 40, q.y, 6, -1); FX.dust(q.x + 40, q.y, 6, 1); };
    const start = q => {
      const e = q.on; if (e && !e.dead) { q.x = e.x; if (q.k === 'fall') q.y = e.y; if (q.k === 'burst' || q.k === 'sun') q.y = mid(e); if (q.off) { q.x += q.off[0]; q.y = mid(e) + q.off[1]; } } if (tr.seek && !q.orb && !q.along && !q.own && q.k !== 'eye' && q.k !== 'blade') { const n = nearest(q.x, (q.y ?? S.gy) - 60, 330); if (n) { q.x = lerp(q.x, n.x, .8); if (q.k === 'burst') q.y = lerp(q.y, mid(n), .8); } }
      if (q.along !== undefined) { const P = s.path, i = clamp(q.along * (P.length - 1), 0, P.length - 1), A = P[i | 0], B = P[Math.min(P.length - 1, (i | 0) + 1)]; q.x = lerp(A[0], B[0], i % 1); q.y = lerp(A[1], B[1], i % 1); }
      if (q.own) { q.x = h.x; q.y = h.y - 62; } if (q.k === 'column' || q.k === 'fall') { const y = floorAt(q.x, q.y ?? S.gy - 20, 420); if (y === null) { q.gone = 1; return; } q.y = y; } if (q.from !== undefined) { const E = Q[q.from], n = nearest(E.X, E.Y, 900); if (!n && S.f && !S.f.dead) q.gone = 1; q.x = E.X; q.y = E.Y; q.a = n ? Math.atan2(mid(n) - E.Y, n.x - E.X) : Math.atan2(S.gy - 40 - E.Y, S.tx + (q.t * 90) - E.X); E.at = q.a; E.fl = .16; Snd.s('slash2', .5); }
      q.X = q.x; q.Y = q.y; if (q.k === 'dash') { q.vx0 = q.vx; Snd.s('dodge'); }
      if (q.k === 'column') { q.Y = q.y - q.w * .5; strike(q, { x0: q.x - q.w * .3, x1: q.x + q.w * .3, y0: q.y - q.w * 1.15, y1: q.y + 6 }); boom(q); } if (q.k === 'burst') { strike(q, box(q.x, q.y, q.w * .34)); boom(q); } if (q.k === 'blade' && q.big) { kick(q.x, q.y, .08, M.hex); thud(.05, 11); Snd.s('heavy'); }
    };
    const fly = (q, dt) => { const u = s.t - q.t; if (q.orb && u < (q.spin || 0)) { const [a0, r0, r1] = q.orb, k = q.L > q.spin ? q.spin : q.L, r = lerp(r0, r1, easeOut(clamp(u / Math.min(.35 + (q.fix ? 9 : 0) || .35, k), 0, 1))) * (q.fix ? 1 : easeOut(clamp(u / .2, .3, 1))), R = q.fix ? lerp(r0, r1, u / q.L) : r, w = a0 + u * (q.turn || 9) * d, cx = q.fix ? S.x : h.x, cy = (q.fix ? S.y : h.y) - 62; q.X = cx + Math.cos(w) * R; q.Y = cy + Math.sin(w) * R * (q.fix ? .8 : .72); q.a = w + d * A90; q.v = q.v || 0; }
      else { if (q.orb && q.loose && !q.thrown) { q.thrown = 1; const c = Math.atan2(q.Y - h.y + 62, q.X - h.x); q.a = c; q.dmg = q.loose; q.key = 'loose'; Snd.s('heavy', .5); }
        if (q.home || tr.seek) { const n = q.prey && !q.prey.dead ? q.prey : nearest(q.X, q.Y, 640); if (n && u > .12) { const w = Math.atan2(mid(n) - q.Y, n.x - q.X), da = Math.atan2(Math.sin(w - q.a), Math.cos(w - q.a)); q.a += clamp(da, -1, 1) * Math.min(1, (q.home || 3.2) * dt * (1 + u)); } }
        const v = (q.v || 0) * (.55 + .45 * Math.min(1, u * 6)); q.X += Math.cos(q.a) * v * dt; q.Y += Math.sin(q.a) * v * dt; if (q.floor) { const y = floorAt(q.X, q.Y + 120, 260); if (y !== null) q.Y = damp(q.Y, y - q.w * .28, 12, dt); }
        if (q.trail) { q.run = (q.run || 0) + v * dt; if (q.run > q.trail) { q.run = 0; s.add({ k: 'column', t: s.t + .05, x: q.X - Math.cos(q.a) * 60, y: q.Y + 60, w: 185, dmg: 7, key: 'tr' }); } }
        const wall = q.floor && blockedAt(q.X + Math.cos(q.a) * 60, q.Y, {}); if (q.dive) { const y = floorAt(q.X, q.Y - 20, 300); if (y !== null && q.Y > y - 80 && (u > .13 || y > S.y + 60 || S.gy - S.y < 90)) { q.gone = 1; s.add({ k: 'burst', t: s.t, x: q.X, y: y - 60, w: 760, dmg: 14, key: 'dv', big: 1 }); for (const w of [0, PI]) s.add({ k: 'blade', t: s.t + .06, L: .5, x: q.X, y: y - 120, w: 420, a: w, v: 900, floor: 1, dmg: 16, key: 'run', trail: 150 }); } }
        if (q.end && (wall || u > q.L - .04)) { q.gone = 1; s.add({ k: 'burst', t: s.t, x: q.X, y: q.Y, w: 820, dmg: 14, key: 'end', big: 1 }); } }
      if (!q.gone) { if (!(q.mute > u)) strike(q, box(q.X, q.Y, q.w * (q.w > 400 ? .2 : .26), q.w * (q.w > 400 && Math.abs(Math.sin(q.a)) < .5 ? .36 : .26)), q.gap); if (Math.random() < dt * 26) FX.add({ k: 'mote', x: q.X + rnd(-q.w, q.w) * .2, y: q.Y + rnd(-q.w, q.w) * .3, vx: -Math.cos(q.a) * 120, vy: -Math.sin(q.a) * 120 - 30, life: rnd(.3, .7), s: rnd(1.4, 3), col: M.col }); if (q.home && s.sets && s.sets[q.key] && s.sets[q.key].size) { q.gone = 1; s.add({ k: 'burst', t: s.t, x: q.X, y: q.Y, w: 230, dmg: 0 }); } } };

    s.dim = t => .6 * seg01(t, 0, .1) * (1 - seg01(t, Math.min(end, 1) + .3, Math.min(end, 1) + .75));
    s.up = (_, dt) => { const t = s.t; if (t < hang) { h.vy = Math.min(h.vy, 30); h.vx *= .9; } if (tr.guard && t < 2.5) erase(h.x, h.y - 60, 170, 1);
      for (const q of Q) { if (q.gone || t < q.t) continue; const u = t - q.t; if (!q.on1) { q.on1 = 1; start(q); if (q.gone) continue; }
        if (q.k === 'dash' && u < q.L) { h.inv = Math.max(h.inv, q.vy ? 1.7 : 1.2); h.phase = Math.max(h.phase || 0, .1); h.vx = h.vy = 0; const X = h.x, Y = h.y; moveBody(h, q.vx * dt, q.vy * dt); if (Math.abs(h.x - X) + Math.abs(h.y - Y) > 1) s.path.push([h.x, h.y - 62]); if (q.vy && h.ground) q.L = 0; }
        else if (q.k === 'blade') { if (u > q.L) q.gone = 1; else fly(q, dt); } else if (q.k === 'fall') { if (!q.hit && u >= .15) land(q); if (q.hit && t - q.hit > .95) q.gone = 1; } else if (q.k === 'eye') { q.fl = Math.max(0, (q.fl || 0) - dt); if (q.follow) { q.X = damp(q.X, h.x, 7, dt); q.Y = damp(q.Y, h.y - 215, 7, dt); } if (q.on && !q.on.dead) { q.X = q.on.x; q.Y = q.on.y - 330; } if (u > q.L) q.gone = 1; } else if (q.k === 'sun') { if (u > q.L) { q.gone = 1; q.close(q); } else if (u > .12) q.drag(q, u, dt); } else if (u > (q.k === 'moon' ? q.L : q.k === 'column' ? .95 : .72)) q.gone = 1; }
      for (const e of s.held) if (t < e[2] && !e[0].dead) { e[0].x = damp(e[0].x, e[1], 9, dt); e[0].vx = 0; if (e[0].m !== 'stun' && e[0].stunned) e[0].ai = e[0].stunned(.6); }
      if (t > .3 && Q.every(q => q.gone)) s.gone = true; };

    // ---- what is seen. Every blow: a flash, the matter, a wave in the air, what flies off, and smoke that stays a little
    const X = GLFX, bits = [], sd = (q, i) => seed + i * 7.3 + (q.al ? 3 : 0);
    const fling = (m, x, y, n, a0, a1, z = 1, o = {}) => { const [type, size, v, gr, k] = m.bit; bits.push({ mat: m.n, type, size: size * (.7 + .3 * z), v: v * z, g: gr, n: Math.round(n * k), a0, a1, x, y, life: type === 2 || type === 4 ? 1.5 : .85, drag: type === 1 || type === 3 ? 2.2 : 4.2, spread: 26 * z, seed: seed + bits.length * 3.7, t0: s.t, ...o }); if (type) bits.push({ mat: m.n, type: 0, size: 3, v: v * z * 1.2, g: 0, n: Math.round(n * .45), a0, a1, x, y, life: .45, drag: 4.5, spread: 20, seed: seed + bits.length * 5.1, t0: s.t, ...o }); };
    const blow = (x, y, w, q, i, u, m, z = 1) => { const al = (q.al || 1) * z, e = sd(q, i); // an explosion of matter, w wide
      for (let j = 0; j < 3; j++) X.add('smoke', x + Math.cos(e + j * 2.1) * w * .2 * easeOut(clamp(u * 2, 0, 1)), y + Math.sin(e + j * 2.1) * w * .16 - u * 46, w * .36, w * .34, e + j, u / 1.15, s.t, e + j * 5, m.n, 1, .75 * al); X.add('burst', x, y, w * .56, w * .56, e, u / .62, s.t, e, m.n, 1, al); X.add('burst', x, y, w * .36, w * .36, -e, (u - .035) / .45, s.t, e + 11, m.n, 1.15, al); X.add('rays', x, y, w * .7, w * .7, e, u / .4, s.t, e, m.n, .7, al); X.add('flare', x, y, w * .85, w * .5, 0, u / .45, s.t, e, m.n, 1, al); };
    const paint = (q, i) => { const M = q.mt || M0, u = s.t - q.t, al = q.al || 1, w = q.w, e = sd(q, i);
      if (q.k === 'blade') { const out = u > q.L - .16, t = out ? lerp(.6, 1, clamp((u - q.L + .16) / .16, 0, 1)) : Math.min(.45, .03 + u * 1.5), S0 = w * .5, c = Math.cos(q.a), n = Math.sin(q.a), sp = q.orb && u < (q.spin || 0) ? 0 : Math.min(q.v || 0, 1300); for (const [b, f] of sp ? [[.05, .13], [.025, .3], [0, 1]] : [[0, 1]]) X.add('slash', q.X - c * (S0 * .5 + sp * b), q.Y - n * (S0 * .5 + sp * b), S0 * 1.06, S0, q.a, t, s.t, e, M.n, f === 1 ? 1 : .6, f * al); if (w > 400) X.add('flare', q.X, q.Y, w * .7, w * .3, 0, .12 + clamp(u, 0, .3), s.t, e, M.n, .45, al * (out ? 1 - (t - .6) * 2.5 : 1)); }
      else if (q.k === 'column') { const h2 = w * 1.02; X.add('smoke', q.x, q.y - w * .3 - u * 60, w * .62, w * .5, e, u / 1.1, s.t, e, M.n, 1, .7 * al); X.add('pillar', q.x + Math.sin(q.a || 0) * h2, q.y + 8 - h2 * Math.cos(q.a || 0), w * .8, h2, q.a || 0, u / .92, s.t, e, M.n, 1, al); X.add('flare', q.x, q.y - 14, w * .8, w * .4, 0, u / .35, s.t, e, M.n, .8, al); }
      else if (q.k === 'burst') { blow(q.x, q.y, w, q, i, u, M); if (q.big || i % 2) X.add('ring', q.x, q.y, w * .7, w * .7, e, u / .45, s.t, e, q.big ? N.n : M.n, 1, al * (q.big ? 1 : .6)); if (q.big > 1) X.add('ring', q.x, q.y, w * .8, w * .8, 0, (u - .08) / .55, s.t, e + 4, M.n, 1, al); }
      else if (q.k === 'fall') {
        if (!q.hit) { const k = clamp(u / .15, 0, 1), y = q.y - 780 * (1 - k * k); X.add('beam', q.x, y - w * .75, w * .95, w * .26, A90, .1 + k * .2, s.t, e, M.n, 1, al); for (const [b, f] of [[90, .2], [45, .4], [0, 1]]) X.add('slash', q.x, y - w * .28 - b, w * .5, w * .46, A90, .3, s.t, e, M.n, 1, f * al); }
        else { const v = s.t - q.hit, y = q.y + 8, P = (dx, r, k, dt) => { const H2 = w * k; X.add('pillar', q.x + dx * w + Math.sin(r) * H2, y - Math.cos(r) * H2, w * .5 * (k + .28), H2, r, (v - dt) / .9, s.t, e + dx * 9, M.n, 1, al); }; X.add('beam', q.x, q.y - w * .9, w * 1.1, w * .2, A90, .3 + v * 2.2, s.t, e, M.n, .9, al); blow(q.x, q.y - w * .14, w * .92, q, i, v, M); P(-.24, -.42, .36, .02); P(.24, .42, .36, .02); P(0, 0, q.big ? .62 : .46, 0); for (const j of [-1, 1]) X.add('smoke', q.x + j * w * (.2 + .6 * easeOut(clamp(v * 1.4, 0, 1))), q.y - w * .07, w * .32, w * .15, 0, v / 1.05, s.t, e + j * 4, M.n, 1, .85 * al); X.add('ring', q.x, q.y - 4, w * 1.05, w * .2, 0, v / .55, s.t, e, q.big ? N.n : M.n, 1.3, al); if (q.big) X.add('ring', q.x, q.y - w * .14, w * .95, w * .95, e, v / .42, s.t, e + 2, N.n, .8, .8 * al); } }
      else if (q.k === 'moon') { X.add('moon', q.x, q.y - 60 * easeOut(clamp(u / .5, 0, 1)), w, w, 0, u / q.L, s.t, e, M.n, 1.15, al); X.add('smoke', q.x, q.y + w * .3, w * 1.1, w * .5, 0, u / q.L, s.t, e, M.n, 1, .5); }
      else if (q.k === 'sun') { X.add('sun', q.X, q.Y, w, w, 0, u / q.L, s.t, e, M.n, 1.1); X.add('ring', q.X, q.Y, w * 1.5 * (1 - .8 * ((u * 2.6) % 1)), w * 1.5 * (1 - .8 * ((u * 2.6) % 1)), e, .55, s.t, e + (u * 2.6 | 0), M.n, .8, .7 * ((u * 2.6) % 1)); }
      else if (q.k === 'eye') { const o = easeOut(seg01(u, 0, .22)) * (1 - ease(seg01(u, q.L - .22, q.L))), z = w * (1.05 + .12 * Math.sin(u * 7)); X.add('smoke', q.X, q.Y, w * 1.2, w * 1.1, u * .3, .2 + (u * .2) % .5, s.t, e, M.n, 1, .55 * o); X.add('orb', q.X, q.Y, z, z, u * .9, .4, s.t, e, M.n, 1, o); X.add('orb', q.X, q.Y, z * .72, z * .72, -u * 1.7, .4, s.t, e + 9, N.n, .9, o * .8); if (q.fl > 0) X.add('flare', q.X, q.Y, w * 1.9, w * .9, q.at || 0, (1 - q.fl / .16) * .6, s.t, e, M.n, 1.1); X.add('ring', q.X, q.Y, w * 1.4, w * 1.4, 0, u / .5, s.t, e, M.n, 1); }
    };
    // what flies off is thrown once, when a thing begins or breaks
    const throwOff = (q, i) => { const M = q.mt || M0, w = q.w; if (q.k === 'column' && !q.f1) { q.f1 = 1; fling(M, q.x, q.y - 16, 22, -2.3, -.84, clamp(w / 260, .5, 1.2)); } if (q.k === 'burst' && !q.f1) { q.f1 = 1; fling(M, q.x, q.y, q.big ? 80 : 34, 0, TAU, clamp(w / 620, .45, 1.35)); if (q.big) fling(N, q.x, q.y, 26, 0, TAU, clamp(w / 700, .5, 1.2)); } if (q.k === 'fall' && q.hit && !q.f1) { q.f1 = 1; fling(M, q.x, q.y - 14, q.big ? 90 : 40, -PI, 0, clamp(w / 480, .5, 1.45)); if (q.big) fling(N, q.x, q.y - 14, 30, -2.6, -.5, 1.2); } if (q.k === 'blade' && !q.gone) { q.sp = (q.sp ?? 1); if ((s.t - q.sp0 || 1) > (w > 400 ? .035 : .09)) { q.sp0 = s.t; const o = (q.id = q.id || rnd(9)) + s.t; fling(M, q.X + Math.sin(o * 40) * w * .1, q.Y + Math.cos(o * 57) * w * .34, w > 400 ? 7 : 3, q.a + PI - .5, q.a + PI + .5, .45, { life: .6 }); } } };
    const line = () => { const P = s.path; if (P.length < 3) return; const e = clamp(s.t / (end + .15), 0, 1); if (e >= 1) return; const cut = P.findIndex((q, i) => i > 1 && sgn(q[0] - P[i - 1][0]) !== sgn(P[1][0] - P[0][0])), parts = cut > 0 ? [[0, cut - 1], [cut - 1, P.length - 1]] : [[0, P.length - 1]]; parts.forEach(([i, j], k) => { const A = P[i], B = P[j], L = Math.hypot(B[0] - A[0], B[1] - A[1]), w = Math.atan2(B[1] - A[1], B[0] - A[0]), x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2 + (k ? -12 : 0); if (L < 20) return; X.add('beam', x, y, L * .64, 74, w, .02 + e * .9, s.t, seed + k * 9, M.n, 1); X.add('beam', x, y - 6, L * .78, 30, w, e, s.t * 1.4, seed + 5 + k * 9, N.n, .9, .8); }); };
    s.hasUnder = () => true;
    s.under = c => { const t = s.t; if (t < .7) { X.add('burst', S.x, S.y - 62, 150, 150, seed, t / .4, t, seed, N.n, .9, .55); X.add('ring', S.x, S.y - 62, 210, 210, seed, t / .4, t, seed, N.n, .8, .7); X.add('flare', S.x, S.y - 62, 300, 170, 0, t / .45, t, seed, M.n, 1); } lum(c, h.x, h.y - 60, 300, M.col, .28 * (1 - seg01(t, .05, .6))); Q.forEach((q, i) => { if (q.on1) throwOff(q, i); if (q.back && q.on1 && s.t - q.t < 1.2 + (q.k === 'moon' || q.k === 'sun' ? q.L : 0)) paint(q, i); }); X.flush(c); };
    s.draw = c => { for (const q of Q) if (q.big && q.on1 && q.k !== 'blade') { const u = s.t - (q.k === 'fall' ? q.hit || 1e9 : q.t); if (u >= 0 && u < .32) X.ripple(c, q.X ?? q.x, q.Y ?? q.y, q.w * (.1 + .85 * easeOut(u / .32)), 70, .075 * (1 - u / .32)); } line(); Q.forEach((q, i) => { if (!q.back && q.on1 && !(q.k === 'fall' && q.gone && !q.hit) && (!q.gone || q.k !== 'blade' && q.k !== 'eye' && s.t - (q.hit || q.t) < 1.2)) paint(q, i); }); for (const o of bits) { o.t = s.t - o.t0; X.sparks(o); } X.flush(c);
      for (const q of Q) if (q.k === 'eye' && q.on1 && !q.gone) { const u = s.t - q.t, o = easeOut(seg01(u, 0, .22)) * (1 - ease(seg01(u, q.L - .22, q.L))), w = q.at ?? A90; if (o > .03) { c.save(); c.translate(q.X, q.Y); c.scale(1, Math.max(.05, o)); drawEye(c, 0, 0, q.w * .3 * (1 + (q.fl || 0) * 1.2), { frame: false, lx: Math.cos(w), ly: Math.sin(w), a: .5, dil: 1 - (q.fl || 0) * 4, lid: 0 }); c.restore(); } } };

    if (C) return s; if (W.length) { Fusion.named(a, b, g, W, M.hex); return s; } const k = Fusion.key(a, b, g), nm = Fusion.name(a, b, g); if (!G.flags[k]) { G.flags[k] = 1; s.fresh = 1; Fusion.show = { t: 0, name: nm, a, b, g, n: Fusion.found, col: M.hex }; Snd.s('get', .6); } else Fusion.show = { t: 0, name: nm, a, b, g, old: 1, col: M.hex };
    return s;
  };

  // ---- the second touch, before the first power has left the scythe
  const H = Hero.prototype, hu = H.update; H.update = function (dt) {
    if (this.pwq && !this.pwz && !this.thrown && this.mid === 'cast' && In.buf.power !== undefined && this.t > .02 && Fusion.ready()) { In.take('power'); const o = Powers.slot(1) === this.pwq ? Powers.slot(2) : Powers.slot(1); if (this.blood >= Fusion.cost(this.pwq, o)) { this.pwz = o; Snd.s('charge'); FX.ring(this.x, this.y - 60, 130, mat(o).col, .3, 5); } else { Snd.s('gazeoff'); FX.text(this.x, this.y - 120, 'not enough blood for two', '#d88', 16); } }
    return hu.call(this, dt);
  };

  // ---- learning it: the first rest with two powers
  Object.defineProperty(ABILITIES, 'fuse', { enumerable: false, value: ['The Red Suture', 'Two powers can leave by one wound. The first gives its shape, the second its matter.', () => `${keyName('power')} twice, fast: first into second.   ${keyName('up')} + ${keyName('power')}, then ${keyName('power')}: second into first`] });
  let w = 0; const uw = updateWorld; updateWorld = function (dt) { uw(dt); const h = G.hero; if (G.flags.pw_fuse || G.ord || G.state !== 'play' || h.state !== 'sit' || G.dlg || G.scene || Powers.due() || !Powers.slot(1) || !Powers.slot(2)) { w = 0; return; } if ((w += dt) < 1.2) return; w = 0; G.flags.pw_fuse = 1; G.award = { t: 0, id: 'fuse' }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); };
  const da = drawAward; drawAward = function (c) { da(c); const a = G.award; if (!a || a.id !== 'fuse') return; const q = ease(clamp(a.t * 1.6, 0, 1)), k = 74 * q; for (const [i, s] of [[1, -1], [2, 1]]) if (Powers.slot(i)) PowerFX.icon(c, Powers.slot(i), VW / 2 + s * (150 - k), 226, 96, q); c.save(); c.translate(VW / 2, 226); pull(c, -6, -112, 8, 112, 14, 9, 3, q, .05, RED1, 14); for (let i = -3; i <= 3; i++) pull(c, -24, i * 30 - 6, 24, i * 30 + 6, 4, 5, i + 5, clamp(q * 7 - i - 3, 0, 1), .05, RED1, 6); c.restore(); };

  // ---- its name, when it leaves her: large the first time
  const u0 = update; update = function (dt) { if (Fusion.show && G.state === 'play' && (Fusion.show.t += dt) > (Fusion.show.old ? 1.3 : 3)) Fusion.show = null; u0(dt); };
  const hd = drawHUD; drawHUD = function (c, dt) { hd(c, dt); const s = Fusion.show; if (!s || G.ord && !G.hero) return; const T = s.old ? 1.3 : 3, a = ease(clamp(s.t * 5, 0, 1)) * (1 - ease(clamp((s.t - T + .4) / .4, 0, 1))); if (a <= 0) return; c.save(); c.globalAlpha = a; if (s.old) Dk.caps(c, s.name, VW / 2, G.boss && !G.boss.dead ? 150 : VH - 58, 17, '#e8dcd6', 'center', 5); else { const y = G.boss && !G.boss.dead ? 132 : VH - 104, w = Math.max(240, s.name.length * 14.6) * easeOut(clamp(s.t * 2.4, 0, 1)); c.save(); c.translate(VW / 2, y + 22); pull(c, -w, 0, w, 0, 5, 5, 4, 1, .1, RED1, 26); c.restore(); Dk.caps(c, s.name, VW / 2, y, 32, '#f6ebe5', 'center', 7); PowerFX.icon(c, s.a, VW / 2 - w - 30, y + 18, 22); PowerFX.icon(c, s.b, VW / 2 + w + 30, y + 18, 22); text(c, s.sub || `a new fusion, ${Fusion.WHEN['gap'.indexOf(s.g)]}      ${s.n} of 216`, VW / 2, y + 52, 17, '#cbb9b4', 'center', { it: 1 }); } c.restore(); };

  // ---- at the Eye: what the pair she carries is known to make, both ways
  const P = Powers.screen, pd = P.draw; P.draw = function (c) { pd.call(P, c); const A = Powers.slot(1), B = Powers.slot(2); if (!G.flags.pw_fuse || !A || !B) return; const q = ease(clamp(this.t * 3.2, 0, 1)); c.globalAlpha = q; [[A, B], [B, A]].forEach(([a, b], j) => { const x = 744 + j * 232, y = 578; PowerFX.icon(c, a, x + 11, y - 5, 12); PowerFX.icon(c, b, x + 37, y - 5, 12); text(c, `${keyName(j ? 'up' : 'power')}${j ? ' + ' + keyName('power') : ''}, ${keyName('power')}`, x + 58, y, 15, '#e0606a', 'left', { b: 1 }); ['g', 'a', 'p'].forEach((g, i) => { const k = Fusion.known(a, b, g); text(c, k ? Fusion.name(a, b, g) : `?  ${Fusion.WHEN[i]}`, x, y + 24 + i * 20, 15, k ? '#e2d5d0' : 'rgba(160,142,144,.6)', 'left', k ? {} : { it: 1 }); }); }); c.globalAlpha = 1; };
}
