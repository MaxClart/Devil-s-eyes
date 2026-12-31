'use strict';
// ---------- BOSSACT: how each boss uses its body (see js/actors.js) ----------
// Blows are thrown from the feet up: weight goes back, the hips drive forward, the shoulder follows, the weapon comes last. The moment a blow lands is set by the game (js/bosses.js), never here.
BOSSACT.vulcar = {
  room: { from: -1, hi: '#fff0df', mid: '#ecc3ab', low: '#8a5a62', rim: '#ffc890', a: 1 }, line: 2.2,
  gait: /^(walk|charge)$/, wash: .3, knee: { legF: -1, legB: -1 },
  loose: (v, S) => clamp((S.P[0] - 18 - v[0]) / 95, 0, 1) + clamp((v[1] - S.P[1] + 6) / 90, 0, .6),
  idle: { py: 4, tb: .02, B: [.04, 0, 0] },
  walk: { py: 8, tb: .06, B: [.06, .05, 0] },
  wSlam: [[0, {}], [.4, { px: -8, py: 12, tb: .12, hd: -.1, B: [.9, .3, -.2], F: [-.2, -.2, 0], ff: [8, 0], fb: [-10, 0] }], [.85, { px: -24, py: 6, tb: -.36, hd: .22, B: [2.35, .5, -.5], w: -.35, F: [-.75, -.75, -.3], ff: [24, -30], fb: [-22, 0] }], [1, { px: -27, py: 9, tb: -.4, hd: .25, B: [2.5, .55, -.55], w: -.4, F: [-.8, -.8, -.3], ff: [28, -34], fb: [-22, 0] }]],
  slam: [[0, { px: 30, py: 24, tb: .5, hd: -.3, B: [3.75, -.15, 0], w: -.25, F: [.95, .5, .2], ff: [58, 0], fb: [-34, 0] }], [1, { px: 34, py: 32, tb: .58, hd: -.3, B: [4.05, -.1, 0], w: -.3, F: [1.05, .5, .2], ff: [58, 0], fb: [-34, 0] }]],
  wSweep: [[0, {}], [1, { px: -20, py: 24, tb: -.1, hd: .12, B: [.95, .35, -.3], w: -.3, F: [-.6, -.9, -.2], ff: [16, 0], fb: [-26, 0] }]],
  sweep: [[0, { px: 18, py: 26, tb: .26, B: [-1.3, -.1, -.2], w: -.2, F: [.7, .5, .2], ff: [52, 0], fb: [-34, 0] }], [.5, { px: 32, py: 20, tb: .3, hd: -.2, B: [-2.3, -.3, -.3], w: -.4, F: [1.15, .6, .2], ff: [56, 0], fb: [-36, 0] }], [1, { px: 34, py: 18, tb: .22, hd: -.1, B: [-2.6, -.35, -.3], w: -.4, F: [1.2, .6, .2], ff: [56, 0], fb: [-36, 0] }]],
  crouch: [[0, {}], [.5, { px: -18, py: 44, tb: .42, hd: -.5, B: [.7, .2, 0], F: [.35, .55, .1], ff: [30, 0], fb: [-54, 0] }], [1, { px: -26, py: 50, tb: .46, hd: -.55, B: [.95, .25, 0], F: [.45, .6, .1], ff: [30, 0], fb: [-60, 0] }]],
  charge: { py: 20, tb: .4, hd: -.55, B: [.75, .15, 0], w: -.1, F: [-.55, -1.15, -.5] },
  belch: [[0, { px: -16, py: 22, tb: -.36, hd: -.05, B: [2.75, .1, 0], w: .25, F: [-.5, -.9, -.3], ff: [16, 0], fb: [-26, 0] }], [1, { px: -6, py: 6, tb: -.22, hd: -.2, B: [2.95, .1, .05], w: .25, F: [-.4, -.7, -.3], ff: [16, 0], fb: [-26, 0] }]],
  rest: [[0, { px: 14, py: 26, tb: .32, hd: .2, B: [.02, 0, 0], F: [.4, .2, 0], ff: [22, 0], fb: [-12, 0] }], [1, { px: 0, py: 8, tb: .08, B: [.04, 0, 0] }]],
  open: { px: 6, py: 62, tb: .5, hd: .4, B: [-.1, .1, .1], F: [.35, -.25, -.1], ff: [30, 0], fb: [-34, 0] },
  stun: { px: -8, py: 56, tb: .56, hd: .45, B: [-.15, .1, .1], F: [.5, -.1, 0], ff: [26, 0], fb: [-40, 0] },
  roar: [[0, { px: -8, py: 30, tb: .4, hd: .3, B: [.3, 0, 0], F: [.5, .3, 0] }], [.3, { px: 4, py: 4, tb: -.3, hd: -.45, B: [.9, .4, .2], F: [-.7, -.35, .3], ff: [22, 0], fb: [-26, 0] }], [1, { px: 6, py: 4, tb: -.32, hd: -.5, B: [.95, .4, .2], F: [-.75, -.3, .3], ff: [22, 0], fb: [-26, 0] }]],
  air: [[0, { py: 20, tb: .3, B: [1, .3, 0], F: [-.3, -.4, 0], ff: [10, 0], fb: [-20, 0] }], [.35, { py: -6, tb: -.3, hd: .1, B: [2.4, .4, -.4], w: -.3, F: [-.9, -.8, -.2], ff: [30, -60], fb: [-24, -30] }], [.8, { py: -4, tb: -.1, hd: -.2, B: [2.8, .3, -.3], w: -.2, F: [-.7, -.6, -.2], ff: [40, -46], fb: [-16, -52] }], [1, { px: 14, py: 30, tb: .5, hd: -.2, B: [3.9, 0, 0], w: -.2, F: [.9, .5, 0], ff: [46, 0], fb: [-30, 0] }]],
  fallen: [[0, { px: -14, py: 10, tb: -.3, hd: -.5, B: [.5, .2, 0], F: [-.8, -.5, 0], ff: [20, 0], fb: [-26, 0] }], [.45, { px: 0, py: 60, tb: .2, hd: .3, B: [0, .1, 0], F: [.2, 0, 0], ff: [24, 0], fb: [-34, 0] }], [1, { px: 10, py: 74, tb: .85, hd: .5, B: [-.5, 0, 0], F: [.2, -.4, -.2], ff: [28, 0], fb: [-40, 0] }]],
  live(f, s, m) { const t = G.time, b = Math.sin(t * (m === 'open' || m === 'stun' || m === 'rest' ? 4.6 : 1.7)); if (m === 'open' || m === 'stun') return { tb: b * .05, hd: b * .05, py: b * 3, F: [b * .06, 0, 0] }; if (m === 'charge') return { B: [Math.sin(s.ph * TAU) * .22, 0, 0], F: [Math.sin(s.ph * TAU) * .12, 0, 0] }; if (m === 'roar') return { hd: Math.sin(t * 46) * .035, F: [Math.sin(t * 40) * .03, 0, 0] }; if (/^w/.test(m)) return { B: [Math.sin(t * 38) * .02 * (f.q || 0), 0, 0] }; if (m === 'rest') return { tb: b * .03, py: b * 2 }; },
  front: f => /^(slam|sweep|air)$/.test(f.m) ? ['forge', 'smoke'] : null,
  light(c, f, s, R) { const r = R.forge; if (!r) return; const p = Actors.rot([r.from[0] - 62, r.from[1] + 40], r.from, r.a, r.o), hot = /^(wSlam|belch|open)$/.test(f.m) ? .55 + .45 * (f.q || 0) : /^(slam|sweep|charge)$/.test(f.m) ? .9 : .4; glow(c, p[0], p[1], 78 + Math.sin(G.time * 9) * 5, [255, 80, 60], hot * .55); if (Math.random() < hot * .25) FX.add({ k: 'mote', x: f.x + p[0] * f.dir + rnd(-20, 20), y: f.y + p[1], vx: rnd(-30, 30), vy: -rnd(40, 130), life: .6, s: 2.4, col: [255, 120, 60] }); },
};

