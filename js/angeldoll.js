'use strict';
// The Lycoris Angel as a jointed painting: gown and hair with springs, head, two arms with hanging sleeves, halo, blinking, six bending wings.
// Every pose (arms, lean, head, kneeling, wings) comes from the options her drawing code already gets: Angel.draw(c, o). Pieces: tools/angeldollparts.py
window.AngelDoll = (() => {
  const D = window.ANGELDOLL, K = .325, U = (x, y) => [(x - 726) * K, (y - 947) * K], im = {}, V = 8; if (!D) return null;
  for (const n of ['gown', 'arm', 'halo', 'lid']) { im[n] = new Image(); im[n].src = 'art/char/angel/doll-' + n + '.webp?v=' + V; }
  const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, rot = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
  const HIP = -150, NECK = U(712, 236), SH = U(712, 290), EL = U(752, 375), WR = U(828, 455), TIP = U(840, 520), HALO = U(692, 45), NN = 5;
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), an = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), L1 = len(SH, EL), L2 = len(EL, TIP), A1 = an(SH, EL), A2 = an(EL, TIP), REST = [an(SH, TIP), len(SH, TIP)];
  const verts = g => { const v = []; for (let j = 0; j <= g.ny; j++) for (let i = 0; i <= g.nx; i++) { const x = i / g.nx * g.w, y = j / g.ny * g.h; v.push({ s: [x, y], p: U(g.x + x, g.y + y) }); } return v; };
  const gown = verts(D.gown), arm = verts(D.arm), used = (g, f) => { const L = []; for (let j = 0; j < g.ny; j++) for (let i = 0; i < g.nx; i++) if (g.has[j][i] === '1') { const a = j * (g.nx + 1) + i; if (!f || f(a)) L.push(a); } return L; };
  // how much each spot of the gown is head, skirt (u, 0 at the hip to 1 at the hem) and loose cloth (l)
  const weigh = p => { const [x, y] = p, u = clamp((y - HIP) / -HIP, 0, 1.05), h = sm(-218, -240, y), out = x < 0 ? Math.max(0, -x - 34 - 34 * u) / 150 : Math.max(0, x - 30 - 34 * u) / 100, hang = y > -235 && x < -20 ? sm(-20, -46, x) * sm(-235, -150, y) * .3 : 0; return { x, y, u, h, l: clamp(u * u * .5 + out + hang, 0, 1) }; };
  for (const v of gown) v.w = weigh(v.p);
  for (const v of arm) { const c = [[SH, EL], [EL, WR], [WR, TIP]].map(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = clamp(((v.p[0] - a[0]) * dx + (v.p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1), z = [a[0] + dx * q, a[1] + dy * q]; return { z, d: len(z, v.p) }; }), m = Math.min(...c.map(q => q.d)); let s = 0; c.forEach(q => { q.w = 1 / ((q.d * q.d + 6) ** 2); s += q.w; }); c.forEach(q => q.w /= s); v.c = c; v.g = sm(8, 40, m); }
  const gCells = used(D.gown), aCells = used(D.arm), hCells = used(D.gown, a => gown[a].p[1] < -222 && Math.abs(gown[a].p[0] + 3) < 34);
  const spring = (q, to, k, z, dt) => { const w = Math.sqrt(k); q.v += (-(q.x - to) * k - 2 * z * w * q.v) * dt; q.x += q.v * dt; }, mk = x => ({ x, v: 0 }), mem = new WeakMap(), none = {};
  function state(key, o, lean, W) {
    let s = mem.get(key); const now = G.time; if (!s || now < s.t || now - s.t > .6) { s = { t: now, n: Array.from({ length: NN }, () => ({ x: mk(W.x), y: mk(W.y), a: mk(lean) })), lean: mk(lean), head: mk(o.head || 0), kn: mk(o.kn || 0), air: mk(o.air || 0), F: [mk(REST[0]), mk(REST[1])], B: [mk(REST[0] + .5), mk(REST[1] * .8)], w: {}, blink: now + rnd(1, 4), b: 0, gait: 0 }; mem.set(key, s); }
    let dt = Math.min(.06, now - s.t); s.t = now; if (dt <= 0) return s; const N = Math.ceil(dt / .009), h = dt / N, T = aims(o);
    for (const n of s.n) if (Math.abs(n.x.x - W.x) > 500 || Math.abs(n.y.x - W.y) > 500) { n.x = mk(W.x); n.y = mk(W.y); }
    for (let i = 0; i < N; i++) { s.n.forEach((n, j) => { const k = [900, 190, 95, 58, 38][j], z = [1, .62, .5, .44, .4][j]; spring(n.x, W.x, k, z, h); spring(n.y, W.y, k, z, h); spring(n.a, lean, k * 1.2, z, h); }); spring(s.lean, lean, 260, .72, h); spring(s.head, o.head || 0, 120, .7, h); spring(s.kn, o.kn || 0, 150, .8, h); spring(s.air, o.air || 0, 60, .9, h); s.F.forEach((q, j) => spring(q, T.F[j], 300, .58, h)); s.B.forEach((q, j) => spring(q, T.B[j], 260, .58, h)); }
    s.far = T.far ? .5 : (s.far || 0) - dt; s.dt = dt; if (now > s.blink) { s.blink = now + rnd(2.2, 5.5); s.b = .16; } s.b -= dt; return s;
  }
  // where the hands want to be: as angle and reach from the shoulder, so a raised arm travels in an arc
  function aims(o) {
    const polar = (q, sx, top) => { const x = q[0] - sx, y = q[1] + 195; let a = Math.atan2(y, x); if (a > PI * .8) a -= TAU; a = Math.max(a, top); const l = Math.hypot(x, y); return [a, a < .2 && l > 52 ? L1 + L2 - 1.5 : clamp(l, 40, REST[1] * 1.02)]; }, t = o.t || 0, idle = Math.sin(t * 1.5) * .03; let F = [REST[0] + idle, REST[1]], B = null;
    if (o.armF) F = polar(o.armF, 9.5, -.98); else if (o.wa !== undefined && o.wingFront) F = [lerp(-1.02, .62, clamp((o.wa + 1) / 4, 0, 1)), REST[1]]; else if ((o.lean || 0) > .4) F = [.35, REST[1]]; else if ((o.air || 0) > .3) { F = [REST[0] - .62 + Math.sin(t * 1.15) * .3, REST[1] * (.93 + Math.sin(t * 1.15 - .8) * .07)]; if (!o.armB) B = [REST[0] + .75 + Math.sin(t * 1.15 - 1.1) * .32, REST[1] * (.9 + Math.sin(t * 1.15 - 1.9) * .08)]; }
    if (o.armB) B = polar(o.armB, -9.5, -1.4); else if (o.wb !== undefined && o.wingFront) B = [F[0] + .5, REST[1] * .95]; return { F, B: B || [REST[0] - .1, REST[1] * .7], far: !!B };
  }
  const cells = (k, pic, g, v, d, L) => { const W = g.nx + 1; for (const a of L) { const b = a + 1, e = a + W, f = e + 1; Doll.tri(k, pic, v[a].s, v[b].s, v[e].s, d[a], d[b], d[e]); Doll.tri(k, pic, v[b].s, v[f].s, v[e].s, d[b], d[f], d[e]); } };
  let dark = null; const shade = () => { if (dark) return dark; const c = mkCanvas(D.arm.w, D.arm.h), k = c.getContext('2d'); k.drawImage(im.arm, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(92,74,140,.3)'; k.fillRect(0, 0, c.width, c.height); c.naturalWidth = c.width; c.naturalHeight = c.height; return dark = c; };
  // as she withers her wings lose their colour, the gown only a little: toned copies, made once per step
  const toned = new Map(); const tone = (pic, g) => { g = Math.round(clamp(g, 0, 1) * 8); if (!g) return pic; let m = toned.get(pic); if (!m) toned.set(pic, m = {}); if (m[g]) return m[g]; const c = mkCanvas(pic.naturalWidth, pic.naturalHeight), k = c.getContext('2d'); k.filter = `grayscale(${g / 8}) brightness(${1 - g / 8 * .28})`; k.drawImage(pic, 0, 0); c.naturalWidth = c.width; c.naturalHeight = c.height; return m[g] = c; };
  function paint(k, o, M, wings, key, W, scale) {
    const dc = o.decay || 0, pic = tone(im.gown, dc * .3), sleeve = tone(im.arm, dc * .3); for (const w of wings) w.dc = dc;
    const s = state(key, o, clamp(o.lean || 0, -1.3, 1.3), W), t = o.t || 0, dir = W.dir, kn = s.kn.x, air = clamp(s.air.x, 0, 1), dy0 = o.dy && !o.kn ? o.dy : kn * 58, LN = s.lean.x, br = Math.sin(t * 1.9), sp = clamp(Math.abs(W.vx) / 330, 0, 1.4), gait = Math.sin((W.run || 0) * TAU) * sp * (1 - air);
    const soft = (v, m) => m * Math.tanh(v / m), lag = s.n.map(n => [soft((n.x.x - W.x) * dir / scale, 62), soft((n.y.x - W.y) / scale, 50), n.a.x]), node = l => { const q = clamp(l, 0, 1) * (NN - 1), i = Math.min(NN - 2, q | 0), f = q - i, a = lag[i], b = lag[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
    const hd = s.head.x + Math.sin(t * 1.1) * .018 + air * Math.sin(t * 1.15 - .5) * .05 + LN * -.18, body = LN, wind = 1 + sp * .9 + air * .8;
    // one spot of the gown, from the painting to where it is now
    const place = w => { let { x, y, u, h, l } = w; if (h > 0) { const r = rot(x - NECK[0], y - NECK[1], hd * h); x = NECK[0] + r[0]; y = NECK[1] + r[1]; } const up = 1 - Math.min(1, u);
      if (u <= 0) y += (y - HIP) * br * .007 + dy0; else { y += dy0 * up; x *= (1 + kn * .3 * u) * (1 - air * .2 * u); y += air * u * u * 12; }
      const n = node(l), th = lerp(body, n[2] * lerp(1, .22 + .78 * air, u), Math.min(1, u * 1.4 + l * .5)), py = HIP + dy0, r = rot(x, y - py, th); x = r[0]; y = r[1] + py;
      const a = l * (3 + 8 * l) * wind, g = lerp(.35, 1, Math.max(air, 1 - u)); x += Math.sin(t * 2.1 - l * 5.2 + w.y * .018) * a * .8 + gait * 7 * u * (1 - l * .5); y += (Math.sin(t * 1.7 - l * 6 + w.x * .02) * a * .8 - Math.abs(gait) * 3 * (1 - u)) * g;
      const q = l * lerp(.75, 1, l); return [x + n[0] * q, y + n[1] * q * g]; };
    const P = gown.map(v => place(v.w)), sh = place(weigh(SH));
    const limb = (S, q, pic, side) => { const L = clamp(q[1].x, Math.abs(L1 - L2) + 3, L1 + L2 - .3), a = q[0].x, c1 = clamp((L1 * L1 + L * L - L2 * L2) / (2 * L1 * L), -1, 1), f1 = a + Math.acos(c1), E = [S[0] + Math.cos(f1 + LN) * L1, S[1] + Math.sin(f1 + LN) * L1], T = [S[0] + Math.cos(a + LN) * L, S[1] + Math.sin(a + LN) * L], f2 = an(E, T), r1 = f1 + LN - A1; let r2 = f2 - A2; while (r2 > PI) r2 -= TAU; while (r2 < -PI * 1.3) r2 += TAU; const lift = clamp((REST[0] - a) / 1.6, 0, 1), w0 = rot(WR[0] - EL[0], WR[1] - EL[1], r2), Wr = [E[0] + w0[0], E[1] + w0[1]], r3 = r2 + lift * -.5, J = [[SH, S, r1], [EL, E, r2], [WR, Wr, r3]], n = node(.55);
      const d = arm.map(v => { let X = 0, Y = 0; v.c.forEach((c, i) => { const [o0, o1, r] = J[i], z = rot(c.z[0] - o0[0], c.z[1] - o0[1], r), e = rot(v.p[0] - c.z[0], v.p[1] - c.z[1], lerp(r, clamp(r, -2.4, 2.4) * .2, v.g)); X += c.w * (o1[0] + z[0] + e[0]); Y += c.w * (o1[1] + z[1] + e[1]); }); const g = v.g; return [X + n[0] * g * .75 + Math.sin(t * 2 + v.p[1] * .03 + side) * 2.4 * g, Y + n[1] * g * .6 + Math.sin(t * 1.6 + v.p[0] * .04 + side) * 1.8 * g]; }); cells(k, pic, D.arm, arm, d, aCells); };
    const front = [], W0 = []; for (const w of wings) (w.hi && Math.cos(w.axis) > .3 ? front : W0).push(w);
    const wing = w => { k.save(); k.transform(...inv(M)); wingDraw(k, s, w); k.restore(); };
    k.save(); k.transform(...M);
    if (s.far > 0) limb([sh[0] + 8, sh[1] + 1], s.B, shade(), 2);
    for (const w of W0) if (w.far) wing(w); for (const w of W0) if (!w.far) wing(w);
    if (!o.noHalo) { const c = place({ ...weigh([HALO[0], -262]), x: HALO[0], y: HALO[1] }), g = D.halo, n = node(.3), z = .9 + .1 * (o.crown === undefined ? 1 : o.crown); k.save(); k.translate(c[0] + n[0] * .5, c[1] + n[1] * .5 + Math.sin(t * 1.6) * 2.4); k.rotate(LN * .8 + hd * .7 + Math.sin(t * .9) * .05); k.scale(z, z * (1 + Math.sin(t * 1.3) * .05)); const a = U(g.x, g.y); k.drawImage(im.halo, a[0] - HALO[0], a[1] - HALO[1], g.w * K, g.h * K); k.restore(); }
    cells(k, pic, D.gown, gown, P, gCells);
    if (front.length) { for (const w of front) wing(w); cells(k, pic, D.gown, gown, P, hCells); }
    if (s.b > 0 || (o.eye !== undefined && o.eye < .4)) { const f = (x, y) => place(weigh(U(x, y))), a = f(700, 140), b = f(760, 140), c = f(700, 200); k.save(); k.transform((b[0] - a[0]) / 60, (b[1] - a[1]) / 60, (c[0] - a[0]) / 60, (c[1] - a[1]) / 60, a[0], a[1]); k.drawImage(im.lid, 0, 0); k.restore(); }
    limb(sh, s.F, sleeve, 0); k.restore();
  }
  const inv = m => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
  // a wing follows its aim a moment late and its long feathers later still
  function wingDraw(k, s, w) {
    const id = w.far + '|' + w.seed + '|' + w.mir, z = (window.WINGPOSE ? null : s.w[id]) || (s.w[id] = { a: w.axis, s: w.spread, v: 0, b: 0, t: s.t }), dt = Math.min(.06, s.t - z.t); if (dt > 0) { z.t = s.t; const a0 = z.a, r = 1 - Math.exp(-dt * 26); z.a += (w.axis - z.a) * r; z.s += (w.spread - z.s) * (1 - Math.exp(-dt * 14)); z.v = (z.a - a0) / dt; z.b += (clamp(-z.v * .055, -.75, .75) - z.b) * (1 - Math.exp(-dt * 15)); }
    const S = w.size * lerp(.62, 1, z.s) / 440, h = w.far ? 2 : 0, idle = Math.sin(w.t * 1.3 + w.seed) * .03, f = lerp(.42, 1, z.s); k.save(); k.transform(...w.M); k.translate(w.rx, w.ry); k.rotate(z.a + idle * w.mir); k.scale(S, S * w.mir * f);
    for (const [q, off, m] of [[h, idle * 1.6 + .02 + (1 - z.s) * .1, 1.25], [h + 1, 0, 1]]) { const pic = tone(Puppet.wingIm[q], w.dc || 0), IW = pic.naturalWidth, IH = pic.naturalHeight, bend = (z.b * m * w.mir + Math.sin(w.t * 2.3 + w.seed * 1.7 - q) * .035), pt = (x, y) => { const X = x - 60, Y = y - 230, u = clamp(X / 440, 0, 1.2), a = off + bend * u * Math.sqrt(u); return rot(X, Y, a); };
      const nx = 7, ny = 3, g = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) g.push([[i / nx * IW, j / ny * IH], pt(i / nx * IW, j / ny * IH)]); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = g[j * (nx + 1) + i], b = g[j * (nx + 1) + i + 1], c = g[(j + 1) * (nx + 1) + i], e = g[(j + 1) * (nx + 1) + i + 1]; Doll.tri(k, pic, a[0], b[0], c[0], a[1], b[1], c[1]); Doll.tri(k, pic, b[0], e[0], c[0], b[1], e[1], c[1]); } }
    k.restore();
  }
  // she stands in the light of the place: bright towards the moon, violet in the shade, a lit rim and an ink outline round the whole shape
  let S2 = null; const lit = (T, w, H, dir, me, hx, hy, soft) => {
    if (!S2) S2 = mkCanvas(T.width, T.height); if (S2.width < T.width || S2.height < T.height) { S2.width = T.width; S2.height = T.height; } const q = S2.getContext('2d'), k = T.getContext('2d'), u = RS, A = soft || (me ? .7 : 1);
    const shape = fill => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.drawImage(T, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = fill; q.fillRect(0, 0, S2.width, S2.height); };
    const g = q.createRadialGradient(hx + dir * 46 * u, hy - 60 * u, 10 * u, hx, hy + 20 * u, (me ? 190 : 330) * u); g.addColorStop(0, '#fff3f8'); g.addColorStop(.3, '#efd6f6'); g.addColorStop(.62, me ? '#c3a6e6' : '#a686d6'); g.addColorStop(1, me ? '#9a7fd0' : '#6d52ab');
    shape(g); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'multiply'; k.globalAlpha = A; k.drawImage(S2, 0, 0);
    shape('#ffc6ea'); q.globalCompositeOperation = 'destination-out'; q.drawImage(T, -dir * 1.7 * u, 1.9 * u); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = .8 * A; k.drawImage(S2, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; shape('#120720');
  };
  return {
    im, ok() { return Object.values(im).every(i => i.complete && i.naturalWidth) && Puppet.wingOk(); },
    now(c, n, art, o, dir) {
      let got = null; const wings = [], w0 = Angel.wing, s0 = Angel.wings, d0 = Angel.draw; let hi = false;
      Angel.draw = function (c2, q) { const m = c2.getTransform(); got = { o: q, M: [m.a, m.b, m.c, m.d, m.e, m.f] }; return Angel.rig.call(this, c2, q); }; Angel.wings = function (c2, r, sp, q, which) { hi = which === 'high'; return s0.apply(this, arguments); };
      Angel.wing = function (c2, rx, ry, axis, spread, size, mir, q, seed = 0, far = false) { const m = c2.getTransform(); wings.push({ M: [m.a, m.b, m.c, m.d, m.e, m.f], rx, ry, axis, spread, size, mir, seed, far, hi, t: q.t || 0 }); };
      try { Puppet.run(art, dir); } finally { Angel.wing = w0; Angel.wings = s0; Angel.draw = d0; } if (!got) return false;
      const f = o.own, h = f || G.hero || none, me = !f, W = { x: h.x || 0, y: h.y || 0, vx: h.vx || 0, dir: (f ? f.dir : h.dir) || 1, run: me ? h.run : 0 }, scale = me ? .58 : Math.hypot(got.M[0], got.M[1]) || 1;
      c.save(); c.scale(dir, 1); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const own = true;
      if (!own) paint(c, got.o, got.M, wings, h, W, scale); else { const e = 1.45, w = Math.ceil(o.w * 2 * e * RS), H = Math.ceil((o.up + o.down) * e * RS); let T = this.tmp || (this.tmp = mkCanvas(w, H)); if (T.width < w || T.height < H) { T.width = Math.max(w, T.width); T.height = Math.max(H, T.height); } const k = T.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, T.width, T.height); k.setTransform(RS, 0, 0, RS, o.w * e * RS, o.up * e * RS); k.imageSmoothingQuality = 'high'; paint(k, got.o, got.M, wings, h, W, scale); lit(T, w, H, dir, me, o.w * e * RS, (o.up * e - 170 * scale) * RS, o.soft);
        if (o.flash) { k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = .4; k.fillStyle = o.flash; k.fillRect(0, 0, T.width, T.height); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; }
        const X = -o.w * e, Y = -o.up * e, TW = T.width / RS, TH = T.height / RS; if (!me && !(got.o.decay > .6)) { const gl = c.createRadialGradient(0, -170, 20, 0, -170, 300); gl.addColorStop(0, 'rgba(196,120,255,.34)'); gl.addColorStop(.5, 'rgba(130,60,210,.16)'); gl.addColorStop(1, 'rgba(90,30,160,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = gl; c.fillRect(-300, -470, 600, 600); c.restore(); }
        const L = me ? .9 : 1.5; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) c.drawImage(S2, X + i * L, Y + j * L, S2.width / RS, S2.height / RS);
        c.drawImage(T, X, Y, TW, TH); }
      c.restore(); return true;
    },
  };
})();
// she has no other look: while her pictures load she is simply not there yet
if (window.AngelDoll) { const d0 = Puppet.draw, a0 = Puppet.art, me = {}; Puppet.sets.angel = Puppet.sets['angel@bare'] = me; Puppet.art = function (n) { return /^angel(@bare)?$/.test(n) ? me : a0.call(this, n); }; Puppet.draw = function (c, n, art, o, dir) { if (/^angel(@bare)?$/.test(n)) { if (AngelDoll.ok()) AngelDoll.now(c, n, art, o, dir); return true; } return d0.apply(this, arguments); }; }
// Her painted model for any scene that is not her own fight: feet at 0,0, facing right, boss size (scale the context). look = the options of Angel.draw, own = {x, y, vx, dir}, kept by the caller so hair and gown can swing
// Painted at the size she is shown in (size = that scale) and about 30 times a second; her place on the screen still moves every frame.
if (window.AngelDoll) AngelDoll.show = function (c, look, own, flash, size = 1) {
  if (!AngelDoll.ok()) return; const W = 900, H = 640, k = size * RS, w = Math.ceil(W * k), h = Math.ceil(H * k); let P = own.pic; if (!P || P.width !== w || P.height !== h) { P = own.pic = mkCanvas(w, h); own.picT = -1; }
  if (Math.abs(G.time - own.picT) > .03) { own.picT = G.time; const q = P.getContext('2d'), rs = RS; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, h); q.setTransform(k, 0, 0, k, W / 2 * k, 500 * k); RS = Math.max(.6, k * 1.1); let good; try { good = AngelDoll.now(q, 'angel', d => Angel.draw(d, look), { own, w: 285, up: 320, down: 80, flash, soft: own.soft }, 1); } finally { RS = rs; } if (!good) return; }
  c.drawImage(P, -W / 2, -500, W, H);
};
Angel.draw = function (c, look) { const own = look.own || this.own0 || (this.own0 = { x: 0, y: 0, vx: 0, dir: 1 }); own.picT = -1; AngelDoll.show(c, look, own, null, 1); }; // give look.own when she moves or two of her are on screen
