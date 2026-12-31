'use strict';
// Generates js/kingdomdata.js: every room of Zone 1, the Forgotten Kingdom of Aurelith.
//   node tools/gen_kingdom.js          (SEED=n for another kingdom)
// The macro map (districts, boss cells, links) is authored here; room interiors are grown and then PROVED traversable
// with the physics checker in ksim.js before they are written. Nothing is written if a room fails.
const fs = require('fs'), path = require('path');
const { Sim, gridOf, check, entryOf, exitHit, T } = require('./ksim.js');
const SEED = +process.env.SEED || 20261222;
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = mul(SEED), R = (a, b) => b === undefined ? rnd() * a : a + rnd() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1)), pick = a => a[Math.floor(rnd() * a.length)], chance = p => rnd() < p, shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ============================ the macro map ============================
const GW = 20, GH = 9, PX = 42, PY = 26, HP = 17, VP = 18;
// [district, x0, y0, x1, y1]  r ramparts (top), c the citadel, t the temple, u the undervault, o the ossuary (start), d the hollow deep
const REG = [['r', 2, 0, 17, 0], ['c', 3, 1, 14, 3], ['t', 15, 1, 19, 5], ['u', 4, 4, 14, 6], ['o', 0, 4, 3, 8], ['o', 4, 7, 7, 8], ['d', 8, 7, 19, 8], ['d', 15, 6, 19, 6]];
const DIST = { o: { b: 'crypt', pre: 'gv', merge: .12 }, u: { b: 'under', pre: 'uv', merge: .2 }, c: { b: 'keep', pre: 'ct', merge: .26 }, r: { b: 'rampart', pre: 'rp', merge: .3 }, d: { b: 'cavern', pre: 'dp', merge: .32 }, t: { b: 'temple', pre: 'tm', merge: .2 } };
const SPECIAL = { start: [0, 7], osmund: [3, 4], brannoch: [14, 6], ossarach: [19, 2], arenaA: [15, 0], arenaB: [16, 0], exit: [17, 0], leadin: [14, 0] };
const cellD = [...Array(GH)].map(() => Array(GW).fill(null));
for (const [d, x0, y0, x1, y1] of REG) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) cellD[y][x] = d;
const specAt = (x, y) => Object.entries(SPECIAL).find(([k, [a, b]]) => a === x && b === y)?.[0];

// ---- rooms from cells
const rooms = [], roomOf = [...Array(GH)].map(() => Array(GW).fill(null)), counters = {};
const mk = (x0, y0, gw, gh, kind) => {
  const d = cellD[y0][x0], D = DIST[d], n = counters[d] = (counters[d] || 0) + 1;
  const rm = { id: kind === 'osmund' ? 'c4' : kind === 'start' ? 'gv_start' : kind === 'exit' ? 'rp_exit' : kind === 'leadin' ? 'ct_leadin' : D.pre + String(n).padStart(2, '0'), x0, y0, gw, gh, d, b: D.b, kind: kind || 'room', w: gw * PX - 2, h: gh * PY - 2, doors: [], links: [] };
  rooms.push(rm); for (let y = y0; y < y0 + gh; y++) for (let x = x0; x < x0 + gw; x++) roomOf[y][x] = rm; return rm;
};
for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
  if (!cellD[y][x] || roomOf[y][x]) continue; const sp = specAt(x, y);
  if (sp === 'arenaA') { const rm = mk(x, y, 2, 1, 'regent'); continue; }
  if (sp === 'arenaB') continue;
  if (sp) { mk(x, y, 1, 1, sp); continue; }
  const d = cellD[y][x], free = (xx, yy) => xx < GW && yy < GH && cellD[yy][xx] === d && !roomOf[yy][xx] && !specAt(xx, yy);
  let gw = 1, gh = 1;
  if (chance(DIST[d].merge)) {
    const h = free(x + 1, y), v = free(x, y + 1), o = d === 'r' ? 'h' : h && v ? (chance(.5) ? 'h' : 'v') : h ? 'h' : v ? 'v' : '';
    if (o === 'h') { gw = 2; if (d === 'r' && free(x + 2, y) && chance(.3)) gw = 3; } else if (o === 'v') gh = 2;
    if ((d === 'c' || d === 'd') && h && v && free(x + 1, y + 1) && chance(.3)) { gw = 2; gh = 2; }
  }
  mk(x, y, gw, gh);
}
// (the regent's room and its neighbours are rooms 1 cell tall, set up above)
const regent = rooms.find(r => r.kind === 'regent'); regent.id = 'rp_regent'; regent.w = 2 * PX - 2;
const byKind = k => rooms.find(r => r.kind === k);

