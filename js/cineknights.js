'use strict';
// ---------- the opening's walkers: planted feet, acts, and drawing tools for faces, mail and cloth. The royal guard itself is in cinesquad.js ----------

// A body that walks by planting its feet. A planted foot never moves, so nobody can slide.
class Walker {
  constructor(x, dir = 1, o = {}) { Object.assign(this, { x, y: 0, dir, v: 0, goal: null, sp: 80, ty: 0, vy: 40, st: 40, up: -2, slots: [9, -10], hipH: 49, reach: 52.6, need: 1, since: 99, tt: 1, sw: 0, onStep: null }, o); this.f = [{ x: x + 9 * dir, y: 0, p: 0 }, { x: x - 10 * dir, y: 0, p: 0 }]; }
  go(x, sp = 80) { this.goal = x; this.sp = sp; return this; }
  face(d) { if (d !== this.dir && this.tt >= 1) { this.tt = 0; this.nd = d; } }
  walk(dt) {
    let want = 0; if (this.goal !== null) { const d = this.goal - this.x; if (Math.abs(d) < 1 || d * this.v < 0 && Math.abs(this.v) > 20) this.goal = null; else want = Math.sign(d) * Math.min(this.sp, Math.max(14, Math.sqrt(300 * Math.abs(d)))); }
    this.v += clamp(want - this.v, -300 * dt, 300 * dt); if (this.goal === null && Math.abs(this.v) < 6) this.v = 0; this.x += this.v * dt; this.y += clamp(this.ty - this.y, -this.vy * dt, this.vy * dt);
    if (this.tt < 1) { const a = this.tt; this.tt = Math.min(1, this.tt + dt / .42); if (a < .5 && this.tt >= .5) this.dir = this.nd; }
    const s = Math.sign(this.v) || this.dir, mv = Math.abs(this.v) > 8, L = this.st * (Math.abs(this.v) > 110 ? 1.4 : 1) / .6, free = !this.f.some(q => q.s); this.since += Math.abs(this.v) * dt;
    if (free && mv && this.since >= L / 2) { const q = (this.f[0].x - this.f[1].x) * s < 0 ? this.f[0] : this.f[1], first = this.since > 90, dur = clamp(.4 * L / Math.abs(this.v), .16, first ? .26 : .5); let to = this.x + this.v * dur + s * L * .3; if (this.goal !== null) { const e = this.goal + Math.max(...this.slots.map(a => a * this.dir * s)) * s; if ((to - e) * s > 0) to = e; } q.s = { a: q.x, b: to, t: 0, dur }; this.since = first ? L * .34 : 0; }
    else if (free && !mv) { this.since = 99; const A = this.x + this.slots[0] * this.dir, B = this.x + this.slots[1] * this.dir, T2 = (this.f[0].x - this.f[1].x) * this.dir >= 0 ? [A, B] : [B, A], d = this.f.map((q, i) => Math.abs(q.x - T2[i])), i = d[0] > d[1] ? 0 : 1; if (d[i] > 4) this.f[i].s = { a: this.f[i].x, b: T2[i], t: 0, dur: .3 }; }
    for (const q of this.f) if (q.s) { const w = q.s; w.t += dt / w.dur; const u = clamp(w.t, 0, 1); q.x = lerp(w.a, w.b, ease(u)); q.y = -Math.sin(u * PI) * Math.min(9, 3 + Math.abs(w.b - w.a) * .12); q.p = Math.sin(u * TAU) * .45; if (u >= 1) { q.y = q.p = 0; q.s = null; if (this.onStep) this.onStep(q.x); } }
    let n = -9; for (const q of this.f) if (!q.s) { const dx = q.x - this.x; n = Math.max(n, this.hipH - Math.sqrt(Math.max(0, this.reach * this.reach - dx * dx))); } this.need = damp(this.need, clamp(n, this.up, 6), 34, dt);
    this.sw = damp(this.sw, mv ? (this.f[1].x - this.f[0].x) * this.dir : 0, 14, dt); // the arms answer the legs
  }
  foot(i) { const q = this.f[i]; return [(q.x - this.x) * this.dir, q.y]; }
}

