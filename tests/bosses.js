'use strict';
// A plain bot fights every boss with the gifts and life a player would have by then, twelve times each.
// It reports wins, length, damage taken, and checks that gates open, gifts arrive and both endings play.
const { launch } = require('./cdp.js');
function inPage() {
  window.MANUAL = 1; window.NO_PAINT = 1; G.opts.music = 0; FX.ambient = () => { };
  const KIT = { osmund: ['b7', { gaze: 1 }, 6, 0], maelis: ['t3', { gaze: 1, crescent: 1 }, 6, 1], thalassa: ['d3', { gaze: 1, crescent: 1, step: 1 }, 7, 1], vulcar: ['e3', { gaze: 1, crescent: 1, step: 1, wings: 1 }, 8, 2], unborn: ['s3', { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1 }, 8, 2], ysolde: ['k3', { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, awake: 1 }, 9, 3], lantern: ['xy25', { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, awake: 1 }, 9, 3] };
  const A1 = { gaze: 1, crescent: 1 }, A2 = { ...A1, step: 1 }, A3 = { ...A2, wings: 1 }, A4 = { ...A3, grip: 1 }; if (typeof MINI !== 'undefined') for (const [id, ab, hp, wp] of [['abbess', A1, 6, 1], ['hangman', A1, 6, 1], ['gatewarden', A2, 7, 1], ['headcook', A2, 7, 1], ['ragpiper', A2, 7, 1], ['huntsman', A2, 7, 1], ['anchorer', A3, 8, 2], ['gearduchess', A3, 8, 2], ['midwife', A4, 8, 2], ['dancer', A4, 9, 3]]) if (MINI[id]) KIT[id] = [MINI[id].room, ab, hp, wp, MINI[id]];
  const tick = keys => { const now = performance.now; for (const a in BIND) { const k = BIND[a][0]; } In.keys = {}; for (const a of keys) In.keys[BIND[a][0]] = 1; update(1 / 60); };
  window.talk = (max = 1200) => { let n = 0; while (G.state !== 'play' && G.state !== 'choice' && n < max) { tick(n % 8 === 0 ? ['jump'] : []); n++; } return n < max; };
  window.fight = (id, god, skill = .75, verses = 0) => {
    const [room, ab, hp, wp] = KIT[id]; Save.wipe(); G.flags = { trial: window.TRIAL || 'nightmare', toldCamp: 1, toldDebt: 1 }; for (let i = 1; i <= verses; i++) G.flags['verse' + i] = 1; G.visited = {}; G.dead = {}; G.stain = null; G.trans = null; G.later = null; G.pending = null; const h = G.hero = new Hero(); h.ab = { ...ab }; h.maxhp = hp; h.weapon = wp; const E = ROOMS[room].X, side = (E.a || Object.values(E)[0])[0];
    loadRoom(room); G.shrine = { room, x: side === 'L' ? 240 : G.room.w * T - 240, y: (G.room.h - 3) * T }; G.state = 'play'; begin('move'); const M = KIT[id][4]; if (M) { h.x = (M.at > (M.a[0] + M.a[1]) / 2 ? M.a[0] + 4 : M.a[1] - 4) * T; h.y = M.y * T; } G.god = god; let t = 0, mn = {}, wait = 0, react = 0, last = '', lhp = h.hp, taken = 0, hits = 0, mxs = new Set();
    while (t < 60 * 400) {
      t++; if (G.state === 'choice') break; if (G.state !== 'play') { tick(t % 8 === 0 ? ['jump'] : []); continue; } const b = G.foes.find(f => f.isBoss); if (!b || b.down) { if (G.flags['boss_' + id] && !G.later && G.state === 'play' && !G.trans) break; if (b && b.m === 'kneel' && b.q >= 1 && !G.boss) { const d = b.x - h.x; tick(Math.abs(d) > 70 ? [d > 0 ? 'right' : 'left'] : t % 10 === 0 ? ['use'] : []); continue; } tick([]); continue; }
      if (h.state === 'dead') break; if (h.hp < lhp) { taken += lhp - h.hp; hits++; const k = b.m + (b.moveN ? ':' + b.moveN : ''); (window.BY = window.BY || {})[k] = (window.BY[k] || 0) + 1; } lhp = h.hp; mxs.add(b.m + (b.moveN ? ':' + b.moveN : '')); window.PH = b.phase;
      const d = b.x - h.x, ad = Math.abs(d), K = [], to = d > 0 ? 'right' : 'left', aw = d > 0 ? 'left' : 'right'; const sk = b.m + (b.glintAt ? b.glintAt.t : 0);
      if (sk !== last) { last = sk; react = Math.random() < skill ? 1 : 0; }
      const danger = react && (['sweep', 'slam', 'lunge', 'spin', 's1', 's2', 'thrust', 'charge', 'dive', 'roll'].includes(b.m) && ad < 330 && b.q < .5 || /^(w|crouch|hang)/.test(b.m) && b.q > .86 && ad < 260) || react && G.shots.some(s => s.foe && Math.abs(s.x - h.x) < 70 && Math.abs(s.y - h.y + 50) < 90) || react && G.shots.some(s => s.up && s.x !== undefined && Math.abs(s.x - h.x) < 62 && s.t > s.life - .62 && s.t < s.life - .3);
      if (danger && h.dcd <= 0 && h.state !== 'dodge') { K.push('dodge', ad < 260 && b.y > b.floor - 60 ? to : aw); react = 0; }
      else if (h.blood >= 33 && h.hp < h.maxhp - 1 && ad > 300) K.push('heal');
      else if (b.fly && b.y < b.floor - 90) { if (ad > 60) K.push(to); if (ad < 130 && t % 46 < 22) K.push('jump'); if (ad < 110 && t % 46 > 16 && t % 16 === 0) K.push('light', 'up'); if (h.blood > 60 && t % 90 === 0) K.push('special'); }
      else { if (ad > b.w / 2 + 62) K.push(to); else if (h.state === 'atk') { if (h.t > h.mv.sweet + .03 && h.t < h.mv.sweet + .12 && Math.random() < .5) K.push('light'); } else if (t % 10 === 0) K.push('light'); if (ad > 300 && h.blood > 60 && t % 60 === 0) K.push('special'); }
      tick(K);
    }
    for (let i = 0; i < 900 && id !== 'ysolde' && h.state !== 'dead'; i++) tick(G.state !== 'play' && i % 8 === 0 ? ['jump'] : []);
    const b = G.foes.find(f => f.isBoss); return { win: !!G.flags['boss_' + id] || G.state === 'choice', sec: Math.round(t / 60), taken, left: b && !b.down ? Math.round(b.hp / b.max * 100) : 0, gift: h.ab[BOSS_INFO[id].gives] || 0, gates: G.gates.filter(g => g.boss && g.shut).length, phase: window.PH || 1, moves: [...mxs].join(' '), state: G.state, tears: h.tears };
  };
  window.ending = k => { if (G.state !== 'choice') return 'no choice'; const o = G.choice.opts.slice(); let n = 0; while (G.choice && G.state === 'choice' && n++ < 200) { const want = G.choice.opts.indexOf(k); tick(n < 40 ? [] : n % 10 === 0 ? (G.choice.sel === want ? ['jump'] : ['down']) : []); } const t = G.cards && G.cards.title; n = 0; while (G.state !== 'title' && n++ < 9000) tick(n % 90 === 0 ? ['jump'] : []); return o.join(' / ') + ' -> ' + t + ' -> ' + G.state + ' ' + G.flags.ended; };
}
(async () => {
  const b = await launch({}); await b.eval(`(${inPage})()`); await b.eval(`window.TRIAL='${process.env.TRIAL || 'nightmare'}'`); let bad = 0; const N = +(process.env.N || 12), only = process.argv.slice(2);
  for (const id of ['osmund', 'maelis', 'thalassa', 'vulcar', 'unborn', 'ysolde', 'lantern', ...(only.length ? ['abbess', 'hangman', 'gatewarden', 'headcook', 'ragpiper', 'huntsman', 'anchorer', 'gearduchess', 'midwife', 'dancer'] : [])]) { if (only.length && !only.includes(id)) continue;
    const g = await b.eval(`fight('${id}',1)`); if (!g.win || g.gates) bad++; console.log(id, 'unhurtable bot:', JSON.stringify(g)); const r = []; for (let i = 0; i < N; i++) r.push(await b.eval(`fight('${id}',0)`)); const w = r.filter(x => x.win), av = (a, k) => a.length ? Math.round(a.reduce((s, x) => s + x[k], 0) / a.length) : '-'; console.log(`   mortal bot: ${w.length}/${N} wins, ${av(w, 'sec')} s per win, ${av(r, 'taken')} damage taken, losses left the boss at ${av(r.filter(x => !x.win), 'left')}%`); }
  if (!only.length || only.includes('ysolde')) { await b.eval(`fight('ysolde',1,.75,4)`); const a = await b.eval(`ending('Sing to her')`); await b.eval(`fight('ysolde',1,.75,2)`); const c = await b.eval(`ending('Raise the scythe')`); console.log(a, '\n' + c); if (!/MORNING -> title/.test(a) || !/QUEEN -> title/.test(c)) bad++; }
  console.log('wounds by move', JSON.stringify(await b.eval('window.BY')));  console.log('page errors', [...new Set(b.errors)].slice(0, 6)); await b.close(); process.exit(bad + b.errors.length ? 1 : 0);
})();
