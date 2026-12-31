'use strict';
// ---------- LYCORIS: the hidden endgame kingdom of flowers ----------
// Spider lilies grow where the dead part ways. This file holds the region: the bloom itself, painted scenery for every
// layer, the three creatures that live here, its lore, music and the great wall in which the Angel sleeps.
const LYC = { ink: '#0d0416', dk: '#2a0d4a', pl: '#5a1d9c', pm: '#8f3fd8', pt: '#d29cff', tip: '#f6dcff', cr: '#c4163f', cr2: '#ff4f86', gold: '#ffd98a', stalk: '#3b2563', skin: '#f0e4f6' };
const LYCC = [[LYC.pl, LYC.pm, LYC.pt], ['#7a1a8a', '#c13ab8', '#ff9ae6'], ['#4a1a8c', '#7a45e0', '#bfa6ff'], ['#8a1244', '#d4306a', '#ff9ab8']];
const Lyc = {
  // One spider lily. (x,y) centre of the crown, a the heading of the stalk (-PI/2 up), R the length of a petal.
  // o: t time, open 0..1, wilt 0..1, flat (silhouette colour), pal (index in LYCC), ink (outline colour or null), stalk (length), n petals, sway
  lily(c, x, y, R, a = -PI / 2, o = {}) {
    const t = o.t || 0, n = o.n || 6, open = o.open === undefined ? 1 : o.open, wilt = o.wilt || 0, flat = o.flat, pal = LYCC[(o.pal || 0) % LYCC.length], ink = o.ink === undefined ? LYC.ink : o.ink, sw = o.sway || 0;
    c.save(); c.translate(x, y); c.rotate(a + PI / 2);
    if (o.stalk) { const L = o.stalk, p = [[0, 0], [sw * .3 + 2, L * .35], [-sw * .4 - 3, L * .7], [sw * .2, L]]; ribbon(c, p, u => R * .06 * (.7 + u * .5) + .8, flat || LYC.stalk, flat ? null : ink, 1.2); if (!flat) line(c, p.map(q => [q[0] - 1, q[1]]), 'rgba(170,120,255,.4)', 1); }
    const lw = Math.max(.6, R * .035);
    const stamens = o.stamens === undefined ? 7 : o.stamens;
    for (let i = 0; i < stamens; i++) { const k = (i / Math.max(1, stamens - 1) - .5) * 2, ph = k * 1.05 * open + Math.sin(t * 1.3 + i) * .05, L = R * (1.35 + .25 * Math.sin(i * 2.3)) * (1 - wilt * .45), dx = Math.sin(ph), dy = -Math.cos(ph), s = Math.sign(k) || 1;
      const p = [[0, 0], [dx * L * .45, dy * L * .5 - R * .1], [dx * L * .9 + s * R * .12, dy * L * .9 + R * .22 * wilt], [dx * L * 1.02 + s * R * .26, dy * L * .86 + R * (.12 + wilt * .5)]];
      if (!flat) { line(c, p, ink || '#2b0b3d', lw + 1.4); line(c, p, i % 2 ? LYC.cr2 : '#ff7aa8', lw); const e = p[3]; ell(c, e[0], e[1], R * .045 + .6, R * .06 + .8, wilt > .5 ? '#a58a6a' : LYC.gold, ink, .8); if (!o.noGlow && R > 22 && wilt < .5) glow(c, e[0], e[1], R * .26, [255, 200, 120], .55); } else line(c, p, flat, lw + .6);
    }
    for (let i = 0; i < n; i++) {
      const k = (i / (n - 1) - .5) * 2, ph = k * 1.28 * open + Math.sin(t * 1.1 + i * 1.7) * .035, L = R * (.82 + .2 * Math.sin(i * 2.9 + 1)) * (1 - wilt * .22), dx = Math.sin(ph), dy = -Math.cos(ph), s = Math.sign(k) || 1, dr = L * (.34 + wilt * .5);
      const p = []; for (let j = 0; j <= 8; j++) { const u = j / 8; p.push([dx * L * u + s * L * .16 * Math.pow(u, 2.2), dy * L * u + dr * Math.pow(u, 2.3) + Math.sin(u * 5 + i) * L * .015]); }
      const wf = u => R * .1 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12)), .8) * (1 + .1 * Math.sin(u * 17 + i * 3)) * (1 - wilt * .25) + .5;
      if (flat) ribbon(c, p, wf, flat); else { const q = p[8], g = lg(c, 0, 0, q[0], q[1], wilt > .5 ? '#5a3a58' : pal[0], pal[1], wilt > .5 ? '#a78aa6' : pal[2]); ribbon(c, p, wf, g, ink, Math.max(.8, R * .03)); line(c, p.slice(1, 7), wilt > .5 ? 'rgba(160,120,130,.6)' : 'rgba(255,90,140,.65)', Math.max(.5, R * .018)); }
    }
    if (!flat) { ell(c, 0, 1, R * .09, R * .07, LYC.cr, ink, .8); }
    c.restore();
  },
  // a patch of ground flowers
  tuft(c, x, y, r, n = 5, spread = 70, big = 1, o = {}) { for (let i = 0; i < n; i++) { const X = x + r(-spread, spread), R = r(9, 24) * big, h = r(26, 96) * big; this.lily(c, X, y - h, R, -PI / 2 + r(-.28, .28), { stalk: h, pal: r() < .22 ? (1 + (r() * 3 | 0)) : 0, sway: r(-8, 8), t: r(9), ...o }); } },
  // a kneeling stone angel, headless with age, lilies growing where the face was
  fallen(c, x, y, s, m, Z, r) {
    const f = rgb(mix(Z.base, [220, 180, 240], .3)), g = rgb(mix(Z.base, [220, 180, 240], .16)), e = rgb(Z.ink); c.save(); c.translate(x, y); c.scale(s * m, s);
    Angel.wing(c, -6, -112, -PI / 2 - .55, 1, 190, -1, { flat: g, edge: e, t: 0 }, 2); Angel.wing(c, -2, -110, -PI / 2 - 1.5, .85, 170, -1, { flat: f, edge: e, t: 0 }, 1);
    blob(c, [[-58, 0], [-46, -26], [-24, -52], [-18, -92], [-12, -124], [6, -130], [16, -112], [16, -78], [34, -56], [52, -34], [58, 0]], lg(c, -50, 0, 50, 0, g, f, g), e, 2); for (let i = 0; i < 6; i++) line(c, [[-10 + i * 4, -74], [-26 + i * 11, -36], [-44 + i * 18, -3]], e, 1.2);
    ribbon(c, [[8, -118], [34, -92], [40, -66], [28, -84], [20, -112]], () => 6, f, e, 1.6); line(c, [[-14, -120], [-4, -100], [-8, -84]], e, 1.4);
    for (let i = 0; i < 6; i++) this.lily(c, r(-12, 14), -132 - r(0, 16), r(16, 30), -PI / 2 + r(-.9, .9), { t: r(9), pal: i % 3 ? 0 : 3, noGlow: 1 }); this.halo(c, 0, -196, 36, 10, -.3, 1, .35, null, f); c.restore();
  },
  // a curtain of falling petals, drawn straight
  petal(c, x, y, s, a, col, al = 1) { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha *= al; blob(c, [[s * 1.8, 0], [s * .4, -s * .55], [-s * 1.3, -s * .2], [-s * 1.5, 0], [-s * 1.3, s * .2], [s * .4, s * .55]], col, null); c.restore(); },
};
BIOME.lycoris.mote = 'violet';

