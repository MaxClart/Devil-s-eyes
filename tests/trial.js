'use strict';
// Checks the three trials: rules that must differ, then a plain fight against every kind of creature and a boss table per trial. node tests/trial.js [rules|foes|boss] [names]
const { launch } = require('./cdp.js');
function inPage() {
  window.MANUAL = 1; window.NO_PAINT = 1; G.opts.music = 0; FX.ambient = () => { };
  window.tick = keys => { In.keys = {}; for (const a of keys) In.keys[BIND[a][0]] = 1; update(1 / 60); };
  ROOMS.zz = { name: 'Test floor', b: 'black', w: 60, h: 18, S: [], X: { a: ['L', 11, 'p1.a'] }, F: [], O: [] };
  window.arenaFor = (trial, types, gap = 8) => { Save.slot = 3; Save.wipe(); G.flags = { trial, toldCamp: 1, toldDebt: 1, mark_ward: 1, mark_frenzy: 1, mark_weep: 1 }; G.visited = {}; G.dead = {}; G.stain = G.trans = G.later = G.dlg = null; const h = G.hero = new Hero(); h.ab = { gaze: 1, crescent: 1, step: 1 }; h.maxhp = h.hp = 8; G.state = 'play'; loadRoom('zz'); LAYOUT.zz = LAYOUT.zz || [0, 0]; h.x = 20 * T; h.y = (G.room.h - FLOOR) * T; h.to('move'); snapCam(); types.forEach((t, i) => { const f = spawnFoe(t, (20 + gap + i * 3) * T, h.y); f.seen = true; f.told = G.time; }); return h; };
  // a careful but slow player: rolls some blows, cuts when free
  window.brawl = (trial, types, sec = 60, skill = .7) => {
    const h = arenaFor(trial, types); let t = 0, last = '', react = 0, hurt = 0, n0 = types.length, chain = 0, two = 0; const oh = h.hurt.bind(h);
    while (t < sec * 60) { t++; if (h.state === 'dead') break; const L = G.foes.filter(f => !f.dead); if (!L.length && !G.things.some(o => o.t === 'remains')) break; two = Math.max(two, L.filter(f => f.linked).length); for (const f of L) if (f.second && !f.c1) { f.c1 = 1; chain++; } else if (!f.second) f.c1 = 0;
      const b = L.sort((a, q) => Math.abs(a.x - h.x) - Math.abs(q.x - h.x))[0], K = []; if (!b) { tick([]); continue; } const d = b.x - h.x, ad = Math.abs(d), to = d > 0 ? 'right' : 'left'; const sk = b.m + (b.glintAt ? b.glintAt.t : 0); if (sk !== last) { last = sk; react = Math.random() < skill; }
      if (react && (/^(wind|fold|lift|swing|rear|tip)/.test(b.m) && b.q > .85 && ad < 260 || G.shots.some(s => s.foe && Math.abs(s.x - h.x) < 70 && Math.abs(s.y - h.y + 50) < 90)) && h.dcd <= 0) { K.push('dodge', to); react = 0; } else if (h.hp < 4 && h.blood > 33 && ad > 260) K.push('heal'); else if (ad > 90) K.push(to); else if (b.y < h.y - 90) { if (t % 40 < 18) K.push('jump'); if (t % 14 === 0) K.push('up', 'light'); } else if (h.state === 'atk') { if (h.t > h.mv.sweet + .03 && h.t < h.mv.sweet + .1) K.push('light'); } else if (t % 9 === 0) { K.push('light'); if ((d > 0 ? 1 : -1) !== h.dir) K.push(to); }
      tick(K); }
    return { won: h.state !== 'dead' && !G.foes.length, sec: Math.round(t / 60), lost: 8 - Math.max(0, h.hp), chain, two };
  };
  // every added boss attack, start to end, with a harmless hero walking about
  window.moves = () => { const out = []; for (const id in BOSSMOVES) for (const n in BOSSMOVES[id]) { const h = arenaFor('devil', []); G.god = 1; const b = spawnBoss(id, 32 * T, h.y); b.awake = true; b.ghost = false; b.phase = BOSSMOVES[id][n][1] || 1; G.boss = b; b.pose = null; let done = 0, t = 0, shots = 0, reach = 0; b.ai = (function* () { b.m = 'idle'; yield* BOSSMOVES[id][n][3](b); done = 1; while (true) yield; })(); try { while (!done && t < 60 * 25) { t++; tick(t % 120 < 40 ? ['right'] : t % 120 < 80 ? ['left'] : []); shots = Math.max(shots, G.shots.length); if (!Number.isFinite(b.x + b.y)) throw Error('bad number'); } out.push(`${done && !b.ghost && b.alpha !== 0 && !b.beam && !b.beams ? 'ok   ' : 'FAIL '} ${id}.${n} ${(t / 60).toFixed(1)} s, ${shots} things in the air`); } catch (e) { out.push(`FAIL ${id}.${n} ${e.stack.slice(0, 300)}`); } G.god = 0; } return out; };
  window.rules = () => {
    const out = []; const ok = (c, s) => out.push((c ? 'ok    ' : 'FAIL  ') + s); let h, f;
    // Story: refused death once
    h = arenaFor('story', []); h.hp = 1; h.hurt(1, 1); ok(h.hp === 1 && h.state !== 'dead', 'Story: the Eye refuses the first killing blow'); h.inv = 0; h.to('move'); h.hurt(1, 1); ok(h.state === 'dead', 'Story: but only once');
    h = arenaFor('story', []); G.entry = { room: 'zz', x: 900, y: h.y }; G.shrine = { room: 'p2', x: 300, y: 400 }; h.tears = 30; h.spared = 1; h.hp = 1; h.hurt(1, 1); respawn(); ok(G.room.id === 'zz' && G.hero.tears === 30 && G.shrine.room === 'p2' && G.hero.hp === G.hero.maxhp, 'Story: wakes at the last door with tears'); G.state = 'play';
    // Devil: rise, clean kill, debt, hazard
    h = arenaFor('devil', ['gleaner']); f = G.foes[0]; f.hurt(999, 1, {}); for (let i = 0; i < 260; i++) { h.inv = 9; tick([]); } ok(G.foes.length === 1 && G.foes[0].risen, 'Devil: the slain get up'); G.foes[0].hurt(999, 1, {}); for (let i = 0; i < 260; i++) { h.inv = 9; tick([]); } ok(!G.foes.length, 'Devil: but only once');
    h = arenaFor('devil', ['gleaner']); G.foes[0].hurt(999, 1, { heavy: 1 }); tick([]); ok(!G.things.some(o => o.t === 'remains'), 'Devil: a heavy blow ends them');
    h = arenaFor('nightmare', ['gleaner']); G.foes[0].hurt(999, 1, {}); tick([]); ok(!G.things.some(o => o.t === 'remains'), 'Nightmare: the slain stay down');
    h = arenaFor('devil', []); h.hp = 5; h.blood = 60; for (let i = 0; i < 90 && h.hp < 6; i++) tick(['heal']); ok(h.hp === 6 && h.debt === 6, 'Devil: healing makes a debt'); h.inv = 0; h.to('move'); h.hurt(1, 1); ok(h.hp === 4 && !h.debt, 'Devil: the debt is taken');
    // clash
    h = arenaFor('nightmare', ['guard'], 2); f = G.foes[0]; f.ai = (function* () { while (true) yield; })(); f.dir = -1; h.dir = 1; h.attack('l1'); h.t = h.mv.on[0]; const hp = h.hp; f.m = 'atk'; f.strike([0, -90, 160, 0]); ok(h.hp === hp && h.cad === 1 && f.hp < f.max, 'a blow met by a blow is a clash'); h = arenaFor('nightmare', ['guard'], 2); f = G.foes[0]; f.dir = -1; h.dir = -1; h.attack('l1'); h.t = h.mv.on[0]; f.strike([0, -90, 160, 0]); ok(h.hp < 8, 'but not with her back turned');
    // every enemy room on Devil has at least as many foes
    let a = 0, b = 0, el = 0; for (const r in ROOMS) { if (r === 'zz') continue; G.flags.trial = 'nightmare'; G.dead = {}; loadRoom(r); a += G.foes.length; G.flags.trial = 'devil'; loadRoom(r); b += G.foes.length + G.things.filter(o => o.t === 'ambush').length; el += G.foes.filter(f => f.mark).length; for (const f of G.foes) if (!Number.isFinite(f.x + f.y)) out.push('FAIL bad place in ' + r); } ok(b > a * 1.15, `Devil has more foes: ${a} -> ${b}, ${el} of them elite`);
    return out;
  };
}
(async () => {
  const b = await launch({}); await b.eval(`(${inPage})()`); let bad = 0; const [what = 'rules', ...only] = process.argv.slice(2);
  if (what === 'rules') for (const l of await b.eval('rules()')) { console.log(l); if (/FAIL/.test(l)) bad++; }
  if (what === 'moves') for (const l of await b.eval('moves()')) { console.log(l); if (/FAIL/.test(l)) bad++; }
  if (what === 'foes') { const all = only.length ? only : ['sewn', 'gleaner', 'muzzle', 'strider', 'churn', 'flensman', 'kite', 'nurseling', 'doorman', 'snuffer', 'hart', 'seamstress', 'bridesmaid', 'cantor', 'drowner', 'lamprey', 'pourman', 'tongs', 'nailswarm', 'molar', 'optic', 'courtier', 'candlebearer', 'chandelier', 'echo', 'lilyspider', 'bloomward', 'petalwisp'];
    for (const t of all) { const row = []; for (const d of ['story', 'nightmare', 'devil']) { const r = []; for (let i = 0; i < 4; i++) try { r.push(await b.eval(`brawl('${d}',['${t}','${t}'])`)); } catch (e) { bad++; row.push('CRASH ' + e.message.slice(0, 300)); break; } if (r.length) row.push(`${d} won ${r.filter(x => x.won).length}/4 lost ${(r.reduce((s, x) => s + x.lost, 0) / 4).toFixed(1)} ${Math.round(r.reduce((s, x) => s + x.sec, 0) / 4)}s chains ${r.reduce((s, x) => s + x.chain, 0)} together ${Math.max(...r.map(x => x.two))}`); } console.log(t.padEnd(13), row.join(' | ')); } }
  console.log('page errors', [...new Set(b.errors)].slice(0, 5)); await b.close(); process.exit(bad + b.errors.length ? 1 : 0);
})();
