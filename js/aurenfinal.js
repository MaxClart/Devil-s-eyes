'use strict';
// ---------- AUREN'S FINAL FORM: one painted, jointed figure for the devil fight, the merge attack and the teaser ----------
// Original design (24 December 2026): a teenager, always fully covered. Silver-white hair, black horns, a broken black halo, silver and black armour over a floor-length gown,
// a red gem at the collar, two white wings above and two black wings below. Painting: E:/ArtTools/devil-frames/final/aurG.png, cut by tools/finalparts.py and tools/finalwings.py.
// AurenFinal.draw(c, t, o)   origin between her feet, about 140 px to the top of her head, facing right. Everything in o is optional:
//   dir -1|1   wings 0 folded..1 open   beat -1..1 (wing stroke)   lean radians   head radians   arm 0 down..1 raised   scythe true|false|angle (her blade)   eyes 0 closed..1   glow 0..2
//   air 0..1 (skirt lifts)   sway px the cloth trails   crouch 0..1   hand [x, y], hand2 [x, y] (exact places for her hands)
// While G.devilFight.form is set the hero wears it: drawAuren is answered here with her real pose, so timing and reach stay the same.
window.AurenFinal = (() => {
  const A = window.FINALART, V = 10, U = 7.7, OX = 430, OY = 1186, im = {}, pt = (x, y) => [(x - OX) / U, (y - OY) / U];
  for (const n of ['body', 'arm', 'hair', 'wingw', 'wingk', 'blade', 'blade-hi']) { im[n] = new Image(); im[n].src = 'art/char/final/' + n + '.webp?v=' + V; }
  const ok = n => im[n].complete && im[n].naturalWidth > 0, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, HIP = pt(470, 548), NECK = pt(400, 300), SH = pt(376, 424), SH2 = pt(520, 345), PALM = pt(742, 668), HEAD = pt(375, 190), GEM = pt(464, 360);
  const L0 = Math.hypot(PALM[0] - SH[0], PALM[1] - SH[1]), A0 = Math.atan2(PALM[1] - SH[1], PALM[0] - SH[0]);
  let dark = null; // the far arm: the same sleeve in shade
  const shade = () => { if (dark || !ok('arm')) return dark; const s = mkCanvas(im.arm.naturalWidth, im.arm.naturalHeight), k = s.getContext('2d'); k.drawImage(im.arm, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(20,10,34,.52)'; k.fillRect(0, 0, s.width, s.height); return dark = s; };
  // a picture bent by a grid: at(x, y) in her units gives where that spot goes
  const mesh = (c, pic, x0, y0, w, h, nx, ny, at, has) => { const s = [], d = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = i / nx * w, y = j / ny * h; s.push([x, y]); d.push(at((x0 + x - OX) / U, (y0 + y - OY) / U)); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (has && has[j][i] !== '1') continue; const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; tri(c, pic, s[a], s[b], s[e], d[a], d[b], d[e]); tri(c, pic, s[b], s[f], s[e], d[b], d[f], d[e]); } };
  const tri = (c, pic, s0, s1, s2, d0, d1, d2) => Doll.tri(c, pic, s0, s1, s2, d0, d1, d2);
  function bend(o, t) {
    const lean = clamp(o.lean || 0, -.5, .6), head = clamp(o.head || 0, -.4, .4), sw = clamp(o.sway || 0, -26, 26), lift = clamp(o.air || 0, -1, 1), cr = clamp(o.crouch || 0, 0, 1), br = Math.sin(t * 1.9) * .45, cl = Math.cos(lean), sl = Math.sin(lean), ch = Math.cos(head), sh = Math.sin(head), down = cr * 26, SQ = 1 - down / -HIP[1];
    return (x, y) => {
      const u = clamp((y - HIP[1]) / -HIP[1], 0, 1.05); let X = x, Y = y;
      if (y < HIP[1] + 14) { const k = sm(HIP[1] + 14, HIP[1] - 8, y); let hx = x, hy = y; const h = sm(NECK[1] + 5, NECK[1] - 5, y) * sm(-27, -17, x); if (h > 0) { const dx = x - NECK[0], dy = y - NECK[1]; hx = lerp(x, NECK[0] + dx * ch - dy * sh, h); hy = lerp(y, NECK[1] + dx * sh + dy * ch, h); } const dx = hx - HIP[0], dy = hy - HIP[1]; X = lerp(x, HIP[0] + dx * cl - dy * sl, k); Y = lerp(y, HIP[1] + dx * sl + dy * cl, k) - br * k; }
      if (u > 0) { const q = Math.pow(u, 1.5), z = (x - HIP[0]) / 45; X += -sw * q + Math.sin(t * 2.1 + x * .05 + u * 2) * 1.3 * q + z * Math.max(0, lift) * 9 * q; Y = Y * SQ - Math.abs(z) * Math.max(0, lift) * 13 * q + Math.sin(t * 2.6 + x * .11) * .8 * q + (lift < 0 ? -lift * 6 * q : 0); X += z * cr * 14 * q; if (!o.fly) Y = Math.min(Y, .6); } else Y += down;
      const hair = sm(-10, -36, x) * sm(-120, -96, y) * sm(-60, -74, y); if (hair > 0) { X += hair * (-sw * .62 + Math.sin(t * 1.7 + y * .06) * 2.2); Y += hair * (Math.sin(t * 2.2 + x * .09) * 1.8 - Math.max(0, lift) * 12 + Math.abs(sw) * -.25); }
      return [X, Y];
    };
  }
  const reach = (c, pic, s, h, back) => { const a = Math.atan2(h[1] - s[1], h[0] - s[0]), d = clamp(Math.hypot(h[0] - s[0], h[1] - s[1]) / L0, .6, 1.16), flip = Math.abs(a) > 1.9 ? -1 : 1; c.save(); c.translate(s[0], s[1]); c.rotate(a); c.scale(d, flip * lerp(1, .92, Math.abs(1 - d)) * (back ? .9 : 1)); c.rotate(-A0); const p = A.arm.at; c.drawImage(pic, (p[0] - 376) / U, (p[1] - 424) / U, A.arm.size[0] / U, A.arm.size[1] / U); c.restore(); };
  // one wing, root at (0, 0), tip to the left in the picture; the tip follows the stroke late
  function wing(c, n, x, y, s, side, ang, beat, t, ph) {
    const W = A[n]; if (!W || !ok(n)) return; const [w, h] = W.size, [rx, ry] = W.root, k = s / W.len, N = 7, d = [], q = [], late = Math.sin(t * 1.4 + ph) * .05 - beat * .35; let px = 0, py = 0, a = 0; // the spine is walked from the root outwards, every step turning a little
    const mid = []; for (let i = 0; i <= N; i++) { mid.push([px, py, a]); const st = (rx) / N * k; a += late / N * (1 + i * .25); px -= Math.cos(a) * st; py -= Math.sin(a) * st; }
    c.save(); c.translate(x, y); c.scale(side, 1); c.rotate(ang);
    for (let i = 0; i <= N; i++) { const u = 1 - i / N, m = mid[i], sx = rx * u; for (const v of [0, 1]) { q.push([sx, v * h]); const dy = (v * h - ry) * k; d.push([m[0] - Math.sin(m[2]) * dy * 1, m[1] + Math.cos(m[2]) * dy]); } }
    for (let i = 0; i < N; i++) { const b = i * 2; tri(c, im[n], q[b], q[b + 2], q[b + 1], d[b], d[b + 2], d[b + 1]); tri(c, im[n], q[b + 2], q[b + 3], q[b + 1], d[b + 2], d[b + 3], d[b + 1]); }
    const rest = w - rx; if (rest > 1) c.drawImage(im[n], rx - 1, 0, rest + 1, h, -1 * k, -ry * k, (rest + 1) * k, h * k); c.restore();
  }
  // a crown of black iron that broke, its pieces still turning where they were
  function halo(c, x, y, t, a, glowK) {
    c.save(); c.translate(x, y + Math.sin(t * 1.6) * 1.2); c.rotate(a - .1); if (glowK > 0) glow(c, 0, 0, 44, [255, 40, 60], .3 * glowK); const S = [[.1, 1.25], [1.4, 2.0], [2.2, 3.5], [3.75, 4.3], [4.5, 5.75]]; c.lineJoin = 'round';
    S.forEach(([a0, a1], i) => { const off = i % 2 ? 1.6 + Math.sin(t * 1.3 + i) * .8 : 0, P = [], Q = [], rx = 21 + off, ry = 6.4 + off * .4; for (let k = 0; k <= 9; k++) { const u = k / 9, b = lerp(a0, a1, u), w = 2.1 * Math.pow(Math.sin(PI * (.12 + u * .76)), .5); P.push([Math.cos(b) * (rx + w), Math.sin(b) * (ry + w * .75)]); Q.push([Math.cos(b) * (rx - w), Math.sin(b) * (ry - w * .75)]); } const T = lerp(a0, a1, .5), spike = [Math.cos(T) * (rx + 7), Math.sin(T) * (ry + 4.4)]; P.splice(5, 0, spike); c.beginPath(); [...P, ...Q.reverse()].forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = '#15101c'; c.fill(); c.strokeStyle = '#040207'; c.lineWidth = 1; c.stroke(); line(c, Q.slice(2, 8), i % 2 ? 'rgba(255,70,90,.95)' : 'rgba(206,196,226,.7)', .7); });
    c.restore();
  }
  // her weapon in this form is the angelic sword: a very long slim katana with swept angel wings and a halo ring at the guard (Max, 2026-12-25), not a scythe (tools/finalblade.py). Grip at (x, y), pointing along `a`; f < 0 turns the edge up
  // the picture has a small size for the fight and a large one for close views; ribbons, the light on the steel, the glow and the loose feathers are drawn live
  const steel = u => { const X = 8 + 168 * u, d = Math.max(0, X - 10) / 165; return [X, -13.5 * d * d, 6.7 - 1.8 * u]; };
  function blade(c, x, y, a, f = 1, t = G.time) {
    if (!ok('blade')) return; const T = c.getTransform(), k = Math.hypot(T.a, T.b), hi = k > 1.9 && ok('blade-hi'), p = im[hi ? 'blade-hi' : 'blade'], s = f < 0 ? -1 : 1, z = hi ? 8 : 3; c.save(); c.translate(x, y); c.rotate(a); c.scale(1, s);
    const dn = [Math.sin(a), Math.cos(a) * s], sd = [dn[1], -dn[0]], pulse = .75 + .25 * Math.sin(t * 2.1); // which way is down, seen from the sword
    for (const u of [.12, .4, .68, .95]) { const q = steel(u); glow(c, q[0], q[1], 26 - u * 8, [176, 120, 255], .09 * pulse); } glow(c, 6, 0, 30, [206, 170, 255], .13 * pulse);
    [[27, 0, '#7a4cc0', '#c9aef0'], [20, 1.7, '#f6f4fa', '#8d7ca8']].forEach(([L, ph, col, lit]) => { const P = []; for (let i = 0; i <= 9; i++) { const u = i / 9, w = Math.sin(t * 2.3 + ph - u * 4) * 5.5 * u + Math.sin(t * 1.1 + ph) * 3 * u; P.push([-44.5 + dn[0] * L * u + sd[0] * w, -6.4 + dn[1] * L * u + sd[1] * w]); } ribbon(c, P, u => 1.35 * (1 - u * .75) + .1, col, '#140c1c', .62); line(c, P.slice(1, 7), lit, .35); });
    c.drawImage(p, -48, -46, p.naturalWidth / z, p.naturalHeight / z);
    const run = (t * .55) % 2.4; if (run < 1.15) { for (const [o, wd, al] of [[0, .085, .2], [.02, .045, .38], [.032, .018, .8], [.1, .008, .55]]) { const u0 = clamp(run - .1 + o, 0, .94), u1 = clamp(run - .1 + o + wd, 0, .94); if (u1 <= u0) continue; const A0 = steel(u0), A1 = steel(u1); c.beginPath(); c.moveTo(A0[0] + 1.6, A0[1] - A0[2] * .45); c.lineTo(A1[0] + 1.6, A1[1] - A1[2] * .45); c.lineTo(A1[0] - 1.6, A1[1] + A1[2] * .46); c.lineTo(A0[0] - 1.6, A0[1] + A0[2] * .46); c.closePath(); c.fillStyle = `rgba(255,255,255,${al})`; c.fill(); } if (run > .88) { const q = steel(.97), v = (run - .88) / .27; glint(c, q[0], q[1], 13 * Math.sin(v * PI) + 1, '#fff', v); } } // a gleam runs from the guard to the tip and flashes there
    for (let i = 0; i < 4; i++) { const v = (t * .28 + i * .25) % 1, r = Math.sin(i * 7.3 + Math.floor(t * .28 + i * .25) * 3.1), o = 8 + r * 9, X = 10 + r * 14 + dn[0] * v * 34 + sd[0] * Math.sin(v * 7 + i) * 6, Y = r * 14 + dn[1] * v * 34 + sd[1] * Math.sin(v * 7 + i) * 6; c.save(); c.globalAlpha *= Math.sin(v * PI) * .9; c.translate(X, Y); c.rotate(o + Math.sin(v * 7 + i) * .9); c.beginPath(); c.moveTo(-3.2, 0); c.quadraticCurveTo(-.4, -1.7, 3.2, 0); c.quadraticCurveTo(-.4, 1.1, -3.2, 0); c.fillStyle = i % 4 ? '#f6f1ff' : '#2a1a3e'; c.fill(); c.strokeStyle = 'rgba(40,22,66,.8)'; c.lineWidth = .3; c.stroke(); c.restore(); }
    c.restore();
  }
  function draw(c, t, o = {}) {
    if (!A || !ok('body')) return; const g = o.glow === undefined ? 1 : o.glow, open = clamp(o.wings === undefined ? 1 : o.wings, 0, 1.3), beat = o.beat || 0, at = bend(o, t), up = clamp(o.arm || 0, 0, 1);
    c.save(); c.scale(o.dir || 1, 1); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const r = at(-6, -101), fl = Math.sin(t * 1.5) * .035, big = lerp(.62, 1, Math.min(1, open)), lift = (1 - open) * .95;
    if (open > .02 || !o.nowings) { glow(c, r[0], r[1] - 14, 120, [214, 190, 255], .16 * g); // far pair first, then the near one
      wing(c, 'wingk', r[0] + 9, r[1] + 12, 112 * big, -1, -.52 - lift * .55 + fl - beat * .25, beat, t, 1.4); wing(c, 'wingw', r[0] + 7, r[1] + 2, 128 * big, -1, .42 - lift * 1.25 + fl + beat * .5, beat, t, .2);
      wing(c, 'wingk', r[0] - 1, r[1] + 12, 126 * big, 1, -.6 - lift * .5 - fl - beat * .25, beat, t, 2); wing(c, 'wingw', r[0] - 3, r[1], 146 * big, 1, .46 - lift * 1.25 + fl + beat * .5, beat, t, .7); }
    const hw = A.hair, pic = im.hair, hp = at(-1, -122); if (ok('hair')) { c.save(); c.translate(hp[0], hp[1]); c.rotate((o.head || 0) + (o.lean || 0)); const sw = clamp(o.sway || 0, -26, 26); mesh(c, pic, OX - hw.size[0], OY - 120, hw.size[0], hw.size[1], 5, 3, (x, y) => { const u = clamp(-x / 45, 0, 1); return [x * .92 - sw * .4 * u, (y + 15) * .8 + 4 + u * u * (16 + Math.sin(t * 1.9 + u * 3) * 3.5) - Math.max(0, o.air || 0) * 14 * u]; }); c.restore(); }
    const sF = at(SH[0], SH[1]), sB = at(SH2[0], SH2[1]), hand = o.hand || [sF[0] + lerp(48, 34, up) + Math.sin(t * 1.3) * .8, sF[1] + lerp(32, -44, up) + Math.sin(t * 1.7) * .8]; if (o.hand2 && shade()) reach(c, dark, sB, o.hand2, 1); if (o.behind) o.behind(c);
    const b = A.body; mesh(c, im.body, b.at[0], b.at[1], b.size[0], b.size[1], b.grid[0], b.grid[1], at, b.has);
    if (o.eyes !== undefined && o.eyes < .5) { const e = at(...pt(384, 241)), f = at(...pt(443, 222)); for (const [q, w, h] of [[e, 4.4, 2.6], [f, 1.9, 2.6]]) { ell(c, q[0], q[1], w, h, '#fbf2f6'); line(c, [[q[0] - w, q[1] + .6], [q[0], q[1] + 1.9], [q[0] + w, q[1] + .3]], '#2a1624', .8); } } else if (g > 0) { const e = at(...pt(384, 241)); glow(c, e[0], e[1], 7, [255, 40, 70], .5 * g); }
    const m = at(GEM[0], GEM[1]), be = Math.pow(Math.max(0, Math.sin(t * 2.1)), 8); glow(c, m[0], m[1], 17 + be * 9, [255, 30, 60], (.5 + be * .35) * g);
    const scy = () => { if (!o.scythe) return; c.save(); c.translate(hand[0], hand[1]); c.scale(1.15, 1.15); blade(c, 0, 0, o.scythe === true ? lerp(-.95, -.62, up) : o.scythe, 1, t); c.restore(); }; scy(); if (o.held) o.held(c); if (ok('arm')) reach(c, im.arm, sF, hand);
    const h = at(HEAD[0], -153); halo(c, h[0], h[1], t, (o.head || 0) + (o.lean || 0) * .8, g); c.restore();
  }
  // ---- worn by the hero in the devil fight: her own rig decides where hands, scythe and head are
  const S = { off: 0, sw: 0, v: 0, t: 0, air: 0 }, SC = .87;
  const on = h => G.devilFight && G.devilFight.form && h === G.hero && !['dead', 'sit', 'wake'].includes(h.state) && ok('body');
  const d0 = drawAuren; drawAuren = function (c, h, P, R) {
    if (!on(h)) return d0.apply(this, arguments); const t = G.time, dt = clamp(t - S.t, 0, .05); S.t = t; const to = clamp(h.vx * h.dir * .06, -22, 24); S.off = h.state === 'atk' ? 1.169 : damp(S.off, 0, 10, dt); for (let i = 0; i < 4; i++) { S.v += ((to - S.sw) * 90 - S.v * 9) * dt / 4; S.sw += S.v * dt / 4; } S.air = damp(S.air, h.ground ? 0 : clamp(h.vy / 700, -1, 1), 9, dt);
    const k = GK / SC, q = p => [p[0] * k, p[1] * k], dash = h.state === 'dodge', f2 = Math.abs(P.sf) < .15 ? .15 * sgn(P.sf) : P.sf, ang = P.sa + Math.atan2(f2 * Math.sin(S.off), Math.cos(S.off)) /* in a swing the tip runs where the scythe's tip ran, so reach and hits stay the same */, scy = c2 => { if (h.noScythe) return; c2.save(); c2.scale(1 / SC, 1 / SC); blade(c2, R.grip[0] * GK, R.grip[1] * GK, ang, f2); c2.restore(); }, back = P.sx < 3 && !P.two, born = clamp((t - (G.devilFight.born || 0)) / .7, 0, 1), pop = 1 - Math.pow(1 - born, 3) * Math.cos(born * 9);
    c.save(); c.translate(0, -(h.lift || 0) * .7); c.scale(SC, SC); const hy = (h.lift || 0) * .7 / SC, hF = q(R.hF), hB = q(R.hB); hF[1] += hy; hB[1] += hy; if (P.two) { hB[0] = R.grip[0] * k - Math.cos(ang) * 24; hB[1] = R.grip[1] * k + hy - Math.sin(ang) * 24; } /* both hands on the hilt */ const grip = c2 => { c2.save(); c2.translate(0, hy); scy(c2); c2.restore(); };
    draw(c, t, { lean: P.lean * .75 + (dash ? .3 : 0), head: P.head * .7, sway: S.sw, air: S.air, crouch: h.state === 'heal' ? .5 : clamp(P.hy / 30, 0, .4), fly: !h.ground, wings: lerp(.74, 1.05, clamp(h.wo, 0, 1)) * pop, beat: clamp(h.wb * 1.6, -1, 1), hand: hF, hand2: P.two || h.state === 'atk' || h.state === 'heal' ? hB : null, behind: back ? grip : null, held: back ? null : grip, glow: 1 + h.pulse * .6 }); c.restore();
  };
  // her four wings alone, rooted at 0, 0 (for pictures where they are bigger than she is)
  const wings = (c, t, open = 1, beat = 0) => { if (!ok('wingw') || !ok('wingk')) return; const fl = Math.sin(t * 1.5) * .035, big = lerp(.62, 1, Math.min(1, open)), lift = (1 - open) * .95; c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; for (const d of [-1, 1]) { wing(c, 'wingk', d * -1, 11, 122 * big, d, -.56 - lift * .5 - fl * d - beat * .25, beat, t, 1.4 + d * .3); wing(c, 'wingw', d * -3, 0, 142 * big, d, .44 - lift * 1.25 + fl * d + beat * .5, beat, t, .4 - d * .3); } c.restore(); };
  return { draw, wings, blade, scythe: blade, height: 140, scale: SC, on };
})();