// ---------- painted scenery ----------
(() => {
  const L0 = Paint.layer, R0 = Paint.room, P0 = Paint.prop, BP0 = Paint.bigProp, H0 = Paint.hanging, F0 = Paint.fore;
  const lyBranch = (c, r, x, y, len, ang, wd, depth, fn) => { const p = [[x, y]]; let X = x, Y = y, a = ang; for (let i = 1; i <= 5; i++) { a += r(-.28, .28); X += Math.cos(a) * len / 5; Y += Math.sin(a) * len / 5; p.push([X, Y]); } fn(p, wd); if (depth > 0) for (let k = 0; k < 2; k++) { const q = p[2 + k * 2]; lyBranch(c, r, q[0], q[1], len * .66, ang + (k ? .75 : -.75) + r(-.2, .2), wd * .6, depth - 1, fn); } else fn.tip && fn.tip(p[5]); };
  // a tree whose crown is nothing but spider lilies
  Paint.bloomTree = function (c, x, y, h, r, Z, o = {}) {
    const C = rgb(Z.base), I = rgb(Z.ink), flat = o.flat; const tips = [];
    const trunk = [[x, y + 6], [x + r(-24, 24), y - h * .3], [x + r(-40, 40), y - h * .62], [x + r(-30, 30), y - h]];
    ribbon(c, trunk, t => (h * .075) * (1 - t * .7) + 3, lg(c, x - 40, 0, x + 40, 0, rgb(Z.hi), C, rgb(Z.lo)), I, 2.2);
    for (let i = 0; i < 4; i++) ribbon(c, [[x - 30 + i * 20, y + 4], [x - 40 + i * 26 + r(-14, 14), y + 16]], t => 12 * (1 - t) + 2, C, I, 1.6);
    const fn = (p, wd) => { ribbon(c, p, t => wd * (1 - t * .6) + 1, C, I, 1.6); }; fn.tip = p => tips.push(p);
    const top = trunk[3]; for (let k = 0; k < 5; k++) lyBranch(c, r, top[0], top[1] + h * .08 * k, h * r(.32, .5), -PI / 2 + (k - 2) * .62 + r(-.14, .14), h * .03, 1, fn);
    for (const p of tips) { const a = Math.atan2(p[1] - top[1], p[0] - top[0]); Lyc.lily(c, p[0], p[1], r(30, 56) * clamp(h / 520, .6, 1.3), a, { flat, pal: r() < .25 ? 1 + (r() * 3 | 0) : 0, t: r(9), noGlow: 1 }); }
    for (let i = 0; i < 9; i++) { const p = r.pick(tips), L = r(70, 180); ribbon(c, [[p[0], p[1]], [p[0] + r(-12, 12), p[1] + L * .5], [p[0] + r(-18, 18), p[1] + L]], t => 3.2 * (1 - t) + .6, C, I, 1); if (r() < .6) Lyc.lily(c, p[0], p[1] + L, r(12, 22), PI / 2, { flat, t: r(9), noGlow: 1 }); }
  };
  Paint.layer = function (b, d, c, w, h, r) {
    if (b !== 'lycoris') return L0.call(this, b, d, c, w, h, r);
    const B = BIOME[b], Z = this.tone(B, d), C = rgb(Z.base), I = rgb(Z.ink), base = h - [0, 60, 30, 4][d];
    if (d === 0) return this.sky(b, B, c, w, h, r);
    const storeys = (step, fn) => { for (let y = base, i = 0; y > -80; y -= step, i++) fn(y, i); }, flat = d < 3 ? rgb(mix(Z.base, [150, 60, 170], d === 1 ? .1 : .06)) : null;
    const S0 = (col, k) => rgb(mix(col, [236, 190, 255], k));
    if (d === 1) {
      for (let x = r(200, 500); x < w + 200; x += r(900, 1300)) { const y = base - r(60, 200), z = r(520, 760), f = S0(Z.base, .3), e = S0(Z.base, .08); for (const m of [-1, 1]) { Angel.wing(c, x + m * 30, y, m > 0 ? -.95 : PI + .95, 1, z, m, { flat: f, edge: e, t: 0 }, 1); Angel.wing(c, x + m * 24, y + 60, m > 0 ? -.2 : PI + .2, 1, z * .75, m, { flat: S0(Z.base, .24), edge: e, t: 0 }, 2); } Lyc.halo(c, x, y - z * .62, z * .2, z * .055, -.12, 1, .3, null, S0(Z.base, .34)); }
      for (let x = -r(120); x < w + 180; x += r(120, 240)) this.tower(c, x, base + 20, r(60, 110), r(.5, .95) * Math.min(h, 1000), C, 'rgba(255,120,190,.75)', r, .5);
      for (let x = -20; x < w + 40; x += r(26, 54)) Lyc.lily(c, x, base - r(10, 60), r(30, 70), -PI / 2 + r(-.4, .4), { flat: rgb(mix(Z.base, [190, 70, 190], .22)), stalk: r(60, 160), stamens: 4, t: r(9) });
      for (let x = r(200); x < w; x += r(500, 900)) Paint.bloomTree(c, x, base + 24, r(600, 820) * clamp(h / 900, 1, 1.4), r, Z, { flat: rgb(mix(Z.base, [190, 70, 190], .18)) });
    }
    if (d === 2) {
      storeys(700, (y, i) => { if (i) this.course(c, w, y, Z, r, 'crypt'); for (let x = -r(200); x < w; x += r(760, 1100)) { const L = r(420, 640); this.arcade(c, x, x + L, y, r(470, 560), 290, Z, r, { ruin: 1, glass: () => rgb([255, 120, 190], .4), cw: .1 }); for (let k = 0; k < 4; k++) Lyc.lily(c, x + r(L), y - r(0, 30), r(70, 130), -PI / 2 + r(-.4, .4), { stalk: r(160, 360), pal: r() < .3 ? 3 : 0, t: r(9), noGlow: 1 }); }
        for (let x = r(200, 700); x < w; x += r(1100, 1700)) Lyc.fallen(c, x, y + 8, r(1.25, 1.7), r() < .5 ? -1 : 1, Z, r);
        for (let x = r(300); x < w; x += r(700, 1100)) Paint.bloomTree(c, x, y + 20, r(520, 720), r, Z); for (let x = 0; x < w; x += r(60, 130)) Lyc.lily(c, x, y - r(0, 20), r(30, 60), -PI / 2 + r(-.4, .4), { stalk: r(80, 200), t: r(9), noGlow: 1 }); });
    }
    if (d === 3) {
      storeys(800, y => { for (let x = r(260); x < w; x += r(640, 980)) { this.column(c, x, r() < .3 ? y - r(260, 400) : y - 800, y + 6, r(64, 92), Z, r, { broken: false }); for (let k = 0; k < 3; k++) { const yy = y - r(120, 640); Lyc.lily(c, x + r(-40, 40), yy, r(46, 90), r() < .5 ? -PI / 2 : -PI / 2 + r(-1.2, 1.2), { stalk: r(60, 140), pal: r() < .3 ? 1 : 0, t: r(9), noGlow: 1 }); } const X = x + r(150, 330), Y = y - r(380, 560); this.chain(c, X, Y - 500, Y - 40, 12, C); Lyc.lily(c, X, Y, r(46, 70), PI / 2, { stalk: 0, t: r(9) }); }
        for (let x = 0; x < w; x += r(120, 260)) Lyc.lily(c, x, y + r(0, 10), r(60, 120), -PI / 2 + r(-.3, .3), { stalk: r(160, 360), pal: r() < .35 ? 3 : 0, t: r(9), noGlow: 1 }); });
    }
    grain(c, w, h, 1.2); c.save(); c.globalCompositeOperation = 'source-atop'; this.haze(c, w, h, h * .3, h, B.fog, 0, [0, .72, .46, .16][d]); this.haze(c, w, h, 0, h * .45, mix(B.ink, B.body, .5), [0, .3, .5, .6][d], 0); c.restore();
    if (d < 3) { c.save(); c.globalCompositeOperation = 'source-over'; this.bank(c, w, h - 70, r, toned(B.fog, .12), d === 1 ? .3 : .2); c.restore(); }
  };
  const S0 = Paint.sky;
  Paint.sky = function (b, B, c, w, h, r) {
    if (b !== 'lycoris') return S0.call(this, b, B, c, w, h, r);
    c.fillStyle = lg(c, 0, 0, 0, h, [0, B.sky[0]], [.5, B.sky[1]], [1, B.sky[2]]); c.fillRect(0, 0, w, h); const mx = w * .6, my = Math.min(h * .34, 290);
    for (let i = 0; i < 260; i++) ell(c, r(w), r(h * .6), r(.4, 1.6), r(.4, 1.6), `rgba(255,214,255,${r(.2, .9)})`);
    glow(c, mx, my, 900, [255, 60, 120], .5); glow(c, mx, h * .8, 800, [190, 70, 200], .6);
    // an eclipse: a black disc and a crimson corona, an eye shut over the garden
    const R = 150; ell(c, mx, my, R * 1.12, R * 1.12, null, 'rgba(255,90,150,.55)', 6); ell(c, mx, my, R * 1.3, R * 1.3, null, 'rgba(255,70,130,.22)', 14); ell(c, mx, my, R, R, rg(c, mx + 30, my - 20, R * .2, R * 1.1, '#2a0b3a', '#10041c', '#04010a')); glow(c, mx + R * .62, my - R * .5, R * .7, [255, 150, 210], .5);
    this.clouds(c, w, h, r, [210, 90, 190], 16, h * .3, h, .15); this.clouds(c, w, h, r, [40, 10, 60], 14, 0, h * .6, .3); this.shafts(c, w, h, r, [255, 170, 235], 8, .1);
    grain(c, w, h, 1, 'source-over');
  };
  Paint.prop = function (b, c, x, y, k, r, B, Z, lamp) {
    if (b !== 'lycoris') return P0.call(this, b, c, x, y, k, r, B, Z, lamp);
    const n = 3 + (r() * 5 | 0); Lyc.tuft(c, x, y + 2, r, n, 74, 1);
    if (k < .55) { const lx = x + r(-40, 40); lamp(lx, y - r(40, 110), r(130, 200), r() < .5 ? [255, 96, 170] : [196, 110, 255], 1); }
    if (k > .8) { const R = r(12, 20); for (const s of [-1, 1]) Lyc.tuft(c, x + s * r(70, 120), y + 2, r, 3, 30, .6); }
  };
  Paint.bigProp = function (b, c, x, y, tall, r, B, Z, lamp) {
    if (b !== 'lycoris') return BP0.call(this, b, c, x, y, tall, r, B, Z, lamp);
    const k = r(), I = rgb(Z.ink);
    if (k < .34) { const L = Math.min(tall * .9, r(260, 460)), R = r(70, 110); Lyc.lily(c, x, y - L, R, -PI / 2 + r(-.18, .18), { stalk: L, pal: r() < .3 ? 3 : 0, t: r(9) }); lamp(x, y - L, 260, [255, 100, 190], 1); }
    else if (k < .62) { const hh = Math.min(tall * .75, r(200, 360)); this.column(c, x, y - hh, y + 2, r(40, 58), Z, r, { broken: true }); Lyc.lily(c, x + r(-14, 14), y - hh, r(54, 86), -PI / 2 + r(-.5, .5), { stalk: 0, pal: 2, t: r(9) }); Lyc.tuft(c, x, y, r, 4, 60, 1.1); lamp(x, y - hh, 200, [196, 110, 255], 1); }
    else Paint.bloomTree(c, x, y + 4, Math.min(tall * 1.05, r(380, 600)), r, Z);
  };
  Paint.hanging = function (b, c, x, y, r, B, Z, lamp) {
    if (b !== 'lycoris') return H0.call(this, b, c, x, y, r, B, Z, lamp);
    const L = r(50, 150), k = r(); if (k < .6) { const p = [[x, y - 8], [x + r(-10, 10), y + L * .5], [x + r(-8, 8), y + L]], I = rgb(Z.ink); ribbon(c, p, t => 5 * (1 - t) + 1.2, LYC.stalk, I, 1.6); Lyc.lily(c, p[2][0], p[2][1], r(18, 34), PI / 2, { t: r(9), pal: r() < .3 ? 3 : 0 }); lamp(p[2][0], p[2][1] + 12, 170, [255, 100, 190], 1); }
  };
  Paint.fore = function (b, c, w, h, r) {
    if (b !== 'lycoris') return F0.call(this, b, c, w, h, r);
    const C = rgb(mix(BIOME[b].ink, BIOME[b].body, .22));
    for (let x = r(100, 400); x < w; x += r(420, 800)) { const L = r(40, 95); Lyc.lily(c, x, h - L, r(60, 105), -PI / 2 + r(-.3, .3), { flat: C, stalk: L + 40, stamens: 5 }); }
    for (let x = r(200); x < w; x += r(500, 900)) { const L = r(40, 110); ribbon(c, [[x, -10], [x + r(-20, 20), L * .5], [x + r(-30, 30), L]], t => 9 * (1 - t) + 2, C); Lyc.lily(c, x + r(-10, 10), L, r(50, 80), PI / 2, { flat: C, stamens: 4 }); }
  };
  Paint.room = function (room, c, r) {
    R0.call(this, room, c, r); if (room.b !== 'lycoris') return;
    const rr = rng(hash(room.id + 'tufts'));
    for (const [x, y, ww] of room.def.P || []) for (let i = 0; i < Math.max(1, Math.floor(ww / 2)); i++) Lyc.tuft(c, x * T + 20 + i * 80 + rr(-18, 18), y * T + 4, rr, 2, 24, .7);
    for (const [x, y, ww] of room.def.S || []) if (y > 4 && x < room.w - 3) for (let i = 0; i < Math.max(1, Math.floor(ww / 2)); i++) Lyc.tuft(c, x * T + 20 + i * 80 + rr(-18, 18), y * T + 4, rr, 3, 30, .8);
  };
})();

