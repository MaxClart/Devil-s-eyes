'use strict';
// ---------- the wings of the Lycoris creatures as white feathers, and the bones of the Lycoris Angel ----------
// Replaces Angel.wing for every wing that is not a flat silhouette.
{
  const wing0 = Angel.wing, soft = AN.soft, INK = '#5b4c7e', FE = '#7f72a6';
  // white feathers in three layers, each one throwing a flat lavender shadow on the next
  Angel.wing = function (c, rx, ry, axis, spread, size, mir, o, seed = 0, far = false) {
    if (o.flat) return wing0.call(this, c, rx, ry, axis, spread, size, mir, o, seed, far);
    const dc = o.decay || 0, t = o.t || 0, S = size * lerp(.6, 1, spread), open = lerp(.22, 1, spread), br = Math.sin(t * 1.3 + seed) * .025, tn = (a, b) => { const v = far ? gmix(a, '#7f6fb4', .42) : a; return dc > .01 ? gmix(v, b, dc * .85) : v; }, lw = clamp(S / 210, .45, 1);
    c.save(); c.translate(rx, ry); c.rotate(axis); c.scale(1, mir); c.lineJoin = c.lineCap = 'round';
    const A = [[0, 0], [.13, -.14], [.3, -.18], [.47, -.11], [.62, .0]].map(p => [p[0] * S, p[1] * S * lerp(.6, 1, spread)]), arm = u => { const f = clamp(u, 0, 1) * 4, i = Math.min(3, f | 0), k = f - i, a = A[Math.max(0, i - 1)], b = A[i], d = A[i + 1], e = A[Math.min(4, i + 2)], h = j => .5 * (2 * b[j] + (d[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * k * k + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * k * k * k); return [h(0), h(1)]; };
    const W0 = tn('#ffffff', '#c8bec8'), W1 = tn('#f3effb', '#b0a5b2'), W2 = tn('#cfc5e8', '#8f8294'), W3 = tn('#a394cf', '#63576c'), ln = tn(FE, '#4a3f50'), vi = tn('#a46ad8', '#6a5668');
    // [count, arm from, to, angle inner, tip, length inner, tip, half width, bend]
    const rows = [[o.lite ? 8 : 12, .1, 1, 1.52, .0, .38, .7, .044, -.14], [o.lite ? 7 : 11, .08, .95, 1.42, .2, .25, .4, .036, -.1], [o.lite ? 6 : 10, .05, .88, 1.32, .34, .14, .2, .03, -.06]];
    rows.forEach((R, r) => { for (let i = 0; i < R[0]; i++) {
      const u = i / (R[0] - 1), hs = ((i * 37 + r * 17 + seed * 23) % 11) / 11; if (dc > .15 && hs < (dc - .15) * (r ? .45 : .62)) continue; // rotted feathers are gone
      const p = arm(lerp(R[1], R[2], u)), L = S * lerp(R[5], R[6], Math.pow(u, .8)) * (1 + (hs - .5) * .14) * (1 - (r ? 0 : dc * .25 * hs)), an = lerp(R[3], R[4], Math.pow(u, .85)) * open + (1 - open) * .12 + br * (1 + u) + Math.sin(t * 1.7 + i * .6 + seed) * .018 + dc * .28 * hs, w = S * R[7] * (1 + (hs - .5) * .2) * (o.lite ? 1.3 : 1), b = R[8] * L, C = Math.cos(an), Z = Math.sin(an), at = (x, y) => [p[0] + C * L * x - Z * y, p[1] + Z * L * x + C * y], tip = at(1, b);
      const vane = () => { c.beginPath(); c.moveTo(p[0], p[1]); const a1 = at(.3, -w * 1.15 + b * .03), a2 = at(.82, -w * 1.2 + b * .5), a3 = at(.88, w * .7 + b * .62), a4 = at(.36, w * 1.3 + b * .06); c.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], tip[0], tip[1]); c.bezierCurveTo(a3[0], a3[1], a4[0], a4[1], p[0], p[1]); c.closePath(); };
      vane(); c.fillStyle = soft(c, p[0], p[1], tip[0], tip[1], [0, W3], [r ? .2 : .34, W2], [r ? .5 : .58, W1], [.78, W0], [1, r ? W0 : tn('#e2d2f7', '#a698a8')]); c.fill();
      c.save(); vane(); c.clip(); const s1 = at(.2, w * .5), s2 = at(.6, w * .55 + b * .25), s3 = at(.98, b); ribbon(c, [s1, s2, s3], v => w * .5 * (1 - v * .55), W2); if (!o.lite || !r) for (const v of [.44, .62, .78]) { const a = at(v, b * v * v - w * .1), e = at(v + .1, b * v * v - w * 1.05); line(c, [a, e], ln, lw * .5); } c.restore();
      vane(); c.strokeStyle = ln; c.lineWidth = lw * (r ? .8 : .95); c.stroke(); line(c, [at(.1, 0), at(.5, b * .22), at(.94, b * .9)], r ? W2 : ln, lw * .6); if (!r && i % 3 === 1 && dc < .5) { const e = at(.97, b); ell(c, e[0], e[1], lw * 1.6, lw * 1.6, vi); }
    } });
    const top = [], bot = []; for (let i = 0; i <= 14; i++) { const u = i / 14, p = arm(u), w = S * .042 * (1 - u * .82) + .8; top.push([p[0] - w * .25, p[1] - w]); bot.unshift([p[0] + (i % 2 ? w * .4 : 0), p[1] + w * (1.1 + .7 * (i % 2))]); } blob(c, top.concat(bot), soft(c, 0, -S * .2, 0, S * .06, W0, W1, W2), ln, lw); line(c, top.map(p => [p[0], p[1] + S * .012]), W0, lw * 1.4); c.restore();
  };
  // Her old drawn figure was removed on 2026-12-25 (Max wants only the painted one). What is left is the bones: where her six wings hang for a pose.
  // Angel.draw itself, the painted model, is in js/angeldoll.js. Copy of the old drawing: E:/all/Devils Eye backups/2026-12-25 before old Queen removed/
  Angel.rig = function (c, o) {
    const lean = o.lean || 0, kn = o.kn || 0, dy0 = o.dy || (kn ? kn * 58 : 0), sp = o.wing === undefined ? 0 : o.wing, dy = -66, R0 = [-4 * Math.cos(lean) - dy * Math.sin(lean), -120 + dy0 - 4 * Math.sin(lean) + dy * Math.cos(lean)], oo = { ...o, wsz: (o.wsz || 1) * .92 };
    if (sp > .01 || o.showWing) { this.wings(c, R0, sp, oo, 'far'); this.wings(c, R0, sp, oo, o.wingFront ? 'low' : 'near'); } if (o.wingFront) this.wings(c, R0, sp, oo, 'high');
  };
}
