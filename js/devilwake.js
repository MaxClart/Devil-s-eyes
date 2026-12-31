'use strict';
// ---------- THE WAKING: after the Lycoris Angel is taken into the Eye, the Devil wakes (about 46 s, skip by holding K) ----------
// Everything is a function of the time t, so a frame can be drawn on its own (tests/wake.js records it). Shots, in seconds:
//   0 the Eye in the dark | 2.3 the Devil screams | 8 the sky opens | 10.4 spears | 17 she hangs | 21.4 her face | 27.8 the spears burst
//   29.3 black wings | 35.5 the reveal.   Auren is a child: spears are shown as light, nothing is wounded, no blood.
// HER LOOK: Max sends her final form later. Change DW.FORM only: `draw(c, x, y, s, k, t)` replaces the whole figure (k = 0..1 how far she has risen),
// `image` ('art/final/x.webp') is drawn instead if it loads, `wings` / `scythe` switch the drawn black wings and the scythe, `wing` is their palette.
const DW = {
  DUR: 46, t: 0, FORM: { draw: null, image: null, wings: true, scythe: true, wing: ['#06020a', '#2a0612', '#e02a48'], name: 'AUREN', sub: 'She does not die.' },
  // times of the spear hits (the first spear flies .24 s before its hit)
  HIT: [10.95, 11.75, 12.4, 12.95, 13.4, 13.8, 14.15, 14.45, 14.7, 14.9, 15.05],
  say: [[2.9, 5.2, 'AUREN!!!', 'big'], [5.2, 7.0, 'YOU CAN\'T BEAT ME!', 'big'], [7.0, 9.8, 'I kept watch while the world slept. Now I will watch you fall.', 'sub'], [19.2, 21.2, 'Then stay.', 'sub']],
};
{
  const FNT = '"Arial Black",Impact,"Segoe UI Black",sans-serif', P2 = Math.PI * 2, ang0 = Math.PI;
  const sp = (t, a, b) => clamp((t - a) / (b - a), 0, 1), sg = (t, a, b) => ease(sp(t, a, b)), win = (t, a, b) => t >= a && t < b;
  const sh = (t, a, f = 40) => [Math.sin(t * f * 1.37) * a, Math.cos(t * f * 1.11) * a];
  // the beat of a heart, 0..1
  const beat = (t, at) => { let m = 0; for (const b of at) { const u = t - b; if (u > 0) m = Math.max(m, Math.exp(-u * 7)); } return m; };

  // ---------- tools ----------
  // radial speed lines, redrawn on twos like a drawing
  function rays(c, cx, cy, n, t, col, r0, r1, w, seed = 1, fps = 12) {
    const r = rng(seed * 977 + Math.floor(t * fps) * 31); c.save(); c.fillStyle = col;
    for (let i = 0; i < n; i++) { const a = r() * P2, a0 = r(r0, r0 * 1.5), a1 = r(r1 * .7, r1), ww = r(.4, 1) * w / Math.max(40, a0) * .5; c.beginPath(); c.moveTo(cx + Math.cos(a - ww) * a1, cy + Math.sin(a - ww) * a1); c.lineTo(cx + Math.cos(a) * a0, cy + Math.sin(a) * a0); c.lineTo(cx + Math.cos(a + ww) * a1, cy + Math.sin(a + ww) * a1); c.fill(); }
    c.restore();
  }
  // straight speed lines along an angle
  function streaks(c, a, n, t, col, w = 2, L = 600, seed = 5, fps = 24) {
    const r = rng(seed * 313 + Math.floor(t * fps) * 17), ca = Math.cos(a), sa = Math.sin(a); c.save(); c.strokeStyle = col; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = r(-200, VW + 200), y = r(-200, VH + 200), l = r(.4, 1) * L; c.lineWidth = r(.3, 1) * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ca * l, y + sa * l); c.stroke(); }
    c.restore();
  }
  // the ink star of an impact
  function star(c, x, y, R, n, rot, fill, edge, seed = 3) {
    const r = rng(seed); c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * P2, rr = i % 2 ? R * r(.28, .46) : R * r(.8, 1.15); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = Math.max(2, R * .03); c.lineJoin = 'miter'; c.stroke(); } c.restore();
  }
  // a word that slams in: u = seconds since it appeared
  function slam(c, s, x, y, size, col, u, o = {}) {
    if (u < 0) return; const k = 1 + 1.1 * Math.exp(-u * 16) * Math.cos(u * 30), j = u < .28 ? sh(u, 5 * (1 - u / .28), 90) : [0, 0], al = o.fade === undefined ? 1 : o.fade;
    c.save(); c.globalAlpha *= al; c.translate(x + j[0], y + j[1]); c.rotate(o.rot || 0); c.transform(1, 0, o.skew === undefined ? -.18 : o.skew, 1, 0, 0); c.scale(k, k * (o.sy || 1));
    c.font = `900 ${size}px ${FNT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (c.letterSpacing !== undefined) c.letterSpacing = (o.sp || 0) + 'px';
    c.lineJoin = 'round'; c.strokeStyle = o.edge || '#0a0206'; c.lineWidth = size * .2; c.strokeText(s, 5, 6); c.strokeStyle = o.rim || '#fff'; c.lineWidth = size * .1; c.strokeText(s, 0, 0);
    c.fillStyle = col; c.fillText(s, 0, 0); c.restore();
  }
  // spoken line in the lower third
  function subtitle(c, s, u, d, col = '#ffd8dc') {
    const a = Math.min(sp(u, 0, .15), sp(d - u, 0, .25)); if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = `600 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const L = [], w = s.split(' '); let cur = ''; for (const x of w) { if (c.measureText(cur + ' ' + x).width > 1000 && cur) { L.push(cur); cur = x; } else cur = cur ? cur + ' ' + x : x; } L.push(cur);
    c.lineJoin = 'round'; L.forEach((l, i) => { const y = VH - 70 - (L.length - 1 - i) * 38; c.strokeStyle = '#06010a'; c.lineWidth = 8; c.strokeText(l, VW / 2, y); c.fillStyle = col; c.fillText(l, VW / 2, y); }); c.restore();
  }
  // ---------- the Devil, the Eye ----------
  function devilFace(c, x, y, S, t, o) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(S, S); Devil.face(c, t, o); c.restore(); }
  function bigEye(c, x, y, r, t, o = {}) {
    const bt = o.beat || 0; glow(c, x, y, r * 3.6, RED, .5 + bt * .4); c.save(); c.translate(x, y); c.scale(1 + bt * .05, 1 + bt * .05); c.translate(-x, -y);
    // roots of red light, longer with each beat
    const R = rng(77), n = 22; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = i / n * P2 + R(.2), L = r * R(1.4, 2.8) * (o.grow === undefined ? 1 : o.grow), p = [[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9]]; for (let k = 1; k <= 7; k++) { const q = k / 7, aa = a + Math.sin(q * 5 + i) * .35; p.push([x + Math.cos(aa) * (r * .9 + L * q), y + Math.sin(aa) * (r * .9 + L * q)]); } line(c, p, `rgba(255,${40 + i * 4 % 50},70,${.55 - i % 3 * .1})`, r * .045 * (1 - .4 * (i % 3) / 2)); }
    drawEye(c, x, y, r, { lx: o.lx || 0, ly: o.ly || 0, dil: o.dil === undefined ? .6 : o.dil, a: .8, lid: o.lid === undefined ? 0 : o.lid }); c.restore();
  }
  // ---------- spears ----------
  // tip at (0,0) pointing +x after the transform; the shaft runs back to -L
  function spearAt(c, x, y, a, L, s = 1, heat = 0) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const w = L * .011;
    glow(c, -L * .08, 0, L * .22, [255, 50, 80], .35 + heat * .5);
    for (const d of [-1, 1]) ribbon(c, [[-L * .97, 0], [-L * 1.02, d * L * .02], [-L * 1.09, d * L * .05 + Math.sin(DW.t * 5) * L * .01]], u => w * 1.8 * (1 - u), '#b0122c'); // tassel
    ribbon(c, [[-L * .14, 0], [-L * .55, 0], [-L, 0]], u => w * (1.5 - u * .5), lg(c, 0, -w, 0, w, '#4a2430', [.5, '#1a0a10'], '#07020a'), '#050106', 1);
    line(c, [[-L * .16, -w * .7], [-L, -w * .7]], 'rgba(255,70,96,.85)', Math.max(1, w * .35)); for (let i = 0; i < 6; i++) { const q = -L * (.28 + i * .11); line(c, [[q, -w * .8], [q - L * .02, w * .8]], 'rgba(200,24,52,.9)', Math.max(1, w * .45)); } // inlaid red
    blob(c, [[L * .0, 0], [-L * .05, -L * .03], [-L * .15, -L * .035], [-L * .2, 0], [-L * .15, L * .035], [-L * .05, L * .03]], lg(c, 0, 0, -L * .2, 0, '#fff4f4', [.35, '#ff7088'], '#a0102a'), '#12030a', Math.max(1.5, L * .006));
    line(c, [[-L * .01, 0], [-L * .18, 0]], 'rgba(255,255,255,.9)', Math.max(1, L * .004)); c.restore();
  }
  // ---------- black wings (huge, four of them) ----------
  function feather(c, x, y, a, L, w, bend, col, rim, rach) {
    c.save(); c.translate(x, y); c.rotate(a); const bb = bend * L; c.beginPath(); c.moveTo(0, -w * .3); c.bezierCurveTo(L * .25, -w * 1.15 + bb * .15, L * .7, -w * 1.05 + bb * .6, L, bb);
    c.bezierCurveTo(L * .8, w * .75 + bb * .7, L * .4, w * 1.15 + bb * .2, 0, w * .35); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = rim; c.lineWidth = Math.max(1.2, L * .007); c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, bb * .3, L * .94, bb * .96); c.strokeStyle = rach; c.lineWidth = Math.max(1.4, L * .007); c.stroke();
    c.lineWidth = Math.max(.8, L * .003); c.strokeStyle = 'rgba(210,34,64,.28)'; for (let i = 1; i < 8; i++) { const u = i / 8.4, y0 = bb * u * u; c.beginPath(); c.moveTo(L * u, y0); c.lineTo(L * (u + .12), y0 - w * (1 - u) * .95); c.moveTo(L * u, y0); c.lineTo(L * (u + .12), y0 + w * (1 - u) * .95); c.stroke(); } c.restore();
  }
  // one wing, from the shoulder (0,0), pointing out to +x. open 0 folded .. 1 spread, b beat (+ lifts)
  function bigWing(c, S, open, b, F) {
    const [K0, K1, RIM, BA, BB, RM] = F, a1 = lerp(1.95, -1.0, open) - b * .5, a2 = lerp(1.4, -.5, open) - b * .55, a3 = lerp(1.3, -.12, open) - b * .65, l1 = 210 * S, l2 = 250 * S, l3 = 330 * S;
    const E = [Math.cos(a1) * l1, Math.sin(a1) * l1], W = [E[0] + Math.cos(a2) * l2, E[1] + Math.sin(a2) * l2], T = [W[0] + Math.cos(a3) * l3, W[1] + Math.sin(a3) * l3];
    const fan = lerp(.3, 1.15, open), col2 = lg(c, 0, 0, T[0], T[1], BA || '#14040c', BB || '#07020b'), rim = RM || 'rgba(224,44,76,.8)', FE = (p, an, L, bend, col = col2) => feather(c, p[0], p[1], an, L, L * .15, bend, col, rim, RIM);
    for (let i = 0; i < 8; i++) { const u = i / 7, p = [E[0] * (1 - u) * .9, E[1] * (1 - u) * .9]; FE(p, a1 + .55 + u * .55 * fan, 330 * S * (.8 + u * .2), .1); }
    for (let i = 0; i < 11; i++) { const u = i / 10, p = [E[0] + (W[0] - E[0]) * u, E[1] + (W[1] - E[1]) * u]; FE(p, a2 + .35 + (1 - u) * .45 * fan + u * .3, (560 - u * 120) * S * (.84 + .16 * Math.sin(i * 2.3)), .08); }
    for (let i = 0; i < 12; i++) { const u = i / 11, p = [W[0] + (T[0] - W[0]) * u, W[1] + (T[1] - W[1]) * u]; FE(p, a3 + (1 - u) * .8 * fan + .04, (840 - u * 330 + (i % 3) * 22) * S, .07); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) { const u = i / (8 - r), p = [E[0] + (T[0] - E[0]) * u, E[1] + (T[1] - E[1]) * u]; FE(p, lerp(a2, a3, u) + .3 + r * .16 + (1 - u) * .3 * fan, (170 + (1 - u) * 90 - r * 34) * S, .12, '#0d0410'); }
    ribbon(c, [[0, 0], E, W, T], u => (16 - u * 11) * S, lg(c, 0, 0, T[0], T[1], '#2a0912', '#7a1828', '#14050a'), '#07020a', 1.5);
    for (const [p, q] of [[W, a2], [T, a3]]) for (const d of [.32, -.1]) { const aa = q + d + .5; blob(c, [[p[0], p[1] - 4 * S], [p[0] + Math.cos(aa) * 56 * S, p[1] + Math.sin(aa) * 56 * S], [p[0] + Math.cos(aa + .4) * 12 * S, p[1] + Math.sin(aa + .4) * 12 * S + 6 * S]], '#e8d0d6', '#12030a', 1.2); }
    return T;
  }
  // Auren's pair and a smaller pair below it, around (x, y)
  function wingsAt(c, x, y, s, open, b, t, F, alpha = 1) {
    if (open <= .01) return; c.save(); c.globalAlpha *= alpha; c.translate(x, y);
    for (const [d, o, sc, dy, rot] of [[-1, open * .85, .7, 40, .6], [1, open * .85, .7, 40, .6], [-1, open, 1, 0, 0], [1, open, 1, 0, 0]]) {
      c.save(); c.translate(0, dy * s); c.scale(d * s, s); c.rotate(rot * (1 - open * .3) * 0); bigWing(c, sc, o, b + Math.sin(t * 3 + d) * .03 * open, F); c.restore();
    }
    c.restore();
  }
  DW.bigWing = bigWing; DW.wingsAt = wingsAt;
  // ---------- Auren: her real model, drawn big ----------
  function aur(c, o) {
    const h = G.hero, keep = {}, ks = ['x', 'y', 'dir', 'P', 'noScythe', 'wingForm', 'wingOpen', 'wingBeat', 'haloForm', 'inv', 'ghosts', 'noEye', 'pulse', 'lift', 'ground', 'rim']; for (const k of ks) keep[k] = h[k];
    Object.assign(h, { x: 0, y: 0, dir: o.dir || 1, P: o.P || pose({}), noScythe: !o.scythe, wingForm: o.wf === undefined ? 1 : o.wf, wingOpen: o.wo === undefined ? .3 : o.wo, wingBeat: o.wb || 0, haloForm: 1, inv: 0, ghosts: [], noEye: false, pulse: o.pulse || 0, lift: o.lift || 0, ground: false });
    c.save(); c.translate(o.x, o.y); c.scale(o.s, o.s); if (o.rot) c.rotate(o.rot); try { h.draw(c); } finally { c.restore(); Object.assign(h, keep); }
  }
  const IM = {}; DW.img = u => { if (!IM[u]) { IM[u] = new Image(); IM[u].src = u; } const i = IM[u]; return i.complete && i.naturalWidth ? i : null; };
  // poses by how many spears are in her (k 0..11)
  const stuckPose = (k, t) => { const q = clamp(k / 11, 0, 1), w = Math.sin(t * 1.3) * .5; return pose({ lean: -.1 - q * .45, head: .0 + q * .7, hy: 4 * q, fx: 8 - q * 8, fy: -3 - q * 12, bx: -9 + q * 4, by: -5 - q * 16, sx: 10 + q * 8, sy: 22 - q * 26, sa: -1.2, sf: -1, ax: -10 - q * 8, ay: 30 - q * 28 }); };
  const hangPose = t => pose({ lean: -.5, head: 1.0, hy: 4, fx: 2, fy: -14, bx: -6, by: -22, sx: 20, sy: -8, ax: -20, ay: -6 });

  // where the spears hit her, in her own pixels (feet at 0,0, she is 74 tall), and from which side they came
  const SPEARS = [[-2, -42, .42], [4, -30, 1.02], [-6, -52, .22], [2, -20, .7], [6, -46, 1.28], [-4, -36, .56], [3, -56, .9], [-8, -26, .3], [6, -38, 1.14], [-2, -48, .16], [0, -34, .8]].map(([x, y, a], i) => ({ x, y, a: ang0 - a, L: 560 + (i % 4) * 90, i }));
  DW.SPEARS = SPEARS;

  // ---------- the arena, in the eclipse ----------
  let BG = null, GR = null;
  function bgPaint() {
    if (BG) return; BG = mkCanvas(VW, VH); const c = BG.getContext('2d'), r = rng(8);
    c.fillStyle = lg(c, 0, 0, 0, VH, '#0a0108', [.5, '#2a0614'], '#6a1226'); c.fillRect(0, 0, VW, VH);
    glow(c, 860, 190, 520, [255, 60, 80], .55); c.fillStyle = '#030004'; c.beginPath(); c.arc(860, 190, 138, 0, P2); c.fill(); c.strokeStyle = 'rgba(255,120,130,.8)'; c.lineWidth = 3; c.stroke();
    for (const d of [-1, 1]) { c.save(); c.translate(VW / 2 + d * 560, 560); c.scale(d, 1); blob(c, [[0, 0], [-160, -220], [-120, -520], [-40, -680], [60, -520], [150, -300], [220, 0]], 'rgba(6,1,10,.9)'); for (let i = 0; i < 9; i++) line(c, [[10, -20], [-40 - i * 8, -250], [-20 - i * 18, -560 + i * 20]], 'rgba(120,30,50,.25)', 3); c.restore(); } // the wall's stone wings
    GR = mkCanvas(VW + 400, 300); const g = GR.getContext('2d'); g.fillStyle = lg(g, 0, 0, 0, 300, '#1c040c', '#050106'); g.fillRect(0, 60, VW + 400, 240);
    for (let i = 0; i < 520; i++) { const x = r(VW + 400), y = 64 + r(230) * r() , k = .4 + y / 220, H = r(24, 70) * k; line(g, [[x, y + 20 * k], [x + r(-8, 8) * k, y - H * .5], [x + r(-16, 16) * k, y - H]], '#2a0612', 1.4 * k); for (let q = 0; q < 6; q++) { const a = -Math.PI / 2 + (q - 2.5) * .5, L = H * r(.3, .5); g.strokeStyle = q % 2 ? '#ff2a4a' : '#c01030'; g.lineWidth = 1.2 * k; g.beginPath(); const tx = x + r(-16, 16) * k, ty = y - H; g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * L, ty + Math.sin(a) * L * .6 - L * .3, tx + Math.cos(a) * L * 1.5, ty + Math.sin(a) * L + L * .5); g.stroke(); } }
  }
  function sky(c, t, par = 0) {
    bgPaint(); c.drawImage(BG, -par * .05, 0); const r = rng(41);
    for (let i = 0; i < 46; i++) { const p = (t * (14 + r(30)) + r(VW + 200)) % (VW + 200) - 100, y = (r(VH) + t * (10 + r(24))) % VH; c.save(); c.translate(VW - p, y); c.rotate(t * 1.3 + i); c.fillStyle = i % 4 ? 'rgba(255,60,90,.7)' : 'rgba(255,230,235,.8)'; c.beginPath(); c.ellipse(0, 0, 9, 3, 0, 0, P2); c.fill(); c.restore(); }
  }
  // the stage: Auren stands at (0, 0) of stage space, the ground is the x axis. cam = {x, y, z}: the point and zoom
  const SC = 4.2;
  function stage(c, t, cam, o) {
    const k = o.k || 0, lift = o.lift || 0; sky(c, t, cam.x); if (o.sun) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, VW / 2, VH * .46, 10, 980, `rgba(255,236,240,${o.sun})`, [.35, `rgba(255,70,96,${o.sun * .55})`], 'rgba(0,0,0,0)'); c.fillRect(0, 0, VW, VH); c.restore(); } c.save(); c.translate(VW / 2, VH * .62); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
    if (!o.noGround) c.drawImage(GR, -VW / 2 - 200, 10 - 4, VW + 400, 300); c.save(); c.globalAlpha = .9; c.fillStyle = 'rgba(2,0,4,.7)'; c.beginPath(); c.ellipse(0, 6, 110 * (1 - lift / 420), 14, 0, 0, P2); c.fill(); c.restore();
    const pw = (o.pulse || 0); if (o.behind) o.behind(c);
    const flares = []; for (const s of SPEARS) {
      const st = o.stuck && o.stuck(s); if (st === undefined || st === null) continue; const x = s.x * SC, y = -lift + s.y * SC, cs = Math.cos(s.a), sn = Math.sin(s.a), HD = 640 + (s.i % 3) * 70;
      if (st.hover !== undefined) { c.save(); c.globalAlpha *= st.hover; const d = HD + (1 - st.hover) * 160 + Math.sin(t * 2 + s.i) * 6; spearAt(c, x - cs * d, y - sn * d, s.a, s.L, 1, .4); if (st.glint) star(c, x - cs * d, y - sn * d, 90 * st.glint, 8, s.i, 'rgba(255,255,255,.9)', null, s.i); c.restore(); }
      else if (st.fly !== undefined) { const d = (1 - st.fly) * HD; spearAt(c, x - cs * d, y - sn * d, s.a, s.L, 1, 1); }
      else { const pen = 40 * SC * .9; spearAt(c, x + cs * pen, y + sn * pen + st.drop, s.a, s.L * st.len, 1, st.heat || 0); if (st.flare) flares.push([x, y, st.flare]); }
    }
    const im = o.final && DW.FORM.image && DW.img(DW.FORM.image);
    if (o.final && DW.FORM.draw) DW.FORM.draw(c, 0, -lift, SC, o.final, t);
    else if (im) { const hh = 74 * SC * 1.25, ww = hh * im.naturalWidth / im.naturalHeight; c.drawImage(im, -ww / 2, -lift + 24 - hh, ww, hh); }
    else aur(c, { x: 0, y: -lift, s: SC, P: o.P || stuckPose(k, t), wf: o.wf, wo: o.wo === undefined ? .15 + .2 * (1 - k / 11) : o.wo, wb: o.wb || 0, pulse: pw, dir: 1, scythe: o.scythe });
    // spears in her
    for (const [x, y, f] of flares) { glow(c, x, y, 150 * f + 40, [255, 70, 100], Math.min(1, f * 1.2)); if (f > .5) star(c, x, y, 80 * f, 10, f * 5, 'rgba(255,255,255,.85)', null, 3); }
    if (o.after) o.after(c); c.restore();
  }
  DW.stage = stage; DW.aur = aur; DW.sky = sky; DW.slam = slam; DW.rays = rays; DW.star = star; DW.spearAt = spearAt; DW.bigEye = bigEye; DW.devilFace = devilFace; DW.stuckPose = stuckPose; DW.hangPose = hangPose; DW.beat = beat; DW.sp = sp; DW.sg = sg; DW.sh = sh; DW.streaks = streaks; DW.subtitle = subtitle; DW.SC = SC;
}
