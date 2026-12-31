'use strict';
// ---------- Max asked on 2026-12-25: the journey with six hours on it loads at a travel station ----------
// Only the place changes. Done once per browser; the journey as it was is kept under "devils-eye-backup-<slot>-2026-12-25". It loads at the bell until he rests at another Eye.
const SaveMove = {
  KEY: 'devils-eye-move-2026-12-25',
  // the nearest station in the zone of the Eye he rested at
  near(s) { const at = Stations.at([s.room, s.x / T, s.y / T]), z = ROOMS[s.room].b, d = r => { const a = Stations.at([r, ...STATIONS[r]]); return Math.hypot(a[0] - at[0], a[1] - at[1]); }, all = Object.keys(STATIONS).filter(r => ROOMS[r] && LAYOUT[r]), own = all.filter(r => ROOMS[r].b === z); return (own.length ? own : all).sort((a, b) => d(a) - d(b))[0]; },
  run() {
    if (localStorage.getItem(this.KEY)) return; const L = []; for (const n of [1, 2, 3]) { const s = localStorage.getItem(Save.key(n)); let d = null; try { d = JSON.parse(s); } catch { } if (d && d.flags && d.shrine && LAYOUT[d.shrine.room] && d.play >= 5.5 * 3600 && d.play < 7.5 * 3600) L.push([Math.abs(d.play - 6.4 * 3600), n, d, s]); }
    if (!L.length) return; const [, n, d, s] = L.sort((a, b) => a[0] - b[0])[0]; localStorage.setItem(`devils-eye-backup-${n}-2026-12-25`, s); if (localStorage.getItem(`devils-eye-backup-${n}-2026-12-25`) !== s) return;
    d.flags.at_bell = [this.near(d.shrine), d.shrine.room]; localStorage.setItem(Save.key(n), JSON.stringify(d)); localStorage.setItem(this.KEY, 'slot ' + n);
  },
  stand() {
    const b = G.flags.at_bell; if (!b || G.state !== 'play') return; if (!STATIONS[b[0]] || !G.shrine || G.shrine.room !== b[1]) { delete G.flags.at_bell; return; }
    const [x, y] = STATIONS[b[0]], h = G.hero; loadRoom(b[0]); h.x = (x + .5) * T - 64; h.y = y * T; h.vx = h.vy = 0; h.dir = 1; h.auto = null; h.inv = 2; h.safe = [h.x, h.y]; h.to('move'); h.snapCloth(); snapCam(); G.fade = 1; In.clear(); toast('You wake beside the bell of ' + ROOMS[b[0]].name); Save.write();
  },
};
// ---------- and that same journey has everything there is to find: every bell, Eye, gift, item and page. No great one is felled by it, and no scene is taken away ----------
const SaveAll = {
  KEY: 'devils-eye-all-2026-12-25',
  fill(d) {
    const f = d.flags, once = (k, fn) => { if (!f[k]) { f[k] = 1; if (fn) fn(); } }, h = { maxhp: d.maxhp, maxblood: d.maxblood, hp: 0, relics: (d.relics || []).slice(), weapon: d.weapon }, worn = MAX_WORN; d.ab = Object.assign({}, d.ab); for (const a in ABILITIES) d.ab[a] = 1;
    d.visited = d.visited || {}; for (const id in ROOMS) if (LAYOUT[id] && Object.keys(ROOMS[id].X || {}).length) { d.visited[id] = d.visited[id] || 1; for (const g of ROOMS[id].gate || []) if (/^lever/.test(g[4])) f[g[4]] = 1; (ROOMS[id].O || []).forEach(([t, , , data, k5], i) => { const key = k5 || id + ':' + t + i; if (t === 'vessel') once(key, () => h.maxhp++); else if (t === 'relic' || t === 'ore' || t === 'verse') once(key); else if (t === 'lever') f[data] = 1; else if (t === 'lore') f['read_' + data] = 1; }); }
    for (let i = 1; i < 5; i++) f['verse' + i] = 1; for (const s in SHOPS) for (const i of SHOPS[s]) once('buy_' + i.id, () => { if (s === 'nib' && i.buy) i.buy(h); }); MAX_WORN = worn; f.ore = 0;
    KIDS.forEach((k, i) => { f['kid_' + i] = 1; }); SWORDS.forEach((s, i) => { f['sword_' + i] = 1; }); for (const b in BEASTS) f['beast_' + b] = 1; for (const b in RESTS) f['sat_' + b] = 1;
    for (const v in VEINS) { f['deep_' + v] = 1; delete f['off_' + v]; } for (const v in VOWS) if (VOWS[v].from) f['vow_' + v] = 1; f.told_veins = 1; f.angel = 1; f.form = f.form || 'auren';
    for (const r in STATIONS) f['st_' + r] = 1; f.all_open = 1; // all_open: the map travels to every Eye, and the Eye holds every vein, without a great one felled
    d.relics = [...new Set([...h.relics, ...Object.keys(RELICS)])]; d.maxhp = h.maxhp; d.maxblood = h.maxblood; d.weapon = 3; d.tears = Math.max(d.tears || 0, 9999); if (f.run) f.run.whole = 0; return d;
  },
  // only the journey SaveMove has chosen, and only while it is still that long journey
  run() {
    if (localStorage.getItem(this.KEY)) return; const n = +(/^slot ([123])$/.exec(localStorage.getItem(SaveMove.KEY) || '') || [])[1]; if (!n) return; const s = localStorage.getItem(Save.key(n)); let d = null; try { d = JSON.parse(s); } catch { } if (!d || !d.flags || !(d.play >= 5.5 * 3600)) return;
    const k = `devils-eye-backup-${n}-2026-12-25-before-all`; localStorage.setItem(k, s); if (localStorage.getItem(k) !== s) return; localStorage.setItem(Save.key(n), JSON.stringify(this.fill(d))); localStorage.setItem(this.KEY, 'slot ' + n);
  },
};
{ const free = Stations.free; Stations.free = () => !!G.flags.all_open || free(); const cap = Object.getOwnPropertyDescriptor(Veins, 'cap').get; Object.defineProperty(Veins, 'cap', { configurable: true, enumerable: true, get() { const c = cap.call(this); return G.flags.all_open ? Math.max(c, Object.keys(VEINS).length) : c; } }); }
try { SaveMove.run(); SaveAll.run(); } catch (e) { console.warn('savemove', e); }
{ const c0 = continueGame; continueGame = function () { const r = c0.apply(this, arguments); SaveMove.stand(); return r; }; }
