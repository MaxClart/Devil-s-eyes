'use strict';
// ---------- HER POSTURE (idea 12): turning blows badly wears her guard down, and when it gives way she stands one second without defence ----------
// Loaded last. The counterpart of the hidden posture of the great ones (js/guard.js). It exists once she can parry.
// Two mistakes, two prices, never both: a guard that meets nothing leaves her open and spoils the next one (js/parry.js) and costs no posture; a blow turned late costs posture and nothing else.
// The late guard that empties it still stops THAT blow; then state 'broken' for BROKEN seconds: no step, leap, guard, blow or healing. Any wound ends it. Never shown on her body: her stance, the light, the line above her.
const Posture = {
  BROKEN: 1, COST: { boss: .4, foe: .28, shot: .18 }, BACK: .5, WAIT: 1.6, MEND: .22, // seconds; share lost to one late guard; given back by a perfect one; rest before it mends, share mended per second
  v: 1, rest: 0, show: 0, lost: 0, n: 0, heard: [], // v: 1 whole, 0 broken; n: late guards since the last toast; heard: called with { by } when it breaks
  on(h) { return h === G.hero && !!h.ab.parry; },
  lesson() { return !!(Parry.drill || Guard.drill || Duel.drill); }, // a drill asks for late guards: they are free there
  cost(by, kind) { return kind === 'shot' ? this.COST.shot : by && by.isBoss ? this.COST.boss : this.COST.foe; },
  low() { return this.v < 1 && this.v <= (G.boss && G.boss.awake && !G.boss.dead ? this.COST.boss : this.COST.foe); }, // the next late guard breaks it
  whole() { this.v = 1; this.rest = 0; this.show = 0; },
};
{
  const { base, kick, thud, lum, seg01 } = PowerFX.kit, X = GLFX, H = Hero.prototype;

  // ================= what wears it, what mends it =================
  const tb = H.turnBlow; H.turnBlow = function (S, kind, g) {
    const r = tb.apply(this, arguments), P = Posture; if (!P.on(this) || P.lesson() || this.state !== 'parry') return r; // a duel or another art took the blow
    if (g > 1) { P.v = Math.min(1, P.v + P.BACK); return r; }
    const k = P.cost(S, kind); P.lost = Math.min(k, P.v); P.v -= k; P.rest = P.WAIT; P.show = 1; if (P.v < .001) P.crush(this, S); else { G.shots.push(chip(this, k, 1 - P.v)); Snd.s('clang', .55 + P.v * .5); if (!G.flags.toldPosture) { G.flags.toldPosture = 1; toast('A late guard holds, but it wears her down. A perfect one steadies her'); } }
    return r;
  };
  Posture.crush = function (h, by) {
    this.v = 0; h.to('broken'); h.pwon = 0; h.cad = 0; h.vx = -h.dir * (h.ground ? 300 : 180); h.inv = .12; for (const k of ['parry', 'light', 'heavy', 'dodge', 'jump', 'special', 'power', 'heal']) delete In.buf[k];
    G.shots.push(shatter(h)); Snd.s('break', 1.25); Snd.s('parrymiss'); Snd.s('slam'); Snd.heart(); kick(h.x + h.dir * 40, h.y - 60, .1, '#ffe6d8', 1); thud(.2, 20); FX.text(h.x, h.y - 194, 'Her guard is broken', '#ff8a84', 20); for (const f of this.heard) f({ by }, h);
  };
  H.sBroken = function (dt) { this.gravity(dt); this.vx *= Math.exp(-(this.ground ? 7 : 2) * dt); for (const k of ['parry', 'light', 'heavy', 'dodge', 'jump', 'special', 'power', 'heal']) if (this.t < Posture.BROKEN - .1) delete In.buf[k]; if (this.t >= Posture.BROKEN) this.to('move'); }; // only a key pressed in the last tenth is kept
  const to = H.to; H.to = function (s) { const was = this.state; const r = to.apply(this, arguments); if (this === G.hero && (was === 'broken' && s !== 'broken' || s === 'sit' || s === 'dead')) { Posture.v = 1; Posture.rest = 0; if (was === 'broken' && s === 'move') { G.shots.push(steady(this)); Snd.s('parry', 1.4); } } return r; };
  const uw = updateWorld; updateWorld = function (dt) { uw(dt); const P = Posture, h = G.hero; if (!h || !P.on(h) || h.state === 'broken') return; if (P.rest > 0) P.rest -= dt; else P.v = Math.min(1, P.v + P.MEND * dt); P.lost = Math.max(0, P.lost - dt * .5); P.show = P.v < 1 ? 1 : Math.max(0, P.show - dt * 2.5); };

  // ================= her stance: thrown back, then down on one knee, held up by her scythe, and up again =================
  Posture.pose = (h, t) => {
    const back = { lean: -.52, head: -.34, hx: -7, hy: 5, sx: 4, sy: -20, sa: -2.2, sf: -1, two: 1, fx: 26, bx: -24 }, down = { lean: .36, head: .42, hx: -2, hy: 23, sx: 24, sy: 2, sa: -1.4, sf: -1, two: 1, fx: 21, bx: -27, by: -1 }, up = { lean: -.14, head: -.05, hx: 0, hy: 6, sx: 22, sy: 6, sa: -1.12, sf: -1, two: 1, fx: 18, bx: -20 }, B = Posture.BROKEN;
    const a = ease(seg01(t, .14, .34)), b = ease(seg01(t, B - .2, B)), o = {}; for (const k in up) o[k] = lerp(lerp(back[k], down[k] ?? 0, a), up[k], b); o.by = lerp(0, -1, a) * (1 - b); const breath = Math.sin(t * 9) * a * (1 - b); o.lean += breath * .035; o.hy += breath * .9; o.sf = -1; o.two = 1; if (!h.ground) { o.fy = -14; o.by = -18; } return pose(o);
  };

  // ================= the light =================
  const front = h => [h.x + h.dir * 46, h.y - 62];
  // a late guard: a piece of it goes, more and redder as it wears down
  const chip = (h, k, worn) => { const [x, y] = front(h), D = h.dir, sd = rnd(90) | 0, s = base(h, 'chip', 99, { duel: 1, c: 0 }); s.x = x; s.y = y; s.up = () => { if (s.c > .7) s.gone = true; }; s.hasUnder = () => true; s.draw = () => { };
    s.under = c => { const t = s.c; lum(c, x, y, 190, [255, 90, 70], .4 * worn * (1 - seg01(t, 0, .5))); X.add('flare', x, y, 230, 40, PI / 2 + .12 * D, t / .3, t, sd, 'bone', 1.2); X.add('burst', x, y, 95 + 60 * worn, 95 + 60 * worn, sd, t / .45, t, sd, 'moon', .8); X.flush(c); };
    s.mid = c => { const t = s.c; X.sparks({ x, y, t, n: 16 + 40 * worn | 0, v: 620, g: 1300, size: 6, life: .65, mat: 'bone', type: 3, seed: sd, a0: D > 0 ? -1.4 : PI - 1, a1: D > 0 ? 1 : PI + 1.4, drag: 2, spread: 40 }); X.flush(c); }; return s; };
  // it gives way: the light in front of her flies to pieces, the world goes dim, and only a failing red light is left around her
  const shatter = h => {
    const [x, y] = front(h), D = h.dir, sd = rnd(90) | 0, s = base(h, 'crushed', 99, { duel: 1, c: 0 }); s.x = x; s.y = y; const live = () => h.state === 'broken'; let off = 0;
    s.dim = () => live() ? .62 * seg01(s.c, 0, .06) * (1 - .45 * seg01(h.t, .5, 1)) : .34 * (1 - seg01(s.c, off, off + .2)); s.hasUnder = () => true; s.up = () => { if (!live() && !off) off = s.c; if (off && s.c > Math.max(off + .2, 1.1)) s.gone = true; };
    s.under = c => { const t = s.c; if (t < .8) { X.add('rays', x, y, 620, 520, sd, .1 + t, t, sd, 'moon', 1.1 * (1 - seg01(t, .3, .8))); X.add('burst', x, y, 270, 250, sd, t / .6, t, sd, 'bone', 1); X.add('flare', x, y, 760, 110, 0, t / .35, t, sd, 'bone', 1.2); X.add('smoke', h.x, h.y - 24, 280, 100, 0, .1 + t, t, sd, 'blood', .9, .6); }
      if (live()) { const q = 1 - h.t / Posture.BROKEN, p = .5 + .5 * Math.sin(t * 17); lum(c, h.x, h.y - 40, 90 + 130 * q, [255, 46, 46], .22 + .2 * p); lum(c, h.x, h.y - 2, 150, [255, 60, 50], .3 * q, .16); } X.flush(c); };
    s.mid = c => { const t = s.c; X.sparks({ x, y, t, n: 90, v: 1050, g: 1500, size: 8, life: 1, mat: 'bone', type: 3, seed: sd, drag: 1.7, spread: 60 }); X.sparks({ x, y, t, n: 80, v: 1300, g: 500, size: 4.4, life: .7, mat: 'moon', type: 0, seed: sd + 3, drag: 3, spread: 20 }); X.flush(c); };
    s.draw = c => { const t = s.c; if (t < .3) { X.ripple(c, x, y, 30 + 1000 * t, 90, .09 * (1 - t / .3)); X.flush(c); } }; return s;
  };
  // she has it back
  const steady = h => { const sd = rnd(90) | 0, s = base(h, 'steady', 99, { duel: 1, c: 0 }); s.up = () => { s.x = h.x; s.y = h.y - 60; if (s.c > .45) s.gone = true; }; s.hasUnder = () => true; s.draw = () => { }; s.under = c => { const t = s.c; X.add('rays', h.x, h.y - 60, 170, 170, sd, .15 + t / .5, t, sd, 'bone', .8 * (1 - seg01(t, .1, .42))); X.add('flare', h.x, h.y - 60, 260, 46, 0, t / .4, t, sd, 'bone', 1); X.flush(c); }; return s; };

  const u0 = update; update = function (dt) { if (G.state === 'play') for (const s of G.shots) if (s.pw === 'chip' || s.pw === 'crushed' || s.pw === 'steady') s.c += dt; u0(dt); }; // the splinters live through the freeze

  // ================= the line above her head (her feet are under a great one's name): it closes from both ends. Hidden while whole =================
  const spindle = (c, x, y, w, k, col) => { if (w < .5) return; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - k * 2, x + w, y); c.quadraticCurveTo(x, y + k * 2, x - w, y); c.closePath(); c.fillStyle = col; c.fill(); };
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); const P = Posture, h = G.hero; if (!h || G.scene || G.state !== 'play' || h.state === 'dead' || !P.on(h)) return; const br = h.state === 'broken', a = br ? 1 : P.show; if (a <= .01) return;
    const W = 58, low = !br && P.low(), t = G.time, x = h.x - G.cam.x + (br && h.t < .3 ? Math.sin(t * 90) * 3 : 0), y = Math.max(20, h.y - G.cam.y - 170), v = br ? clamp(h.t / P.BROKEN, 0, 1) : clamp(P.v, 0, 1);
    c.save(); c.globalAlpha = a; spindle(c, x, y, W + 7, 5.4, 'rgba(6,2,6,.82)'); spindle(c, x, y, W, 2.6, 'rgba(150,110,112,.35)'); if (!br && P.lost > 0) spindle(c, x, y, W * Math.min(1, v + P.lost), 3, 'rgba(224,42,62,.9)');
    const p = .5 + .5 * Math.sin(t * 15); spindle(c, x, y, W * v, 3.2, br ? '#e02a3e' : low ? (p > .5 ? '#ffb0a4' : '#e8374a') : '#fff1e6'); if (low || br) glow(c, x, y, 34 + 22 * p, RED, .45 + .3 * p);
    for (const d of [-1, 1]) { const X0 = x + d * (W + 7); poly(c, [[X0 - 3.4, y], [X0, y - 5], [X0 + 3.4, y], [X0, y + 5]], br || low ? '#e02a3e' : '#cdbcb2', '#12060c', 1.2); } c.restore();
  };
  const lr = loadRoom; loadRoom = function () { const r = lr.apply(this, arguments), h = G.hero; if (h && h.state === 'broken') h.to('move'); if (Posture.hero !== h) { Posture.hero = h; Posture.whole(); } return r; };

  // Ser Corvin says it before the drill
  { const say = 'Late will save you. Late will not save you often. Your arms go, and then you stand there for one breath with nothing.', put = L => { const i = L.findIndex(l => typeof l === 'string' && l.startsWith('Four in a row')); if (i >= 0) L.splice(i, 0, say); return L; }; const t0 = NPCS.corvin.talk; NPCS.corvin.talk = f => put(t0(f)); }
}
