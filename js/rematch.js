'use strict';
// ---------- REMATCHES: after the ending any boss she has beaten can be fought again, as often as she likes ----------
// Built on the ordeals (js/ordeal.js): a rematch is a duel with S.world set, so it has the clock, the best times, "Begin again" and no saving. The differences:
// she brings her own life, relics, gifts and form; leaving puts her back exactly where she stood, with nothing of the journey changed.
// Two ways in: the mark each of them left in the arena (thing 'again'), and the heavy key on the map (Rematch.page).
const Rematch = {
  LIST: [...Run.BOSSES, 'lantern', ...(typeof MINI !== 'undefined' ? Object.keys(MINI) : []), 'devil'],
  beaten: b => b === 'devil' ? !!G.flags.devil_slain : !!G.flags['boss_' + b] || b === 'ysolde' && !!G.flags.ended,
  free: () => FinalPlay.unlocked() && !G.ord,
  duel(b) { return { id: 'again_' + b, group: 'again', name: BOSS_INFO[b].name, text: '', hp: 7, trial: Trial.id, kit: 0, stages: [{ boss: b }] }; },
  world: null, page: null,
  start(b) {
    if (!this.free() || !this.beaten(b)) return false; const h = G.hero; if (G.state === 'pause') closePause(); this.page = null; Snd.s('bell'); Snd.heart();
    this.world = { boss: b, hero: h, x: h.x, y: h.y, dir: h.dir, sit: h.state === 'sit', room: G.room.id, flags: G.flags, visited: G.visited, dead: G.dead, stain: G.stain, play: G.play, shrine: G.shrine, entry: G.entry, region: G.region };
    G.trans = { t: 0, out: true, go: () => { Ord.start(this.duel(b), { form: h.form === 'angel' ? 'angel' : 'auren' }); G.fade = 1; } }; return true;
  },
  // her own strength goes in with her, as a copy: what happens in there stays there
  kit(h) { const w = this.world.hero; for (const k of ['maxhp', 'maxblood', 'weapon', 'tears']) h[k] = w[k]; h.ab = { ...w.ab }; h.relics = w.relics.slice(); h.worn = w.worn.slice(); h.hp = h.maxhp; h.blood = Math.min(60, h.maxblood); },
  flags() { const w = this.world, f = JSON.parse(JSON.stringify(w.flags)); delete f['boss_' + w.boss]; delete f.run; Object.assign(f, { ord: 1, told_after: 1, toldDebt: 1, toldCamp: 1, ['met_' + w.boss]: 1 }); return f; },
  back() {
    const w = this.world; this.world = null; G.ord = null; Trial.mod = null; delete ROOMS['@ord']; for (const k of ['flags', 'visited', 'dead', 'stain', 'play', 'shrine', 'entry']) G[k] = w[k]; const h = G.hero = w.hero;
    G.boss = G.bossCard = G.banner = G.scene = G.later = G.trans = G.dlg = G.cap = G.camLook = G.devilFight = G.queen = null; G.shots = []; G.slow = G.hitstop = G.hurtT = G.gaze = 0; G.gazing = false; G.toasts = []; if (window.LycArts) LycArts.shore.to = LycArts.shore.k = 0; loadRoom(w.room); G.region = w.region; G.banner = null; h.x = w.x; h.y = w.y; h.vx = h.vy = 0; h.dir = w.dir; h.auto = null; h.inv = 1; h.safe = [h.x, h.y]; h.to(w.sit ? 'sit' : 'move'); h.snapCloth(); snapCam(); G.state = 'play'; G.fade = 1; document.body.classList.add('play'); In.clear();
  },
};
{
  // ---- the ordeal machine, taught to come home
  const s0 = Ord.start; Ord.start = function (o, opt) { if (o.group !== 'again') { Rematch.world = null; return s0.call(this, o, opt); } G.devilFight = G.queen = G.scene = G.boss = G.cap = null; const form = G.ord ? G.ord.form : (opt || {}).form; return s0.call(this, o, { ...opt, trial: o.trial, form }); };
  const f0 = Ord.flags; Ord.flags = function (S) { return S.o.group === 'again' ? Rematch.flags() : f0.call(this, S); };
  const n0 = Ord.next; Ord.next = function () {
    const S = G.ord; if (S.o.group !== 'again') return n0.call(this); const h = G.hero, b = S.o.stages[0].boss; Rematch.kit(h);
    if (b === 'devil') { S.i = 0; S.stage = S.o.stages[0]; G.flags = this.flags(S); G.visited = {}; G.dead = {}; G.boss = null; S.queue = []; S.wave = S.gap = 0; S.ready = 0; S.stageAt = 0; S.stageHits = 0; G.state = 'play'; G.trans = null; DevilFight.begin(); const go = G.trans.go; G.trans = null; go(); h.form = 'auren'; G.fade = 1; return; }
    n0.call(this); G.foes = G.foes.filter(f => f.isBoss); G.things = G.things.filter(o => o.t !== 'devilgate'); const M = typeof MINI !== 'undefined' && MINI[b]; if (M) { h.x = (M.at > (M.a[0] + M.a[1]) / 2 ? M.a[0] + 4 : M.a[1] - 4) * T; h.y = M.y * T; h.dir = sgn(M.at * T - h.x); h.safe = [h.x, h.y]; h.snapCloth(); snapCam(); }
  };
  const l0 = Ord.leave; Ord.leave = function () { if (!Rematch.world) return l0.call(this); G.trans = null; Rematch.back(); };
  // the Devil bows out plainly the second time: no last attack of both, no look at the far lands, nothing written
  const e0 = dfFinale; dfFinale = function* (b) {
    if (!G.ord) return yield* e0(b); b.down = true; b.awake = false; G.boss = null; G.bossCard = null; b.mouth = 1; Snd.play('none'); dfBars({ flash: 1 }); G.hero.inv = 9; yield* dfTime(b, 1.6, (q, dt) => { b.shk = 1 - q * .5; b.hy += dt * 40; b.eyes = 1 - q; b.third = 1 - Math.min(1, q * 2); if (Math.random() < dt * 30) FX.petals(b.X + rnd(-170, 170), b.hy + rnd(-200, 200), 6, [255, 255, 255]); });
    b.finished = true; dfGo(); Ord.clear();
  };
  // ---- the mark in the arena
  const L0 = loadRoom; loadRoom = function (id) {
    const r = L0.apply(this, arguments); if (!Rematch.free()) return r;
    for (const [t, x, y, b] of ROOMS[id].O || []) if (t === 'boss' && Rematch.beaten(b)) add(b, (x + .5) * T, y * T);
    if (id === 'ly4') add('devil', 0, 0); return r;
  };
  function add(b, x, y) { // beside whatever already stands there
    const W = G.room.w * T; if (b === 'devil') { x = 34 * T < W ? W - 12 * T : W / 2; y = (G.room.h - FLOOR) * T; } const busy = X => G.things.some(o => o.t !== 'lycfx' && o.x !== undefined && Math.abs(o.x - X) < 130 && Math.abs(o.y - y) < 160);
    let X = x; for (const d of [0, 170, -170, 300, -300, 430, -430]) { const q = x + d; if (q < 5 * T || q > W - 5 * T || busy(q)) continue; const g = groundUnder(q, y - 30); if (Math.abs(g - y) > 50) continue; X = q; y = g; break; }
    G.things.push({ t: 'again', x: X, y, boss: b, age: rnd(9), prompt: 'fight ' + BOSS_INFO[b].name + ' again', reach: 74, light: { r: 170, col: [200, 140, 255] }, can: () => Stations.calm(), use() { if (Stations.calm()) Rematch.start(b); },
      update(dt) { this.age += dt; if (Math.random() < dt * 5) FX.add({ k: 'mote', x: X + rnd(-34, 34), y: y - rnd(4, 24), vx: 0, vy: -rnd(20, 46), life: 1.6, s: 2, col: [206, 150, 255] }); },
      draw(c) { const a = .6 + Math.sin(this.age * 1.6) * .16; glow(c, X, y - 26, 84, [190, 112, 255], .3 * a); c.save(); c.translate(X, y - 2); c.scale(1, .24); LycArts.front(c, 0, 0, 58, this.age * .35, LycArts.vio, .85 * a); c.restore(); c.save(); c.translate(X, y - 66 + Math.sin(this.age * 1.3) * 4); Dk.eye(c, 0, 0, 15, .72 + .28 * Math.sin(this.age * .9), [Math.sin(this.age * .7) * .6, 0], .95); c.restore(); } });
  }
  // ---- the list on the map
  const rows = () => [['Great ones', [...Run.BOSSES, 'devil']], ['Lesser ones', Rematch.LIST.filter(b => b !== 'devil' && !Run.BOSSES.includes(b))]].flatMap(([head, L]) => [{ head }, ...L.map(b => { const ok = Rematch.beaten(b), r = Ord.best('again_' + b, Trial.id); return { b, name: ok ? BOSS_INFO[b].name : '? ? ?', shut: !ok, mark: r && r.clean, right: r && r.t ? clockText(r.t, 0) : '' }; })]);
  Rematch.rows = rows; Rematch.open = function () { const L = rows(); this.page = { sel: Math.max(1, L.findIndex(q => q.b && !q.shut)), top: 0, t: 0, items: () => rows() }; In.clear(); Snd.s('uiok'); };
  const u0 = updatePause; updatePause = function (dt) {
    const p = G.pz, R = Rematch.page; if (!R) { if (p.tab === 1 && !p.travel && p.t > .12 && In.hit.heavy && Rematch.free()) { if (Stations.calm()) Rematch.open(); else { toast('Not here, and not now'); Snd.s('warn'); } return; } return u0(dt); }
    p.t += dt; R.t += dt; if (R.t < .15) return; if (In.hit.pause || In.hit.back || In.hit.heavy || In.hit.map) { Rematch.page = null; In.clear(); Snd.s('ui'); return; }
    const L = rows(), n = L.length, step = d => { do R.sel = (R.sel + n + d) % n; while (L[R.sel].head); Snd.s('ui'); }; if (In.hit.down) step(1); if (In.hit.up) step(-1); if (In.hit.ok) { const q = L[R.sel]; if (q.shut) Snd.s('warn'); else Rematch.start(q.b); }
  };
  const c0 = openPause; openPause = function () { Rematch.page = null; return c0.apply(this, arguments); };
  const m0 = drawMap; drawMap = function (c, p) {
    m0(c, p); const R = Rematch.page; if (!R) { if (Rematch.free() && !p.travel) Dk.caps(c, `${keyName('heavy')}  fight a great one again`, 122, 214, 12, '#d9b4ff', 'left', 3); return; }
    c.fillStyle = 'rgba(6,3,8,.9)'; c.fillRect(98, 134, VW - 196, VH - 250); Dk.caps(c, 'Fight again', 128, 176, 21, '#f0e4e0', 'left', 5); Hall.list(c, R, 122, 190, 440, 384); const q = rows()[R.sel], x = 610, w = 540; if (!q || !q.b) return;
    if (q.shut) { Dk.eye(c, x + w / 2, 350, 70, .06); text(c, 'She has not beaten this one yet', x + w / 2, 450, 19, '#a89a9c', 'center', { it: 1 }); }
    else { const I = BOSS_INFO[q.b], b = Ord.best('again_' + q.b, Trial.id) || {}; Dk.caps(c, I.name, x, 226, 23, '#f0e4e0', 'left', 3); text(c, I.title, x, 256, 18, '#c4a8e0', 'left', { it: 1 }); let Y = Hall.para(c, 'Her own life, relics and form go in with her. Win or fall, she comes back to where she stands now, and nothing of the journey is lost.', x, 300, w, 17, '#c8bab6') + 24; text(c, 'Best time', x, Y, 17, C_DIM); text(c, clockText(b.t), x + 130, Y, 21, b.t ? '#f0e4e0' : '#5d535b'); if (b.clean) text(c, 'untouched', x + 250, Y, 16, '#ffb3aa', 'left', { it: 1 }); text(c, b.tries ? `${b.n} of ${b.tries} won` : '', x + w, Y, 15, '#8a7c80', 'right'); }
    Dk.caps(c, `${In.mode === 'pad' ? 'A' : 'ENTER'}  begin     ${keyName('heavy')}  close`, x, 556, 12, '#c8b8b4', 'left', 3);
  };
}
