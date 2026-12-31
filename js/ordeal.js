'use strict';
// ---------- ordeals: fights, pits and races apart from the story ----------
// While G.ord exists nothing is written to a save. An ordeal is plain data (the same shape a community pack uses, see mods/README.md):
//  { id, name, text, group, trial?, hp, kit?, mend?, nohit?, noheal?, mod?, stages: [ {boss:'osmund'} | {arena, waves:[['guard','echo*'],...]} | {race:{from,at,to,visit?}} ] }
// A '*' after a creature's name makes it a marked elite.
const KITS = [
  { name: 'The Dancer', text: 'Quick dodges and a wide cadence.', worn: ['feather', 'rose'] },
  { name: 'The Reaper', text: 'Heavy blows that burn and break stances.', worn: ['cinder', 'heelnail'] },
  { name: 'The Penitent', text: 'Quick mending, blood for every perfect dodge.', worn: ['ring', 'choirbell'] },
  { name: 'The Martyr', text: 'Stronger near death, and every kill gives blood.', worn: ['thorn', 'ribcharm'] },
];
const ARENAS = {}; // built once per region: a closed floor with a few ledges
const arenaOf = b => ARENAS[b] = ARENAS[b] || { name: REGIONS[b].name, b, w: 40, h: 18, custom: 1, bare: 1, X: {}, S: [], P: [[6, 11, 5], [29, 11, 5], [17, 8, 6]], O: [], F: [], D: [] };

