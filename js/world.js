'use strict';
// ---------- rooms in play: collision, camera, exits, interactive things, room rendering ----------
const paintCache = new Map();
let RS = 1; // paint resolution, set by main.js from the window size
const INKZONE = { crypt: 1, black: 1, keep: 1, larder: 1, town: 1, weald: 1, cathedral: 1, foundry: 1, depths: 1, castle: 1, lycoris: 1 }; // biomes drawn with fine ink lines: their backdrops stay sharp
function paintRoom(room) {
  const key = room.id + '@' + RS; if (paintCache.has(key)) { const v = paintCache.get(key); paintCache.delete(key); paintCache.set(key, v); room.lights = v.lights; return v; }
  const W = room.w * T, H = room.h * T, r = rng(hash(room.id)), out = { layers: [] };
  const make = (w, h, s, fn) => { const cv = mkCanvas(w * s, h * s), c = cv.getContext('2d'); c.scale(s, s); fn(c, w, h); return cv; };
  [.06, .22, .42, .68].forEach((f, d) => { const w = VW + Math.max(0, W - VW) * f, h = VH + Math.max(0, H - VH) * f; out.layers.push({ f, w, h, cv: blurred(make(w, h, RS * (INKZONE[room.b] ? [.62, .8, .92, 1] : [.5, .62, .8, 1])[d], (c, w, h) => Paint.layer(room.b, d, c, w, h, rng(hash(room.b + d + room.id)))), RS * (INKZONE[room.b] ? [0, .55, .25, 0] : [0, 1.7, .9, .5])[d]) }); });
  out.main = make(W, H, RS, c => Paint.room(room, c, r));
  const fw = VW + Math.max(0, W - VW) * 1.28; out.fore = { f: 1.28, w: fw, cv: blurred(make(fw, VH, RS * (INKZONE[room.b] ? 1 : .4), (c, w, h) => Paint.fore(room.b, c, w, h, r)), INKZONE[room.b] ? 0 : RS * 2.6) };
  out.walls = (room.def.I || []).map(([x, y, w, h]) => ({ x: x * T, y: y * T, w: w * T, h: h * T, cv: make(w * T, h * T, RS, c => { c.translate(-x * T, -y * T); Terrain.paint(c, room, (a, b) => [1, 6].includes(room.at(a, b)), rng(hash(room.id + 'wall')), false); }) }));
  out.lights = room.lights; paintCache.set(key, out); while (paintCache.size > 3) paintCache.delete(paintCache.keys().next().value);
  return out;
}

// ---- collision. Bodies: x = centre, y = feet, w, h
function blockedAt(px, py, e) {
  const R = G.room, tx = Math.floor(px / T), ty = Math.floor(py / T);
  if (tx < 0 || ty < 0 || tx >= R.w || ty >= R.h) return !!e.foe;
  const v = R.at(tx, ty); if (v === 1) return true; if (v === 6) return G.gaze < .5 || !!e.foe; if (e.foe && v === 0 && (tx < 1 || tx >= R.w - 1)) return true;
  for (const g of G.gates) if (px > g.x0 && px < g.x1 && py > g.y0 && py < g.y1 && (g.veil ? !(e.phase > 0) : g.shut)) return true;
  return false;
}
const ledgeAt = (tx, ty) => { const v = G.room.at(tx, ty); return v === 2 || v === 5 && G.gaze >= .5; };
function moveBody(e, dx, dy) {
  const hw = e.w / 2; e.hitX = 0; e.ceil = false; let n = Math.ceil(Math.abs(dx) / 14);
  for (let i = 0; i < n; i++) {
    const s = dx / n, d = sgn(dx), nx = e.x + s, ex = nx + d * hw; let hit = false;
    for (let py = e.y - 2; ; py -= T * .8) { const yy = Math.max(py, e.y - e.h + 1); if (blockedAt(ex, yy, e)) { hit = true; break; } if (yy <= e.y - e.h + 1) break; }
    if (hit) { e.hitX = d; break; } e.x = nx;
  }
  const was = e.ground; e.ground = false; n = Math.ceil(Math.abs(dy) / 14) || 1;
  for (let i = 0; i < n; i++) {
    const s = dy / n, ny = e.y + s;
    if (dy >= 0) {
      const ty = Math.floor((ny + .5) / T), top = ty * T; let hit = false;
      for (let k = 0; k <= 4; k++) { const px = e.x - hw + 1 + (e.w - 2) * k / 4; if (blockedAt(px, ny + .5, e)) { hit = true; break; } if (!(e.drop > 0) && e.y <= top + 1 && ledgeAt(Math.floor(px / T), ty)) { hit = true; break; } }
      if (hit) { let y = top; for (const g of G.gates) if (!g.veil && g.shut && e.x > g.x0 - hw && e.x < g.x1 + hw && ny + .5 > g.y0 && ny < g.y1 && e.y <= g.y0 + 1) y = g.y0; e.y = Math.min(ny, y); e.ground = true; break; }
    } else { let hit = false; for (let k = 0; k <= 4; k++) if (blockedAt(e.x - hw + 1 + (e.w - 2) * k / 4, ny - e.h, e)) { hit = true; break; } if (hit) { e.ceil = true; break; } }
    e.y = ny;
  }
  return was;
}
const groundUnder = (x, y, max = 30) => { let ty = Math.floor((y + 1) / T); const tx = Math.floor(x / T); for (let i = 0; i < max; i++, ty++) { const v = G.room.at(tx, ty); if (v === 1 || v === 2 && i >= 0) return ty * T; if (ty >= G.room.h) break; } return G.room.h * T - FLOOR * T; };
const lineClear = (x0, y0, x1, y1) => { const n = Math.ceil(dist(x0, y0, x1, y1) / 20); for (let i = 1; i < n; i++) if (blockedAt(lerp(x0, x1, i / n), lerp(y0, y1, i / n), {})) return false; return true; };