// Upper-body acts. Hand positions are measured from the chest: n = near hand, f = far hand, sl = where the feet stand
const ACTS = {
  stand: { lean: -.02, head: .02 }, halt: { lean: -.05, head: 0, nx: 17, ny: -27 }, look: { lean: .16, head: .34 },
  kneel: { hy: 33, lean: .42, head: .3, nx: 22, ny: 20, fx: 12, fy: 26, sl: [17, -23] }, beckon: { hy: 33, lean: .1, head: -.2, nx: 27, ny: -2, fx: 10, fy: 26, sl: [17, -23] }, hold: { hy: 33, lean: .4, head: .22, nx: 34, ny: 8, fx: 12, fy: 26, sl: [17, -23] },
  reach: { hy: 5, lean: .4, head: -.1, nx: 36, ny: 2, fx: 22, fy: 16, sl: [20, -22] }, recoil: { hy: 3, lean: -.2, head: .22, nx: 13, ny: 4, fx: 20, fy: 4, sl: [12, -16] }, alarm: { hy: 2, lean: .2, head: .12, nx: 22, ny: 4, fx: 16, fy: 14, sl: [15, -14] },
};
const HK = .94, KI = '#2b2440', STEEL = ['#23262e', '#565c68', '#a4abb5', '#e6e8e6'];
const metal = (c, a, b, k = 0) => lg(c, a[0], a[1], b[0], b[1], STEEL[0], STEEL[1], [.72, STEEL[2 + k]], STEEL[1]);
// the anime finish: a gradient whose tones meet at a hard edge, like paint on a cel
function celBand(c, x0, y0, x1, y1, ...st) { const n = st.length, p = st.map((s, i) => Array.isArray(s) ? s[0] : i / (n - 1)), k = st.map(s => Array.isArray(s) ? s[1] : s), out = [[0, k[0]]]; for (let i = 1; i < n; i++) { const m = (p[i - 1] + p[i]) / 2; out.push([Math.max(0, m - .012), k[i - 1]], [Math.min(1, m + .012), k[i]]); } out.push([1, k[n - 1]]); return lg(c, x0, y0, x1, y1, ...out); }
function rr(c, x, y, w, h, q, fill, stroke) { c.beginPath(); c.roundRect(x, y, w, h, q); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = .6; c.stroke(); } }
function rrAt(c, p, a, x, y, w, h, fill) { c.save(); c.translate(...p); c.rotate(a); rr(c, x, y, w, h, 1.6, fill, KI); c.restore(); }
function kLeg(c, hip, k, f, pitch, kind, far, cloth) {
  const an = Math.atan2(f[1] - k[1], f[0] - k[0]), T = a => rgb(toned(a, far ? -.34 : 0)), plate = kind === 'plate', on = t => [lerp(k[0], f[0], t), lerp(k[1], f[1], t)];
  limb(c, hip, k, 8, 5.8, plate ? T([74, 80, 92]) : T(cloth), KI, 1.06, 1.1); limb(c, k, f, 5.9, 4, plate ? T([88, 95, 108]) : kind === 'mail' ? T([66, 70, 80]) : T([74, 52, 34]), KI, 1.16, 1.1);
  if (kind === 'boot') { c.save(); c.translate(...on(.16)); c.rotate(an - PI / 2); poly(c, [[-7, -3], [7.4, -3], [6.6, 4], [-6.4, 4]], T([104, 76, 50]), KI, 1); c.restore(); for (const t of [.45, .7]) { const p = on(t); line(c, [[p[0] - 5, p[1] - 1], [p[0] + 5, p[1] + 1]], T([40, 28, 18]), 1.3); } }
  if (plate) { const a = on(.25), b = on(.85); line(c, [[a[0] + 1.6, a[1]], [b[0] + 1.2, b[1]]], T([206, 212, 220]), 1.1); }
  c.save(); c.translate(f[0], f[1]); c.rotate(clamp((an - PI / 2) * .35, -.5, .5) * (f[1] < -6 ? 1 : 0) + (pitch || 0)); if (plate) { blob(c, [[-5, -4], [-5.6, 4.6], [3, 5], [14.5, 5], [10, .6], [4, -4.6]], T([70, 76, 88]), KI, 1.1); for (const x of [2, 6, 10]) line(c, [[x, -2.6 + x * .22], [x + .8, 4.4]], T([50, 54, 62]), .8); } else { blob(c, [[-5, -5], [-5.8, 4.6], [3, 5], [13, 5], [11, 1], [4.4, -4]], T([66, 46, 30]), KI, 1.1); line(c, [[-5.4, 4.4], [13, 4.8]], T([28, 20, 14]), 1.5); } c.restore();
  if (plate || kind === 'mail') { c.save(); c.translate(k[0], k[1]); c.rotate(an - PI / 2); blob(c, [[-5.6, 3], [-6, -4], [0, -7.6], [6.8, -3.6], [7.4, 2], [1, 6]], T([132, 139, 150]), KI, 1.1); line(c, [[1, -6], [2.4, 4.6]], T([238, 240, 238]), .9); c.restore(); }
}
function kArm(c, s, e, h, kind, far, cloth) {
  const T = a => rgb(toned(a, far ? -.34 : 0)), g = Math.atan2(h[1] - e[1], h[0] - e[0]), on = t => [lerp(e[0], h[0], t), lerp(e[1], h[1], t)]; limb(c, s, e, 6.4, 5, kind === 'plate' ? T([80, 87, 100]) : T(cloth), KI, 1.08, 1.1); limb(c, e, h, 5.2, 3.7, kind === 'cloth' ? T([84, 60, 40]) : T([88, 95, 108]), KI, 1.08, 1.1);
  if (kind === 'cloth') for (const t of [.35, .6, .85]) { const p = on(t); line(c, [[p[0] - Math.sin(g) * 4.4, p[1] + Math.cos(g) * 4.4], [p[0] + Math.sin(g) * 4.4, p[1] - Math.cos(g) * 4.4]], T([38, 26, 18]), 1.1); } else { ell(c, e[0], e[1], 5.4, 5.4, T([134, 141, 152]), KI, 1.1); const a = on(.2), b = on(.9); line(c, [[a[0], a[1] - 1.8], [b[0], b[1] - 1.2]], T([206, 212, 220]), 1); }
  c.save(); c.translate(h[0], h[1]); c.rotate(g); if (kind !== 'cloth') poly(c, [[-6, -5.2], [0, -4.2], [0, 4.2], [-6, 5.2]], T([112, 119, 130]), KI, 1); blob(c, [[-1, -3.6], [4, -3.8], [7, -1], [6.4, 2.8], [2, 4], [-1.4, 3.4]], kind === 'cloth' ? T([92, 66, 44]) : T([66, 72, 84]), KI, 1.1); line(c, [[3, -2.6], [5.6, .6]], T([40, 36, 34]), .8); c.restore();
}
function mail(c, pts, dark) { c.save(); c.beginPath(); curve(c, pts, true); c.fillStyle = dark ? '#33363f' : '#484d58'; c.fill(); c.clip(); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys); let k = 0; c.lineWidth = .7; for (let y = Math.min(...ys); y < y1 + 3; y += 2.3) { k++; c.beginPath(); for (let x = x0 - 2 + (k % 2) * 1.5; x < x1 + 3; x += 3) { c.moveTo(x + 1.5, y); c.arc(x, y, 1.5, 0, PI); } c.strokeStyle = k % 2 ? 'rgba(206,212,218,.55)' : 'rgba(22,24,30,.6)'; c.stroke(); } c.restore(); blob(c, pts, null, KI, 1.1); }
// a face in profile, drawn the anime way: a clean line, a small nose, one large dark eye under a heavy lash
function kFace(c, R, o = {}) {
  const sk = o.skin || '#fff6f2', sh = o.shade || '#dfc8d8', L = '#4a3550'; c.save(); c.translate(R.hd[0], R.hd[1]); c.rotate(R.ha); c.scale(HK, HK);
  poly(c, [[-5, 4], [2, 9], [1.4, 15], [-7, 15]], sh, null); shard(c, [[-7, -9], [2, -11], [7, -8], [8, -3.6], [7.9, -.6], [9.9, 2.9, 1], [8.7, 4], [9, 5.3, 1], [8.3, 6.2], [8.4, 7.6, 1], [6.6, 10.6, 1], [2, 9.8], [-4, 5], [-7, -1]], sk, L, .5);
  poly(c, [[-6, -8], [6.6, -8.4], [6.8, -5.4], [3, -6.6], [1.4, -3], [-.6, -5], [-1.8, 6], [-5, 4]], sh); poly(c, [[-3, 5.4], [1, 7.6], [6.4, 10.4], [2, 9.7], [-4, 5]], sh);
  c.save(); c.beginPath(); c.moveTo(3, -1.7); c.quadraticCurveTo(5.4, -3.5, 7.4, -1.9); c.quadraticCurveTo(7.8, 1.2, 6.5, 2.7); c.quadraticCurveTo(4.4, 3.1, 3.5, 1.6); c.closePath(); c.fillStyle = '#fbf8ff'; c.fill(); c.clip(); ell(c, 5.9, .4, 1.6, 2.7, celBand(c, 0, -2, 0, 3, o.eye || '#241c30', o.eye2 || '#6d6486')); ell(c, 6, .2, .7, 1.4, '#0e0a14'); c.fillStyle = '#fff'; c.fillRect(5.2, -1.3, .9, 1); c.fillRect(6.4, 1.2, .5, .5); c.fillStyle = 'rgba(70,50,90,.35)'; c.fillRect(2, -4, 7, 2.3); c.restore();
  ribbon(c, [[2.3, -.6], [4, -2.8], [6.2, -3], [7.9, -1.6]], t => .75 * Math.sin(Math.min(1, .25 + t) * PI * .8) + .12, '#1c1426'); line(c, [[2.6, -1], [1.5, -1.5]], '#1c1426', .45); line(c, [[4, 2.7], [5.6, 3], [6.6, 2.7]], L, .35); ribbon(c, [[2.6, -5], [5, -5.9], [7.6, -4.6]], t => .4 * Math.sin(t * PI) + .1, o.brow || '#8d86a4'); line(c, [[7, 6.4], [8.5, 6.2]], '#9a5a68', .5);
  if (o.scar) line(c, [[4.8, -5.4], [4.3, 0], [4.9, 4.6]], '#c98a98', .5); c.restore();
}
// long hair: separate tapering locks from the crown, thin loose strands outside them, all moving in one slow wind
function kHair(c, H, a, o = {}) {
  const t = (G.cine ? G.cine.t : 0) * 1.5 + a.seed, [hi, mid, lo] = o.cols || ['#ffffff', '#d3cfe6', '#8f88ab'], L = o.len || 30, n = o.n || 11, lock = (u, k, w, col, ln) => { const s = Math.sin(t + u * 5 + k) * 2.4, x = lerp(1, -10.5, u), y = lerp(-13, -3, u * u), e = L * (.7 + .3 * Math.sin(u * 9 + k + 1)); return ribbon(c, [H(x, y), H(x - 6 + u * 1.5, y + 3), H(-12.5 - u * 2.4, 6 + u * 3), H(-13 - u * 5 + s * .6, 6 + e * .55), H(-15 - u * 8 + s * 1.6, 6 + e)], q => w * Math.sin(Math.min(1, q * .8 + .24) * PI) + .12, col, ln, .4); };
  for (let i = 0; i < n; i++) lock(i / (n - 1), i * .9, 2.5, lo, KI); for (let i = 0; i < n; i++) lock((i + .4) / n, i * .7 + 2, 1.7, i % 3 ? hi : mid, KI); for (let i = 0; i < 6; i++) lock((i + .5) / 6, i * 1.9 + 4, .22, KI);
}
// the fringe falls over the brow in points
function kFringe(c, H, o = {}) { const [hi, mid] = o.cols || ['#ffffff', '#d3cfe6']; for (const [x0, y0, x1, y1, x2, y2, w, k] of [[-3, -13, -6, -4, -5.4, 9, 2.4, 1], [-1, -14, -2.6, -6, -3.4, 5, 2.2, 0], [1, -14, 1.8, -8, .2, -.6, 2, 1], [2, -14, 5, -9, 3.6, -2.2, 2, 0], [3, -13.6, 7.6, -9.6, 7.4, -3.4, 1.7, 0], [3, -13, 9, -9, 9.6, -5, 1, 1]]) ribbon(c, [H(x0, y0), H(x1, y1), H(x2, y2)], t => w * Math.sin(Math.min(1, t * .85 + .2) * PI) + .1, k ? mid : hi, KI, .4); }
const sheetOf = (c, a, b, fill) => { c.beginPath(); curve(c, a, false); const q = b.slice().reverse(); c.lineTo(...q[0]); curve(c, q, false, false); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = KI; c.lineWidth = 1.2; c.stroke(); };
const chainL = (a, set) => set.map(q => q.p.map(p => [(p.x - a.x) * a.dir, p.y - a.y]));
// cloth that hangs from the shoulders: lining, face, folds, a worn hem
function kCloak(c, K, o) {
  const A = K[0], B = K[K.length - 1], n = A.length - 1, hem = []; for (let i = 1; i < 7; i++) { const t = i / 7; hem.push([lerp(A[n][0], B[n][0], t), lerp(A[n][1], B[n][1], t) + (i % 2 ? 4.5 : -1.5)]); }
  c.beginPath(); curve(c, A, false); for (const p of hem) c.lineTo(...p); const q = B.slice().reverse(); c.lineTo(...q[0]); curve(c, q, false, false); c.closePath(); c.fillStyle = celBand(c, ...A[0], ...B[n], ...o.cols); c.fill(); c.strokeStyle = KI; c.lineWidth = .7; c.stroke();
  for (let i = 1; i < 6; i++) { const u = i / 6, f = A.map((p, j) => [lerp(p[0], B[j][0], u) + Math.sin(j * 1.1 + i) * .8, lerp(p[1], B[j][1], u)]); ribbon(c, f, t => .15 + t * (i % 2 ? 2.8 : 1), i % 2 ? o.fold : KI); }
  if (o.trim) line(c, [A[n], ...hem, B[n]], o.trim, .9);
}
const fur = (c, pts, cols, s = 4.8) => { for (let k = 0; k < 2; k++) pts.forEach((p, i) => { const a = i * 2.3 + k; poly(c, [[p[0] - s * .9, p[1] - s * .4 + k * 3], [p[0] - s * .2, p[1] - s + k * 3], [p[0] + s * .9, p[1] - s * .3 + k * 3], [p[0] + s * .4 + Math.sin(a), p[1] + s * 1.2 + k * 3], [p[0] - s * .3, p[1] + s * .6 + k * 3], [p[0] - s * .8, p[1] + s * 1.1 + k * 3]], cols[(i + k) % cols.length], KI, .6); }); };