const Ord = {
  list: [], packs: [],
  get(id) { return this.list.find(o => o.id === id) || this.packs.find(o => o.id === id); },
  recKey: (id, trial) => id + '@' + trial,
  best(id, trial = this.trial) { return Rec.d.ord[this.recKey(id, trial)]; },
  trial: 'nightmare', kit: 0, form: 'auren',
  open(o) { // may it be played yet? Great ones wait until they have been felled in a journey, so nothing is spoiled
    const F = Rec.d.felled; if (o.pack || o.test) return true; if (o.need) return o.need.every(b => F[b]); return true;
  },
  start(o, opt = {}) {
    G.trans = G.later = G.dlg = G.shop = G.choice = G.pz = null; G.cards = null; const trial = o.trial || opt.trial || this.trial, kit = o.kit !== undefined ? KITS[o.kit] : KITS[opt.kit === undefined ? this.kit : opt.kit];
    const S = G.ord = { o, trial, kit: o.kit === undefined ? this.kit : o.kit, i: -1, t: 0, hits: 0, lost: 0, splits: [], end: null, form: opt.form || this.form, rec: [], wave: 0, seed: hash(o.id) };
    Trial.mod = o.mod ? Object.assign({}, TRIALS[trial], o.mod) : null; Trial.last = -9; G.stain = null; G.play = 0; G.region = null; G.gazing = false; G.gaze = 0; G.toasts = []; G.entry = null;
    const h = G.hero = new Hero(); h.maxhp = o.hp || 7; h.hp = h.maxhp; h.maxblood = 100; h.blood = 50; h.weapon = o.weapon === undefined ? 3 : o.weapon; h.ab = { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, storm: 1, awake: 1, parry: 1 }; h.relics = Object.keys(RELICS).filter(r => !RELICS[r][3]); h.worn = kit.worn.slice();
    document.body.classList.add('play'); this.next(); S.ghost = Ghost.load(o, trial); In.clear();
  },
  flags(S) { const f = { trial: S.trial, ord: 1, angel: 1, form: S.form, toldDebt: 1, toldCamp: 1, mark_ward: 1, mark_frenzy: 1, mark_weep: 1 }; for (const b of Run.BOSSES) f['met_' + b] = 1; return f; },
  next() {
    const S = G.ord, h = G.hero, o = S.o; S.i++; const s = S.stage = S.o.stages[S.i]; G.flags = this.flags(S); G.visited = {}; G.dead = {}; G.boss = null; G.quiet = 1; S.wave = 0; S.gap = 0; S.queue = [];
    if (S.i && o.mend) h.hp = Math.min(h.maxhp, h.hp + o.mend); if (S.i) h.blood = Math.max(h.blood, 50);
    let room = s.boss ? this.room(s.boss) : s.race ? s.race.from : null; if (s.arena || s.waves) { ROOMS['@ord'] = typeof s.arena === 'object' ? Object.assign({ custom: 1 }, s.arena) : arenaOf(s.arena || 'crypt'); paintCache.forEach((v, k) => { if (k.startsWith('@ord')) paintCache.delete(k); }); room = '@ord'; }
    loadRoom(room); G.quiet = 0; G.banner = null; const R = G.room, floor = (R.h - FLOOR) * T;
    if (s.race) { for (const id in ROOMS) for (const g of ROOMS[id].gate || []) G.flags[g[4]] = 1; loadRoom(room); G.banner = null; const e = s.race.at && R.exits[s.race.at]; if (e) { enterBy(room, s.race.at); h.auto = null; } else { const q = G.things.find(k => k.t === 'shrine'); h.x = q ? q.x : 6 * T; h.y = q ? q.y : floor; } }
    else if (s.boss) { const b = R.def.O.find(q => q[0] === 'boss'), x = (b[1] + .5) * T, left = x > R.w * T / 2; h.x = clamp(left ? x - 560 : x + 560, 5.2 * T, (R.w - 5.2) * T); h.y = groundUnder(h.x, b[2] * T - 20); h.dir = left ? 1 : -1; G.things = G.things.filter(k => k.t !== 'npc' && k.t !== 'shrine'); }
    else { const at = s.at || [R.w / 2, null]; h.x = at[0] * T; h.y = at[1] === null ? groundUnder(h.x, floor - 60) : at[1] * T; }
    h.vx = h.vy = 0; h.to('move'); h.form = S.form; h.swcd = 0; if (h.form === 'angel' && !h.ahair) { h.ahair = [0, 1, 2, 3, 4, 5].map(i => new Chain(10, 8 + i % 3 * .9, 160, .5)); h.ahair.forEach(q => q.snap(h.x, h.y - 100, -h.dir)); } h.safe = [h.x, h.y]; h.inv = 1; h.debt = 0; h.auto = { dir: 0, t: 1.1 }; h.snapCloth(); snapCam(); G.state = 'play'; G.fade = 1; S.ready = 1.1; S.stageAt = S.t; S.stageHits = S.hits;
  },
  room(b) { this.rooms = this.rooms || {}; if (!this.rooms[b]) for (const id in ROOMS) for (const q of ROOMS[id].O || []) if (q[0] === 'boss') this.rooms[q[3]] = id; return this.rooms[b]; },
  wound(n) { const S = G.ord; if (!S || S.end) return; S.hits++; S.lost += n; if (S.o.nohit && G.hero.hp > 0) { G.hero.hp = 0; G.hero.die(); } },
  clear() { // this stage is done
    const S = G.ord; if (S.end || S.cleared === S.i) return; S.cleared = S.i; const s = S.stage, name = s.boss ? BOSS_INFO[s.boss].name : s.name || (s.race ? 'Arrival' : G.room.name); S.splits.push([name, S.t]); if (S.i + 1 < S.o.stages.length) G.later = { t: s.boss ? 1.8 : 1.2, fn: () => { G.trans = { t: 0, out: true, go: () => this.next() }; } }; else this.finish(true);
  },
  finish(won) {
    const S = G.ord; if (S.end) return; S.end = { won, t: 0, sel: 0 }; const k = this.recKey(S.o.id, S.trial), D = Rec.d.ord, b = D[k] = D[k] || { n: 0, tries: 0 }; b.tries++; S.old = Object.assign({}, b); const endless = S.stage && S.stage.endless;
    if (endless) { S.floor = S.wave; if (S.floor > (b.floor || 0)) { b.floor = S.floor; S.best = 1; } if (S.floor >= 10) Deeds.give('pit'); if (S.floor > 0) b.n++; }
    else if (won) { b.n++; if (!S.hits && !b.clean) b.clean = 1; if (!b.t || S.t < b.t) { S.best = 1; if (b.t && S.stage.race) Deeds.give('race'); b.t = S.t; b.hits = S.hits; b.kit = S.kit; b.splits = S.splits.slice(); b.date = new Date().toISOString().slice(0, 10); Ghost.save(S); } }
    Rec.save(); if (won && !S.o.pack) this.deeds(S);
  },
  deeds(S) { const id = S.o.id; if (id === 'rush') Deeds.give('rush'); if (id === 'court') { Deeds.give('court'); if (S.trial === 'devil') Deeds.give('devilcourt'); } if (this.list.filter(o => o.group === 'pits' && o.id !== 'endless').every(o => Trial.list.some(t => (this.best(o.id, t) || {}).n))) Deeds.give('pits'); },
  leave() { const back = G.ord; G.ord = null; Trial.mod = null; delete ROOMS['@ord']; G.flags = {}; G.visited = {}; G.stain = null; G.later = G.trans = null; toTitle(); Hall.open(back.o); },
  // ---- waves: a sign on the ground, then the creature
  waves(dt) {
    const S = G.ord, s = S.stage; if (!s.waves && !s.endless || S.end) return; for (const q of S.queue) { q.t -= dt; if (Math.random() < dt * 24) FX.add({ k: 'mote', x: q.x + rnd(-26, 26), y: q.y - 4, vx: 0, vy: -rnd(40, 120), life: .7, s: 2.2, col: RED }); if (q.t <= 0) { const f = spawnFoe(q.type, q.x, q.y); f.seen = true; f.tears = 0; f.dir = sgn(G.hero.x - f.x); if (q.mark) Trial.elite(f, q.mark); FX.ring(q.x, q.y - f.h / 2, 110, RED, .4, 6); Snd.s('scream', rnd(.8, 1.2)); q.gone = 1; } } S.queue = S.queue.filter(q => !q.gone);
    if (S.queue.length || G.foes.length || G.things.some(o => o.t === 'remains') || S.ready > 0) return; S.gap -= dt; if (S.gap > 0) return; const list = s.endless ? this.dreamWave(S.wave, S.seed) : s.waves[S.wave];
    if (!list) return this.clear(); if (S.wave && s.endless && S.wave % 3 === 0) { G.hero.hp = Math.min(G.hero.maxhp, G.hero.hp + 1); FX.text(G.hero.x, G.hero.y - 130, 'A breath', '#e8c8c0', 18); } S.wave++; S.gap = 1.1; Snd.s('bell', .6); G.banner = null; S.call = { t: 0 }; this.spawn(list, S);
  },
  spawn(list, S) { const R = G.room, W = R.w * T; list.forEach((raw, i) => { const type = raw.replace(/[*!~]+$/, ''), mark = raw.endsWith('*') ? 'ward' : raw.endsWith('!') ? 'frenzy' : raw.endsWith('~') ? 'weep' : null; if (!SPEC[type] || BOSS_INFO[type]) return; const n = list.length, side = i % 2 ? 1 : -1, k = Math.ceil((i + 1) / 2); let x = clamp(G.hero.x + side * (260 + k * 90), 3 * T, W - 3 * T); if (Math.abs(x - G.hero.x) < 200) x = clamp(G.hero.x - side * (300 + k * 60), 3 * T, W - 3 * T); const y = groundUnder(x, G.hero.y - 100, 40); S.queue.push({ type, mark, x, y: SPEC[type].fly ? y - 150 : y, t: .8 + i * .22 }); }); },
  // the endless pit draws from every region, a little deeper each floor, the same for everyone
  dreamWave(n, seed) { const r = rng(seed + n * 977 + 13), Z = this.zones(), z = Z[(n + seed) % Z.length], z2 = Z[(n * 3 + seed + 5) % Z.length], count = Math.min(7, 2 + Math.floor(n / 2.5)), out = []; for (let i = 0; i < count; i++) { const L = r() < .7 ? z[1] : z2[1], t = L[Math.floor(r() * L.length)]; out.push(t + (SECOND[t] && r() < Math.min(.5, n * .03) ? '*!~'[Math.floor(r() * 3)] : '')); } return out; },
  zones() { if (this.Z) return this.Z; const o = {}; for (const id in ROOMS) if (LAYOUT[id]) for (const f of ROOMS[id].F || []) { const st = SPEC[f[0]]; if (['uvula', 'bough', 'wallmaw', 'chandelier'].includes(f[0]) || !st) continue; (o[ROOMS[id].b] = o[ROOMS[id].b] || new Set()).add(f[0]); } return this.Z = Object.entries(o).map(([b, s]) => [b, [...s]]); },
};