// Ysolde fences with two clock hands: F is the leading blade, B the one behind. The last number of an arm is the wrist, which carries the blade.
{ const up = [-1.95, -.55, -.35], lift = { px: -14, py: 4, tb: -.2, hd: .1, F: up, B: [.55, .2, .2], ffx: 6 }, cut = { px: 30, py: 18, tb: .34, hd: -.12, F: [-.15, .1, .25], B: [.75, .25, .3], ff: [44, 0], fb: [-26, 0] };
BOSSACT.ysolde = {
  room: { from: -1, hi: '#fff6e8', mid: '#ecd4dc', low: '#b79ac2', rim: '#fff0cc' },
  gown: true, wrist: true, wash: .4, line: 2.2, gait: /^walk$/,
  loose: (v, S) => clamp((S.P[0] - 26 - v[0]) / 60, 0, 1) * clamp((v[1] - S.N[1]) / 60, 0, 1) + clamp((v[1] - S.P[1]) / -S.P[1], 0, 1) * .14,
  idle: { F: [.1, -.05, 0] },
  walk: { tb: .05, F: [.2, -.1, .1], B: [.1, 0, 0] },
  w1: [[0, {}], [.7, lift], [1, { ...lift, px: -17, tb: -.24, F: [-2.1, -.6, -.4] }]],
  s1: [[0, { ...cut, F: [-.5, .1, 0] }], [.6, cut], [1, { ...cut, F: [.1, .15, .3], px: 33 }]],
  w2: [[0, cut], [1, { px: 8, py: 16, tb: .1, hd: .05, F: [.5, .3, .5], B: [1.2, .4, .3], ff: [24, 0], fb: [-14, 0] }]],
  s2: [[0, { px: 28, py: 14, tb: .22, F: [-.6, .2, 0], B: [-1.5, -.4, -.3], ff: [44, 0], fb: [-26, 0] }], [1, { px: 36, py: 10, tb: .2, hd: -.1, F: [-1.5, -.2, -.2], B: [-2.2, -.6, -.4], ff: [48, 0], fb: [-28, 0] }]],
  wThrust: [[0, {}], [.7, { px: -20, py: 16, tb: -.08, hd: .05, F: [1.15, -1.75, 0], B: [.3, .2, .2], ff: [20, 0], fb: [-26, 0] }], [1, { px: -25, py: 20, tb: -.1, hd: .05, F: [1.3, -1.9, 0], B: [.35, .2, .2], ff: [22, 0], fb: [-30, 0] }]],
  thrust: { px: 38, py: 24, tb: .42, hd: -.35, F: [-1.25, .25, 0], B: [1, .3, .3], ff: [50, 0], fb: [-30, 0] },
  raise: [[0, { py: 0, tb: -.08, hd: -.15, F: [-1.6, -.4, -.2], B: [1.6, .3, .2] }], [1, { py: -3, tb: -.12, hd: -.25, F: [-2.1, -.5, -.3], B: [2.1, .4, .3] }]],
  clock: { py: -4, tb: -.06, hd: -.12, F: [-1.15, -.1, 0], B: [.75, .15, .1] },
  fade: { px: -4, py: 6, tb: .1, hd: .15, F: [.5, -.6, .4], B: [-.3, -.2, 0] },
  rest: [[0, { px: 12, py: 16, tb: .24, hd: .2, F: [.3, .1, .2], B: [.15, .1, .1], ff: [20, 0] }], [1, { py: 2, tb: .03, F: [.1, 0, 0] }]],
  stunned: { px: 4, py: 42, tb: .38, hd: .35, F: [.05, -.2, -.5], B: [.35, .1, .1], ff: [16, 0], fb: [-16, 0] },
  kneel: [[0, { px: -6, py: 6, tb: -.15, hd: -.25, F: [-.5, .3, 0], B: [.4, 0, 0] }], [.4, { px: 2, py: 34, tb: .25, hd: .25, F: [0, -.2, -.45], B: [.3, .1, .1] }], [1, { px: 6, py: 50, tb: .34, hd: .45, F: [-.15, -.35, -.2], B: [.45, .15, .1], ff: [14, 0], fb: [-20, 0] }]],
  roar: [[0, { px: -4, py: 14, tb: .25, hd: .25, F: [.6, -.5, .3], B: [-.3, -.2, 0] }], [.35, { py: -4, tb: -.22, hd: -.35, F: [-1.3, -.2, -.1], B: [.95, .2, .2] }], [1, { py: -4, tb: -.25, hd: -.4, F: [-1.4, -.2, -.1], B: [1.05, .2, .2] }]],
  live(f, s, m) { const t = G.time; if (m === 'clock') return { py: Math.sin(t * 2.2) * 4, F: [Math.sin(t * 2.2) * .06, 0, 0], B: [-Math.sin(t * 2.2) * .06, 0, 0] }; if (m === 'stunned' || m === 'kneel') return { tb: Math.sin(t * 3.4) * .025, py: Math.sin(t * 3.4) * 1.6 }; if (/^w[12T]/.test(m)) return { F: [Math.sin(t * 40) * .012 * (f.q || 0), 0, 0] }; },
};
BOSSACT.ysolde.same = { stun: 'stunned', crouch: 'fade', land: 'rest' }; }