// ---- links
const contacts = new Map(); // "a|b" -> [{type, cx, cy}]
const keyOf = (a, b) => a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id;
for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
  const a = roomOf[y][x]; if (!a) continue;
  for (const [dx, dy, t] of [[1, 0, 'H'], [0, 1, 'V']]) { const b = x + dx < GW && y + dy < GH ? roomOf[y + dy][x + dx] : null; if (!b || b === a) continue; const k = keyOf(a, b); if (!contacts.has(k)) contacts.set(k, { a, b, list: [] }); contacts.get(k).list.push({ t, x, y }); }
}
const links = [], have = new Set(), deg = new Map(rooms.map(r => [r.id, 0]));
const connect = (a, b, extra = {}) => { const c = contacts.get(keyOf(a, b)); if (!c || have.has(keyOf(a, b))) return null; const ct = pick(c.list); const l = { ...extra, a, b, ct }; have.add(keyOf(a, b)); links.push(l); deg.set(a.id, deg.get(a.id) + 1); deg.set(b.id, deg.get(b.id) + 1); return l; };
const leafK = new Set(['osmund', 'brannoch', 'ossarach']), fixedK = new Set(['regent', 'exit', 'leadin']);
const core = rooms.filter(r => !leafK.has(r.kind) && r.kind !== 'regent' && r.kind !== 'exit');
{ // spanning tree over the core, same-district edges favoured
  const par = new Map(core.map(r => [r.id, r.id])), find = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  const E = []; for (const c of contacts.values()) if (core.includes(c.a) && core.includes(c.b)) E.push({ c, w: rnd() + (c.a.d === c.b.d ? 0 : .42) });
  E.sort((p, q) => p.w - q.w); for (const e of E) { const a = find(e.c.a.id), b = find(e.c.b.id); if (a === b) continue; par.set(a, b); connect(e.c.a, e.c.b, { tree: 1 }); }
  // loops, hidden ways and shortcuts
  for (const e of shuffle(E.slice())) { const a = e.c.a, b = e.c.b; if (have.has(keyOf(a, b)) || deg.get(a.id) >= 4 || deg.get(b.id) >= 4) continue; if (!chance(a.d === b.d ? .3 : .5)) continue; const r = rnd(); connect(a, b, r < .3 ? { lever: 1 } : r < .5 ? { secret: 1 } : {}); }
}
for (const k of leafK) { // arenas hang off one room of their own district
  const a = byKind(k); const cand = [...contacts.values()].filter(c => (c.a === a || c.b === a) && core.includes(c.a === a ? c.b : c.a) && !leafK.has((c.a === a ? c.b : c.a).kind)); const c = cand.sort((p, q) => (p.a.d === p.b.d ? 0 : 1) - (q.a.d === q.b.d ? 0 : 1) || deg.get((p.a === a ? p.b : p.a).id) - deg.get((q.a === a ? q.b : q.a).id))[0]; connect(c.a === a ? c.b : c.a, a, { tree: 1, arena: k });
}
connect(byKind('leadin'), regent, { tree: 1, sigil: 1 }); connect(regent, byKind('exit'), { tree: 1, boss: 1 });
// the lead-in must be fed from the citadel only by its neighbours; make sure it is attached
if (!deg.get(byKind('leadin').id) || deg.get(byKind('leadin').id) < 2) throw new Error('leadin not attached');

// ============================ doors ============================
const exitLetters = 'abcdefghij';
for (const l of links) {
  const A = l.a, B = l.b, ct = l.ct; let sa, sb, pa, pb;
  if (ct.t === 'H') { const L = roomOf[ct.y][ct.x], Rr = roomOf[ct.y][ct.x + 1]; l.L = L; l.Rm = Rr; const ya = ct.y; l.dA = { room: L, side: 'R', p: (ya - L.y0) * PY + HP }; l.dB = { room: Rr, side: 'L', p: (ya - Rr.y0) * PY + HP }; }
  else { const U = roomOf[ct.y][ct.x], D = roomOf[ct.y + 1][ct.x]; l.dA = { room: U, side: 'B', p: (ct.x - U.x0) * PX + VP }; l.dB = { room: D, side: 'T', p: (ct.x - D.x0) * PX + VP }; }
  for (const d of [l.dA, l.dB]) { d.k = exitLetters[d.room.doors.length]; d.room.doors.push(d); d.link = l; }
  l.dA.other = l.dB; l.dB.other = l.dA;
}
// start door to the white coffin
const start = byKind('start'); { const d = { room: start, side: 'L', p: HP, k: exitLetters[start.doors.length], start: 1 }; start.doors.push(d); }
{ const ex = byKind('exit'); const d = { room: ex, side: 'R', p: HP, k: exitLetters[ex.doors.length], vesper: 1 }; ex.doors.push(d); }

