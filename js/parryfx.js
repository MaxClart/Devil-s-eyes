'use strict';
// ---------- what a turned blow looks like: ink and crimson thrown from the place where the blades meet ----------
// It runs on its own real clock, so it lives through the freeze. A plain one is a small burst. A perfect one darkens the world for a moment, leaves only the two of them lit, and splits the picture open.
const ParryFX = { list: [], last: -9 };
{
  const INK = '#0b0307', BLOOD = '#c4102a', HOT = '#ff3b46', BONE = '#fff3e8', DEEP = '#5e0818';
  // a tapered stroke from r0 to r1 along an angle, a little bent, like one pull of a loaded brush
  const spike = (c, a, r0, r1, w, bend) => { const ca = Math.cos(a), sa = Math.sin(a), P = (r, s) => [ca * r - sa * s, sa * r + ca * s], m = lerp(r0, r1, .3); c.moveTo(...P(r0, -w * .35)); c.quadraticCurveTo(...P(m, -w + bend), ...P(r1, bend * 2.2)); c.quadraticCurveTo(...P(m, w + bend), ...P(r0, w * .35)); c.closePath(); };
  // a brush pulled along a path: at(u, v) gives the point, u along it (-1..1), v across (-1..1). It is made of hairs, so its edge is ragged, its ends fray, and it dries out hair by hair as `dry` goes 0..1
  const HAIRS = {}; const hairs = (n, seed) => HAIRS[n + ':' + seed] || (HAIRS[n + ':' + seed] = (() => { const r = rng(seed * 97 + n), H = []; for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 - 1 + r(-.04, .04), e = Math.abs(v), k = 1 - Math.pow(e, 1.5) * .5; H.push({ v, a: -k * r(.7, 1) , b: k * r(.7, 1), w: r(.7, 2.3), d: clamp(r(.25, 1.25) - e * .45, .05, 1), j: r(-1, 1), c: e > .8 ? 0 : e > .4 ? r() < .22 ? 2 : r() < .3 ? 0 : 1 : r() < .14 ? 1 : r() < .12 ? 3 : 4 }); } return H; })());
  const brush = (c, at, n, half, seed, dry, cols, cover = 1) => {
    const H = hairs(n, seed), N = 12; for (let k = 0; k < 5; k++) { c.beginPath(); for (const h of H) if (h.c === k && h.d > dry) { const live = clamp((h.d - dry) * 5, 0, 1), a = lerp(0, h.a, .35 + .65 * live), b = lerp(0, h.b, .35 + .65 * live) * 1, w = h.w / n * live * cover, P = []; for (let i = 0; i <= N; i++) { const u = lerp(a, b, i / N), t = Math.sin(i / N * PI), v = h.v * (1 - Math.pow(Math.abs(u), 2.4) * .72) + h.j * .05 * Math.sin(u * 7 + h.j * 9); P.push([u, v, w * Math.pow(t, .55)]); } P.forEach((q, i) => { const m = at(q[0], q[1] - q[2]); i ? c.lineTo(m[0], m[1]) : c.moveTo(m[0], m[1]); }); for (let i = N; i >= 0; i--) { const m = at(P[i][0], P[i][1] + P[i][2]); c.lineTo(m[0], m[1]); } c.closePath(); } c.fillStyle = cols[k]; c.fill(); }
  };
  const CUT = [INK, BLOOD, DEEP, HOT, BONE], RED1 = [INK, BLOOD, DEEP, HOT, '#e01c34'], INKY = [INK, '#1c0810', INK, DEEP, '#14060c'], VIOL = ['#0c0516', '#8a48ea', '#43198a', '#b98aff', '#efe6ff'];
  Object.assign(ParryFX, { brush, spike, CUT, RED1, INKY, VIOL }); // shared with js/powerfx.js
  ParryFX.make = (h, by, P, x, y) => {
    const r = rng((G.time * 1000 | 0) + 7), D = h.dir, soft = P && G.play - ParryFX.last < 1.1; if (P) ParryFX.last = G.play; // two in quick succession: the second does not darken the world again
    const n = P ? 34 : 13, S = []; for (let i = 0; i < n; i++) { const fwd = r() < .68, a = fwd ? (D > 0 ? 0 : PI) + r(-1.25, 1.25) : r(0, TAU); S.push({ a, r: (P ? r(120, 390) : r(66, 160)) * (fwd ? 1 : .62), w: P ? r(7, 24) : r(5, 13), b: r(-12, 12) * (P ? 1 : .4), n: r(1, 9) | 0, k: i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0, d: r(0, .05) }); }
    const L = []; if (P) for (let i = 0; i < 54; i++) L.push({ a: i / 54 * TAU + r(-.05, .05), r: r(250, 430), w: r(2, 9), k: r() < .35 }); // lines that rush out of the frame
    const O = []; for (let i = 0; i < (P ? 46 : 12); i++) { const a = (D > 0 ? 0 : PI) + r(-1.5, 1.5), v = P ? r(380, 1500) : r(180, 620); O.push({ a, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (P ? 160 : 60), s: P ? r(2, 9) : r(1.4, 4), k: r() < .1 ? 2 : r() < .5 ? 1 : 0, l: r(.4, .95) }); }
    ParryFX.list.push({ h, by, P, x, y, D, t: 0, S, L, O, dark: P ? soft ? .3 : .88 : 0, life: P ? 1.05 : .42, tilt: -1.02 * D + r(-.08, .08) }); if (ParryFX.list.length > 4) ParryFX.list.shift();
  };
  // camera: a kick toward the blow, let go slowly
  ParryFX.zoom = () => { let z = 0, at = null; for (const e of ParryFX.list) { const t = e.t, q = e.P ? t < .035 ? t / .035 : t < .2 ? 1 : 1 - ease(clamp((t - .2) / .32, 0, 1)) : 1 - ease(clamp(t / .2, 0, 1)), k = q * (e.P ? .13 : .025); if (k > z) { z = k; at = e; } } return at && G.opts.shake ? [1 + z, at] : null; };
  const under = (c, e) => { // behind the two of them
    const t = e.t, D = e.D;
    if (e.P) {
      const A = 1 - ease(clamp((t - .14) / .3, 0, 1)), g = 1 + easeOut(clamp(t / .3, 0, 1)) * .8; if (A > 0) { c.globalAlpha = A; for (const k of [0, 1]) { c.beginPath(); for (const l of e.L) if (l.k === !!k) spike(c, l.a, l.r * g + 900, l.r * g * (.72 + .28 * g), l.w * (k ? .7 : 1.5) * A, 0); c.fillStyle = k ? BONE : BLOOD; c.fill(); } c.globalAlpha = 1; }
      // the great cut
      const o = easeOut(clamp(t / .045, 0, 1)), dry = clamp((t - .19) / .3, 0, 1), W = 52 * (1 - dry * .5); if (dry < 1) { const cutAt = (ang, L, w, sd, cols) => { const ca = Math.cos(ang), sa = Math.sin(ang); brush(c, (u, v) => { const x = u * L, y = v * w + Math.sin(u * 2.2 + 1) * w * .22; return [x * ca - y * sa, x * sa + y * ca]; }, 40, w, sd, dry, cols, 1.25); }; cutAt(e.tilt + .66 * D, 430 * o, W * .5, 3, RED1); cutAt(e.tilt, 660 * o, W * 1.25, 5, INKY); cutAt(e.tilt, 690 * o, W, 1, CUT); }
    }
    // the splash: grows in a blink, hangs, then is eaten from the middle outward
    const T0 = e.P ? .2 : .06, T1 = e.P ? .5 : .34, grow = easeOut(clamp(t / (e.P ? .05 : .04), 0, 1)) * (1 + clamp(t - T0, 0, 1) * .5), eat = clamp((t - T0) / (T1 - T0), 0, 1); if (eat < 1) for (const q of e.S) { const ca = Math.cos(q.a), sa = Math.sin(q.a), R = q.r * grow, w = q.w * (e.P ? 1.25 : 1.1); brush(c, (u, v) => { const x = R * (.5 + u * .5), y = v * w * (.35 + 1.1 * (1 - Math.abs(u - .1))) * .8 + q.b * (u + 1) * (u + 1) * .5; return [x * ca - y * sa, x * sa + y * ca]; }, e.P ? 9 : 6, w, q.n, eat, [RED1, INKY, CUT][q.k], 1.5); }
  };
  const over = (c, e) => { // in front of them
    const t = e.t, D = e.D, P = e.P;
    // the shock: a ring from a brush that has almost run dry
    { const T = P ? .2 : .03, q = clamp((t - T) / (P ? .44 : .28), 0, 1); if (q > 0 && q < 1) { const R = (P ? 400 : 150) * easeOut(q) + 20, w = (P ? 26 : 8) * (1 - q * .6); for (let i = 0; i < 5; i++) { const m = i * 1.27 + e.S[i].b * .04; brush(c, (u, v) => { const a = m + u * .78, r = R + v * w + Math.sin(u * 5 + i) * 3; return [Math.cos(a) * r, Math.sin(a) * r * .95]; }, 12, w, 11 + i, .25 + q * .75, i % 2 ? INKY : P ? RED1 : CUT, 1); } } }
    // the heart of it: white where steel meets steel
    { const q = clamp(t / (P ? .24 : .1), 0, 1); if (q < 1) { const R = (P ? 46 : 22) * (1 - q * q), N = 8; glow(c, 0, 0, R * 3.2, [255, 120, 110], .8 * (1 - q)); for (const [m, col] of [[1.2, INK], [1, BONE]]) { c.beginPath(); for (let i = 0; i < N * 2; i++) { const a = i / N / 2 * TAU + e.tilt, l = R * m * (i % 2 ? .24 : i % 4 ? .62 : 1.25); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); } c.closePath(); c.fillStyle = col; c.fill(); } } }
    // drops and splinters: still while the world is held, then they fly
    const u = Math.max(0, t - (P ? .19 : .06)), K = 4.2; if (u) for (const o of e.O) { const q = u / o.l; if (q >= 1) continue; const m = (1 - Math.exp(-K * u)) / K, x = o.vx * m + Math.cos(o.a) * 64, y = o.vy * m + Math.sin(o.a) * 64 + 720 * u * u, vx = o.vx * Math.exp(-K * u), vy = o.vy * Math.exp(-K * u) + 1440 * u, a = Math.atan2(vy, vx), s = o.s * (1 - q * q) * Math.min(1, u / .05 + .12), l = s * (1.5 + Math.hypot(vx, vy) / 340); c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); if (o.k === 2) { c.moveTo(-l, 0); c.lineTo(0, -s * .55); c.lineTo(l * .8, 0); c.lineTo(0, s * .55); } else { c.moveTo(-l * 1.6, 0); c.quadraticCurveTo(0, -s, s, 0); c.quadraticCurveTo(0, s, -l * 1.6, 0); } c.closePath(); c.fillStyle = [BLOOD, INK, BONE][o.k]; c.fill(); if (o.k !== 1 && s > 2.5) { c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); } c.restore(); }
  };
  // the blade sweeps the blow up and away
  const arc = (c, e) => { const t = e.t - .2; if (!e.P || t < 0 || t > .4) return; const h = e.h, V = window.AurenFinal && AurenFinal.on(h), s = easeOut(clamp(t / .13, 0, 1)), f = ease(clamp((t - .1) / .3, 0, 1)), a0 = lerp(1.15, -1.7, f * .5), a1 = lerp(1.15, -2.25, s); if (a0 <= a1) return; c.save(); c.translate(h.x, h.y - 62); c.scale(h.dir, 1); const R = V ? 205 : 160, w = 34; brush(c, (u, v) => { const k = (u + 1) / 2, a = lerp(a0, a1, k), r = R + v * w * (.25 + .75 * k) - 10 * (1 - k); return [Math.cos(a) * r, Math.sin(a) * r * .96]; }, 34, w, 21, f, V ? VIOL : CUT, 1.25); c.restore(); };
  ParryFX.paint = (c, e) => { for (const fn of [under, over]) { c.save(); c.translate(e.x, e.y); fn(c, e); c.restore(); } arc(c, e); };
  const uf = update; update = function (rdt) { if (G.state === 'play') { for (const e of ParryFX.list) e.t += rdt; ParryFX.list = ParryFX.list.filter(e => e.t < e.life); } uf(rdt); };
  const lr = loadRoom; loadRoom = function () { ParryFX.list = []; return lr.apply(this, arguments); };
  const dw = drawWorld; drawWorld = function (c, dt) {
    if (!ParryFX.list.length) return dw(c, dt); const Z = ParryFX.zoom(), cx = G.cam.x + G.cam.sx, cy = G.cam.y + G.cam.sy; c.save(); if (Z) { const px = clamp(Z[1].x - cx, 0, VW), py = clamp(Z[1].y - cy, 0, VH); c.translate(px, py); c.scale(Z[0], Z[0]); c.translate(-px, -py); }
    dw(c, dt); c.save(); c.translate(-cx, -cy);
    for (const e of ParryFX.list) {
      const k = e.dark * (1 - ease(clamp((e.t - .17) / .24, 0, 1))), at = fn => { c.save(); c.translate(e.x, e.y); fn(c, e); c.restore(); };
      if (k > .01) { c.fillStyle = `rgba(9,2,6,${k})`; c.fillRect(cx - 40, cy - 40, VW + 80, VH + 80); }
      at(under); if (e.t < (e.P ? .8 : .36)) { const b = e.by; if (b && b.draw && b.boxes && !b.dead) { c.save(); b.draw(c); c.restore(); } c.save(); e.h.draw(c); c.restore(); } arc(c, e); at(over);
    }
    c.restore(); c.restore();
  };
}
