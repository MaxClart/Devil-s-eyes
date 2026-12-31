'use strict';
// ---------- STATIONS: old bells that carry him across the kingdom, and, once the Devil is beaten, travel to any Eye from everywhere ----------
// A station is rung once to be known (flags.st_ROOM). E at a known one opens the map to choose another. After the end (Stations.free) E on the map does the same for every Eye he has found.
// The map page draws itself (ui.js drawMap); this file only lays the signs and the choice over it. p.travel = { kind, L: [[room, x, y, kind]], i }
const STATIONS = { xc4: [44, 27], xc8: [18, 18], m4: [23, 12], xk10: [33, 13], xl9: [35, 18], m2: [89, 13], b3: [37, 23], u2: [27, 19], v4: [71, 13], xv26: [18, 12], xt2: [23, 18], xt16: [44, 23], xd1: [41, 29], xd12: [60, 23], e1: [12, 29], xe19: [55, 29], xs7: [28, 40], xs10: [74, 24], xq8: [31, 41], xq10: [21, 11], xy1: [43, 15], xy7: [24, 14] };
for (const id in STATIONS) if (ROOMS[id]) (ROOMS[id].O = ROOMS[id].O || []).push(['station', ...STATIONS[id]]); // last in the list, so the keys of everything else in old saves stay the same
const Stations = {
  known: () => Object.keys(STATIONS).filter(r => G.flags['st_' + r]),
  free: () => !!(G.flags.ended || G.flags.boss_devil || G.flags.devil_slain),
  calm() { const h = G.hero; return !G.ord && !G.boss && !G.devilFight && !G.scene && !G.cine && !G.trans && !G.later && h && h.hp > 0 && (h.state === 'move' && h.ground || h.state === 'sit'); },
  eyes() { return Object.keys(ROOMS).filter(r => G.visited[r] && LAYOUT[r]).flatMap(r => (ROOMS[r].O || []).filter(o => o[0] === 'shrine').map(o => [r, o[1], o[2], 'eye'])); },
  bells() { return this.known().map(r => [r, ...STATIONS[r], 'bell']); },
  open(kind) {
    const L = (kind === 'eye' ? [...this.eyes(), ...this.bells()] : this.bells()).filter(q => q[0] !== G.room.id); if (!L.length) { toast(kind === 'eye' ? 'No other Eye remembers you yet' : 'No other bell answers yet'); Snd.s('warn'); return; }
    if (G.state !== 'pause') openPause(1); const p = G.pz, H = this.at([G.room.id, G.hero.x / T, G.hero.y / T]); p.tab = 1; p.z = 1; let b = 0, bd = 1e9; L.forEach((q, i) => { const a = this.at(q), d = Math.hypot(a[0] - H[0], a[1] - H[1]); if (d < bd) { bd = d; b = i; } });
    p.travel = { kind, L, i: b, t: 0 }; In.clear();
  },
  at: ([r, x, y]) => [LAYOUT[r][0] + x, LAYOUT[r][1] + y],
  // the nearest place in the pressed direction; nothing there means the choice stays
  step(tr, dx, dy) { const A = this.at(tr.L[tr.i]); let b = -1, bd = 1e9; tr.L.forEach((q, i) => { if (i === tr.i) return; const a = this.at(q), X = a[0] - A[0], Y = a[1] - A[1], f = X * dx + Y * dy, s = Math.abs(X * dy) + Math.abs(Y * dx); if (f <= 0) return; const d = f + s * 2.2; if (d < bd) { bd = d; b = i; } }); if (b >= 0) { tr.i = b; Snd.s('ui'); } },
  go([room, x, y, kind]) {
    G.pz = null; closePause(); Snd.s('bell'); const h = G.hero; FX.ring(h.x, h.y - 90, 220, RED); h.vx = h.vy = 0;
    G.trans = { t: 0, out: true, go: () => { const s = kind === 'eye' && shrineOf(room); G.gazing = false; loadRoom(room); h.x = s ? s.x : (x + .5) * T - 64; h.y = y * T; h.vx = h.vy = 0; h.dir = 1; h.auto = null; h.inv = 1; h.safe = [h.x, h.y]; h.to('move'); h.snapCloth(); snapCam(); In.clear(); FX.ring(h.x, h.y - 90, 200, RED); Save.write(); } };
  },
};
{ const m0 = makeThing; makeThing = function (t, x, y, data, key) {
  if (t !== 'station') return m0.apply(this, arguments); const room = G.room.id, f = G.flags, o = { t, x, y, key, age: rnd(9), ring: 0, prompt: 'ring the bell', reach: 90, light: { r: 240, col: [255, 110, 90] } };
  Object.defineProperty(o, 'prompt', { get: () => f['st_' + room] ? 'travel' : 'ring the bell' });
  return Object.assign(o, { can: () => Stations.calm(), update(dt) { o.age += dt; o.ring = Math.max(0, o.ring - dt * .5); },
    use() { if (f['st_' + room]) { Stations.open('bell'); return; } f['st_' + room] = 1; o.ring = 1; Snd.s('bell'); FX.ring(x, y - 130, 260, RED); toast(Stations.known().length > 1 ? 'This bell will know you now' : 'This bell will know you now. Ring another, and you can travel between them'); Save.write(); },
    draw(c) { const on = f['st_' + room], b = .5 + Math.sin(o.age * 1.7) * .1; for (const s of [-1, 1]) glow(c, x + s * 113, y - 152, on ? 74 : 36, [255, 84, 70], on ? b : .16); if (o.ring) glow(c, x, y - 130, 160, [255, 190, 160], o.ring * .5); MapPic.stand(c, 'station', 0, x, y, 250, 1, .03); const m = MapPic.get('bell', 0); if (m) { const h = 62, w = h * m.naturalWidth / m.naturalHeight; c.save(); c.translate(x - 6, y - 176); c.rotate(Math.sin(o.ring * 26) * o.ring * .5 + Math.sin(o.age * .9) * .02); c.imageSmoothingQuality = 'high'; c.drawImage(m, -w / 2, -3, w, h); c.restore(); } } });
}; }
{ const u0 = updatePause; updatePause = function (dt) {
  const p = G.pz, tr = p.travel; if (!tr) { if (p.tab === 1 && p.t > .12 && In.hit.use && Stations.free()) { if (Stations.calm()) Stations.open('eye'); else { toast('Not here, and not now'); Snd.s('warn'); } return; } return u0(dt); }
  p.t += dt; tr.t += dt; if (tr.t > .12 && (In.hit.pause || In.hit.map || In.hit.back)) return closePause();
  for (const [k, x, y] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (In.hit[k]) { Stations.step(tr, x, y); break; }
  const q = tr.L[tr.i], A = Stations.at(q), H = Stations.at([G.room.id, G.hero.x / T, G.hero.y / T]); p.mx = damp(p.mx, (A[0] - H[0]) * 2.55, 9, dt); p.my = damp(p.my, (A[1] - H[1]) * 2.55, 9, dt);
  if (tr.t > .2 && In.hit.ok) { if (Stations.calm()) Stations.go(q); else Snd.s('warn'); }
}; }
{ const d0 = drawMap; drawMap = function (c, p) {
  d0(c, p); const k = 2.55, Z = p.zk, H = Stations.at([G.room.id, G.hero.x / T, G.hero.y / T]), tr = p.travel, far = Z < .3, scr = a => [VW / 2 + ((a[0] - H[0]) * k - p.mx) * Z, 380 + ((a[1] - H[1]) * k - 8 / Math.max(Z, .3) - p.my) * Z];
  c.save(); c.beginPath(); c.rect(98, 206, VW - 196, VH - 330); c.clip();
  for (const r in STATIONS) if (G.visited[r]) { const [x, y] = scr(Stations.at([r, ...STATIONS[r]])), on = G.flags['st_' + r], s = far ? .7 : 1; if (on) glow(c, x, y, 16 * s, [255, 200, 150], .5); c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-8, 5); c.quadraticCurveTo(-5, 2, -5, -3); c.quadraticCurveTo(-4, -9, 0, -9); c.quadraticCurveTo(4, -9, 5, -3); c.quadraticCurveTo(5, 2, 8, 5); c.closePath(); c.fillStyle = on ? '#f0c89a' : '#1a1014'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = on ? '#2a0a0c' : '#b8a098'; c.stroke(); ell(c, 0, 7, 2.2, 2.2, on ? '#f0c89a' : '#b8a098', '#2a0a0c', 1); c.restore(); }
  if (tr) { const [x, y] = scr(Stations.at(tr.L[tr.i])), b = 17 + Math.sin(G.time * 5) * 2; c.strokeStyle = '#ff6a5e'; c.lineWidth = 2.4; for (const a of [0, 1, 2, 3]) { c.beginPath(); c.arc(x, y, b, a * PI / 2 + .35, a * PI / 2 + 1.22); c.stroke(); } }
  c.restore();
  if (tr) { const q = tr.L[tr.i], d = ROOMS[q[0]]; Dk.plaque(c, VW / 2, VH - 140, 560, 44, true, Math.max(0, Math.sin(G.time * 2)), false); Dk.caps(c, d.name, VW / 2, VH - 134, 18, '#f0e4e0', 'center', 4); text(c, `${q[3] === 'eye' ? 'an Eye' : 'a bell'} in ${REGIONS[d.b].name}`, VW / 2, VH - 105, 15, '#b8aaa8', 'center', { it: 1 }); Dk.caps(c, `${keyName('move')}  choose     ${keyName('use')}  travel     ${keyName('pause')}  stay`, VW - 122, 192, 12, '#c8b8b4', 'right', 3); }
  else if (Stations.free() && !G.ord) Dk.caps(c, `${keyName('use')}  travel to an Eye`, 122, 192, 12, '#ff9a92', 'left', 3);
}; }
