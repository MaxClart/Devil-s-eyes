'use strict';
// ---------- the counter-fusion: a great one's blow, turned at the first touch, is torn out of it and sewn to the two powers she carries ----------
// Its own power gives the form (FORM[id].p in js/fusion.js), the two carried give matter and effect, and the three close on it at the end. No blood; it rests WAIT seconds.
// It has to be earned each time: NEED perfect touches in a row on the great one. A wound, a missed guard or a plain one breaks the thread, and nothing counts while it rests.
// Learned the same way, with two powers carried, once she has the Red Suture (flag pw_counter). Ser Corvin or his candle tells.
const Counter = {
  WAIT: 10, NEED: 3, left: 0, n: 0, last: null, heard: [],
  get known() { return !!G.flags.pw_counter; },
  can() { return !G.ord && !Parry.drill && !!G.flags.pw_fuse && !!(Powers.slot(1) || Powers.slot(2)); },
  // whose power the blow carries. Lesser bosses have none of their own: what they strike with decides
  form: (foe, kind) => POWERS[foe.id] ? foe.id : { blade: 'vulcar', body: 'ysolde', shot: 'angel' }[kind] || 'vulcar',
  name: (a, b, two) => `${Fusion.WORD[b]} ${two ? Fusion.WORD[two] + ' ' : ''}${Fusion.NOUN[a][2]}`,
};
{
  const { RED1, pull, lum, mid, base, seg01 } = PowerFX.kit, X = GLFX, T0 = .62, REST = .5, A90 = PI / 2;
  const alive = f => f && f.isBoss && f.awake && !f.dead && !f.down && !f.ghost;

  Parry.heard.push((e, h) => {
    if (G.state !== 'play' || !Counter.can()) return; const foe = e.kind === 'shot' ? G.boss : e.by; if (!alive(foe)) return; if (!e.perfect) return Counter.snap();
    if (Counter.left > 0 || !Counter.known && !(Powers.slot(1) && Powers.slot(2))) return; Counter.n++; Counter.beat = 1; if (Counter.n < Counter.NEED) { Counter.say = { t: 0, s: Counter.n === 1 ? 'The blow stayed a moment' : 'It almost stayed' }; return; }
    if (!Counter.known) G.flags.pw_counter = G.flags.pw_counter_new = 1; Counter.say = null; Counter.n = 0;
    if (e.kind === 'shot') { const s = G.shots[G.shots.length - 1]; if (s && !s.foe && !s.pw) s.gone = true; } // it is not sent back: it is kept
    Counter.left = Counter.WAIT; G.shots.push(steal(h, foe, e.kind));
  });

  // It has its own real clock (s.c): the world is held while it is wound.
  Counter.snap = () => { if (!Counter.n) return; Counter.n = 0; Counter.say = { t: 0, s: 'The thread broke' }; Snd.s('gazeoff'); };
  { const H = Hero.prototype, hu = H.hurt, sp = H.sParry; H.hurt = function () { const r = hu.apply(this, arguments); if (r) Counter.snap(); return r; };
    H.sParry = function () { const b = this.pbad; sp.apply(this, arguments); if (this.pbad !== b && this.pbad > G.time) Counter.snap(); }; } // a guard that met nothing

  // the blow leaves its owner, runs along a red thread and is wound with her two powers above her head
  const steal = (h, foe, kind) => {
    const b = Powers.slot(1) || Powers.slot(2), two = Powers.slot(1) && Powers.slot(2), a = Counter.form(foe, kind), A = Fusion.mat(a), P = [Fusion.mat(b), Fusion.mat(two || b)], seed = rnd(90) | 0, ox = foe.x, oy = mid(foe); let out = false;
    const s = base(h, 'counter', 9, { a, b, two, c: 0, col: A.col }), top = () => [h.x + h.dir * 4, h.y - 168];
    const along = k => { const [bx, by] = top(), x = foe.dead ? ox : foe.x, y = foe.dead ? oy : mid(foe), mx = (x + bx) / 2, my = Math.min(y, by) - 150, i = 1 - k; return [i * i * x + 2 * i * k * mx + k * k * bx, i * i * y + 2 * i * k * my + k * k * by, Math.atan2(2 * i * (my - y) + 2 * k * (by - my), 2 * i * (mx - x) + 2 * k * (bx - mx))]; };
    Snd.s('charge'); Snd.s(A.snd, .8); Counter.last = { a, b, two, foe: foe.id, t: G.play }; for (const f of Counter.heard) f(Counter.last, h);
    s.dim = () => .62 * seg01(s.c, 0, .1) * (1 - seg01(s.c, T0, T0 + .15)); s.hasUnder = () => true;
    s.up = (_, dt) => {
      const t = s.c; if (h.state === 'dead') { s.gone = true; return; } if (t < T0) { h.inv = Math.max(h.inv, .3); G.slow = Math.max(G.slow, .1); if (!h.ground) h.vy = Math.min(h.vy, 30); return; }
      if (!out) { out = true; const d = sgn(foe.x - h.x); if (d && !foe.dead) h.dir = d; if (h.state === 'move' || h.state === 'parry') { h.attack('cast'); h.thrown = true; } // her gesture sends it; no crescent leaves with it
        if (!foe.dead && !foe.down) { G.shots.push(Fusion.fire(h, a, b, true, { foe, two })); if (foe.id === 'devil' && window.dfStrain) dfStrain(foe, .3); /* Vael bleeds only when he bows: his own blow brings that nearer */ Counter.show = { t: 0, name: Counter.name(a, b, two), a, b, two, col: A.hex }; } PowerFX.kit.kick(...top(), .1, A.hex, 1); PowerFX.kit.thud(.07, 18); Snd.s('slam'); Snd.s(P[0].snd); }
      if (t > T0 + REST) s.gone = true;
    };
    s.under = c => { const t = s.c, u = clamp(t / T0, 0, 1), [bx, by] = top(); lum(c, bx, by, 340, A.col, .4 * u * (1 - seg01(t, T0, T0 + .3)));
      if (u < 1) { const R = lerp(330, 70, ease(u)); X.add('ring', bx, by, R, R, u * 3, .3, t, seed, A.n, .8, u); X.add('smoke', bx, by, 60 + 150 * u, 60 + 130 * u, u * 2, .3 + u * .2, t, seed, A.n, 1, .8 * u); }
      else { const v = (t - T0) / REST; X.add('burst', bx, by, 250, 250, seed, v / .9, t, seed, A.n, 1.1); X.add('rays', bx, by, 330, 330, seed, v / .7, t, seed + 3, P[1].n, .8); P.forEach((m, i) => X.add('ring', bx, by, 250 + i * 110, 250 + i * 110, i, (v - i * .1) / .7, t, seed + i, m.n, 1)); X.add('flare', bx, by, 460, 190, 0, v / .6, t, seed, A.n, 1.1); } X.flush(c); };
    s.draw = c => { const t = s.c, u = clamp(t / T0, 0, 1), [bx, by] = top();
      if (t < T0) {
        // the thread, then the blow itself in torn crescents
        const N = 7; for (let i = 0; i < N; i++) { const p = along((i + .5) / N), q = along((i + 1) / N), l = Math.hypot(q[0] - p[0], q[1] - p[1]) * 2.4; X.add('beam', p[0], p[1], l, 20, p[2], .12 + u * .5, t, seed + i, 'blood', 1, seg01(u, i / N * .35, i / N * .35 + .15)); }
        for (let i = 0; i < 6; i++) { const k = clamp((u - i * .075) / .58, 0, 1); if (k <= 0 || k >= 1) continue; const e = ease(k), p = along(e), z = lerp(360, 150, e) * (i % 2 ? .75 : 1); for (const [w, f] of [[.07, .3], [0, 1]]) { const r = w ? along(Math.max(0, e - w)) : p; X.add('slash', r[0], r[1], z, z * .8, r[2], .2 + .25 * k, t, seed + i * 5, A.n, 1, f * Math.min(1, (1 - k) * 5)); } }
        X.add('burst', foe.x, mid(foe), 210, 210, seed, u / .75, t, seed, A.n, 1); X.add('flare', foe.x, mid(foe), 330, 150, 0, u / .5, t, seed, A.n, 1);
        // her two powers come from either side and close on it
        P.forEach((m, i) => { for (let j = 4; j >= 0; j--) { const v = Math.max(0, u - j * .03), R = 290 * (1 - ease(v)) + 24, w = i * PI + v * 8.5 * h.dir + A90, x = bx + Math.cos(w) * R, y = by + Math.sin(w) * R * .72, z = lerp(150, 110, v) * (1 - j * .1), al = (1 - j * .19) * Math.min(1, u * 6) * (1 - seg01(u, .86, 1)); X.add('slash', x, y, z, z * .62, w + h.dir * A90, .24, t, seed + i * 9 + j, m.n, 1, al); if (!j) { X.add('burst', x, y, 74, 74, w, .32, t, seed + i * 9, m.n, 1.1, al); X.add('flare', x, y, 150, 60, 0, .2, t, seed, m.n, .9, al); } } });
        const z = 30 + 130 * ease(seg01(u, .25, 1)), o = seg01(u, .2, .4); X.add('burst', bx, by, z * 1.25, z * 1.25, u * 5, .34, t, seed + 2, A.n, 1, o); X.add('orb', bx, by, z * .8, z * .8, u * 6, .4, t, seed + 2, A.n, 1, o * .22); X.add('smoke', bx, by, z * 1.1, z, u * 4, .3, t, seed + 8, A.n, 1, o * .8); X.add('burst', bx, by, z * .8, z * .8, -u * 7, .22, t, seed + 12, P[1].n, 1, o * .7); X.add('rays', bx, by, z * 1.9, z * 1.9, -u * 2, .3, t, seed + 6, A.n, .6, o);
      } else X.ripple(c, bx, by, 60 + 520 * easeOut((t - T0) / REST), 80, .08 * (1 - (t - T0) / REST));
      const bit = A.bit; X.sparks({ mat: A.n, type: bit[0], size: bit[1], v: bit[2] * .7, g: bit[3] * .4, n: Math.round(34 * bit[4]), a0: 0, a1: TAU, x: ox, y: oy, life: .7, drag: 4, spread: 50, seed, t }); if (t > T0) P.forEach((m, i) => X.sparks({ mat: m.n, type: m.bit[0], size: m.bit[1], v: m.bit[2] * 1.1, g: m.bit[3], n: Math.round(36 * m.bit[4]), a0: 0, a1: TAU, x: bx, y: by, life: .9, drag: 3, spread: 30, seed: seed + i * 7, t: t - T0 })); X.flush(c); };
    return s;
  };

  // ---- learning it
  Object.defineProperty(ABILITIES, 'counter', { enumerable: false, value: ['The Stolen Blow', 'The third blow of a great one stays on the blade. Both your powers go back with it.', () => `Three in a row, with ${keyName('parry')} the moment they touch you. A wound or a miss breaks the thread`] });
  let w = 0; const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); const f = G.flags, h = G.hero; if (G.state === 'play' && Counter.left > 0) { Counter.left = Math.max(0, Counter.left - dt); if (!Counter.left && Counter.known && G.boss && !G.boss.dead) { Counter.beat = 1; Snd.s('ready', .5); } }
    Counter.beat = Math.max(0, (Counter.beat || 0) - dt * 1.6); if (G.ord || G.state !== 'play') return;
    if (f.pw_fuse && !f.pw_counter && !f.toldStolen && h.ab.parry && !G.boss && h.state !== 'sit' && !G.dlg && !G.scene) { f.toldStolen = 1; toast('Someone at the Last Barricade knows what else a turned blow is good for'); }
    if (!f.pw_counter_new || G.boss && !G.boss.dead || G.scene || G.dlg || G.later || G.trans || Powers.due() || !h.ground || h.state === 'dead') { w = 0; return; }
    if ((w += dt) < 1.2) return; w = 0; delete f.pw_counter_new; G.award = { t: 0, id: 'counter' }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write();
  };
  const lr = loadRoom; loadRoom = function () { Counter.n = 0; Counter.left = 0; Counter.say = Counter.show = null; return lr.apply(this, arguments); };
  const da = drawAward; drawAward = function (c) { da(c); const a = G.award; if (!a || a.id !== 'counter') return; const q = ease(clamp(a.t * 1.6, 0, 1)), k = 84 * q; for (const [i, s] of [[1, -1], [2, 1]]) if (Powers.slot(i)) PowerFX.icon(c, Powers.slot(i), VW / 2 + s * (170 - k), 236, 84, q); c.save(); c.translate(VW / 2, 226); for (const [s, n] of [[1, 3], [-1, 6]]) pull(c, -150 * s, -96, 150 * s, 96, 13, 26 * s, n, q, .05, RED1, 18); c.restore(); };

  // ---- who tells her: Ser Corvin, and after him the candle at his post
  const ASK = ['You have two of them sewn into that blade now. I can hear them arguing.', 'There was a drill we were never taught, only told about. When a great one strikes and you turn it at the first touch, the blow does not leave at once. It waits on the steel, like a guest.', 'Carry two powers. Turn the same great one three times in a row, each as it touches you. If you bleed or your guard meets nothing, start again. The third time, do not let the blow go.'];
  const open = () => G.flags.pw_fuse && !Counter.known;
  { const t0 = NPCS.corvin.talk; NPCS.corvin.talk = f => { const L = t0(f); return G.hero.ab.parry && open() && !Parry.drill ? ASK : L; }; }
  const mt = makeThing; makeThing = function (t, x, y, data, key) {
    if (t !== 'drillpost' || !G.hero || !G.hero.ab.parry || !G.flags.boss_maelis || G.ord || !open()) return mt.apply(this, arguments);
    return { t, x, y, data, key, age: 0, prompt: 'keep his watch', reach: 64, light: { r: 170, col: [255, 190, 120] }, use() { Snd.s('uiok'); openDialog({ name: 'Ser Corvin\'s Post', lines: ['The candle is still lit. Under it, someone has scratched the last drill into the stone, the one that was never taught.', 'Carry two powers. Turn the same great one three times in a row, each as it touches you. Bleed, or guard against nothing, and it starts again.', 'The third time, do not let the blow go.'], tablet: true }); }, update(dt) { this.age += dt; if (!open()) this.gone = true; },
      draw(c) { ell(c, x, y - 1, 13, 3, 'rgba(236,220,206,.9)', '#2a1c20', 1.2); poly(c, [[x - 5, y - 1], [x - 4.4, y - 13], [x + 4, y - 14], [x + 5, y - 1]], lg(c, x - 5, 0, x + 5, 0, '#fbf4ea', '#cdbdb4', '#8c7a7c'), '#1c1016', 1.4); flame(c, x, y - 14, .85, this.age); } };
  };

  // ---- beside her two powers: the stitches while she learns, then a mark that fills as it rests. And the name of what she made
  const u0 = update; update = function (dt) { if (G.state === 'play') { if (!(G.hitstop > 0)) for (const s of G.shots) if (s.pw === 'counter') s.c += dt; if (Counter.show && (Counter.show.t += dt) > 2) Counter.show = null; if (Counter.say && (Counter.say.t += dt) > 1.8) Counter.say = null; } u0(dt); };
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); if (!G.hero || !Counter.can()) return; const x = 154, y = 178, b = Counter.beat || 0;
    if (Counter.known) { const k = 1 - Counter.left / Counter.WAIT, on = k >= 1; if (on) glow(c, x, y, 26 + b * 40, RED, .3 + b * .5); c.fillStyle = 'rgba(5,1,4,.92)'; c.beginPath(); c.arc(x, y, 15, 0, TAU); c.fill(); c.save(); c.translate(x, y); for (const s of [1, -1]) pull(c, -9 * s, -8, 9 * s, 8, 2.6, 3 * s, 4 + s, 1, .05, on ? RED1 : ['#1c0a10', '#4a1a24', '#2a0c14', '#5d2a34', '#6a5054'], 7); c.restore(); c.strokeStyle = 'rgba(150,132,132,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.stroke(); c.strokeStyle = on ? '#ff6a70' : '#b0303c'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 14, -A90, -A90 + TAU * k); c.stroke(); }
    if (G.hero.ab.parry && (Counter.known || Powers.slot(1) && Powers.slot(2)) && !(Counter.left > 0) && alive(G.boss)) for (let i = 0; i < Counter.NEED; i++) { const on = i < Counter.n, X0 = x + (Counter.known ? 26 : -6) + i * 13; if (on && i === Counter.n - 1) glow(c, X0, y, 16 + b * 34, RED, .3 + b * .6); c.save(); c.translate(X0, y); pull(c, 3, on ? -14 : -10, -3, on ? 14 : 10, on ? 4.6 : 2, 1, 5 + i, 1, .05, on ? RED1 : ['#1c0a10', '#4a2a30', '#2a1418', '#5d4448', '#6a5c5e'], 7); c.restore(); }
    const say = Counter.say, s = Counter.show, A = (t, T) => ease(clamp(t * 6, 0, 1)) * (1 - ease(clamp((t - T + .4) / .4, 0, 1)));
    if (say) { c.save(); c.globalAlpha = A(say.t, 1.8); Dk.caps(c, say.s, VW / 2, G.boss ? 150 : VH - 58, 17, '#e8dcd6', 'center', 5); c.restore(); }
    if (s) { const w = 250 * easeOut(clamp(s.t * 3, 0, 1)), y = G.boss ? 132 : VH - 92; /* a great one's name stands at the bottom */ c.save(); c.globalAlpha = A(s.t, 2); c.save(); c.translate(VW / 2, y + 22); pull(c, -w, 0, w, 0, 5, 5, 4, 1, .1, RED1, 26); c.restore(); Dk.caps(c, s.name, VW / 2, y, 28, '#f6ebe5', 'center', 7); PowerFX.icon(c, s.b, VW / 2 - w - 30, y + 18, 20); if (s.two) PowerFX.icon(c, s.two, VW / 2 + w + 30, y + 18, 20); c.restore(); }
  };
}
