'use strict';
// ---------- THE SKY (ideas 60, 61, 62): blood moon, black eclipse, blood rain ----------
// The events of the world. They come by themselves once the first great one is dead, stay a few minutes, follow her from room to room and are kept in the save (flags.sky).
// Sky.has('moon') tells whether one is over her now. Several can be up at once (for idea 63). Sky.heard hears { id, on }. What each one changes is in the rules below; its look is in skygl.js.
const SKIES = {
  moon: { name: 'Blood Moon', sub: 'The dead are hungry tonight. They carry twice the tears.', end: 'The moon goes down', T: 300, col: [255, 70, 50], amb: [226, 104, 104], amk: .66, rim: [255, 120, 92], fog: [150, 26, 34], grade: [74, 24, 40], lamp: [[255, 214, 196], .95] },
  eclipse: { name: 'Black Eclipse', sub: 'Nothing sees far. Come from behind and cut twice as deep.', end: 'The light remembers this place', T: 180, col: [206, 190, 255], amb: [44, 38, 66], amk: .93, rim: [214, 202, 255], fog: [22, 16, 36], grade: [56, 50, 84], lamp: [[240, 234, 255], 1] },
  rain: { name: 'Blood Rain', sub: 'The scythe drinks by itself. Their wounds close as well.', end: 'The sky has nothing left to give', T: 240, col: [220, 24, 44], amb: [198, 122, 134], amk: .74, rim: [255, 128, 128], fog: [96, 14, 26], grade: [122, 62, 76], lamp: null },
};
const Sky = {
  ids: Object.keys(SKIES), k: { moon: 0, eclipse: 0, rain: 0 }, heard: [], card: null, FIRST: 260, GAP: [840, 1320],
  // where the sky has no say: ordeals, rematches, and the Devil's own hollow, which has its own
  off() { return !!(G.ord || !G.room || G.room.id === 'dv1' || G.devilFight); },
  up(id) { const s = G.flags.sky; return s && s[id] || null; },
  has(id) { return !!this.up(id) && !this.off(); },
  get any() { return this.ids.filter(i => this.has(i)); },
  start(id, T) { const f = G.flags, s = f.sky = f.sky || {}; s[id] = { l: T || SKIES[id].T, T: T || SKIES[id].T, t: 0 }; f.skyNext = null; f['sky_' + id] = (f['sky_' + id] || 0) + 1; this.card = { id, t: -1.2 }; this.voice(id); for (const h of this.heard) h({ id, on: true }); },
  stop(id) { const s = G.flags.sky; if (!s || !s[id]) return; delete s[id]; if (!Object.keys(s).length) delete G.flags.sky; toast(SKIES[id].end); for (const h of this.heard) h({ id, on: false }); },
  // the first three come in this order, so that each is met once; then by chance, never the same twice in a row
  next() { const f = G.flags, n = this.ids.find(i => !f['sky_' + i] && i !== 'eclipse') || (!f.sky_eclipse ? 'eclipse' : null); if (n) return n; const L = [['moon', 4], ['rain', 4], ['eclipse', 3]].filter(q => q[0] !== f.skyLast); let r = Math.random() * L.reduce((a, q) => a + q[1], 0); for (const q of L) if ((r -= q[1]) <= 0) return q[0]; return L[0][0]; },
  free() { const h = G.hero; return G.state === 'play' && !this.off() && !G.boss && !G.scene && !G.dlg && !G.trans && !G.later && !G.banner && !G.bossCard && h.ground && h.state !== 'sit' && h.state !== 'dead' && h.state !== 'wake' && !(window.Parry && Parry.drill); },
  tick(dt) {
    const f = G.flags; if (this.off()) return; const s = f.sky;
    if (s) { for (const id of this.ids) if (s[id]) { s[id].t += dt; s[id].l -= dt; if (s[id].l <= 0) { if (G.boss && !G.boss.dead) s[id].l = 0; else { f.skyLast = id; this.stop(id); } } } return; } // it never leaves in the middle of a great fight
    if (!f.boss_osmund) return; if (f.skyNext == null) f.skyNext = f.skyLast ? rnd(...this.GAP) : this.FIRST; f.skyNext -= dt; if (f.skyNext <= 0 && this.free()) this.start(this.next());
  },
};
{
  // ---- what each one changes
  const F = Foe.prototype, up0 = F.update, hurt0 = F.hurt, die0 = F.die, sees0 = F.sees, common = f => !f.isBoss;
  F.update = function (dt) {
    if (Sky.has('moon')) dt *= common(this) ? 1.15 : 1.06; up0.call(this, dt); if (this.dead || !common(this)) return;
    if (Sky.has('rain') && this.hp < this.max && G.time - (this.cutAt ?? -9) > 2.5 && !(this.burn > 0)) { this.hp = Math.min(this.max, this.hp + this.max * .06 * dt); if (Math.random() < dt * 9) FX.add({ k: 'mote', x: this.x + rnd(-this.w / 2, this.w / 2), y: this.y - rnd(this.h), vx: 0, vy: -rnd(20, 60), life: .8, s: rnd(1, 2.4), col: [255, 60, 70] }); }
    if (Sky.has('eclipse') && this.seen && G.time - (this.sawAt ?? G.time) > 4) this.seen = false;
  };
  // in the dark they see only what is close, and before them
  F.sees = function (r = 520, ry) { if (!Sky.has('eclipse') || !common(this)) return sees0.apply(this, arguments); const near = Math.abs(this.hd) < 64; if (!this.seen && !near && sgn(this.hd) !== this.dir) return false; const ok = sees0.call(this, r * .55, ry); if (ok) this.sawAt = G.time; return ok; };
  F.hurt = function (d, dir, o) {
    if (this.dead || !common(this)) return hurt0.apply(this, arguments); const hp = this.hp, blind = Sky.has('eclipse') && !this.seen; if (Sky.has('moon')) d *= .75; if (blind) d *= 2;
    const r = hurt0.call(this, d, dir, o); if (this.hp < hp) { this.cutAt = this.sawAt = G.time; if (blind) { FX.text(this.x, this.y - this.h - 26, 'Unseen', '#d9ceff', 20); FX.ring(this.x, this.y - this.h / 2, 120, [200, 180, 255], .3, 5); Snd.s('perfect', .8); } } return r;
  };
  F.die = function () { if (!this.dead && common(this) && Sky.has('moon') && this.tears) this.tears *= 2; return die0.apply(this, arguments); };
  const H = Hero.prototype, sh0 = H.sHeal; H.sHeal = function () { const hp = this.hp; sh0.apply(this, arguments); if (this.hp > hp && Sky.has('rain')) this.blood = Math.max(0, this.blood - 17); };
  const uw = updateWorld; updateWorld = function (dt) { uw(dt); if (G.state !== 'play') return; Sky.tick(dt); const h = G.hero; if (Sky.has('rain') && h.state !== 'dead' && h.state !== 'sit' && h.blood < h.maxblood) h.blood = Math.min(h.maxblood, h.blood + (G.boss && !G.boss.dead ? 1.2 : 3) * dt); };

  // ---- time of the picture: each sky comes and goes slowly, whatever the game is doing
  let clock = 0, boltAt = 4, bolt = 0, amb = {}, spl = [], fogs = {};
  const RISE = 5.2, age = id => { const s = Sky.up(id); return s ? s.t : 99; };
  const u0 = update; update = function (dt) {
    u0(dt); if (!G.room || G.state === 'title' || G.state === 'cine') { for (const i of Sky.ids) Sky.k[i] = 0; hum(0, 0, 0); return; }
    clock += dt; const off = Sky.off(); for (const i of Sky.ids) Sky.k[i] = off ? 0 : clamp(Sky.k[i] + (Sky.up(i) ? dt / 2.6 : -dt / 3.5), 0, 1);
    if (Sky.card && G.state === 'play' && !G.banner && (Sky.card.t += dt) > 5.4) Sky.card = null; if (off || G.boss) Sky.card = null; // a great one's name goes first
    bolt = Math.max(0, bolt - dt * (bolt > .55 ? 5 : 1.7)); if (Sky.k.rain > .6 && G.state === 'play' && (boltAt -= dt) <= 0) { boltAt = rnd(7, 17); bolt = 1; Snd.tone(58, 26, 2.6, .3, 'sine', .5, .8); Snd.hiss(240, 50, 2.8, .22, .5, 'lowpass', .45, .3, .8); }
    const p = G.state === 'pause' ? .35 : 1; hum(Sky.k.moon * p, Sky.k.eclipse * p, Sky.k.rain * p);
  };
  const lr = loadRoom; loadRoom = function () { const r = lr.apply(this, arguments); spl = []; G.room.tops = null; for (const i of Sky.ids) if (Sky.has(i) && age(i) > RISE) Sky.k[i] = 1; return r; };
  // which painting hangs behind this room, and where
  { let last = null; const p0 = PaintedBG.pan; PaintedBG.pan = function (c, L, first, w, h) { const im = L.length && L[(first + L.length) % L.length]; if (im) { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), W = im.naturalWidth * k, H = im.naturalHeight * k; last = { name: decodeURIComponent(im.src.split('/').pop().split('?')[0]), x: (w - W) / 2, y: h - H, w: W, h: H }; } return p0.apply(this, arguments); };
    const r0 = paintRoom; paintRoom = function () { last = null; const a = r0.apply(this, arguments); if (last) a.sky = last; if (a.sky) SkyGL.ready(a.sky.name); return a; }; }

  const mixk = (a, key, kk) => { let r = a; for (const i of Sky.ids) if (Sky.k[i] > 0) r = mix(r, SKIES[i][key], ease(Sky.k[i]) * (kk ? SKIES[i][kk] : 1)); return r; };
  const live = () => Sky.k.moon + Sky.k.eclipse + Sky.k.rain > .003;
  const place = (R, x, y) => {
    const a = R.art.sky, m = a && (window.SKYMATTE || {})[a.name] || [.5, .34, .25], b = a || { x: 0, y: 0, w: VW, h: VH }, r = clamp(m[2] * b.h, 150, 240);
    const up = 1 - Math.pow(1 - clamp(age('moon') / RISE, 0, 1), 3), low = Sky.up('moon') ? 0 : 1 - Sky.k.moon; return { name: a && a.name, rect: [x + b.x, y + b.y, b.w, b.h], at: [x + b.x + m[0] * b.w, y + b.y + m[1] * b.h + (Sky.k.eclipse > .01 ? 0 : (1 - up) * 420 + low * low * 300), r], still: [x + b.x + m[0] * b.w, y + b.y + m[1] * b.h, r] };
  };
  let P = null;
  G.skyBack = (c, R, x, y) => {
    P = null; if (!live()) return; P = place(R, x, y); const t = age('moon'), e = age('eclipse');
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rgb(mixk([255, 255, 255], 'grade').map(v => v + bolt * Sky.k.rain * 40)); c.fillRect(0, 0, VW, VH); c.globalCompositeOperation = 'source-over';
    const slide = Sky.up('eclipse') ? ease(clamp((e - .6) / 3.6, 0, 1)) : ease(Sky.k.eclipse), eye = Sky.up('moon') ? ease(clamp((t - 3.4) / .9, 0, 1)) * (1 - ease(clamp((t - 7.4) / .8, 0, 1))) : 0; // it looks at her once
    const cv = SkyGL.back({ ...P, k: { moon: Sky.k.moon, eclipse: clamp(Sky.k.eclipse * 3, 0, 1), rain: ease(Sky.k.rain) }, t: clock, eye, slide, bolt }); if (cv) c.drawImage(cv, 0, 0, VW, VH); c.restore();
  };
  G.skyFog = b => { const i = Sky.ids.find(i => Sky.k[i] > .5); if (!i) return null; if (!fogs[i]) { const s = mkCanvas(512, 256), c = s.getContext('2d'); c.drawImage(FOG, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = rgb(SKIES[i].fog); c.fillRect(0, 0, 512, 256); fogs[i] = s; } return fogs[i]; };
  // the lamps of the light map: the moon lights its own corner. In the dark, a foe about to strike shows itself
  G.skyLamp = L => { if (!P) return; const cx = G.cam.x + G.cam.sx, cy = G.cam.y + G.cam.sy; for (const i of ['moon', 'eclipse']) if (Sky.k[i] > .02) L(P.at[0] + cx, P.at[1] + cy, P.at[2] * 5.2, SKIES[i].lamp[0], SKIES[i].lamp[1] * Sky.k[i]), L(P.at[0] + cx, P.at[1] + cy, P.at[2] * 2.7, SKIES[i].lamp[0], Sky.k[i]);
    if (Sky.k.eclipse > .1) for (const f of G.foes) { const g = f.glintAt ? 1 - clamp((G.time - f.glintAt.t) / .6, 0, 1) : 0, w = Math.max(g, f.m === 'wind' || f.m === 'atk' ? .8 : 0); if (w > 0) L(f.x, f.y - f.h * .55, 210 + (f.isBoss ? 200 : 0), [255, 120, 110], w * .8 * Sky.k.eclipse); } };
  G.skyFront = c => { if (!P) return; const cv = SkyGL.front({ k: { moon: Sky.k.moon, eclipse: Sky.k.eclipse, rain: Sky.k.rain }, t: clock }); if (cv) c.drawImage(cv, 0, 0, VW, VH); if (bolt > .02 && Sky.k.rain > .1) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(150,24,30,${bolt * .22 * Sky.k.rain})`; c.fillRect(0, 0, VW, VH); c.restore(); } };

  // ---- the ground under the rain: a wet red skin on every surface, and each drop that lands
  const tops = R => R.tops || (R.tops = (() => { const L = [], hard = v => v === 1 || v === 2, free = v => v === 0 || v === 5; for (let y = 1; y < R.h; y++) for (let x = 0, s = -1; x <= R.w; x++) { const on = x < R.w && hard(R.at(x, y)) && free(R.at(x, y - 1)); if (on && s < 0) s = x; if (!on && s >= 0) { L.push([s * T, x * T, y * T]); s = -1; } } return L; })());
  G.skyWorld = (c, dt) => {
    const k = Sky.k.rain; if (k < .05) return; const x0 = G.cam.x - 30, x1 = G.cam.x + VW + 30, y0 = G.cam.y, y1 = G.cam.y + VH, L = tops(G.room).filter(q => q[1] > x0 && q[0] < x1 && q[2] > y0 && q[2] < y1);
    c.save(); for (const [a, b, y] of L) { if (b - a < T / 2) continue; const X = Math.max(a, x0), W = Math.min(b, x1) - X; c.globalAlpha = k * .8; c.fillStyle = lg(c, 0, y - 1, 0, y + 13, 'rgba(196,14,34,.95)', 'rgba(92,2,16,0)'); c.fillRect(X, y - 1, W, 14); c.globalAlpha = k * (.5 + .4 * bolt); c.fillStyle = '#ff9a90'; for (let i = Math.floor(X / 46); i * 46 < X + W; i++) { const s = hash('w' + i) % 97 / 97, q = i * 46 + s * 30, l = 6 + 18 * s; if (q > a && q + l < b) c.fillRect(q, y + .4 + s * 1.6, l * (.6 + .4 * Math.sin(clock * 2 + i)), 1.1); } } c.restore();
    if (dt && L.length) { const wide = L.reduce((s, q) => s + Math.min(q[1], x1) - Math.max(q[0], x0), 0), n = k * dt * Math.min(wide * .06, 80); for (let i = n + Math.random(); i >= 1; i--) { let r = Math.random() * wide; for (const q of L) { const a = Math.max(q[0], x0), w = Math.min(q[1], x1) - a; if (r < w) { spl.push({ x: a + r, y: q[2], t: 0, s: Math.random() * 90 | 0, z: .6 + Math.random() * .8 }); break; } r -= w; } } }
    spl = spl.filter(s => (s.t += dt) < .42).slice(-44); for (const s of spl) { GLFX.add('ring', s.x, s.y + 2, 46 * s.z, 10 * s.z, 0, s.t / .42, s.t, s.s, 'blood', .8, k); GLFX.sparks({ x: s.x, y: s.y - 1, t: s.t, n: 7, v: 230 * s.z, a0: -2.5, a1: -.64, g: 900, size: 3.1 * s.z, life: .4, mat: 'blood', type: 1, seed: s.s, drag: 1 }); }
    GLFX.flush(c);
  };

  // ---- the colour of the air, while the world is drawn
  const dw = drawWorld; drawWorld = function (c, dt) { if (!live()) { P = null; return dw(c, dt); } const B = BIOME[G.room.b], a = B.amb, r = B.rim; B.amb = mixk(a, 'amb', 'amk'); if (r) B.rim = mix(r, mixk(r, 'rim'), .8); try { return dw(c, dt); } finally { B.amb = a; B.rim = r; } };

  // ---- its name when it comes, and the time it has left
  const icon = (c, x, y, r, id) => { const col = SKIES[id].col; glow(c, x, y, r * 2.6, col, .38 + .08 * Math.sin(clock * 2)); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU);
    if (id === 'moon') { c.fillStyle = rg(c, x - r * .35, y - r * .4, r * .1, r * 1.3, '#ff7a58', '#8a0a16'); c.fill(); c.fillStyle = 'rgba(12,0,4,.92)'; c.beginPath(); c.moveTo(x, y - r * .72); c.quadraticCurveTo(x + r * .24, y, x, y + r * .72); c.quadraticCurveTo(x - r * .24, y, x, y - r * .72); c.fill(); }
    else if (id === 'eclipse') { c.fillStyle = '#040208'; c.fill(); c.lineWidth = r * .13; c.strokeStyle = '#efe6ff'; c.stroke(); glow(c, x + r * .8, y - r * .5, r * .9, [255, 250, 255], .8); }
    else { c.fillStyle = 'rgba(16,2,6,.95)'; c.fill(); c.fillStyle = '#d3142c'; for (const [a, b, s] of [[-.4, -.05, .8], [.05, .3, 1], [.46, -.25, .7]]) { const X = x + a * r, Y = y + b * r, w = r * .16 * s; c.beginPath(); c.moveTo(X, Y - w * 3.4); c.quadraticCurveTo(X + w * 1.7, Y + w, X, Y + w * 1.5); c.quadraticCurveTo(X - w * 1.7, Y + w, X, Y - w * 3.4); c.fill(); } } c.restore(); };
  Sky.icon = icon;
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); if (!G.hero || G.scene) return; Sky.any.forEach((id, i) => { const s = Sky.up(id), x = VW - 52 - i * 58, y = 50, k = clamp(s.l / s.T, 0, 1), low = s.l < 20 ? .5 + .5 * Math.sin(clock * 6) : 1; c.save(); c.globalAlpha = Sky.k[id]; glow(c, x, y, 1, RED, 0); c.fillStyle = 'rgba(5,1,4,.8)'; c.beginPath(); c.arc(x, y, 23, 0, TAU); c.fill(); icon(c, x, y, 13, id); c.lineWidth = 2; c.strokeStyle = 'rgba(214,200,196,.18)'; c.beginPath(); c.arc(x, y, 20, 0, TAU); c.stroke(); c.strokeStyle = rgb(SKIES[id].col, low); c.beginPath(); c.arc(x, y, 20, -PI / 2, -PI / 2 + TAU * k); c.stroke(); c.restore(); });
    const d = Sky.card; if (!d || d.t < 0 || G.banner || G.state !== 'play') return; const S = SKIES[d.id], a = ease(clamp(d.t / .9, 0, 1)) * (1 - ease(clamp((d.t - 4.5) / .9, 0, 1))), y = VH - 76, sp = lerp(26, 13, easeOut(clamp(d.t / 2.4, 0, 1)));
    c.save(); c.globalAlpha = a; c.fillStyle = lg(c, 0, y - 62, 0, VH, [0, 'rgba(4,0,4,0)'], [.5, 'rgba(4,0,4,.8)'], [1, 'rgba(4,0,4,.88)']); c.fillRect(0, y - 62, VW, VH - y + 62); glow(c, VW / 2, y - 8, 330, S.col, .2); Dk.caps(c, S.name, VW / 2, y + 8, 40, '#f0e4de', 'center', sp);
    const w = 270 * easeOut(clamp(d.t / 1.6, 0, 1)); for (const s of [-1, 1]) { c.fillStyle = lg(c, VW / 2, 0, VW / 2 + s * w, 0, rgb(S.col, .95), rgb(S.col, 0)); c.fillRect(s > 0 ? VW / 2 : VW / 2 - w, y + 22, w, 1.4); } c.globalAlpha = a * clamp((d.t - .7) / .8, 0, 1); text(c, S.sub, VW / 2, y + 49, 19, '#d8c4c0', 'center', { it: 1, sp: 1 }); c.restore();
  };

  // ---- sound: a low held note for the moon, a hollow one for the eclipse, and the rain itself
  let au = null; const hum = (m, e, r) => {
    if (!Snd.ready) return; if (!au) { if (m + e + r < .01) return; const ac = Snd.ac, bus = (...L) => { const g = ac.createGain(); g.gain.value = 0; g.connect(Snd.fx); for (const n of L) n.connect(g); return g.gain; }, osc = (f, v, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); o.start(); return g; }, air = (f, q, v, type) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = Snd.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = v; s.connect(b); b.connect(g); s.start(0, Math.random()); return g; };
      au = { m: bus(osc(55, .5), osc(55.7, .4), osc(82.6, .16), osc(116.6, .07, 'triangle')), e: bus(osc(41, .6), osc(43.4, .3), osc(1244, .012), osc(1251, .012), air(320, 6, .16, 'bandpass')), r: bus(air(1500, .4, .34, 'bandpass'), air(5200, .6, .12, 'highpass'), air(260, .5, .4, 'lowpass')) }; }
    const t = Snd.ac.currentTime; au.m.setTargetAtTime(m * .13, t, .4); au.e.setTargetAtTime(e * .14, t, .4); au.r.setTargetAtTime(r * .3, t, .4); };
  Sky.voice = id => { Snd.s('bell', id === 'rain' ? .7 : .5); if (id === 'moon') { Snd.tone(38, 74, 4, .5, 'sine', 0, .8); Snd.tone(110, 116, 4, .06, 'sawtooth', .4, .9); Snd.s('roar', .5); } else if (id === 'eclipse') { Snd.tone(220, 36, 4.2, .4, 'sine', 0, .9); Snd.hiss(3800, 90, 4, .2, .7, 'bandpass', 0, .4, .9); Snd.tone(1568, 1568, 3, .04, 'sine', 3.8, 1); } else { Snd.hiss(200, 1500, 3, .3, .5, 'bandpass', 0, 1.6, .6); Snd.tone(60, 26, 3, .4, 'sine', 0, .8); } };
}
