'use strict';
// Chronicle of Morvane (js/chronicle.js). node tests/chronicle.js
const { launch } = require('./cdp.js');
const page = () => {
  window.MANUAL = 1; window.res = []; window.ok = (c, s) => res.push((c ? 'ok    ' : 'FAIL  ') + s); Save.slot = 2; Save.write = () => { }; const D = 1 / 60;
  window.fresh = (room, flags) => { G.flags = { trial: 'nightmare', ...flags }; G.visited = {}; G.dead = {}; G.ord = null; G.boss = null; G.hero = new Hero(); G.hero.ab = { crescent: 1, step: 1, wings: 1, grip: 1, gaze: 1, storm: 1 }; G.shrine = { room: 'p2', x: 300, y: 800 }; G.state = 'play'; G.cards = null; G.dlg = null; loadRoom(room); G.trans = null; };
  window.at = o => { G.hero.x = o.x; G.hero.y = o.y; G.hero.state = 'move'; snapCam(); }; window.thing = (t, d) => G.things.find(o => o.t === t && (d === undefined || o.data === d));
  window.tick = (n, hit) => { for (let i = 0; i < n; i++) { HIT = hit && i % 12 === 0 ? { [hit]: true } : {}; update(D); } HIT = {}; }; window.HIT = {}; In.poll = () => { In.hit = { ...HIT }; In.rel = {}; };
  window.read = () => { let L = []; for (let i = 0; i < 400 && G.state === 'dialog'; i++) { const l = G.dlg && G.dlg.lines && G.dlg.lines[G.dlg.i]; if (typeof l === 'string' && !L.includes(l)) L.push(l); tick(6, 'ok'); } return L; }; window.talk = id => { const o = G.things.find(q => q.t === 'npc' && q.data === id); if (!o) return null; at(o); o.use(); const L = read(); if (G.state === 'shop') G.state = 'play'; return L; };
};
const logic = () => {
  ok(!(Tales.lost || []).some(s => /chronicle|ch\d/.test(s)), 'every leaf and the book found a place: ' + JSON.stringify((Tales.lost || []).filter(s => /chronicle|ch\d/.test(s))));
  ok(LEAVES.length === 96 && LEAVES.every(l => LORE[l[2]] && l[4].length > 20), '96 leaves with words');
  ok(new Set(LEAVES.map(l => l[2])).size === 96 && CHAPTERS.length === 16, 'unique keys, seven chapters');
  const placed = LEAVES.filter(l => LEAVES && Object.values(ROOMS).some(r => (r.O || []).some(o => o[0] === 'lore' && o[3] === l[2]))).length;
  ok(placed === 96, 'all placed in rooms: ' + placed);
  ok(Object.values(ROOMS).some(r => (r.O || []).some(o => o[0] === 'chronicle')), 'the book stands in Vesperholt');
  fresh('v2', {}); const bk = thing('chronicle'); ok(!!bk, 'book exists in v2'); at(bk); bk.use(); let L = read(); ok(L.some(s => /blank/.test(s)), 'empty at first');
  fresh('xc2', {}); const lf = G.things.find(o => o.t === 'lore' && o.data === 'ch0a'); ok(!!lf, 'leaf in xc2'); at(lf); lf.use(); read(); ok(G.flags.cl_ch0a === 1, 'reading sets flag');
  const all = {}; for (const l of LEAVES) all['cl_' + l[2]] = 1; fresh('v2', all); const b2 = thing('chronicle'); at(b2); const hp0 = G.hero.maxhp; b2.use(); L = read(); ok(L.some(s => /CHAPTER/.test(s)) && G.hero.maxhp === hp0 + 1, 'whole book gives vitality once'); b2.use(); read(); ok(G.hero.maxhp === hp0 + 1, 'only once');
  return res;
};
(async () => {
  const b = await launch({}); await b.eval(`(${page})()`); let bad = 0;
  for (const l of await b.eval(`(${logic})()`)) { console.log(l); if (l[0] === 'F') bad++; }
  console.log('page errors', b.errors.slice(0, 4)); await b.close(); process.exit(bad || b.errors.length ? 1 : 0);
})();
