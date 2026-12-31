'use strict';
// ---------- INJURIES (idea 7): a great blow leaves something behind until the next Eye ----------
// Loaded last. Saved in G.flags.inj = { lame: 1, ... }. Nothing is ever shown on Auren's body: only the medallion cracks, and she plays worse.
const INJURY = {
  lame: { name: 'Lame Step', sub: 'Her dodge along the ground is a third shorter', short: 'dodge a third shorter' },
  arm: { name: 'Numb Arm', sub: 'The scythe bites a fifth less deep', short: 'scythe a fifth weaker' },
  breath: { name: 'Short Breath', sub: 'Mending takes half as long again', short: 'mending takes half longer' },
  dim: { name: 'Dim Eye', sub: 'Blows bring back two fifths less blood', short: 'two fifths less blood' },
};
const Injuries = {
  ids: Object.keys(INJURY), WAIT: 12, wait: 0, card: null, fly: [], at: {},
  // the same places as the skies: not in ordeals, rematches or the Devil's own hollow
  off() { return !!(G.ord || !G.room || G.room.id === 'dv1' || G.devilFight); },
  get all() { return this.ids.filter(i => (G.flags.inj || {})[i]); },
  get list() { return this.off() ? [] : this.all; },
  has(id) { return !this.off() && !!(G.flags.inj || {})[id]; },
  get max() { return { story: 1, nightmare: 2, devil: 3 }[Trial.id]; },
  // is it a great blow? Two lives at once, something heavy, one of the marked, or every second wound from the same great one
  great(lost, S) {
    if (lost >= 2) return true; const b = S && S.isBoss ? S : !S && G.boss && G.boss.awake && !G.boss.down ? G.boss : null;
    if (b) return (b.wounds = (b.wounds || 0) + 1) % 2 === 0; return !!(S && (S.mark || S.s && S.s.mass));
  },
  // a body lames, a blade numbs, a thrown thing dims, everything else takes her breath. Never the same twice
  kind(o) { const k = o.body ? 'lame' : o.blade ? 'arm' : o.shot ? 'dim' : 'breath', i = this.ids.indexOf(k); return [0, 1, 2, 3].map(n => this.ids[(i + n) % 4]).find(q => !this.has(q)); },
  give(id) {
    const h = G.hero; (G.flags.inj = G.flags.inj || {})[id] = 1; this.wait = this.WAIT; this.at[id] = -1.15; this.card = { t: 0, id };
    G.shots.push(blow(h.x, h.y - 60)); this.fly.push({ t: 0, x: h.x - G.cam.x, y: h.y - 200 - G.cam.y, id, to: this.list.length - 1 });
    shake(18); G.hitstop = Math.max(G.hitstop, .22); Snd.s('slam', .6); Snd.s('clang', .45); Snd.heart();
    if (!G.flags.toldInj) { G.flags.toldInj = 1; toast('Great blows leave a mark. Dodge or turn them. Only an Eye mends what they leave'); }
  },
  mend(eye) {
    const L = this.all; if (!L.length) return; const h = G.hero; L.forEach((id, i) => this.fly.push({ t: -i * .16, id, from: i, back: 1, x: eye.x - G.cam.x, y: eye.y - 100 - G.cam.y }));
    delete G.flags.inj; this.wait = 0; this.card = { t: -.5, mend: L }; G.shots.push(mending(eye.x, eye.y)); Snd.s('heal', .8); Snd.s('bell', 1.2); h.pulse = 1; Save.write();
  },
};
const injSeg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
// ---- the light in the world, all of it behind her
function blow(x, y) {
  const sd = Math.random() * 90, A = [-.35, .5, 2.5, 3.55, -1.35].map(a => a + rnd(-.16, .16));
  return { pw: 'injury', x, y, vx: 0, vy: 0, r: 1, t: 0, life: 1.5, col: RED, draw() { }, hasUnder: t => t < 1.4, dim: t => .74 * injSeg(t, 0, .05) * (1 - injSeg(t, .4, 1.1)),
    up(s, dt) { s.t += dt; if (s.t > s.life) s.gone = true; },
    under(c) {
      const t = this.t; GLFX.add('burst', x, y, 330, 330, sd, t / .8, t, sd, 'dark', 1.1); GLFX.add('flare', x, y, 620, 210, 0, t / .3, t, sd, 'moon', 1.2);
// the air itself cracks around her: broken lines of light, running outward
      A.forEach((a, i) => { let X = x + Math.cos(a) * 70, Y = y + Math.sin(a) * 70, L = 150; for (let j = 0; j < 5; j++) { const b = a + (j % 2 ? 1 : -1) * (.08 + .62 * Math.abs(Math.sin(sd + i * 3 + j * 5))), t0 = .02 + j * .022, u = (t - t0) / (.95 - j * .06), dx = Math.cos(b) * L, dy = Math.sin(b) * L; if (u > 0) { GLFX.add('beam', X + dx / 2, Y + dy / 2, L * .56, 30 - j * 4, b, u, t, sd + i * 7 + j, 'moon', 1.2); if (j === 1 || j === 2) { const e = b + (j % 2 ? .8 : -.8); GLFX.add('beam', X + dx + Math.cos(e) * 45, Y + dy + Math.sin(e) * 45, 50, 14, e, u, t, sd + i + j, 'moon', .9); } } X += dx; Y += dy; L = 70 + 110 * Math.abs(Math.sin(sd * 3 + i * 5 + j * 2.3)); } });
      GLFX.add('ring', x, y, 520, 520, sd, (t - .04) / .6, t, sd + 3, 'moon', .9); GLFX.add('smoke', x, y + 20, 300, 190, 0, (t - .1) / 1.2, t, sd + 5, 'dark', .8);
      GLFX.sparks({ x, y, t, n: 60, v: 900, g: 500, size: 4, life: 1, mat: 'moon', type: 0, seed: sd, drag: 3 }); GLFX.flush(c);
    } };
}
function mending(x, y) {
  const sd = Math.random() * 90; return { pw: 'injury', x, y, vx: 0, vy: 0, r: 1, t: 0, life: 2.6, col: RED, draw() { }, hasUnder: t => t > .5 && t < 2.5, dim: t => .5 * injSeg(t, .1, .7) * (1 - injSeg(t, 1.5, 2.4)),
    up(s, dt) { s.t += dt; if (s.t > s.life) s.gone = true; },
    under(c) { const t = this.t - .75, Y = y - 100; if (t < 0) return; GLFX.add('rays', x, Y, 430, 430, .2, t / 1.6, t, sd, 'lily', .9); GLFX.add('pillar', x, y - 210, 90, 260, 0, t / 1.3, t, sd, 'blood', 1); GLFX.add('burst', x, Y, 230, 230, sd, t / .7, t, sd + 2, 'lily', 1); GLFX.add('ring', x, Y, 380, 380, sd, t / .8, t, sd + 4, 'blood', 1); GLFX.sparks({ x, y: Y, t, n: 50, v: 520, g: -140, size: 3.4, life: 1.5, mat: 'lily', type: 0, seed: sd, drag: 2.4 }); GLFX.flush(c); } };
}

