'use strict';
// ---------- ALIVE: a painted creature moved by its own bones ----------
// LIVEART[name] (art/char/live.js, made by tools/packlive.py) = { src, w, h (picture), H (height in the world), foot: [x, y], kind, bones, grid, has }.
// A bone is { r: role, a: [x, y] (joint), b: [x, y] (tip), w: thickness, up: index of the bone it hangs on, ph: its place in the step }, all in tenths of the picture.
// Roles: leg, arm (strikes), arm2 (the other one), head, jaw, tail, wing, cloth. Whatever no bone holds follows the body, and hangs loose the further it is from it.
const Alive = {
  A: window.LIVEART || {}, NX: 15, NY: 15,
  load() { for (const [n, S] of Object.entries(this.A)) { S.name = n; const im = S.im = new Image(); im.onerror = () => { S.bad = true; }; im.src = 'art/char/live/' + n + '.webp?v=' + (S.v || 1); } },
  art(n) { const S = !this.off && this.A[n]; return S && !S.bad && S.im && S.im.complete && S.im.naturalWidth ? S : null; },
  // resting place of every corner of the net, and how much each bone holds it
  setup(S) {
    const k = S.H / S.h, V = [], s = [], U = (x, y) => [(x / 10 * S.w - S.foot[0]) * k, (y / 10 * S.h - S.foot[1]) * k], B = (S.bones || this.BONES[S.kind] || []).map(b => ({ ...b, A: U(...b.a), B: U(...b.b), W: (b.w || 1.2) / 10 * S.H }));
    for (let j = 0; j <= S.ny; j++) for (let i = 0; i <= S.nx; i++) { const x = i / S.nx * S.w, y = j / S.ny * S.h; s.push([x, y]); V.push([(x - S.foot[0]) * k, (y - S.foot[1]) * k]); }
    const M = V.map(v => { const m = B.map(b => { const dx = b.B[0] - b.A[0], dy = b.B[1] - b.A[1], L = dx * dx + dy * dy || 1, q = ((v[0] - b.A[0]) * dx + (v[1] - b.A[1]) * dy) / L, c = clamp(q, 0, 1), d = Math.hypot(v[0] - b.A[0] - dx * c, v[1] - b.A[1] - dy * c), e = clamp(1.6 - d / b.W * 1.15, 0, 1), z = clamp((q + .12) / .34, 0, 1); return e * e * (3 - 2 * e) * z * z * (3 - 2 * z); }); const t = m.reduce((a, b) => a + b, 0); return t > 1 ? m.map(q => q / t) : m; });
    const xs = V.map(v => v[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2, hw = (Math.max(...xs) - Math.min(...xs)) / 2 || 1; S.set = { V, s, B, M, mid, hw, loose: V.map((v, i) => { const h = clamp(Math.hypot((v[0] - mid) / hw, (v[1] / S.H + .5) * 1.4) - .45, 0, 1); return h * (1 - M[i].reduce((a, b) => a + b, 0) * .75); }) }; return S.set;
  },
  BONES: {
    biped: [{ r: 'leg', a: [4, 6.6], b: [3.8, 9.9], ph: 0 }, { r: 'leg', a: [6, 6.6], b: [6.2, 9.9], ph: PI }, { r: 'arm', a: [5.9, 3.3], b: [8.8, 4.8], w: 1.4 }, { r: 'head', a: [5.2, 2.2], b: [5.6, .5], w: 1.3 }],
    beast: [{ r: 'leg', a: [2.4, 6], b: [2, 9.8], ph: 0 }, { r: 'leg', a: [3.8, 6], b: [3.8, 9.8], ph: PI }, { r: 'leg', a: [6.3, 6], b: [6.3, 9.8], ph: PI * .9 }, { r: 'leg', a: [7.6, 6], b: [7.9, 9.8], ph: PI * 1.9 }, { r: 'head', a: [7.2, 4.2], b: [9.4, 3.4], w: 1.8 }, { r: 'tail', a: [2.2, 4.4], b: [.3, 3.4] }],
    crawl: [{ r: 'head', a: [7, 5.5], b: [9.4, 4.8], w: 2 }, { r: 'tail', a: [2.6, 6], b: [.4, 6.4], w: 1.6 }], float: [{ r: 'cloth', a: [5, 6], b: [5, 9.8], w: 2.6 }], root: [{ r: 'head', a: [5, 4.4], b: [5.6, 1], w: 2.4 }], hop: [], roll: [],
  },
  // the feeling of the moment, on springs: g winds up, a strikes, mv steps, hurt gives way
  feel(f) {
    const s = f._al || (f._al = { t: G.time, g: 0, a: 0, mv: 0, u: 0, v: 0, st: rnd(9), k: 0, lag: [0, 0], x: f.x, y: f.y, lx: 0, ly: 0 }), dt = clamp(G.time - s.t, 0, .1); if (!dt) return s; s.t = G.time; const m = f.m, wind = /^(wind|lift|rear|tip|cry|fold|swell|knock)/.test(m) ? .35 + .65 * (f.q || 0) : 0, atk = /^(atk|thrust|spin|dive|charge|lunge|air|roll|stab|snap|twirl|mid|spill|spew|stomp|swoop|slam|bite|grab|erupt|dash|hold|hook)/.test(m) ? 1 : 0, sp = Math.hypot(f.vx || 0, f.fly ? f.vy || 0 : 0), run = f.fly ? 1 : f.ground === false ? .3 : clamp(Math.abs(f.vx) / 60, 0, 1);
    const go = (k, to, r) => { s[k] += (to - s[k]) * (1 - Math.exp(-dt * r)); }; go('g', wind, 11); go('a', atk, atk ? 34 : 8); go('mv', run, 9); go('k', f.flash > 0 ? 1 : m === 'stun' ? .45 : 0, f.flash > 0 ? 40 : 8); s.st += dt * (f.fly ? 3.4 : 2.2 + Math.min(12, sp / (f.s.stride || 17))); s.spin = m === 'spin' || m === 'roll' ? (s.spin || 0) + dt * 15 : 0; if (f.type && f.s.roll) s.turn = (s.turn || 0) + (f.x - s.x) / (f.h * .5) * (f.dir || 1);
    // what hangs loose trails behind the body
    const X = clamp((f.x - s.x) * (f.dir || 1), -30, 30), Y = clamp(f.y - s.y, -30, 30); s.x = f.x; s.y = f.y; const n = Math.ceil(dt / .012), h = dt / n; for (const [p, q, d] of [['lx', 'u', X], ['ly', 'v', Y]]) { s[p] -= d; for (let i = 0; i < n; i++) { s[q] += (-s[p] * 90 - s[q] * 9) * h; s[p] += s[q] * h; } s[p] = clamp(s[p], -60, 60); } return s;
  },
  turnOf(b, s, f, K) { const t = G.time + (s.o || 0), S = Math.sin; switch (b.r) {
      case 'leg': return S(s.st + (b.ph || 0)) * .42 * s.mv * (1 - s.g * .7) * (b.k || 1) + s.g * (b.a[0] < 5 ? .1 : -.08) - s.a * (b.a[0] < 5 ? -.24 : .26);
      case 'arm': return (s.g * -1.05 + s.a * .62 + S(s.st + 1) * .1 * s.mv + S(t * 1.7) * .035) * (b.k || 1);
      case 'arm2': return (s.g * -.5 + s.a * .34 - S(s.st + 1) * .14 * s.mv + S(t * 1.7 + 1) * .035) * (b.k || 1);
      case 'head': return (S(t * 1.7 + .6) * .035 + S(s.st * 2) * .03 * s.mv - s.g * .2 + s.a * .2 - s.k * .3) * (b.k || 1);
      case 'jaw': return (s.g * .42 - s.a * .1 + Math.max(0, S(t * 1.3)) * .05) * (b.k || 1);
      case 'tail': return (S(t * 2.1 + (b.ph || 0)) * .16 + S(s.st) * .12 * s.mv + s.g * .3 - s.a * .35) * (b.k || 1);
      case 'wing': return (S((f.s.flap || 7) * t + (b.ph || 0)) * .34 - s.g * .5 + s.a * .4) * (b.k || 1);
      default: return (S(t * 1.6 + (b.ph || 0)) * .06 + clamp(s.lx * .012, -.4, .4)) * (b.k || 1); } },
  bend(S, f) {
    const Z = S.set || this.setup(S), s = this.feel(f), H = S.H, t = G.time, n = Z.B.length, R = []; for (let i = 0; i < n; i++) { const b = Z.B[i], q = this.turnOf(b, s, f, S.kind), c = Math.cos(q), d = Math.sin(q), [x, y] = b.A; let m = [c, d, -d, c, x - c * x + d * y, y - d * x - c * y]; const step = b.r === 'leg' ? -Math.max(0, Math.cos(s.st + (b.ph || 0))) * H * .045 * s.mv : 0; m[5] += step; if (b.str && f.L) m[4] += f.L * b.str; if (b.up !== undefined && R[b.up]) { const p = R[b.up]; m = [p[0] * m[0] + p[2] * m[1], p[1] * m[0] + p[3] * m[1], p[0] * m[2] + p[2] * m[3], p[1] * m[2] + p[3] * m[3], p[0] * m[4] + p[2] * m[5] + p[4], p[1] * m[4] + p[3] * m[5] + p[5]]; } R.push(m); }
    const crawl = S.kind === 'crawl', up = f.fly || S.kind === 'float', root = S.kind === 'root', legs = Z.B.some(b => b.r === 'leg'), bare = Z.B.some(b => b.r === 'arm') ? 1 : 1.55, bob = up ? 0 : legs ? -Math.abs(Math.sin(s.st)) * H * .018 * s.mv : 0, br = Math.sin(t * 1.9 + s.x * .001) * .009, lean = (-s.g * .15 + s.a * .24 + s.mv * .05 * (up ? 1.6 : 1) - s.k * .2) * (crawl ? .55 : root ? 1.5 : 1) * bare, sq = s.g * .1 - s.a * .05 + s.k * .05 - br, hop = S.kind === 'hop' && !f.ground ? clamp(-f.vy / 900, -.2, .25) : 0;
    return Z.V.map((v, i) => { let x = 0, y = 0, sum = 0; const M = Z.M[i]; for (let j = 0; j < n; j++) { const w = M[j]; if (w < .004) continue; const m = R[j]; x += w * (m[0] * v[0] + m[2] * v[1] + m[4]); y += w * (m[1] * v[0] + m[3] * v[1] + m[5]); sum += w; } x += v[0] * (1 - sum); y += v[1] * (1 - sum);
      const h = clamp(-y / H, 0, 1.2), L = Z.loose[i]; if (crawl) { const p = (v[0] - Z.mid) / Z.hw; y += Math.sin(s.st * .9 - p * 3.4) * H * .05 * (.25 + s.mv) * clamp(h * 1.6 + .15, 0, 1); x += Math.sin(s.st * .9 - p * 3.4 + 1) * H * .03 * s.mv + p * Z.hw * (s.a * .1 - s.g * .1); }
      if (up) { const q = clamp(y / H + 1, 0, 1); x += Math.sin(t * 2.2 - q * 3) * H * .035 * q * q - s.mv * q * q * clamp((f.vx || 0) * (f.dir || 1) / 260, -.6, .6) * H * .14; y += Math.sin(t * 1.8) * H * .012; }
      x += L * L * (s.lx * .8 + Math.sin(t * 2 + v[1] / H * 5) * H * .012); y += L * L * (s.ly * .55 + Math.sin(t * 1.7 + v[0] / H * 5) * H * .008);
      const ly = up ? h - .5 : h; x += lean * ly * H * (root ? ly : 1); x *= 1 + sq * .5 - hop * .6; if (up) y = -H * .5 + (y + H * .5) * (1 - sq); else y *= 1 - sq + hop; y += bob * clamp(h * 4, 0, 1); return [x + (s.a * .11 - s.g * .05) * H * bare * clamp(h * 1.6 + (up ? 1 : .1), 0, 1), up ? y : Math.min(y, Math.max(v[1], 0) + 1)]; });
  },
  tris(c, S, d) { const s = S.set.s, W = S.nx + 1; for (let j = 0; j < S.ny; j++) for (let i = 0; i < S.nx; i++) { if (S.has[j][i] !== '1') continue; const a = j * W + i, b = a + 1, e = a + W, g = e + 1; Doll.tri(c, S.im, s[a], s[b], s[e], d[a], d[b], d[e]); Doll.tri(c, S.im, s[b], s[g], s[e], d[b], d[g], d[e]); } },
  // what the old ones do besides moving their limbs: hang from the ceiling, walk on it, dig, throw a hook
  hung(c, f) {
    const S = this.art(f.type), n = f.type, d = f.dir || 1, go = () => this.draw(c, n, f, d); if (!S) return false; c.save();
    if (n === 'bough' && f.R) { const y0 = -f.R - 6, y1 = -S.H * .86; c.rotate(-(f.an || 0));
      for (let i = 0; i < 3; i++) { const p = []; for (let k = 0; k <= 10; k++) p.push([Math.sin(k * 1.1 + i * 2.1) * 6 * (1 - k / 14) + (i - 1) * 3 - S.H * .12 * k / 10, y0 + (y1 - y0) * k / 10]); ribbon(c, p, () => 3 - i * .5, i ? '#3a2a2c' : '#5a474a', '#140e14', 1.1); } }
    else if (n === 'uvula' && f.R) { const x0 = -(f.ox || 0), y0 = -f.R - 4, y1 = -S.H * .88, p = []; for (let k = 0; k <= 12; k++) { const q = k / 12; p.push([lerp(x0, 0, q * q) + Math.sin(k * .9 + G.time * 2) * 3 * Math.sin(q * PI), lerp(y0, y1, q)]); } ribbon(c, p, q => 8 - 3 * Math.sin((q || 0) * PI), '#d8c4c0', '#1a1016', 1.4); }
    else if (f.up) { c.translate(0, -f.s.h); c.scale(1, -1); }
    else if (f.sink || n === 'wallmaw') { const q = n === 'wallmaw' ? (1 - (f.u || 0)) * .62 : f.sink; c.beginPath(); c.rect(-S.H * 2, -S.H * 3, S.H * 4, S.H * 3 + 1); c.clip(); c.translate(0, q * S.H * 1.04); }
    go(); c.restore();
    if (f.hook) { const L = f.hook.L, a = f.hook.a, x0 = 30 * d, y0 = -74, x = x0 + d * Math.cos(a) * L, y = y0 + Math.sin(a) * L, N = Math.max(2, Math.round(L / 13)); c.save(); c.strokeStyle = '#140e14';
      for (let i = 0; i < N; i++) { const q = i / N, sag = Math.sin(q * PI) * 10; c.save(); c.translate(lerp(x0, x, q), lerp(y0, y, q) + sag); c.rotate(d * a + (i % 2 ? .3 : -.3)); c.beginPath(); c.ellipse(0, 0, 8, i % 2 ? 2 : 4, 0, 0, PI * 2); c.lineWidth = 4.6; c.strokeStyle = '#140e14'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#a89a98'; c.stroke(); c.restore(); }
      c.translate(x, y); c.scale(d, 1); c.rotate(a); const H = [[-8, 0], [12, -3], [24, 6], [20, 20], [6, 22], [-4, 12]]; line(c, H, '#140e14', 9); line(c, H, '#b8aca8', 4.4); c.restore(); }
    return true;
  },
  // drawn again twenty four times a second, like film; in between the last drawing is moved along
  draw(c, n, f, dir, o = {}) {
    const S = this.art(n); if (!S) return false; const w = Math.max(S.w / S.h, 1) * S.H * 1.05 + 30 + (f.L !== undefined ? 150 : 0), up = S.H * 1.6 + 20, dn = S.H * .6 + 10, K = f._ac || (f._ac = { cv: mkCanvas(Math.ceil(w * 2 * RS), Math.ceil((up + dn) * RS)), t: -9, key: '' }), key = f.m + (f.flash > 0 ? 1 : 0) + RS;
    if (K.key !== key || G.time - K.t > .04 || G.time < K.t) { K.t = G.time; K.key = key; const W = Math.ceil(w * 2 * RS), Q = Math.ceil((up + dn) * RS); if (K.cv.width !== W || K.cv.height !== Q) { K.cv.width = W; K.cv.height = Q; } const k = K.cv.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, W, Q); k.setTransform(RS, 0, 0, RS, w * RS, up * RS); k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; const s = this.feel(f), turn = S.upright ? 0 : f.s.roll ? s.turn || 0 : f.s.whirl && s.spin ? s.spin : 0; if (turn) { k.translate(0, -S.H / 2); k.rotate(turn); k.translate(0, S.H / 2); } this.tris(k, S, this.bend(S, f)); if (f.flash > 0) { k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(168,14,44,.5)'; k.fillRect(0, 0, W, Q); k.globalCompositeOperation = 'source-over'; } }
    c.save(); c.scale(dir, 1); if (!NOGLOW && !o.bare) { const r = S.H * .62; c.save(); c.translate(0, -S.H * .5); c.scale(.8, 1); const g = c.createRadialGradient(0, 0, r * .1, 0, 0, r); g.addColorStop(0, 'rgba(26,16,38,.4)'); g.addColorStop(1, 'rgba(26,16,38,0)'); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); } c.drawImage(K.cv, -w, -up, K.cv.width / RS, K.cv.height / RS); c.restore(); return true;
  },
};
Alive.load();
{ const f0 = figure; figure = function (c, art, o) { const w = o && o.own; if (w && w.type && w.s && !Puppet.cap && Alive.art(w.type) && Alive.hung(c, w)) return; return f0.apply(this, arguments); }; }