// ============================ rooms ============================
class Gen {
  constructor(rm, att) {
    this.rm = rm; this.w = rm.w; this.h = rm.h; this.y0 = rm.h - 3; this.att = att; const { w, h } = this; this.g = new Uint8Array(w * h); this.res = new Uint8Array(w * h); this.flat = new Uint8Array(w); this.treasure = []; this.chambers = []; this.gal = [];
    const put = (x, y, ww, hh, v) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (i >= 0 && j >= 0 && i < w && j < h) this.g[j * w + i] = v; };
    this.put = put; put(0, 0, w, 2, 1); put(0, 0, 2, h, 1); put(w - 2, 0, 2, h, 1); put(0, h - 3, w, 3, 1);
    this.X = {}; for (const d of rm.doors) this.X[d.k] = d;
    this.sills = []; for (const d of rm.doors) {
      if (d.side === 'L') { put(0, d.p, 2, 4, 0); this.rsv(2, d.p - 1, 5, 5); this.sills.push({ x: 3, y: d.p + 4, d }); this.flatten(2, 7); }
      if (d.side === 'R') { put(w - 2, d.p, 2, 4, 0); this.rsv(w - 7, d.p - 1, 5, 5); this.sills.push({ x: w - 4, y: d.p + 4, d }); this.flatten(w - 8, w - 2); }
      if (d.side === 'T') { put(d.p, 0, 4, 2, 0); this.rsv(d.p, 2, 4, 3); d.top = 5; }
      if (d.side === 'B') { put(d.p, h - 3, 4, 3, 0); this.rsv(d.p, h - 12, 4, 9); this.flatten(d.p - 4, d.p + 8); d.land = [d.p - 2 >= 4 ? d.p - 2 : d.p + 5, h - 3]; this.rsv(d.land[0] - 1, h - 7, 3, 4); }
    }
  }
  rsv(x, y, ww, hh) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.res[j * this.w + i] = 1; }
  flatten(a, b) { for (let x = Math.max(0, a); x < Math.min(this.w, b); x++) this.flat[x] = 1; }
  free(x, y, ww, hh) { if (x < 2 || y < 2 || x + ww > this.w - 2 || y + hh > this.h - 3) return false; for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) { const k = j * this.w + i; if (this.g[k] || this.res[k]) return false; } return true; }
  fill(x, y, ww, hh, v) { if (!this.free(x, y, ww, hh)) return false; this.put(x, y, ww, hh, v); return true; }
  // ground profile: top row of the ground in each column
  profile(kind) {
    const { w, y0 } = this, gr = new Array(w).fill(y0), W = w - 4;
    const fl = x => this.flat[x];
    if (kind === 'steps') { let x = 6, hgt = 0; while (x < w - 6) { const L = RI(4, 9); hgt = Math.max(0, Math.min(3, hgt + pick([-2, -1, 1, 1, 2]))); for (let i = 0; i < L && x < w - 6; i++, x++) if (!fl(x)) gr[x] = y0 - hgt; } }
    else if (kind === 'dais') { const c = RI(Math.floor(w * .35), Math.floor(w * .65)), L = RI(5, 8), H = RI(2, 3); for (let x = c - L; x <= c + L; x++) { const d = Math.abs(x - c), s = d > L - 2 ? Math.max(0, H - (d - (L - 2)) * 1) : H; if (!fl(x)) gr[x] = y0 - Math.max(0, Math.min(H, s)); } }
    else if (kind === 'trench') { const c = RI(Math.floor(w * .35), Math.floor(w * .65)), tw = RI(5, 7), H = 3; for (let x = c - tw / 2 - 6 | 0; x <= c + tw / 2 + 6; x++) { if (x < 2 || x >= w - 2) continue; const inside = Math.abs(x - c) <= tw / 2; if (!fl(x)) gr[x] = inside ? y0 : y0 - H; } this.trench = [c - tw / 2 | 0, tw]; }
    else if (kind === 'noise') { let v = 0; for (let x = 4; x < w - 4; x++) { v += pick([-1, 0, 0, 1]); v = Math.max(0, Math.min(5, v)); if (!fl(x)) gr[x] = y0 - v; else v = Math.max(0, v - 1); } }
    else if (kind === 'roofs') { let x = 7; while (x < w - 12) { const bw = RI(5, 9), bh = RI(2, 4), gap = RI(2, 4); for (let i = 0; i < bw; i++) if (!fl(x + i)) gr[x + i] = y0 - bh; x += bw + gap; } }
    else if (kind === 'crenel') { for (let x = 8; x < w - 9; x += RI(6, 9)) { const ww = RI(1, 2); for (let i = 0; i < ww; i++) if (!fl(x + i)) gr[x + i] = y0 - 1; } if (chance(.5)) { const t = RI(12, w - 18), tw = 5, th = RI(4, 6); for (let i = 0; i < tw; i++) if (!fl(t + i)) gr[t + i] = y0 - th; for (let i = 1; i <= th - 1; i += 3) for (let j = 0; j < 3; j++) { if (!fl(t - 3 - j) && i === 1) gr[t - 3 - j] = y0 - 1; } } }
    for (let x = 2; x < w - 2; x++) if (gr[x] < y0) { this.put(x, gr[x], 1, y0 - gr[x], 1); }
    this.gr = gr;
    if (this.trench) { const [a, tw] = this.trench; this.put(a, y0 - 1, tw + 1, 1, 3); this.spikes = true; }
  }
  hang(kind) { // things hanging from the ceiling
    const { w } = this, n = RI(1, Math.max(2, w / 14 | 0));
    for (let i = 0; i < n; i++) { const x = RI(8, w - 14), ww = kind === 'cavern' ? RI(1, 3) : RI(3, 8), dd = kind === 'cavern' ? RI(2, 6) : RI(1, 3); let ok = true; for (let q = x; q < x + ww; q++) if ((this.gr[q] ?? 99) - (2 + dd) < 9) ok = false; if (ok) this.fill(x, 2, ww, dd, 1); }
  }
  // grow platforms until `to` (node [x,y]) is reachable from `from`. Returns true on success
  join(from, to, tries = 60) {
    const { w, h } = this;
    for (let it = 0; it < tries; it++) {
      const S = Sim(w, h, this.g), r = S.reach([from]); if (r.nodes.has(to[1] * w + to[0])) return true;
      const nodes = [...r.nodes].map(k => [k % w, Math.floor(k / w)]); shuffle(nodes); let best = null, bd = 1e9;
      for (const [nx, ny] of nodes.slice(0, 160)) for (let t = 0; t < 4; t++) {
        const dx = RI(-7, 7), dy = RI(-3, 3), ww = RI(3, 6), px = nx + dx - (ww >> 1), py = ny - dy; if (Math.abs(dx) < 2 && dy === 0) continue;
        if (py - 3 < 2 || py + 2 > this.h - 4) continue; if (!this.free(px, py - 3, ww, 4)) continue; const d = Math.abs(px + ww / 2 - to[0]) + Math.abs(py - to[1]) * 1.4 + R(2); if (d < bd) { bd = d; best = [px, py, ww]; }
      }
      if (!best) continue; const [px, py, ww] = best, slab = chance(.4) && this.free(px, py, ww, 2) && py + 2 < this.h - 3;
      const save = this.g.slice(); if (slab) this.put(px, py, ww, 2, 1); else this.put(px, py, ww, 1, 2);
      const S2 = Sim(w, h, this.g), r2 = S2.reach([from]); if (!r2.nodes.has(py * w + px + (ww >> 1))) { this.g = save; }
    }
    const S = Sim(w, h, this.g); return S.reach([from]).nodes.has(to[1] * w + to[0]);
  }
  // pick standable nodes reachable from the entry of the first door
  reachNodes() { const k = this.rm.doors[0]; const ent = this.entry(k); const S = Sim(this.w, this.h, this.g); return S.reach([ent]).nodes; }
  entry(d) { if (d.side === 'L') return [0, d.p + 4]; if (d.side === 'R') return [this.w - 1, d.p + 4]; if (d.side === 'B') return d.land; return { fall: 1, x: (d.p + 2) * T, y: 120 }; }
  portNode(d) { if (d.side === 'L') return [3, d.p + 4]; if (d.side === 'R') return [this.w - 4, d.p + 4]; if (d.side === 'T') return [d.p + 1, d.top]; return d.land; }
}

