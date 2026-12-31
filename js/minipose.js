'use strict';
// ---------- how the mini bosses move (2026-12-25) ----------
// Poses are written once, as real directions in degrees (0 = straight ahead, 90 = down, -90 = up, 180 = behind): arm = [upper arm, forearm, weapon].
// Every boss was painted in his own stance, so MiniPose turns those directions into turns of his own joints.
const MiniPose = {
  A: {
    wSweep: [[0, {}], [.7, { px: -16, py: 8, tb: -.18, hd: .12, F: [140, 165, 195], B: [40, 10], fb: [-18, 0] }], [1, { px: -20, py: 10, tb: -.22, hd: .14, F: [148, 175, 210], B: [35, 5], fb: [-20, 0] }]],
    sweep: [[0, { px: 22, py: 14, tb: .3, hd: -.18, F: [50, 20, 25], B: [140, 160], ff: [32, 0], fb: [-14, 0] }], [1, { px: 26, py: 18, tb: .36, hd: -.2, F: [15, -15, -40], B: [150, 165], ff: [34, 0], fb: [-14, 0] }]],
    wFan: [[0, {}], [1, { px: -8, py: 22, tb: .26, hd: -.1, F: [85, 60, 75], B: [120, 80], fb: [-20, 0] }]],
    fan: [[0, { px: 16, py: 2, tb: -.08, F: [-20, -45, -45], B: [130, 150], ff: [26, 0] }], [1, { px: 18, py: -4, tb: -.2, hd: -.1, F: [-60, -85, -105], B: [140, 150], ff: [28, 0] }]],
    wThrust: [[0, {}], [1, { px: -24, py: 14, tb: -.08, hd: .08, F: [135, 25, 2], B: [40, 5], fb: [-26, 0] }]],
    thrust: [[0, { px: 32, py: 14, tb: .32, hd: -.24, F: [15, 4, 0], B: [140, 160], ff: [44, 0], fb: [-20, 0] }], [1, { px: 36, py: 16, tb: .34, hd: -.26, F: [10, 2, 0], B: [150, 165], ff: [44, 0], fb: [-20, 0] }]],
    wSlam: [[0, {}], [.7, { px: -10, py: -4, tb: -.2, hd: -.08, F: [-95, -115, -130], B: [-70, -100], fb: [-14, 0] }], [1, { px: -14, py: -6, tb: -.26, hd: -.1, F: [-105, -130, -150], B: [-80, -110], fb: [-16, 0] }]],
    slam: [[0, { px: 24, py: 24, tb: .44, hd: -.2, F: [40, 25, 30], B: [60, 40], ff: [34, 0], fb: [-12, 0] }], [1, { px: 26, py: 30, tb: .5, hd: -.2, F: [55, 40, 42], B: [70, 50], ff: [34, 0], fb: [-12, 0] }]],
    wRaise: [[0, {}], [.4, { py: 12, tb: .14, hd: .12, F: [95, 60, 0], B: [95, 60] }], [1, { py: -6, tb: -.18, hd: -.18, F: [-60, -80, -88], B: [-40, -70], ff: [10, 0] }]],
    raise: { py: -8, tb: -.2, hd: -.22, F: [-75, -88, -90], B: [-60, -80], ff: [10, 0] },
    wLeap: { py: 34, tb: .32, hd: -.1, F: [110, 80, 110], B: [120, 80] },
    air: { py: -4, tb: -.12, hd: .1, F: [-80, -100, -110], B: [150, 120], ff: [8, -16], fb: [-14, -8] },
    land: [[0, { py: 40, tb: .42, hd: -.1, F: [45, 35, 40], B: [70, 60], ff: [24, 0], fb: [-22, 0] }], [1, { py: 14, tb: .16, F: [70, 45, 30], B: [80, 60] }]],
    wCharge: { px: -18, py: 20, tb: .24, hd: -.2, F: [130, 40, 5], B: [60, 20], fb: [-28, 0] },
    charge: { px: 14, py: 12, tb: .4, hd: -.3, F: [30, 8, 0], B: [150, 170] },
    guard: { px: -6, py: 12, tb: .1, hd: .06, F: [35, -45, -72], B: [40, -30], fb: [-12, 0] },
    wToss: { px: -14, py: 8, tb: -.16, F: [95, 60, 40], B: [165, 150], fb: [-16, 0] },
    toss: [[0, { px: 18, tb: .22, F: [100, 60, 40], B: [-10, -25], ff: [24, 0] }], [1, { px: 20, tb: .28, F: [105, 65, 40], B: [15, 5], ff: [24, 0] }]],
    wPlay: { tb: -.06, hd: -.08, F: [60, -40, -60], B: [50, -20] },
    play: { py: -2, tb: .06, hd: .06, F: [45, -55, -50], B: [40, -40] },
    float: { py: -4, tb: -.1, hd: -.06, F: [120, 95, 70], B: [140, 110] },
    dive: { py: 6, tb: .34, hd: -.16, F: [35, 50, 62], B: [165, 175] },
    spin: { py: -4, tb: .05, F: [10, 0, -8], B: [170, 180] },
    vanish: { py: 8, tb: .16, hd: .24, F: [80, -20, -60], B: [80, -10] },
    rest: [[0, { px: 6, py: 18, tb: .24, hd: .2 }], [1, { py: 2, tb: .04 }]],
    stun: { px: -4, py: 34, tb: .4, hd: .34, F: [100, 80, 60], B: [105, 95] },
    roar: [[0, { py: 16, tb: .22, hd: .28 }], [.35, { py: -10, tb: -.22, hd: -.28, F: [125, 80, 50], B: [150, 110], ff: [12, 0] }], [1, { py: -10, tb: -.24, hd: -.3, F: [130, 85, 55], B: [155, 115], ff: [12, 0] }]],
    fallen: [[0, { px: -8, py: 4, tb: -.2, hd: -.28, F: [60, 40, 20], B: [120, 100] }], [.45, { px: 4, py: 38, tb: .28, hd: .3, F: [80, 60, 62], B: [90, 70] }], [1, { px: 6, py: 52, tb: .4, hd: .44, F: [85, 70, 74], B: [95, 85] }]],
  },
  // w: where the weapon points in the painting. B: how the far arm hangs at rest. own: his own way of doing something
  WHO: {
    abbess: { w: -59, B: [70, 40], gown: true, room: '#f8f2e8', own: { vigil: { tb: .08, hd: .12 } } },
    hangman: { w: -12, B: [95, 60], gown: true, room: '#f6e6e4' },
    ragpiper: { w: -87, B: [80, 20], gown: true, room: '#f8f0dc' },
    huntsman: { w: -38, B: [95, 60], gown: true, room: '#f8e8ea' },
    gearduchess: { w: 57, B: [60, -30], gown: true, room: '#f8eee0' },
    gatewarden: { w: 85, B: [55, 15], room: '#f2ecf2', own: { guard: { px: -4, py: 12, tb: .08, hd: .04, F: [120, 95, 60], B: [25, -5], fb: [-14, 0], ff: [8, 0] }, charge: { px: 14, py: 14, tb: .34, hd: -.2, F: [150, 130, 120], B: [10, -5] }, wCharge: { px: -18, py: 20, tb: .2, hd: -.12, F: [140, 120, 100], B: [40, 0], fb: [-28, 0] } } },
    midwife: { w: 146, B: [80, 40], gown: true, room: '#f8e8ec', own: { wSweep: [[0, {}], [1, { px: -20, py: 10, tb: -.22, hd: .14, F: [125, 150, 215], B: [35, 5], fb: [-20, 0] }]] } },
  },
  dirs(A, n) { const p = A.pieces.find(q => q.n === n); return p ? p.chain.slice(1).map((b, i) => Math.atan2((b[1] - p.chain[i][1]) * p.H, (b[0] - p.chain[i][0]) * p.W)) : [PI / 2, PI / 2, PI / 2]; },
  make(id) {
    const A = window.ACTORART && ACTORART[id], O = this.WHO[id]; if (!A || !O) return; const D = PI / 180, gF = this.dirs(A, 'armF'), gB = this.dirs(A, 'armB'), w0 = O.w * D;
    const turn = p => { const o = Object.assign({}, p), b = (p.tb || 0) * .85, set = (v, g) => { const u = v[0] * D - g[0], f = v[1] * D - g[1]; return [u - b, f - u, 0]; }; if (p.F) { o.F = set(p.F, gF); if (p.F[2] !== undefined) { let w = p.F[2] * D - w0 - (p.F[1] * D - gF[1]); while (w > 3.6) w -= TAU; while (w < -3.6) w += TAU; o.w = w; } } if (p.B || O.B) o.B = set(p.B || O.B, gB); return o; }, all = v => Array.isArray(v) ? v.map(([q, p]) => [q, turn(p)]) : turn(v);
    const T = { room: { from: 1, hi: '#fffdf8', mid: O.room, low: '#8d7f98', rim: '#efe6ff' }, line: 1.9, wash: O.wash || .3, gown: O.gown, gait: /^walk$/, loose: (v, S) => clamp((v[1] - S.P[1]) / -S.P[1], 0, 1) * .3 + clamp((Math.abs(v[0] - S.P[0]) - 40) / 80, 0, .5), idle: all({}), walk: all({ tb: .05 }), vigil: all({ tb: .06, hd: .1 }) };
    for (const [k, v] of Object.entries(Object.assign({}, this.A, O.own))) T[k] = all(v);
    T.live = (f, s, m) => { const t = G.time; if (m === 'walk' || m === 'idle' || m === 'vigil') return { F: [Math.sin(t * 1.5) * .04, Math.sin(t * 1.5 - .7) * .05, 0], B: [Math.sin(t * 1.4 + 1) * .06, Math.sin(t * 1.4 + .3) * .08, 0], hd: Math.sin(t * 1.1) * .03 }; if (m === 'raise' || m === 'roar') return { B: [Math.sin(t * 9) * .05, Math.sin(t * 9 - .8) * .07, 0] }; if (m === 'play') return { F: [0, Math.sin(t * 7) * .07, 0], hd: Math.sin(t * 3.5) * .06, tb: Math.sin(t * 1.75) * .05 }; if (m === 'stun') return { tb: Math.sin(t * 4) * .03, py: Math.sin(t * 4) * 2 }; };
    if (O.light) T.light = O.light; BOSSACT[id] = T;
  },
};
for (const id in MiniPose.WHO) MiniPose.make(id);