// ---- the ghost of a best race: an eye that walks the road again
const Ghost = {
  key: (o, trial) => `devils-eye-ghost-${o.id}@${trial}`,
  load(o, trial) { if (!o.stages.some(s => s.race)) return null; try { return JSON.parse(localStorage.getItem(this.key(o, trial))); } catch { return null; } },
  save(S) { if (!S.o.stages.some(s => s.race) || !S.rec.length) return; try { localStorage.setItem(this.key(S.o, S.trial), JSON.stringify({ hz: 12, r: S.rec })); } catch { } },
  step(S) { const n = Math.floor(S.t * 12); while (S.rec.length <= n && S.rec.length < 12 * 900) { const h = G.hero; S.rec.push([G.room.id, Math.round(h.x), Math.round(h.y), h.dir]); } },
  draw(c, S) {
    const g = S.ghost; if (!g || !g.r || S.end) return; const q = S.t * g.hz, i = Math.floor(q), a = g.r[i], b = g.r[i + 1] || a; if (!a || a[0] !== G.room.id) return; const k = b[0] === a[0] && Math.abs(b[1] - a[1]) < 300 ? q - i : 0, x = lerp(a[1], b[1], k), y = lerp(a[2], b[2], k) - 58; c.save(); c.globalAlpha = .7;
    for (let j = 9; j > 0; j--) { const t = g.r[i - j]; if (t && t[0] === a[0]) glow(c, t[1], t[2] - 58, 26 - j * 2, [255, 200, 190], .12 + (9 - j) * .02); } glow(c, x, y, 70, [255, 190, 190], .35); Dk.eye(c, x, y, 26, .75 + .25 * Math.sin(G.time * 3), [a[3] * .7, 0], .9); c.restore();
  },
};