// Maelis dances: her sleeves lead, her hair follows, and eight thin legs carry her. reach() says where a leg goes in a move: [x, y, speed], or nothing to let it walk.
BOSSACT.maelis = {
  room: { from: 1, hi: '#fdf3f5', mid: '#ead5de', low: '#a47c94', rim: '#ffe4ea' },
  gown: true, legs: 8, wash: .4, line: 1.7, gait: /^walk$/,
  loose: (v, S) => clamp((v[1] - S.P[1]) / -S.P[1], 0, 1) * .16,
  idle: { F: [.05, -.05, 0], B: [-.1, -.15, 0] },
  walk: { tb: .08, F: [.15, .05, 0], B: [-.2, -.2, 0] },
  wLunge: [[0, {}], [.75, { px: -22, py: 14, tb: -.2, hd: .12, F: [.75, .4, 0], B: [-1.0, -1.1, 0], fb: [-16, 0] }], [1, { px: -28, py: 18, tb: -.24, hd: .14, F: [.85, .45, 0], B: [-1.1, -1.25, 0], fb: [-20, 0] }]],
  lunge: { px: 34, py: 20, tb: .42, hd: -.34, F: [1, .3, 0], B: [-.6, -.35, 0], ff: [34, 0], fb: [-24, 0] },
  wFan: [[0, {}], [.5, { px: -6, py: 12, tb: .14, hd: .1, F: [-.5, -.5, 0], B: [.5, .7, 0] }], [1, { px: -12, py: -4, tb: -.26, hd: -.12, F: [2.1, .5, 0], B: [-1.5, -.6, 0] }]],
  fan: [[0, { px: 16, py: 8, tb: .22, hd: -.15, F: [3.6, .5, 0], B: [-.5, -.3, 0], ff: [18, 0] }], [.45, { px: 20, py: 10, tb: .26, hd: -.2, F: [4.1, .3, 0], B: [-.15, -.2, 0], ff: [20, 0] }], [1, { px: 12, py: 6, tb: .14, hd: -.1, F: [4.4, .2, 0], B: [-.1, -.1, 0], ff: [16, 0] }]],
  crouch: { px: -4, py: 46, tb: .34, hd: -.1, F: [.5, .3, 0], B: [.6, .3, 0] },
  hang: { py: -4, tb: .2, hd: .25, F: [1.2, .4, 0], B: [-.9, -.3, 0] },
  land: [[0, { px: 6, py: 50, tb: .4, hd: .1, F: [1.0, .3, 0], B: [-.4, .1, 0] }], [1, { py: 10, tb: .1, F: [.2, 0, 0] }]],
  spin: { py: 6, tb: .06, hd: -.1, F: [.75, .15, 0], B: [-.55, -.15, 0] },
  rest: [[0, { px: 14, py: 18, tb: .26, hd: .2, F: [.2, .1, 0], B: [.35, .3, 0], ff: [14, 0] }], [1, { py: 3, tb: .05, B: [-.05, -.1, 0] }]],
  stun: { px: 4, py: 44, tb: .4, hd: .35, F: [-.1, -.3, 0], B: [.8, .3, 0] },
  roar: [[0, { py: 24, tb: .3, hd: .3, F: [-.4, -.5, 0], B: [.7, .8, 0] }], [.3, { py: -6, tb: -.28, hd: -.35, F: [1.5, .3, 0], B: [-1.1, -.3, 0] }], [1, { py: -6, tb: -.3, hd: -.38, F: [1.6, .3, 0], B: [-1.2, -.3, 0] }]],
  fallen: [[0, { px: -10, py: 4, tb: -.3, hd: -.4, F: [1.2, .3, 0], B: [-1, -.4, 0] }], [.5, { px: 2, py: 50, tb: .25, hd: .3, F: [-.1, -.3, 0], B: [.7, .4, 0] }], [1, { px: 10, py: 66, tb: .62, hd: .5, F: [-.3, -.4, 0], B: [.9, .3, 0] }]],
  live(f, s, m) { const t = G.time; if (m === 'walk' || m === 'idle') return { F: [Math.sin(t * 1.6) * .07, Math.sin(t * 1.6 - .8) * .1, 0], B: [Math.sin(t * 1.6 + 1.2) * .08, Math.sin(t * 1.6 + .4) * .12, 0] }; if (m === 'spin') return { px: Math.sin(t * 17) * 10, tb: Math.sin(t * 17 + .8) * .14, F: [Math.sin(t * 17) * .5, 0, 0], B: [Math.sin(t * 17 + 1.6) * .5, 0, 0], hd: Math.sin(t * 17 - .6) * .1 }; if (m === 'stun') return { tb: Math.sin(t * 4) * .03, py: Math.sin(t * 4) * 2 }; },
  reach(f, s, m, q, fr, k, H, t) {
    const w = Math.sin(t * 2.4 + k * 1.3 + fr);
    if (m === 'wLunge') { if (fr > 0 && k < 2) return [H * (.18 + .1 * k), -H * (.95 + .12 * k), 12]; }
    else if (m === 'lunge') { if (fr > 0 && k < 2) return [H * (.98 - .08 * k), -H * (.5 - .16 * k), 40]; }
    else if (m === 'wFan') { if (k > 0 && q > .3) return [fr * H * (.35 + .16 * k), -H * (1.15 - .2 * k) + w * 6, 9]; }
    else if (m === 'fan') { if (k > 0) return [fr * H * (.62 + .14 * k), -H * (.52 - .12 * k) + w * 5, 26]; }
    else if (m === 'roar') { if (k > 0) return [fr * H * (.5 + .14 * k), -H * (1.05 - .18 * k) + Math.sin(t * 34 + k) * 4, 14]; }
    else if (m === 'hang' || m === 'crouch' && s.air) return [fr * H * (.2 + .13 * k), H * (.16 - .09 * k) + w * 4, 12];
    else if (m === 'land') { if (q < .5) return [fr * H * (.55 + .2 * k), 0, 40]; }
    else if (m === 'spin') { const a = t * 17 + k * 1.57; if (k < 3) return [Math.cos(a) * fr * H * .72, -H * .3 + Math.sin(a) * H * .07 - k * 8, 40]; }
    else if (f.down) return [fr * H * (.24 + .1 * k), -H * .02 * k, 3];
  },
};