function planRoom(rm, att) {
  const G = new Gen(rm, att), { w, h, y0 } = G, special = ['osmund', 'brannoch', 'ossarach', 'regent', 'exit', 'leadin', 'start'].includes(rm.kind);
  const d = rm.d;
  // door aprons above the floor and ladders to ceiling holes
  for (const s of G.sills) if (s.y !== y0) { if (s.d.side === 'L') G.put(2, s.y, 7, 2, 1); else G.put(w - 9, s.y, 7, 2, 1); }
  for (const dr of rm.doors) if (dr.side === 'T') { G.put(dr.p - 1, dr.top, 6, 1, 2); }
  // ground
  if (!special || rm.kind === 'leadin') {
    const kinds = { o: ['flat', 'steps', 'trench', 'dais', 'noise'], u: ['roofs', 'roofs', 'steps', 'trench', 'flat', 'dais'], c: ['dais', 'flat', 'steps', 'trench', 'crenel', 'dais'], r: ['crenel', 'crenel', 'flat', 'trench', 'steps'], d: ['noise', 'noise', 'steps', 'trench', 'dais'], t: ['dais', 'steps', 'flat', 'trench'] }[d];
    G.profile(pick(kinds)); if (d !== 'o' || chance(.5)) G.hang(rm.b === 'cavern' ? 'cavern' : 'hall');
  } else if (rm.kind !== 'start') { G.profile('flat'); }
  else G.profile(chance(.5) ? 'flat' : 'steps');
  // links between every port
  const ports = rm.doors.map(dr => G.portNode(dr)), anchor = ports[0];
  for (let i = 1; i < ports.length; i++) { if (!G.join(ports[0], ports[i])) return null; if (!G.join(ports[i], ports[0])) return null; }
  // mark secrets and exits used for `check`
  rm.secretExits = []; const def = { w, h, S: [], X: Object.fromEntries(rm.doors.map(d => [d.k, [d.side, d.p, 'x.y', ...(d.land || [])]])) }; const sr = serialize(G); Object.assign(def, sr); if (!check(def).ok) return null; return G;
}