// ---- the ordeals themselves
(() => {
  const B = Run.BOSSES, L = Ord.list, add = o => L.push(o), nm = b => BOSS_INFO[b].name;
  const DUEL = { osmund: 'The bell, the graves, and nobody else in the yard.', maelis: 'She has kept you a place at the table.', thalassa: 'She sings from the first breath to the last.', vulcar: 'The furnace has not been let go out.', unborn: 'It has had time to think about you.', angel: 'She rises from the wall once more.', ysolde: 'The throne room, before the song.' };
  for (const b of B) add({ id: 'duel_' + b, group: 'duels', name: nm(b), text: DUEL[b], hp: 7, need: [b], stages: [{ boss: b }] });
  const six = B.filter(b => b !== 'angel').map(b => ({ boss: b }));
  add({ id: 'rush', group: 'rush', name: 'The Long Procession', text: 'Six great ones, one after another. Three lives return between them.', hp: 8, mend: 3, need: ['osmund', 'maelis', 'thalassa', 'vulcar', 'unborn', 'ysolde'], stages: six });
  add({ id: 'court', group: 'rush', name: 'The Whole Court', text: 'All seven. Nothing returns between them.', hp: 9, need: B, stages: B.map(b => ({ boss: b })) });
  add({ id: 'untouched', group: 'rush', name: 'Not One Drop', text: 'Six great ones. The first wound ends it.', hp: 1, nohit: 1, noheal: 1, need: ['osmund', 'maelis', 'thalassa', 'vulcar', 'unborn', 'ysolde'], stages: six });
  add({ id: 'first3', group: 'rush', name: 'Three at the Gate', text: 'Osmund, Maelis and Thalassa. Two lives return between them.', hp: 7, mend: 2, need: ['osmund', 'maelis', 'thalassa'], stages: ['osmund', 'maelis', 'thalassa'].map(b => ({ boss: b })) });
  for (const [b, T0] of Ord.zones()) { const t = T0.filter(x => !SMALL[x]), a = t[0] || T0[0], p = t[1] || a, q = t[2] || p, s = T0.find(x => SMALL[x]) || a, e = x => SECOND[x] ? x + '*' : x; add({ id: 'pit_' + b, group: 'pits', name: REGIONS[b].name, text: 'Six waves of what lives there, the last of them marked.', hp: 7, stages: [{ arena: b, waves: [[a, s], [p, p], [a, q, s], [q, p, a], [e(p), a, s, s], [e(a), e(q), p]] }] }); }
  add({ id: 'endless', group: 'pits', name: 'The Pit Without a Floor', text: 'It has no end. A breath returns every third floor. How deep can you go?', hp: 7, stages: [{ arena: 'depths', endless: 1 }] });
  const race = (id, name, text, from, at, to, need) => add({ id: 'race_' + id, group: 'races', name, text, hp: 9, need, stages: [{ race: { from, at, to } }] });
  race('crypt', 'Out of the Coffin', 'From the White Coffin to the end of the ossuary road.', 'c1', null, 'm1', null); race('keep', 'To the Warden\'s Gate', 'Through the Castle of Gorrow to the yard.', 'b1', 'a', 'b7', ['osmund']); race('weald', 'The Bride\'s Road', 'Through the Thornweald to the bower.', 't1', 'a', 't3', ['maelis']); race('cathedral', 'Down the Drowned Aisle', 'Through the cathedral to the organ loft.', 'd1', 'a', 'd3', ['thalassa']); race('foundry', 'The Chain Works', 'Through the foundry to the furnace throne.', 'e1', 'a', 'e3', ['vulcar']); race('depths', 'The Swallowing', 'Down through the depths to the womb.', 's1', 'a', 's3', ['unborn']); race('castle', 'Up to Her', 'Through the castle to the sleepless throne.', 'k1', 'a', 'k3', ['ysolde']);
  // the dream of the day: the same for everyone on the same date
  Ord.dream = () => { const d = new Date(), day = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), r = rng(day), pick = a => a.splice(Math.floor(r() * a.length), 1)[0], fel = B.filter(b => Rec.d.felled[b]), Z = Ord.zones().slice(), z = pick(Z), z2 = pick(Z), T1 = z[1], T2 = z2[1], P = a => a[Math.floor(r() * a.length)], el = x => SECOND[x] ? x + '*!~'[Math.floor(r() * 3)] : x;
    const M = pick([['Everything is hurried.', { wind: .82, rest: .7 }], ['The marked walk together.', { crowd: 4, gap: .1 }], ['Blood comes back on its own.', { regen: 60 }], ['Nothing stays down.', { rise: 1 }], ['Mended wounds are owed.', { debt: 6 }], ['Heavy stances.', { boss: [1, 1.8, .6] }]]), hp = 5 + Math.floor(r() * 4), kit = Math.floor(r() * KITS.length), last = B[Math.floor(r() * B.length)];
    const st = [{ arena: z[0], waves: [[P(T1), P(T1)], [P(T1), P(T1), P(T1)], [el(P(T1)), P(T1)]] }, { arena: z2[0], waves: [[P(T2), P(T2), P(T2)], [el(P(T2)), el(P(T2)), P(T2)]] }]; if (fel.length) st.push({ boss: Rec.d.felled[last] ? last : fel[day % fel.length] }); return { id: 'dream' + day, group: 'rush', name: 'Tonight\'s Dream', text: `Changes at midnight. ${M[0]} ${hp} lives, and ${KITS[kit].name.toLowerCase()}'s relics.`, hp, kit, mend: 2, mod: M[1], stages: st }; };
})();