// Osmund digs: the spade is heavy, so his knees and back do the work. w turns the spade in his hands.
{ const over = { px: -20, py: 8, tb: -.3, hd: .2, F: [-2.25, -.55, 0], B: [-2.1, -.7, 0], w: -1.75, ff: [18, -8], fb: [-18, 0] }, down = { px: 24, py: 34, tb: .5, hd: -.3, F: [-.75, -.15, 0], B: [-.9, -.2, 0], w: -1.35, ff: [44, 0], fb: [-34, 0] };
BOSSACT.osmund = {
  room: { from: 1, hi: '#ffffff', mid: '#dde1f2', low: '#9fa5c8', rim: '#dce8ff' },
  gait: /^walk$/, wash: .35, knee: { legF: -1, legB: -1 },
  loose: (v, S) => clamp((v[1] - S.P[1] + 30) / 90, 0, 1) * clamp((S.P[0] + 6 - v[0]) / 50, 0, 1) * .8,
  idle: { py: 5, tb: .04, F: [.2, -.1, 0], w: .05 },
  walk: { py: 8, tb: .1, F: [.35, -.15, 0], w: .1 },
  wSlam: [[0, {}], [.3, { px: 4, py: 20, tb: .2, F: [.3, .1, 0], B: [-.4, -.3, 0], w: 0, ff: [10, 0], fb: [-10, 0] }], [.8, over], [1, { ...over, px: -24, tb: -.36, w: -1.9 }]],
  slam: [[0, down], [1, { ...down, py: 40, tb: .56 }]],
  wSweep: [[0, {}], [.75, { px: -20, py: 24, tb: .02, hd: .1, F: [.95, .25, 0], B: [-.1, -.8, 0], w: .15, ff: [16, 0], fb: [-26, 0] }], [1, { px: -25, py: 28, tb: .02, hd: .12, F: [1.1, .3, 0], B: [-.1, -.9, 0], w: .2, ff: [16, 0], fb: [-28, 0] }]],
  sweep: [[0, { px: 8, py: 28, tb: .24, F: [-.2, -.1, 0], B: [-.4, -.3, 0], w: -.4, ff: [42, 0], fb: [-30, 0] }], [.45, { px: 28, py: 24, tb: .3, hd: -.2, F: [-1.15, -.25, 0], B: [-1.1, -.3, 0], w: -.95, ff: [50, 0], fb: [-34, 0] }], [1, { px: 32, py: 20, tb: .22, hd: -.1, F: [-1.45, -.3, 0], B: [-1.3, -.3, 0], w: -1.05, ff: [50, 0], fb: [-34, 0] }]],
  toll: [[0, { py: -2, tb: -.1, hd: -.15, F: [-1.3, -.7, 0], B: [-1.25, -.7, 0], w: 1.15 }], [.55, { py: -4, tb: -.14, hd: -.2, F: [-1.5, -.8, 0], B: [-1.4, -.8, 0], w: 1.35 }], [.8, { px: 4, py: 26, tb: .26, hd: .15, F: [-.75, -.4, 0], B: [-.75, -.5, 0], w: .45, ff: [14, 0], fb: [-12, 0] }], [1, { px: 3, py: 18, tb: .2, hd: .1, F: [-.85, -.5, 0], B: [-.85, -.6, 0], w: .6, ff: [14, 0], fb: [-12, 0] }]],
  crouch: [[0, {}], [1, { px: -8, py: 54, tb: .45, hd: -.45, F: [.9, .3, 0], B: [.7, .2, 0], w: .1, ff: [22, 0], fb: [-34, 0] }]],
  air: [[0, { py: 14, tb: .2, F: [.4, .2, 0], ff: [6, 0], fb: [-14, 0] }], [.4, { ...over, py: -8, ff: [30, -56], fb: [-14, -34] }], [.8, { ...over, py: -4, tb: -.15, ff: [34, -46], fb: [-6, -50] }], [1, { ...down, ff: [40, 0], fb: [-26, 0] }]],
  land: [[0, { ...down, py: 58 }], [.35, { ...down, py: 48, hd: .1 }], [1, { px: 4, py: 10, tb: .12, F: [-.3, -.4, 0], B: [-.2, -.2, 0], w: .3 }]],
  rest: [[0, { px: 12, py: 22, tb: .34, hd: .25, F: [-.7, -.45, 0], B: [-.7, -.6, 0], w: .5, ff: [16, 0], fb: [-14, 0] }], [.7, { px: 10, py: 18, tb: .28, hd: .2, F: [-.65, -.4, 0], B: [-.6, -.5, 0], w: .45, ff: [16, 0], fb: [-12, 0] }], [1, { py: 7, tb: .08, F: [.1, -.1, 0], w: .1 }]],
  stun: { px: 6, py: 60, tb: .5, hd: .45, F: [-.5, -.5, 0], B: [.1, -.2, 0], w: .5, ff: [26, 0], fb: [-34, 0] },
  roar: [[0, { py: 26, tb: .4, hd: .35, F: [.2, -.2, 0], B: [0, -.4, 0] }], [.3, { py: -2, tb: -.28, hd: -.4, F: [-1.2, -.6, 0], B: [1, .2, 0], w: 1.1, ff: [18, 0], fb: [-20, 0] }], [1, { py: -2, tb: -.3, hd: -.45, F: [-1.25, -.6, 0], B: [1.1, .2, 0], w: 1.15, ff: [18, 0], fb: [-20, 0] }]],
  fallen: [[0, { px: -12, py: 8, tb: -.3, hd: -.5, F: [-1, -.3, 0], B: [.8, .2, 0], ff: [16, 0], fb: [-22, 0] }], [.45, { px: 2, py: 66, tb: .15, hd: .25, F: [-.2, -.2, 0], w: -.2, ff: [22, 0], fb: [-34, 0] }], [1, { px: 14, py: 84, tb: .85, hd: .55, F: [-.7, -.2, 0], B: [-.6, -.2, 0], w: -.7, ff: [26, 0], fb: [-44, 0] }]],
  live(f, s, m) { const t = G.time; if (m === 'rest' || m === 'stun') { const b = Math.sin(t * 4.4); return { tb: b * .04, hd: b * .03, py: b * 2.5 }; } if (/^w/.test(m)) return { F: [Math.sin(t * 38) * .02 * (f.q || 0), 0, 0] }; if (m === 'roar') return { hd: Math.sin(t * 44) * .03 }; },
}; }