// ---- finishing a room: galleries, treasure, hazards, then serialisation and proof
function serialize(G) {
  const { w, h, g } = G, base = gridOf({ w, h, S: [], X: Object.fromEntries(G.rm.doors.map(d => [d.k, [d.side, d.p, 'x.y', ...(d.land || [])]])) }).g;
  const mark = (k, v) => g[k] === v && !(v === 1 && base[k] === 1), used = new Uint8Array(w * h), S = [], P = [], K = [], V = [], I = [];
  const rects = (v, out) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (used[k] || !mark(k, v)) continue; let ww = 1; while (x + ww < w && !used[k + ww] && mark(k + ww, v)) ww++; let hh = 1; outer: while (y + hh < h) { for (let i = 0; i < ww; i++) { const kk = (y + hh) * w + x + i; if (used[kk] || !mark(kk, v)) break outer; } hh++; } for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) used[(y + j) * w + x + i] = 1; out.push([x, y, ww, hh]); } };
  rects(1, S); rects(6, I); const runs = (v, out) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (!mark(k, v) || used[k]) continue; let ww = 1; while (x + ww < w && mark(k + ww, v)) ww++; for (let i = 0; i < ww; i++) used[k + i] = 1; out.push([x, y, ww]); } };
  runs(2, P); runs(3, K); runs(5, V); return { S, P, K, V, I };
}

const out = {}, report = [];
const MAXTRY = 30;
function finishRoom(rm) {
  let G = null, att = 0;
  for (; att < MAXTRY; att++) { G = planRoom(rm, att); if (G) break; }
  if (!G) throw new Error('could not build ' + rm.id);
  return G;
}

// ============================ run ============================
const built = new Map();
for (const rm of rooms) { try { built.set(rm.id, finishRoom(rm)); } catch (e) { console.error(rm.id, rm.kind, e.message); process.exit(1); } }
console.log('rooms', rooms.length, 'links', links.length, 'cells', cellD.flat().filter(Boolean).length);
module.exports = { rooms, links, built, serialize, DIST, rnd, R, RI, pick, chance, shuffle, roomOf, PX, PY, GW, GH, SPECIAL, Gen };
