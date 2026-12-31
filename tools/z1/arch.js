'use strict';
// ---------- the architecture of Aurelith: each function builds one kind of place into a tile grid ----------
const { graph, hitExit, entry, DOOR } = require('./sim.js');
class R {
  constructor(a, b, doors, r) { this.a = a; this.b = b; this.w = a * 34 - 2; this.h = b * 20 - 2; this.F = this.h - 3; this.g = new Uint8Array(this.w * this.h); this.doors = doors; this.r = r; this.D = []; this.spots = []; this.press = []; this.extra = []; this.keep = new Uint8Array(this.w * this.h); this.sky = 0; this.box(0, 0, this.w, this.h, 0); this.frame(); }
  frame() { const { w, h } = this; this.raw(0, 0, w, 2, 1); this.raw(0, 0, 2, h, 1); this.raw(w - 2, 0, 2, h, 1); this.raw(0, h - 3, w, 3, 1); }
  at(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 1 : this.g[y * this.w + x]; }
  raw(x, y, ww, hh, v) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.g[j * this.w + i] = v; }
  box(x, y, ww, hh, v) { x |= 0; y |= 0; for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (i >= 2 && j >= 2 && i < this.w - 2 && j < this.h - 2) this.g[j * this.w + i] = v; }
  S(x, y, w, h) { this.box(Math.round(x), Math.round(y), Math.round(w), Math.round(h), 1); }
  A(x, y, w, h) { this.box(Math.round(x), Math.round(y), Math.round(w), Math.round(h), 0); }
  P(x, y, w, v = 2) { x = Math.round(x); y = Math.round(y); for (let i = x; i < x + w; i++) if (i >= 2 && i < this.w - 2 && y > 3 && y < this.F && this.at(i, y) === 0) this.g[y * this.w + i] = v; }
  V(x, y, w) { this.P(x, y, w, 5); }
  // a pit of spikes or deadly water sunk into the floor
  pit(x, w, v = 3) { x = Math.round(x); w = Math.round(w); if (w < 1) return; if (v === 4) this.raw(x, this.F, w, 2, 4); else { this.raw(x, this.F, w, 1, 0); this.raw(x, this.F + 1, w, 1, 3); } }
  d(kind, x, y, s = 1) { this.D.push([kind, +(+x).toFixed(1), Math.round(y), s]); }
  spot(x, y, k = 'high') { this.spots.push([Math.round(x), Math.round(y), k]); }
  // height of the floor under a point
  under(x, y) { x = Math.round(x); y = Math.round(y); while (y < this.h && ![1, 2].includes(this.at(x, y))) y++; return y; }
  // beams, haunches and broken vaulting, so that no ceiling is a ruled line
  vault() { const { w, r } = this; if (this.sky) { if (!this.doors.some(e => e.side === 'T')) this.open = 1; return; } const T = this.doors.filter(e => e.side === 'T'), ok = (x, W, H) => { if (T.some(e => x < e.p + 6 && x + W > e.p - 2)) return false; for (let i = x; i < x + W; i++) for (let j = 2; j < 2 + H + 5; j++) if (this.at(i, j)) return false; return true; }; const put = (x, W, H) => { x = Math.round(x); if (ok(x, W, H)) this.S(x, 2, W, H); }; for (const s of [0, 1]) if (r() < .75) { const a = I(r(2, 6)), b = I(r(1, 3)); put(s ? w - 2 - a : 2, a, b); if (r() < .5) put(s ? w - 2 - a - 3 : 2 + a, 3, 1); } for (let x = r(8, 16); x < w - 12; x += r(9, 20)) if (r() < .55) put(x, I(r(2, 6)), I(r(1, 2.6))); }
  // ---- doors: a safe stone lip, clear air, and something to climb from
  cutDoors() {
    const { w, h, F } = this;
    for (const e of this.doors.slice().sort((p, q) => 'LRTB'.indexOf(p.side) - 'LRTB'.indexOf(q.side))) {
      if (e.side === 'L' || e.side === 'R') { const L = e.side === 'L', f = e.p + 4, len = e.len || 5, x = L ? 0 : w - len - 2; this.raw(L ? 0 : w - len - 2, e.p - 1, len + 2, 5, 0); this.raw(L ? 0 : w - 2, e.p - 1, 2, 1, 1); if (F - f <= 7) this.raw(L ? 2 : w - 2 - len, f, len, F - f + 1, 1); else this.raw(L ? 2 : w - 2 - len, f, len, 2, 1); for (let i = L ? len + 2 : w - len - 3, n = 0; n < w - 14; i += L ? 1 : -1, n++) { let v = 0; for (let j = 0; j < 4; j++) if (this.at(i, e.p + j) === 1) v = 1; if (!v) break; this.raw(i, e.p - (n % 6 > 2 ? 1 : 0), 1, 4 + (n % 6 > 2 ? 1 : 0), 0); if (this.at(i, f) !== 1) this.raw(i, f, 1, 1, 1); }
        for (let i = 0; i < len + 2; i++) for (let j = -1; j < 4; j++) this.keep[(e.p + j) * w + x + i] = 1; }
      if (e.side === 'T') { this.raw(e.p, 0, 4, 2, 0); this.raw(e.p - 1, 2, 6, 5, 0); this.raw(e.p - 1, 5, 6, 1, 2); if (e.p - 1 < 2) this.raw(0, 5, 2, 1, 1); for (let i = -1; i < 5; i++) for (let j = 2; j < 5; j++) this.keep[j * w + e.p + i] = 1; }
      if (e.side === 'B') { this.raw(e.p - 4, F - 5, 12, 5, 0); this.raw(e.p - 4, F, 4, 3, 1); this.raw(e.p + 4, F, 4, 3, 1); this.raw(e.p, F, 4, 3, 0); e.land = [e.p + (e.p > w / 2 ? -2 : 5), F]; for (let i = -4; i < 8; i++) for (let j = 1; j < 6; j++) if (e.p + i >= 2 && e.p + i < w - 2) this.keep[(F - j) * w + e.p + i] = 1; }
    }
    for (let x = 2; x < w - 2; x++) if (this.at(x, F + 1) === 3 && this.at(x, F) === 1) this.g[(F + 1) * w + x] = 1;
    this.raw(0, 0, w, 2, this.open ? 0 : 1); this.raw(0, 0, 2, h, 1); this.raw(w - 2, 0, 2, h, 1); this.raw(0, h - 1, w, 1, 1);
    for (const e of this.doors) { if (e.side === 'L') this.raw(0, e.p, 2, 4, 0); if (e.side === 'R') this.raw(w - 2, e.p, 2, 4, 0); if (e.side === 'T') this.raw(e.p, 0, 4, 2, 0); if (e.side === 'B') this.raw(e.p, h - 3, 4, 3, 0); }
  }
  sim(gaze) { return graph(this.w, this.h, this.g, gaze); }
  // add ledges until every door can be reached from every other. Returns false when this layout cannot be saved.
  connect(max = 34) {
    for (let n = 0; n < max; n++) {
      const S = this.sim(false); let fix = null; const need = this.doors.filter(e => !e.secret); if (!need.length) return true;
      for (const e of need) { const st = entry(this, e); if (!st.fall && !S.std(st[0], st[1])) return false; const rc = S.reach(st), got = new Set(rc.exits.map(q => hitExit(this.doors, ...q))); if (rc.nodes.size < 3) return false; const miss = need.find(o => o !== e && !got.has(o)); if (miss) { fix = [rc.nodes, miss]; break; } }
      if (!fix) { const w = this.w, all = S.reach(entry(this, need[0])).nodes; let k = 0; for (const z of all) { if (k++ % 4) continue; const c = S.reach([z % w, z / w | 0]); if (!c.exits.length) { fix = [c.nodes, need[0]]; break; } } }
      if (!fix) return true; const [nodes, m] = fix, w = this.w; const t = m.side === 'L' ? [m.len + 5, m.p + 6] : m.side === 'R' ? [w - m.len - 6, m.p + 6] : m.side === 'T' ? [m.p + (this.r() < .5 ? -3 : 6), 8] : [m.p + 1, this.F - 1];
      const cand = []; for (const k of nodes) { const x = k % w, y = k / w | 0, up = y - t[1], s = Math.abs(x - t[0]) * .8 + (up > 0 ? up * 1.4 : -up * .3) + this.r(2.5); cand.push([s, x, y]); } cand.sort((a, b) => a[0] - b[0]); let done = false; const near = []; for (const [, x, y] of cand) { if (near.some(n => Math.abs(n[0] - x) < 3 && n[1] === y)) continue; near.push([x, y]); if (near.length > 9) break; if (this.step([x, y], t, S)) { done = true; break; } }
      if (!done) return false;
    } return false;
  }
  step(a, t, S) {
    const { r } = this, dir = Math.sign(t[0] - a[0]) || (r() < .5 ? -1 : 1), up = a[1] - t[1], tries = [];
    for (let k = 0; k < 90; k++) { const wd = 3 + (r() < .5 ? 1 : 0), dy = up > 0 ? Math.min(3, Math.max(1, up)) - (k > 40 ? r(2) | 0 : 0) : up < -2 ? -(1 + r(3) | 0) : r(2) | 0, dx = Math.round(r(up > 6 ? -7 : -3, 7)) * dir, x = a[0] + dx - (dx < 0 ? wd - 1 : 0), y = a[1] - dy; tries.push([x, y, wd, Math.abs(x + wd / 2 - t[0]) * .5 + Math.abs(y - t[1]) * 2 + (Math.abs(dx) < 2 ? 3 : 0) + r(3)]); }
    tries.sort((p, q) => p[3] - q[3]);
    for (const [x, y, wd] of tries) { if (x < 2 || x + wd > this.w - 2 || y < 5 || y >= this.F) continue; let ok = true; for (let i = 0; i < wd && ok; i++) for (let j = -3; j < 3; j++) { const v = this.at(x + i, y + j); if (j <= 0 ? v !== 0 : v === 2 || v === 3 && j < 2) { ok = false; break; } if (j === 0 && this.keep[y * this.w + x + i]) { ok = false; break; } } if (!ok) continue; this.raw(x, y, wd, 1, 2); const S2 = this.sim(false); const q = S2.reach(a); let hit = false; for (let i = 0; i < wd; i++) if (q.nodes.has(y * this.w + x + i)) hit = true; if (hit) return true; this.raw(x, y, wd, 1, 0); }
    return false;
  }
}
const I = Math.round;
// horizontal slabs with holes, one storey every `gap` rows
function storeys(R, gap, th, hole, fn) { const { w, F, r } = R; let k = 0; for (let y = F - gap; y > 8; y -= gap, k++) { R.S(2, y, w - 4, th); const n = w > 50 ? 2 : 1; for (let i = 0; i < n; i++) { const L = 5 + (w - 14 - hole) * (n === 1 ? (k % 2 ? r(.04, .3) : r(.65, .95)) : (i + r(.15, .75)) / n), x = I(L); R.A(x, y, hole, th); for (let q = y + gap - 3; q > y + 1; q -= 3) R.P(x + (k % 2 ? hole - 3 : 0), q, 3); if (gap > 5) R.P(x + (k % 2 ? 0 : hole - 3), y, 3); } if (fn) fn(y, k); } }
const ARCH = {
  // a great hall: daises, balconies on consoles, a chandelier to climb
  hall(R) { const { w, F, h, r } = R; const n = Math.max(1, w / 34 | 0); for (let i = 0; i < n; i++) { const c = (i + .5) * w / n, W = I(r(8, 13)); R.S(c - W / 2, F - 2, W, 2); if (r() < .5) R.S(c - W / 4, F - 4, W / 2, 2); } for (let y = F - 5; y > 7; y -= I(r(5, 7))) { const L = I(r(6, 12)); if (r() < .85) R.S(2, y, L, 1); if (r() < .85) R.S(w - 2 - L, y - 1, L, 1); if (w > 40 || h > 20) { const c = w * r(.35, .65); R.P(c - 3, y - 2, I(r(4, 7))); R.d('chandelier', c, y - 2); R.spot(c, y - 2); } R.spot(4, y); } },
  // tiered shelves for the dead
  gallery(R) { const { w, F, h, r } = R; for (let y0 = F, k = 0; y0 > 8; y0 -= 19, k++) for (let x = 7 + r(4); x < w - 12; x += r(9, 13)) { const q = r(), W = I(r(5, 8)), H = I(r(2, 5)); if (q < .45 && k === 0) { R.S(x, F - H, W, H); if (H > 3) R.S(x - 3, F - 2, 3, 2); R.spot(x + W / 2, F - H, 'floor'); } else R.P(x, y0 - 3, W); if (r() < .7) { R.P(x + r(-2, 3), y0 - 6 - (H > 3 ? 1 : 0), I(r(4, 6))); if (r() < .6) { R.P(x + r(2, 5), y0 - 9, 4); R.spot(x + 5, y0 - 9); } } } if (h > 20) for (let y = F - 13; y > 9; y -= 13) R.P(r(6, w - 14), y, 7); },
  // cramped corridors stacked on each other
  warren(R) { const { w, F, r } = R, gap = I(r(6, 7.4)); storeys(R, gap, 1, 5, (y, k) => { for (let x = 12 + r(8); x < w - 14; x += r(13, 22)) if (r() < .6) R.S(x, y + 1, 1 + (r() < .5 ? 1 : 0), gap - 5); R.spot(k % 2 ? w - 6 : 6, y); }); for (let x = 10 + r(8); x < w - 12; x += r(10, 20)) if (r() < .5) R.S(x, F - 2, I(r(2, 5)), 2); },
  // a chimney of stone with ledges winding round it
  shaft(R) { const { w, F, r } = R, t = I(r(3, 8)); for (let y = 2, a = t, b = t; y < F; y += 4) { a = Math.max(0, Math.min(10, a + I(r(-3, 3)))); b = Math.max(0, Math.min(10, b + I(r(-3, 3)))); R.S(2, y, a, 4); R.S(w - 2 - b, y, b, 4); } let s = r() < .5; for (let y = F - 3; y > 6; y -= 3, s = !s) { const W = I(r(4, 6)), x = s ? r(9, w / 2 - 3) : r(w / 2 - 1, w - 9 - W); if (r() < .25) R.S(x, y, W, 2); else R.P(x, y, W); if (r() < .2) R.spot(x + W / 2, y); } },
  // an old bridge, broken in places, over something you do not want to touch
  bridge(R) { const { w, F, r } = R, y = F - 4, v = R.wet ? 4 : 3; R.pit(9, w - 18, v); let x = 11; const up = []; while (x < w - 14) { const W = I(r(5, 10)); R.S(x, y, Math.min(W, w - 13 - x), 2); const px = x + I(W / 2) - 1; R.S(px, y + 2, 2, 5); up.push([x, W]); R.d('parapet', x + W / 2, y, W); x += W + I(r(3, 5)); } for (const [x, W] of up) if (r() < .55) { R.P(x + r(-2, W - 3), y - 3, 4); if (r() < .6) { R.P(x + r(0, W), y - 6, 4); R.spot(x + 3, y - 6); } } R.S(6, F - 2, 3, 2); R.S(w - 9, F - 2, 3, 2); if (R.h > 20) for (let y = F - 13; y > 8; y -= 4) for (let x = 6 + r(8); x < w - 10; x += r(12, 20)) R.P(x, y + I(r(2)), 5); },
  // the heads of drowned pillars
  pillars(R) { const { w, F, r, h } = R, v = R.wet ? 4 : 3; R.pit(8, w - 16, v); for (let x = 10, H = 2; x < w - 12; x += I(r(5, 7.4))) { H = Math.max(1, Math.min(h > 20 ? 12 : 8, H + I(r(-3, 3)))); const W = I(r(2, 4.4)); R.S(x, F - H, W, H + 2); if (r() < .25) R.spot(x + W / 2, F - H); } if (h > 20) for (let y = F - 14; y > 7; y -= 3) R.P(r(5, w - 10), y, I(r(4, 7))); },
  // a stepped shrine in the middle of the floor
  ziggurat(R) { const { w, F, r, h } = R, n = h > 20 ? 6 : 4, c = w * r(.42, .58), sw = Math.min(5, (w - 20) / 2 / n); for (let i = 0; i < n; i++) { const W = (n - i) * sw * 2 - sw; R.S(c - W / 2, F - 2 * (i + 1), W, 2); } R.spot(c, F - 2 * n, 'floor'); R.d('altar', c, F - 2 * n); for (const s of [-1, 1]) for (let y = F - 5; y > 7; y -= 6) { R.P(c + s * w * .36 - 3, y, 6); R.spot(c + s * w * .36, y); } },
  // one enormous flight of steps from corner to corner
  stairs(R) { const { w, F, r, h } = R, d = r() < .5 ? 1 : -1, n = Math.floor((h - 16) / 2), sw = Math.max(3, Math.floor((w - 16) / Math.max(1, n + 1))); for (let i = 0; i < n; i++) { const x = 8 + (i + 1) * sw, X = d > 0 ? x : w - x - sw, y = F - 2 * (i + 1); if (i < 2) R.P(X, y, sw); else R.S(X, y, sw, i % 4 === 0 && i > 3 ? 5 : 3); if (i === n - 1) R.S(d > 0 ? X : 2, y, d > 0 ? w - X : X + sw - 2, 3); if (i % 3 === 1) R.d('railing', X + sw / 2, y, sw); } if (n > 4) { const X = d > 0 ? w - 14 : 8; R.d('understair', X + 3, F); R.spot(X, F, 'floor'); } for (let y = 9, k = 0; y < h - 14; y += 5, k++) R.P(d > 0 ? r(6, w * .4) : r(w * .55, w - 12), y, 5); },
  // roofs above alleys
  roofs(R) { const { w, F, r, h } = R; let x = 7, last = 0; while (x < w - 12) { const W = I(r(7, 12)), H = I(r(4, Math.min(h - 12, 6 + h * .42))); const HH = Math.abs(H - last) > 7 ? last + Math.sign(H - last) * 6 : H; R.S(x, F - HH, W, HH); R.d('facade', x + W / 2, F, [W, HH]); if (r() < .6) R.d('chimney', x + r(1, W - 1), F - HH); if (r() < .4) R.spot(x + W / 2, F - HH); if (HH > 7 && W > 7 && r() < .7) { const y = F - 5; R.A(x, y, W, 5); R.S(x + 2, y, W - 4, 1); R.d('interior', x + W / 2, F, W); R.spot(x + W / 2, F, 'nook'); } const g = I(r(4, 6)); for (let y = F - 3, k = 0; y > F - HH - 1; y -= 3, k++) R.P(x + W + (k % 2 ? 0 : g - 3), y, 3); last = HH; x += W + g; } for (let y = F - 16; y > 7; y -= 5) for (let i = 0; i < w / 34; i++) { const X = r(5, w - 11); R.P(X, y, 6); R.d('ropebridge', X + 3, y, 6); } },
  // a street of tall houses with awnings and balconies
  street(R) { const { w, F, r, h } = R; for (let x = 8 + r(3); x < w - 14; x += r(12, 16)) { const W = I(r(7, 10)); R.d('house', x + W / 2, F, [W, I(Math.min(h - 7, r(9, 15)))]); let y = F - 3; R.P(x + (r() < .5 ? 0 : W - 5), y, 5); y -= 3; R.P(x + r(0, 3), y, W - 2); if (y > 9 && r() < .8) { y -= 3; R.P(x + r(0, W - 4), y, 4); R.spot(x + W / 2, y); } if (r() < .35) R.S(x + W, F - 2, 3, 2); } if (h > 20) storeysUp(R, 12); },
  // water where the road should be
  canal(R) { const { w, F, r, h } = R; let x = 9; while (x < w - 13) { const W = I(r(6, 11)); R.pit(x, Math.min(W, w - 10 - x), R.dry ? 3 : 4); if (W > 7) { R.P(x + W / 2 - 2, F - 2, 3); } if (r() < .6) R.P(x + r(-2, W - 3), F - 5, 5); x += W + I(r(4, 8)); } for (let y = F - 8; y > 7; y -= 4) for (let i = 0; i < w / 26; i++) { const X = r(5, w - 11); R.P(X, y + I(r(2)), 6); if (r() < .4) R.spot(X + 3, y); } R.d('waterwheel', w * r(.3, .7), F); },
  // timber lashed over stone; every level loose
  scaffold(R) { const { w, F, r } = R, bay = 11; for (let y = F - 3, k = 0; y > 5; y -= 3, k++) for (let x = 4 + (k % 2) * 5; x < w - 9; x += bay) if (r() < .72) { const W = I(r(5, 8)); R.P(x, y, W); if (r() < .16) R.spot(x + W / 2, y); } R.d('scaffold', w / 2, F, [w - 12, F - 6]); if (R.h > 20 && r() < .8) { const c = w * r(.3, .6); R.S(c, F - 11, 7, 11); R.d('unfinished', c + 3.5, F - 11, 7); } },
  // the raw deep: nothing here was ever measured
  cavern(R) { const { w, F, r, h } = R; let H = I(r(1, 4)), C = I(r(1, 5)); for (let x = 2; x < w - 2;) { const W = I(r(3, 6)); R.S(x, F - H, W, H); R.S(x, 2, W, C); H = Math.max(0, Math.min(h > 20 ? 9 : 5, H + I(r(-2.6, 2.6)))); C = Math.max(0, Math.min(h > 20 ? 9 : 4, C + I(r(-2.4, 2.4)))); x += W; } if (h > 20) for (let y = F - 9; y > 10; y -= I(r(4, 6))) for (let i = 0; i < w / 24; i++) { const X = r(4, w - 14), W = I(r(5, 10)); R.S(X, y + r(-1, 1), W, I(r(1, 3))); if (r() < .4) R.spot(X + W / 2, y); } for (let i = 0; i < w / 22; i++) R.P(r(6, w - 11), F - I(r(6, 9)), I(r(3, 6))); if (r() < .5) { const x = r(12, w - 22); R.A(x, F - 9, 9, 9); R.pit(x, I(r(6, 9)), r() < .6 ? 4 : 3); } },
  // two roads, one on the shoulders of the other
  viaduct(R) { const { w, F, r, h } = R, y = F - 7; R.S(5, y, w - 10, 2); const n = Math.max(1, w / 30 | 0); for (let i = 0; i < n; i++) { const x = I((i + r(.25, .75)) * w / n); R.A(x, y, 5, 2); R.P(x + 1, y + 4, 3); R.P(x, y, 5); } for (let x = 12; x < w - 12; x += I(r(10, 13))) if (r() < .55) R.S(x, F - 2, 3, 2); R.d('arches', w / 2, F, [w - 10, 5]); for (let q = y - 4; q > 7; q -= 4) for (let i = 0; i < w / 24; i++) { const X = r(5, w - 11); R.P(X, q, 6); if (r() < .3) R.spot(X + 3, q); } R.spot(w * .3, F, 'floor'); },
  // columns that still hold their roof
  colonnade(R) { const { w, F, r, h } = R; for (let x = 8; x < w - 11; x += 9) { R.S(x, F - 2, 3, 2); R.d('pillar', x + 1.5, F - 2, Math.min(h - 6, 12)); if (r() < .6) R.P(x - 1, F - 5, 5); } let on = r() < .5; for (let x = 6; x < w - 14; x += I(r(7, 11)), on = !on) if (on) { const W = I(r(7, 11)); R.S(x, F - 9, W, 1); R.spot(x + W / 2, F - 9); } if (h > 20) storeysUp(R, 13); },
  // shelves to the ceiling, and ladders nobody has moved
  library(R) { const { w, F, r } = R; for (let x = 5; x < w - 11; x += 12) { const top = 6 + I(r(4)); R.d('bookcase', x + 4, F, [8, F - top]); for (let y = F - 3, k = I(r(2)); y >= top; y -= 3, k++) { const X = k % 2 ? x : x + 3; R.P(X, y, 5); if (r() < .12) R.spot(X + 2, y); } if (r() < .5) R.S(x + 8, F - 9, 4, 1); } },
  // a tower gutted from the inside: half floors, left and right
  tower(R) { const { w, F, r } = R, t = R.a > 1 ? I(w * .22) : I(r(2, 5)); R.S(2, 2, t - 2, F); R.S(w - t, 2, t - 2, F); let s = r() < .5, k = 0; for (let y = F - 6; y > 7; y -= 6, s = !s, k++) { const L = I((w - 2 * t) * r(.42, .6)); R.S(s ? t : w - t - L, y, L, 1); R.P(s ? t + L + r(1, 3) : w - t - L - r(4, 6), y + 3, 4); if (r() < .5) R.spot(s ? t + 2 : w - t - 3, y); R.d(['window', 'shelf', 'window', 'cot'][k % 4], s ? t + 3 : w - t - 3, y); } },
  // chambers either side of a long drop
  well(R) { const { w, F, r } = R, c = I(w / 2), hw = 6; R.S(2, 2, c - hw - 2, F); R.S(c + hw, 2, w - c - hw - 2, F); R.A(2, F - 6, w - 4, 6); let s = r() < .5; for (let y = F - 10; y > 9; y -= 7, s = !s) { const L = c - hw - 4; R.A(s ? 4 : c + hw, y - 5, L, 5); R.spot(s ? 6 : w - 7, y, 'nook'); if (r() < .6) R.d(['cot', 'shelf', 'bones', 'jars', 'altar'][r(5) | 0], s ? 8 : w - 9, y); } for (let y = F - 3, k = 0; y > 6; y -= 3, k++) R.P(k % 2 ? c - hw : c + hw - 5, y, 5); },
  // domed kilns with the fire still in them
  kilns(R) { const { w, F, r, h } = R; for (let x = 9 + r(4); x < w - 15; x += r(12, 16)) { const H = I(r(3, 5.4)); R.S(x, F - H, 7, H); R.S(x + 2, F - H - 1, 3, 1); R.d('kiln', x + 3.5, F, [7, H]); if (H > 3) R.S(x - 2, F - 2, 2, 2); R.extra.push(['kjet', x + 9, F, I(r(3)) / 3]); if (r() < .7) { R.P(x + r(-1, 4), F - H - 4, 5); R.spot(x + 3, F - H - 4); } } for (let y = F - 11; y > 7; y -= 4) for (let i = 0; i < w / 22; i++) R.P(r(5, w - 11), y, 6); },
  // stamping hammers, still keeping time
  mill(R) { const { w, F, r, h } = R, n = Math.max(2, Math.floor((w - 22) / 10)); for (let i = 0; i < n; i++) if (r() < .8) R.press.push([I(12 + (i + .5) * (w - 24) / n), F, +(i * .37 % 1).toFixed(2)]); for (let x = 7; x < w - 12; x += I(r(11, 16))) { R.P(x, F - 9, 6); if (r() < .4) R.spot(x + 3, F - 9); } for (let y = F - 12; y > 7; y -= 3) for (let i = 0; i < w / 24; i++) R.P(r(5, w - 11), y, 5); R.S(5, F - 3, 3, 3); R.P(9, F - 6, 4); R.d('gears', w * .5, F); },
  // bricks stacked for walls that were never raised
  stacks(R) { const { w, F, r, h } = R; let x = 8; while (x < w - 11) { const W = I(r(3, 5.4)), H = I(r(2, h > 20 ? 9 : 6)); R.S(x, F - H, W, H); if (H > 4) { R.S(x - 2, F - 2, 2, 2); } R.d('brickstack', x + W / 2, F - H, W); if (r() < .3) R.spot(x + W / 2, F - H); x += W + (r() < .3 ? 0 : I(r(3, 6))); } for (let y = F - 9; y > 7; y -= 3) for (let i = 0; i < w / 26; i++) R.P(r(5, w - 11), y, I(r(4, 7))); },
  // open sky, a dead fountain, balconies looking down
  court(R) { const { w, F, r, h } = R; R.sky = 1; const c = w / 2; R.d(r() < .5 ? 'fountain' : 'deadtree', c, F); for (const s of [-1, 1]) for (let y = F - 3, k = 0; y > 7; y -= 3, k++) { const W = I(r(4, 9)); if (k % 2) { R.S(s < 0 ? 2 : w - 2 - W, y, W, 1); R.spot(s < 0 ? 4 : w - 5, y); } else R.P(s < 0 ? r(6, 12) : w - 12 - r(0, 6), y, 5); } for (let i = 1; i < w / 24; i++) R.S(w * i / (w / 24 | 0 || 1) - 2 + r(-3, 3), F - 2, 4, 2); },
  // a wall twenty feet thick with a road through it and a room over the road
  gatehouse(R) { const { w, F, r, h } = R, c = I(w / 2), W = I(Math.min(18, w * .42)); R.S(c - W / 2, F - 9, W, 4); R.S(c - W / 2, 2, 2, F - 14); R.S(c + W / 2 - 2, 2, 2, F - 14); R.d('portcullis', c, F, [W, 5]); for (const s of [-1, 1]) { R.P(c + s * (W / 2 + 2) - 2, F - 3, 4); R.P(c + s * (W / 2 + 4) - 2, F - 6, 4); } R.spot(c, F - 9); if (h > 20) storeysUp(R, 15); },
  // the top of the wall: merlons, wind, and a long way down
  battlement(R) { const { w, F, r, h } = R; R.sky = 1; for (let x = 7; x < w - 10; x += I(r(6, 9))) { const k = r(); if (k < .42) R.S(x, F - 2, 3, 2); else if (k < .7) { R.pit(x, I(r(3, 5)), 3); } else if (k < .85) { R.S(x, F - 4, 4, 4); R.S(x - 2, F - 2, 2, 2); R.d('turret', x + 2, F - 4); } if (r() < .5) { R.P(x + r(-1, 3), F - 5 - I(r(2)), 4); if (r() < .4) R.spot(x + 2, F - 6); } } if (h > 20) { const c = I(w * r(.3, .6)); R.S(c, F - 15, 8, 2); R.S(c + 1, F - 13, 2, 8); R.S(c + 5, F - 13, 2, 8); storeysUp(R, 9); } },
  // tower heads standing apart above the clouds
  spires(R) { const { w, F, r, h } = R; R.sky = 1; R.pit(8, w - 16, 3); let H = 4; for (let x = 10; x < w - 14;) { const W = I(r(4, 7)); H = Math.max(2, Math.min(h - 13, H + I(r(-4, 4)))); R.S(x, F - H, W, H + 2); R.d('spire', x + W / 2, F - H, W); if (r() < .3) R.spot(x + W / 2, F - H); x += W + I(r(4, 5.4)); } for (let y = F - 9; y > 7; y -= 3) for (let i = 0; i < w / 30; i++) R.P(r(5, w - 11), y, 5); },
  // a bell too big for its tower
  belfry(R) { const { w, F, r } = R, c = w / 2; R.S(2, 2, 3, F - 8); R.S(w - 5, 2, 3, F - 8); for (let y = F - 3, k = 0; y > 6; y -= 3, k++) { const s = k % 2 ? 1 : -1; R.P(c + s * (6 + (k % 3)) - 2, y, I(r(4, 6))); } R.d('greatbell', c, 2 + I(r(2, 5)), R.b > 1 ? 1.5 : 1.1); R.spot(c, F, 'floor'); if (R.b > 1) { R.S(c - 5, F - 12, 10, 1); R.spot(c, F - 12); R.d('bellframe', c, F - 12); } },
  // cells on two floors, all the doors open, nobody gone
  prison(R) { const { w, F, r, h } = R, y = F - 7; for (let x = 7; x < w - 9; x += 8) { R.S(x, y + 1, 1, 2); R.d('cell', x + 4, F, r(3) | 0); } let x = 6; while (x < w - 8) { const W = I(r(8, 15)); R.S(x, y, Math.min(W, w - 6 - x), 1); x += W + 4; } for (let x = 8 + r(6); x < w - 10; x += r(16, 24)) R.P(x, F - 3, 4); if (h > 20) storeysUp(R, 12); R.spot(w - 8, y); },
  // platforms hung on chains above the drop
  censers(R) { const { w, F, r, h } = R; R.pit(9, w - 18, R.wet ? 4 : 3); let y = F - 2; for (let x = 11; x < w - 13;) { const W = I(r(4, 6)); R.P(x, y, W); R.d('hangchain', x + W / 2, y, W); if (r() < .3) R.spot(x + W / 2, y); x += W + I(r(3, 4.4)); y = Math.max(8, Math.min(F - 2, y + I(r(-3, 3)))); } for (let q = F - 10; q > 7; q -= 4) for (let i = 0; i < w / 30; i++) { const X = r(5, w - 11); R.P(X, q, 5); R.d('hangchain', X + 2.5, q, 5); } },
  // the roof came down; the roof is now the stairs
  collapse(R) { const { w, F, r, h } = R, c = w * r(.35, .65), n = h > 20 ? 6 : 3; for (let i = 0; i < n; i++) { const W = (n - i) * r(4, 6) + 3; R.S(c - W * r(.4, .6), F - (i + 1) * 2, W, 2); } R.d('fallenroof', c, F); R.d('hole', c, 2); for (let i = 0; i < w / 14; i++) { const x = r(6, w - 10); R.P(x, F - I(r(5, h > 20 ? 20 : 9)), I(r(3, 7))); } R.spot(c, F - n * 2, 'floor'); for (let i = 0; i < 2; i++) { const x = r(7, w - 14); if (Math.abs(x - c) > 13) R.pit(x, I(r(3, 6)), 3); } },
  // somewhere small and kept
  chapel(R) { const { w, F, r, h } = R, c = w * (R.doors.some(e => e.side === 'R') ? (R.doors.some(e => e.side === 'L') ? .5 : .32) : .66); R.S(c - 6, F - 2, 12, 2); R.d('altar', c, F - 2); R.spot(c + 3, F - 2, 'floor'); R.spot(c - 4, F - 2, 'floor'); if (r() < .6) { R.P(5, F - 5, 5); R.P(w - 10, F - 5, 5); R.spot(7, F - 5); } if (h > 20) storeysUp(R, 9); },
  // one room, one story
  chamber(R) { const { w, F, r, h } = R; const k = r(); if (k < .5) { R.S(w * .62, F - 4, w * .3, 4); R.S(w * .62 - 3, F - 2, 3, 2); R.spot(w * .75, F - 4, 'floor'); } else { R.S(2, F - 6, w * .3, 1); R.P(w * .36, F - 3, 4); R.spot(5, F - 6); } R.P(w * .42, F - 7, 5); if (h > 20) storeysUp(R, 10); },
  // flat and wide: someone is meant to die here
  arena(R) { },
};
function storeysUp(R, from) { const { w, F, r } = R; for (let y = F - from, k = 0; y > 6; y -= 4, k++) for (let i = 0; i < Math.max(1, w / 28 | 0); i++) { const n = Math.max(1, w / 28 | 0), x = (i + r(.12, .62)) * w / n, W = I(r(5, 9)); if (r() < .4) R.S(x, y, W, 1); else R.P(x, y, W); if (r() < .3) R.spot(x + W / 2, y); } }
module.exports = { R, ARCH };