// The Unborn has no bones in twelve arms: a wave runs through each from root to tip, and its eye never leaves you.
BOSSACT.unborn = {
  room: { from: 1, hi: '#ffffff', mid: '#f2ccd0', low: '#a45c6e', rim: '#ffd6d6', a: .5 },
  wash: .25, idle: {}, turn: f => f.m === 'roll' ? (f.rollA || 0) * (f.dir || 1) : 0,
  aim: [[0, { px: -4, tb: -.06 }], [1, { px: -12, py: -4, tb: -.1 }]],
  fire: [[0, { px: -26, tb: -.16 }], [1, { px: -16, tb: -.1 }]],
  squint: [[0, {}], [1, { px: -6, py: 8, tb: .08 }]],
  rest: [[0, { py: 14, tb: .1 }], [1, { py: 3, tb: .03 }]],
  stun: { py: 26, tb: .2 }, roar: [[0, { py: 14 }], [.3, { py: -10, tb: -.1 }], [1, { py: -10, tb: -.12 }]], fallen: [[0, { py: 0, tb: -.2 }], [1, { py: 40, tb: .3 }]],
  bend(f, s, i, j, a, cur, t) {
    const m = f.down ? 'fallen' : f.m, L = s.L ? s.L[1] : [0, 0], d = clamp((-Math.sin(a) * L[0] + Math.cos(a) * L[1]) / 150, -.5, .5) * (.3 + j * .35), w = Math.sin(t * (m === 'roar' ? 9 : 1.9 + i % 3 * .25) - j * .85 + i * 1.9) * (.05 + j * .06), k = s['k' + i] || (s['k' + i] = [0, 0]); let curl = 0, limp = 0;
    if (m === 'squint' || m === 'roll') curl = .55; else if (m === 'aim') curl = j ? -.3 : -.05; else if (m === 'fire') curl = -.36; else if (m === 'roar') curl = -.42; else if (m === 'stun' || m === 'fallen') limp = .38; else if (m === 'rest') limp = .14;
    if (!j) { const e = 1 - Math.exp(-(m === 'fire' || m === 'roll' ? .22 : .09)); k[0] += (curl - k[0]) * e; k[1] += (limp - k[1]) * e; }
    if (i === 2) return j ? w * .3 : 0; return w + d + k[0] * cur * (j ? 1 : .35) + Math.sin(PI / 2 - a) * k[1] * (j ? 1 : .5) + (m === 'fire' ? Math.sin(t * 40 + i + j) * .025 : 0);
  },
  show(n, f, s) { const shut = /^(squint|roll)$/.test(f.m) || f.down || f.flash > 0 || (G.time + 1.3) % 4.4 < .11; return n === 'shut' ? shut : n === 'ball' || n === 'pupil' || n === 'spark' ? !shut : true; },
  place(n, f, s, R, S) { const t = G.time, b = 1 + Math.sin(t * 2.3) * .012; if (n !== 'pupil') return [0, 0, 0, b, 2 - b]; const h = G.hero || f, x = (h.x - f.x) * (f.dir || 1), y = h.y - 50 - (f.y + S.P[1]), d = Math.hypot(x, y) || 1, q = Math.min(1, d / 160); s.ex = damp(s.ex || 0, x / d * 11 * q, 9, 1 / 60); s.ey = damp(s.ey || 0, y / d * 11 * q, 9, 1 / 60); s.es = damp(s.es || 1, f.m === 'aim' ? .62 : f.m === 'fire' ? .5 : f.m === 'roar' ? .45 : 1, 8, 1 / 60); return [s.ex, s.ey, 0, s.es, lerp(1, s.es, .55)]; },
};

