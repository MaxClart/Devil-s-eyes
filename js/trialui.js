'use strict';
// ---------- choosing the trial, and what it shows on screen ----------
// G.state 'trial' is one screen: before a new journey, or opened from the options page (key: switch).
const TrialUI = {
  open(from, done) { G.state = 'trial'; G.tr = { t: 0, sel: Math.max(0, Trial.list.indexOf(from ? Trial.id : 'nightmare')), from, done, k: [0, 0, 0] }; In.clear(); Snd.s('uiok'); },
  update(dt) {
    const s = G.tr; s.t += dt; s.k = s.k.map((v, i) => damp(v, i === s.sel ? 1 : 0, 10, dt)); if (s.t < .25) return;
    if (In.hit.right || In.hit.down) { s.sel = (s.sel + 1) % 3; s.ask = 0; Snd.s('ui'); } if (In.hit.left || In.hit.up) { s.sel = (s.sel + 2) % 3; s.ask = 0; Snd.s('ui'); }
    if (In.hit.back || In.hit.pause) { G.tr = null; In.clear(); Snd.s('ui'); if (s.from) { G.state = 'pause'; } else toTitle(); return; }
    if (In.hit.ok) { const id = Trial.list[s.sel]; if (s.from && id !== Trial.id && !s.ask && Trial.id === 'devil') { s.ask = 1; Snd.s('warn'); return; } Snd.s('uiok'); if (id === 'devil') Snd.s('roar', .7); G.tr = null; In.clear(); s.done(id); }
  },
  draw(c) {
    const s = G.tr; if (!s) return; const t = G.time; c.fillStyle = '#030105'; c.fillRect(0, 0, VW, VH); c.fillStyle = rg(c, VW / 2, VH + 40, 60, 760, `rgba(120,6,24,${.18 + s.k[2] * .3})`, 'rgba(0,0,0,0)'); c.fillRect(0, 0, VW, VH);
    c.globalAlpha = clamp(s.t * 3, 0, 1); Dk.caps(c, s.from ? 'Change the trial' : 'Choose your trial', VW / 2, 74, 30, '#e6d8d4', 'center', 9); rule(c, VW / 2, 96, 460);
    Trial.list.forEach((id, i) => {
      const K = TRIALS[id], k = s.k[i], w = 340, x = VW / 2 + (i - 1) * 380, y = 366 - k * 10, h = 470; c.save(); c.translate(x, y); c.scale(1 + k * .035, 1 + k * .035); panel(c, -w / 2, -h / 2, w, h, .95); if (k > .02) { c.globalAlpha *= k; Dk.trace(c, Dk.out(w, h, 24, -3).map(p => [p[0] - w / 2, p[1] - h / 2])); c.strokeStyle = `rgba(214,40,56,${.7 + Math.sin(t * 2.4) * .2})`; c.lineWidth = 2; c.stroke(); c.globalAlpha = clamp(s.t * 3, 0, 1); }
      // one eye, half shut, awake, or with company
      const ey = -142; glow(c, 0, ey, 90, RED, .12 + k * (.2 + i * .14)); Dk.eye(c, 0, ey, 58, [.3, .72, 1][i] * (t % 5.3 > 5.2 ? .1 : 1), [Math.sin(t * .6 + i) * .5, 0]); if (i === 2) for (let q = 0; q < 6; q++) { const a = q / 6 * TAU + .5; Dk.eye(c, Math.cos(a) * 112, ey + Math.sin(a) * 46, 14, .5 + .5 * Math.sin(t * 1.3 + q * 2), [-Math.cos(a), -Math.sin(a) * .5], .85); } if (i > 0) for (let q = 0; q < i * 3; q++) Dk.drip(c, -30 + q * (60 / (i * 3 - 1 || 1)), ey + 26, 10 + (q * 17 % 24) + k * 8, 1.6, 'rgba(150,8,24,.8)');
      Dk.caps(c, K.name, 0, -64, 27, k > .5 ? '#f0e4e0' : Dk.dim, 'center', 6); text(c, K.sub, 0, -38, 16, '#c4424a', 'center', { it: 1 }); let Y = -10; for (const l of K.lines) { const L = wrap(c, l, w - 66, 15); for (const q of L) { text(c, q, -w / 2 + 38, Y, 15, k > .5 ? '#d6c8c4' : '#81747a'); Y += 18.5; } Dk.dia(c, -w / 2 + 24, Y - 18.5 * L.length - 5, 5, `rgba(214,40,56,${.4 + k * .5})`); Y += 7; } c.restore();
    });
    const note = s.ask ? 'Leaving Devil breaks this journey\'s claim to its rewards. Press again to leave it' : s.from ? 'Only a journey begun on Devil and never softened earns its rewards' : 'You can change this later from the options page';
    text(c, note, VW / 2, 648, 16, s.ask ? '#ff8a84' : Dk.dim, 'center', { it: 1 }); text(c, `${In.mode === 'pad' ? 'D-PAD' : 'A D'}  choose      ${In.mode === 'pad' ? 'A' : 'ENTER'}  accept      ${In.mode === 'pad' ? 'B' : 'ESC'}  back`, VW / 2, 684, 15, C_DIM, 'center'); c.globalAlpha = 1;
  },
};
(() => {
  const ng0 = newGame; newGame = function () { G.wantTrial = () => TrialUI.open(false, id => { ng0(); G.flags.trial = id; G.entry = null; if (G.hero) G.hero.debt = 0; }); };
  // the opening clears the flags once more when it is skipped? No: only startOpening does, before the choice is written
  const up0 = update; update = function (dt) { if (G.state === 'trial') { In.poll(); G.time += dt; G.fade = Math.max(0, (G.fade || 0) - dt * 2); if (G.trans) G.trans = null; TrialUI.update(dt); return; } up0(dt); if (G.wantTrial) { const f = G.wantTrial; G.wantTrial = null; f(); } }; // opened after the frame: before a first journey there is no hero to update
  const dr0 = draw; draw = function (dt) { if (G.state !== 'trial') return dr0(dt); const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; TrialUI.draw(c); if (G.fade > 0) { c.fillStyle = `rgba(3,1,5,${G.fade})`; c.fillRect(0, 0, VW, VH); } };
  const pu0 = updatePause; updatePause = function (dt) { if (G.pz.tab === 2 && In.hit.switch) { const pz = G.pz; TrialUI.open(true, id => { if (id !== Trial.id) { Trial.set(id); Save.write(); } G.state = 'pause'; G.pz = pz; }); return; } pu0(dt); };
  const pd0 = drawPause; drawPause = function (c) { pd0(c); if (G.pz && G.pz.tab === 2) { const y = 590; text(c, 'Trial', 210, y, 20, C_DIM); text(c, TRIALS[Trial.id].name, 290, y, 20, '#ff9a92', 'left', { b: 1 }); text(c, `${keyName('switch')}  change`, 420, y, 16, C_DIM, 'left', { it: 1 }); } };
  const hud0 = drawHUD; drawHUD = function (c, dt) {
    hud0(c, dt); const h = G.hero; if (h.debt > 0) { const x = 168, y = 172; Dk.hex(c, x + 68, y, 176, 24, 0, 10); c.fillStyle = 'rgba(6,2,5,.86)'; c.fill(); Dk.caps(c, 'Debt', x, y + 5, 13, '#ff5a60', 'left', 3); for (let i = 0; i < h.debt; i++) Dk.drop(c, x + 62 + i * 14, y, 4.6, `rgba(224,30,46,${.75 + Math.sin(G.time * 6 + i) * .25})`); }
    const b = G.boss; if (b && b.awake && !b.down && Trial.k.third && BOSSMOVES[b.id]) { const w = 620, X = (VW - w) / 2 + w * Trial.k.third; Dk.dia(c, X, VH - 52, 9, '#12030a'); Dk.dia(c, X, VH - 52, 5, b.phase > 2 ? '#ff5a60' : 'rgba(214,40,56,.8)'); }
  };
})();
