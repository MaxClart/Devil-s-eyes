'use strict';
// ---------- a one-time gift Max asked for on 2026-12-24: the journey with four hours on it has everything found and every great one felled ----------
// Runs once per browser. The journey as it was is kept under "devils-eye-backup-<slot>-2026-12-24". Safe to delete this file and its line in index.html afterwards.
const Gift = {
  KEY: 'devils-eye-gift-2026-12-24',
  // everything there is, added to a saved journey. Things already taken are not given twice
  all(d) {
    const f = d.flags, once = (k, fn) => { if (!f[k]) { f[k] = 1; if (fn) fn(); } }, h = { maxhp: d.maxhp, maxblood: d.maxblood, hp: 0, relics: d.relics.slice(), ab: Object.assign({}, d.ab) }, worn = MAX_WORN;
    for (const b of Run.BOSSES) { f['boss_' + b] = 1; f['met_' + b] = 1; } f.angel = 1; f.ended = f.ended || 'rest'; f.form = f.form || 'auren'; for (const a in ABILITIES) h.ab[a] = 1;
    d.visited = d.visited || {}; for (const id in ROOMS) { d.visited[id] = d.visited[id] || 1; const R = ROOMS[id]; for (const g of R.gate || []) if (typeof g[4] === 'string') f[g[4]] = 1; (R.O || []).forEach(([t, , , data, k5], i) => { const key = k5 || id + ':' + t + i; if (t === 'vessel') once(key, () => h.maxhp++); else if (t === 'relic' || t === 'ore' || t === 'verse') once(key); else if (t === 'lever') f[data] = 1; if (t === 'lore') f['read_' + data] = 1; }); }
    for (let i = 1; i < 5; i++) f['verse' + i] = 1; for (const s in SHOPS) for (const i of SHOPS[s]) once('buy_' + i.id, () => { if (s === 'nib' && i.buy) i.buy(h); }); MAX_WORN = worn; f.ore = 0;
    for (const k of ['wick1', 'corvin1', 'corvin2', 'hale1', 'nib1', 'bram1', 'board1', 'kidsPaid', 'namesPaid']) f[k] = 1; once('haleDone', () => h.maxhp++);
    KIDS.forEach((k, i) => { f['kid_' + i] = 1; }); SWORDS.forEach((s, i) => { f['sword_' + i] = 1; }); for (const b in BEASTS) f['beast_' + b] = 1; for (const b in RESTS) f['sat_' + b] = 1; f.memory = MEMORY.length;
    let room = 4 + Run.BOSSES.length; for (const v in VEINS) if (f['deep_' + v] && !f['off_' + v]) room--; for (const v in VEINS) if (!f['deep_' + v]) { f['deep_' + v] = 1; if (room-- <= 0) f['off_' + v] = 1; } for (const v in VOWS) if (VOWS[v].from) f['vow_' + v] = 1; f.told_veins = 1;
    d.relics = [...new Set([...h.relics, ...Object.keys(RELICS)])]; d.maxhp = h.maxhp; d.maxblood = h.maxblood; d.ab = h.ab; d.weapon = 3; d.tears = Math.max(d.tears || 0, 9999); if (f.run) f.run.whole = 0; return d;
  },
  find() { const L = []; for (const n of [1, 2, 3]) { let d = null; try { d = JSON.parse(localStorage.getItem(Save.key(n))); } catch { } if (d && d.flags) L.push([n, d]); } return { any: L.length, hit: L.filter(([, d]) => d.play >= 3.5 * 3600 && d.play < 5 * 3600).sort((a, b) => Math.abs(a[1].play - 4.25 * 3600) - Math.abs(b[1].play - 4.25 * 3600))[0] }; },
  run() {
    if (localStorage.getItem(this.KEY)) return null; const { any, hit } = this.find(); if (!any) return null; if (!hit) { localStorage.setItem(this.KEY, 'no journey near four hours'); return null; }
    const [n, d] = hit; localStorage.setItem(`devils-eye-backup-${n}-2026-12-24`, localStorage.getItem(Save.key(n))); localStorage.setItem(Save.key(n), JSON.stringify(this.all(d))); for (const b of Run.BOSSES) Rec.d.felled[b] = Rec.d.felled[b] || 1; Rec.save(); localStorage.setItem(this.KEY, 'slot ' + n); return n;
  },
};
try { Gift.slot = Gift.run(); } catch (e) { console.warn('gift', e); }
