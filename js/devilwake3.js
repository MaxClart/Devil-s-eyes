'use strict';
// ---------- THE WAKING, part 3: the remaining shots, the cut, the words, the sound, and the game hook (see devilwake.js) ----------
{
  const { sp, sg, sh, beat, slam, rays, star, spearAt, devilFace, stage, streaks, subtitle, HIT, SPEARS, hangPose, bigEye } = DW, S = DW.shots, P2 = Math.PI * 2;
  const wash = (c, a, col = '255,255,255') => { if (a > .01) { c.fillStyle = `rgba(${col},${Math.min(1, a)})`; c.fillRect(0, 0, VW, VH); } };
  // the sky opens: spears appear one by one over her, pointing down at her
  function skyShot(c, t) {
    const u = t - 7.9; stage(c, t, { x: -30, y: -150, z: .74 + .06 * sg(t, 7.9, 10.4) }, { k: 0, P: pose({ head: -.3, lean: .04 }), wo: .3, stuck: s => { const at = 8.1 + s.i * .19; return t < at ? null : { hover: sp(t, at, at + .3), glint: Math.exp(-(t - at) * 7) }; } });
    c.fillStyle = rg(c, 640, 360, 300, 800, 'rgba(0,0,0,0)', 'rgba(0,0,0,.6)'); c.fillRect(0, 0, VW, VH); wash(c, 1 - sp(t, 7.9, 8.2), '255,255,255'); return { shake: 1.5 + 2 * sg(t, 9.4, 10.4), flash: 0, neg: 0 };
  }
  // she hangs in the air with spears through the light of her
  function hangShot(c, t) {
    const lift = 150 + Math.sin(t * 1.5) * 5, z = .95 + .22 * sg(t, 17.0, 21.4), pul = beat(t, [19.75]);
    stage(c, S.slow(t), { x: 30 * sg(t, 17, 21.4), y: -330, z: z * .8 }, { k: 11, lift, P: hangPose(t), wo: .12, pulse: pul, stuck: () => ({ len: 1, drop: Math.sin(t * 2) * 2, heat: pul * .5 }) });
    wash(c, .22, '4,0,10'); if (t > 18.6) { const a = sg(t, 18.6, 19.3); c.save(); c.globalAlpha = a; devilFace(c, 1110, 150, .9, t, { eyes: 1, more: 1, grin: .7, look: [-.8, .5], lit: .5, halo: 1, rot: .12 }); c.restore(); }
    c.fillStyle = rg(c, 640, 360, 300, 800, 'rgba(0,0,0,0)', 'rgba(0,0,0,.7)'); c.fillRect(0, 0, VW, VH); wash(c, 1 - sp(t, 17.0, 17.25), '255,255,255'); return { shake: 0, flash: 0, neg: 0 };
  }
  DW.shots.skyShot = skyShot; DW.shots.hangShot = hangShot;

  // ---------- which shot is on ----------
  function scene(b, t) {
    if (t < 2.3) return S.eyeShot(b, t); if (t < 7.9) return S.devilShot(b, t); if (t < 10.4) return skyShot(b, t); if (t < 17.0) return S.volley(b, t, S.slow(t));
    if (t < 21.4) return hangShot(b, t); if (t < 27.8) return S.faceShot(b, t); if (t < 29.0) return S.burst(b, t);
    const o = S.wings(b, t); if (t > 31.55 && t < 32.25) { b.save(); b.fillStyle = '#12020a'; b.fillRect(0, 0, VW, VH); rays(b, 640, 360, 60, t, 'rgba(255,90,110,.35)', 200, 1100, 36, 8); devilFace(b, 640, 400, 3.4, t, { eyes: 1, more: 1, grin: .05, look: [0, 0], lit: .85, halo: 1 }); b.restore(); o.neg = t < 31.62 ? 1 : 0; o.shake = 6; } return o;
  }
  // ---------- words over the picture (not shaken, not inverted) ----------
  function over(c, t) {
    const q = (a, f) => (t >= a ? t - a : -1);
    if (t >= 2.9 && t < 5.2) slam(c, 'AUREN!!!', 640, 610, 168, '#ff2a48', t - 2.9, { fade: 1 - sp(t, 4.9, 5.2), rim: '#fff' });
    if (t >= 5.2 && t < 7.0) slam(c, 'YOU CAN\'T BEAT ME!', 640, 610, 100, '#ff2a48', t - 5.2, { fade: 1 - sp(t, 6.7, 7.0), rim: '#fff' });
    if (t >= 7.0 && t < 9.8) subtitle(c, 'I kept watch while the world slept. Now I will watch you fall.', t - 7.0, 2.8, '#ffb8c0');
    if (t >= 19.2 && t < 21.2) subtitle(c, 'Then stay.', t - 19.2, 2.0, '#ffb8c0');
    if (t >= 25.45 && t < 26.95) slam(c, 'Me dying?', 640, 590, 124, '#fff', t - 25.45, { rim: '#ff2a48', fade: 1 - sp(t, 26.75, 26.95), skew: -.08 });
    if (t >= 27.0 && t < 28.3) slam(c, 'Fuck no.', 640, 330, 250, '#ff2a48', t - 27.0, { rim: '#fff', rot: -.05, fade: 1 - sp(t, 28.1, 28.3) });
    if (t >= 37.3) slam(c, DW.FORM.name, 640, 585, 190, '#fff', t - 37.3, { rim: '#ff2a48', sp: 14, fade: 1 - sp(t, 43.0, 43.8) });
    if (t >= 38.7 && t < 44) { c.save(); c.globalAlpha = sp(t, 38.7, 39.6) * (1 - sp(t, 43, 43.8)); c.font = `600 30px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#ffd8dc'; c.strokeStyle = '#06010a'; c.lineWidth = 7; c.lineJoin = 'round'; c.strokeText(DW.FORM.sub, 640, 684); c.fillText(DW.FORM.sub, 640, 684); c.restore(); }
  }
  // ---------- the whole picture ----------
  DW.frame = function (c, t) {
    const B = DW.buf || (DW.buf = mkCanvas(VW, VH)), b = B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.filter = 'none'; b.clearRect(0, 0, VW, VH);
    const fx = scene(b, t) || {}, j = sh(t, fx.shake || 0, 70), z = 1 + (fx.shake || 0) * .0012; c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, VW, VH); c.translate(VW / 2 + j[0], VH / 2 + j[1]); c.scale(z, z); c.translate(-VW / 2, -VH / 2);
    if (fx.neg) c.filter = fx.neg === 2 ? 'grayscale(1) contrast(8) invert(1)' : 'grayscale(1) contrast(9) brightness(1.35)'; c.drawImage(B, 0, 0); c.filter = 'none'; c.restore();
    if (fx.flash) wash(c, fx.flash); over(c, t);
    // after the reveal: out into white, then back to the game
    wash(c, sp(t, 43.4, 45.4)); wash(c, 1 - sp(t, 0, .01), '0,0,0');
  };
  // ---------- sound ----------
  const CUES = [[.5, 'heart'], [1.15, 'heart'], [1.75, 'heart'], [2.0, 'heart'], [2.3, 'roar', 'scream'], [3.0, 'scream'], [5.2, 'roar'], [19.75, 'heart'], [23.6, 'heart'], [24.5, 'heart', 'gaze'], [25.5, 'perfect'], [27.0, 'hitbig', 'roar'], [28.3, 'break', 'hitbig', 'scream'], [29.3, 'wing', 'roar'], [31.0, 'wing', 'roar'], [32.5, 'wing', 'roar', 'slam'], [36.3, 'get', 'bell']];
  for (const h of HIT) { CUES.push([h - .24, 'wing'], [h, 'hitbig', 'heavy']); } for (const s of [8.1, 8.29, 8.48, 8.67, 8.86, 9.05, 9.24, 9.43, 9.62, 9.81, 10.0]) CUES.push([s, 'perfect']);
  CUES.push([17.0, 'none'], [28.4, 'music:angel'], [10.4, 'music:none'], [21.4, 'music:angel2']);
  CUES.sort((a, b) => a[0] - b[0]);
  const play = n => { if (n === 'heart') Snd.heart(); else if (n.startsWith('music:')) Snd.play(n.slice(6)); else if (n !== 'none') Snd.s(n, 1); };
  // ---------- game ----------
  DW.active = () => !!G.wake;
  // scenes: { dur, frame(c, t), cues: [[t, sound...]] }. Others register theirs in devilwake4.js. DW.run(kind) plays one inside a generator (yield* DW.run('merge'))
  DW.scenes = { wake: { dur: DW.DUR, frame: DW.frame, cues: CUES, skipFrom: 41.5 } };
  DW.run = function* (kind) {
    const SC = DW.scenes[kind], W = G.wake = { t: 0, hold: 0, kind }; let ci = 0; G.scene = { bars: 0, hud: false, wash: 0, flash: 0, barT: 0 }; G.cap = null; Snd.play('none'); In.clear(); DW.t = 0; if (SC.start) SC.start();
    for (; ;) {
      const dt = yield; W.t += Math.min(dt || .016, .05); DW.t = W.t; G.banner = null; G.bossCard = null; G.cap = null; while (ci < SC.cues.length && SC.cues[ci][0] <= W.t) { for (const n of SC.cues[ci].slice(1)) play(n); ci++; }
      W.hold = In.down.pause || In.down.heavy ? W.hold + (dt || .016) : 0; if (W.hold > .8 || W.t >= SC.dur) break;
    }
    G.wake = null; G.flags['seen_' + kind] = 1; if (kind === 'wake') G.flags.wake_seen = 1; G.scene.flash = 1; G.scene.wash = 0; G.scene.hud = true; Snd.play('none'); In.clear();
    for (let q = 0; q < .8;) { const dt = yield; q += dt || .016; G.scene.flash = Math.max(0, 1 - q / .8); }
  };
  // after the Lycoris Angel is taken in: her story, then the Devil wakes
  DW.play = function* (f) { if (DW.scenes.story) yield* DW.run('story'); yield* DW.run('wake'); };
  const hud0 = drawHUD; drawHUD = function (c, dt) { if (G.wake) { const SC = DW.scenes[G.wake.kind]; SC.frame(c, G.wake.t); if (G.wake.t < (SC.skipFrom || SC.dur - 4) && G.wake.hold > .05) { c.save(); c.font = `16px ${FONT}`; c.textAlign = 'right'; c.fillStyle = '#d8c8cc'; c.fillText('skipping...', VW - 30, VH - 24); c.restore(); } return; } return hud0.call(this, c, dt); };
  const op0 = openPause; openPause = function (...a) { if (G.wake) return; return op0.apply(this, a); };
  const lr0 = loadRoom; loadRoom = function (id) { G.wake = null; return lr0(id); };
}
