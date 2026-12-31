'use strict';
// ---------- THE OPENING FILM (2026-12-25, Max: "make it like an anime, Bleach, JJK") ----------
// A new game first plays videos/opening.mp4 full screen (painted anime cuts, made with E:/ArtTools/devil-frames/opening/tools: key.py + cut.py),
// over the game, which startOpening has already set up and which waits, frozen and silent, until the film ends. Enter, Escape or a click held for a moment skip it. Set OpenFilm.on = false to go straight to the game.
const OpenFilm = (() => {
  const F = { on: true, src: 'videos/opening.mp4?v=1', playing: false };
  F.play = function (done) {
    const v = document.createElement('video'), wrap = document.createElement('div'), hint = document.createElement('div'); let held = 0, over = false, tick = 0;
    wrap.style.cssText = 'position:fixed;inset:0;background:#000;z-index:9999;display:flex;align-items:center;justify-content:center;cursor:none';
    v.style.cssText = 'width:100%;height:100%;object-fit:contain;background:#000'; v.src = F.src; v.playsInline = true; v.preload = 'auto';
    hint.style.cssText = 'position:absolute;right:28px;bottom:22px;color:#cfc8d6;font:14px serif;opacity:0;transition:opacity .4s;letter-spacing:.1em'; hint.textContent = 'hold Enter to skip';
    wrap.append(v, hint); document.body.appendChild(wrap); F.playing = true;
    const end = () => { if (over) return; over = true; F.playing = false; clearInterval(tick); removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); v.pause(); wrap.remove(); done(); };
    const kd = e => { e.stopImmediatePropagation(); e.preventDefault(); hint.style.opacity = 1; if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') held = held || performance.now(); };
    const ku = e => { e.stopImmediatePropagation(); held = 0; };
    addEventListener('keydown', kd, true); addEventListener('keyup', ku, true);
    wrap.addEventListener('pointerdown', () => { hint.style.opacity = 1; held = performance.now(); }); wrap.addEventListener('pointerup', () => { held = 0; });
    tick = setInterval(() => { if (held && performance.now() - held > 700) end(); }, 50);
    v.addEventListener('ended', end); v.addEventListener('error', end); // no film: the game simply starts
    const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(end); });
  };
  return F;
})();
// the game is set up first (trial flags and all), then frozen and silent under the film, and runs on when it ends
{ const so = startOpening; startOpening = function () { const r = so.apply(this, arguments); if (!OpenFilm.on || window.OPENING_PREVIEW || OpenFilm.playing) return r; const g = Snd.master && Snd.master.gain, v0 = g ? g.value : 1; window.MANUAL = true; if (g) g.value = 0; OpenFilm.play(() => { window.MANUAL = false; if (g) g.value = v0; }); return r; }; }