(() => {
  const sw = Save.write; Save.write = function () { if (G.ord) return; return sw.call(Save); };
  const ce = checkExits; checkExits = function () { const S = G.ord; if (!S) return ce(); const h = G.hero, W = G.room.w * T; if (!S.stage.race) { h.x = clamp(h.x, 24, W - 24); if (h.y > G.room.h * T + 60) h.hazard(); return; } ce(); };
  const eb = enterBy; enterBy = function (r, e) { eb(r, e); const S = G.ord; if (S && S.stage.race && r === S.stage.race.to && !S.end) { G.things = G.things.filter(o => o.t !== 'boss'); G.foes = []; Ord.clear(); } };
  const rs = respawn; respawn = function () { if (G.ord) return; rs(); };
  // great ones fall plainly here: no gifts, no farewells, no ending
  const sb = spawnBoss; spawnBoss = function (id, x, y) { const b = sb(id, x, y); if (G.ord) { b.s = Object.assign(Object.create(null), b.s, { fall: null }); } return b; };
  const fin = Boss.prototype.finish; Boss.prototype.finish = function () { if (!G.ord) return fin.call(this); this.dead = true; G.boss = null; openArena(); Snd.s('foedie'); FX.ring(this.x, this.y - this.h / 2, 500, this.col, 1.2, 12); FX.burst(this.x, this.y - this.h / 2, 80, this.col, 620); Snd.play('none'); Ord.clear(); };
  const heal = Hero.prototype.sHeal; Hero.prototype.sHeal = function (dt) { if (G.ord && G.ord.o.noheal) { this.to('move'); return; } heal.call(this, dt); };
  const up = update; update = function (dt) {
    const S = G.ord; if (!S) return up(dt); if (S.end) { S.end.t += dt; if (S.end.t > (S.end.won ? 1.4 : 1.9)) { In.poll(); G.time += dt; G.fade = 0; OrdUI.endKeys(dt); return; } if (S.end.won) G.hero.inv = 9; }
    if (G.state === 'ordpause') { In.poll(); G.time += dt; OrdUI.pauseKeys(dt); return; } const st = G.state; up(dt); if (!G.ord) return; if (S.end) return; if (st === 'play' && G.state === 'play') { if (S.ready > 0) S.ready -= dt; else if (G.hero.state !== 'dead' && !(G.trans && !S.stage.race) && !G.later) { S.t += dt; if (S.stage.race) Ghost.step(S); } Ord.waves(dt); if (G.hero.state === 'dead' && !S.end) Ord.finish(false); }
  };
  // leaving from the options page goes back to the Hall, and nothing is saved
  const tt = toTitle; toTitle = function () { if (G.ord) { Ord.leave(); return; } tt(); };
  const op = openPause; openPause = function (tab) { if (!G.ord) return op(tab); OrdUI.pause(); };
  const h0 = drawHUD; drawHUD = function (c, dt) { h0(c, dt); if (G.ord) OrdUI.hud(c, dt); };
  const dp = drawPhantoms; drawPhantoms = function (c) { dp(c); if (G.ord) Ghost.draw(c, G.ord); };
  const dr = draw; draw = function (dt) { dr(dt); const S = G.ord; if (S && (S.end || G.state === 'ordpause')) { const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; OrdUI.sheet(c, S); } };
})();