// violet petals drifting through every Lycoris room
(() => {
  const A0 = FX.ambient;
  FX.ambient = function (c, dt) {
    if (!G.room || G.room.b !== 'lycoris') return A0.call(this, c, dt);
    while (this.amb.length < 80) this.amb.push({ x: rnd(VW), y: rnd(VH), z: rnd(.4, 1.6), p: rnd(TAU), s: rnd(.7, 1.7), k: Math.random() });
    for (const m of this.amb) {
      m.p += dt; m.y += (20 + m.z * 12) * dt; m.x += (Math.sin(m.p * .8) * 22 - 34) * dt * m.z;
      let x = (m.x - G.cam.x * m.z * .8) % (VW + 60), y = (m.y - G.cam.y * m.z * .8) % (VH + 60); if (x < 0) x += VW + 60; if (y < 0) y += VH + 60; x -= 30; y -= 30; const s = m.s * m.z;
      if (m.k < .07) Angel.feather(c, x, y, m.p * .5 + Math.sin(m.p * 1.6) * .8, 15 * s, 2.7 * s, -.16, 'rgba(244,230,255,.8)', 'rgba(150,90,190,.6)', .7);
      else if (m.k < .78) { Lyc.petal(c, x, y, s * 3.6, m.p + Math.sin(m.p * 2) * .6, m.s > 1.35 ? 'rgba(18,4,30,.75)' : m.k < .3 ? 'rgba(210,130,255,.75)' : 'rgba(150,60,220,.7)', 1); }
      else glow(c, x, y, s * 5, m.k < .9 ? [255, 120, 190] : [190, 130, 255], .5 * (.5 + Math.sin(m.p * 2) * .5));
    }
  };
})();

