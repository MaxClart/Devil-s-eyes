'use strict';
// ---------- ILLUSTRATED CHARACTERS: picture sheets in place of code-drawn figures, listed in art/char/list.js (2026-12-23) ----------
const Sprites = { tmp: null,
  load() { for (const S of Object.values(window.SPRITES || {})) for (const A of Object.values(S.poses)) { const im = A.im = new Image(); im.onerror = () => { A.bad = true; console.warn('character sheet missing: ' + A.src); }; im.src = 'art/char/' + A.src; } },
  pose(id, p) { const S = (window.SPRITES || {})[id]; if (!S) return null; const A = S.poses[p] || S.poses[(S.same || {})[p]]; return A && !A.bad && A.im && A.im.complete && A.im.naturalWidth ? A : null; },
  // draws one frame with the floor point at 0,0, facing +x. false = no sheet, draw the figure instead
  draw(c, id, p, q, t, flash) {
    const A = this.pose(id, p); if (!A) return false; const S = window.SPRITES[id], [w, h] = S.cell, cols = Math.max(1, Math.floor(A.im.naturalWidth / w)), i = A.by === 'q' ? Math.min(A.n - 1, Math.floor(clamp(q || 0, 0, 1) * A.n)) : ((Math.floor(t * (A.fps || 12)) % A.n) + A.n) % A.n, sx = i % cols * w, sy = Math.floor(i / cols) * h, X = -S.foot[0] / S.px, Y = -S.foot[1] / S.px; c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (flash) { const m = this.tmp || (this.tmp = mkCanvas(w, h)); if (m.width < w || m.height < h) { m.width = Math.max(w, m.width); m.height = Math.max(h, m.height); } const d = m.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, m.width, m.height); d.drawImage(A.im, sx, sy, w, h, 0, 0, w, h); d.globalCompositeOperation = 'source-atop'; d.fillStyle = flash; d.fillRect(0, 0, w, h); c.drawImage(m, 0, 0, w, h, X, Y, w / S.px, h / S.px); }
    else c.drawImage(A.im, sx, sy, w, h, X, Y, w / S.px, h / S.px); c.restore(); return true;
  },
  // which pose the girl (or the angel) is in, and how far along
  hero(h) {
    const s = h.state, t = h.t; if (s === 'atk' && h.mv) return [h.mid, clamp(t / Math.min(h.mv.dur, 1.2), 0, 1)]; if (s === 'charge') return ['charge', Math.min(1, t / .5)]; if (s === 'dodge') return ['dodge', clamp(t / .3, 0, 1)]; if (s === 'dead') return ['dead', clamp(t / .9, 0, 1)]; if (s === 'wake') return ['wake', clamp(t / 1.8, 0, 1)]; if (s === 'hurt') return ['hurt', clamp(t / .35, 0, 1)]; if (s !== 'move') return [s, clamp(t, 0, 1)];
    if (!h.ground) return h.vy < 0 ? ['jump', 1 + clamp(h.vy / 700, -1, 0)] : ['fall', clamp(h.vy / 700, 0, 1)]; return Math.abs(h.vx) > 40 ? ['run', h.run % 1] : ['idle', 0];
  },
};
{ const f0 = figure; figure = function (c, art, o) { const w = o.own; if (w && w.type && Sprites.pose(w.type, w.m)) { c.save(); c.scale(w.dir, 1); const ok = Sprites.draw(c, w.type, w.m, w.q, w.t, o.flash); c.restore(); if (ok) return; } return f0.apply(this, arguments); }; }
// The girl is js/girldoll.js.
{ const n0 = drawNPC; drawNPC = function (c, id, t, f) { if (Sprites.pose('npc.' + id, 'idle')) { c.save(); c.scale(f, 1); Sprites.draw(c, 'npc.' + id, 'idle', 0, t); c.restore(); return; } return n0.apply(this, arguments); }; }
Sprites.load();
