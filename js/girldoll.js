'use strict';
// ---------- the girl as a jointed figure (2026-12-23): one painted picture of her body bent by her own skeleton, hair and cloth, with painted arms, legs, wings, halo and scythe laid on live ----------
// Needs art/char sheets part.* (tools/bakedoll.js, tools/paintdoll.py, tools/packdoll.py) and GIRLREST (art/char/girlrest.js): her pose in the painting, and which mesh cells hold paint.
// the outline of the scythe, for keeping it out of the floor: along the haft, towards the blade
const BLADE = [[13.3, 77], [32, 76], [50, 69], [65, 55], [75, 38], [76, 17], [71, 1], [62, -30], [-62, 0]];
const Doll = {
  NEED: ['body', 'sleeve', 'fore', 'leg', 'scythe', 'halo', 'wing', 'wingopen'],
  ready() { return typeof GIRLREST !== 'undefined' && this.NEED.every(n => Sprites.pose('part.' + n, 'idle')); },
  // white feathered wings, barely there: they open raised, beat once and spread
  angel(c, w, k, f) {
    const open = 1 - Math.pow(1 - clamp(f / .16, 0, 1), 3), up = f < .1 ? f / .1 : 0, q = clamp((f - .08) / .26, 0, 1), e = q * q * (3 - 2 * q), a = (f < .08 ? .5 * open : lerp(.5, -.42, e)) + .42 * Math.pow(clamp((f - .34) / .4, 0, 1), .7), s = GK * .78 * (.45 + .55 * open), g = c.globalAlpha; c.save(); c.globalAlpha = g * .6 * k;
    c.save(); c.translate((w[0] * 2 + 8) * GK, 0); c.scale(-1, 1); this.part(c, 'angelwing', w[0] * GK, (w[1] - 1) * GK, a + .06, s * .86, s * .86); c.restore(); this.part(c, 'angelwing', w[0] * GK, w[1] * GK, a, s, s); c.restore();
  },
  part(c, n, x, y, a, sx, sy, tint) { c.save(); c.translate(x, y); c.rotate(a); c.scale(sx, sy); Sprites.draw(c, 'part.' + n, 'idle', 0, 0, tint); c.restore(); },
  // one triangle of a picture, s = corners in the picture, d = where they go
  tri(c, im, s0, s1, s2, d0, d1, d2) {
    const ux = s1[0] - s0[0], uy = s1[1] - s0[1], vx = s2[0] - s0[0], vy = s2[1] - s0[1], D = ux * vy - vx * uy; if (!D) return; const px = d1[0] - d0[0], py = d1[1] - d0[1], qx = d2[0] - d0[0], qy = d2[1] - d0[1], a = (px * vy - qx * uy) / D, b = (py * vy - qy * uy) / D, e = (qx * ux - px * vx) / D, f = (qy * ux - py * vx) / D, mx = (d0[0] + d1[0] + d2[0]) / 3, my = (d0[1] + d1[1] + d2[1]) / 3;
    c.save(); c.beginPath(); for (const p of [d0, d1, d2]) { const x = p[0] - mx, y = p[1] - my, l = Math.hypot(x, y) || 1, k = 1 + .45 / l; c.lineTo(mx + x * k, my + y * k); } c.clip(); c.transform(a, b, e, f, d0[0] - a * s0[0] - e * s0[1], d0[1] - b * s0[0] - f * s0[1]);
    const x0 = Math.max(0, Math.min(s0[0], s1[0], s2[0]) - 4), y0 = Math.max(0, Math.min(s0[1], s1[1], s2[1]) - 4), w = Math.min(im.naturalWidth - x0, Math.max(s0[0], s1[0], s2[0]) + 4 - x0), h = Math.min(im.naturalHeight - y0, Math.max(s0[1], s1[1], s2[1]) + 4 - y0); c.drawImage(im, x0, y0, w, h, x0, y0, w, h); c.restore();
  },
  // how far strand cloth S has moved from its rest N, at u across the strands and k along them
  shift(S, N, u, k) { const f = clamp(u, 0, 1) * (N.length - 1), i = Math.min(N.length - 2, f | 0), m = f - i, g = (j => { const n = N[j].length - 1, q = clamp(k, 0, 1) * n, a = Math.min(n - 1, q | 0), t = q - a, d = z => [S[j][z][0] - N[j][z][0], S[j][z][1] - N[j][z][1]], A = d(a), B = d(a + 1); return [lerp(A[0], B[0], t), lerp(A[1], B[1], t)]; }), A = g(i), B = g(i + 1); return [lerp(A[0], B[0], m), lerp(A[1], B[1], m)]; },
  bend(h, P, R) {
    const Z = GIRLREST, L = q => q.p.map(p => [(p.x - h.x) * h.dir, p.y - h.y]), hair = h.hair.map(L), tails = h.tails.map(L), hip = [R.hip[0] * GK, R.hip[1] * GK], hd = [R.hd[0] * GK, R.hd[1] * GK], st = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, floor = h.ground === false ? 99 : -.4, lim = (d, m) => { const l = Math.hypot(d[0], d[1] *= .6), k = l > .01 ? m * Math.tanh(l / m) / l : 1; return [d[0] * k, d[1] * k]; };
    const lean = P.lean - Z.lean, cl = Math.cos(lean), sl = Math.sin(lean), ha = R.ha - Z.ha, ch = Math.cos(ha), sh = Math.sin(ha), br = Math.sin(G.time * 1.9) * .5, knee = clamp(Math.max(R.kF[0], R.kB[0]) * GK - Z.kF[0], 0, 10), back = clamp(-Math.min(R.fF[0], R.fB[0]) * GK - 14, 0, 7);
    return (x, y) => {
      let dx = x - Z.hip[0], dy = y - Z.hip[1], X = hip[0] + dx * cl - dy * sl, Y = hip[1] + dx * sl + dy * cl; const cloth = st(-30, -12, y); if (cloth > 0) { const d = lim(this.shift(tails, Z.tails, (x + 8) / 18, (y + 31) / 22), 5); X += d[0] * cloth * .8; Y += d[1] * cloth * .6; const fr = st(0, 9, x); X += (knee * fr - back * (1 - st(-9, 0, x))) * cloth; Y -= knee * .25 * fr * cloth; }
      const w = Math.max(st(-55, -62, y), st(9, 13, x) * st(-38, -46, y)); if (w > 0) { dx = x - Z.hd[0]; dy = y - Z.hd[1]; X = lerp(X, hd[0] + dx * ch - dy * sh, w); Y = lerp(Y, hd[1] + dx * sh + dy * ch, w); } if (y < -34) Y -= br * st(-34, -52, y);
      const v = st(...(Z.sway || [-3, -9]), x) * st(-74, -56, y); if (v > 0) { const d = lim(this.shift(hair, Z.hair, (-x - 3) / 14, (y + 80) / 52), 11); X += d[0] * v * .8; Y += d[1] * v * .7; }
      const o = st(-9, -40, x) * st(-80, -60, y); if (o > 0) { const q = G.time * 2.3 + x * .13, go = clamp(Math.abs(h.vx || 0) / 260, 0, 1); X -= o * go * 4; Y += o * (Math.sin(q) * (2.2 + go * 1.4) + Math.sin(q * 1.7 + 1) * .8 - clamp((h.vy || 0) * .012, -7, 11)); } // the long hair flows behind her, trails when she runs and lifts when she falls
      return [X, Math.min(floor, Y)];
    };
  },
  body(c, h, P, R) {
    const S = SPRITES['part.body'], bare = h.noEye && Sprites.pose('part.bodybare', 'idle'), im = bare ? bare.im : S.poses.idle.im, Z = GIRLREST, [nx, ny] = Z.grid, W = S.cell[0], H = S.cell[1], at = this.bend(h, P, R), s = [], d = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = [i / nx * W, j / ny * H]; s.push(p); d.push(at((p[0] - S.foot[0]) / S.px, (p[1] - S.foot[1]) / S.px)); }
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (Z.has[j][i] !== '1') continue; const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; this.tri(c, im, s[a], s[b], s[e], d[a], d[b], d[e]); this.tri(c, im, s[b], s[f], s[e], d[b], d[f], d[e]); } c.restore();
  },
  limb(c, n, a, b, len, thick, tint) { this.part(c, n, a[0] * GK, a[1] * GK, Math.atan2(b[1] - a[1], b[0] - a[0]), GK * Math.hypot(b[0] - a[0], b[1] - a[1]) / len, GK * thick, tint); },
  // where her hands are. g = the scythe itself; F and B = front and back arm: s shoulder, e elbow, h hand, on = the hand is closed round the haft
  hold(h, P, R, sF, sB, behind, eye) {
    const L = h.life && Math.abs(G.time - h.life.T) < .12 ? h.life : {}, ca = Math.cos(P.sa), sa = Math.sin(P.sa), g = R.grip.slice(), arm = (s, p, on) => this.arm(s, p, on);
    if (h.noScythe || h.state === 'dead') { const mv = (s, r, p) => [s[0] + p[0] - r[0], s[1] + p[1] - r[1]]; return { g, F: arm(sF, mv(sF, R.shF, R.hF)), B: arm(sB, mv(sB, R.shB, R.hB)) }; }
    // carried, the haft lies on her shoulder
    const t = G.time, dt = clamp(t - (h._ct === undefined ? t - 1 : h._ct), 0, 1); h._ct = t; h._carry = damp(h._carry || 0, behind && h.state !== 'atk' && h.state !== 'charge' ? 1 : 0, 22, dt); if (h._carry > .01) { const d = ((sF[0] - 1 - g[0]) * -sa + (sF[1] - 5.5 - g[1]) * ca) * h._carry; g[0] -= sa * d; g[1] += ca * d; }
    const at = u => [g[0] + u * ca, g[1] + u * sa], near = p => clamp((p[0] - g[0]) * ca + (p[1] - g[1]) * sa, -50, 30), far = (s, p) => Math.hypot(p[0] - s[0], p[1] - s[1]), pray = L.pray || 0;
    const free = [sB[0] + clamp(R.hB[0] - R.shB[0], -14, 14), sB[1] + Math.max(9, R.hB[1] - R.shB[1])];
    if (h._carry > .5) { const z = Math.abs(ca) > .2 ? near([sF[0] + 13, sF[1] - 5.5 + 13 * sa / (ca || .01)]) : near([sF[0] + 11, sF[1] + 4]), p = at(z); return { g, F: arm(sF, p, 1), B: arm(sB, free) }; } // one hand on the haft in front of her shoulder
    const u = near([sF[0] + 9, sF[1] + 7]), a = at(u), v = [u + 11, u - 11].filter(q => q > -52 && q < 32).sort((x, y) => far(sB, at(x)) - far(sB, at(y))).map(q => h.state === 'move' && h.ground ? u - 11 : q)[0], b = v === undefined ? free : at(clamp(v, -52, 32)), on = !L.one && far(sB, b) < 28 ? 1 : 0;
    if (pray > .05) return { g, F: arm(sF, [lerp(a[0], eye[0] + 3.5, pray), lerp(a[1], eye[1] + 4.5, pray)], pray < .3 ? 1 : 0), B: arm(sB, at(near([sB[0] + 17, sB[1] + 14])), 1) };
    return { g, F: arm(sF, a, 1), B: arm(sB, on ? b : free, on) };
  },
  // the scythe is heavy: the haft lies on her shoulder and the point of the blade rests on the floor behind her. The turn that puts the point on the floor is solved, so it stays down while her body moves
  drag(h, P, R, sF, L) {
    const p = [sF[0] - 1, sF[1] - 5.5], u = Math.min(L.slide, 11 - (52 + p[1]) * 1.35) /* the end of the haft stays above the floor */, A = 13.3 - u, m = Math.hypot(A, 77), d = L.drag, fit = Math.atan2(A, -77) + Math.acos(clamp((L.floor - p[1]) / m, -1, 1)); let to = fit > 0 ? fit - TAU : fit; to = lerp(to, L.airA, L.air);
    const tw = L.tw ? this.twirl(L.tq) : null; if (tw) to += (L.tw === 1 ? tw.a : Math.atan2(Math.sin(tw.a), Math.cos(tw.a))) * L.tw;
    let from = P.sa; if (d < 1) { while (from - to > PI) from -= TAU; while (from - to < -PI) from += TAU; } const sa = lerp(from, to, d), c = Math.cos(sa), s = Math.sin(sa), g = [lerp(R.grip[0], p[0] - c * u, d), lerp(R.grip[1], p[1] - s * u, d)]; let up = 0;
    if (tw) { up = tw.up * L.tw; const a0 = to - tw.a, near = tw.free * L.tw, r = [p[0] - Math.cos(a0) * u, p[1] - Math.sin(a0) * u], o = [sF[0] + 18.5, sF[1] - 18]; g[0] = lerp(g[0], lerp(r[0], o[0], up), near); g[1] = lerp(g[1], lerp(r[1], o[1], up), near); let low = -99; for (const [q, v] of BLADE) low = Math.max(low, q * s - v * c); g[1] = lerp(g[1], Math.min(g[1], L.floor - low), near); }
    h.tip = d > .9 && L.air < .1 && !(tw && tw.off) ? [(g[0] + 13.3 * c + 77 * s) * GK, (g[1] + 13.3 * s - 77 * c) * GK] : null; return { d, g, u, up, spin: tw ? tw.v * L.tw : 0, P: Object.assign({}, P, { sa, sf: lerp(P.sf, -1, d) }), R: Object.assign({}, R, { grip: g }) };
  },
  // both hands on the haft in front of her shoulder, pulling
  lean(K, sF, sB) { const c = Math.cos(K.P.sa), s = Math.sin(K.P.sa), at = u => [K.g[0] + u * c, K.g[1] + u * s]; const k = K.up, b = at(Math.max(-54, K.u - 11)), q = clamp(k * 1.7, 0, 1), e = q * q * (3 - 2 * q); /* wheeling: the front hand holds the middle, the other lets go and swings out */ return { g: K.g, F: this.arm(sF, at(lerp(Math.max(-54, K.u - 21), 0, k)), 1), B: this.arm(sB, [lerp(b[0], sB[0] - 16, e), lerp(b[1], sB[1] + 11, e)], e < .3 ? 1 : 0) }; },
  // q = 0..1 of the wheel: a = turn of the scythe, up = how high she holds it, off = the blade is off the floor, v = how fast it turns
  twirl(q) {
    const S = (a, b) => { const x = clamp((q - a) / (b - a), 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); }, x = clamp((q - .15) / .64, 0, 1), e = x * x * (1.85 - .85 * x), y = clamp((q - .79) / .15, 0, 1); // slow to lift, then its own weight takes it round and down
    return { a: -TAU * e + (y > 0 && y < 1 ? Math.sin(y * PI) * .055 * (1 - y) : 0), up: S(.12, .4) * (1 - S(.58, .79)), free: S(.1, .2) * (1 - S(.76, .8)), off: x > 0 && x < 1 || y > 0 && y < 1 && Math.sin(y * PI) * (1 - y) > .3, v: x > 0 && x < 1 ? x * (3.7 - 2.55 * x) : 0 };
  },
  arm(s, p, on) { let x = p[0] - s[0], y = p[1] - s[1], d = Math.hypot(x, y) || .01; const m = on ? 27 : 23; if (d > m) { x *= m / d; y *= m / d; d = m; } const k = Math.max(1, d / 23.4), l1 = 11.4 * k, l2 = 12 * k, q = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), a = Math.atan2(y, x), e = [1, -1].map(z => [s[0] + Math.cos(a + z * q) * l1, s[1] + Math.sin(a + z * q) * l1]); return { s, e: e[0][1] > e[1][1] ? e[0] : e[1], h: [s[0] + x, s[1] + y], on }; },
  // a small closed hand, its fingers over the haft
  fist(c, x, y, a, f) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(1, f < 0 ? -1 : 1); const cap = (q, y0, y1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(q, y0); c.lineTo(q + .25, y1); c.stroke(); }; c.lineCap = 'round';
    const F = [[-2.7, -1.9, 1.9], [-.9, -2.4, 2.4], [.9, -2.4, 2.3], [2.6, -1.8, 1.8]]; for (const q of F) cap(...q, 2.9, '#1a1018'); for (const q of F) cap(...q, 1.45, '#fff1ec'); for (const q of F) cap(q[0], q[2] - .5, q[2], 1.3, '#d9bfc2'); c.restore();
  },
  eyelid(c, bend, R, k, h) { // k = how far her eye is shut
    if (k < .08) return; const p = bend(-2, -71.3); c.save(); c.translate(p[0], p[1]); c.rotate(R.ha - GIRLREST.ha); c.scale(GK, GK); const q = 5.2 * k; c.beginPath(); c.ellipse(0, 0, 3.7, 2.9, 0, 0, TAU); c.clip(); c.fillStyle = '#f7ebe8'; c.fillRect(-5, -3.2, 10, q); c.strokeStyle = '#150e14'; c.lineWidth = .95; c.beginPath(); c.moveTo(-3.6, -3.2 + q - 1); c.quadraticCurveTo(0, -3.2 + q + 1, 3.6, -3.2 + q - 1.1); c.stroke(); c.restore();
  },
  draw(c, h, P, R) {
    const t = G.time, side = q => Math.abs(q) < .15 ? .15 * sgn(q) : q; let f2 = side(P.sf); const LF = h.life && Math.abs(G.time - h.life.T) < .12 ? h.life : {}; let behind = P.sx < 3 && !P.two && !(LF.guard > .5 && h.state === 'move' && h.ground) || h.state === 'dead'; const hf = Girl.amt(h, 'haloForm'), wf = Girl.amt(h, 'wingForm'), scy = () => h.noScythe || this.part(c, 'scythe', H.g[0] * GK, H.g[1] * GK, P.sa, 1, f2), DIM = 'rgba(38,30,46,.42)';
    if (LF.turn !== undefined && LF.turn !== 1 && !h.scene) c.scale(LF.turn, 1); const bend = this.bend(h, P, R), Q = GIRLREST.at, dot = q => bend(q[0], q[1]).map(v => v / GK), o = h.wingOpen === undefined ? clamp((h.wo || 0) + (LF.wing || 0), 0, 1) : clamp(h.wingOpen, 0, 1), b = (h.wingBeat === undefined ? h.wb || 0 : Math.sin(h.wingBeat) * .5) + Math.sin(t * 1.5) * .02, w = dot([-3, -55]), wing = (dx, dy, a, k, tint) => this.part(c, o < .5 ? 'wing' : 'wingopen', (w[0] + dx) * GK, (w[1] + dy) * GK, (o < .5 ? .62 + o * .7 : (o - 1) * 1.1) + b * .7 + a, GK * k * (o < .5 ? .74 : .64) * (.3 + .7 * wf), GK * k * (o < .5 ? .74 : .64) * (.3 + .7 * wf), tint); // folded and open meet half-way
    if (wf > 0) { const a = c.globalAlpha; c.globalAlpha = a * Math.min(1, wf * 1.6) * Math.max(0, 1 - 2 * (LF.faint || 0)); { c.save(); c.translate((w[0] * 2 + 8) * GK, 0); c.scale(-1, 1); wing(0, -1, .1, .84, 'rgba(18,0,12,.34)'); c.restore(); } wing(0, 0, 0, 1); /* one wing to each side of her */ c.globalAlpha = a; }
    if (LF.faint > .02 && Sprites.pose('part.angelwing', 'idle')) this.angel(c, w, LF.faint, LF.flip || 0); // the jump in the air: her own wings step aside for a white pair
    const K = LF.drag > .01 && !h.noScythe ? this.drag(h, P, R, dot(Q.shF), LF) : null; if (K) { P = K.P; R = K.R; f2 = side(P.sf); behind = K.d > .5; } else h.tip = null;
    const H = K && behind ? this.lean(K, dot(Q.shF), dot(Q.shB)) : this.hold(h, P, R, dot(Q.shF), dot(Q.shB), behind && !K, dot(Q.eye)); if (K && behind && K.spin > .5) { const a = c.globalAlpha; for (const i of [3, 2, 1]) { c.globalAlpha = a * (.24 - i * .055) * Math.min(1, K.spin - .5); this.part(c, 'scythe', H.g[0] * GK, H.g[1] * GK, P.sa + i * .05 * K.spin, 1, f2); } c.globalAlpha = a; } if (behind) scy(); // a soft smear behind the turning blade
    const arm = (A, tint) => { this.limb(c, 'sleeve', A.s, A.e, 11.4, .9, tint); this.limb(c, 'fore', A.e, A.h, A.on ? 10.4 : 12, .92, tint); }, fist = A => { if (A.on) this.fist(c, A.h[0] * GK, A.h[1] * GK, P.sa, f2); }, leg = (k, f, tint) => { const a = Math.atan2(f[1] - k[1], f[0] - k[0]) - PI / 2, q = clamp(a, -1.5, 1.5), z = 15.4 * .82; let x = f[0] + Math.sin(q) * z, y = f[1] + 1.4 - Math.cos(q) * z; const C = skirt, vx = x - C[0] / GK, vy = y - C[1] / GK, e = Math.hypot(vx / 6, vy / 6.5); /* the knee end always stays under the skirt */ if (e > 1) { x -= vx * (1 - 1 / e); const dy = vy * (1 - 1 / e); y -= h.ground === false ? dy : 0; } if (h.ground !== false) y = Math.min(y, 1 - Math.cos(q) * z); this.part(c, 'leg', x * GK, y * GK, q, GK * .82, GK * .82, tint); };
    const skirt = bend(0, -17); arm(H.B, DIM); leg(R.kB, R.fB, DIM); leg(R.kF, R.fF); this.body(c, h, P, R); this.eyelid(c, bend, R, LF.lid || 0, h);
    if (!h.noEye) { const N = bend(Q.eye[0], Q.eye[1]), bt = Math.pow(Math.max(0, Math.sin(t * 2.1)), 10), pu = Math.max(h.pulse, bt * .45, G.gaze), lk = h.look || [.3, 0]; c.save(); c.translate(N[0], N[1]); c.rotate(clamp(-h.vx * .0007 * h.dir, -.25, .25)); lit(c, d => drawEye(d, 0, 0, (3.7 + pu * .7) * GK, { lx: lk[0] * h.dir, ly: lk[1], dil: 1 - pu * .35, a: 0, lid: !G.gaze && t % 5.3 > 5.18 ? 1 : 0 })); c.restore(); } // the Devil's Eye is alive, so it is never a still picture
    if (!behind) scy(); if (!behind || K) fist(H.B); arm(H.F); fist(H.F); if (hf > 0) { const H = haloSpot(h, R), a = c.globalAlpha, k = GK * 1.22 * (.55 + .45 * hf); c.globalAlpha = a * Math.min(1, hf * 1.5); this.part(c, 'halo', H[0] * GK, H[1] * GK + 9.5 * k, R.ha * .8 - .13 + Math.sin(t * .9) * .03 + (1 - hf) * 2, k, k); c.globalAlpha = a; }
  },
};
{ const a0 = drawAuren; drawAuren = function (c, h, P, R) { if (!Doll.ready() || h.noEye && !Sprites.pose('part.bodybare', 'idle')) return a0.apply(this, arguments); Doll.draw(c, h, P, R); }; }
// her painted portrait in the menus, with the painted wings and halo behind her and the living Devil's Eye on her chest
{ const p0 = Portrait.draw, im = Portrait.painted = new Image(); im.src = 'art/char/portrait.webp?v=3';
  // the same face with both eyes dark, and with her eyes shut: only the strip across the eyes. The opening's close-up fades from one to the next
  const more = ['dark', 'shut'].map(k => { const i = new Image(); i.src = 'art/char/portrait-' + k + '.webp?v=2'; return i; }); Portrait.faces = () => [im, ...more].every(i => i.complete && i.naturalWidth) ? [im, ...more] : null;
  Portrait.eye = [471, 800, 50]; Portrait.draw = function (c, x, y, s, t, look = [0, 0]) {
    if (!im.complete || !im.naturalWidth || !Doll.ready()) return p0.apply(this, arguments); const b = Math.pow(Math.max(0, Math.sin(t * 2.1)), 8), [ex, ey, er] = this.eye, br = Math.sin(t * 1.3) * 2; c.save(); c.translate(x, y); c.scale(s, s); c.imageSmoothingQuality = 'high';
    for (const q of [-1, 1]) { c.save(); c.translate(500 + q * 90, 760); c.scale(-q, 1); Doll.part(c, 'wingopen', 0, 0, .34 + Math.sin(t * .9) * .02, 5, 5); c.restore(); } Doll.part(c, 'halo', 500, 128 + Math.sin(t * 1.1) * 4, -.06, 8, 8);
    c.drawImage(im, 0, br, this.w, this.h); drawEye(c, ex, ey + br, er * (1 + b * .03), { lx: look[0], ly: look[1], dil: 1 - b * .25, a: .5 + b * .4, lid: (t % 7.3) > 7.12 ? 1 : 0 }); c.restore();
  }; }
// wherever the old drawn scythe was used, the painted Blood Scythe is shown
{ const s0 = drawScythe; drawScythe = function (c, x, y, a, f = 1, heat = 0) { if (!Sprites.pose('part.scythe', 'idle')) return s0.apply(this, arguments); Doll.part(c, 'scythe', x, y, a, 1, f); }; }
