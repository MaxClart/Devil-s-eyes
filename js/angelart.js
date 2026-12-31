'use strict';
// ---------- the Lycoris Angel: one figure, drawn for the boss (large) and for the player (small) ----------
// Everything is in body units, facing +x, feet at (0,0), about 250 tall. Callers scale it.
const ANG = { skin: '#f1e4f7', skin2: '#cdb4e0', hairD: '#1e0a38', hairM: '#7a3fc8', hairL: '#eddcff' };
const gmix = (col, g, k) => { const m = s => s[0] === 'r' ? s.match(/\d+/g).map(Number) : [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; const a = m(col), b = m(g); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };
const Angel = {
  // one feather: a tapering curved vane with a shaft. a = direction, L = length, w = half width, k = sideways bend
  feather(c, x, y, a, L, w, k, fill, shaft, lw) {
    const dx = Math.cos(a), dy = Math.sin(a), at = (u, v) => [x + dx * L * u - dy * v, y + dy * L * u + dx * v], b = k * L, tip = at(1, b);
    const p1 = at(.28, -w * 1.05 + b * .02), p2 = at(.74, -w * 1.1 + b * .42), q1 = at(.8, w * .85 + b * .5), q2 = at(.3, w * 1.15 + b * .05), s1 = at(.55, b * .2);
    c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], tip[0], tip[1]); c.bezierCurveTo(q1[0], q1[1], q2[0], q2[1], x, y); c.closePath();
    c.fillStyle = fill; c.fill(); c.strokeStyle = this.edge || '#1a0a2a'; c.lineWidth = lw; c.stroke();
    if (shaft) { c.beginPath(); c.moveTo(x + dx * L * .12, y + dy * L * .12); c.quadraticCurveTo(s1[0], s1[1], lerp(x, tip[0], .93), lerp(y, tip[1], .93)); c.strokeStyle = shaft; c.lineWidth = lw * .6; c.stroke(); }
  },
  // one great wing (Max's reference): curved bare leading edge, dense scales at the shoulder, rows of coverts, long separated flight feathers.
  // Built along +x with the leading edge on -y. mir = -1 for the wings on her left.
  wing(c, rx, ry, axis, spread, size, mir, o, seed = 0, far = false) {
    const dc = o.decay || 0, t = o.t || 0, S = size * lerp(.6, 1, spread), open = lerp(.22, 1, spread), col = (a, b) => dc > .01 ? gmix(a, b, dc * .85) : a, br = Math.sin(t * 1.3 + seed) * .025;
    c.save(); c.translate(rx, ry); c.rotate(axis); c.scale(1, mir); c.lineJoin = 'round';
    const A = [[0, 0], [.13, -.13], [.3, -.17], [.46, -.1], [.6, .0]].map(p => [p[0] * S, p[1] * S * lerp(.6, 1, spread)]);
    const arm = u => { const f = clamp(u, 0, 1) * 4, i = Math.min(3, f | 0), k = f - i, a = A[Math.max(0, i - 1)], b = A[i], d = A[i + 1], e = A[Math.min(4, i + 2)], h = j => .5 * (2 * b[j] + (d[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * k * k + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * k * k * k); return [h(0), h(1)]; };
    const g = (r, a, b, d) => { const q = c.createRadialGradient(0, 0, S * .05, 0, 0, S * r); q.addColorStop(0, a); q.addColorStop(.55, b); q.addColorStop(1, d); return q; }, sh = far ? .22 : 0, tone = (a, b) => gmix(col(a, b), '#3a1a5c', sh);
    const long = g(1.12, tone('#6a35a8', '#4e4250'), tone('#c9a4ec', '#85788a'), tone('#fbf4ff', '#b8aeb8')), mid = g(.85, tone('#8650c0', '#574a5a'), tone('#dcc2f4', '#938695'), tone('#fffaff', '#c0b6c0')), sm = g(.62, tone('#a272d4', '#635666'), tone('#f0e2fc', '#a196a4'), tone('#ffffff', '#c8bec8'));
    if (o.flat) { this.edge = o.edge || o.flat; }
    const vein = o.flat ? null : dc > .5 ? 'rgba(90,60,80,.6)' : 'rgba(122,52,168,.6)', lw = clamp(S / 130, .55, 1.25);
    // [count, arm from, arm to, angle inner, angle tip, length inner, length tip, half width, bend, fill]
    const rows = [[13, .12, 1, 1.5, .02, .4, .66, .03, -.13, long], [12, .1, .94, 1.42, .16, .29, .4, .028, -.1, mid], [12, .07, .88, 1.36, .28, .19, .24, .024, -.08, mid], [12, .05, .82, 1.3, .36, .115, .14, .02, -.05, sm]];
    rows.forEach((R, r) => { if (o.lite && r % 2) return; const N = o.lite ? 9 : R[0]; for (let i = 0; i < N; i++) {
      const u = i / (N - 1), hs = ((i * 37 + r * 17 + seed * 23) % 11) / 11; if (dc > .15 && hs < (dc - .15) * (r ? .45 : .62)) continue; // rotted feathers are gone
      const p = arm(lerp(R[1], R[2], u)), len = S * lerp(R[5], R[6], Math.pow(u, .8)) * (1 + (hs - .5) * .12) * (1 - (r ? 0 : dc * .25 * hs)), an = lerp(R[3], R[4], Math.pow(u, .85)) * open + (1 - open) * .12 + br * (1 + u) + Math.sin(t * 1.7 + i * .6 + seed) * .018 + dc * .28 * hs;
      this.feather(c, p[0], p[1], an, len, S * R[7] * (o.lite ? 1.35 : 1) * (1 + (hs - .5) * .2), R[8], o.flat || R[9], r < 3 ? vein : null, r ? lw * .85 : lw);
      if (!r && !o.flat && dc < .5 && i % 3 === 1) { const e = [p[0] + Math.cos(an) * len * .985 - Math.sin(an) * len * R[8], p[1] + Math.sin(an) * len * .985 + Math.cos(an) * len * R[8]]; ell(c, e[0], e[1], 1.7, 1.7, LYC.gold); } // lycoris pollen on the tips
    } });
    // the smooth arm over the feather roots
    const top = [], bot = []; for (let i = 0; i <= 12; i++) { const u = i / 12, p = arm(u), w = S * .036 * (1 - u * .8) + 1; top.push([p[0] - w * .25, p[1] - w]); bot.unshift([p[0], p[1] + w * (1 + .35 * (i % 2))]); }
    blob(c, top.concat(bot), o.flat || sm, this.edge || '#1a0a2a', 1.6); this.edge = null; if (!o.flat) line(c, top, dc > .5 ? 'rgba(150,130,140,.5)' : 'rgba(255,120,180,.75)', 1.1);
    c.restore();
  },
  // three pairs, like a seraph: raised, spread and lowered. which: 'far' (ahead of her), 'near' (behind her), 'low' or 'high' limit the near set
  wings(c, r, sp, o, which) {
    const z = 235 * (o.wsz || 1), fl = o.flap || 0, dr = (o.decay || 0) * .3, far = which === 'far', m = far ? 1 : -1, x = far ? (o.wb || 0) : (o.wa || 0);
    const one = (k, up, sz, f, sw) => { const th = lerp(2.6 - (o.kn || 0) * .5, up, sp) + dr * (1 - (o.kn || 0)) - fl * f, an = far ? -PI / 2 + th - x * sw : -PI / 2 - th + x * sw; this.wing(c, r[0] + m * 3, r[1] + k * 5, an, sp, z * sz * (far ? .94 : 1), m, o, k + (far ? 3 : 0), far); };
    if (which !== 'high') one(2, 1.98, .8, .16, .55);
    if (which !== 'low') { one(1, .32, .88, .2, .85); one(0, 1.08, 1.1, .3, 1); }
  },
  // Redesign after Max's second reference: porcelain skin, tousled silver curls, a burning halo, thin ink lines.
  // o: t time, lean, head tilt, kn kneel 0..1, eye 0..1, wing 0..1, wa/wb near/far wing swing, flap, decay 0..1, armF/armB hands,
  //    hairPts simulated strands, wall 0..1 vines still holding her, cry 0..1, crown halo size, glow, brooch, sway, wingFront.
  draw() { },
};