// ---- when it happens, and what it changes
{
  const H = Hero.prototype, hu = H.hurt, td = H.tryDodge, sd = H.sDodge, df = H.dmgFor, sh = H.sHeal, gn = H.gain;
  H.hurt = function (d, dir, o = {}) {
    const hp = this.hp, S = o.blade || o.body || G.striker || o.shot, r = hu.apply(this, arguments), lost = hp - this.hp;
    if (r && lost > 0 && this.state !== 'dead' && !o.hard && !Injuries.off() && Injuries.great(lost, S && (S.isBoss || S.s) ? S : null) && Injuries.wait <= 0 && Injuries.list.length < Injuries.max) Injuries.give(Injuries.kind(o));
    return r;
  };
  // only along the ground, and never near a veil: every way that was open stays open
  H.tryDodge = function (mx) { const r = td.call(this, mx); if (r) this.limp = this.ground && Injuries.has('lame') && !G.gates.some(g => g.veil && this.x > g.x0 - 300 && this.x < g.x1 + 300); return r; };
  H.sDodge = function (dt) { sd.call(this, dt); if (!this.limp) return; if (this.state === 'dodge') this.vx *= .66; else { this.limp = false; if (this.state === 'move') { this.dcd += .1; FX.dust(this.x, this.y, 9, this.dir); shake(2); } } };
  H.dmgFor = function (m) { return df.call(this, m) * (Injuries.has('arm') ? .8 : 1); };
  H.sHeal = function (dt) { if (Injuries.has('breath')) this.t -= dt / 3; sh.call(this, dt); };
  H.gain = function (n) { gn.call(this, Injuries.has('dim') ? n * .6 : n); };
  const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); Injuries.wait -= dt; const h = G.hero; if (G.state !== 'play' || !h || h.state !== 'sit' || h.t < .5 || G.ord || G.trans || !Injuries.all.length) return;
    const e = G.things.find(o => o.t === 'shrine' && Math.abs(o.x - h.x) < 90); if (e) Injuries.mend(e);
  };
}