// ---------- hostile blooms and projectiles (the creatures themselves are in lycfoes.js) ----------
// hostile petal projectile
Lyc.petalDraw = function (c) { const a = Math.atan2(this.vy, this.vx), s = this.r, w = Math.sin(this.t * 16) * .35; glow(c, this.x, this.y, s * 4.6, this.col, .75); c.save(); c.translate(this.x, this.y); c.rotate(a); c.scale(1, .75 + w * .5); blob(c, [[s * 2.6, 0], [s * .6, -s * .85], [-s * 1.6, -s * .4], [-s * 2.2, 0], [-s * 1.6, s * .4], [s * .6, s * .85]], lg(c, -s * 2, 0, s * 2.6, 0, '#5a1d9c', '#b25cff', '#f6dcff'), '#1d0830', 1.4); line(c, [[-s * 1.6, 0], [s * 1.9, 0]], '#ff6fa4', 1.2); c.restore(); };
Lyc.shot = (x, y, vx, vy, o = {}) => shoot(x, y, vx, vy, { r: 9, col: [226, 120, 255], look: 'lycpetal', draw: Lyc.petalDraw, ...o });
// a stalk breaks the ground after a warning. hostile by default; friendly ones wound foes instead

// ---------- lore and sound ----------
Object.assign(LORE, {
  lyc0: ['Cold Draught', 'The ceiling is not stone where the Eye looks at it. Something blooms on the other side, and the air that falls from it smells of rain and of letters never sent.'],
  lyc1: ['The First Stalk', 'They say the flower that grows where the dead part ways is called farewell. It grew here before the road did. Nothing in Morvane was allowed to die, so nothing was ever seen off. The flowers waited.'],
  lyc2: ['The Pilgrims\' Wall', 'Scratched into the stone, in a hundred hands: "She sat with me until I remembered how to stop." "She did not ask what I had done." "She asked what I was afraid of."'],
  lyc3: ['The Gardener\'s Ledger', 'Three hundred years of entries, one line each. "A weaver. Eleven days." "A boy, who asked for his mother. I said she was waiting. She was." The last entry is not finished.'],
  lyc5: ['The Hidden Bloom', 'I pressed the first thing that ever forgave me into this wall. Whoever finds it: be gentle with her. She was never a wall. She was only ever the door, and she held it open for three hundred years.'],
});
Object.assign(TRACKS, {
  lycoris: ambient({ seed: 29, bpm: 52, bar: 12, root: 47, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5], [-7, -3, 0, 3]], pad: .2, bright: 760, choir: .17, harp: .1, pattern: [0, 3, 6, 9], sub: .1, wet: 1 }),
  angel: battle({ bpm: 146, root: 46, chords: [[0, 3, 7], [-2, 2, 5], [1, 5, 8], [-5, -1, 2]], line: [[0, 10, 6], [6, 12, 6], [12, 10, 4], [16, 7, 12], [32, 8, 6], [38, 10, 6], [44, 12, 4], [48, 15, 14], [64, 14, 6], [70, 12, 6], [76, 10, 4], [80, 8, 12], [96, 7, 8], [104, 3, 8], [112, 0, 14]] }),
  angel2: ambient({ seed: 31, bpm: 58, bar: 12, root: 46, chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]], pad: .18, bright: 900, choir: .22, harp: .13, pattern: [0, 4, 8], sub: .12, wet: 1, motif: LULL_AT, motifFrom: 0, rest: 4, lead: (t, n, d, S) => S.choir(t, n, d * 1.2, .18) }),
});

