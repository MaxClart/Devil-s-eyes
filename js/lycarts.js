'use strict';
// ---------- LYCARTS: every effect and every hazard of the Lycoris Angel, shared by her boss fight, the playable form and any ally scene ----------
// Loaded after lycfoes.js and before angelboss.js / angel.js, which only decide when each art is used.
// Colour is the rule: crimson wounds the hero (side 'foe'), violet wounds her enemies (side 'ally').
// Hazards: thread, cage, stem, wheel, plume, tide, cutline, crescent, echo. Each takes one options object and pushes itself to G.shots.
// The lilies and feathers are inked by code once and kept as pictures. Her eyes are a painting: art/char/angel/fx-eyes.webp.
const LycArts = window.LycArts = (() => {
  const A = {}, V = 1;
  const RED_ = A.red = { ink: '#14030b', deep: '#6d0820', mid: '#d01236', hot: '#ff6a86', core: '#fff4f5', g: [255, 44, 84] };
  const VIO = A.vio = { ink: '#130522', deep: '#451a8e', mid: '#8a46dc', hot: '#d6a8ff', core: '#fdf7ff', g: [190, 112, 255] };
  const palOf = side => side === 'ally' ? VIO : RED_;

  // ================= pictures =================
  const im = A.im = {}, tint = {};
  for (const n of ['eyes']) { const i = im[n] = new Image(); i.src = `art/char/angel/fx-${n}.webp?v=${V}`; }
  const ready = n => im[n] && im[n].complete && im[n].naturalWidth > 0;
  // the paintings are crimson; the violet ones are the same strokes turned once and kept
  A.pic = (n, pal) => {
    if (!ready(n)) return null; if (pal !== VIO) return im[n]; if (tint[n]) return tint[n];
    const s = mkCanvas(im[n].naturalWidth, im[n].naturalHeight), k = s.getContext('2d'); k.filter = 'hue-rotate(-82deg) saturate(.85) brightness(1.35)'; k.drawImage(im[n], 0, 0); return tint[n] = s;
  };
  const size = p => [p.naturalWidth || p.width, p.naturalHeight || p.height];

  // ================= brush =================
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  // a stroke laid along points, cel shaded: ink outline, flat colour, a hard shadow on one side, a pale cutting edge on the other. w(u) is the half width
  const stroke = (c, pts, w, pal, a = 1, heart = 1) => {
    const n = pts.length; if (n < 2) return; const N = pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], r = pts[Math.min(n - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    // a ribbon between two edges of the stroke: -1 is one side, 1 the other
    const rib = (e0, e1, fill, add = 0) => { c.beginPath(); for (let i = 0; i < n; i++) { const u = i / (n - 1), h = w(u), k = add * Math.sin(u * PI); c.lineTo(pts[i][0] + N[i][0] * (h * e0 - k), pts[i][1] + N[i][1] * (h * e0 - k)); } for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), h = w(u), k = add * Math.sin(u * PI); c.lineTo(pts[i][0] + N[i][0] * (h * e1 + k), pts[i][1] + N[i][1] * (h * e1 + k)); } c.closePath(); c.fillStyle = fill; c.fill(); };
    const al = c.globalAlpha; c.globalAlpha = al * a; rib(-1, 1, pal.ink, 1.7); rib(-1, 1, pal.mid); rib(.18, 1, pal.deep); if (heart) { rib(-1, -.62, pal.hot); rib(-1, -.86, pal.core); } c.globalAlpha = al;
  };
  // dry brush: a tapering hair of ink along a path at(u)
  const hair = (c, at, u0, u1, w, col) => { c.beginPath(); const L = [], R = []; for (let i = 0; i <= 8; i++) { const u = lerp(u0, u1, i / 8), p = at(u), q = at(u + .01), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, h = w * Math.sin(i / 8 * PI) * .5; L.push([p[0] - dy / l * h, p[1] + dx / l * h]); R.unshift([p[0] + dy / l * h, p[1] - dx / l * h]); } for (const p of [...L, ...R]) c.lineTo(p[0], p[1]); c.closePath(); c.fillStyle = col; c.fill(); };
  A.stroke = stroke;
  // a straight cut. q is its life: drawn in a blink, a white heart in a crimson edge, then it thins to a hair. Dry ink follows it
  A.cut = (c, x0, y0, x1, y1, w, q, pal, seed = 1) => {
    if (q <= 0 || q >= 1) return; const hd = easeOut(clamp(q / .14, 0, 1)), tl = ease(clamp((q - .5) / .5, 0, 1)) * .8, th = w * Math.pow(1 - clamp((q - .1) / .9, 0, 1), 1.5), L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, at = o => u => { const v = lerp(tl, hd, u); return [lerp(x0, x1, v) + nx * o, lerp(y0, y1, v) + ny * o]; }, al = c.globalAlpha;
    const m = at(0)(.5); glow(c, m[0], m[1], Math.min(460, L * .55), pal.g, .34 * (1 - q));
    for (let i = 0; i < 9; i++) { const a = hash(seed + i) * .7, o = (hash(seed * 7 + i) - .5) * w * 2.6 * (1 + q * .8); c.globalAlpha = al * (1 - q); hair(c, at(o), a, Math.min(1, a + .15 + hash(seed * 3 + i) * .3), 1.5 + hash(i + seed) * w * .13, i % 3 ? pal.ink : pal.mid); } c.globalAlpha = al;
    hair(c, at(th * .16), 0, 1, th * 1.5, pal.ink); hair(c, at(0), 0, 1, th * 1.3, pal.mid); hair(c, at(-th * .06), .02, .98, th * .8, pal.hot); hair(c, at(-th * .08), .05, .95, th * .5, pal.core);
  };
  // a crescent: the sweep of a great petal, laid with a half dry brush. A white rim, crimson behind it, then hairs of ink. sx, sy flatten it, dir mirrors it
  A.crescent = (c, x, y, r, a0, a1, w, q, pal, o = {}) => {
    if (q <= 0 || q >= 1) return; const hd = easeOut(clamp(q / .22, 0, 1)), tl = ease(clamp((q - .3) / .7, 0, 1)) * .92, R = r * (1 + q * .08), al = c.globalAlpha, ang = u => lerp(a0, a1, lerp(tl, hd, u)); c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale((o.dir || 1) * (o.sx || 1), o.sy || 1);
    glow(c, Math.cos(ang(.8)) * R * .8, Math.sin(ang(.8)) * R * .8, r * .8, pal.g, .42 * (1 - q));
    const T = w * (1 - Math.pow(q, 2.2)), n = 26, prof = u => Math.pow(Math.sin(PI * Math.pow(u, 1.5)), .9), rim = (d0, d1, fill, grow = 0) => { c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, a = ang(u), rr = R + grow - T * prof(u) * d0; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } for (let i = n; i >= 0; i--) { const u = i / n, a = ang(u), rr = R - T * prof(u) * d1; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fillStyle = fill; c.fill(); };
    const arc = (d, u0, u1, lw, col, av) => { c.globalAlpha = al * av; hair(c, u => { const a = ang(clamp(u, 0, 1.02)), rr = R - T * d * (.35 + .65 * prof(clamp(u, 0, 1))); return [Math.cos(a) * rr, Math.sin(a) * rr]; }, u0, u1, lw, col); };
    rim(0, .74, pal.deep, 1.6); rim(0, .52, pal.mid); for (let i = 0; i < 13; i++) { const d = .5 + i * .05 + hash(i + 3) * .05, u0 = hash(i * 3 + 1) * .35, u1 = Math.min(.98, u0 + .35 + hash(i * 5) * .4); arc(d, u0, u1, T * (.05 + hash(i * 9) * .07), i % 3 === 0 ? pal.hot : i % 3 === 1 ? pal.ink : pal.mid, 1 - q * .7); }
    c.globalAlpha = al; rim(0, .26, pal.hot); rim(0, .15, pal.core); for (let i = 0; i < 4; i++) arc(.3 + i * .07, .1 + i * .14, .5 + i * .13, T * .03, pal.ink, .8); c.globalAlpha = al; c.restore();
  };
  // one lycoris petal: narrow, curled, with a pale spine
  A.petal = (c, x, y, a, L, w, bend, pal, al = 1) => {
    const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10, b = a + bend * u * u; const p = P[i - 1]; P.push(p ? [p[0] + Math.cos(b) * L / 10, p[1] + Math.sin(b) * L / 10] : [x, y]); }
    stroke(c, P, u => w * Math.pow(Math.sin(PI * Math.pow(u, .62)), .9) + .3, pal, al, w > 7 ? 1 : 0);
  };
  // ================= the lily itself, inked once at a large size and kept =================
  // a real spider lily: thin petals with ruffled edges that curl right back, and long stamens that reach past them
  const ruffled = (g, x, y, a, L, w, bend, pal, sd, lit, ruf = .26) => {
    const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, b = a + bend * Math.pow(u, 2.1) * 1.5, q = P[i - 1]; P.push(q ? [q[0] + Math.cos(b) * L / 26, q[1] + Math.sin(b) * L / 26] : [x, y]); }
    const nrm = i => { const q = P[Math.max(0, i - 1)], r = P[Math.min(26, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; }, W = u => w * Math.pow(Math.sin(PI * Math.pow(u, .7)), .8) + w * .1 * (1 - u), edge = (i, d, k, gr) => { const u = i / 26, n = nrm(i), h = W(u) * k * (1 + ruf * Math.sin(i * 2.05 + sd * 9 + d) * Math.min(1, u * 3)) + gr; return [P[i][0] + n[0] * h * d, P[i][1] + n[1] * h * d]; };
    const shape = (k0, k1, gr, fill) => { g.beginPath(); for (let i = 0; i <= 26; i++) g.lineTo(...edge(i, -1, k0, gr)); for (let i = 26; i >= 0; i--) g.lineTo(...edge(i, 1, k1, gr)); g.closePath(); g.fillStyle = fill; g.fill(); }; const e = P[26], G2 = lg(g, x, y, e[0] || .1, e[1] || .1, pal.deep, pal.mid, pal.mid, lit);
    shape(1, 1, w * .13 + .8, pal.ink); shape(1, 1, 0, G2); shape(-.12, 1, 0, pal.deep + 'b0'); g.lineCap = 'round'; line(g, P.slice(1, 24), pal.hot, Math.max(.8, w * .13)); if (ruf > .2) for (let i = 5; i < 23; i += 3) for (const d of [-1, 1]) { const q = edge(i + 2, d, .72, 0); line(g, [P[i], q], pal.ink, Math.max(.5, w * .05)); }
    const rim = []; for (let i = 4; i < 23; i++) rim.push(edge(i, -1, .9, 0)); line(g, rim, pal.hot, Math.max(.7, w * .1)); };
  const stamen = (g, x, y, a, L, bend, w, pal) => { const P = [[x, y]]; for (let i = 1; i <= 18; i++) { const b = a + bend * (i / 18), q = P[i - 1]; P.push([q[0] + Math.cos(b) * L / 18, q[1] + Math.sin(b) * L / 18]); } line(g, P, pal.ink, w * 2.3); line(g, P, pal.hot, w); const e = P[18], b = a + bend + .9; g.save(); g.translate(e[0], e[1]); g.rotate(b); ell(g, 0, 0, w * 3.2, w * 1.5, pal.ink, null); ell(g, -.4 * w, -.5 * w, w * 1.8, w * .6, '#ffd9a0', null); g.restore(); };
  const kept = {};
  const inked = (n, pal) => {
    const K = n + (pal === VIO ? 'v' : 'r'); if (kept[K]) return kept[K]; let s, g;
    if (n === 'leaf') { s = mkCanvas(360, 180); g = s.getContext('2d'); g.translate(20, 90); ruffled(g, 0, 0, -.46, 318, 36, .85, pal, 3, pal === VIO ? '#ecd8ff' : '#ff9db0', .09); return kept[K] = s; }
    if (n === 'front') { s = mkCanvas(900, 900); g = s.getContext('2d'); g.translate(450, 450);
      for (const [N, L, w, o, b] of [[9, 330, 21, 0, 1.25], [8, 250, 19, .33, -1.2], [6, 165, 16, .1, 1.3]]) for (let i = 0; i < N; i++) { const a = (i + o) / N * TAU + (hash(i * 7 + N) - .5) * .2, d = Math.cos(a), e = Math.sin(a); if (N < 9) for (const q of [-.2, .16]) stamen(g, d * 14, e * 14, a + q, L * 1.42 + hash(i + q * 9) * 40, b * -.55, 2.1, pal); ruffled(g, d * 12, e * 12, a, L * (.92 + hash(i * 3 + N) * .16), w, b, pal, i + N, N === 6 ? '#ffb0bf' : pal.hot); }
      ell(g, 0, 0, 17, 17, pal.ink, null); ell(g, 0, 0, 11, 11, pal.deep, pal.hot, 2); }
    else { s = mkCanvas(420, 640); g = s.getContext('2d'); const cx = 210, cy = 236, B = n === 'bud'; const St = []; for (let i = 0; i <= 14; i++) { const u = i / 14; St.push([cx + Math.sin(u * 2.6) * 12, 638 - u * (638 - cy)]); } line(g, St, pal.ink, 17); line(g, St, pal === VIO ? '#3a2358' : '#4a1526', 12); line(g, St.map(q => [q[0] - 3, q[1]]), pal === VIO ? '#8a68b8' : '#b04458', 2.6); const [hx, hy] = St[14];
      if (B) for (let i = -2; i <= 2; i++) ruffled(g, hx, hy, -PI / 2 + i * .26, 130 - Math.abs(i) * 14, 15, i * -.12, pal, i + 4, pal.hot);
      else { for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1; stamen(g, hx, hy, -PI / 2 + u * 1.25, 205 - Math.abs(u) * 20, -u * 1.15, 1.9, pal); }
        for (const [N, L, w, b, sp, y] of [[8, 190, 13, 2.3, 1.45, 0], [7, 150, 13, 1.9, 1.15, -4], [5, 105, 11, 1.5, .8, -6]]) for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, v = u || .12; ruffled(g, hx + u * 7, hy + y, -PI / 2 + v * sp, L * (.86 + hash(i * 5 + N) * .22), w, sgn(v) * b * (.55 + Math.abs(v) * .55) * (hash(i + N) > .22 ? 1 : -.4), pal, i * 2 + N, N === 5 ? '#ffb0bf' : pal.hot); } }
      ell(g, hx, hy + 4, 12, 9, pal.ink, null); ell(g, hx, hy + 3, 8, 6, pal.deep, null); }
    return kept[K] = s; };
  A.lily = (n, pal) => A.pic(n, pal) || inked(n, pal);
  // the open flower seen from the front
  A.front = (c, x, y, r, rot, pal, al = 1, open = 1) => {
    if (r <= 1 || al <= .01) return; const k = (.35 + .65 * open) * r * 1.18; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= al; c.imageSmoothingQuality = 'high'; c.drawImage(A.lily('front', pal), -k, -k, k * 2, k * 2); c.restore();
  };
  // a lily on its stem, rising out of the floor: the picture is uncovered from the top, so it grows and does not stretch
  A.stemDraw = (c, x, y, H, grow, pal, o = {}) => {
    if (grow <= .01) return; const p = A.lily(o.bud ? 'bud' : 'stem', pal), flip = o.flip ? -1 : 1, [w, h] = size(p), k = H / h, gh = Math.min(1, grow); c.save(); c.translate(x, y); c.transform(1, 0, (o.sway || 0) * .12, 1, 0, 0); c.scale(flip, 1); c.imageSmoothingQuality = 'high'; c.drawImage(p, 0, 0, w, h * gh, -w * k / 2, -H * grow, w * k, H * gh * Math.max(1, grow)); c.restore();
  };

  // ================= who is wounded =================
  const boxes = side => side === 'ally' ? null : [heroBox()];
  // test(box) says whether the shape touches it. o: side, dmg, x, mark, hit (a Set for ally arts, so each foe is cut once)
  const wound = A.wound = (o, test, mark) => { // mark: what the parry can turn, { blade } or { shot }
    if (o.side !== 'ally') { if (test(heroBox())) return G.hero.hurt(1, sgn(G.hero.x - (mark && mark.shot ? mark.shot.x : o.x)) || 1, mark); return false; }
    let any = false; const h = G.hero; for (const f of G.foes) { if (f.dead || f.ghost || o.hit.has(f) || !f.boxes().some(test)) continue; o.hit.add(f); const y = f.y - f.h * .55; if (f.hurt((o.dmg || 12) * (o.raw ? 1 : 1 + .35 * h.weapon), sgn(f.x - o.x) || h.dir, { heavy: o.heavy, push: o.push === undefined ? 140 : o.push, x: f.x, y })) { any = true; G.hitstop = Math.max(G.hitstop, o.heavy ? .07 : .035); if (o.onhit) o.onhit(f); } }
    for (const t of G.things) if (t.box && !t.gone && !o.hit.has(t) && test(t.box())) { o.hit.add(t); t.hit(sgn(t.x - o.x) || 1); }
    return any;
  };
  const segBox = (x0, y0, x1, y1, w) => B => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); if (x > B.x0 - w && x < B.x1 + w && y > B.y0 - w && y < B.y1 + w) return true; } return false; };
  const circle = (x, y, r) => B => { const px = clamp(x, B.x0, B.x1), py = clamp(y, B.y0, B.y1); return (px - x) ** 2 + (py - y) ** 2 < r * r; };
  const push = (o, s) => { const pal = palOf(o.side); G.shots.push(Object.assign(s, { r: s.r || 1, t: 0, col: pal.g, pal, lyc: 1 })); return s; };
  const base = o => Object.assign({ side: 'foe', hit: new Set() }, o);
  const floorY = () => G.room.h * T - FLOOR * T;
  A.floorY = floorY;

  // ================= hazards =================
  // RED THREAD: a slack thread hangs in the air, is pulled taut, and becomes a cut. It is harmless until it is taut
  A.thread = o => {
    o = base(o); const { x0, y0, x1, y1 } = o, D = o.delay || .9, sd = rnd(100), w = o.w || 15; o.x = o.ox === undefined ? (x0 + x1) / 2 : o.ox; let taut = 0, cut = 0; const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return push(o, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, life: D + .5, up(s) {
      if (!taut && s.t > D - .24) { taut = 1; if (!o.quiet) Snd.s('perfect', 1.5); } if (s.t < D) return; if (!cut) { cut = 1; if (!o.quiet) { Snd.s('slash2', 1.1); shake(5); } for (let i = 0; i < 8; i++) { const u = Math.random(); FX.petals(lerp(x0, x1, u), lerp(y0, y1, u), 1, s.pal.g); } }
      if (s.t < D + .13) wound(o, segBox(x0, y0, x1, y1, w * .8)); },
      draw(c) {
        const t = this.t, pal = this.pal; if (t >= D) { A.cut(c, x0, y0, x1, y1, w, (t - D) / .5, pal, sd); return; }
        const inn = ease(clamp(t / .3, 0, 1)), k = clamp((t - (D - .24)) / .1, 0, 1), sag = (1 - k) * 34, P = []; for (let i = 0; i <= 22; i++) { const u = i / 22 * inn, z = Math.sin(u * PI) * sag * Math.sin(t * 5 + u * 7 + sd) + Math.sin(u * PI) * sag * .7; P.push([lerp(x0, x1, u) + nx * z, lerp(y0, y1, u) + ny * z]); }
        c.lineCap = c.lineJoin = 'round'; const go = (st, lw) => { c.beginPath(); P.forEach(p => c.lineTo(p[0], p[1])); c.strokeStyle = st; c.lineWidth = lw; c.stroke(); };
        if (k > 0) go(rgb(pal.g, .3 * k), 16); go(pal.ink, 4.6); go(k > .5 ? pal.core : pal.mid, 2.2);
        for (const e of [P[0], P[P.length - 1]]) { c.save(); c.translate(e[0], e[1]); for (let i = 0; i < 5; i++) A.petal(c, 0, 0, i / 5 * TAU + sd, 13 * inn, 2.4, .9, pal); c.restore(); } } });
  };
  // THE CLOSING FLOWER: petals open round a spot, and shut. Leave before they meet
  A.cage = o => {
    o = base(o); const { x, y } = o, D = o.delay || 1, R = o.r || 150, n = o.n || 9, sd = rnd(TAU); let shut = 0;
    return push(o, { x, y, life: D + .62, up(s) {
      if (o.follow && s.t < D * .45) { const f = o.follow; if (!f.dead) { o.x = damp(o.x, f.x, 14, .016); o.y = damp(o.y, f.y - (f.h ? f.h * .5 : 50), 14, .016); } s.x = o.x; s.y = o.y; }
      if (s.t < D) return; if (!shut) { shut = 1; Snd.s('slash', .7); Snd.s('hitbig', 1.2); shake(9); FX.petals(o.x, o.y, 22, s.pal.g); FX.ring(o.x, o.y, R * 1.5, s.pal.g, .4, 2.5); }
      if (s.t < D + .15) wound(o, circle(o.x, o.y, R * .78)); },
      draw(c) {
        const t = this.t, pal = this.pal, X = o.x, Y = o.y; if (t >= D) { const q = (t - D) / .62, e = easeOut(Math.min(1, q * 1.5)); glow(c, X, Y, R * 1.9, pal.g, .8 * (1 - q)); A.front(c, X, Y, R * (.55 + e * .95), sd + e * .5, pal, 1 - ease(clamp((q - .35) / .65, 0, 1)), 1); for (let i = 0; i < 4; i++) { const a = sd + i / 4 * PI; A.cut(c, X - Math.cos(a) * R * 1.25, Y - Math.sin(a) * R * 1.25, X + Math.cos(a) * R * 1.25, Y + Math.sin(a) * R * 1.25, 11, clamp(q * 1.6, 0, 1), pal, i + sd); } return; }
        const op = easeOut(clamp(t / (D * .4), 0, 1)), k = clamp((t - D * .62) / (D * .38), 0, 1), cl = k * k * k, q = t / D;
        c.save(); c.globalAlpha = .16 + q * .2; c.beginPath(); c.arc(X, Y, R * .8, 0, TAU); c.fillStyle = pal.deep; c.fill(); c.globalAlpha = .55 + .4 * q; c.setLineDash([10, 9]); c.lineDashOffset = -t * 46; c.beginPath(); c.arc(X, Y, R * .8, 0, TAU); c.strokeStyle = pal.hot; c.lineWidth = 2; c.stroke(); c.restore();
        for (let i = 0; i < n; i++) { const a = sd + i / n * TAU + t * .5, rr = R * lerp(.5 + .62 * op, .1, cl), bx = X + Math.cos(a) * R * 1.16 * op, by = Y + Math.sin(a) * R * 1.16 * op; A.petal(c, bx, by, a + lerp(.75, PI, clamp(cl * 1.15 + op * .12, 0, 1)), R * lerp(.3, 1.02, cl) + 26 * op, 11 * op, lerp(1.5, .25, cl), pal); }
        glow(c, X, Y, 40 + q * 50, pal.g, .3 + q * .5); } });
  };
  // a lily breaks the floor
  A.stem = o => {
    o = base(o); const { x } = o, y = o.y === undefined ? floorY() : o.y, D = o.delay || .6, H = o.h || 230, w = o.w || 34, fl = hash(x) > .5, sd = rnd(9); o.x = x; let up = 0;
    return push(o, { x, y, life: D + .72, up(s) {
      if (s.t < D) { if (Math.random() < .3) FX.dust(x + rnd(-w, w), y, 1, 0, [120, 40, 70]); return; } if (!up) { up = 1; if (!o.quiet) { Snd.s('break', .8); shake(3); } FX.petals(x, y - H * .8, 6, s.pal.g); FX.debris(x, y, 3, BIOME[G.room.b].stone); }
      const q = (s.t - D) / .12; if (q > .3 && s.t < D + .34) wound(o, B => overlap({ x0: x - w * .8, x1: x + w * .8, y0: y - H * Math.min(1, q) * .96, y1: y }, B)); },
      draw(c) {
        const t = this.t, pal = this.pal; if (t < D) { const q = t / D; c.save(); c.globalAlpha = .35 + q * .5; ell(c, x, y - 1, w * (.4 + q * .8), 4 + q * 3, pal.deep, pal.hot, 1.6); c.restore(); for (let i = -2; i <= 2; i++) A.petal(c, x + i * 7 * q, y, -PI / 2 + i * .4, (10 + q * 20) * q, 3.4, i * .5, pal); glow(c, x, y - 10, 60 * q, pal.g, .55 * q); return; }
        const e = t - D, u = clamp(e / .15, 0, 1), over = 1 + Math.sin(u * PI) * .1, g = (1 - Math.pow(1 - u, 3)) * over * (e > .5 ? 1 - ease((e - .5) / .22) : 1); glow(c, x, y - H * .7 * g, H * .5, pal.g, .4 * (1 - e / .72)); A.stemDraw(c, x, y + 3, H, g, pal, { flip: fl, sway: Math.sin(e * 16 + sd) * (1 - e) }); } });
  };
  // THE HALO WHEEL: her halo on its rim, rolling, turned back by the wall
  A.wheel = o => {
    o = base(o); const r = o.r || 66, y = (o.y === undefined ? floorY() : o.y) - r, [a0, b0] = o.arena || arena(), sp = o.sp || 620; let d = o.dir, turns = o.turns === undefined ? 1 : o.turns, rot = 0, v = 0; const tr = [];
    return push(o, { x: o.x, y: o.y0 === undefined ? y : o.y0, r, life: 9, vy: 0, up(s, dt) {
      if (s.y < y) { s.vy += 2200 * dt; s.y = Math.min(y, s.y + s.vy * dt); if (s.y >= y) { shake(6); Snd.s('land'); FX.dust(s.x, y + r, 8); } } v = damp(v, sp, 4, dt); s.x += d * v * dt; o.x = s.x; rot += d * v / r * dt; if (Math.random() < .6) FX.sparks(s.x - d * 8, y + r - 2, -d, 1, s.pal.g);
      if (s.x > b0 - r * .4 && d > 0 || s.x < a0 + r * .4 && d < 0) { if (turns-- > 0) { d = -d; v = sp * .25; Snd.s('clang', .7); shake(7); FX.sparks(s.x, s.y, d, 16, s.pal.g); FX.ring(s.x, s.y, 130, s.pal.g, .3, 5); o.hit.clear(); } else { s.gone = true; FX.petals(s.x, s.y, 20, s.pal.g); FX.burst(s.x, s.y, 20, s.pal.g, 340); Snd.s('break', 1.3); return; } }
      tr.unshift([s.x, s.y, rot]); if (tr.length > 5) tr.pop(); if (s.t > .1) wound(o, circle(s.x, s.y, r * .82)); },
      draw(c) {
        const pal = this.pal, W = (x, y2, a, al) => { c.save(); c.translate(x, y2); c.rotate(a); c.globalAlpha *= al; for (let i = 0; i < 18; i++) { const b = i / 18 * TAU; A.petal(c, Math.cos(b) * r * .7, Math.sin(b) * r * .7, b + 1.2 * d, r * (i % 2 ? .62 : .46), 4.6, 1.1 * d, pal); } for (const [w, col] of [[9, pal.ink], [6, pal.mid], [2, pal.core]]) { c.beginPath(); c.arc(0, 0, r * .7, 0, TAU); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } c.beginPath(); c.arc(0, 0, r * .54, 0, TAU); c.strokeStyle = pal.hot; c.lineWidth = 1.4; c.stroke(); A.front(c, 0, 0, r * .56, 0, pal); c.restore(); };
        glow(c, this.x, this.y, r * 2.4, pal.g, .6); if (tr[4]) W(tr[4][0], tr[4][1], tr[4][2], .25); W(this.x, this.y, rot, 1); } });
  };
  // a great wing feather, point down at 0,0: a bent quill, two webs of inked barbs, split in places. Kept as a picture
  const feath = {};
  A.feather = (c, L, pal) => {
    const K = pal === VIO ? 'v' : 'r'; if (!feath[K]) {
      const k = 2, H = 200, s = mkCanvas(90 * k, (H + 20) * k), g = s.getContext('2d'); g.scale(k, k); g.translate(45, H + 6); const q = v => [Math.sin(v * 2.2) * -9, -v * H], W = v => 25 * Math.pow(Math.sin(PI * Math.pow(clamp(v, 0, 1), .5)), .75), col = pal === VIO ? ['#efe2ff', '#a678ea', '#5a2ca4'] : ['#ffe3e8', '#e2375c', '#7c0c2a'];
      for (const [grow, pass] of [[1.6, 0], [0, 1]]) for (const d of [-1, 1]) for (let i = 0; i < 44; i++) { const v = .03 + i / 44 * .8, gap = i % 13 === 7 ? .55 : 1, p = q(v), w = W(v) * gap * (d > 0 ? 1 : .8), e = [p[0] + d * w, p[1] - 20 - w * .5]; g.beginPath(); g.moveTo(p[0], p[1] + 3 + grow); g.quadraticCurveTo(p[0] + d * w * .8, p[1] - 2 + grow, e[0] + d * grow, e[1] - grow); g.quadraticCurveTo(p[0] + d * w * .5, p[1] - 12 - grow, p[0], p[1] - 7 - grow); g.closePath(); g.fillStyle = pass ? lg(g, p[0], 0, p[0] + d * 25, 0, col[d > 0 ? 1 : 0], d > 0 ? col[2] : col[1]) : pal.ink; g.fill(); if (pass && i % 3 === 0) { g.strokeStyle = pal.ink; g.lineWidth = .7; g.stroke(); } }
      const Q = []; for (let i = 0; i <= 16; i++) Q.push(q(i / 16)); line(g, Q, pal.ink, 3.4); line(g, Q, '#fff6f8', 1.7); feath[K] = s; }
    const s = feath[K], k = L / 200; c.drawImage(s, -45 * k, -206 * k, 90 * k, 220 * k);
  };
  // THE FEATHER ORGAN: one great feather hangs from the sky, then drops like a key being struck
  A.plume = o => {
    o = base(o); const { x } = o, D = o.delay || .9, y = o.y === undefined ? floorY() : o.y, top = o.top === undefined ? y - 600 : o.top, L = o.len || 190; o.x = x; let hit = 0;
    return push(o, { x, y: top, life: D + 1, up(s, dt) {
      if (s.t < D) { s.y = top + ease(clamp(s.t / .4, 0, 1)) * 46 - ease(clamp((s.t - D + .16) / .16, 0, 1)) * 30; return; } if (!hit) { s.y += 2300 * dt; if (s.y >= y - 6) { s.y = y - 6; hit = s.t; Snd.s('slash2', 1.3 + (x % 300) / 900); shake(3); FX.dust(x, y, 3); FX.burst(x, y - 12, 6, s.pal.g, 220); } wound(o, B => overlap({ x0: x - 17, x1: x + 17, y0: s.y - L * .8, y1: s.y }, B)); } else if (s.t > hit + .5) s.gone = true; },
      draw(c) {
        const pal = this.pal, a = hit ? 1 - clamp((this.t - hit - .2) / .3, 0, 1) : clamp(this.t / .25, 0, 1), q = clamp(this.t / D, 0, 1); if (!hit) { c.save(); c.globalAlpha = a * (.1 + q * .22); c.fillStyle = lg(c, 0, top, 0, y, rgb(pal.g, 0), rgb(pal.g, 1)); c.fillRect(x - 15 * q, top, 30 * q, y - top); c.restore(); if (this.t < D) ell(c, x, y - 1, 20 * q, 4 * q, null, pal.hot, 1.6); }
        c.save(); c.globalAlpha = a; c.translate(x, this.y); if (hit) c.rotate(Math.sin((this.t - hit) * 60) * .04 * (1 - clamp((this.t - hit) / .25, 0, 1))); glow(c, 0, -L * .4, L * .6, pal.g, .35); A.feather(c, L, pal); c.restore(); } });
  };
  // THE RED TIDE: a wave of petals and water runs the floor. Leap it
  A.tide = o => {
    o = base(o); const d = o.dir, y = floorY(), [a0, b0] = arena(), H = o.h || 104, sp = o.sp || 430, D = o.delay || .7, xs = d > 0 ? a0 - 30 : b0 + 30; let go = 0;
    return push(o, { x: xs, y: y - 40, life: D + (b0 - a0 + 200) / sp, up(s, dt) {
      if (s.t < D) { if (Math.random() < .5) FX.petals(xs + d * rnd(80), y - rnd(60), 1, s.pal.g); return; } if (!go) { go = 1; Snd.s('water', .8); shake(8); } s.x += d * sp * dt; o.x = s.x - d * 50; if (Math.random() < .8) FX.petals(s.x, y - H * rnd(.5, 1), 1, s.pal.g); if (s.x * d > (d > 0 ? b0 : a0) * d + 60) s.gone = true;
      wound(o, B => overlap({ x0: s.x - 30, x1: s.x + 30, y0: y - H * .82, y1: y }, B)); },
      draw(c) {
        const pal = this.pal, k = this.t < D ? ease(this.t / D) * .45 : Math.min(1, .45 + (this.t - D) * 3), t = this.t, x = this.x; glow(c, x - d * 40, y - H * .5, H * 1.9, pal.g, .5 * k);
        // rooted flowers, so the wave runs through them and they do not slide
        const step = 17, n0 = Math.floor((x - 330) / step), n1 = Math.ceil((x + 330) / step); for (const back of [1, 0]) for (let i = n0; i <= n1; i++) { if ((i & 1) !== back) continue; const X = i * step + (hash(i) - .5) * 9, u = (X - x) * d, up = u > 0 ? 1 - clamp(u / 46, 0, 1) : 1 - clamp(-u / 250, 0, 1); if (up <= .02 || X < a0 - 60 || X > b0 + 60) continue; const h2 = H * 1.3 * k * (.86 + hash(i * 3) * .28) * (back ? 1.12 : 1); A.stemDraw(c, X, y + 4, h2, ease(up), pal, { flip: hash(i * 5) > .5, sway: d * (u > 0 ? 2.4 : 2.4 - 5 * clamp(-u / 250, 0, 1)) + Math.sin(t * 6 + i) * .5 }); }
        // the front edge: a low lip of red water, so the danger is plain
        c.save(); c.translate(x + d * 26, y + 3); c.scale(d, 1); c.beginPath(); c.moveTo(-250, 0); c.bezierCurveTo(-120, -6, -60, -H * .16 * k, -16, -H * .3 * k); c.quadraticCurveTo(10, -H * .34 * k, 16, -H * .2 * k); c.quadraticCurveTo(-4, -H * .16 * k, 20, 0); c.closePath(); c.fillStyle = pal.ink; c.fill(); c.translate(-3, 1); c.scale(.94, .84); c.fillStyle = pal.mid; c.fill(); c.restore(); } });
  };
  // a cut that is drawn the moment it is made (dash cuts)
  A.cutline = o => { o = base(o); const { x0, y0, x1, y1 } = o, w = o.w || 17, D = o.delay || 0, sd = rnd(90); o.x = o.ox === undefined ? x0 : o.ox; let f = 0; return push(o, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, life: D + .46, up(s) { if (s.t < D) return; if (!f) { f = 1; Snd.s(o.snd || 'slash2', .9); } if (!o.show && s.t < D + .13) wound(o, segBox(x0, y0, x1, y1, o.hw || 40), { blade: G.boss || {}, key: s }); }, draw(c) { if (this.t < D) { const q = this.t / D; c.save(); c.globalAlpha = .25 + q * .5; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = this.pal.hot; c.lineWidth = 1.6 + q * 1.6; c.stroke(); c.restore(); return; } A.cut(c, x0, y0, x1, y1, w, (this.t - D) / .46, this.pal, sd); } }); };
  // a crescent as a picture only (the wound comes from whoever swings), or flying when sp is given
  A.arc = o => { o = base(o); const life = o.life || .36; let f = o.on; return push(o, { x: o.x, y: o.y, life, up(s, dt) { if (o.sp) { s.x += o.sp * o.dir * dt; o.x = s.x; if (Math.random() < .5) FX.petals(s.x, s.y + rnd(-o.r * .7, o.r * .7), 1, s.pal.g); wound(o, B => overlap({ x0: s.x + (o.dir > 0 ? o.r * .3 : -o.r * 1.05), x1: s.x + (o.dir > 0 ? o.r * 1.05 : -o.r * .3), y0: s.y - o.r * .8, y1: s.y + o.r * .8 }, B), { shot: s }); } else if (f) { s.x = f.x + (o.ax || 0) * o.dir; s.y = f.y + (o.ay || 0); } }, draw(c) { const q = this.t / life; if (o.sp) { const v = Math.min(q * 1.2, .3) * (q < .7 ? 1 : 1) + Math.max(0, q - .7) * 2.2; A.crescent(c, this.x, this.y, o.r, o.a0, o.a1, o.w || 40, clamp(v + .02, .02, .98), this.pal, o); } else A.crescent(c, this.x, this.y, o.r, o.a0, o.a1, o.w || 40, q, this.pal, o); } }); };

  // ================= echoes: a still of her, soaked in one colour, that does the blow again =================
  A.snap = (f, col, W = 340, U = 400, D = 90) => {
    const k = Math.min(1.5, RS), s = mkCanvas(Math.ceil(W * 2 * k), Math.ceil((U + D) * k)), g = s.getContext('2d'); g.setTransform(k, 0, 0, k, (W - f.x) * k, (U - f.y) * k); NOGLOW++; const al = f.alpha, gl = f.glintAt, sw = f.swB, fl = f.flash, iv = f.inv; f.alpha = 1; f.glintAt = f.swB = null; f.flash = 0; if (iv !== undefined) f.inv = 0; window.WINGPOSE = 1; try { f.draw(g); } finally { window.WINGPOSE = 0; NOGLOW--; f.alpha = al; f.glintAt = gl; f.swB = sw; f.flash = fl; if (iv !== undefined) f.inv = iv; }
    if (col) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(g, 0, 0, 0, s.height, col.hot, col.mid, col.deep); g.globalAlpha = .82; g.fillRect(0, 0, s.width, s.height); } return { s, x: f.x - W, y: f.y - U, w: W * 2, h: U + D };
  };
  // the picture hangs in the air until it is spent, then fn() strikes
  A.echo = o => { o = base(o); const D = o.delay || .55, p = o.pic; let f = 0; return push(o, { x: p.x + p.w / 2, y: p.y + p.h * .6, life: D + .3, up(s) { if (s.t > D && !f) { f = 1; if (o.fn) o.fn(); } }, draw(c) { const q = this.t / D, a = this.t < D ? .3 + .3 * Math.sin(q * PI) + (q > .75 ? .3 : 0) : Math.max(0, .8 * (1 - (this.t - D) / .3)); c.globalAlpha = a; c.drawImage(p.s, p.x + (o.dx || 0) * Math.max(0, this.t - D) * 9, p.y, p.w, p.h); c.globalAlpha = 1; } }); };

  // ================= behind the figures =================
  A.behind = (life, x, y, draw) => { const o = { t: 'lycfx', x, y, age: 0, update(dt) { this.age += dt; if (this.age > life) { const i = G.things.indexOf(this); if (i >= 0) G.things.splice(i, 1); } }, draw(c) { if (this.age <= life) { c.save(); draw(c, this.age, this.age / life); c.restore(); } } }; G.things.push(o); return o; };
  // the great flower opening behind somebody
  A.mandala = (f, up, R, pal, life = 1) => A.behind(life, f.x, f.y, (c, t, q) => { const a = 1 - ease(clamp((q - .5) / .5, 0, 1)), e = easeOut(clamp(t / .4, 0, 1)); glow(c, f.x, f.y - up, R * 1.5, pal.g, .7 * a); A.front(c, f.x, f.y - up, R * e, t * .5, pal, a); A.front(c, f.x, f.y - up, R * .62 * e, -t * .9, pal, a); });
  // THE OTHER SHORE: the second half of her fight. The sky goes dark, one crimson flower hangs in it, water covers the floor
  A.shore = { k: 0, to: 0 };
  A.setShore = to => { A.shore.to = to; if (to && !G.things.some(o => o.t === 'lycshore')) G.things.unshift({ t: 'lycshore', x: 0, y: 0, update(dt) { const S = A.shore; S.k = damp(S.k, S.to, 1.6, dt); this.x = G.cam.x + VW / 2; if (!S.to && S.k < .01) { const i = G.things.indexOf(this); if (i >= 0) G.things.splice(i, 1); } }, draw(c) {
    const k = A.shore.k, x = G.cam.x + G.cam.sx, y = G.cam.y + G.cam.sy, fl = floorY(), t = G.time; if (k < .01) return; c.save(); c.beginPath(); c.rect(x - 20, y - 20, VW + 40, fl - y + 20); c.clip();
    c.fillStyle = lg(c, 0, fl - 640, 0, fl, `rgba(8,0,10,${.84 * k})`, `rgba(38,2,20,${.7 * k})`, `rgba(120,6,34,${.55 * k})`); c.fillRect(x - 20, y - 20, VW + 40, fl - y + 20);
    const fx = x + VW * .5 - (x - 400) * .06, fy = fl - 330; glow(c, fx, fy, 470, [255, 30, 70], .55 * k); A.front(c, fx, fy, 300 * (.7 + .3 * k), t * .05, RED_, .9 * k); A.front(c, fx, fy, 190 * k, -t * .08, RED_, .8 * k); c.restore();
    c.save(); c.globalAlpha = k; c.fillStyle = lg(c, 0, fl - 12, 0, fl + 40, 'rgba(190,10,46,.0)', 'rgba(150,6,36,.75)', 'rgba(30,0,14,.9)'); c.fillRect(x - 20, fl - 12, VW + 40, 52); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const u = hash(i + 2), px = x + ((u * 1700 - x * .2 + t * (14 + i % 5 * 9)) % 1400 + 1400) % 1400 - 60, py = fl + 4 + (i % 6) * 6; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 24 + hash(i) * 60, py); c.strokeStyle = i % 4 ? 'rgba(255,110,140,.5)' : 'rgba(255,240,244,.75)'; c.lineWidth = i % 4 ? 1.4 : 1.8; c.stroke(); } c.restore();
  } }); };

  // ================= the whole picture: impact frames, and scenes that stop the world =================
  A.impact = (d = .12, inv = 0) => { G.lycHit = { t: 0, d, inv }; };
  // a scene: the world holds still while draw(c, t, q) paints over it in screen units; done() runs when it ends
  A.scene = (dur, draw, done) => { G.lycCut = { t: 0, dur, draw, done }; In.clear(); };
  // a slanted panel with her eyes in it, k is how open it is. y is its middle
  A.eyes = (c, y, h, k, t, pal, rot = -.06) => {
    if (k <= .01) return; const p = A.pic('eyes', RED_); c.save(); c.translate(VW / 2, y); c.rotate(rot); const H = h * k; c.fillStyle = pal.ink; c.fillRect(-VW, -H / 2 - 9, VW * 2, H + 18); c.fillStyle = pal.core; c.fillRect(-VW, -H / 2 - 4, VW * 2, H + 8);
    c.beginPath(); c.rect(-VW, -H / 2, VW * 2, H); c.clip(); c.fillStyle = lg(c, -VW / 2, 0, VW / 2, 0, pal.ink, pal.deep, pal.ink); c.fillRect(-VW, -H / 2, VW * 2, H); if (p) { const [w, h2] = size(p), s = Math.max((VW * 1.1) / w, h / h2 * 1.25) * (1.06 + t * .06); c.drawImage(p, -w * s / 2 + (1 - k) * 160 - t * 26, -h2 * s * .6, w * s, h2 * s); }
    c.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const yy = (hash(i) - .5) * h, x = ((hash(i * 3) * 2600 - t * 5200 * (.6 + hash(i * 5))) % 2600 + 2600) % 2600 - 1300; if (Math.abs(yy) < h * .2) continue; c.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : rgb(pal.g, .8); c.fillRect(x, yy, 180 + hash(i * 7) * 260, 1.5 + hash(i * 9) * 2.5); } c.restore();
  };
  { const u0 = update; update = function (dt) { const L = G.lycCut; if (!L || G.state !== 'play' || G.trans) { if (L && G.state !== 'play') G.lycCut = null; return u0(dt); } In.poll(); if (In.hit.pause) { G.lycCut = null; if (L.done) L.done(); return; } G.time += dt; L.t += dt; updateCam(dt); if (L.tick) L.tick(L.t); if (L.t >= L.dur) { G.lycCut = null; In.clear(); if (L.done) L.done(); } }; }
  { const d0 = draw; draw = function (dt) {
    d0(dt); if (G.state !== 'play') return; const c = X2D, I = G.lycHit, L = G.lycCut; if (!I && !L) return; c.save(); c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (I) { I.t += dt || .016; if (I.t > I.d) G.lycHit = null; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#000'; c.fillRect(0, 0, VW, VH); c.globalCompositeOperation = 'color-dodge'; c.fillStyle = '#6a6a6a'; c.fillRect(0, 0, VW, VH); if (I.inv && I.t < I.d * .5) { c.globalCompositeOperation = 'difference'; c.fillStyle = '#fff'; c.fillRect(0, 0, VW, VH); } c.restore(); }
    if (L) L.draw(c, L.t, clamp(L.t / L.dur, 0, 1)); c.restore(); }; }
  { const l0 = loadRoom; loadRoom = function (id) { G.lycCut = G.lycHit = null; A.shore.k = A.shore.to = 0; return l0(id); }; }

  // the playable Angel's own arts are in js/angelarts.js; it borrows these
  A.tools = { hair, hash, inked, ready };

  // the older blooms of the region use the same brush now (the Interred strikes with them)
  Lyc.stalk = (x, delay = .6, H = 170, w = 28, o = {}) => { const fr = !!o.friendly; return A.stem({ side: fr ? 'ally' : 'foe', x, y: o.y !== undefined ? o.y : groundUnder(x, G.hero.y - 50, 30), delay, h: H + 20, w, dmg: o.dmg || 20, heavy: 1, onhit: o.onhit, raw: 1 }); };
  return A;
})();
