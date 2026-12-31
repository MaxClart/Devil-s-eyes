'use strict';
// ---------- THE WAKING, part 2: the shots, the cut between them, and how the game plays it (see devilwake.js) ----------
{
  const { wingsAt, sp, sg, sh, beat, slam, rays, star, spearAt, bigEye, devilFace, stage, aur, streaks, subtitle, SC, SPEARS, HIT, stuckPose, hangPose } = Object.assign({}, DW, { HIT: DW.HIT }), P2 = Math.PI * 2;
  const FACE = { iris: ['#3a0614', '#c01844', '#ffa6b4'], hair: ['#ffffff', '#f3f1fa', '#c4bedd', '#8f86b6'] };
  const wash = (c, a, col = '255,255,255') => { if (a > .01) { c.fillStyle = `rgba(${col},${Math.min(1, a)})`; c.fillRect(0, 0, VW, VH); } };
  const dark = (c, a) => wash(c, a, '3,0,5');
  // hits so far at time t
  const hitsAt = t => HIT.filter(h => t >= h).length;
  // the time inside the shot is slowed after the last spear
  const slow = t => t < 15.05 ? t : t < 17.0 ? 15.05 + (t - 15.05) * .16 : t;
  // face of the Devil on a crimson ground with rays
  function devilShot(c, t, u) {
    c.fillStyle = rg(c, 640, 330, 40, 900, '#8a1630', [.5, '#3a0816'], '#08010a'); c.fillRect(0, 0, VW, VH);
    rays(c, 640, 360, 80, t, 'rgba(255,90,110,.28)', 300, 1200, 40, 2);
    const wake = sg(t, 2.5, 3.5), scream = sg(t, 3.0, 3.3) * (1 - .25 * sg(t, 5.0, 5.1)), z = 3.1 + 1.0 * sg(t, 2.4, 5.0) + .9 * sg(t, 5.1, 5.4) - .6 * sg(t, 7.0, 7.9);
    const j = t > 3 && t < 7.2 ? sh(t, 3 + 5 * scream, 60) : sh(t, 1.4, 20);
    c.save(); c.translate(j[0], j[1]); devilFace(c, 640, 330, z, t, { eyes: wake, more: sg(t, 2.9, 4.4), grin: .2 + .95 * scream, look: [Math.sin(t * 3) * .3, .2], lit: .8, halo: sg(t, 2.4, 3.6), rot: Math.sin(t * 2) * .02 }); c.restore();
    glow(c, 640 - 17 * z * .45, 330 - 34 * z, 160 * z * .3, RED, .5 * wake);
    return { shake: t > 3.0 && t < 5.4 ? 6 : 1, flash: t > 2.25 && t < 2.32 ? 1 : t > 3.0 && t < 3.06 ? .8 : 0, neg: t >= 2.3 && t < 2.37 ? 1 : t >= 5.2 && t < 5.27 ? 2 : 0 };
  }
  // the first shot: a black screen and the Eye
  function eyeShot(c, t) {
    c.fillStyle = '#030004'; c.fillRect(0, 0, VW, VH); const b = beat(t, [.5, 1.15, 1.75, 2.0]);
    bigEye(c, 640, 360, 150 + 40 * sg(t, .6, 2.3), t, { beat: b, grow: sg(t, .8, 2.3) * 1.3, lid: 1 - sg(t, 1.9, 2.25), dil: .35 + .3 * b });
    c.fillStyle = rg(c, 640, 360, 200, 760, 'rgba(0,0,0,0)', 'rgba(0,0,0,.9)'); c.fillRect(0, 0, VW, VH); dark(c, 1 - sg(t, 0, .5));
    return { shake: b * 3, neg: 0, flash: 0 };
  }
  // the volley
  function volley(c, t, tt) {
    const k = hitsAt(t), last = HIT[Math.max(0, k - 1)] || 0, since = t - last, ix = HIT.findIndex(h => h - .62 <= t && t < h + .55), i = ix < 0 ? Math.min(k, 10) : ix, h = HIT[i];
    const zoom = .74 + .022 * Math.min(k, 10), rec = k ? Math.exp(-since * 9) : 0, lift = 150 * sg(t, 13.2, 16.4), shk = k && since < .5 ? 16 * Math.exp(-since * 8) : 0;
    const out = { shake: shk, flash: 0, neg: 0 };
    if (ix >= 0 && i < 5 && t < h - .26) { throwCut(c, t, i, t - (h - .62)); return Object.assign(out, { shake: 3 }); }
    const P = stuckPose(k, t); P.lean -= .35 * rec; P.head -= .5 * rec; P.sy += 8 * rec;
    stage(c, tt, { x: -50 + k * 5, y: -150 - lift * .95, z: zoom }, { k, lift, P, wo: .3 - .2 * (k / 11), stuck: s => { const hs = HIT[s.i]; if (t >= hs) { const q = t - hs; return { len: 1, drop: 0, heat: k > 8 ? .6 : 0, flare: Math.exp(-q * 6), hit: q }; } if (t >= hs - .24) return { fly: sp(t, hs - .24, hs), drop: 0 }; return { hover: 1 }; } });
    // speed lines for the spear in the air
    if (ix >= 0 && t >= h - .26 && t < h) { streaks(c, Math.PI - .3, 40, t, 'rgba(255,230,235,.55)', 3, 700, 4); }
    if (ix >= 0 && t >= h && t < h + .1) { star(c, VW / 2 + 40, 420 - lift * .3, 300 + k * 18, 14, i * .7, '#fff', '#0a0206', i + 4); }
    if (since < .07 && k) { out.neg = [0, 3, 7, 10].includes(k - 1) ? 1 + (k > 6) : 0; out.flash = out.neg ? 0 : .5; }
    return out;
  }
  // the Devil's hand, close, throwing
  function throwCut(c, t, i, u) {
    c.fillStyle = lg(c, 0, 0, VW, VH, '#12020a', '#6a1226'); c.fillRect(0, 0, VW, VH); rays(c, 900, 300, 50, t, 'rgba(255,80,100,.3)', 200, 1100, 34, 5 + i); const q = sg(u, 0, .36), x = 1100 - q * 360, y = 560 - q * 60;
    c.save(); c.translate(x, y); c.rotate(-.5 + q * .5); Devil.hand(c, 0, 0, 120, -1, 0, t); c.restore();
    if (u > .18) spearAt(c, 700 - (u - .18) * 5200, 340 + (u - .18) * 600, Math.PI - .2, 640, 1, 1);
    streaks(c, Math.PI - .15, 30, t, 'rgba(255,230,235,.6)', 3, 800, 9);
  }
  // her face, from closed eyes to the open eye
  function faceShot(c, t) {
    const u = t - 21.4, openAt = 24.5, o = sg(t, openAt, openAt + .05), snap = t >= openAt;
    c.fillStyle = rg(c, 640, 330, 20, 900, snap ? '#5a0c20' : '#240612', '#05000a'); c.fillRect(0, 0, VW, VH); rays(c, 640, 330, 40, t, 'rgba(255,60,90,' + (snap ? .22 : .06) + ')', 360, 1200, 30, 11);
    const z = 4.8 + .5 * sg(t, 21.4, 24.4) + 6.4 * sg(t, 24.85, 25.35) - 1.4 * sg(t, 27.1, 27.7), cx = lerp(8, -8, sg(t, 24.85, 25.35)), cy = lerp(6, 9, sg(t, 24.85, 25.35)), tw = t > 23.6 && t < 23.75 ? .25 : 0;
    const say1 = win2(t, 25.45, 26.3), say2 = win2(t, 27.0, 27.75), jaw = say1 ? .1 + .22 * Math.abs(Math.sin(t * 15)) : say2 ? .3 + .35 * Math.abs(Math.sin(t * 17)) : 0;
    c.save(); const j = sh(t, snap ? 2.2 : .6, 30); c.translate(640 - z * cx + j[0], 360 - z * cy + j[1]); c.scale(z, z);
    AN.head(c, Object.assign({}, FACE, { eye: snap ? 1 : tw, mood: !snap ? 'sad' : t < 26.2 ? 'cold' : 'mad', tear: 1, tearCol: 'rgba(255,40,70,.85)', t, eyes: 1.08, blush: snap ? .2 : .8, wind: Math.sin(t * 1.3) * .5 + .3, jaw, bangs: 'long', side: 96 }));
    if (snap) { const e = [-5, 9]; glow(c, e[0], e[1], 22, RED, .55 + beat(t, [24.5]) * .5); } c.restore();
    // spears: dark bars in front of her, with a red edge, drifting
    for (let n = 0; n < 4; n++) { const a = -.5 - n * .07, x0 = -80 + n * 120 + Math.sin(u * .4 + n) * 12, y0 = 40 + n * 60 + (n % 2) * 620 * 0, bw = 22 - n * 3, hot = .3 + beat(t, [23.6, 24.5]) * .7; c.save(); c.translate(x0 + 1200 * (n ? 1 : 0), y0 + 700); c.rotate(-.9 - n * .12); c.fillStyle = '#07020a'; c.fillRect(-900, -bw / 2, 1800, bw); c.fillStyle = 'rgba(255,60,90,' + hot + ')'; c.fillRect(-900, -bw / 2, 1800, 3); c.restore(); }
    // red hairlines of light spreading across her at the end
    if (t > 27.4) { const r = rng(5), g = sg(t, 27.4, 27.9); c.strokeStyle = 'rgba(255,70,90,.9)'; c.lineWidth = 2.4; for (let n = 0; n < 26; n++) { const a = r(P2), L = r(150, 800) * g; c.beginPath(); c.moveTo(640 + Math.cos(a) * 70, 330 + Math.sin(a) * 50); c.lineTo(640 + Math.cos(a + r(-.2, .2)) * L, 330 + Math.sin(a + r(-.2, .2)) * L * .8); c.stroke(); } }
    dark(c, 1 - sg(t, 21.4, 21.9)); c.fillStyle = rg(c, 640, 360, 300, 800, 'rgba(0,0,0,0)', 'rgba(0,0,0,.75)'); c.fillRect(0, 0, VW, VH);
    const out = { shake: say2 ? 7 : snap ? 1.5 : 0, flash: 0, neg: 0 };
    if (t >= openAt && t < openAt + .08) out.neg = 1; if (t >= 27.0 && t < 27.06) out.neg = 2; if (t >= 27.06 && t < 27.12) out.flash = .8; return out;
  }
  const win2 = (t, a, b) => t >= a && t < b;
  // the burst of the spears and the wings
  function burst(c, t) {
    const u = t - 28.3, out = { shake: 0, flash: 0, neg: 0 };
    if (t < 28.3) {
      const hot = sg(t, 27.8, 28.28); stage(c, t, { x: 0, y: -170, z: 1.05 + .2 * hot }, { k: 11, lift: 150, P: hangPose(t), wo: .2, pulse: 1, stuck: s => ({ len: 1, drop: sh(t, 3 * hot, 70)[0], heat: hot }) });
      for (const s of SPEARS) { glow(c, VW / 2 + s.x * 1.2, 330, 140 * hot, [255, 60, 90], .5 * hot); }
      out.shake = 3 + 14 * hot; if (t > 28.22) out.neg = 1 + (Math.floor(t * 30) % 2); return out;
    }
    // everything lets go: shards of the spears, the red feathers, rings
    const k = sg(t, 28.3, 29.0); stage(c, t, { x: 0, y: -190, z: 1.2 - .25 * k }, { k: 11, lift: 150 + 40 * k, P: hangPose(t), wo: .2 + .5 * k, pulse: 1, stuck: () => null });
    const R = rng(9), cx = VW / 2, cy = 300 + 60 * k; for (let n = 0; n < 150; n++) { const a = R(P2), v = R(300, 1600), s = R(8, 40), x = cx + Math.cos(a) * v * u, y = cy + Math.sin(a) * v * u + 600 * u * u * R(.1, .8); c.save(); c.translate(x, y); c.rotate(a + u * R(-8, 8)); c.fillStyle = n % 3 ? '#16040c' : '#ffe8ec'; c.beginPath(); c.moveTo(s * 2.4, 0); c.lineTo(-s, -s * .22); c.lineTo(-s * .6, s * .2); c.closePath(); c.fill(); c.strokeStyle = '#ff2a4a'; c.lineWidth = 1.5; c.stroke(); c.restore(); }
    for (let n = 0; n < 3; n++) { const q = sp(u, n * .08, n * .08 + .7); if (q > 0 && q < 1) { c.strokeStyle = `rgba(255,${200 - n * 50},${220 - n * 40},${1 - q})`; c.lineWidth = 26 * (1 - q) + 3; c.beginPath(); c.ellipse(cx, cy, 80 + q * 1100, 60 + q * 800, 0, 0, P2); c.stroke(); } }
    star(c, cx, cy, 500 * (1 - sp(u, 0, .35)), 20, u * 3, '#fff', '#0a0206', 2);
    out.shake = 30 * Math.exp(-u * 3); out.neg = u < .06 ? 1 : u < .12 ? 2 : u < .18 ? 1 : 0; wash(c, 1 - sp(u, 0, .75)); return out;
  }
  // the black wings: three beats, the camera falls back
  const WB = [29.3, 31.0, 32.5];
  function wings(c, t) {
    const out = { shake: 0, flash: 0, neg: 0 }, F = DW.FORM, lift = 190 + 90 * sg(t, 29.3, 35), z = lerp(1.0, .56, sg(t, 29.2, 34.4)) + .015 * Math.sin(t), op = sg(t, 29.3, 30.0) * .35 + sg(t, 31.0, 31.6) * .4 + sg(t, 32.5, 33.4) * .25;
    let b = 0, bump = 0; for (const T of WB) { const q = t - T; if (q > 0) { b -= .7 * Math.exp(-q * 2.3) * Math.cos(q * 5.5); bump = Math.max(bump, Math.exp(-q * 5)); } } if (t > 33.6) b += Math.sin((t - 33.6) * 2.6) * .22;
    stage(c, t, { x: 0, y: -170 - lift * .92 + 215 * sg(t, 34.2, 36.2), z }, { k: 11, lift, sun: .35 + .5 * sg(t, 29.3, 33.5), noGround: t > 32.8, P: t < 35.4 ? pose({ lean: -.08, head: -.2, hy: 2, fx: 4, fy: -10, bx: -6, by: -14, sx: 19, sy: -4, ax: -19, ay: -6 }) : pose({ lean: .04, head: -.4, hy: 0, fx: 3, fy: -9, bx: -5, by: -13, sx: 19, sy: -12, ax: -19, ay: -12 }), wf: 0, pulse: 1, final: t > 36 ? 1 : 0, scythe: t > 36.3, behind: c2 => { if (F.wings) (F.wingsFn || wingsAt)(c2, -26, -lift - 165, 1.55, op, b, t, F.wing); } });
    for (const T of WB) { const q = t - T; if (q > 0 && q < .4) rays(c, 640, 320, 60, t, `rgba(255,240,244,${.5 * (1 - q / .4)})`, 200, 1100, 44, 12); }
    out.shake = 22 * bump; for (const T of WB) { const q = t - T; if (q > 0 && q < .9) { c.strokeStyle = `rgba(255,120,140,${.8 * (1 - q / .9)})`; c.lineWidth = 16 * (1 - q); c.beginPath(); c.ellipse(VW / 2, 300, 100 + q * 1300, 70 + q * 700, 0, 0, P2); c.stroke(); } }
    // black feathers fly off
    const R = rng(3); for (let n = 0; n < 60; n++) { const T = WB[n % 3], q = t - T; if (q < 0) continue; const a = R(P2), v = R(300, 1500), x = VW / 2 + Math.cos(a) * (v * q + 160), y = 300 + Math.sin(a) * (v * q + 160) * .7 + 260 * q * q; c.save(); c.translate(x, y); c.rotate(a + q * 3); c.globalAlpha = Math.max(0, 1 - q / 2.5); c.fillStyle = '#080209'; c.beginPath(); c.ellipse(0, 0, R(30, 90), R(5, 12), 0, 0, P2); c.fill(); c.restore(); }
    if (t < 29.6) wash(c, 1 - sp(t, 28.9, 29.5)); out.neg = WB.some(T => t > T && t < T + .06) ? 1 : 0; return out;
  }
  DW.shots = { devilShot, eyeShot, volley, faceShot, burst, wings, slow };
}