// ---- loading and travelling
function loadRoom(id) {
  const room = G.room = buildRoom(id); room.art = window.NO_PAINT ? { layers: [], walls: [], lights: [] } : paintRoom(room); room.lights = room.art.lights || [];
  G.foes = []; G.shots = []; G.things = []; G.gates = []; G.boss = null; G.bossCard = null; G.hitstop = 0; G.slow = 0; FX.clear(); G.decals = [];
  const d = room.def; G.dead = G.dead || {};
  for (const [x, y, w, h] of d.veil || []) G.gates.push({ veil: true, x0: x * T, y0: y * T, x1: (x + w) * T, y1: (y + h) * T });
  for (const [x, y, w, h, flag] of d.gate || []) G.gates.push({ x0: x * T, y0: y * T, x1: (x + w) * T, y1: (y + h) * T, flag, shut: !G.flags[flag], k: G.flags[flag] ? 0 : 1 });
  for (const [x, y, p] of d.press || []) G.things.push(makePress(x * T, y * T, p));
  (d.O || []).forEach(([t, x, y, data, k5], i) => { const o = makeThing(t, (x + .5) * T, y * T, data, k5 || id + ':' + t + i); if (o) G.things.push(o); });
  (d.F || []).forEach(([t, x, y], i) => { const key = id + ':f' + i; if (!G.dead[key]) { const f = spawnFoe(t, (x + .5) * T, y * T); f.key = key; } });
  if (G.stain && G.stain.room === id) G.things.push(makeThing('stain', G.stain.x, G.stain.y, G.stain.tears, 'stain'));
  if (!G.visited[id]) G.visited[id] = 1;
  if (G.region !== d.b) { G.region = d.b; if (!G.quiet) { G.banner = { t: 0, title: REGIONS[d.b].name, sub: REGIONS[d.b].sub }; } }
  Snd.play(REGIONS[d.b].music);
}
function snapCam() { const h = G.hero, c = G.cam; const [x, y] = camTarget(h); c.x = x; c.y = y; c.lx = 0; }
function camTarget(h) {
  const W = G.room.w * T, H = G.room.h * T, c = G.cam; let x = h.x - VW / 2 + (c.lx || 0), y = h.y - VH * .62 + (c.ly || 0);
  x = W <= VW ? (W - VW) / 2 : clamp(x, 0, W - VW); y = H <= VH ? (H - VH) / 2 : clamp(y, 0, H - VH); return [x, y];
}
function updateCam(dt) {
  const h = G.hero, c = G.cam; c.lx = damp(c.lx || 0, h.dir * 90 + clamp(h.vx * .12, -60, 60), 2, dt);
  let ly = 0; if (h.ground && h.state === 'move' && Math.abs(h.vx) < 10 && G.state === 'play') { if (In.down.down) ly = 190; else if (In.down.up) ly = -190; } c.lt = ly ? (c.lt || 0) + dt : 0; c.ly = damp(c.ly || 0, c.lt > .45 ? ly : 0, 4, dt);
  const [x, y] = camTarget(h); c.x = damp(c.x, x, 8, dt); c.y = damp(c.y, y, h.vy > 700 ? 14 : 7, dt);
  c.shake = Math.max(0, c.shake - dt * (c.shake * 5 + 6)); const s = c.shake * G.opts.shake; c.sx = Math.sin(G.time * 71) * s; c.sy = Math.cos(G.time * 83) * s;
}
const shake = v => { G.cam.shake = Math.max(G.cam.shake, v); };
function checkExits() {
  const h = G.hero, R = G.room, W = R.w * T, H = R.h * T; if (G.trans || h.state === 'dead') return;
  const s = h.x < 0 ? 'L' : h.x > W ? 'R' : h.y - h.h / 2 < 0 ? 'T' : h.y - 20 > H ? 'B' : null; if (!s) return;
  const tx = (s === 'L' || s === 'R' ? h.y - 20 : h.x) / T; let best = null, bd = 1e9; for (const e of Object.values(R.exits)) if (e.side === s) { const d = Math.abs(e.p + 2 - tx); if (d < bd) { bd = d; best = e; } }
  if (!best) { if (s === 'B') h.hazard(); else { h.x = clamp(h.x, 20, W - 20); h.y = Math.max(h.y, h.h); } return; }
  G.trans = { t: 0, out: true, go: () => enterBy(best.room, best.exit) };
}
function enterBy(room, exit) {
  const h = G.hero; loadRoom(room); const e = G.room.exits[exit], W = G.room.w * T, H = G.room.h * T;
  if (e.side === 'L') { h.x = 34; h.y = (e.p + DOOR) * T; h.dir = 1; } if (e.side === 'R') { h.x = W - 34; h.y = (e.p + DOOR) * T; h.dir = -1; }
  if (e.side === 'T') { h.x = (e.p + 2) * T; h.y = 120; h.vy = Math.max(0, h.vy * .4); } if (e.side === 'B') { h.x = (e.land[0] + .5) * T; h.y = e.land[1] * T; h.vy = 0; }
  if (e.side === 'L' || e.side === 'R') { h.vy = 0; h.auto = { dir: h.dir, t: .28 }; }
  h.safe = [h.x + (e.side === 'L' ? 40 : e.side === 'R' ? -40 : 0), e.side === 'T' ? groundUnder(h.x, h.y, 60) : h.y]; h.snapCloth(); snapCam();
}
function updateWorld(dt) {
  for (const g of G.gates) if (!g.veil) { if (g.flag && G.flags[g.flag] && g.shut) { g.shut = false; } g.k = damp(g.k === undefined ? 0 : g.k, g.shut ? 1 : 0, 7, dt); }
  for (const o of G.things) if (o.update) o.update(dt);
  G.things = G.things.filter(o => !o.gone);
  G.near = null; const h = G.hero; if (h.state === 'move' && h.ground) { let bd = 74; for (const o of G.things) if (o.use && (!o.can || o.can())) { const d = Math.abs(o.x - h.x); if (d < (o.reach || bd) && Math.abs(o.y - h.y) < 70 && d < bd) { bd = d; G.near = o; } } }
  // a press made while he is still landing or finishing a swing counts for a quarter of a second
  if (In.hit.use && G.state === 'play') G.useAt = G.time; if (G.near && G.state === 'play' && G.time - (G.useAt ?? -9) < .25) { const o = G.near; G.useAt = -9; h.vx = 0; o.use(); }
}

