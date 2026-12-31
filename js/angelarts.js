'use strict';
// ---------- ANGELARTS: everything the playable Lycoris Angel does, and how it looks ----------
// Loaded after lycarts.js (shared hazards and brush) and before angel.js (which decides when). Adds to LycArts.
// Layers, back to front: dusk (the room dims), rays and flowers behind her, the figure, slashes, spray (feathers and petals), sparks on what was hit.
(() => {
  const A = LycArts, { hair, hash, inked, ready } = A.tools, VIO = A.vio, RED_ = A.red, WHITE = '#fffaff';

  // ================= brushes =================
  // an ink splash where a blow lands: thin spikes, a white heart, black drops. q is its life
  A.splash = (c, x, y, R, q, pal, sd = 1, dir = null) => {
    if (q <= 0 || q >= 1) return; const e = easeOut(Math.min(1, q * 2.4)), out = ease(clamp((q - .25) / .75, 0, 1)), n = 24, al = c.globalAlpha; glow(c, x, y, R * 1.25, pal.g, .8 * (1 - q));
    const ray = (i, k, w, col, off = 0) => { const a = dir === null ? (i + hash(sd + i) * .9) / n * TAU + off : dir + off + (hash(sd + i) - .5) * (i % 4 ? 1 : 5.8), L = R * (.35 + Math.pow(hash(sd * 3 + i), 1.6) * .95) * k, r0 = Math.max(R * .05, L * out * .95), r1 = L * e; if (r1 <= r0) return; const ca = Math.cos(a), sa = Math.sin(a); hair(c, u => [x + ca * lerp(r0, r1, u), y + sa * lerp(r0, r1, u)], 0, 1, R * .075 * w * (1 - out) * (.4 + hash(i + sd)), col); };
    for (let i = 0; i < n; i += 3) ray(i, 1.12, 1, pal.ink, .05); for (let i = 0; i < n; i++) ray(i, 1, 1, i % 2 ? pal.mid : pal.hot); for (let i = 0; i < n; i++) ray(i, .72, .6, WHITE);
    for (let i = 0; i < 7; i++) { const a = dir === null ? hash(sd + i * 5) * TAU : dir + (hash(sd + i * 5) - .5) * 1.5, r = R * (.5 + hash(i * 7 + sd)) * easeOut(q); ell(c, x + Math.cos(a) * r, y + Math.sin(a) * r + q * q * 40, 3.6 * (1 - q), 2.6 * (1 - q), i % 2 ? pal.ink : pal.mid, null); }
if (q < .5) { const z = 1 - q * 2, b = dir === null ? sd : dir; for (const [o, L] of [[0, 1.15], [PI / 2, .5]]) { const ca = Math.cos(b + o) * R * L * e, sa = Math.sin(b + o) * R * L * e; hair(c, u => [x + ca * (u * 2 - 1), y + sa * (u * 2 - 1)], 0, 1, R * .1 * z, WHITE); } glow(c, x, y, R * .5, [255, 240, 255], z); } c.globalAlpha = al;
  };
  // a shock wave laid with a dry brush, broken in places. flat presses it on the floor
  A.wave = (c, x, y, R, q, pal, flat = 1, sd = 1) => {
    if (q <= 0 || q >= 1) return; const e = easeOut(q), al = c.globalAlpha; c.save(); c.translate(x, y); c.scale(1, flat);
    for (let i = 0; i < 20; i++) { const a = hash(sd + i) * TAU, l = .2 + hash(i * 3 + sd) * .6, r = R * e * (.78 + hash(i * 7 + sd) * .26), w = R * .04 * (1 - q) * (.3 + hash(i * 11 + sd)); c.globalAlpha = al * (1 - q * q); hair(c, u => [Math.cos(a + u * l) * r, Math.sin(a + u * l) * r], 0, 1, w, i % 4 === 0 ? pal.ink : i % 4 === 1 ? WHITE : i % 4 === 2 ? pal.hot : pal.mid); }
    c.restore(); c.globalAlpha = al;
  };
  // shafts of light turning slowly behind something
  A.rays = (c, x, y, R, t, pal, a = 1, n = 11) => {
    if (a <= .01 || R <= 1) return; c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, rgb(pal.g, .5)); g.addColorStop(.45, rgb(pal.g, .2)); g.addColorStop(1, rgb(pal.g, 0)); c.fillStyle = g;
    for (let i = 0; i < n; i++) { const b = i / n * TAU + t * (i % 2 ? .16 : -.1) + hash(i) * .5, w = .05 + hash(i * 3) * .1 + Math.sin(t * 2 + i) * .015; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(b - w) * R, Math.sin(b - w) * R); c.lineTo(Math.cos(b + w) * R, Math.sin(b + w) * R); c.closePath(); c.fill(); } c.restore();
  };
  // one inked petal of the lily, L long, root at x, y
  A.leaf = (c, x, y, a, L, pal, flip = 1) => { const s = inked('leaf', pal), k = L / 300; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k * flip); c.drawImage(s, -20, -90); c.restore(); };
  // one blade of a sweep: the brushed crescent, a thin second stroke that trails it, and light inside the arc
  const sweep = (c, a, q, pal) => {
    const [x, y, r, a0, a1, w, sy, rot] = a; if (q <= 0 || q >= 1) return; const hd = lerp(a0, a1, easeOut(clamp(q / .3, 0, 1)));
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, sy); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, r * .35, 0, 0, r * 1.05); g.addColorStop(0, rgb(pal.g, 0)); g.addColorStop(.85, rgb(pal.g, .34 * (1 - q))); g.addColorStop(1, rgb(pal.g, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 1.05, Math.min(a0, hd), Math.max(a0, hd)); c.closePath(); c.fill(); c.restore();
    A.crescent(c, x, y, r * .74, a0 + (a1 - a0) * .1, a1, w * .42, clamp(q * 1.1 - .12, 0, 1), pal, { sy, rot }); A.crescent(c, x, y, r, a0, a1, w, q, pal, { sy, rot });
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, sy); for (let i = 0; i < 5; i++) { const s = i * .05, h2 = lerp(a0, a1, easeOut(clamp((q - s) / .3, 0, 1))), rr = r * (1.05 + i * .045), l = (a1 - a0) * (.3 - i * .04) * (1 - q); c.globalAlpha = 1 - q; hair(c, u => { const b = h2 - l * (1 - u); return [Math.cos(b) * rr, Math.sin(b) * rr]; }, 0, 1, 3.4 - i * .5, i % 2 ? pal.ink : pal.hot); } c.restore();
  };

  // ================= effects that live on their own =================
  const fx = (x, y, life, draw, up) => { const s = { x, y, r: 1, t: 0, life, up: up || (() => { }), draw(c) { c.save(); draw(c, this.t, clamp(this.t / life, 0, 1), this); c.restore(); } }; G.shots.push(s); return s; };
  A.hit = (x, y, R, pal = VIO, dir = null) => { const sd = rnd(90); return fx(x, y, .34, (c, t, q) => A.splash(c, x, y, R, q, pal, sd, dir)); };
  A.ringOut = (x, y, R, pal = VIO, flat = 1, life = .55) => { const sd = rnd(90); return (flat < 1 ? A.behind(life, x, y, (c, t, q) => A.wave(c, x, y, R, q, pal, flat, sd)) : fx(x, y, life, (c, t, q) => A.wave(c, x, y, R, q, pal, flat, sd))); };
  // feathers and torn petals that fly, turn over and come down. o: n, sp, dir, spread, life, g, L, feather (share of feathers), pal, swirl
  A.spray = (x, y, o = {}) => {
    const pal = o.pal || VIO, P = [], n = Math.round((o.n || 12)); for (let i = 0; i < n; i++) { const a = o.dir === undefined ? rnd(TAU) : o.dir + rnd(-1, 1) * (o.spread || .6), v = (o.sp || 420) * rnd(.25, 1); P.push({ x: x + rnd(-8, 8), y: y + rnd(-8, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: rnd(TAU), va: rnd(-5, 5), f: rnd(TAU), vf: rnd(4, 11), L: (o.L || 34) * rnd(.6, 1.25), k: Math.random() < (o.feather === undefined ? .4 : o.feather), l: rnd(.6, 1) }); }
    const life = o.life || 1.1, gr = o.g === undefined ? 150 : o.g; return fx(x, y, life, (c, t) => { for (const p of P) { const q = t / (life * p.l); if (q >= 1) continue; c.save(); c.globalAlpha = q < .7 ? 1 : (1 - q) / .3; c.translate(p.x, p.y); c.rotate(p.a); const f = Math.cos(p.f); c.scale(1, Math.abs(f) < .12 ? .12 : f); if (p.k) { c.rotate(PI / 2); c.scale(1.5, 1); A.feather(c, p.L * 1.35, pal); } else A.leaf(c, -p.L / 2, 0, 0, p.L, pal); c.restore(); } },
      (s, dt) => { const dr = Math.exp(-2.6 * dt); for (const p of P) { p.vx *= dr; p.vy = p.vy * dr + gr * dt; p.x += (p.vx + Math.cos(p.f) * 26) * dt; p.y += p.vy * dt; p.a += p.va * dt * (.3 + .7 * (1 - s.t / life)); p.f += p.vf * dt; } });
  };
  // the room dims so the light of the art can be seen
  A.dusk = (life = .7, a = .5) => A.behind(life, G.cam.x + VW / 2, G.cam.y + VH / 2, (c, t, q) => { c.globalAlpha = a * Math.min(1, q * 6) * (1 - ease(clamp((q - .55) / .45, 0, 1))); c.fillStyle = '#0a0218'; c.fillRect(G.cam.x - 80, G.cam.y - 80, VW + 160, VH + 160); });
  // pictures of her left in the air behind a fast move
  A.ghosts = (h, n = 3, gap = .045, pal = VIO) => { let k = 0, w = 0; const L = []; return fx(h.x, h.y, n * gap + .34, (c, t) => { for (const g of L) { const q = (t - g.t) / .34; if (q >= 1) continue; c.globalAlpha = .5 * (1 - q); c.drawImage(g.p.s, g.p.x, g.p.y, g.p.w, g.p.h); } }, (s, dt) => { w -= dt; if (k < n && w <= 0 && h.state !== 'dodge') { w = gap; k++; L.push({ t: s.t, p: A.snap(h, pal, 230, 240, 60) }); } }); };

  // ================= petal blades =================
  // the arc each blow leaves, in her own frame: [x, y, radius, from, to, width, flatness, lean]
  const ARC = { l1: [6, -66, 166, -1.6, 1.3, 78, .58, .1], l2: [6, -62, 166, 1.4, -1.55, 78, .52, -.14], l3: [0, -58, 154, -2.9, 2.9, 66, .4, 0], l4: [4, -74, 212, -2.4, 1.15, 112, .86, 0], air: [6, -52, 148, -1.5, 1.45, 68, .72, .15], air2: [6, -62, 148, 1.45, -1.5, 68, .72, -.15], up: [0, -92, 146, .35, -3.4, 74, .92, 0], down: [0, -22, 120, -.3, 3.4, 68, .92, 0], heavy: [6, -72, 236, -2.6, 1.25, 134, .8, 0] };
  A.slash = (h, id) => {
    const big = id === 'l4' || id === 'heavy', d = h.dir, a = ARC[id]; if (id === 'dash') { const x0 = h.x, y = h.y - 57, sd = rnd(50); A.ghosts(h, 3, .04); A.spray(h.x, y, { n: 7, dir: d > 0 ? PI : 0, spread: .5, sp: 340, L: 26 }); return fx(x0, y, .4, (c, t, q) => { A.cut(c, x0 - d * 60, y + 6, h.x + d * 170, y, 30, q, VIO, sd); A.cut(c, x0 - d * 20, y + 26, h.x + d * 120, y + 18, 11, clamp(q * 1.15 - .1, 0, 1), VIO, sd + 4); }); }
    if (!a) return; if (big) { A.ghosts(h, 2, .05); A.dusk(.42, .34); }
    const e = a[4], ex = a[0] + Math.cos(e) * a[2] * .8, ey = a[1] + Math.sin(e) * a[2] * a[6] * .8; A.spray(h.x + d * ex * .7, h.y + lerp(a[1], ey, .5), { n: big ? 12 : 5, dir: d > 0 ? -.3 : PI + .3, spread: 1, sp: big ? 520 : 330, L: big ? 34 : 24, feather: big ? .5 : .3, life: big ? 1.1 : .8 });
    return fx(h.x, h.y, big ? .44 : .32, (c, t, q) => { c.translate(h.x, h.y); c.scale(d, 1); sweep(c, a, q, VIO); });
  };
  // the ground answers her heaviest blows: a cracked line of light and lilies that stand up and go
  A.quake = (x, y, R) => { A.ringOut(x, y - 4, R, VIO, .22, .55); const N = 7, cr = []; for (let i = 0; i < N; i++) { const a = (i / (N - 1) - .5) * 2, pts = [[x, y]]; for (let k = 1; k < 5; k++) pts.push([x + a * R * k / 4 + rnd(-6, 6), y + 3 + (k % 2) * 4 + rnd(3)]); cr.push(pts); } A.behind(1, x, y, (c, t, q) => { const e = easeOut(Math.min(1, t * 6)), a = 1 - ease(q); glow(c, x, y, R, VIO.g, .5 * a); c.globalAlpha = a; for (const p of cr) { const L = p.map(z => [lerp(x, z[0], e), z[1]]); line(c, L, VIO.ink, 5); line(c, L, VIO.hot, 1.8); } }); };

  // ================= who is near =================
  const near = (h, R, n = 6) => G.foes.filter(f => !f.dead && !f.ghost && Math.abs(f.x - h.x) < R && Math.abs(f.y - f.h / 2 - h.y + 60) < 380).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)).slice(0, n);
  const mid = f => f.y - f.h * .55;

  // ================= RED THREAD: tied to everybody at once, then pulled. The small ones come with it; a great one is cut from three sides =================
  A.web = h => {
    const L = near(h, 640), hx = h.x + h.dir * 26, hy = h.y - 92, D = .3, ends = []; Snd.s('perfect', 1.2); A.dusk(.8, .5); const go = (x0, y0, x1, y1, dmg, o = {}) => { ends.push([x0, y0, x1, y1, o.delay || D]); A.thread({ side: 'ally', x0, y0, x1, y1, delay: D, w: 13, dmg, ox: h.x, push: 0, onhit: f => { Lyc.mark(f, h); h.gain(2); A.hit(f.x, mid(f), 86, VIO); }, ...o }); };
    if (!L.length) for (const d of [-.24, -.02, .2]) go(hx, hy, hx + h.dir * Math.cos(d) * 520, hy + Math.sin(d) * 520 + 20, 10, { quiet: d > -.1 });
    else if (L.length === 1) { const f = L[0], cy = mid(f); for (const [i, a] of [-.5, .55, 1.5].entries()) go(f.x - Math.cos(a) * 230, cy - Math.sin(a) * 230, f.x + Math.cos(a) * 230, cy + Math.sin(a) * 230, 9, { delay: D + i * .09, quiet: i === 1 }); A.thread({ side: 'ally', x0: hx, y0: hy, x1: f.x, y1: cy, delay: D, w: 6, dmg: 1, ox: h.x, push: 0, quiet: 1 }); }
    else L.forEach((f, i) => { const g = L[i + 1], y = mid(f); go(hx, hy, f.x, y, 13, { quiet: i }); if (g) go(f.x, y, g.x, mid(g), 7, { quiet: 1, delay: D + .08 }); });
    // light runs down every thread, a lily opens on everyone it holds, and a mandala turns at her hand
    fx(hx, hy, D + .55, (c, t) => {
      const k = clamp(t / D, 0, 1), o = 1 - clamp((t - D) / .5, 0, 1); A.rays(c, hx, hy, 190 * easeOut(k), t * 3, VIO, .9 * o, 9); A.front(c, hx, hy, 58 * easeOut(k) * (1 + (1 - o) * .6), t * 5, VIO, o);
      if (t < D + .12) for (const [x0, y0, x1, y1] of ends) for (let i = 0; i < 4; i++) { const u = (t * 3.4 + i / 4) % 1; if (u > k * 1.1) continue; glow(c, lerp(x0, x1, u), lerp(y0, y1, u), 22, VIO.g, .95); ell(c, lerp(x0, x1, u), lerp(y0, y1, u), 3.4, 2.2, WHITE, null); }
      for (const f of L) A.front(c, f.x, mid(f), (t < D ? 34 * easeOut(k) : 34 + 70 * easeOut((t - D) / .5)), -t * 3, VIO, o); });
    let pulled = 0; fx(hx, hy, D + .3, () => { }, s => { if (s.t < D + .02) return; for (const f of L) if (!f.dead && !f.isBoss && !f.s.mass) f.kx = clamp((h.x + h.dir * 80 - f.x) * 7, -900, 900) * .8; if (!pulled) { pulled = 1; G.hitstop = Math.max(G.hitstop, .06); A.impact(.05); for (const f of L) A.spray(f.x, mid(f), { n: 7, sp: 380, L: 28 }); } });
  };

  // ================= THE CLOSING FLOWER: shut on whoever is nearest, and every mark on them bursts =================
  A.bloom = h => {
    const side = f => (sgn(f.x - h.x) === h.dir ? 0 : 400) + Math.abs(f.x - h.x), f = near(h, 560).sort((a, b) => side(a) - side(b))[0], R = f && f.isBoss ? 175 : 140, D = .46, sd = rnd(TAU);
    const s = A.cage({ side: 'ally', x: f ? f.x : h.x + h.dir * 210, y: f ? f.y - Math.min(f.h * .5, 130) : h.y - 70, follow: f, r: R, delay: D, dmg: 26, heavy: 1, push: 60, onhit: g => { Lyc.mark(g, h); Lyc.mark(g, h); Lyc.detonate(g, h); h.gain(5); } }); A.dusk(1, .5); let shut = 0; const up = s.up;
    s.up = function (o, dt) { up.call(this, o, dt); if (o.t >= D && !shut) { shut = 1; A.hit(o.x, o.y, R * 1.35, VIO); A.ringOut(o.x, o.y, R * 2.1, VIO); A.spray(o.x, o.y, { n: 22, sp: 720, L: 44, feather: .35, life: 1.3 }); A.impact(.06); G.hitstop = Math.max(G.hitstop, .07); } };
    s.draw = function (c) {
      const t = this.t, X = this.x, Y = this.y; if (t >= D) { const q = (t - D) / .62, e = easeOut(Math.min(1, q * 1.6)), o = 1 - ease(clamp((q - .3) / .7, 0, 1)); A.rays(c, X, Y, R * 2.6 * e, t * 2, VIO, o, 13); A.front(c, X, Y, R * (.5 + e * 1.05), sd + e * .7, VIO, o); A.front(c, X, Y, R * (.3 + e * .55), sd - e * 1.2, VIO, o); return; }
      // six great petals hang open around it, tremble, and shut like a hand
      const op = easeOut(clamp(t / (D * .45), 0, 1)), k = clamp((t - D * .58) / (D * .42), 0, 1), cl = k * k * k, n = 8; A.rays(c, X, Y, R * 1.7 * op, t * 2, VIO, .5 + cl * .5, 9); glow(c, X, Y, R * (.5 + cl), VIO.g, .35 + .5 * cl);
      c.globalAlpha = .5 * op; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 2.2; hair(c, u => [X + Math.cos(a + u * .3) * R * .82, Y + Math.sin(a + u * .3) * R * .82], 0, 1, 3, i % 2 ? VIO.hot : WHITE); } c.globalAlpha = 1;
      for (let i = 0; i < n; i++) { const a = sd + i / n * TAU + t * .7, r = R * lerp(1.32 * op, .98, cl), bx = X + Math.cos(a) * r, by = Y + Math.sin(a) * r; A.leaf(c, bx, by, a + lerp(.9, PI, clamp(cl + op * .1, 0, 1)) + Math.sin(t * 40 + i) * .03 * (1 - cl), R * lerp(.82, 1.12, cl) * op, VIO, i % 2 ? 1 : -1); } };
  };

  // ================= THE GARDEN OF REST: a bed of lilies for five seconds. Enemies in it are slowed and marked; she gets her blood back there =================
  A.garden = h => {
    const x = h.x + h.dir * 40, y = h.y, W = 200, N = 15, LIFE = 5.4, fl = []; for (let i = 0; i < N; i++) { const u = (i + .5) / N * 2 - 1; fl.push([x + u * W + rnd(-8, 8), 116 + (1 - u * u) * 56 + rnd(30), Math.abs(u) * .4, rnd(9), Math.random() < .5, i % 5 === 3]); }
    const fly = []; for (let i = 0; i < 16; i++) fly.push([rnd(-1, 1) * W, rnd(9), rnd(.5, 1.2), rnd(30, 150)]); Snd.s('heal', .8); A.ringOut(x, y - 4, W * 1.35, VIO, .2, .7); A.dusk(.8, .4); A.spray(x, y - 20, { n: 16, dir: -PI / 2, spread: 1.1, sp: 560, L: 30, feather: .2, life: 1.4 }); let k = 0;
    const fade = t => 1 - clamp((t - 4.9) / .5, 0, 1), row = (c, t, back) => { c.save(); c.beginPath(); c.rect(x - W * 2, y - 400, W * 4, 404); c.clip(); fl.forEach((f, i) => { if (i % 2 !== back) return; const g = clamp((t - f[2]) / .4, 0, 1), near2 = clamp(1 - Math.abs(h.x - f[0]) / 60, 0, 1); A.stemDraw(c, f[0], y + (back ? 26 : 62), f[1] * (back ? 1.1 : .92), easeOut(g) * (1 + Math.sin(g * PI) * .12), VIO, { flip: f[4], bud: f[5], sway: Math.sin(t * 1.7 + f[3]) * .8 + near2 * sgn(f[0] - h.x) * 1.4 }); }); c.restore(); };
    A.behind(LIFE, x, y, (c, t) => {
      const a = fade(t) * easeOut(clamp(t / .5, 0, 1)); c.globalAlpha = a; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const u = (i + .5) / 7 * 2 - 1, X = x + u * W * .95, w = 16 + hash(i) * 26, H = 190 + hash(i * 3) * 130; c.globalAlpha = a * (.2 + .12 * Math.sin(t * 1.6 + i * 2)); c.fillStyle = lg(c, 0, y - H, 0, y, rgb(VIO.g, 0), rgb(VIO.g, .9)); c.beginPath(); c.moveTo(X - w * .5, y); c.lineTo(X - w + u * 30, y - H); c.lineTo(X + w + u * 30, y - H); c.lineTo(X + w * .5, y); c.closePath(); c.fill(); } c.restore();
      c.globalAlpha = a; glow(c, x, y - 60, W * 1.5, VIO.g, .6); row(c, t, 1); });
    G.shots.push({ x, y, r: 1, t: 0, life: LIFE, col: VIO.g, up(s, dt) { k -= dt; const on = f => Math.abs(f.x - x) < W && Math.abs(f.y - y) < 150; for (const f of G.foes) if (!f.dead && !f.isBoss && on(f)) f.vx *= Math.exp(-5 * dt); if (k > 0) return; k = .6; if (on(h)) { h.gain(3); for (let i = 0; i < 4; i++) FX.add({ k: 'mote', x: h.x + rnd(-40, 40), y: h.y - rnd(10, 40), vx: 0, vy: -rnd(50, 90), life: .8, s: 3, col: VIO.g }); } for (const f of G.foes) if (!f.dead && !f.ghost && on(f)) { f.hurt(5 * (1 + .35 * h.weapon), sgn(f.x - x) || 1, { push: 0, x: f.x, y: f.y - f.h * .4 }); Lyc.mark(f, h); A.hit(f.x, f.y - f.h * .4, 46, VIO, -PI / 2); } },
      draw(c) { const t = this.t, a = fade(t); c.globalAlpha = a; row(c, t, 0); for (const q of fly) { const b = t * q[2] + q[1], X = x + q[0] + Math.sin(b * 1.3) * 26, Y = y - q[3] - Math.sin(b) * 22, l = a * (.45 + .55 * Math.sin(b * 3)); if (l > .05) { glow(c, X, Y, 17, VIO.g, l); ell(c, X, Y, 1.9, 1.9, `rgba(255,248,255,${l})`, null); } } c.globalAlpha = 1; } });
  };

  // ================= THE FALL =================
  A.dive = h => { A.ghosts(h, 5, .05); const sd = rnd(90); return fx(h.x, h.y, 3, (c, t, q, s) => { const X = h.x, Y = h.y - 30, a = clamp(t / .12, 0, 1); glow(c, X, Y, 120, VIO.g, .8 * a); for (let i = 0; i < 15; i++) { const u = hash(i + sd) * 2 - 1, L = 130 + hash(i * 3) * 190, y0 = Y - 30 + Math.abs(u) * -50 - ((t * 900 + i * 90) % 120); c.globalAlpha = a * .85; hair(c, v => [X + u * 66 * (1 + v * .25), y0 - v * L * a], 0, 1, 2 + hash(i * 7) * 6, i % 3 === 0 ? VIO.ink : i % 3 === 1 ? VIO.hot : VIO.mid); } c.globalAlpha = a; for (const d of [-1, 1]) A.cut(c, X, Y + 62, X + d * 74, Y - 120, 26, .3, VIO, sd); }, s => { if (h.mid !== 'fall' || h.state !== 'atk') s.gone = true; }); };
  A.crater = h => {
    const x = h.x, y = h.y; A.impact(.07); shake(14); A.dusk(.9, .45); A.quake(x, y, 300); A.hit(x, y - 20, 190, VIO); A.ringOut(x, y - 60, 330, VIO, 1, .5); A.spray(x, y - 20, { n: 26, dir: -PI / 2, spread: 1.25, sp: 860, L: 42, feather: .55, life: 1.6 });
    A.behind(1, x, y, (c, t, q) => { const a = 1 - ease(clamp((q - .4) / .6, 0, 1)), e = easeOut(Math.min(1, t * 4)); A.rays(c, x, y - 40, 420 * e, t * 1.4, VIO, a, 13); A.front(c, x, y - 60, 230 * e, t * .6, VIO, a); A.front(c, x, y - 60, 140 * e, -t, VIO, a); });
    for (const d of [-1, 1]) for (let i = 1; i < 4; i++) A.stem({ side: 'ally', x: x + d * (40 + i * 74), y, delay: i * .07, h: 230 - i * 24, dmg: 10, quiet: d > 0 || i > 1, onhit: f => { Lyc.mark(f, h); A.hit(f.x, mid(f), 70, VIO, -PI / 2); } });
  };

  // ================= THE PETAL VEIL: she comes apart; her echo stays and cuts the way she went =================
  A.veil = (h, x0) => {
    const D = h.dir, y = h.y - 62; h.state = 'move'; const pic = A.snap(h, VIO, 230, 230, 60); h.state = 'dodge'; A.spray(x0, y, { n: 18, dir: D > 0 ? 0 : PI, spread: .5, sp: 760, L: 32, feather: .5, g: 40, life: .9 }); A.ringOut(x0, y, 130, VIO, 1, .4);
    A.echo({ side: 'ally', pic, delay: .34, dx: D * 60, fn: () => { A.spray(x0, y, { n: 8, dir: D > 0 ? 0 : PI, spread: .3, sp: 620, L: 28 }); for (const o of [-16, 15]) A.cutline({ side: 'ally', show: 1, x0: x0 - D * 10, y0: y + o, x1: x0 + D * 215, y1: y + o * 1.5, w: 8 }); A.cutline({ side: 'ally', x0: x0 - D * 30, y0: y, x1: x0 + D * 250, y1: y, w: 24, hw: 34, dmg: 11, push: 60, onhit: f => { Lyc.mark(f, h); h.gain(3); A.hit(f.x, mid(f), 80, VIO, D > 0 ? 0 : PI); } }); } });
  };
  // what is left of her while she is petals: a ribbon of feathers that streams along her path
  A.veilDraw = (c, h) => { const g = G.time; glow(c, h.x, h.y - 62, 110, VIO.g, .75); for (let i = 0; i < 16; i++) { const b = g * 11 + i * .8, u = i / 16, X = h.x - h.dir * u * 150, Y = h.y - 62 + Math.sin(b) * (14 + u * 34), L = 40 * (1 - u * .5); c.globalAlpha = 1 - u * .75; if (i % 3) A.leaf(c, X, Y, b * .5, L, VIO, Math.cos(b)); else { c.save(); c.translate(X, Y); c.rotate(h.dir * -1.3 + Math.sin(b) * .5); A.feather(c, L * 1.4, VIO); c.restore(); } } c.globalAlpha = 1; };

  // ================= her marks =================
  // a small lily on whoever she has marked; one more ring of petals for every mark
  A.marks = (c, f) => { const n = f.bloom || 0; if (!n || f.dead || G.time - (f.bloomAt || -99) > 7) return; const t = G.time, p = easeOut(clamp((t - f.bloomAt) / .25, 0, 1)), y = f.y - f.h - 26, r = 12 + n * 5; glow(c, f.x, y, r * 2.2, VIO.g, .35 + n * .12); A.front(c, f.x, y, r * (1.5 - .5 * p), t * (.5 + n * .5), VIO, .95); };
  A.burstMark = (x, y, n) => { A.hit(x, y, 100 + n * 38, VIO); A.spray(x, y, { n: 6 + n * 5, sp: 420 + n * 110, L: 26 + n * 4 }); A.behind(.55, x, y, (c, t, q) => { const o = 1 - ease(q); A.rays(c, x, y, (120 + n * 60) * easeOut(q), t * 3, VIO, o, 9); A.front(c, x, y, (66 + n * 30) * easeOut(Math.min(1, q * 2)), t * 2, VIO, o); }); };

  // ================= in the field: feathers fall from her, and lilies open where she walks =================
  A.presence = (h, dt) => {
    if (h.state === 'dead' || h.state === 'sit' || G.scene) return; if (Math.random() < dt * 1.3) A.spray(h.x + rnd(-46, 46), h.y - rnd(60, 130), { n: 1, sp: 30, g: 34, L: 20, feather: 1, life: 2.4 });
    if (!h.ground) { h._step = h.x; return; } if (h._step === undefined || Math.abs(h.x - h._step) > 400) h._step = h.x; if (Math.abs(h.x - h._step) < 46) return; h._step = h.x; const x = h.x - h.dir * 14 + rnd(-6, 6), y = h.y, H = rnd(26, 46), fl = Math.random() < .5, sd = rnd(9);
    A.behind(1.5, x, y, (c, t, q) => { c.globalAlpha = 1 - ease(clamp((q - .55) / .45, 0, 1)); glow(c, x, y - 4, 34, VIO.g, .55 * (1 - q)); A.stemDraw(c, x, y + 2, H, easeOut(clamp(t / .28, 0, 1)), VIO, { flip: fl, sway: Math.sin(t * 3 + sd) }); });
  };

  // ================= pictures for the scenes =================
  const flat = (p, col, a = 1) => { const s = mkCanvas(p.s.width, p.s.height), g = s.getContext('2d'); g.drawImage(p.s, 0, 0); g.globalCompositeOperation = a < 1 ? 'source-atop' : 'source-in'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, s.width, s.height); return s; };
  const still = (c, s, p, x, y, k, d = 1) => { c.save(); c.translate(x, y); c.scale(k * d, k); c.drawImage(s, -p.w / 2, -p.h + 90, p.w, p.h); c.restore(); };
  // petals and feathers drawn into, or thrown out of, a point. v: 0 far, 1 at the point
  const swirl = (c, x, y, v, R, n, pal, t, a = 1) => { for (let i = 0; i < n; i++) { const u = clamp(v * 1.5 - hash(i) * .5, 0, 1); if (u <= 0 || u >= 1) continue; const r = R * (1 - ease(u)) * (.5 + hash(i * 3) * .7), b = hash(i * 7) * TAU + u * 3.6, L = 26 + hash(i * 5) * 44; c.save(); c.globalAlpha = a * Math.min(1, u * 5); c.translate(x + Math.cos(b) * r, y + Math.sin(b) * r * .8); c.rotate(b + 1.9); c.scale(1, Math.cos(t * 7 + i) * .7 + .3); if (i % 3) A.leaf(c, 0, 0, 0, L, pal); else { c.rotate(PI / 2); A.feather(c, L * 1.3, pal); } c.restore(); } };
  // the finished picture is cut along a line and the halves slip apart
  A.split = (d = .4, ang = -.42, x = VW / 2, y = VH / 2, off = 26) => { G.lycSplit = { t: 0, d, ang, x, y, off }; };
  { let buf; const d0 = draw; draw = function (dt) {
    d0(dt); const S = G.lycSplit; if (!S) return; if (G.state !== 'play') { G.lycSplit = null; return; } S.t += dt || .016; const q = S.t / S.d; if (q >= 1) { G.lycSplit = null; return; } const c = X2D, cv = c.canvas; if (!buf || buf.width !== cv.width || buf.height !== cv.height) buf = mkCanvas(cv.width, cv.height); const b = buf.getContext('2d'); b.globalCompositeOperation = 'copy'; b.drawImage(cv, 0, 0);
    const o = S.off * (1 - ease(q)), ca = Math.cos(S.ang), sa = Math.sin(S.ang), F = 1700; c.save(); c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; for (const s of [-1, 1]) { c.save(); c.beginPath(); c.moveTo(S.x - ca * F, S.y - sa * F); c.lineTo(S.x + ca * F, S.y + sa * F); c.lineTo(S.x + ca * F - sa * F * s, S.y + sa * F + ca * F * s); c.lineTo(S.x - ca * F - sa * F * s, S.y - sa * F + ca * F * s); c.closePath(); c.clip(); c.drawImage(buf, s * ca * o, s * sa * o, VW, VH); c.restore(); }
    A.cut(c, S.x - ca * 800, S.y - sa * 800, S.x + ca * 800, S.y + sa * 800, 20, .16 + q * .84, S.pal || RED_, 7); c.restore(); }; }

  // ================= THE TRANSFORMATION =================
  // the Eye opens threads across the dark; petals close on the girl; a white shape stands up inside them and opens six wings under a pale moon
  A.awaken = (h, long, girl) => {
    const a0 = h.aw, W = []; h._dt = G.time; for (const v of [1, .5, .02]) { h.aw = v; W.unshift(A.snap(h, null, 340, 420, 90)); } h.aw = a0; const p = W[0], wh = W.map(q => flat(q, WHITE)), dark = girl && flat(girl, '#10020c'), rim = girl && flat(girl, '#ff3058'), pale = girl && flat(girl, WHITE), D = long ? 2.35 : .82, X = h.x - G.cam.x, Y = h.y - G.cam.y, EY = Y - 66, sd = rnd(90), up = Y < VH * .5; let said = 0; Snd.s('gaze', 1.3); h.inv = Math.max(h.inv, .9);
    const cue = (n, f) => { if (said < n) { said = n; f(); } };
    A.scene(D, (c, t) => {
      const u = t / D, S = (a, b) => clamp((u - a) / (b - a), 0, 1), out = ease(S(.88, 1)); if (u > .4) cue(1, () => Snd.s('heal', .7)); if (u > .56) cue(2, () => { Snd.s('wing', .8); Snd.s('hitbig', .9); }); if (u > .7) cue(3, () => Snd.s('wing', 1.3));
      c.globalAlpha = Math.min(1, .55 + t * 8) * (1 - out); c.fillStyle = lg(c, 0, 0, 0, VH, '#05000c', '#12041f', '#2a0a48'); c.fillRect(0, 0, VW, VH); c.globalAlpha = 1 - out;
      // the moon she stands under
      const m = easeOut(S(.5, .72)), CY = Y - 100; if (m > 0) { glow(c, X, CY, 520 * m, VIO.g, .9 * (1 - out)); A.rays(c, X, CY, 900 * m, t * 1.2, VIO, 1, 17); ell(c, X, CY, 196 * m, 196 * m, '#e9dcff', null); ell(c, X + 10, CY + 8, 184 * m, 184 * m, '#f8f1ff', null); A.front(c, X, CY, 350 * m, t * .35 + sd, VIO, .5 * (1 - out)); ell(c, X, CY, 150 * m, 150 * m, 'rgba(252,247,255,.82)', null); c.save(); c.translate(X, CY); for (let i = 0; i < 26; i++) { const b = i / 26 * TAU + t * .8, r = 214 * m + hash(i) * 16; hair(c, z => [Math.cos(b + z * .5 * m) * r, Math.sin(b + z * .5 * m) * r], 0, 1, 3 + hash(i * 3) * 7, i % 3 ? WHITE : VIO.mid); } c.restore(); c.globalAlpha = 1 - out; }
      // threads out of the Eye
      const th = easeOut(S(.03, .26)), pull = ease(S(.38, .56)); if (th > 0 && pull < 1) { c.lineCap = 'round'; for (let i = 0; i < 20; i++) { const b = i / 20 * TAU + hash(i + sd) * .3, R = 900 * th, r0 = 900 * pull * .0 + 6, e = R * (1 - pull), bend = (hash(i * 3) - .5) * 160 * (1 + Math.sin(t * 9 + i) * .25); if (e < 10) continue; const x1 = X + Math.cos(b) * e, y1 = EY + Math.sin(b) * e, qx = X + Math.cos(b) * e * .5 - Math.sin(b) * bend, qy = EY + Math.sin(b) * e * .5 + Math.cos(b) * bend; for (const [col, lw] of [[RED_.ink, 5], [RED_.mid, 2.6], [RED_.hot, 1]]) { c.beginPath(); c.moveTo(X + Math.cos(b) * r0, EY + Math.sin(b) * r0); c.quadraticCurveTo(qx, qy, x1, y1); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); } } }
      // the girl, dark against her own light
      const w = S(.4, .56); if (girl && u < .6) { glow(c, X, EY, 150 + 240 * w, w > .5 ? VIO.g : RED_.g, .8); for (const [ox, oy] of [[-2.5, 0], [2.5, 0], [0, -2.5]]) still(c, rim, girl, X + ox, Y + oy, 1); still(c, dark, girl, X, Y, 1); c.globalAlpha = w * (1 - out); still(c, pale, girl, X, Y, 1 + w * .1); c.globalAlpha = 1 - out; glow(c, X, EY, 60 * (1 - w), RED_.g, 1); A.splash(c, X, EY, 150, S(.02, .3), RED_, sd); }
      swirl(c, X, Y - 80, S(.2, .62), 640, long ? 54 : 34, VIO, t, 1 - out);
      // she stands up white, and the ink comes back into her as the wings open
      const g = S(.55, .7); if (g > 0) { const k = easeOut(g), wi = u < .66 ? 0 : u < .72 ? 1 : 2, z = lerp(.75, 1.24, k) + S(.7, 1) * .06, ink = ease(S(.7, .8)); glow(c, X, Y - 80, 300, VIO.g, .7 * (1 - out)); still(c, W[wi].s, W[wi], X, Y, z); c.globalAlpha = (1 - ink * .88) * (1 - out); still(c, wh[wi], W[wi], X, Y, z); c.globalAlpha = 1 - out; A.splash(c, X, Y - 90, 420, S(.55, .74), VIO, sd + 3); A.wave(c, X, Y - 90, 620, S(.56, .86), VIO, 1, sd); A.wave(c, X, Y - 90, 420, S(.7, .95), VIO, 1, sd + 5); }
      if (u > .7) for (let i = 0; i < 22; i++) { const s0 = S(.68, 1), b = hash(i * 7 + sd) * TAU, r = 70 + easeOut(s0) * (220 + hash(i) * 420); c.save(); c.globalAlpha = (1 - out) * Math.min(1, s0 * 6); c.translate(X + Math.cos(b) * r, Y - 100 + Math.sin(b) * r * .8 + s0 * s0 * 90); c.rotate(b + t * 2 + i); c.scale(1, Math.cos(t * 6 + i)); A.feather(c, 44 + hash(i * 5) * 40, VIO); c.restore(); }
      const k = easeOut(S(.08, .16)) * (1 - ease(S(.42, .52))); c.globalAlpha = 1; A.eyes(c, up ? VH * .74 : VH * .25, long ? 260 : 200, k, t, VIO, up ? .05 : -.05);
      if (long && u > .7 && !up) { c.globalAlpha = ease(S(.7, .78)) * (1 - out); text(c, 'LYCORIS ANGEL', VW / 2, 92, 46, WHITE, 'center', { sp: 22 }); c.globalAlpha = 1; }
      const fl = u > .55 && u < .62 ? 1 - S(.55, .62) : u > .88 ? Math.sin(S(.88, 1) * PI) * .8 : 0; if (fl > 0) { c.fillStyle = `rgba(253,248,255,${fl})`; c.fillRect(0, 0, VW, VH); }
    }, () => {
      const x = h.x, y = h.y - 78; h.aw = 1; Snd.s('wing', 1.2); Snd.s('hitbig', .8); shake(16); A.dusk(1, .5); A.hit(x, y, 250, VIO); A.ringOut(x, y, 430, VIO, 1, .6); A.quake(x, h.y, 330); A.spray(x, y, { n: 34, sp: 980, L: 44, feather: .65, life: 2, g: 90 });
      A.behind(1.2, x, y, (c, t, q) => { const a = 1 - ease(clamp((q - .4) / .6, 0, 1)), e = easeOut(clamp(t / .35, 0, 1)); A.rays(c, h.x, h.y - 78, 460 * e, t, VIO, a, 15); A.front(c, h.x, h.y - 78, 215 * e, t * .5, VIO, a); A.front(c, h.x, h.y - 78, 130 * e, -t * .9, VIO, a); });
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, X2 = x + s * (110 + (i >> 1) * 90), H = 170 - (i >> 1) * 40, fl = i > 1; A.behind(1.1, X2, h.y, (c, t, q) => { c.globalAlpha = 1 - ease(clamp((q - .6) / .4, 0, 1)); A.stemDraw(c, X2, h.y + 3, H, easeOut(clamp((t - .05 * i) / .22, 0, 1)), VIO, { flip: fl, sway: s * 1.2 + Math.sin(t * 7) * .6 }); }); }
      for (const f of near(h, 420, 30)) { f.hurt(14 * (1 + .35 * h.weapon), sgn(f.x - h.x), { heavy: 1, push: 320, x: f.x, y: f.y - f.h / 2 }); Lyc.mark(f, h); A.hit(f.x, mid(f), 90, VIO, sgn(f.x - h.x) > 0 ? 0 : PI); }
    });
  };
  // and back: one red cut, the angel falls into two halves of petals, and the girl is standing in the gap
  A.unveil = (h, p) => {
    const w = flat(p, WHITE), D = .5, X = h.x - G.cam.x, Y = h.y - G.cam.y, sd = rnd(90); Snd.s('slash', .8);
    A.scene(D, (c, t) => {
      const u = t / D, S = (a, b) => clamp((u - a) / (b - a), 0, 1), e = easeOut(S(.22, 1)), out = ease(S(.62, 1)); c.globalAlpha = Math.min(1, u * 10) * (1 - out); c.fillStyle = lg(c, 0, 0, 0, VH, '#0a0006', '#2a0410', '#7c0a26'); c.fillRect(0, 0, VW, VH); A.rays(c, X, Y - 80, 700, t * 2, RED_, 1, 13); A.front(c, X, Y - 80, 260 * easeOut(u), t, RED_, .9);
      for (const s of [-1, 1]) { c.save(); c.beginPath(); c.moveTo(X + 60 + s * 90 * e, -20); c.lineTo(X - 60 + s * 90 * e, VH + 20); c.lineTo(X + s * 1500, VH + 20); c.lineTo(X + s * 1500, -20); c.closePath(); c.clip(); c.globalAlpha = 1 - ease(S(.4, .95)); still(c, w, p, X + s * 90 * e, Y + s * 40 * e, 1.1); c.restore(); }
      for (let i = 0; i < 30; i++) { const q = S(.24, 1), b = hash(i + sd) * TAU, r = easeOut(q) * (90 + hash(i * 3) * 380); if (q <= 0) break; c.globalAlpha = 1 - q; A.leaf(c, X + Math.cos(b) * r, Y - 80 + Math.sin(b) * r * .8, b + q * 4, 34 + hash(i * 5) * 34, RED_, Math.cos(t * 12 + i)); } c.globalAlpha = 1; A.cut(c, X + 110, Y - 520, X - 90, Y + 190, 44, clamp(u * .95, .01, .99), RED_, 5);
    }, () => { Snd.s('perfect', 1); shake(8); A.hit(h.x, h.y - 60, 170, RED_); A.ringOut(h.x, h.y - 60, 250, RED_, 1, .5); A.spray(h.x, h.y - 60, { pal: RED_, n: 22, sp: 640, L: 32, feather: .45, life: 1.4 }); for (const f of near(h, 220, 30)) { f.hurt(9 * (1 + .35 * h.weapon), sgn(f.x - h.x), { push: 260, x: f.x, y: f.y - f.h / 2 }); A.hit(f.x, mid(f), 70, RED_); } });
  };

  // ================= HIGAN: six petals lit. Black paper, a crimson flower, and she passes through everyone; the wounds arrive together =================
  A.higan = h => {
    h._dt = G.time; const L = near(h, 760, 12), a0 = h.aw, me = A.snap(h, VIO), wh = flat(me, WHITE), rd = flat(me, '#ff2c54'); h.aw = 1; const op = A.snap(h, null, 340, 420, 90), opw = flat(op, WHITE, .55); h.aw = a0; const cam = [G.cam.x, G.cam.y], F = L.slice(0, 6).map(f => { const p = A.snap(f, RED_, f.isBoss ? 420 : 200, f.isBoss ? 460 : 260, 60); return { f, p, s: flat(p, '#050006') }; }), sd = rnd(50), D = 3.05, FY = h.y - cam[1] + 4, T1 = .78, GP = .105, T2 = 2.3;
    const T = i => L.length ? L[i % L.length] : { x: h.x + h.dir * 200, y: h.y, h: 100 }, C = []; for (let i = 0; i < 12; i++) { const f = T(i), a = [-.4, .5, -1.1, .15, 1.2, -.7, .85, -.1, -1.4, .32, 1.0, -.55][i], x = f.x - cam[0], y = f.y - f.h * .5 - cam[1]; C.push([x - Math.cos(a) * 760, y - Math.sin(a) * 760, x + Math.cos(a) * 760, y + Math.sin(a) * 760]); }
    let said = -1; Snd.s('gaze', .7); h.inv = Math.max(h.inv, 1.2);
    A.scene(D, (c, t) => {
      const N = Math.floor((t - T1) / GP); if (N > said && N < 12 && N >= 0) { said = N; Snd.s(N % 2 ? 'slash' : 'slash2', .8 + N * .06); } if (t > T2 - .28 && said < 50) { said = 50; Snd.s('bell', .6); } if (t > T2 && said < 60) { said = 60; Snd.s('hitbig', .7); Snd.s('slam', .8); Snd.s('scream', .5); }
      const inn = ease(clamp(t / .14, 0, 1)), out = ease(clamp((t - 2.78) / .27, 0, 1)), A0 = inn * (1 - out), cx = VW / 2, cy = VH * .42, g = easeOut(clamp((t - .4) / .9, 0, 1)), fin = clamp((t - T2) / .5, 0, 1);
      // every pass jolts the whole page a little; the last blow throws it
      const jq = t > T1 && t < T1 + 12 * GP ? 1 - ((t - T1) / GP % 1) : 0, J = jq * 5 + (t > T2 ? 18 * (1 - fin) : 0); c.save(); c.translate(Math.sin(t * 97) * J, Math.cos(t * 83) * J);
      c.globalAlpha = A0; c.fillStyle = lg(c, 0, 0, 0, VH, '#0a0006', '#4a0418', '#c40f34'); c.fillRect(-40, -40, VW + 80, VH + 80); A.rays(c, cx, cy, 980 * g, t * .8, RED_, .9, 17); glow(c, cx, cy, 600, [255, 40, 80], .6 * g);
      c.globalAlpha = A0 * g; ell(c, cx, cy, 214 * g, 214 * g, '#ffe9ec', null); ell(c, cx + 9, cy + 7, 200 * g, 200 * g, '#fff8f8', null); const burst = 1 + fin * .5; A.front(c, cx, cy, 400 * g * burst, t * .16 + sd, RED_, A0); A.front(c, cx, cy, 245 * g * burst, -t * .24, RED_, A0);
      // the river, and everything in it upside down
      c.globalAlpha = A0; c.fillStyle = '#050006'; c.fillRect(-40, FY, VW + 80, VH - FY + 40); c.save(); c.beginPath(); c.rect(-40, FY, VW + 80, VH); c.clip(); c.globalAlpha = A0 * .3; c.translate(0, FY * 2 + 6); c.scale(1, -1); A.front(c, cx, cy, 400 * g, t * .16 + sd, RED_, 1); c.restore(); c.globalAlpha = A0; for (let i = 0; i < 24; i++) { const X = ((hash(i) * 1500 + t * (20 + i * 3)) % 1400) - 60, yy = FY + 5 + (i % 7) * 8; c.fillStyle = i % 3 ? 'rgba(255,70,104,.55)' : 'rgba(255,238,240,.8)'; c.fillRect(X, yy, 30 + hash(i * 3) * 90, 1.6); } c.fillStyle = '#ff8aa0'; c.fillRect(-40, FY, VW + 80, 2);
      for (const q of F) { const i = F.indexOf(q), jl = jq && N % F.length === i ? Math.sin(t * 90) * 7 : 0; c.drawImage(q.s, q.p.x - cam[0] + jl, q.p.y - cam[1], q.p.w, q.p.h); }
      if (t < T1) { const k = easeOut(clamp(t / .13, 0, 1)) * (1 - ease(clamp((t - .6) / .16, 0, 1))); swirl(c, h.x - cam[0], h.y - cam[1] - 80, clamp(t / T1, 0, 1), 560, 34, RED_, t, A0); still(c, rd, me, h.x - cam[0] + 4, h.y - cam[1], 1.02); still(c, wh, me, h.x - cam[0], h.y - cam[1], 1, 1); A.eyes(c, VH * .4, 270, k, t, RED_); }
      else for (let i = 0; i < 12; i++) { const s = T1 + i * GP, q = (t - s) / .5, l = C[i], k = clamp((t - s) / .1, 0, 1), dr = sgn(l[2] - l[0]); if (t < s) continue; if (t < T2) { hair(c, u => [lerp(l[0], l[2], u), lerp(l[1], l[3], u)], 0, 1, 3, 'rgba(255,255,255,.85)'); A.cut(c, l[0], l[1], l[2], l[3], 30, q, RED_, i + sd); const mx = (l[0] + l[2]) / 2, my = (l[1] + l[3]) / 2; A.splash(c, mx, my, 150, (t - s - .05) / .3, RED_, i + sd, Math.atan2(l[3] - l[1], l[2] - l[0])); if (k < 1) for (let z = 3; z >= 0; z--) { const kk = k - z * .13; if (kk <= 0) continue; c.save(); c.globalAlpha = A0 * (z ? .45 - z * .1 : 1); still(c, z ? rd : wh, me, lerp(l[0], l[2], kk), lerp(l[1], l[3], kk) + 90, .95, dr); c.restore(); } } else A.cut(c, l[0], l[1], l[2], l[3], 52, clamp((t - T2) / .5, .01, .99), RED_, i + sd); }
      if (t > T1 + 12 * GP + .02 && t < T2) { const z = easeOut(clamp((t - T1 - 12 * GP) / .1, 0, 1)); c.globalAlpha = A0; still(c, opw, op, cx, FY, 1.05 + .2 * z); }
      if (t > T2) { swirl(c, cx, cy, 1 - fin * .9, 900, 46, RED_, t, A0); for (const q of F) A.splash(c, q.f.x - cam[0], mid(q.f) - cam[1], 260, fin, RED_, sd + q.f.x); } c.restore();
      if (t > T1 + 12 * GP + .02 && t < T2) { c.globalAlpha = 1; text(c, 'HIGAN', cx, 140, 84, '#fff6f7', 'center', { sp: 40 }); }
      if (t > T2) { c.globalAlpha = Math.max(0, 1 - (t - T2) / .14) * .95; c.fillStyle = WHITE; c.fillRect(0, 0, VW, VH); } c.globalAlpha = 1;
    }, () => {
      A.impact(.1); A.split(.45); shake(22); A.dusk(1.2, .5); A.spray(h.x, h.y - 90, { pal: RED_, n: 30, sp: 900, L: 44, feather: .5, life: 2, g: 80 }); A.behind(1.2, h.x, h.y, (c, t, q) => { const a = 1 - ease(clamp((q - .4) / .6, 0, 1)), e = easeOut(clamp(t / .4, 0, 1)); A.rays(c, h.x, h.y - 80, 520 * e, t, RED_, a, 15); A.front(c, h.x, h.y - 80, 290 * e, t * .5, RED_, a); A.front(c, h.x, h.y - 80, 180 * e, -t * .9, RED_, a); });
      for (const f of L) if (!f.dead) { const x = f.x, y = f.y - f.h * .5; Lyc.mark(f, h); Lyc.mark(f, h); Lyc.mark(f, h); f.hurt((f.isBoss ? 120 : 95) * (1 + .35 * h.weapon), sgn(f.x - h.x) || 1, { heavy: 1, push: 420, x, y }); if (!f.dead) Lyc.detonate(f, h); A.hit(x, y, 190, RED_); A.spray(x, y, { pal: RED_, n: 12, sp: 560, L: 32 }); } });
  };
  // once she can be worn, her flowers are inked quietly one at a time, so the first blow never stutters
  const todo = [VIO, RED_].flatMap(p => ['leaf', 'front', 'bud', 'stem'].map(n => [n, p])), tm = setInterval(() => { if (typeof G === 'undefined' || !G.flags || !(G.flags.angel || G.flags.met_angel)) return; const q = todo.shift(); if (!q) { clearInterval(tm); if (A.im.eyes.decode) A.im.eyes.decode().catch(() => { }); return; } (q[0] === 'leaf' ? inked : A.lily)(q[0], q[1]); }, 260);
})();
