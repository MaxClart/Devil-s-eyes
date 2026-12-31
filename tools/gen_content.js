'use strict';
// Second half of the generator: fills the proven room shells with enemies, shrines, people, secrets and treasure,
// proves every room again with the physics checker, and writes js/kingdomdata.js.
const fs = require('fs'), path = require('path');
const K = require('./gen_kingdom.js'), { check, Sim, T, gridOf } = require('./ksim.js');
const { rooms, links, built, serialize, rnd, R, RI, pick, chance, shuffle, PX, PY } = K;
const byId = Object.fromEntries(rooms.map(r => [r.id, r]));
// ---------- names
const NAMES = {
  o: [['Bone', 'Candle', 'Ash', 'Pale', 'Hollow', 'Quiet', 'Salt', 'Wax'], ['Gallery', 'Stair', 'Vault', 'Walk', 'Cloister', 'Niche', 'Passage', 'Ossuary', 'Chapel']],
  u: [['Lamplit', 'Sunken', 'Tanner\'s', 'Mason\'s', 'Chandler\'s', 'Drowned', 'Old', 'Widow\'s', 'Cooper\'s'], ['Row', 'Lane', 'Market', 'Cistern', 'Rooftops', 'Square', 'Alley', 'Terrace', 'Arcade', 'Stair']],
  c: [['Gilded', 'Iron', 'Banner', 'Marble', 'Oathsworn', 'Vaulted', 'Candled', 'Broken', 'Heraldic'], ['Hall', 'Gallery', 'Barbican', 'Armoury', 'Chapterhouse', 'Landing', 'Keep', 'Cloister', 'Undercroft']],
  r: [['Windward', 'Cracked', 'Ivory', 'Beacon', 'Sentinel', 'Crow\'s', 'Falling', 'Eastern', 'Cold'], ['Rampart', 'Parapet', 'Bridge', 'Turret', 'Battlement', 'Walk', 'Span', 'Watch', 'Stair']],
  d: [['Glimmering', 'Blind', 'Echoing', 'Mossed', 'Deep', 'Crystalline', 'Weeping', 'Old', 'Hushed'], ['Cavern', 'Hollow', 'Gallery', 'Sump', 'Grotto', 'Shaft', 'Drop', 'Vein', 'Roots']],
  t: [['Gilt', 'Veiled', 'Incense', 'First', 'Pilgrim\'s', 'Reliquary', 'Silent', 'Votive', 'Hallowed'], ['Nave', 'Steps', 'Chapel', 'Sanctum', 'Colonnade', 'Altar', 'Aisle', 'Court', 'Choir']],
};
const used = new Set(); const nameOf = rm => { if (rm.kind === 'start') return 'The First Crypt'; for (let i = 0; i < 40; i++) { const n = pick(NAMES[rm.d][0]) + ' ' + pick(NAMES[rm.d][1]); if (!used.has(n)) { used.add(n); return n; } } return pick(NAMES[rm.d][0]) + ' ' + pick(NAMES[rm.d][1]) + ' ' + RI(2, 9); };
const SPECIALNAME = { osmund: "The Warden's Bell", brannoch: 'The Last Scaffold', ossarach: 'The Gilded Reliquary', regent: 'The Throne Beneath the Sky', exit: 'The Gate of Departure', leadin: 'The Oath Stair' };
// ---------- enemy pools
const POOL = { o: ['shroud', 'wraith', 'guard', 'bonepicker', 'bonepicker', 'shroud'], u: ['mason', 'lampbearer', 'gargoyle', 'guard', 'scrivener', 'mason'], c: ['sentry', 'crossbow', 'scrivener', 'gargoyle', 'sentry', 'guard'], r: ['gargoyle', 'crossbow', 'sentry', 'wraith', 'gargoyle'], d: ['delver', 'crystalbat', 'bonepicker', 'delver', 'crystalbat', 'sentry'], t: ['sentry', 'scrivener', 'gargoyle', 'crossbow', 'wraith', 'sentry'] };
const FLY = new Set(['wraith', 'crystalbat', 'scrivener', 'gargoyle']);
// ---------- graph distance from the start
const adj = new Map(rooms.map(r => [r.id, []])); for (const l of links) { adj.get(l.a.id).push(l.b); adj.get(l.b.id).push(l.a); }
const dist = new Map([[byId.gv_start.id, 0]]); { const q = [byId.gv_start]; while (q.length) { const r = q.shift(); for (const n of adj.get(r.id)) if (!dist.has(n.id)) { dist.set(n.id, dist.get(r.id) + 1); q.push(n); } } }
const maxd = Math.max(...dist.values());
// ---------- door tables
for (const rm of rooms) { rm.X = {}; for (const d of rm.doors) { let to; if (d.start) to = 'c1.b'; else if (d.vesper) to = 'v1.a'; else to = d.other.room.id + '.' + d.other.k; rm.X[d.k] = [d.side, d.p, to, ...(d.land || [])]; } }
// ---------- per room defs
const defs = {}, treasure = [], chambers = [], lores = [], flat = {};
let flagN = 0;
const defOf = (rm, G) => { const s = serialize(G); const def = { name: rm.kind in SPECIALNAME ? SPECIALNAME[rm.kind] : nameOf(rm), b: rm.b, w: rm.w, h: rm.h, S: s.S, P: s.P, K: s.K, V: s.V, I: s.I, X: rm.X, F: [], O: [], secretExits: rm.secretExits }; return def; };
const okDef = (rm, def, spots = [], secret = []) => check(def, spots, secret).ok;
const groundNodes = (G, nodes) => { const out = []; for (const k of nodes) { const x = k % G.w, y = Math.floor(k / G.w); if (G.g[y * G.w + x] === 1 || G.g[y * G.w + x] === 6) continue; if (G.g[y * G.w + x] !== 1 && G.g[(y) * G.w + x] === 1) continue; out.push([x, y]); } return out; };
const solidBelow = (G, x, y) => G.g[y * G.w + x] === 1;
const isFlat = (G, x, y, n = 2) => { for (let i = -n; i <= n; i++) { if (!solidBelow(G, x + i, y) || G.g[(y - 1) * G.w + x + i] !== 0 || G.g[(y - 2) * G.w + x + i] !== 0) return false; } return true; };
// secret ways from loop links
for (const l of links) {
  if (l.secret) { const d = l.dA, rm = d.room; rm.secretExits = rm.secretExits || []; rm.secretExits.push(d.k); const G = built.get(rm.id); d.secretWall = d.side === 'L' ? [2, d.p, 2, 4] : d.side === 'R' ? [rm.w - 4, d.p, 2, 4] : null; if (!d.secretWall) { l.secret = 0; rm.secretExits.pop(); } else G.put(...d.secretWall.slice(0, 2), d.secretWall[2], d.secretWall[3], 6); }
  if (l.lever) { const d = l.dB; if (d.side === 'T' || d.side === 'B') { l.lever = 0; continue; } const F = 'kl' + (++flagN); d.gate = [d.side === 'L' ? 2 : d.room.w - 3, d.p, 1, 4, F]; d.flag = F; l.lf = F; }
}
const secretRooms = new Set(links.filter(l => l.secret).map(l => l.dA.room.id));
for (const rm of rooms) {
  const G = built.get(rm.id); rm.secretExits = rm.secretExits || [];
  const h = rm.h, w = rm.w, y0 = h - 3; let def = defOf(rm, G);
  let c = check(def); if (!c.ok) { console.error('FAIL', rm.id, c.problems.slice(0, 3)); process.exit(1); }
  const nodes = c.nodes, ground = []; for (const k of nodes) { const x = k % w, y = Math.floor(k / w); if (G.g[y * w + x] === 1 || G.g[y * w + x] === 2) ground.push([x, y]); }
  const nodeOk = ([x, y]) => G.g[y * w + x] !== 3 && G.g[(y - 1) * w + x] !== 3; // not a spike tile
  // nodes here are standable tiles (the feet row = the ground tile itself)
  const stand = [...nodes].map(k => [k % w, Math.floor(k / w)]).filter(([x, y]) => solidBelow(G, x, y));
  const fl = stand.filter(([x, y]) => isFlat(G, x, y, 2) && x > 7 && x < w - 8);
  rm.stand = stand; rm.flat = fl; defs[rm.id] = def; rm.G = G;
}
// ---------- add galleries and secret chambers (kept only when still provably fine)
for (const rm of rooms) {
  if (['osmund', 'brannoch', 'ossarach', 'regent', 'exit', 'leadin'].includes(rm.kind)) continue;
  const G = rm.G, w = rm.w, h = rm.h, y0 = h - 3, anchor = [3, 0];
  const first = rm.doors[0], from = G.portNode(first);
  const ng = rm.gw * rm.gh >= 2 ? RI(1, 3) : (chance(.55) ? 1 : 0);
  for (let i = 0; i < ng; i++) {
    for (let t = 0; t < 6; t++) {
      const tx = RI(8, w - 9), ty = RI(7, Math.max(8, y0 - 7)); const save = G.g.slice(); if (!G.free(tx - 2, ty - 3, 6, 4)) continue; G.put(tx - 2, ty, 5, 1, 2);
      if (G.join(from, [tx, ty], 40)) { const def = defOf(rm, G); if (check(def).ok) { treasure.push({ room: rm.id, x: tx, y: ty, sec: 0 }); break; } } G.g = save;
    }
  }
  if (chance(.28)) { // sealed chamber behind a false wall, found with the Gaze
    for (let t = 0; t < 8; t++) {
      const [x, y] = pick(rm.stand.length ? rm.stand : [[10, y0]]); if (y !== y0 || x < 8 || x > w - 20) continue; if (!G.free(x, y - 4, 9, 4)) continue; let ok = true; for (let i = 0; i < 9; i++) if (G.g[y * w + x + i] !== 1) ok = false; if (!ok) continue;
      const save = G.g.slice(); G.put(x, y - 4, 9, 1, 1); G.put(x + 8, y - 3, 1, 3, 1); G.put(x, y - 3, 2, 3, 6);
      const def = defOf(rm, G), spot = [x + 4, y, 'chamber']; const r = check(def, [], [spot]); if (r.ok) { chambers.push({ room: rm.id, x: x + 4, y }); break; } G.g = save;
    }
  }
}
// ---------- final defs and contents
const hasShrine = new Set(), shrineRooms = [];
const place = (rm, t, x, y, d) => { const def = defs[rm.id]; def.O.push(d === undefined ? [t, x, y] : [t, x, y, d]); };
for (const rm of rooms) { defs[rm.id] = defOf(rm, rm.G); const c = check(defs[rm.id]); if (!c.ok) { console.error('FAIL final', rm.id, c.problems.slice(0, 3)); process.exit(1); } rm.stand = [...c.nodes].map(k => [k % rm.w, Math.floor(k / rm.w)]).filter(([x, y]) => solidBelow(rm.G, x, y)); rm.flat = rm.stand.filter(([x, y]) => isFlat(rm.G, x, y, 2) && x > 7 && x < rm.w - 8); }
// bosses
const bossAt = { osmund: 'osmund', brannoch: 'brannoch', ossarach: 'ossarach', regent: 'regent' };
for (const rm of rooms) if (bossAt[rm.kind]) { const y0 = rm.h - 3; place(rm, 'boss', rm.w - 12, y0, bossAt[rm.kind]); defs[rm.id].arena = 1; }
// shrines: every room within 5 steps of one
const cover = new Map(); const shrineAt = r => { shrineRooms.push(r); const q = [[r, 0]], seen = new Set([r.id]); while (q.length) { const [a, d] = q.shift(); cover.set(a.id, Math.min(cover.get(a.id) ?? 99, d)); if (d >= 5) continue; for (const n of adj.get(a.id)) if (!seen.has(n.id)) { seen.add(n.id); q.push([n, d + 1]); } } };
const canShrine = r => r.flat.length > 3 && !['osmund', 'brannoch', 'ossarach', 'regent', 'exit', 'leadin'].includes(r.kind);
shrineAt(byId.gv_start);
for (const r of shuffle([...rooms].sort((a, b) => dist.get(a.id) - dist.get(b.id)).filter(canShrine).slice())) { /* ordered below */ }
for (const r of [...rooms].sort((a, b) => dist.get(a.id) - dist.get(b.id))) { if (!canShrine(r)) continue; if ((cover.get(r.id) ?? 99) > 4 && chance(.9) || (cover.get(r.id) ?? 99) > 5) shrineAt(r); }
for (const r of shrineRooms) { const [x, y] = pick(r.flat.filter(([x]) => x > 10)); place(r, 'shrine', x, y); r.hasShrine = 1; r.used = [x]; }
// treasure and collectibles
const spots = shuffle(treasure.slice()), chs = shuffle(chambers.slice());
const take = (list, n) => { const r = []; for (let i = 0; i < n && list.length; i++) r.push(list.pop()); return r; };
// valuable things in chambers first
const valuable = ['verse', 'vessel', 'vessel', 'vessel', 'vessel', 'vial', 'vial', 'vial', 'relic:lampwick', 'relic:gravepin', 'relic:hollowbell', 'trowel'];
const sps = chs.concat(spots); let si = 0;
for (const v of valuable) { const s = sps[si++]; if (!s) { console.error('not enough spots for', v); process.exit(1); } const rm = byId[s.room]; if (v.startsWith('relic:')) place(rm, 'relic', s.x, s.y, v.slice(6)); else if (v === 'verse') place(rm, 'verse', s.x, s.y, 1); else place(rm, v, s.x, s.y); rm.used = (rm.used || []).concat([s.x]); }
const cols = []; for (let i = 1; i <= 7; i++) cols.push(['bell', i]); for (let i = 1; i <= 12; i++) cols.push(['page', i]); for (let i = 1; i <= 5; i++) cols.push(['stone', i]);
for (const [t, n] of cols) { const s = sps[si++]; if (!s) { console.error('not enough spots for', t, n); process.exit(1); } const rm = byId[s.room]; place(rm, t, s.x, s.y, n); rm.used = (rm.used || []).concat([s.x]); }
for (; si < sps.length; si++) { const s = sps[si]; place(byId[s.room], 'tears', s.x, s.y, 40 + RI(0, 5) * 20); }
// people
const npcFor = { wick: r => false };
const placeNpc = (rm, id) => { const spot = rm.flat.filter(([x]) => !(rm.used || []).some(u => Math.abs(u - x) < 6)); const [x, y] = pick(spot.length ? spot : rm.flat); place(rm, 'npc', x, y, id); rm.used = (rm.used || []).concat([x]); };
{
  const near = rooms.filter(r => dist.get(r.id) >= 1 && dist.get(r.id) <= 3 && r.flat.length && r.d === 'o' && !r.kind.match(/osmund/));
  placeNpc(byId.gv_start, 'wick');
  const pickRoom = (d, minD) => shuffle(rooms.filter(r => r.d === d && r.flat.length > 6 && !['osmund', 'brannoch', 'ossarach', 'regent', 'exit', 'leadin', 'start'].includes(r.kind) && dist.get(r.id) >= minD)).sort((a, b) => 0)[0];
  placeNpc(pickRoom('u', 5), 'tamsin'); placeNpc(pickRoom('c', 7), 'pell'); placeNpc(pickRoom('u', 6), 'maude'); placeNpc(pickRoom('t', 8), 'ilvane'); placeNpc(byId[rooms.find(r => r.kind === 'leadin').id], 'aldous');
}
// lore tablets
{ const cand = shuffle(rooms.filter(r => r.flat.length > 4 && !['osmund', 'brannoch', 'ossarach', 'regent'].includes(r.kind))); let n = 0; for (const r of cand) { if (n >= 40) break; const [x, y] = pick(r.flat); if ((r.used || []).some(u => Math.abs(u - x) < 5)) continue; place(r, 'lore', x, y, 'k' + String(++n).padStart(2, '0')); r.used = (r.used || []).concat([x]); } console.log('lore tablets', n); }
// shortcuts: lever + gate
for (const l of links) if (l.lever) {
  const d = l.dB, rm = d.room; defs[rm.id].gate = (defs[rm.id].gate || []).concat([d.gate]);
  const sp = rm.flat.filter(([x]) => !(rm.used || []).some(u => Math.abs(u - x) < 4)); if (!sp.length) { defs[rm.id].gate.pop(); continue; }
  const [x, y] = pick(sp); place(rm, 'kslever', x, y, d.flag); rm.used = (rm.used || []).concat([x]);
}
// the main gate: sigils. The Oath Stair's right door
{ const rm = rooms.find(r => r.kind === 'leadin'); const d = rm.doors.find(d => d.link && d.link.sigil); defs[rm.id].gate = (defs[rm.id].gate || []).concat([[d.side === 'L' ? 2 : rm.w - 3, d.p, 1, 4, 'sigils']]); }
// enemies
for (const rm of rooms) {
  if (['osmund', 'brannoch', 'ossarach', 'regent', 'exit', 'start'].includes(rm.kind)) { if (rm.kind === 'start') defs[rm.id].F.push(['shroud', rm.w - 12, rm.h - 3]); continue; }
  const diff = .7 + dist.get(rm.id) / maxd * .8, cells = rm.gw * rm.gh, n = Math.max(1, Math.min(9, Math.round(cells * (rm.kind === 'leadin' ? 2.5 : 1.7) * diff * R(.7, 1.3))));
  const ent = rm.doors.map(d => d.side === 'L' ? 3 : d.side === 'R' ? rm.w - 4 : d.p), st = rm.stand.filter(([x, y]) => ent.every(e => Math.abs(e - x) > 7) && !(rm.used || []).some(u => Math.abs(u - x) < 3));
  const sorted = shuffle(st.slice()), pool = POOL[rm.d];
  for (let i = 0; i < n && i < sorted.length; i++) { const [x, y] = sorted[i]; const t = pick(pool); defs[rm.id].F.push([t, x, y]); }
}
// room-level extras: the Lake exit marker
defs[rooms.find(r => r.x0 === 19 && r.y0 === 8).id].lakeExit = 1;
// ---------- write
const OX = byId.gv_start.x0 * PX - 48, OY = byId.gv_start.y0 * PY + 6; const KPOS = { c1: [0, 0] };
for (const rm of rooms) KPOS[rm.id] = [rm.x0 * PX - OX, rm.y0 * PY - OY];
const outRooms = {}; for (const rm of rooms) { const d = defs[rm.id]; delete d.secretExits; if (!d.gate || !d.gate.length) delete d.gate; if (!d.I.length) delete d.I; if (!d.V.length) delete d.V; if (!d.K.length) delete d.K; if (!d.P.length) delete d.P; if (!d.S.length) delete d.S; if (!d.F.length) delete d.F; d.O = d.O || []; outRooms[rm.id] = d; }
const total = { rooms: rooms.length, foes: rooms.reduce((s, r) => s + (defs[r.id].F || []).length, 0), shrines: shrineRooms.length, treasure: treasure.length, chambers: chambers.length, levers: links.filter(l => l.lever).length, secrets: links.filter(l => l.secret).length };
const text = `'use strict';\n// GENERATED by tools/gen_kingdom.js + tools/gen_content.js (seed ${process.env.SEED || 20261222}). Do not edit by hand: rerun the generator.\n// Zone 1, the Forgotten Kingdom of Aurelith: ${total.rooms} rooms. Units are tiles.\nconst KROOMS = ${JSON.stringify(outRooms)};\nconst KPOS = ${JSON.stringify(KPOS)};\nconst KMETA = ${JSON.stringify({ exit: rooms.find(r => r.kind === 'exit').id, regent: 'rp_regent', start: 'gv_start', lake: rooms.find(r => r.x0 === 19 && r.y0 === 8).id, ...total })};\n`;
fs.writeFileSync(path.join(__dirname, '..', 'js', 'kingdomdata.js'), text);
console.log(JSON.stringify(total), 'bytes', text.length);
