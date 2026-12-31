'use strict';
// Static traversal checker for Zone 1. Same body, speeds and collision rules as hero.js / world.js, on purpose a little weaker than the real hero.
const T = 40, JUMP = 908, SPD = 335 * .92, GUP = 2400, GDN = 2750, HW = 15, HH = 94, DT = 1 / 48, DOOR = 4;
// tiles: 0 air 1 stone 2 ledge 3 spikes 4 deadly water 5 phantom ledge 6 false wall 7 breakable (counts as air for travel, stone for looks)
function graph(w, h, g, gaze) {
  const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : g[y * w + x];
  const sol = (x, y) => { const v = at(x, y); return v === 1 || v === 6 && !gaze; }, led = (x, y) => { const v = at(x, y); return v === 2 || v === 5 && gaze; }, bad = v => v === 3 || v === 4;
  const spx = (px, py) => { const tx = Math.floor(px / T), ty = Math.floor(py / T); return tx < 0 || ty < 0 || tx >= w || ty >= h ? false : sol(tx, ty); };
  const gr = (x, y) => sol(x, y) || led(x, y), std = (x, y) => x >= 0 && x < w && y >= 3 && y < h && gr(x, y) && !sol(x, y - 1) && !sol(x, y - 2) && !sol(x, y - 3) && !bad(at(x, y - 1)) && !bad(at(x, y - 2));
  function fly(x, y, vy, dir, tin, th, drop = 0) {
    let t = 0; const y0 = y;
    for (let i = 0; i < 260; i++) {
      t += DT; if (t < tin && dir) { const nx = x + dir * SPD * DT, ex = nx + dir * HW; if (!(spx(ex, y - 3) || spx(ex, y - 35) || spx(ex, y - 66) || spx(ex, y - HH + 1))) x = nx; }
      if (th && t > th && vy < -120) vy *= .4;
      vy = Math.min(1000, vy + (vy < 0 ? GUP : GDN) * DT); const dy = vy * DT, n = Math.max(1, Math.ceil(Math.abs(dy) / 14));
      for (let k = 0; k < n; k++) {
        const ny = y + dy / n; if (dy >= 0) {
          const ty = Math.floor((ny + .5) / T), top = ty * T; let hit = false;
          for (const px of [x - HW + 1, x, x + HW - 1]) { if (spx(px, ny + .5) || !(drop > t) && y <= top + 1 && led(Math.floor(px / T), ty)) { hit = true; break; } }
          if (hit) { let tx = Math.floor(x / T); for (const X of [tx, Math.floor((x - HW + 1) / T), Math.floor((x + HW - 1) / T)]) if (std(X, ty)) return { land: [X, ty] }; return null; }
        } else if (spx(x - HW + 1, ny - HH) || spx(x, ny - HH) || spx(x + HW - 1, ny - HH)) { vy = 0; break; }
        y = ny;
      }
      const tx = Math.floor(x / T); if (bad(at(tx, Math.floor((y - 4) / T))) || bad(at(tx, Math.floor((y - 22) / T)))) return null;
      if (x < 0) return { exit: ['L', (y - 20) / T] }; if (x > w * T) return { exit: ['R', (y - 20) / T] }; if (y - HH / 2 < 0) return { exit: ['T', x / T] }; if (y - 20 > h * T) return { exit: ['B', x / T] };
    } return null;
  }
  const memo = new Map();
  function out(tx, ty) {
    const k = ty * w + tx; let e = memo.get(k); if (e) return e; e = { n: [], x: [] }; memo.set(k, e); const seen = new Set(), take = r => { if (!r) return; if (r.land) { const q = r.land[1] * w + r.land[0]; if (!seen.has(q)) { seen.add(q); e.n.push(r.land); } } else e.x.push(r.exit); }, cx = (tx + .5) * T, fy = ty * T;
    let flat = true;
    for (const d of [-1, 1]) {
      const nx = tx + d; if (nx < 0 || nx >= w) { e.x.push([d < 0 ? 'L' : 'R', ty - .5]); continue; }
      if (std(nx, ty)) take({ land: [nx, ty] }); else { flat = false; if (!gr(nx, ty) && !sol(nx, ty - 1) && !sol(nx, ty - 2) && !sol(nx, ty - 3)) for (const tin of [0, .12, .35, 1.5]) take(fly(cx + d * T * .6, fy, 0, d, tin)); }
    }
    // a jump from the middle of an open floor adds nothing the edges do not, unless something hangs above or stands beside
    const busy = !flat || tx % 2 === 0; if (busy) { for (const d of [-1, 1]) for (const [tin, th] of [[.14, 0], [.32, 0], [.55, 0], [1.4, 0], [.3, .12], [1.4, .12]]) take(fly(cx, fy, -JUMP, d, tin, th)); take(fly(cx, fy, -JUMP, 0, 0)); }
    if (led(tx, ty)) for (const d of [-1, 0, 1]) for (const tin of [.14, .7]) if (d || tin === .14) take(fly(cx, fy + 2, 0, d, tin, 0, .2));
    return e;
  }
  function reach(st) { const seen = new Set(), ex = [], q = [], add = (x, y) => { if (!std(x, y)) return; const k = y * w + x; if (seen.has(k)) return; seen.add(k); q.push([x, y]); }; if (st.fall) { const r = fly(st.x, st.y, 0, 0, 0); if (r && r.land) add(...r.land); else if (r) ex.push(r.exit); } else add(st[0], st[1]); while (q.length) { const o = out(...q.pop()); for (const n of o.n) add(...n); for (const e of o.x) ex.push(e); } return { nodes: seen, exits: ex }; }
  return { at, std, gr, sol, led, fly, reach, out };
}
const hitExit = (X, side, pos) => { let b = null, bd = 1e9; for (const e of X) if (e.side === side) { const d = Math.abs(e.p + 2 - pos); if (d < bd) { bd = d; b = e; } } return b; };
const entry = (R, e) => e.side === 'L' ? [0, e.p + 4] : e.side === 'R' ? [R.w - 1, e.p + 4] : e.side === 'B' ? e.land : { fall: 1, x: (e.p + 2) * T, y: 120 };
module.exports = { graph, hitExit, entry, T, DOOR };
