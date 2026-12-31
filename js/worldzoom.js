'use strict';
// ---------- THE LAST PICTURE: the map pulls back (Max, 2026-12-25: "i want like that the map show and zoom out a lot") ----------
// Replaces DW.scenes.teaser. The game's own map from the Devil's room, over all the zones, until the known world is small in a far bigger dark land.
// Every frame depends on t alone. The windows show the zones' own paintings (art/bg).
{
  const { sp, sg } = DW, k = 2.55, DUR = 22, Z0 = 12.4, Z1 = .148, MIP = []; let box = null;
  // the paintings are fetched when the last room opens, not before
  const BG = {}; let asked = 0; function need() { if (asked) return; asked = 1;
  for (const [z, n] of [['black', 2], ['castle', 3], ['cathedral', 3], ['crypt', 3], ['depths', 3], ['foundry', 3], ['keep', 3], ['larder', 3], ['lycoris', 3], ['town', 3], ['weald', 3]]) { BG[z] = []; for (let i = 1; i <= n; i++) { if (z === 'depths' && i === 1) continue; const im = new Image(); im.src = `art/bg/${z}-back-${i}.webp`; BG[z].push(im); } } }
  { const l0 = loadRoom; loadRoom = function (id, ...a) { const v = l0.call(this, id, ...a); if (id === 'dv1') need(); return v; }; }
  const has = i => i && i.complete && i.naturalWidth > 0;
  function setup() {
    if (box) return; let a = [1e9, 1e9, -1e9, -1e9]; const zone = {};
    for (const id in ROOMS) { const L = LAYOUT[id], d = ROOMS[id]; if (!L) continue; a = [Math.min(a[0], L[0]), Math.min(a[1], L[1]), Math.max(a[2], L[0] + d.w), Math.max(a[3], L[1] + d.h)]; const z = zone[d.b] = zone[d.b] || [0, 0, 0]; z[0] += L[0] + d.w / 2; z[1] += L[1] + d.h / 2; z[2]++; }
    const s = LAYOUT.dv1, d = ROOMS.dv1; box = { x: a[0] * k, y: a[1] * k, w: (a[2] - a[0]) * k, h: (a[3] - a[1]) * k, zone }; box.cx = box.x + box.w / 2; box.cy = box.y + box.h / 2; box.sx = (s[0] + d.w / 2) * k; box.sy = (s[1] + d.h / 2) * k;
  }
  const door = ([X, Y], d, s, q) => s === 'L' ? [X, Y + q + 2] : s === 'R' ? [X + d.w, Y + q + 2] : s === 'T' ? [X + q + 2, Y] : [X + q + 2, Y + d.h];
  // each room is a small window onto its own zone: the painting of the zone in a hand-cut ink frame, with the rock of the room
  function cut(c, id, w, h) {
    const r = rng(id.charCodeAt(0) * 97 + id.charCodeAt(1) * 13 + id.length + 5), j = 1.4, e = 2.4, p = [], side = (ax, ay, bx, by, n) => { const l = Math.hypot(bx - ax, by - ay), F = [e / l]; for (let i = 1; i < n; i++) F.push(i / n); F.push(1 - e / l); F.forEach((f, i) => { const q = i && i < F.length - 1 ? j : .5; p.push([lerp(ax, bx, f) + r(-q, q), lerp(ay, by, f) + r(-q, q)]); }); }, n = Math.max(2, Math.round(w / 26)), m = Math.max(2, Math.round(h / 24));
    side(0, 0, w, 0, n); side(w, 0, w, h, m); side(w, h, 0, h, n); side(0, h, 0, 0, m); c.beginPath(); p.forEach((a, i) => { const b = p[(i + 1) % p.length], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; i ? c.quadraticCurveTo(a[0], a[1], x, y) : c.moveTo(x, y); }); c.quadraticCurveTo(p[0][0], p[0][1], (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); c.closePath();
  }
  function view(c, id, d, Z) {
    const L = (BG[d.b] || []).filter(has), w = d.w * k, h = d.h * k, col = MAPCOL[d.b] || '#9a8ca4', here = id === 'dv1', lw = Math.min(here ? 2.8 : 1.9, 6 / Z);
    c.save(); cut(c, id, w, h); c.fillStyle = '#120c18'; c.fill(); c.save(); c.clip(); if (L.length) { const im = L[(id.charCodeAt(id.length - 1) + id.length) % L.length], q = Math.max((w + 6) / im.naturalWidth, (h + 6) / im.naturalHeight), sw = (w + 6) / q, sh = (h + 6) / q; c.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, -3, -3, w + 6, h + 6); if (!here) { c.fillStyle = 'rgba(8,4,14,.2)'; c.fillRect(-3, -3, w + 6, h + 6); } }
    if (!here) { for (const [a, b, W, H] of d.S || []) { c.fillStyle = '#0d0913'; c.fillRect(a * k, b * k, W * k, H * k); c.fillStyle = col; c.fillRect(a * k, b * k - .4, W * k, 1.3); } for (const [a, b, W] of d.P || []) { c.fillStyle = '#0d0913'; c.fillRect(a * k, b * k - .4, W * k, 2.4); } }
    c.restore(); c.strokeStyle = '#050307'; c.lineWidth = lw * 2.6; c.stroke(); c.strokeStyle = here ? '#efe6f2' : rgb(mix([1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), [255, 255, 255], .2)); c.lineWidth = lw; c.stroke(); c.restore();
  }
  // the map itself, only what lies in the window
  function rooms(c, x0, y0, x1, y1, Z) {
    const out = (L, d, m) => L[0] * k - m > x1 || (L[0] + d.w) * k + m < x0 || L[1] * k - m > y1 || (L[1] + d.h) * k + m < y0;
    for (const id in ROOMS) { const d = ROOMS[id], L = LAYOUT[id]; if (!L || out(L, d, 600)) continue; for (const e in d.X) { const [s, q, to] = d.X[e], [r2, e2] = to.split('.'), d2 = ROOMS[r2], L2 = LAYOUT[r2]; if (!d2 || !L2 || !d2.X[e2] || r2 < id && d2.X[e2][2].split('.')[0] === id) continue; const A = door(L, d, s, q), B = door(L2, d2, d2.X[e2][0], d2.X[e2][1]), mx = (A[0] + B[0]) / 2 * k, my = (A[1] + B[1]) / 2 * k; line(c, s === 'L' || s === 'R' ? [[A[0] * k, A[1] * k], [mx, A[1] * k], [mx, B[1] * k], [B[0] * k, B[1] * k]] : [[A[0] * k, A[1] * k], [A[0] * k, my], [B[0] * k, my], [B[0] * k, B[1] * k]], MAPCOL[d.b] || '#8a7c94', 4); } }
    for (const id in ROOMS) { const d = ROOMS[id], L = LAYOUT[id]; if (!L || out(L, d, 30)) continue; c.save(); c.translate(L[0] * k, L[1] * k); view(c, id, d, Z); c.restore(); for (const [t, x, y] of d.O || []) if (t === 'shrine') drawEye(c, (L[0] + x) * k, (L[1] + y) * k - 8, 9, { frame: false }); }
  }
  // the whole kingdom, baked small three times: far away it stays clean and costs nothing
  function mip(Z) { setup(); const S = [.46, .17, .06]; let i = S.length - 1; while (i > 0 && S[i] < Z) i--; return bake(i, S); }
  function bake(i, S = [.46, .17, .06]) { setup(); if (!MIP[i]) { const q = S[i] * RS, m = 24, v = mkCanvas(Math.ceil(box.w * q + m * 2), Math.ceil(box.h * q + m * 2)), g = v.getContext('2d'); g.translate(m, m); g.scale(q, q); g.translate(-box.x, -box.y); rooms(g, box.x, box.y, box.x + box.w, box.y + box.h, S[i]); MIP[i] = { v, q, m }; } return MIP[i]; }
  // how far away the eye is: a slow start, over the kingdom, a breath, then far, far out
  const Z2 = () => 132 / box.w;
  function zoom(t) { const a = sg(t, .9, 10.8), b = sg(t, 9.4, 20.6); return Math.exp(lerp(Math.log(Z0), Math.log(Z1), a) + (Math.log(Z2()) - Math.log(Z1)) * b); }
  // ---- the unknown: other kingdoms, drawn like ours but dark, because nobody has walked there yet ----
  const LANDS = [], NL = 7, FQ = .075; let field = null;
  function land(i) {
    if (LANDS[i]) return LANDS[i]; const r = rng(311 + i * 57), Z = Object.keys(box.zone).filter(b => (BG[b] || []).length), R = [], pick = [], n = 4 + (i % 3);
    while (pick.length < n) { const b = Z[Math.floor(r(Z.length))]; if (!pick.includes(b)) pick.push(b); }
    // the shapes of real zones, turned over and laid side by side in a new order
    let x0 = 0, y0 = 0; pick.forEach((b, a) => { const L = Object.keys(ROOMS).filter(id => ROOMS[id].b === b && LAYOUT[id] && id !== 'dv1').map(id => [LAYOUT[id][0], LAYOUT[id][1], ROOMS[id].w, ROOMS[id].h]); if (!L.length) return; const ax = Math.min(...L.map(q => q[0])), ay = Math.min(...L.map(q => q[1])), bx = Math.max(...L.map(q => q[0] + q[2])), by = Math.max(...L.map(q => q[1] + q[3])), fx = r(1) < .5, fy = r(1) < .5, W = bx - ax, H = by - ay; if (a && a % 3 === 0) { x0 = r(-.2, .5) * W; y0 += H * r(.62, .85); }
      for (const [x, y, w, h] of L) { const X = x0 + (fx ? bx - x - w : x - ax), Y = y0 + (fy ? by - y - h : y - ay); if (!R.some(q => q[4] !== a && X < q[0] + q[2] + 6 && X + w + 6 > q[0] && Y < q[1] + q[3] + 6 && Y + h + 6 > q[1])) R.push([X, Y, w, h, a, b]); } x0 += W * r(.72, .92); y0 += H * r(-.3, .3); });
    const mx = Math.min(...R.map(q => q[0])), my = Math.min(...R.map(q => q[1])), W = Math.max(...R.map(q => q[0] + q[2])) - mx + 40, H = Math.max(...R.map(q => q[1] + q[3])) - my + 40, q = FQ * k * RS, v = mkCanvas(Math.ceil(W * q), Math.ceil(H * q)), g = v.getContext('2d'); for (const o of R) { o[0] += 20 - mx; o[1] += 20 - my; } g.scale(q, q); g.lineCap = 'round';
    R.forEach((A, a) => { const N = R.filter((B, b) => b > a && B[4] === A[4]).map(B => [Math.hypot(B[0] + B[2] / 2 - A[0] - A[2] / 2, (B[1] - A[1]) * 1.4), B]).sort((u, w) => u[0] - w[0]).slice(0, 2); for (const [d, B] of N) { if (d > 260) continue; const x0 = A[0] + A[2] / 2, y0 = A[1] + A[3] / 2, x1 = B[0] + B[2] / 2, y1 = B[1] + B[3] / 2; g.strokeStyle = 'rgba(150,132,160,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, x1, y1); g.stroke(); } });
    for (const [x, y, w, h, a, b] of R) { const P = (BG[b] || []).filter(has), im = P[Math.floor(r(P.length))], hx = MAPCOL[b] || '#9a8ca4', col = rgb(mix([1, 3, 5].map(z => parseInt(hx.slice(z, z + 2), 16)), [120, 104, 132], .45)); g.fillStyle = '#0e0a13'; g.fillRect(x, y, w, h); if (im) { const m = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / m, sh = h / m; g.globalAlpha = .75; g.filter = 'saturate(.55)'; g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, x, y, w, h); g.filter = 'none'; g.globalAlpha = 1; } g.fillStyle = 'rgba(10,5,16,.5)'; g.fillRect(x, y, w, h); g.globalAlpha = .6; g.strokeStyle = col; g.lineWidth = 3; g.strokeRect(x, y, w, h); g.globalAlpha = 1; }
    return LANDS[i] = { v, w: W * k, h: H * k };
  }
  // where they lie: rings around the kingdom, in the map's own measure
  function lands() {
    if (field) return field; const r = rng(4021), F = [], U = box.w, gap = (a, b) => Math.hypot((a.x - b.x) / U, (a.y - b.y) / U * 1.75), home = { x: box.cx, y: box.cy };
    for (let n = 0; n < 9000 && F.length < 74; n++) { const R = Math.sqrt(r(1)) * 6.4, a = r(TAU), i = Math.floor(r(NL)), L = land(i), s = r(.78, 1.2) * U * 1.12 / L.w * (r(1) < .25 ? .6 : 1), o = { i, s, x: home.x + Math.cos(a) * R * U, y: home.y + Math.sin(a) * R * U * .6, f: r(1) < .5 }; o.r = Math.max(L.w * s, L.h * s * 1.75) / U / 2; if (gap(o, home) < .62 + o.r || F.some(q => gap(o, q) < (o.r + q.r) * .98 + .06)) continue; o.d = gap(o, home); F.push(o); }
    return field = F.sort((a, b) => a.d - b.d);
  }
  function far(c, t, Z, cx, cy) {
    const vw = VW / 2 / Z, vh = VH / 2 / Z, F = lands(), on = 1 - sp(Z, .1, .16); if (on <= 0) return; c.save(); c.translate(VW / 2, VH / 2 + 6); c.scale(Z, Z); c.translate(-cx, -cy); c.lineCap = 'round';
    for (const o of F) { const m = F.reduce((b, q) => { if (q.d >= o.d) return b; const e = Math.hypot(q.x - o.x, (q.y - o.y) * 1.6); return e < b[0] ? [e, q] : b; }, [Math.hypot(box.cx - o.x, (box.cy - o.y) * 1.6), { x: box.cx, y: box.cy }])[1]; c.globalAlpha = on * .5; c.strokeStyle = '#6d5f78'; c.lineWidth = Math.min(26, 1.5 / Z); c.beginPath(); c.moveTo(m.x, m.y); c.bezierCurveTo((m.x + o.x) / 2, m.y, (m.x + o.x) / 2, o.y, o.x, o.y); c.stroke(); }
    for (const o of F) { const L = land(o.i), w = L.w * o.s, h = L.h * o.s; if (o.x + w / 2 < cx - vw || o.x - w / 2 > cx + vw || o.y + h / 2 < cy - vh || o.y - h / 2 > cy + vh) continue; c.save(); c.globalAlpha = on * clamp(1.05 - o.d * .1, .5, 1); c.translate(o.x, o.y); if (o.f) c.scale(-1, 1); c.drawImage(L.v, -w / 2, -h / 2, w, h); c.restore(); }
    c.restore();
  }
  function frame(c, t) {
    need(); setup(); if (t < .5) { const i = [0, 1, 2].findIndex(i => !MIP[i]); if (i >= 0) bake(i); else for (let j = 0; j < NL; j++) if (!LANDS[j]) { land(j); break; } } const Z = zoom(t), u = clamp(Math.log(Z0 / Z) / Math.log(Z0 / Z1), 0, 1), e = ease(u), px = (box.sx - box.cx) * Z1 * e, py = (box.sy - box.cy) * Z1 * e, cx = u < 1 ? box.sx - px / Z : box.cx, cy = u < 1 ? box.sy - py / Z : box.cy, KW = box.w * Z, HX = VW / 2, HY = VH / 2 + 6;
    c.save(); c.fillStyle = '#07050a'; c.fillRect(0, 0, VW, VH);
    far(c, t, Z, cx, cy); const glowK = 1 - sp(Z, .05, .13); if (glowK > 0) glow(c, HX + (box.cx - cx) * Z, HY + (box.cy - cy) * Z, KW * .62 + 40, [120, 24, 44], .5 * glowK);
    // the kingdom
    c.save(); c.translate(HX, HY); c.scale(Z, Z); c.translate(-cx, -cy); const vw = VW / 2 / Z, vh = VH / 2 / Z;
    if (Z > .46) rooms(c, cx - vw, cy - vh, cx + vw, cy + vh, Z); else { const m = mip(Z); c.drawImage(m.v, box.x - m.m / m.q, box.y - m.m / m.q, m.v.width / m.q, m.v.height / m.q); }
    c.restore();
    const na = sg(t, 4.6, 6.4) * sp(Z, .085, .13); const put = []; if (na > .01) for (const b of Object.keys(box.zone).sort((p, q) => box.zone[p][1] / box.zone[p][2] - box.zone[q][1] / box.zone[q][2])) { const [x, y, n] = box.zone[b]; if (!REGIONS[b]) continue; const X = HX + (x / n * k - cx) * Z, Y0 = HY + (y / n * k - cy) * Z, hw = REGIONS[b].name.length * 6.2 + 12; let Y = Y0; const ov = sp(Z, .36, .2); if (ov) for (const p of put) if (Math.abs(p[0] - X) < p[2] + hw) Y = Math.max(Y, lerp(Y0, p[1] + 24, ov)); put.push([X, Y, hw]); if (X < -200 || X > VW + 200 || Y < -40 || Y > VH + 40) continue; c.save(); c.globalAlpha = na; c.shadowColor = '#050105'; c.shadowBlur = 10; for (let i = 0; i < 2; i++) Dk.caps(c, REGIONS[b].name, X, Y, 15, '#f4eae6', 'center', 3); c.restore(); }
    // she: a red light on the map that never goes out
    const ax = HX + (box.sx - cx) * Z, ay = HY + (box.sy - cy) * Z, pu = .5 + .5 * Math.sin(t * 3.4), q = 1 + .5 * clamp(Z, 0, 1); glow(c, ax, ay, (26 + pu * 9) * q, [224, 30, 52], .95); poly(c, [[ax, ay - 9 * q], [ax + 5.5 * q, ay], [ax, ay + 9 * q], [ax - 5.5 * q, ay]], '#fff2ee', '#4a0510', 1.6);
    // Eyes open in the far lands, one after another
    if (Z < .05) lands().forEach((o, i) => { const at = 14.6 + o.d * .62 + (i * .618 % 1) * .7, a = sg(t, at, at + .8); if (a <= 0 || (i * 7) % 5 > 2) return; const X = HX + (o.x - cx) * Z, Y = HY + (o.y - cy) * Z; if (X < -30 || X > VW + 30 || Y < -30 || Y > VH + 30) return; const z = .72; glow(c, X, Y, 26 * a + 3 * Math.sin(t * 2 + i), [224, 24, 48], .8 * a); c.save(); c.translate(X, Y); c.scale(z, z); c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(0, -12 * a, 13, 0); c.quadraticCurveTo(0, 12 * a, -13, 0); c.fillStyle = '#d3182f'; c.fill(); c.strokeStyle = '#0a0408'; c.lineWidth = 2.6; c.stroke(); ell(c, 0, 0, 2, 5.4 * a, '#0a0408'); ell(c, 3, -2.2 * a, 1.5, 1.2 * a, '#fff'); c.restore(); });
    // ash that streams toward the middle as the eye rises
    const lz = Math.log(Z0 / Z); for (let i = 0; i < 46; i++) { const h1 = (i * .61803) % 1, h2 = (i * .75487) % 1, d = (h1 + 40 - lz * .55 - t * .012) % 1, R = 90 + 760 * d, a = h2 * TAU, s = (.8 + h1 * 1.8) * (.5 + d); ell(c, HX + Math.cos(a) * R, HY + Math.sin(a) * R * .66, s, s, i % 6 ? 'rgba(232,224,232,.42)' : 'rgba(214,30,52,.75)'); }
    c.fillStyle = rg(c, HX, HY, 330, 800, 'rgba(4,2,6,0)', 'rgba(4,2,6,.82)'); c.fillRect(0, 0, VW, VH);
    const w = sg(t, 18.6, 20) * (1 - sp(t, DUR - 1.5, DUR - .5)); if (w > .01) { c.save(); c.globalAlpha = w; c.fillStyle = lg(c, 0, VH - 150, 0, VH, 'rgba(4,2,6,0)', 'rgba(4,2,6,.9)'); c.fillRect(0, VH - 150, VW, 150); c.shadowColor = '#050105'; c.shadowBlur = 10; Dk.caps(c, 'Coming in a future update', VW / 2, VH - 52, 20, '#f0e4e0', 'center', 6); c.restore(); }
    const bl = Math.max(1 - sp(t, .15, 1.3), sp(t, DUR - 1.2, DUR - .1)); if (bl > 0) { c.fillStyle = `rgba(0,0,0,${bl})`; c.fillRect(0, 0, VW, VH); } c.restore();
  }
  DW.scenes.teaser = { dur: DUR, skipFrom: DUR - 1.5, frame, cues: [[.2, 'music:lycoris'], [.6, 'heart'], [1.8, 'heart'], [9.6, 'bell'], [15.2, 'gaze'], [19, 'bell']] };
  window.WorldZoom = { zoom, need, warm() { for (let i = 0; i < 3; i++) bake(i); for (let i = 0; i < NL; i++) land(i); } };
}