// ---- things
function grant(id) { const h = G.hero; if (h.ab[id]) return; h.ab[id] = 1; G.award = { t: 0, id }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); }
function toast(s) { G.toasts = G.toasts || []; G.toasts.push({ s, t: 0 }); }
function makeThing(t, x, y, data, key) {
  const o = { t, x, y, data, key, age: rnd(9) }, f = G.flags, got = f[key];
  const pickup = (draw, take, col = RED) => got ? null : Object.assign(o, { prompt: 'take', reach: 60, use() { f[key] = 1; o.gone = true; FX.burst(x, y - 40, 26, col); take(); Save.write(); }, light: { r: 170, col }, draw(c) { const b = y - 46 + Math.sin(o.age * 2) * 5; glow(c, x, b, 60, col, .5 + Math.sin(o.age * 3) * .12); draw(c, x, b); }, update(dt) { o.age += dt; if (rnd() < dt * 5) FX.add({ k: 'mote', x: x + rnd(-18, 18), y: y - rnd(10, 60), vx: 0, vy: -24, life: 1.2, s: 1.7, col }); } });
  switch (t) {
    case 'hint': return Object.assign(o, { draw() { }, update(dt) { const near = Math.abs(G.hero.x - x) < 190 && Math.abs(G.hero.y - y) < 190; o.a = damp(o.a || 0, near ? 1 : 0, 5, dt); }, hud: 1 });
    case 'lore': return Object.assign(o, {
      prompt: 'read', use() { Snd.s('uiok'); openDialog({ name: LORE[data][0], lines: [LORE[data][1]], tablet: true }); }, draw(c) {
        ThingArt.tablet(c, x, y, G.near === o);
      }
    });
    case 'tears': return got ? null : Object.assign(o, {
      hurt: 2, box: () => ({ x0: x - 20, x1: x + 20, y0: y - 58, y1: y }), hit(dir) { o.hurt--; FX.burst(x, y - 34, 9, [190, 226, 255]); Snd.s('clang'); shake(3); if (o.hurt <= 0) { f[key] = 1; o.gone = true; Snd.s('break'); FX.tears(x, y - 34, data); FX.debris(x, y - 30, 12, [120, 140, 170]); } },
      draw(c) { ThingArt.tears(c, x, y); }, light: { r: 130, col: [150, 200, 255] }
    });
    // where he broke through the vault in the opening: the torn ceiling, thin daylight, fallen stone
    case 'breach': x = 500; return Object.assign(o, { x, draw(c) { if (G.cine && !G.breach) return; const r = rng(8); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const k = 1 - i * .1; poly(c, [[x - 44 * k, 70], [x + 44 * k, 70], [x + 130 * k, y], [x - 130 * k, y]], lg(c, 0, 70, 0, y, 'rgba(190,204,220,.034)', 'rgba(190,204,220,0)')); } c.restore(); const p = []; for (let i = 0; i <= 9; i++) p.push([x - 66 + i * 14.6, 88 + r(-7, 9)]); poly(c, [[x - 46, -4], ...p, [x + 50, -4], [x + 30, -4]], lg(c, 0, 0, 0, 92, '#8c99ac', '#2a3246', '#0a0d16'), '#080a14', 3); for (const q of p) poly(c, [[q[0] - 8, q[1] - 9], [q[0] + 7, q[1] - 8], [q[0] + r(-3, 3), q[1] + r(3, 12)]], '#4c5670', '#080a14', 1.6); for (const a of [-112, 172]) MDL.put(c, MODEL.rubble('crypt', a < 0 ? 0 : 1), x + a, y, { s: .55 }); } });
    case 'coffin': return Object.assign(o, { draw(c) { const g = lg(c, x - 60, y - 40, x + 60, y, '#ffffff', '#c9cde0', '#71779c'); poly(c, [[x - 66, y], [x - 78, y - 34], [x + 70, y - 34], [x + 60, y]], g, '#1b1830', 2.4); poly(c, [[x + 52, y - 34], [x + 92, y - 104], [x + 106, y - 98], [x + 72, y - 24]], g, '#1b1830', 2.4); c.fillStyle = '#4d1220'; c.fillRect(x - 70, y - 38, 134, 7); for (let i = 0; i < 5; i++) ell(c, x - 50 + i * 26, y - 17, 5, 8, 'rgba(90,96,134,.45)'); Paint.wing(c, x - 4, y - 14, .24, 1, '#f4f5ff'); Paint.wing(c, x - 8, y - 14, .24, -1, '#dfe3f2'); } });
    case 'shrine': return Object.assign(o, {
      prompt: 'rest', light: { r: 300, col: [255, 90, 80] }, use() { const h = G.hero; h.state = 'sit'; h.t = 0; h.x = x - 52; h.dir = 1; h.hp = h.maxhp; h.blood = Math.max(h.blood, h.maxblood * .5); G.shrine = { room: G.room.id, x: x - 52, y }; G.dead = {}; Snd.s('shrine'); FX.ring(x, y - 92, 200, RED); if (!h.ab.gaze) { setTimeout(() => grant('gaze'), 700); } Save.write(); toast('The Eye remembers this place'); }, update(dt) { o.age += dt; },
      draw(c) {
        ThingArt.shrine(c, x, y, o.age);
      }
    });
    case 'vessel': return pickup((c, X, Y) => { ThingArt.vessel(c, X, Y); }, () => { const h = G.hero; h.maxhp++; h.hp = h.maxhp; Snd.s('get'); toast('Vitality Shard: your life grows'); });
    case 'verse': return pickup((c, X, Y) => { c.save(); c.translate(X, Y); c.rotate(Math.sin(o.age) * .12); poly(c, [[-15, -18], [13, -20], [15, 16], [4, 20], [-13, 17]], '#f4ead2', '#4a3826', 1.5); for (let i = 0; i < 5; i++) line(c, [[-9, -11 + i * 6], [9 - i % 2 * 4, -11 + i * 6]], '#7c6850', 1.1); c.restore(); }, () => { f['verse' + data] = 1; Snd.s('secret'); const v = VERSES[data]; openDialog({ name: 'The Lullaby. ' + v[0], lines: [v[1], v[2]], tablet: true }); }, [255, 226, 170]);
    case 'relic': return pickup((c, X, Y) => relicIcon(c, X, Y, 20, data), () => { G.hero.relics.push(data); Snd.s('get'); toast(`${RELICS[data][0]}. Wear it from the satchel (${keyName('pause')})`); }, [220, 190, 255]);
    case 'ore': return pickup((c, X, Y) => { poly(c, [[X - 15, Y + 9], [X - 11, Y - 9], [X + 1, Y - 15], [X + 14, Y - 5], [X + 12, Y + 11], [X - 2, Y + 14]], lg(c, X - 14, Y - 12, X + 14, Y + 12, '#a4444c', '#4c0d18', '#16040a'), '#0b0205', 1.6); line(c, [[X - 9, Y + 4], [X - 1, Y - 3], [X + 8, Y + 2]], '#ff4b50', 1.8); }, () => { f.ore = (f.ore || 0) + 1; Snd.s('get'); toast('Bloodsteel. Bram in Vesperholt can use this'); });
    case 'npc': { const n = NPCS[data]; if (!n.show()) return null; return Object.assign(o, { prompt: 'speak', npc: data, use() { Snd.s('uiok'); G.hero.dir = sgn(x - G.hero.x); openDialog({ name: n.name, npc: data, lines: n.talk(f), voice: n.voice, after: n.shop ? () => openShop(n.shop) : null }); }, update(dt) { o.age += dt; }, draw(c) { c.save(); c.translate(x, y); drawNPC(c, data, o.age, data === 'corvin2' && f.corvin2 ? 1 : G.hero.x < x ? -1 : 1); c.restore(); } }); }
    case 'lever': return Object.assign(o, { prompt: 'pull', can: () => !f[data], use() { f[data] = 1; Snd.s('gate'); shake(8); toast('Somewhere above, a root gate grinds open'); Save.write(); }, update(dt) { o.k = damp(o.k || 0, f[data] ? 1 : 0, 5, dt); }, draw(c) { ThingArt.lever(c, x, y, o.k || 0); } });
    case 'boss': return G.flags['boss_' + data] ? null : Object.assign(o, { boss: data, draw() { }, update(dt) { if (!o.b) o.b = spawnBoss(data, x, y); if (G.boss || o.b.awake) return; const h = G.hero, span = Math.abs(h.x - x); if (span < 620 && h.ground && h.x > 4.5 * T && h.x < (G.room.w - 4.5) * T && !(h.auto && h.auto.t > 0)) startBoss(o.b); } });
    case 'stain': return Object.assign(o, { prompt: 'reclaim', light: { r: 200, col: RED }, use() { G.hero.tears += data; G.stain = null; o.gone = true; FX.burst(x, y - 50, 40, RED); G.hero.blood = G.hero.maxblood; Snd.s('heal'); toast(`${data} tears return to you`); Save.write(); }, update(dt) { o.age += dt; if (rnd() < dt * 14) FX.add({ k: 'mote', x: x + rnd(-20, 20), y: y - rnd(0, 90), vx: 0, vy: -40, life: 1, s: 2.2, col: RED }); }, draw(c) { glow(c, x, y - 50, 90, RED, .5); c.save(); c.globalAlpha = .5 + Math.sin(o.age * 3) * .15; blob(c, [[x - 12, y], [x - 9, y - 50], [x - 5, y - 84], [x, y - 100], [x + 6, y - 84], [x + 10, y - 50], [x + 13, y]], 'rgba(200,20,36,.75)'); c.restore(); } });
  }
  return null;
}
function flame(c, x, y, s, t) { const w = Math.sin(t * 11) * 1.4 * s; glow(c, x, y - 4 * s, 26 * s, [255, 180, 90], .6 + Math.sin(t * 17) * .08); blob(c, [[x - 3 * s, y], [x - 2.4 * s, y - 6 * s], [x + w, y - 14 * s], [x + 2.6 * s, y - 6 * s], [x + 3 * s, y]], '#ffb54f'); blob(c, [[x - 1.5 * s, y], [x + w * .5, y - 8 * s], [x + 1.5 * s, y]], '#fff3d0'); }
// the great hammers of the Chain Works
function makePress(x, y, p) {
  const o = { t: 'press', x, y, age: p, k: 0 }; o.update = dt => { o.age += dt; const q = o.age % 2.6; const k = q < 1.5 ? 0 : q < 1.62 ? easeIn((q - 1.5) / .12) : q < 1.9 ? 1 : 1 - (q - 1.9) / .7; if (k >= 1 && o.k < 1) { const d = Math.abs(G.hero.x - x); if (d < 700) { Snd.s('slam', .9); shake(d < 300 ? 6 : 2); } FX.debris(x, y, 6, [255, 150, 70]); } o.warn = q > 1.1 && q < 1.5; o.k = clamp(k, 0, 1); o.bot = y - 190 + o.k * 190; if (q > 1.48 && q < 1.92) { const h = G.hero; if (Math.abs(h.x - x) < 52 && h.y - h.h < o.bot && h.y > o.bot - 130) h.hurt(1, sgn(h.x - x), { hard: true }); } };
  o.update(0); o.draw = c => { const b = o.bot + (o.warn ? Math.sin(G.time * 70) * 2 : 0), g = lg(c, x - 44, 0, x + 44, 0, '#a3836f', '#584039', '#1c100e'); c.fillStyle = lg(c, x - 12, 0, x + 12, 0, '#7b675d', '#2a1b18'); c.fillRect(x - 12, b - 700, 24, 620); poly(c, [[x - 30, b - 100], [x + 30, b - 100], [x + 46, b - 66], [x + 46, b - 6], [x + 40, b], [x - 40, b], [x - 46, b - 6], [x - 46, b - 66]], g, '#0e0707', 2.5); c.fillStyle = `rgba(255,120,40,${o.warn ? .95 : .4})`; c.fillRect(x - 38, b - 12, 76, 6); for (const q of [-30, 0, 30]) ell(c, x + q, b - 54, 5, 5, '#1c100e', '#b58d74', 1.4); if (o.warn) glow(c, x, b, 80, [255, 120, 40], .7); }; return o;
}
// ---- drawing of gates, veils, phantoms, liquid
function drawGates(c) {
  for (const g of G.gates) {
    const w = g.x1 - g.x0, h = g.y1 - g.y0;
    if (g.veil) { const hor = w > h; c.save(); c.globalAlpha = .85; c.fillStyle = hor ? lg(c, 0, g.y0, 0, g.y1, 'rgba(255,40,50,.1)', 'rgba(200,10,26,.75)', 'rgba(255,40,50,.1)') : lg(c, g.x0 - 8, 0, g.x1 + 8, 0, 'rgba(255,40,50,0)', 'rgba(190,8,24,.85)', 'rgba(255,40,50,0)'); c.fillRect(g.x0 - 8, g.y0, w + 16, h); for (let i = 0; i < 7; i++) { const X = g.x0 + w * (i + .5) / 7, p = []; for (let k = 0; k <= 8; k++) p.push([X + Math.sin(G.time * 2.4 + i * 1.7 + k * .9) * 5, g.y0 + h * k / 8]); line(c, p, i % 2 ? 'rgba(255,110,100,.7)' : 'rgba(110,0,14,.9)', i % 2 ? 1.6 : 4); } glow(c, g.x0 + w / 2, g.y0 + h / 2, h * .8, RED, .45); c.restore(); }
    else if (g.k > .02) { c.save(); c.beginPath(); c.rect(g.x0 - 10, g.y0, w + 20, h); c.clip(); if (w > h) { for (let i = 0; i < w / 16; i++) ribbon(c, [[g.x0 + i * 16, g.y0 + 6 + i % 2 * 8], [g.x0 + i * 16 + 18, g.y0 + 18], [g.x0 + i * 16 + 40, g.y0 + 10 + i % 3 * 8]], () => 6 * g.k, '#33241f', '#0b0606', 1.4); } else { const off = -(1 - g.k) * h; ThingArt.gate(c, g, w, h); if (g.flag === 'boss_unborn') drawEye(c, g.x0 + w / 2, g.y0 + off + h * .45, 24, { lid: .95, a: .2 }); } c.restore(); }
  }
}
function drawPhantoms(c) {
  for (const [x, y, w] of G.room.def.V || []) { const a = G.gaze, X = x * T, Y = y * T, W = w * T; if (a > .03) { c.save(); c.globalAlpha = a; const p = []; for (let i = 0; i <= 8; i++) p.push([X + W * i / 8, Y + 5 + Math.sin(G.time * 3 + i) * 1.4]); ribbon(c, p, t => 8 * Math.pow(Math.sin(clamp(t * .92 + .04, 0, 1) * PI), .35), lg(c, 0, Y - 4, 0, Y + 14, '#ff8078', '#a50d1d', '#3c020a'), '#1c0207', 1.5); for (let i = 0; i < 5; i++) line(c, [[X + W * (i + .5) / 5, Y + 10], [X + W * (i + .5) / 5 + Math.sin(G.time * 2 + i) * 4, Y + 34]], 'rgba(255,60,60,.6)', 2); glow(c, X + W / 2, Y + 4, W * .7, RED, .45); c.restore(); } else if (Math.random() < .07) FX.add({ k: 'mote', x: X + rnd(W), y: Y + rnd(8), vx: 0, vy: -14, life: .9, s: 1.5, col: RED }); }
  for (const w of G.room.art.walls) { c.globalAlpha = 1 - G.gaze * .86; c.drawImage(w.cv, w.x, w.y, w.w, w.h); c.globalAlpha = 1; }
}
const LIQUID = { cathedral: ['rgba(12,52,82,.72)', 'rgba(3,12,28,.96)', [130, 230, 250]], foundry: ['rgba(255,140,30,.95)', 'rgba(120,20,4,.98)', [255, 190, 90]], depths: ['rgba(170,12,30,.88)', 'rgba(44,0,10,.97)', [255, 90, 90]],
  lycoris: ['rgba(120,70,190,.8)', 'rgba(24,8,56,.97)', [214, 170, 255]], weald: ['rgba(96,104,124,.86)', 'rgba(22,22,36,.97)', [220, 226, 240]], town: ['rgba(96,72,92,.86)', 'rgba(26,14,28,.97)', [255, 210, 170]], castle: ['rgba(196,186,206,.86)', 'rgba(70,58,86,.97)', [255, 255, 255]], keep: ['rgba(92,92,124,.86)', 'rgba(20,18,38,.97)', [200, 204, 240]], black: ['rgba(120,14,24,.88)', 'rgba(30,0,8,.97)', [255, 100, 90]], crypt: ['rgba(150,146,170,.84)', 'rgba(42,36,60,.97)', [240, 240, 255]] };
var drawLiquid;

// ---- people
