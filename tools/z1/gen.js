'use strict';
// node tools/z1/gen.js [seed]   builds js/kingdomdata.js
const fs = require('fs'), path = require('path'), { MAP, DIST, LAND, KIT, SEAMS, SPARE } = require('./map.js'), { R, ARCH } = require('./arch.js'), { graph, entry, hitExit } = require('./sim.js');
const mk = seed => { let a = seed >>> 0; const f = (lo, hi) => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; const r = ((t ^ t >>> 14) >>> 0) / 4294967296; return lo === undefined ? r : hi === undefined ? r * lo : lo + r * (hi - lo); }; f.pick = a => a[f() * a.length | 0]; f.shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = f() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }; return f; };
const SEED = +(process.argv[2] || 11), r = mk(SEED), W = MAP[0].length, H = MAP.length;
// ---- 1. cut the plan into rooms
const rooms = [], own = {}, key = (x, y) => x + ',' + y, cell = (x, y) => (MAP[y] || '')[x] || '.';
const put = o => { rooms.push(o); for (let j = 0; j < o.b; j++) for (let i = 0; i < o.a; i++) own[key(o.x + i, o.y + j)] = o; return o; };
for (const [id, name, d, x, y, a, b, arch, bg, o] of LAND) put({ id, name, d, x, y, a, b, arch, bg, o, links: [] });
const usedN = {}, usedA = {}; let serial = 0;
const nbs = (x, y, a, b) => { const s = new Set(); for (let i = -1; i <= a; i++) for (let j = -1; j <= b; j++) { const q = own[key(x + i, y + j)]; if (q) s.add(q); } return s; };
const cells = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cell(x, y) !== '.') cells.push([x, y]);
for (const [x, y] of r.shuf(cells)) {
  if (own[key(x, y)]) continue; const d = cell(x, y), opts = [];
  for (const [arch, wt, sizes, bgs, names] of KIT[d]) for (const s of sizes.split(' ')) { const a = +s[0], b = +s[1]; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const X = x - i, Y = y - j; let ok = true; for (let q = 0; q < a && ok; q++) for (let z = 0; z < b; z++) if (cell(X + q, Y + z) !== d || own[key(X + q, Y + z)]) { ok = false; break; } if (!ok) continue; const near = nbs(X, Y, a, b), same = [...near].some(q => q.arch === arch), left = names.filter(n => !usedN[n]).length; if (!left) continue; opts.push([wt * (same ? .06 : 1) / (1 + (usedA[d + arch] || 0) * .5) * (a * b > 1 ? 1.5 : .8) / (a * b), arch, a, b, X, Y, bgs, names]); } }
  let q = opts.reduce((s, o) => s + o[0], 0) * r(), c = opts.find(o => (q -= o[0]) <= 0) || opts[0];
  if (!c) { c = [1, 'chamber', 1, 1, x, y, KIT[d].find(k => k[0] === 'chamber')[3], []]; }
  const [, arch, a, b, X, Y, bgs, names] = c, free = names.filter(n => !usedN[n]), name = free.length ? r.pick(free) : null; if (name) usedN[name] = 1; usedA[d + arch] = (usedA[d + arch] || 0) + 1;
  put({ id: 'fk_' + d.toLowerCase() + (++serial), name, d, x: X, y: Y, a, b, arch, bg: r.pick(bgs.split(' ')), o: {}, links: [] });
}
for (const q of rooms) if (!q.name) { const o = SPARE[q.d].filter(n => !usedN[n]); if (!o.length) throw Error('out of names in ' + q.d); q.name = r.pick(o); usedN[q.name] = 1; }
const byId = Object.fromEntries(rooms.map(q => [q.id, q]));
// ---- 2. doors
const links = [];
const borders = []; for (const A of rooms) for (let j = 0; j < A.b; j++) { const B = own[key(A.x + A.a, A.y + j)]; if (B) borders.push({ A, B, t: 'h', c: A.y + j }); } for (const A of rooms) for (let i = 0; i < A.a; i++) { const B = own[key(A.x + i, A.y + A.b)]; if (B) borders.push({ A, B, t: 'v', c: A.x + i }); }
const cap = q => q.o.doors || (q.o.boss ? 2 : q.o.only ? 1 : 2 + Math.min(3, q.a * q.b)), locked = q => q.o.only || q.o.boss || q.o.before && false;
const joined = (A, B) => links.some(l => l.A === A && l.B === B || l.A === B && l.B === A);
const busyV = (q, c, top) => links.some(l => l.t === 'v' && l.c === c && (top ? l.B === q : l.A === q)), busyH = (q, c, left) => links.some(l => l.t === 'h' && l.c === c && (left ? l.B === q : l.A === q));
function link(b, kind = 'open', front = null) {
  const { A, B, t, c } = b; if (t === 'h' ? busyH(A, c, false) || busyH(B, c, true) : busyV(A, c, false) || busyV(B, c, true)) return null;
  const flat = [A, B].some(q => ['arena'].includes(q.arch)) || A.id === 'fk_lake' || B.id === 'fk_lake'; const l = { A, B, t, c, kind, front, lift: t === 'h' ? (flat ? 0 : r.pick([0, 0, 0, 0, 3, 4])) : 0, off: 10 + (r(7) | 0), n: links.length }; links.push(l); A.links.push(l); B.links.push(l); return l;
}
const between = (A, B) => borders.filter(b => b.A === A && b.B === B || b.A === B && b.B === A);
const forced = (a, b, kind, front) => { const o = between(byId[a], byId[b]); if (!o.length) throw Error(`no wall between ${a} and ${b}`); const l = link(o.find(q => q.t === 'h' && q.c === byId[a].y + byId[a].b - 1) || o.find(q => q.t === 'h') || o[0], kind, front ? byId[front] : null); if (!l) throw Error('busy ' + a + b); return l; };
for (const q of rooms) { if (q.o.only) forced(q.o.only, q.id, q.o.secret ? 'secret' : 'open', q.o.secret ? q.o.only : null); if (q.o.before) forced(q.id, q.o.before, q.o.before === 'fk_regent' ? 'sigils' : 'open', q.id); }
forced('c4', 'fk_aftero', 'open'); forced('fk_ossarach', 'fk_afters', 'open'); forced('fk_brannoch', 'fk_afterb', 'open');
for (const q of ['fk_aftero', 'fk_afters', 'fk_afterb']) byId[q].post = 1;
const ends = q => q.o.only || q.o.boss || q.post;
// spanning tree through each district, then loops
for (const d in DIST) {
  const set = rooms.filter(q => q.d === d && !ends(q)), seen = new Set([set[0]]), inside = borders.filter(b => b.A.d === d && b.B.d === d && !ends(b.A) && !ends(b.B));
  for (; ;) { const o = inside.filter(b => seen.has(b.A) !== seen.has(b.B) && [b.A, b.B].every(q => q.links.length < cap(q) + (seen.size > set.length * .8 ? 2 : 0))); if (!o.length) break; const b = r.pick(o.filter(b => b.t === 'h' || r() < .45).concat(o.slice(0, 1))); const l = link(b); if (!l) { inside.splice(inside.indexOf(b), 1); continue; } seen.add(b.A); seen.add(b.B); }
  const miss = set.filter(q => !seen.has(q)); if (miss.length) console.log(d, 'cut off inside its district:', miss.map(q => q.id + '@' + q.x + ',' + q.y).join(' ')); set.miss = miss;
  for (const m of miss) { const o = r.shuf(borders.filter(b => (b.A === m || b.B === m) && !ends(b.A === m ? b.B : b.A))); for (const b of o) if (link(b)) break; }
  for (const b of r.shuf(inside)) if (!joined(b.A, b.B) && r() < (b.t === 'h' ? .5 : .3) && b.A.links.length < cap(b.A) && b.B.links.length < cap(b.B)) link(b);
}
for (const [a, b, n, kind] of SEAMS) { let k = 0; const o = r.shuf(borders.filter(q => (q.A.d === a && q.B.d === b || q.A.d === b && q.B.d === a) && !ends(q.A) && !ends(q.B))); for (const pass of [0, 2]) for (const q of o) { if (k >= n) break; if (joined(q.A, q.B) || (kind === 'secret' || kind === 'lever' || kind === 'crescent' || kind === 'mason') && q.t === 'v') continue; if (q.A.links.length < cap(q.A) + pass && q.B.links.length < cap(q.B) + pass && link(q, kind, q.A.d === a ? q.A : q.B)) k++; } if (k < n) console.log('seam', a, b, kind, 'only', k, 'of', n); }
// a way home out of the rooms behind the bosses, opened from the inside
for (const id of ['fk_aftero', 'fk_afters', 'fk_afterb']) { const q = byId[id], o = r.shuf(borders.filter(b => (b.A === q || b.B === q) && !ends(b.A === q ? b.B : b.A))); for (const b of o) if (b.t === 'h' && link(b, 'lever', b.A === q ? b.B : b.A)) break; if (q.links.length < 2) for (const b of o) if (link(b, 'lever', b.A === q ? b.B : b.A)) break; }
// some inner doors are hidden, bricked up, or barred from the far side: only ones the tree does not need are changed (checked below)
const reachAll = (skip, okKinds) => { const seen = new Set([byId.fk_start]), q = [byId.fk_start]; while (q.length) { const x = q.pop(); for (const l of x.links) { if (l === skip) continue; const y = l.A === x ? l.B : l.A; if (seen.has(y)) continue; if (okKinds && !okKinds(l, x)) continue; seen.add(y); q.push(y); } } return seen; };
{ let br = 0, se = 0, lv = 0; for (const l of r.shuf(links)) { if (l.kind !== 'open' || ends(l.A) || ends(l.B) || l.A.d !== l.B.d) continue; if (br < 17) { l.kind = 'brick'; l.front = r() < .5 ? l.A : l.B; if (l.t === 'v') l.front = l.A; br++; continue; } if (l.t !== 'h' || reachAll(l).size < rooms.length) continue; if (lv < 14) { l.kind = 'lever'; l.front = r() < .5 ? l.A : l.B; lv++; } else if (se < 9) { l.kind = 'secret'; l.front = r() < .5 ? l.A : l.B; se++; } } }
{ // rooms with a single way in may hide behind a false wall
  let n = 0; for (const q of r.shuf(rooms)) if (n < 11 && q.links.length === 1 && !ends(q) && !q.o.npc && !q.o.role && q.links[0].kind === 'open' && q.links[0].t === 'h' && q.a * q.b < 3) { q.links[0].kind = 'secret'; q.links[0].front = q.links[0].A === q ? q.links[0].B : q.links[0].A; q.hidden = 1; n++; }
}
// ---- 3. can it be finished? play it as a player would: bosses give keys, levers only work from their own side
function solve(log) {
  const st = { flags: new Set(), pulled: new Set() }; let seen, n = -1; const pass = (l, x) => l.kind === 'open' || l.kind === 'brick' || l.kind === 'secret' || l.kind === 'lever' && (st.pulled.has(l) || l.front !== x) || l.kind === 'crescent' && st.flags.has('osmund') || l.kind === 'mason' && st.flags.has('brannoch') || l.kind === 'sigils' && st.flags.size >= 3;
  for (; ;) { seen = reachAll(null, pass); for (const q of seen) { if (q.o.boss) st.flags.add(q.o.boss); for (const l of q.links) if (l.kind === 'lever' && l.front !== q) st.pulled.add(l); } const k = seen.size + st.flags.size * 1000 + st.pulled.size * 1e6; if (log) console.log('  open to the player:', seen.size, 'rooms, keys', [...st.flags].join(' ') || 'none'); if (k === n) break; n = k; } return rooms.filter(q => !seen.has(q));
}
const lost = solve(true); if (lost.length) { console.log('UNREACHABLE', lost.map(q => q.id + '/' + q.name)); process.exit(1); }
console.log(rooms.length, 'rooms', links.length, 'ways', JSON.stringify(links.reduce((o, l) => (o[l.kind] = (o[l.kind] || 0) + 1, o), {})), 'dead ends', rooms.filter(q => q.links.length === 1).length);
// ---- 4. raise each room
const LET = 'abcdefghijklmnop'; for (const q of rooms) q.links.forEach((l, i) => { l[l.A === q ? 'ea' : 'eb'] = q.id === 'fk_start' || q.id === 'fk_exit' ? LET[i + 2] : LET[i]; });
const doorsOf = q => { const o = q.links.map(l => { const A = l.A === q; const e = l.t === 'h' ? { side: A ? 'R' : 'L', p: (l.c - q.y) * 20 + 11 - l.lift } : { side: A ? 'B' : 'T', p: (l.c - q.x) * 34 + l.off }; return Object.assign(e, { id: A ? l.ea : l.eb, l, len: l.front === q && l.kind !== 'open' ? 8 : 5 }); }); if (q.id === 'fk_start') o.push({ side: 'L', p: 11, id: 'a', out: 'c1.b', len: 5 }); if (q.id === 'fk_exit') o.push({ side: 'R', p: 11, id: 'b', out: 'v1.a', len: 5 }); if (q.id === 'fk_lake') o.push({ side: 'R', p: 11, id: 'lake', len: 8, lake: 1 }); return o; };
// a doorway that can be shut needs a stone frame around it
function frameDoor(m, e) { const L = e.side === 'L', x = L ? 2 : m.w - 9; if (e.side === 'L' || e.side === 'R') { m.raw(x, e.p - 3, 7, 3, 1); m.raw(L ? 2 : m.w - 10, e.p, 8, 4, 0); } }
function raise(q) {
  const why = {};
  for (let k = 0; k < 140; k++) {
    const rr = mk(SEED * 977 + k * 7919 + [...q.id].reduce((h, c) => h * 31 + c.charCodeAt(0) | 0, 7)), m = new R(q.a, q.b, doorsOf(q), rr); if (q.o.wet || q.bg === 'drowned' || q.bg === 'cistern') m.wet = 1; if (q.bg === 'claypit') m.wet = 1;
    (ARCH[k > 110 ? 'chamber' : q.arch])(m, rr); if (q.arch !== 'arena') m.vault(); else if (q.bg === 'regent') m.open = 1; m.D = m.D.filter(d => d[1] > 1 && d[1] < m.w - 1); m.cutDoors(); for (const e of m.doors) if (e.len === 8) frameDoor(m, e);
    // slivers one tile high would trap him
    if (!m.connect()) { why.connect = (why.connect || 0) + 1; continue; } const S = m.sim(false); const reachN = S.reach(entry(m, m.doors[0])).nodes; const SG = m.sim(true); let bad = false; for (const e of m.doors) { if (e.secret) continue; const ex = new Set(S.reach(entry(m, e)).exits.map(z => hitExit(m.doors, ...z))); if (m.doors.some(o => o !== e && !ex.has(o))) { bad = true; break; } } if (bad) { why.bad = (why.bad || 0) + 1; continue; }
    // every place he can fall into must let him out again
    const w = m.w, home = m.doors[0], trapped = []; let n = 0; for (const z of reachN) { if (n++ % 5) continue; const c = S.reach([z % w, z / w | 0]); if (!c.exits.length) { trapped.push(z); break; } } if (trapped.length) continue;
    q.m = m; q.k = k; q.nodes = reachN; return true;
  } console.log(q.name, why); return false;
}
if (require.main !== module) { module.exports = { mk }; return; }
const t0 = Date.now(); let bad = []; for (const q of rooms) if (!raise(q)) bad.push(q); if (bad.length) { console.log('COULD NOT RAISE', bad.map(q => `${q.id} ${q.name} ${q.arch} ${q.a}x${q.b} ${doorsOf(q).map(e => e.side + e.p)}`)); }
console.log('raised in', Date.now() - t0, 'ms; tries over 20:', rooms.filter(q => q.k > 20).map(q => q.arch + q.a + q.b + ':' + q.k).join(' '));
module.exports = { rooms, links, byId, mk, SEED, r, doorsOf };
if (require.main === module && !bad.length) require('./fill.js')(module.exports);