// ---------- things: the great wall ----------
(() => {
  const mk0 = makeThing;
  makeThing = function (t, x, y, data, key) {
    if (t === 'angelwall') { const o = { t, x, y, data, key, age: 0 }; return Object.assign(o, { draw(c) { Lyc.wall(c, x, y, G.flags.boss_angel || G.wallBroken ? 1 : 0, G.time); }, update(dt) { o.age += dt; if (Math.random() < dt * 4) FX.add({ k: 'mote', x: x + rnd(-300, 280), y: y - rnd(120, 780), vx: 0, vy: 16, life: 1.6, s: 2, col: [220, 120, 255] }); } }); }
    return mk0(t, x, y, data, key);
  };
})();
// The wall is a mass of ancient stone with a niche in it, grown over with so many lilies that the stone barely shows.
Lyc.wallCv = {};
Lyc.wall = function (c, x, y, broken, time) {
  const key = broken ? 1 : 0, W = 700, H = 860;
  if (!Lyc.wallCv[key]) {
    const cv = mkCanvas(W, H), d = cv.getContext('2d'), r = rng(77), B = BIOME.lycoris, Z = Paint.tone(B, 2), I = rgb(Z.ink); Lyc.wallCv[key] = cv;
    const cx = 380, top = 40, bot = H - 4;
    // slab
    blob(d, [[cx - 330, bot], [cx - 330, top + 120], [cx - 250, top + 30], [cx - 120, top - 8], [cx + 120, top - 8], [cx + 250, top + 30], [cx + 330, top + 120], [cx + 330, bot]], lg(d, cx - 330, 0, cx + 330, 0, rgb(toned(B.stone, -.35)), rgb(B.stone), rgb(toned(B.stone, -.55))), I, 3);
    for (let row = 0; row < 14; row++) for (let s = -330 + (row % 2) * 40; s < 330; s += r(70, 110)) { const w = r(60, 100), yy = top + 40 + row * 58; if (yy > bot - 60) continue; soft(d, [[cx + s, yy], [cx + s + w, yy], [cx + s + w, yy + 54], [cx + s, yy + 54]], 6); d.strokeStyle = 'rgba(10,3,20,.5)'; d.lineWidth = 2; d.stroke(); if (r() < .5) { d.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '10,3,20'},${r(.03, .1)})`; d.fill(); } }
    // niche: a tall arch with a halo of old carved petals
    const ny = 560, nw = 112; d.save(); d.beginPath(); Paint.arch(d, cx - nw, ny, nw * 2, 400); d.closePath(); d.fillStyle = lg(d, 0, ny - 400, 0, ny, '#1a0430', '#0a0214'); d.fill(); d.lineWidth = 12; d.strokeStyle = rgb(toned(B.stone, .2)); d.stroke(); d.lineWidth = 3; d.strokeStyle = I; d.stroke(); d.restore();
    glow(d, cx, ny - 200, 260, [200, 70, 200], .45); for (let i = 0; i < 24; i++) { const a = -PI / 2 + (i - 11.5) * .1; line(d, [[cx + Math.cos(a) * 150, ny - 200 + Math.sin(a) * 250], [cx + Math.cos(a) * 205, ny - 200 + Math.sin(a) * 305]], 'rgba(255,160,230,.28)', 3); }
    d.fillStyle = rgb(toned(B.stone, .12)); d.fillRect(cx - nw - 12, ny, nw * 2 + 24, 26); d.strokeStyle = I; d.lineWidth = 2.6; d.strokeRect(cx - nw - 12, ny, nw * 2 + 24, 26);
    if (broken) { // the wings tore through: a jagged hole where the niche was, rubble below
      d.save(); d.globalCompositeOperation = 'destination-out'; blob(d, [[cx - 170, 140], [cx - 60, 230], [cx - 150, 330], [cx - 200, 470], [cx - 130, 600], [cx - 60, 560], [cx, 640], [cx + 80, 560], [cx + 180, 600], [cx + 240, 440], [cx + 160, 330], [cx + 230, 220], [cx + 110, 200], [cx + 30, 100]], 'rgba(0,0,0,1)'); d.restore();
      d.fillStyle = 'rgba(8,2,16,.55)'; d.fillRect(0, 0, 0, 0);
      for (let i = 0; i < 22; i++) { const px = cx + r(-250, 250), py = bot - r(0, 40); poly(d, [[px - r(10, 30), py], [px - r(2, 16), py - r(14, 40)], [px + r(6, 22), py - r(10, 34)], [px + r(14, 34), py]], lg(d, px - 20, py - 40, px + 20, py, rgb(B.stone), rgb(toned(B.stone, -.5))), I, 2); }
    }
    // flowers over everything
    const flowers = broken ? 150 : 330; for (let i = 0; i < flowers; i++) { const X = cx + r(-330, 330), Y = r(top + 20, bot); const inNiche = Math.abs(X - cx) < nw + 14 && Y > ny - 400 && Y < ny + 6; if (inNiche && !broken) { if (Y > ny - 330 && r() < .8) continue; } if (broken && Math.abs(X - cx) < 190 && Y > 140 && Y < 600) continue; Lyc.lily(d, X, Y, r(14, 40) * (Y < 300 ? 1.1 : 1), -PI / 2 + r(-1.3, 1.3), { t: r(9), pal: r() < .22 ? 1 + (r() * 3 | 0) : 0, noGlow: 1, stamens: 5, n: 6 }); }
    for (let i = 0; i < 18; i++) { const X = cx + r(-320, 320), L = r(120, 380); ribbon(d, [[X, top + r(10, 80)], [X + r(-20, 20), top + L * .5], [X + r(-30, 30), top + L]], u => 5 * (1 - u) + 1.4, LYC.stalk, I, 1.4); Lyc.lily(d, X, top + L, r(18, 32), PI / 2, { noGlow: 1, stamens: 4 }); }
  }
  c.save(); c.translate(x - 380 + 40, y - 860 + 20); c.drawImage(Lyc.wallCv[key], 0, 0); const q = .5 + Math.sin(time * 1.6) * .5; glow(c, 380 - 40, 560 - 230, 300, [255, 90, 190], .24 + q * .18); c.restore();
};