// ---- the corner of the screen: the medallion cracks, one crack and one sign for each
{
  const spot = i => [60, 238 + i * 46], RND = (i, n) => { const v = Math.sin(i * 91.7 + n * 37.3) * 4375.5; return v - Math.floor(v) - .5; };
  // a sign in pale ink, broken by one red crack
  Injuries.icon = (c, x, y, r, id, a = 1) => {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.fillStyle = 'rgba(5,1,4,.94)'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(214,40,56,.7)'; c.stroke(); c.scale(r / 20, r / 20); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#e6d8d4'; c.fillStyle = '#e6d8d4'; c.lineWidth = 2.1; c.beginPath();
    if (id === 'lame') { c.moveTo(-5, -12); c.lineTo(-4, 1); c.quadraticCurveTo(-6, 7, -7, 10); c.lineTo(10, 10); c.quadraticCurveTo(11, 5, 3, 2); c.lineTo(3, -12); c.closePath(); }
    else if (id === 'arm') { c.moveTo(-8, 13); c.lineTo(5, -11); c.moveTo(6, -12); c.quadraticCurveTo(-8, -13, -13, -1); c.quadraticCurveTo(-5, -8, 4, -8); }
    else if (id === 'breath') { c.moveTo(0, -12); c.lineTo(0, -3); c.lineTo(-4, 1); c.moveTo(0, -3); c.lineTo(4, 1); for (const s of [-1, 1]) { c.moveTo(s * 4, -7); c.bezierCurveTo(s * 12, -7, s * 13, 5, s * 11, 11); c.quadraticCurveTo(s * 6, 11, s * 4, 6); c.closePath(); } }
    else { c.moveTo(-13, 0); c.quadraticCurveTo(0, -11, 13, 0); c.quadraticCurveTo(0, 11, -13, 0); c.closePath(); c.moveTo(4.4, 0); c.arc(0, 0, 4.4, 0, TAU); }
    c.stroke(); for (const [w, col] of [[5, 'rgba(5,1,4,1)'], [2.1, '#ff3a48']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(9, -13); c.lineTo(2, -4); c.lineTo(5, 0); c.lineTo(-3, 5); c.lineTo(-8, 14); c.stroke(); } c.restore();
  };
  const cracks = (c, n, k) => { for (let i = 0; i < n; i++) { const a0 = [-.7, 2.3, .9][i], q = i === n - 1 ? k : 1; if (q <= 0) continue; const P = [[82 + Math.cos(a0) * 66, 84 + Math.sin(a0) * 66]]; for (let j = 1; j < 7; j++) { const R = 66 - j * 10 * q, a = a0 + RND(i, j) * .5; P.push([82 + Math.cos(a) * R, 84 + Math.sin(a) * R]); }
    glow(c, P[2][0], P[2][1], 30, RED, .3 + .15 * Math.sin(G.time * 3 + i)); for (const [w, col] of [[6, 'rgba(4,0,3,.95)'], [1.8, '#ff5058']]) for (const [Q, z] of [[P, 1], [[P[2], [P[2][0] + RND(i, 9) * 34, P[2][1] + RND(i, 8) * 34]], .7], [[P[4], [P[4][0] + RND(i, 5) * 30, P[4][1] + RND(i, 6) * 30]], .6]]) { c.lineWidth = w * z; c.strokeStyle = col; c.lineJoin = 'miter'; c.beginPath(); Q.forEach((p, m) => m ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } } };
  let still = 0;
  const hd = drawHUD; drawHUD = function (c, dt = 0) {
    hd(c, dt); const h = G.hero, I = Injuries; if (!h || G.scene) return; const L = I.list; still = Math.abs(h.vx) < 5 && (h.state === 'move' || h.state === 'sit') ? still + dt : 0;
    for (const i of L) I.at[i] = (I.at[i] ?? 9) + dt;
    if (L.length) cracks(c, L.length, easeOut(clamp(I.at[L[L.length - 1]] * 3, 0, 1)));
    L.forEach((id, i) => { const t = I.at[id]; if (t < 0) return; const [x, y] = spot(i), z = 1 + .8 * (1 - easeOut(clamp(t * 3, 0, 1))), a = Math.max(clamp(5 - t, 0, 1), clamp((still - 1.6) * 3, 0, 1)); glow(c, x, y, 40 * z, RED, .25 + .6 * (z - 1)); I.icon(c, x, y, 18 * z, id);
      if (a > 0) { c.save(); c.globalAlpha = a; c.fillStyle = lg(c, x, 0, x + 260, 0, [0, 'rgba(5,1,4,.86)'], [.6, 'rgba(5,1,4,.7)'], [1, 'rgba(5,1,4,0)']); c.fillRect(x, y - 18, 260, 38); I.icon(c, x, y, 18 * z, id); Dk.caps(c, INJURY[id].name, x + 30, y - 1, 14, '#ff9a92', 'left', 3); text(c, INJURY[id].short, x + 30, y + 15, 14, '#d8c8c4', 'left', { it: 1 }); c.restore(); } });
    // what was broken flies to the medallion, and from there back to the Eye
    if (I.fly.length) { c.save(); c.translate(-G.cam.x, -G.cam.y); for (const f of I.fly) { f.t += dt; if (f.t < 0) continue; const T = f.back ? .75 : 1.15, w = f.back ? 0 : .45, k = ease(clamp((f.t - w) / (T - w), 0, 1)), [sx, sy] = spot(f.back ? f.from : f.to), A = f.back ? [sx, sy] : [f.x, f.y], B = f.back ? [f.x, f.y] : [sx, sy], p = u => [lerp(A[0], B[0], u) + G.cam.x, lerp(A[1], B[1], u) - Math.sin(u * PI) * 90 + G.cam.y];
        if (f.t >= w && f.t < T) { const m = f.back ? 'lily' : 'moon', [X, Y] = p(k); for (let j = 1; j < 9; j++) { const [x1, y1] = p(Math.max(0, k - (j - 1) * .03)), [x2, y2] = p(Math.max(0, k - j * .03)), d = Math.hypot(x2 - x1, y2 - y1); if (d > 2) GLFX.add('beam', (x1 + x2) / 2, (y1 + y2) / 2, d * .75, 46 - j * 4, Math.atan2(y2 - y1, x2 - x1), .25 + j * .05, f.t, 7 + j, m, 1.1 - j * .11); } GLFX.add('flare', X, Y, 210, 130, 0, .16, f.t, 9, m, 1.3); GLFX.add('burst', X, Y, 60, 60, f.t * 3, .3, f.t, 9, m, 1); for (let j = 0; j < 3; j++) { const u = f.t * 3 + j / 3, r = u % 1; GLFX.sparks({ x: p(Math.max(0, k - r * .1))[0], y: p(Math.max(0, k - r * .1))[1], t: r * .5, n: 9, v: 170, g: 160, size: 3, life: .5, mat: m, type: 0, seed: j * 9 + (u | 0), drag: 2 }); } }
        if (f.t >= T) { const u = f.t - T, [X, Y] = p(1); if (!f.back) { GLFX.add('burst', X, Y, 95, 95, 1, u / .5, u, 11, 'moon', 1); GLFX.add('ring', X, Y, 130, 130, 1, u / .5, u, 12, 'moon', .9); GLFX.sparks({ x: X, y: Y, t: u, n: 22, v: 330, g: 500, size: 2.6, life: .7, mat: 'moon', type: 0, seed: 5, drag: 3 }); } } } GLFX.flush(c); c.restore(); I.fly = I.fly.filter(f => f.t < 1.9); }
    const d = I.card; if (!d) return; d.t += dt; if (d.t > 4.6) { I.card = null; return; } if (d.t < 0 || G.banner || G.state !== 'play') return;
    const a = ease(clamp(d.t * 4, 0, 1)) * (1 - ease(clamp((d.t - 3.9) / .6, 0, 1))), boss = G.boss && G.boss.awake && !G.boss.down, y = boss || h.state === 'sit' ? 190 : VH - 92, w = 300 * easeOut(clamp(d.t * 1.8, 0, 1)), title = d.mend ? 'The Eye mends her' : INJURY[d.id].name;
    c.save(); c.globalAlpha = a; c.fillStyle = lg(c, 0, y - 70, 0, y + 74, [0, 'rgba(4,0,4,0)'], [.35, 'rgba(4,0,4,.82)'], [.7, 'rgba(4,0,4,.82)'], [1, 'rgba(4,0,4,0)']); c.fillRect(0, y - 70, VW, 144); glow(c, VW / 2, y - 8, 320, RED, .2); Dk.caps(c, title, VW / 2, y + 4, 36, '#f0e4de', 'center', lerp(20, 10, easeOut(clamp(d.t, 0, 1))));
    for (const s of [-1, 1]) { c.fillStyle = lg(c, VW / 2, 0, VW / 2 + s * w, 0, 'rgba(214,40,56,.95)', 'rgba(214,40,56,0)'); c.fillRect(s > 0 ? VW / 2 : VW / 2 - w, y + 16, w, 1.5); }
    text(c, d.mend ? d.mend.map(i => INJURY[i].name).join(', ') + (d.mend.length > 1 ? ' are gone' : ' is gone') : INJURY[d.id].sub + ', until she rests at an Eye', VW / 2, y + 42, 19, '#d8c4c0', 'center', { it: 1, sp: .6 }); c.restore();
  };
  // ---- the first pause page: what she bears, under her portrait, and what to do about it
  const dp = drawPause; drawPause = function (c) { dp(c); if (!G.pz || G.pz.tab !== 0) return; const L = Injuries.list; if (!L.length) return; c.fillStyle = lg(c, 0, 400, 0, 500, 'rgba(8,3,8,0)', 'rgba(8,3,8,.86)'); c.fillRect(121, 400, 262, 100); c.fillStyle = 'rgba(8,3,8,.86)'; c.fillRect(121, 500, 262, 57);
    L.forEach((id, i) => { const y = 534 - (L.length - 1 - i) * 40; Injuries.icon(c, 146, y, 15, id); Dk.caps(c, INJURY[id].name, 172, y - 2, 14, '#ff9a92', 'left', 2); text(c, INJURY[id].short, 172, y + 14, 14, '#d8c8c4', 'left', { it: 1 }); }); text(c, 'Rest at any Eye to mend', 252, 632, 14, '#c4585e', 'center', { it: 1 }); };
}
