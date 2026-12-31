'use strict';
// ---------- the journey clock, records and deeds ----------
// Rec is one store shared by every journey (localStorage 'devils-eye-records'); it never touches the saves.
// A journey carries its own clock in G.flags.run, so it is saved with it. A small side note per slot ('devils-eye-clock-N') keeps time, deaths and
// hits honest when the game is closed between two shrines.
const Rec = (() => {
  const KEY = 'devils-eye-records', fresh = () => ({ v: 1, runs: [], best: {}, gold: {}, ord: {}, deeds: {}, felled: {}, seen: {} }); let d = fresh();
  try { const q = JSON.parse(localStorage.getItem(KEY)); if (q && q.v === 1) d = Object.assign(fresh(), q); } catch { }
  return { get d() { return d; }, reset() { d = fresh(); }, save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { } } };
})();
const clockText = (s, tenths = 1) => { if (s === undefined || s === null || !isFinite(s)) return '--:--'; const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, q = s % 60, S = tenths ? (Math.floor(q * 100) / 100).toFixed(2).padStart(5, '0') : String(Math.floor(q)).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${S}` : `${m}:${S}`; };
// a dark corner so the clock reads on snow and paper alike
const dimCorner = (c, w, h) => { c.save(); c.translate(VW, 0); c.scale(w / 100, h / 100); c.fillStyle = rg(c, 0, 0, 30, 118, 'rgba(6,2,6,.82)', 'rgba(6,2,6,0)'); c.fillRect(-120, 0, 120, 120); c.restore(); };
const diffText = s => (s < 0 ? '\u2212' : '+') + clockText(Math.abs(s));

const Run = {
  BOSSES: ['osmund', 'maelis', 'thalassa', 'vulcar', 'unborn', 'angel', 'ysolde'],
  // a finished journey is entered in every category it satisfies: nothing has to be chosen beforehand
  CATS: {
    any: { name: 'Any Ending', rule: 'Reach either ending, by any road.', ok: () => true },
    rest: { name: 'Morning', rule: 'Sing her to sleep: all four verses, the true ending.', ok: r => r.end === 'rest' },
    whole: { name: 'The Whole Kingdom', rule: 'Every great one, verse, vitality shard, relic and lump of bloodsteel, then either ending.', ok: r => r.full },
    deathless: { name: 'Never Once Permitted', rule: 'Either ending without dying a single time.', ok: r => !r.deaths },
  },
  RULES: ['The clock starts when you first gain control, and stops when the ending is chosen.', 'It runs during play, talk, shops and choices. It rests in the satchel, the map, the options and between rooms.', 'Closing the game does not turn it back: time, deaths and wounds since the last shrine still count.', 'A journey counts for the gentlest trial it was ever set to.', 'A journey begun before the clock existed shows its time but sets no record.', 'Every creature, elite and ambush stands in the same place in every journey.'],
  STATES: { play: 1, dialog: 1, award: 1, shop: 1, choice: 1 },
  get cur() { return G.flags && G.flags.run; },
  begin(kind = 'new', n = 0) { G.flags.run = { id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), v: 1, kind, n, whole: 1, t: 0, real: 0, deaths: 0, hits: 0, splits: [], zones: {}, trial: Trial.list.indexOf(Trial.id) }; this.note(); },
  adopt() { if (!G.flags.run) G.flags.run = { id: 'old' + Date.now().toString(36), v: 1, kind: 'new', n: 0, whole: 0, t: G.play || 0, real: G.play || 0, deaths: 0, hits: 0, splits: [], zones: {}, trial: Trial.list.indexOf(Trial.id) }; },
  key(r, cat) { return `${r.kind === 'plus' ? 'plus' : 'new'}.${cat}.${Trial.list[r.trial]}`; },
  noteKey: () => 'devils-eye-clock-' + Save.slot,
  note() { const r = this.cur; if (!r || r.done) return; try { localStorage.setItem(this.noteKey(), JSON.stringify({ id: r.id, t: r.t, real: r.real, deaths: r.deaths, hits: r.hits, trial: r.trial })); } catch { } },
  recall() { const r = this.cur; if (!r || r.done) return; try { const n = JSON.parse(localStorage.getItem(this.noteKey())); if (n && n.id === r.id) { for (const k of ['t', 'real', 'deaths', 'hits']) r[k] = Math.max(r[k], n[k] || 0); r.trial = Math.min(r.trial, n.trial); } } catch { } },
  tick(dt, state) {
    const r = this.cur; if (!r || r.done || G.ord) return; r.real += dt; r.trial = Math.min(r.trial, Trial.list.indexOf(Trial.id));
    if (this.STATES[state] && !(G.trans && G.trans.out === false && G.trans.t === 0)) { r.t += dt; const z = G.room && G.room.b; if (z) r.zones[z] = (r.zones[z] || 0) + dt; }
    for (const b of this.BOSSES) if (G.flags['boss_' + b] && !r.splits.some(s => s[0] === b)) this.split(b);
    this.acc = (this.acc || 0) + dt; if (this.acc > 4) { this.acc = 0; this.note(); }
  },
  split(id) {
    const r = this.cur, late = !r.whole && r.t - (G.play || 0) < 2 && !r.splits.length; r.splits.push([id, r.t]); if (BOSS_INFO[id]) { Rec.d.felled[id] = 1; Rec.save(); } if (late || !r.whole) return;
    const b = Rec.d.best[this.key(r, 'any')], q = b && b.splits.find(s => s[0] === id); this.flash = { id, t: r.t, d: q ? r.t - q[1] : null, at: G.time };
  },
  finish(end) {
    const r = this.cur; if (!r || r.done) return; r.done = 1; r.end = end; r.full = Tally.full(); r.splits.push(['end', r.t]); r.pct = Tally.pct(); r.date = new Date().toISOString().slice(0, 10); r.won = [];
    const D = Rec.d; if (r.whole) {
      for (const c in this.CATS) if (this.CATS[c].ok(r)) { const k = this.key(r, c), b = D.best[k]; if (!b || r.t < b.t) { r.won.push(c); D.best[k] = { t: r.t, real: r.real, deaths: r.deaths, hits: r.hits, date: r.date, splits: r.splits.map(s => s.slice()) }; } }
      // the best single stretch before each great one, whatever the rest of the journey was like
      const g = D.gold[this.key(r, 'any')] = D.gold[this.key(r, 'any')] || {}; let p = 0, from = 'start'; for (const [id, t] of r.splits) { const k = from + '>' + id, s = t - p; if (!g[k] || s < g[k]) g[k] = s; p = t; from = id; }
    }
    D.runs.unshift({ t: r.t, real: r.real, deaths: r.deaths, hits: r.hits, trial: r.trial, kind: r.kind, n: r.n, end, pct: r.pct, full: r.full, whole: r.whole, date: r.date, splits: r.splits.slice(), won: r.won }); D.runs.length = Math.min(D.runs.length, 60); Rec.save(); Deeds.ending(r); Save.write();
  },
};

// ---- what has been found, out of all there is
const Tally = {
  all() {
    if (this.L) return this.L; const L = this.L = { bosses: Run.BOSSES.slice(), verses: [1, 2, 3, 4], shards: [], relics: [], ore: [], stones: [] };
    for (const id in ROOMS) (ROOMS[id].O || []).forEach(([t, , , data, k5], i) => { const key = k5 || id + ':' + t + i; if (t === 'vessel') L.shards.push(key); if (t === 'ore') L.ore.push(key); if (t === 'relic') L.relics.push(data); if (t === 'lore' && !L.stones.includes(data)) L.stones.push(data); });
    for (const s in SHOPS) for (const i of SHOPS[s]) if (i.relic) L.relics.push(i.id); L.relics = [...new Set(L.relics)]; L.places = Object.keys(ROOMS).filter(r => LAYOUT[r]); return L;
  },
  rows(f = G.flags, h = G.hero || { relics: [] }, seen = G.visited) {
    const L = this.all(), n = (a, ok) => [a.filter(ok).length, a.length];
    return [['Great ones', ...n(L.bosses, b => f['boss_' + b] || b === 'ysolde' && f.ended)], ['Verses', ...n(L.verses, i => f['verse' + i])], ['Vitality shards', ...n(L.shards, k => f[k])], ['Relics', ...n(L.relics, k => h.relics.includes(k))], ['Bloodsteel', ...n(L.ore, k => f[k])], ['Inscriptions', ...n(L.stones, k => f['read_' + k])], ['Places', ...n(L.places, r => seen[r])]];
  },
  full() { return this.rows().slice(0, 5).every(r => r[1] >= r[2]); },
  pct(...a) { const R = this.rows(...a); return Math.floor(R.reduce((a, r) => a + r[1] / Math.max(1, r[2]), 0) / R.length * 1000) / 10; },
};

// ---- deeds: kept for good, shown in the Hall
const DEEDS = {
  osmund: ['Past Curfew', 'Fell the Gravewarden.'], maelis: ['The Last Guest', 'Fell the Rose Widow.'], thalassa: ['A Rest, Marked', 'Fell the Choirmother.'], vulcar: ['Eleven Thousand and Two', 'Fell the Furnace Saint.'], unborn: ['Something Blinked', 'Fell the Unborn Eye.'], angel: ['Farewell Kept', 'Take the Lycoris Angel into yourself.'],
  wake: ['The Unsleeping Queen', 'Take her place.'], rest: ['Morning', 'Sing all four verses.'],
  nohit: ['Untouched', 'Fell a great one without a wound.'], deathless: ['Never Once Permitted', 'Finish a journey without dying.'], swift: ['Before the Candles Burn Down', 'Finish a journey in under two hours.'], whole: ['The Whole Kingdom', 'Finish with every great one, verse, shard, relic and lump of bloodsteel.'], walker: ['Every Door in Morvane', 'Set foot in every place.'], reader: ['What the Stones Remember', 'Read every inscription.'],
  clash: ['Steel Answers', 'Meet a blow with a blow, fifty times.'], perfect: ['A Hair\'s Breadth', 'Slip a hundred blows at the last moment.'],
  plus: ['Again, Little Princess', 'Finish a journey in New Game Plus.'], rush: ['The Long Procession', 'Fell six great ones in a row.'], court: ['The Whole Court', 'Fell all seven without mending between them.'], pit: ['Ten Floors Down', 'Reach the tenth floor of the Pit Without a Floor.'], pits: ['Every Pit Emptied', 'Clear the pit of every region.'], race: ['Ahead of Your Own Ghost', 'Beat your own best time on a pilgrimage.'],
  devil1: ['The Devil Takes Notice', 'Fell a great one on Devil.', 1], devilend: ['Nothing Is Allowed to Die', 'Finish a journey begun on Devil and never softened.', 1], devilrest: ['He Lets You Sleep', 'Reach Morning on an unsoftened Devil journey.', 1], devilcourt: ['All Seven, All at Once', 'Clear the Whole Court on Devil.', 1], devilnohit: ['Not One Drop', 'Fell a great one on Devil without a wound.', 1],
};
const Deeds = {
  has: id => !!Rec.d.deeds[id],
  give(id) { if (!DEEDS[id] || Rec.d.deeds[id]) return false; Rec.d.deeds[id] = new Date().toISOString().slice(0, 10); Rec.save(); (G.deedQ = G.deedQ || []).push(id); Snd.s('secret'); return true; },
  count(k) { const s = Rec.d.seen; s[k] = (s[k] || 0) + 1; if (k === 'clash' && s[k] >= 50) this.give('clash'); if (k === 'perfect' && s[k] >= 100) this.give('perfect'); if (s[k] % 10 === 0) Rec.save(); },
  boss(id, clean) { this.give(id); if (clean) this.give('nohit'); if (Trial.id === 'devil') { this.give('devil1'); if (clean) this.give('devilnohit'); } },
  ending(r) { this.give(r.end); if (!r.whole) return; if (!r.deaths) this.give('deathless'); if (r.t < 7200) this.give('swift'); if (r.full) this.give('whole'); if (r.kind === 'plus') this.give('plus'); if (r.trial === 2 && !G.flags.trialBroken) { this.give('devilend'); if (r.end === 'rest') this.give('devilrest'); } },
  draw(c, dt) { const Q = G.deedQ; if (!Q || !Q.length) return; G.deedT = (G.deedT || 0) + dt; const t = G.deedT, a = clamp(Math.min(t * 3, (4.4 - t) * 2), 0, 1); if (t > 4.4) { Q.shift(); G.deedT = 0; return; } const d = DEEDS[Q[0]]; c.save(); c.globalAlpha = a; const y = 40 - (1 - a) * 24; Dk.hex(c, VW / 2, y, 430, 54, 0, 20); c.fillStyle = 'rgba(8,2,6,.92)'; c.fill(); c.strokeStyle = d[2] ? 'rgba(230,40,56,.95)' : 'rgba(180,160,156,.6)'; c.lineWidth = 1.5; c.stroke(); Dk.eye(c, VW / 2 - 178, y, 20, clamp(t * 2 - .3, .05, 1)); text(c, d[0], VW / 2 + 12, y + 2, 20, '#f0e4e0', 'center', { sp: 1 }); text(c, d[1], VW / 2 + 12, y + 20, 13.5, '#a89a9c', 'center', { it: 1 }); c.restore(); },
};

(() => {
  // time
  const up0 = update; update = function (dt) { const s = G.state; up0(dt); Run.tick(dt, s); };
  const cg0 = continueGame; continueGame = function () { cg0(); if (G.state === 'play') { Run.adopt(); Run.recall(); if (G.flags.ended) G.flags.run.done = 1; } };
  const uc0 = updateChoice; updateChoice = function (dt) { const was = G.flags.ended; uc0(dt); if (!G.ord && G.state === 'cards' && G.flags.ended && (!was || !(Run.cur && Run.cur.done))) Run.finish(G.flags.ended); };
  const H = Hero.prototype, die0 = H.die, hurt0 = H.hurt;
  H.die = function () { const r = Run.cur; if (r && !G.ord && !r.done) r.deaths++; const x = die0.call(this); Run.note(); return x; };
  H.hurt = function (d, dir, o) { const hp = this.hp, cad = this.cad, x = hurt0.call(this, d, dir, o); if (this.hp < hp) { const r = Run.cur; if (r && !G.ord && !r.done) r.hits++; if (G.boss) G.boss.touched = 1; if (G.ord) Ord.wound(hp - this.hp); } return x; };
  const cl0 = H.clash; H.clash = function (f) { cl0.call(this, f); Deeds.count('clash'); };
  const pf0 = H.onPerfect; H.onPerfect = function (S) { if (pf0) pf0.call(this, S); Deeds.count('perfect'); };
  const bf0 = Boss.prototype.die; Boss.prototype.die = function (...a) { if (!this.down) Deeds.boss(this.id, !this.touched && this.max > 100); return bf0.apply(this, a); };
  // the bodies the pages look for
  const mt0 = makeThing; makeThing = function (t, x, y, data, key) { const o = mt0(t, x, y, data, key); if (o && t === 'lore' && o.use) { const u = o.use; o.use = function () { if (!G.flags['read_' + data]) { G.flags['read_' + data] = 1; if (Tally.all().stones.every(k => G.flags['read_' + k])) Deeds.give('reader'); } u.call(this); }; } return o; };
  const eb0 = enterBy; enterBy = function (r, e) { eb0(r, e); if (!G.ord && Tally.all().places.every(k => G.visited[k])) Deeds.give('walker'); };
  // on screen
  const hud0 = drawHUD; drawHUD = function (c, dt) {
    hud0(c, dt); const r = Run.cur, o = G.opts.clock || 0; if (G.ord || !r || !o || G.scene) return; const x = VW - 26; dimCorner(c, o > 1 ? 300 : 210, o > 1 ? 104 + r.splits.slice(-4).length * 18 : 74); text(c, clockText(r.t), x, 40, 24, r.done ? '#e8b8a8' : '#e6d8d4', 'right', { sp: 1 }); let y = 62;
    if (o > 1) { text(c, `${r.deaths} ${r.deaths === 1 ? 'death' : 'deaths'}   ${r.hits} ${r.hits === 1 ? 'wound' : 'wounds'}`, x, y, 14, '#b0a2a4', 'right'); y += 22; const b = Rec.d.best[Run.key(r, 'any')]; for (const [id, t] of r.splits.slice(-4)) { const q = b && b.splits.find(s => s[0] === id), n = id === 'end' ? 'The End' : BOSS_INFO[id].name; text(c, n, x - 150, y, 14, '#b0a2a4', 'right'); text(c, clockText(t, 0), x - 78, y, 14, '#d6c8c4', 'right'); if (q && r.whole) text(c, diffText(t - q[1]).replace(/\.\d+$/, ''), x, y, 14, t <= q[1] ? '#9fd0a8' : '#ff8a84', 'right'); y += 18; } }
    const F = Run.flash; if (F && G.time - F.at < 6) { const a = clamp((6 - (G.time - F.at)), 0, 1); c.save(); c.globalAlpha = a; Dk.hex(c, VW / 2, 90, 400, 34, 0, 14); c.fillStyle = 'rgba(8,2,6,.86)'; c.fill(); text(c, `${BOSS_INFO[F.id].name}  ${clockText(F.t)}${F.d === null ? '' : '   ' + diffText(F.d)}`, VW / 2, 96, 20, F.d === null ? '#e6d8d4' : F.d <= 0 ? '#9fd0a8' : '#ff8a84', 'center', { sp: 1 }); c.restore(); }
  };
  const dr0 = draw; draw = function (dt) { dr0(dt); if (G.deedQ && G.deedQ.length) { const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; Deeds.draw(c, dt); } };
  // great ones already felled in any saved journey
  for (const n of [1, 2, 3]) try { const d = JSON.parse(localStorage.getItem(Save.key(n))); if (d && d.flags) for (const b of Run.BOSSES) if (d.flags['boss_' + b]) Rec.d.felled[b] = 1; } catch { }
})();
