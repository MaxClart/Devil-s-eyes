'use strict';
// ---------- UNSTABLE FUSIONS (idea 5): the sky pulls on the thread ----------
// Under each sky one piece of a fusion changes, always the same one, so it can be learned:
//   moon     its matter: moonlight. Each foe it wounds throws crescents that hunt the next one, or turn back on it alone
//   eclipse  its matter: the dark. It ends in a black sun that drags them in, then closes; those it touched no longer see her
//   rain     its price: all the blood she has. The more it drinks, the wider and deeper it cuts, and red blades fall after it
// Each is learned under its own sky: five foes slain by fusions while it lasts, without one wound (or one great one). Flags fu_<sky>; found ones fu_<sky>_<a>_<b>_<moment> (for the notebook, idea 6).
{
  const { mid, foes, pull, RED1 } = PowerFX.kit, { MATTER } = Fusion.kit, NEED = 5; let dazed = []; // after the black sun: for half a second nothing can remind them of her
  MATTER.moon = ['moon', [255, 90, 60], 'perfect', [0, 4.5, 1200, 0, 1]]; MATTER.dark = ['dark', [196, 180, 255], 'gaze', [0, 4, 1300, 0, .9]]; MATTER.red = ['blood', [255, 60, 70], 'slash2', [1, 8, 1000, 1500, .6]];
  const S9 = Fusion.SKY; Fusion.NEED = NEED;
  S9.moon = { mat: 'moon', word: 'Moonstruck',
    tr: { o: {}, hit(s, f) { const M = s.moons || (s.moons = new Set()); if (M.size > 2 || M.has(f)) return; M.add(f); const L = foes().filter(e => e !== f && !e.dead && dist(e.x, e.y, f.x, f.y) < 620).sort((a, b) => M.has(a) - M.has(b)), n = M.size === 1 ? 3 : 2;
      for (let i = 0; i < n; i++) s.add({ k: 'blade', t: s.t + .05 + i * .09, L: 1.7, x: f.x, y: mid(f), w: 250, a: -PI / 2 + (i - (n - 1) / 2) * 1.25, v: 980, home: 8, prey: L.length ? L[i % L.length] : f, mute: .34, dmg: 8, key: 'mn' + M.size + i }); } },
    lay(s, S, end) { s.add({ k: 'moon', t: 0, L: end + 1.25, x: S.tx, y: S.ty - 110, w: 330, back: 1 }); } };
  S9.eclipse = { mat: 'dark', word: 'Eclipsed',
    tr: { o: {}, hit(s, f) { if (!f.isBoss) (s.blind || (s.blind = new Set())).add(f); } },
    lay(s, S, end) { s.add({ k: 'sun', t: end + .1, L: 1.15, x: S.tx, y: S.ty, w: 400, on: S.f, back: 1,
      drag(q, u, dt) { if (!q.said) { q.said = 1; Snd.tone(150, 30, 1.1, .3, 'sine', 0, .3); } for (const f of foes()) if (!f.isBoss && !f.dead && dist(f.x, mid(f), q.X, q.Y) < 460) { const d = q.X - f.x; if (Math.abs(d) > 26) moveBody(f, d * (1 - Math.exp(-4.2 * dt)), 0); f.vx = 0; if (f.m !== 'stun' && f.stunned) f.ai = f.stunned(.5); }
        if (Math.random() < dt * 60) { const a = rnd(TAU), r = rnd(190, 420); FX.add({ k: 'mote', x: q.X + Math.cos(a) * r, y: q.Y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.4, vy: -Math.sin(a) * r * 2.4, life: .4, s: rnd(1.4, 3), col: [214, 202, 255] }); } },
      close(q) { s.add({ k: 'burst', t: s.t, x: q.X, y: q.Y, w: 980, dmg: 26, key: 'sun', big: 2 }); for (const f of s.blind || []) dazed.push([f, G.time + .5]); } }); } };
  S9.rain = { word: 'Rain-fed',
    price(L, h, cost) { const k = this.k = clamp((h.blood - cost) / Math.max(1, h.maxblood - cost), 0, 1); h.blood = Math.min(h.blood, cost); /* what is left goes as its cost */ for (const q of L) { if (q.dmg) q.dmg *= 1 + .3 * k; if (q.w) q.w *= 1 + .3 * k; } },
    lay(s, S, end) { const n = 3 + Math.round(5 * this.k); for (let i = 0; i < n; i++) s.add({ k: 'fall', t: end + .12 + i * .075, x: S.tx + ((i * 4) % 9 - 4) * 74, y: S.gy - 20, w: 250, dmg: 6, key: 'rn' + i % 2, mt: Fusion.mat('red') }); } };

  Fusion.skyKnown = id => !!G.flags['fu_' + id];
  Fusion.skies = () => Sky.any.filter(Fusion.skyKnown);
  Fusion.skyKey = (id, a, b, g) => `fu_${id}_${a}_${b}_${g}`;
  Object.defineProperty(Fusion, 'skyFound', { get() { let n = 0; for (const k in G.flags) if (/^fu_[a-z]+_./.test(k) && G.flags[k]) n++; return n; } });
  Fusion.named = (a, b, g, W, col) => { let fresh = false; G.flags[Fusion.key(a, b, g)] = 1; for (const id of W) { const k = Fusion.skyKey(id, a, b, g); if (!G.flags[k]) { G.flags[k] = 1; fresh = true; } } if (fresh) Snd.s('get', .6);
    Fusion.show = { t: 0, name: W.map(i => S9[i].word).join(', ') + ' ' + Fusion.name(a, b, g), a, b, g, old: !fresh, col, sub: `changed by the ${W.map(i => SKIES[i].name).join(' and the ')}      ${Fusion.skyFound} of 648` }; };

  // ---- learning them: the count is kept with the sky, and one wound spills it
  const open = () => G.flags.pw_fuse ? Sky.any.filter(i => !Fusion.skyKnown(i)) : [], cnt = () => G.flags.fuN || (G.flags.fuN = {}); let beat = 0, spill = 0, due = [];
  Fusion.slew = f => { for (const id of open()) { const C = cnt(); C[id] = Math.min(NEED, (C[id] || 0) + (f.isBoss ? NEED : 1)); beat = 1; Snd.s('ready', .6); FX.ring(f.x, mid(f), 110, SKIES[id].col, .4, 4); if (C[id] >= NEED) { G.flags['fu_' + id] = 1; delete C[id]; (G.flags.fuNew || (G.flags.fuNew = [])).push(id); } } };
  Sky.heard.push(e => { const C = G.flags.fuN; if (C) delete C[e.id]; if (e.on && G.flags.pw_fuse && !Fusion.skyKnown(e.id)) toast(`The red thread shivers. Slay ${NEED} with fusions under this sky, unhurt`); });
  { const H = Hero.prototype, hu = H.hurt; H.hurt = function () { const r = hu.apply(this, arguments), C = G.flags.fuN; if (r && C && open().some(i => C[i])) { G.flags.fuN = {}; spill = 1; toast('The thread spilled what it had drunk'); Snd.s('gazeoff'); } return r; }; }
  const TXT = {
    moon: ['The Moon Thread', 'What you cut under the red moon keeps cutting.', 'Under the Blood Moon, whoever a fusion wounds throws crescents that hunt the others'],
    eclipse: ['The Black Thread', 'The wound opens, and behind it there is no light.', 'Under the Black Eclipse, a fusion ends in a black sun. It drags them in and they lose sight of you'],
    rain: ['The Rain Thread', 'It asks for everything, and the sky pays it back.', 'Under the Blood Rain, a fusion drinks all your blood. The more it drinks, the deeper it cuts'],
  };
  for (const id in TXT) Object.defineProperty(ABILITIES, 'fu_' + id, { enumerable: false, value: [TXT[id][0], TXT[id][1], () => TXT[id][2]] });
  let w = 0; const uw = updateWorld; updateWorld = function (dt) { uw(dt); beat = Math.max(0, beat - dt * 1.6); spill = Math.max(0, spill - dt * 1.4); if (dazed.length) { for (const [f] of dazed) if (!f.dead) { f.seen = false; f.sawAt = -9; } dazed = dazed.filter(q => q[1] > G.time); } const L = G.flags.fuNew, h = G.hero;
    if (!L || !L.length || G.ord || G.state !== 'play' || G.boss && !G.boss.dead || G.scene || G.dlg || G.later || G.trans || Powers.due() || !h.ground || h.state === 'dead') { w = 0; return; }
    if ((w += dt) < 1.2) return; w = 0; const id = L.shift(); if (!L.length) delete G.flags.fuNew; G.award = { t: 0, id: 'fu_' + id }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); };
  const thread = (c, q, n, k = 1) => { pull(c, -120 * k, 84 * k, 120 * k, -84 * k, 12 * k, 22 * k, n, q, .05, RED1, 18); for (let i = -3; i <= 3; i++) pull(c, i * 30 * k - 12 * k, -i * 21 * k - 20 * k, i * 30 * k + 12 * k, -i * 21 * k + 20 * k, 4 * k, 5 * k, i + 5, clamp(q * 7 - i - 3, 0, 1), .05, RED1, 6); };
  const da = drawAward; drawAward = function (c) { da(c); const a = G.award, id = a && a.id.startsWith('fu_') && a.id.slice(3); if (!id) return; const q = ease(clamp(a.t * 1.6, 0, 1)); c.save(); c.globalAlpha = q; Sky.icon(c, VW / 2, 226, 104 * (.85 + .15 * q), id); c.translate(VW / 2, 226); thread(c, q, 4); c.restore(); };

  // ---- under the mark of the sky: five drops while she learns, a stitch once she knows
  const hd = drawHUD; drawHUD = function (c, dt) { hd(c, dt); if (!G.hero || G.scene || !G.flags.pw_fuse) return; Sky.any.forEach((id, i) => { const X = VW - 52 - i * 58, y = 88, n = (G.flags.fuN || {})[id] || 0; c.save(); c.globalAlpha = Sky.k[id];
    if (Fusion.skyKnown(id)) { c.translate(X, y); glow(c, 0, 0, 20 + beat * 20, RED, .3); thread(c, 1, 4, .13); } else for (let j = 0; j < NEED; j++) { const x = X + (j - 2) * 10.5, on = j < n, z = on && j === n - 1 ? 1 + beat * .6 : 1; if (on) glow(c, x, y, 11 * z, SKIES[id].col, .5); c.beginPath(); c.moveTo(x, y - 7 * z); c.quadraticCurveTo(x + 6 * z, y + 2, x, y + 5 * z); c.quadraticCurveTo(x - 6 * z, y + 2, x, y - 7 * z); c.fillStyle = on ? '#e8263a' : 'rgba(8,2,5,.8)'; c.fill(); c.lineWidth = 1; c.strokeStyle = spill > 0 ? `rgba(255,120,120,${spill})` : on ? '#ffb0a4' : 'rgba(200,180,176,.45)'; c.stroke(); } c.restore(); }); };
  // ---- at the Eye: which skies the thread already knows
  const P = Powers.screen, pd = P.draw; P.draw = function (c) { pd.call(P, c); if (!G.flags.pw_fuse || !Powers.slot(1) || !Powers.slot(2)) return; const q = ease(clamp(this.t * 3.2, 0, 1)); Sky.ids.forEach((id, i) => { c.save(); c.globalAlpha = q * (Fusion.skyKnown(id) ? 1 : .3); Sky.icon(c, 756 + i * 36, 392, 11, id); c.restore(); }); c.globalAlpha = q; const n = Sky.ids.filter(Fusion.skyKnown).length; text(c, n ? (n < 3 ? 'skies the thread has drunk' : 'the thread knows every sky') : 'skies the thread has not drunk yet', 864, 397, 15, '#a89a9c', 'left', { it: 1 }); c.globalAlpha = 1; };
}
