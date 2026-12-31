'use strict';
// Static reachability checker for room grids. Mirrors the hero's real numbers (hero.js: JUMP 908, RUN 335, gravity 2400 up / 2750 down,
// body 30x94) and the collision rules of world.js (solid tiles, one-way ledges, spikes). Deliberately conservative: air speed is 90% of run.
const T = 40, JUMP = 908, SPD = 335 * .9, GUP = 2400, GDN = 2750, HW = 15, HH = 94, DT = 1 / 60, DOOR = 4;
function Sim(w, h, g, opt = {}) {
  const gaze = !!opt.gaze;
  const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : g[y * w + x];
  const solidTile = (x, y) => { const v = at(x, y); return v === 1 || v === 6 && !gaze; };
  const ledgeTile = (x, y) => { const v = at(x, y); return v === 2 || v === 5 && gaze; };
  const solidPx = (px, py) => { const tx = Math.floor(px / T), ty = Math.floor(py / T); if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false; return solidTile(tx, ty); };
  const ground = (x, y) => solidTile(x, y) || ledgeTile(x, y);
  const standable = (x, y) => x >= 0 && x < w && y >= 3 && y < h && ground(x, y) && !solidTile(x, y - 1) && !solidTile(x, y - 2) && !solidTile(x, y - 3) && at(x, y - 1) !== 3 && at(x, y - 2) !== 3;
  // one flight: returns {land:[tx,ty]} | {exit:[side,pos]} | null
  function fly(x, y, vy, dir, tin, th, drop = 0) {
    let t = 0;
    for (let i = 0; i < 300; i++) {
      t += DT; const inp = t < tin ? dir : 0;
      if (inp) { const nx = x + inp * SPD * DT, ex = nx + inp * HW; let hit = false; for (let py = y - 2; ; py -= 32) { const yy = Math.max(py, y - HH + 1); if (solidPx(ex, yy)) { hit = true; break; } if (yy <= y - HH + 1) break; } if (!hit) x = nx; }
      if (th !== undefined && t > th && vy < -120) vy *= .4;
      vy = Math.min(1000, vy + (vy < 0 ? GUP : GDN) * DT); const dy = vy * DT, n = Math.max(1, Math.ceil(Math.abs(dy) / 14));
      for (let k = 0; k < n; k++) {
        const s = dy / n, ny = y + s;
        if (dy >= 0) {
          const ty = Math.floor((ny + .5) / T), top = ty * T; let hit = false;
          for (let q = 0; q <= 4; q++) { const px = x - HW + 1 + (2 * HW - 2) * q / 4; if (solidPx(px, ny + .5)) { hit = true; break; } if (!(drop > t) && y <= top + 1 && ledgeTile(Math.floor(px / T), ty)) { hit = true; break; } }
          if (hit) { y = top; const tx = Math.floor(x / T), tyy = Math.round(y / T); return standable(tx, tyy) ? { land: [tx, tyy] } : null; }
        } else { let hit = false; for (let q = 0; q <= 4; q++) if (solidPx(x - HW + 1 + (2 * HW - 2) * q / 4, ny - HH)) { hit = true; break; } if (hit) { vy = 0; break; } }
        y = ny;
      }
      const tx = Math.floor(x / T);
      for (const yy of [y - 4, y - 22]) { if (at(tx, Math.floor(yy / T)) === 3 && yy % T > 8) return null; }
      if (x < 0) return { exit: ['L', (y - 20) / T] }; if (x > w * T) return { exit: ['R', (y - 20) / T] };
      if (y - HH / 2 < 0) return { exit: ['T', x / T] }; if (y - 20 > h * T) return { exit: ['B', x / T] };
    }
    return null;
  }
  const TIN = [.12, .25, .4, .6, 1.2], TH = [.1, .2, .3, undefined];
  // everything reachable from a set of start nodes. returns {nodes:Set, exits:[[side,pos]]}
  function reach(starts) {
    const seen = new Set(), exits = [], q = []; const key = (x, y) => y * w + x;
    const add = (x, y) => { if (!standable(x, y)) return; const k = key(x, y); if (seen.has(k)) return; seen.add(k); q.push([x, y]); };
    const take = r => { if (!r) return; if (r.land) add(...r.land); else exits.push(r.exit); };
    for (const s of starts) { if (s.fall) take(fly(s.x, s.y, 0, 0, 0)); else add(s[0], s[1]); }
    while (q.length) {
      const [tx, ty] = q.pop(), cx = (tx + .5) * T, fy = ty * T;
      for (const d of [-1, 1]) {
        const nx = tx + d;
        if (nx < 0 || nx >= w) { if (at(tx, ty - 1) === 0 && at(tx, ty - 2) === 0) exits.push([d < 0 ? 'L' : 'R', ty - .5]); continue; }
        if (standable(nx, ty)) add(nx, ty);
        else if (!ground(nx, ty) && !solidTile(nx, ty - 1) && !solidTile(nx, ty - 2) && !solidTile(nx, ty - 3)) { for (const tin of [.1, .3, .6, 1.5]) take(fly(cx + d * T * .55, fy, 0, d, tin)); take(fly(cx + d * T * .55, fy, 0, 0, 0)); }
        // jumps
        for (const dir of [d, 0]) for (const tin of TIN) for (const th of TH) take(fly(cx, fy, -JUMP, dir, tin, th));
      }
      take(fly(cx, fy, -JUMP, 0, 0));
      if (ledgeTile(tx, ty)) for (const d of [-1, 0, 1]) for (const tin of [.1, .3, .8]) take(fly(cx, fy + 2, 0, d, tin, undefined, .2));
    }
    return { nodes: seen, exits };
  }
  return { at, standable, ground, fly, reach, solidTile };
}
// match flights that leave the room to the exits that checkExits() would choose
function exitHit(room, side, pos) {
  let best = null, bd = 1e9; for (const k in room.exits) { const e = room.exits[k]; if (e.side !== side) continue; const d = Math.abs(e.p + 2 - pos); if (d < bd) { bd = d; best = k; } } return best;
}
// grid exactly as buildRoom() makes it
function gridOf(def) {
  const w = def.w, h = def.h, g = new Uint8Array(w * h), put = (x, y, ww, hh, v) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (i >= 0 && j >= 0 && i < w && j < h) g[j * w + i] = v; };
  put(0, 0, w, 2, 1); put(0, 0, 2, h, 1); put(w - 2, 0, 2, h, 1); put(0, h - 3, w, 3, 1);
  for (const s of def.S || []) put(...s, 1); for (const [x, y, ww] of def.P || []) put(x, y, ww, 1, 2); for (const [x, y, ww] of def.V || []) put(x, y, ww, 1, 5); for (const [x, y, ww] of def.K || []) put(x, y, ww, 1, 3); for (const s of def.W || []) put(...s, 4);
  const exits = {};
  for (const k in def.X) { const [side, p, to, lx, ly] = def.X[k]; if (side === 'L') put(0, p, 2, DOOR, 0); if (side === 'R') put(w - 2, p, 2, DOOR, 0); if (side === 'T') put(p, 0, DOOR, 2, 0); if (side === 'B') put(p, h - 3, DOOR, 3, 0); exits[k] = { id: k, side, p, land: lx === undefined ? null : [lx, ly] }; }
  for (const s of def.I || []) put(...s, 6);
  return { w, h, g, exits };
}
// entry nodes for an exit of the room (where the hero stands after coming through it)
function entryOf(room, k) {
  const e = room.exits[k], { w, h } = room;
  if (e.side === 'L') return [0, e.p + 4]; if (e.side === 'R') return [w - 1, e.p + 4];
  if (e.side === 'B') return [e.land[0], e.land[1]];
  return { fall: 1, x: (e.p + 2) * T, y: 120 };
}
// full check of a room definition. Returns {ok, problems[], nodes}
function check(def, spots = [], secretSpots = []) {
  const R = gridOf(def), S0 = Sim(R.w, R.h, R.g), S1 = Sim(R.w, R.h, R.g, { gaze: true }), problems = [], ids = Object.keys(R.exits);
  const secret = new Set(def.secretExits || []); let nodes = null;
  for (const k of ids) {
    const st = entryOf(R, k); if (!st.fall && !S0.standable(st[0], st[1])) { problems.push('entry ' + k + ' not standable ' + st); continue; }
    const S = secret.has(k) ? S1 : S0, r = S.reach([st]); if (!nodes) nodes = r.nodes;
    const got = new Set(r.exits.map(([s, p]) => exitHit(R, s, p)));
    for (const o of ids) { if (o === k) continue; if (secret.has(o) && S === S0) continue; if (!got.has(o)) problems.push(`exit ${o} unreachable from ${k}`); }
    for (const [x, y, n] of spots) if (!r.nodes.has(y * R.w + x)) problems.push(`spot ${n || ''} ${x},${y} unreachable from ${k}`);
    if (!secret.has(k)) for (const [x, y, n] of secretSpots) { const rg = S1.reach([st]); if (!rg.nodes.has(y * R.w + x)) problems.push(`secret ${n || ''} ${x},${y} unreachable (gaze) from ${k}`); }
  }
  return { ok: !problems.length, problems, nodes, R, S0, S1 };
}
module.exports = { Sim, gridOf, check, entryOf, exitHit, T };