// Thalassa prays while she floats; to sing she opens her arms and conducts the water.
{ const pray = { F: [-.35, -1.75, 0], B: [-.45, -1.65, 0] };
BOSSACT.thalassa = {
  room: { from: 1, hi: '#f6fcff', mid: '#d0e5ef', low: '#7ba7be', rim: '#e8fdff' },
  wash: .45, line: 1.8, stiff: .7,
  loose: (v, S) => clamp((v[1] - S.P[1] + 40) / 130, 0, 1) * .8 + clamp((S.P[0] - 40 - v[0]) / 80, 0, .6),
  idle: { ...pray, tb: .04, hd: .06 },
  wSing: [[0, { ...pray, tb: .1, hd: .15 }], [.45, { py: 8, tb: .2, hd: .25, F: [-.2, -1.9, 0], B: [-.3, -1.8, 0] }], [1, { py: -8, tb: -.2, hd: -.3, F: [1.35, .35, 0], B: [-1.95, -.5, 0] }]],
  sing: [[0, { py: -10, tb: -.24, hd: -.38, F: [1.5, .3, 0], B: [-2.05, -.35, 0] }], [.5, { py: -4, tb: -.16, hd: -.28, F: [1.2, .45, 0], B: [-1.65, -.55, 0] }], [1, { py: -10, tb: -.24, hd: -.38, F: [1.5, .3, 0], B: [-2.05, -.35, 0] }]],
  wDive: { px: -14, py: -14, tb: -.3, hd: .1, F: [1.2, .5, 0], B: [.8, .4, 0] },
  dive: { px: 12, tb: .72, hd: -.4, F: [-1.75, -.1, 0], B: [-1.85, -.15, 0] },
  rest: [[0, { py: 16, tb: .24, hd: .3, F: [.1, -.25, 0], B: [-.1, -.3, 0] }], [.7, { py: 12, tb: .18, hd: .22, F: [0, -.4, 0], B: [-.1, -.45, 0] }], [1, { ...pray, py: 4, tb: .08, hd: .1 }]],
  stun: { py: 26, tb: .4, hd: .4, F: [-.1, -.2, 0], B: [-.35, -.2, 0] },
  roar: [[0, { py: 14, tb: .3, hd: .35, F: [-.5, -2, 0], B: [-.6, -1.9, 0] }], [.3, { py: -14, tb: -.32, hd: -.42, F: [1.75, .3, 0], B: [-2.3, -.3, 0] }], [1, { py: -14, tb: -.34, hd: -.45, F: [1.85, .3, 0], B: [-2.4, -.3, 0] }]],
  fallen: [[0, { py: -8, tb: -.35, hd: -.45, F: [-1.6, -.4, 0], B: [-2, -.3, 0] }], [.5, { py: 20, tb: .2, hd: .2, F: [-.6, -.6, 0], B: [-.8, -.5, 0] }], [1, { py: 46, tb: .55, hd: .5, F: [-.4, -.2, 0], B: [-.7, -.2, 0] }]],
  live(f, s, m) { const t = G.time, a = Math.sin(t * 1.5), o = { py: a * 4 }; if (m === 'sing') { const b = Math.sin(t * 5.2), c = Math.sin(t * 5.2 - .9); return { py: a * 4, F: [b * .16, c * .28, 0], B: [-b * .16, -c * .28, 0], hd: b * .05 }; } if (m === 'roar') return { hd: Math.sin(t * 42) * .03 }; if (m === 'stun') return { tb: Math.sin(t * 4) * .03 }; return { ...o, F: [a * .03, Math.sin(t * 1.5 - .7) * .05, 0], B: [a * .03, Math.sin(t * 1.5 - .9) * .05, 0] }; },
  place(n, f, s, R, S) { if (n === 'halo') return [Math.sin(G.time * 1.3) * 2 - (s.L ? s.L[0][0] * .1 : 0), Math.sin(G.time * 1.5 - .8) * 3, Math.sin(G.time * 1.1) * .05, 1, 1]; return [0, 0, s.c.hd - R.bend * .3 + Math.sin(G.time * 1.5 - .5) * .02, 1, 1]; },
}; }
