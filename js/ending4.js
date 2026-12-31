'use strict';
// ---------- THE ENDING, part 4: how the game plays the scenes ----------
//   yield* DW.play(f)            after the Lycoris Queen is beaten (js/angelboss.js): her story, then the Devil wakes
//   yield* DevilMerge.play(ctx)  phase 3 of the Devil fight is broken; yield* DevilTeaser.play(ctx)  after he has fallen (js/devilfight.js)
// Hold the pause or heavy key to skip. Flags: seen_story, seen_wake, seen_merge, seen_teaser, wake_seen.
{
  const play = n => { if (n === 'heart') Snd.heart(); else if (n.startsWith('music:')) Snd.play(n.slice(6)); else Snd.s(n, 1); };
  DW.active = () => !!G.wake;
  DW.run = function* (kind) {
    const SC = DW.scenes[kind], W = G.wake = { t: 0, hold: 0, kind, wait: 0 }; let ci = 0; G.scene = { bars: 0, hud: false, wash: 0, flash: 0, barT: 0 }; G.cap = null; Snd.play('none'); In.clear(); DW.load(); while (!DW.ready && W.wait < 8) W.wait += (yield) || .016;
    for (; ;) {
      const dt = yield; W.t += Math.min(dt || .016, .05); G.banner = null; G.bossCard = null; G.cap = null; while (ci < SC.cues.length && SC.cues[ci][0] <= W.t) { for (const n of SC.cues[ci].slice(1)) play(n); ci++; }
      W.hold = In.down.pause || In.down.heavy ? W.hold + (dt || .016) : 0; if (W.hold > .8 || W.t >= SC.dur) break;
    }
    G.wake = null; G.flags['seen_' + kind] = 1; if (kind === 'wake') G.flags.wake_seen = 1; G.scene.flash = 1; G.scene.wash = 0; G.scene.hud = true; Snd.play('none'); In.clear();
    for (let q = 0; q < .8;) { q += (yield) || .016; G.scene.flash = Math.max(0, 1 - q / .8); }
  };
  DW.play = function* () { yield* DW.run('story'); yield* DW.run('wake'); };
  const hud0 = drawHUD; drawHUD = function (c, dt) {
    if (!G.wake) return hud0.call(this, c, dt); const W = G.wake, SC = DW.scenes[W.kind]; if (!DW.ready && W.t === 0) { c.fillStyle = '#000'; c.fillRect(0, 0, VW, VH); return; } SC.frame(c, W.t);
    if (W.t < SC.skipFrom && W.hold > .05) { c.save(); c.font = `16px ${FONT}`; c.textAlign = 'right'; c.fillStyle = '#d8c8cc'; c.fillText('skipping...', VW - 30, VH - 16); c.restore(); }
  };
  const op0 = openPause; openPause = function (...a) { if (G.wake) return; return op0.apply(this, a); };
  const lr0 = loadRoom; loadRoom = function (id) { G.wake = null; const r = lr0(id); if (id === 'dv1' || id === 'ly4') DW.load(); return r; };
}
window.DevilMerge = { play: function* () { yield* DW.run('merge'); } };
window.DevilTeaser = { play: function* () { yield* DW.run('teaser'); } };
