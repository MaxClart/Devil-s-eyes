'use strict';
// Walks every room with the real hero physics, using only the gifts owned at that point of the story.
// node tests/reach.js (several minutes). ZONE1=1 node tests/reach.js walks only the black kingdom, up to the Warden
const { launch } = require('./cdp.js');
function inPage() {
  window.MANUAL = 1; window.NO_PAINT = 1; Snd.s = () => { }; Save.write = () => { };
  for (const k of Object.keys(FX)) if (typeof FX[k] === 'function' && k !== 'clear') FX[k] = () => { };
  Hero.prototype.animate = Hero.prototype.cloth = Hero.prototype.snapCloth = () => { };
  let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, D = 1 / 80;
  // explore one room from one entry. Returns exits, things and cells touched, and cells with no way out
  window.explore = (id, entry, ab, flags, tries = 70) => {
    G.flags = { ...flags }; G.dead = {}; G.visited = {}; G.quiet = 1; G.state = 'play'; G.trans = null; const h = G.hero = new Hero(); h.ab = { ...ab }; h.blood = h.maxblood = 1e9; G.god = 1;
    if (entry === 'start') { loadRoom(id); h.x = 7.5 * T; h.y = 15 * T; } else enterBy(id, entry); G.foes = []; G.gates = G.gates.filter(g => !g.boss); for (const g of G.gates) if (g.shut) g.y1 = g.y1; let bad = false; h.hazard = () => { bad = true; };
    const want = G.room.def.O.map(([t, x, y, d], i) => ({ n: t + ':' + (d === undefined ? '' : d), t, x: (x + .5) * T, y: y * T })).filter(o => !['hint', 'boss', 'coffin'].includes(o.t)), W = G.room.w * T, H = G.room.h * T, exits = {}, got = new Set(), nodes = new Map(), q = [];
    const exitNow = () => { const s = h.x < 0 ? 'L' : h.x > W ? 'R' : h.y - h.h / 2 < 0 ? 'T' : h.y - 20 > H ? 'B' : null; if (!s) return null; const tx = (s === 'L' || s === 'R' ? h.y - 20 : h.x) / T; let b = null, bd = 1e9; for (const e of Object.values(G.room.exits)) if (e.side === s) { const d = Math.abs(e.p + 2 - tx); if (d < bd) { bd = d; b = e.id; } } return b; };
    const key = () => Math.round(h.x / 40) + ',' + Math.round(h.y);
    const step = (i, gz) => { for (const a in BIND) { const d = !!i[a]; In.hit[a] = d && !In.down[a]; In.rel[a] = !d && In.down[a]; In.down[a] = d; if (In.hit[a]) In.buf[a] = G.time; } G.time += D; G.gazing = gz; G.gaze = gz ? 1 : 0; h.update(D); h.hp = 5; };
    const add = from => { const k = key(); if (!nodes.has(k)) { nodes.set(k, { x: h.x, y: h.y, to: new Set() }); q.push(k); } if (from && from !== k) nodes.get(from).to.add(k); for (const o of want) if (Math.abs(o.x - h.x) < 58 && Math.abs(o.y - h.y) < 60) got.add(o.n); };
    const reset = n => { In.down = {}; In.buf = {}; In.hit = {}; In.rel = {}; Object.assign(h, { x: n.x, y: n.y, vx: 0, vy: 0, state: 'move', t: 0, dcd: 0, inv: 0, phase: 0, jumps: ab.wings ? 1 : 0, adash: 1, coyote: .09, ground: true, lockX: 0, drop: 0, auto: null }); bad = false; };
    for (let i = 0; i < 240 && !(h.ground && i > 40); i++) step({}, true); add(null);
    while (q.length) {
      const k = q.shift(), n = nodes.get(k);
      for (let a = 0; a < tries; a++) {
        reset(n); const gz = ab.gaze ? a % 3 !== 0 : false, d0 = a % 2 ? 1 : -1; let plan;
        if (a < 2) plan = { walk: 1 }; else if (a < 4) plan = { drop: 1, hold: a === 2 ? 0 : 30 }; else plan = { j: a < 12 ? 0 : (R() * 26) | 0, jl: R() < .25 ? 5 + R() * 18 : 60, mv: R() < .3 ? R() * 34 : 0, stop: R() < .45 ? 14 + R() * 70 : 999, back: R() < .22, j2: 16 + R() * 46, d2: ab.step && R() < .6 ? 8 + R() * 70 : 999, wall: R() < .8, hop: R() < .5 }; let d = d0, wj = 0;
        for (let f = 0; f < 560; f++) {
          const i = {}; if (plan.walk) { if (f < 24) i[d > 0 ? 'right' : 'left'] = 1; } else if (plan.drop) { if (f < 3) i.down = 1; if (f === 1) i.jump = 1; if (f > 8 && f < 8 + plan.hold) i[d > 0 ? 'right' : 'left'] = 1; }
          else { if (f >= plan.mv && f < plan.stop) i[d > 0 ? 'right' : 'left'] = 1; else if (f >= plan.stop && plan.back) i[d > 0 ? 'left' : 'right'] = 1; if (f >= plan.j && f < plan.j + plan.jl) i.jump = 1; if (ab.wings && f >= plan.j + Math.max(plan.j2, plan.jl + 1) && f < plan.j + plan.j2 + 60) i.jump = 1; if (f === (plan.d2 | 0)) i.dodge = 1; if (h.state === 'wall') { wj++; i.jump = wj % 7 === 6; i[h.wdir > 0 ? 'right' : 'left'] = 1; i[h.wdir > 0 ? 'left' : 'right'] = 0; if (i.jump && plan.hop) d = -h.wdir; } else if (ab.grip && wj && plan.wall) i.jump = h.vy < 0; }
          step(i, gz); const e = exitNow(); if (e) { exits[e] = 1; n.out = 1; break; } if (bad) break; if (h.y > H + 200) break;
          if (h.ground && f > (plan.walk ? 6 : plan.drop ? 12 : plan.j + 5) && (plan.walk ? f % 8 === 0 || f > 24 : Math.abs(h.vx) < 400)) { add(k); if (!plan.walk || f > 28) break; }
        }
      }
    }
    // cells from which no exit and no way back to the entry exists
    const rev = new Map(); for (const [k, n] of nodes) for (const t of n.to) { if (!rev.has(t)) rev.set(t, []); rev.get(t).push(k); } const ok = new Set(), st = []; for (const [k, n] of nodes) if (n.out) { ok.add(k); st.push(k); } while (st.length) for (const p of rev.get(st.pop()) || []) if (!ok.has(p)) { ok.add(p); st.push(p); }
    return { exits: Object.keys(exits), got: [...got], miss: want.filter(o => !got.has(o.n)).map(o => o.n), n: nodes.size, stuck: [...nodes.keys()].filter(k => !ok.has(k)).map(k => k.split(',').map((v, i) => i ? v / 40 : +v).join(',')) };
  }; return 1;
}
(async () => {
  const b = await launch({}); await b.eval(`(${inPage})()`); const only = process.argv.slice(2);
  // WIDE=0/6 node tests/reach.js : a sixth of the wide world (rooms2.js), every room from every door, with only the first gift
  if (process.env.WIDE) { const [I, N] = process.env.WIDE.split('/').map(Number), L = JSON.parse(await b.eval(`JSON.stringify(Object.entries(ROOMS).filter(([r])=>${JSON.stringify(only)}.includes(r)||r[0]==='x'||/^l[cbkvtdesql]\\d$|^ly9$/.test(r)).map(([r,d])=>[r,Object.keys(d.X)]))`)).filter((q, i) => i % N === I && (!only.length || only.includes(q[0]))); let bad = 0;
    for (const [r, X] of L) for (const e of X) { let o; for (const tries of [40, 110, 260]) { o = await b.eval(`explore('${r}','${e}',{gaze:1},{},${tries})`); o.no = X.filter(x => x !== e && !o.exits.includes(x)); if (!o.no.length && !o.miss.length && !o.stuck.length) break; } if (o.no.length || o.miss.length || o.stuck.length) { bad++; console.log(`FAIL ${r} from ${e}: no way to [${o.no}] cannot take [${o.miss}] stuck ${o.stuck.slice(0, 4).join('  ')}`); } }
    console.log(process.env.WIDE, L.length, 'rooms,', bad, 'problems, page errors', b.errors.slice(0, 3)); await b.close(); process.exit(bad ? 1 : 0); }
  // the story as a ladder of gifts: [boss that gives it, gift]
  const ab = {}, flags = {}, seen = {}, items = {}, ladder = [['start'], ['osmund', 'crescent', 'b7'], ['maelis', 'step', 't3'], ['thalassa', 'wings', 'd3'], ['vulcar', 'grip', 'e3'], ['unborn', 'awake', 's3'], ['ysolde', null, 'k3']]; let reach = new Map([['c1.start', 1]]), fail = 0;
  if (process.env.ZONE1) ladder.length = 1;
  for (const [boss, gift, where] of ladder) { const doors = {};
    if (where) { if (![...reach.keys()].some(k => k.startsWith(where + '.'))) { console.log(`FAIL ${boss} cannot be reached`); fail++; } flags['boss_' + boss] = 1; if (gift) ab[gift] = 1; }
    let grew = true; const done = new Set(); const report = [];
    while (grew) { grew = false; for (const k of [...reach.keys()]) { if (done.has(k) || k[0] === 'x' || k[0] === 'l' && !/^ly[1-5]/.test(k) || process.env.ZONE1 && !/^[cpmbu]\d/.test(k)) continue; done.add(k); const [room, en] = k.split('.');
        const r = doors[k] = await b.eval(`explore(${JSON.stringify(room)},${JSON.stringify(en)},${JSON.stringify(ab)},${JSON.stringify(flags)})`); if (!ab.gaze && room === 'p2') { ab.gaze = 1; done.clear(); grew = true; }
        for (const i of r.got) { const q = room + '/' + i; if (!items[q]) { items[q] = boss; report.push(q); } if (i.startsWith('lever')) { const v = i.split(':')[1]; if (!flags[v]) { flags[v] = 1; done.clear(); grew = true; } } }
        if (r.stuck.length) { const unhappy = `   stuck cells in ${k}: ${r.stuck.slice(0, 8).join('  ')}${r.stuck.length > 8 ? ' +' + (r.stuck.length - 8) : ''}`; if (r.exits.length === 0 || only.includes(room)) console.log(unhappy + ' exits ' + r.exits); else if (!seen[k + r.stuck]) { seen[k + r.stuck] = 1; console.log(unhappy); } }
        for (const e of r.exits) { const to = await b.eval(`ROOMS.${room}.X.${e}[2]`); if (!reach.has(to)) { reach.set(to, 1); } if (!done.has(to)) grew = true; const self = room + '.' + e; if (!reach.has(self)) reach.set(self, 1); } } }
    // from every door he can stand in, some road must lead back to a shrine
    const safe = new Set(Object.keys(doors).filter(k => doors[k].got.some(i => i.startsWith('shrine')))); let more = true; while (more) { more = false; for (const k in doors) if (!safe.has(k)) for (const e of doors[k].exits) { const to = await b.eval(`ROOMS.${k.split('.')[0]}.X.${e}[2]`); if (safe.has(to)) { safe.add(k); more = true; } } } const lost = Object.keys(doors).filter(k => !safe.has(k)); if (lost.length) console.log('   no road back to a shrine from: ' + lost.join(' '));
    console.log(`after ${boss}${gift ? ' (+' + gift + ')' : ''}: rooms ${[...new Set([...reach.keys()].map(k => k.split('.')[0]))].join(' ')}\n   new: ${report.join('  ')}`);
  }
  const all = JSON.parse(await b.eval(`JSON.stringify(Object.entries(ROOMS).filter(([r])=>r[0]!=='x'&&(r[0]!=='l'||/^ly[1-5]/.test(r))).flatMap(([r,d])=>d.O.filter(o=>!['hint','boss','coffin'].includes(o[0])).map(o=>r+'/'+o[0]+':'+(o[3]===undefined?'':o[3]))))`)).filter(i => !process.env.ZONE1 || /^[cpmbu]\d/.test(i)); const miss = all.filter(i => !items[i]); console.log(miss.length ? 'FAIL never reached: ' + miss.join('  ') : `all ${all.length} things can be reached`); const rooms = JSON.parse(await b.eval(`JSON.stringify(Object.keys(ROOMS))`)).filter(r => r[0] !== 'x' && (r[0] !== 'l' || /^ly[1-5]/.test(r))).filter(r => !process.env.ZONE1 || /^[cpmbu]\d/.test(r)).filter(r => ![...reach.keys()].some(k => k.startsWith(r + '.'))); console.log(rooms.length ? 'FAIL rooms never reached: ' + rooms : 'all rooms can be reached'); console.log('page errors', b.errors.slice(0, 5)); await b.close(); process.exit(fail + miss.length + rooms.length ? 1 : 0);
})();
