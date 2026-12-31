'use strict';
// ---------- what she wears, changed only at an Eye (idea 13) ----------
// Loaded last. The satchel only shows; wearing and removing happen on this screen, sitting at an Eye (the heavy key).
// Later kinds (cursed charms, outfits) add one shelf to Wear.shelves: the screen and its keys then handle it.
// Optional in a shelf: show() to hide it, have(id) (false = listed but not owned), stop(id, worn) = why it may not change, changed(id, nowWorn), detail(c, id, x, y, warning).
const Wear = {
  shelves: [{
    name: 'Relics', own: () => G.hero.relics, worn: () => G.hero.worn, max: () => MAX_WORN,
    info: id => RELICS[id], icon: (c, x, y, s, id) => relicIcon(c, x, y, s, id),
  }],
  get open1() { return this.shelves.filter(s => !s.show || s.show()); },
  how: () => `Wear it at an Eye: sit, then ${keyName('heavy')}`,
  atEye() { const h = G.hero; return !!h && h.state === 'sit' && h.t > .5 && !G.ord && G.things.some(o => o.t === 'shrine' && Math.abs(o.x - h.x) < 90); },
  any() { return this.open1.some(s => s.own().length); },
  i: 0, k: 0, t: 0, full: -9, look: [0, 0],
  open() { G.state = 'wear'; this.t = 0; this.i = this.k = 0; this.full = -9; this.why = ''; if (!this.open1[0].own().length && this.open1.length > 1) this.k = 1; In.clear(); Snd.s('gaze'); },
  close() { G.state = 'play'; G.hero.to('sit'); In.clear(); Snd.s('gazeoff'); Save.write(); },
  toggle(id) { const S = this.open1[this.k], w = S.worn(), j = w.indexOf(id), no = S.stop && S.stop(id, j >= 0); if (no) { Snd.s('gazeoff'); this.full = G.time; this.why = no; return; } if (j >= 0) { w.splice(j, 1); Snd.s('ui'); if (S.changed) S.changed(id, false); } else if (w.length < S.max()) { w.push(id); Snd.s('uiok'); if (S.changed) S.changed(id, true); } else { Snd.s('gazeoff'); this.full = G.time; this.why = 'Every hook is taken. Remove one first.'; } },
  update(dt) {
    this.t += dt; if (this.t < .2) return; if (In.hit.pause || In.hit.back) return this.close();
    const v = (In.hit.down ? 1 : 0) - (In.hit.up ? 1 : 0), n = this.open1.length; if (v && n > 1) { this.k = (this.k + v + n) % n; this.i = 0; Snd.s('ui'); return; }
    const L = this.open1[this.k].own(); if (!L.length) return;
    const s = (In.hit.right ? 1 : 0) - (In.hit.left ? 1 : 0) + (n > 1 ? 0 : v * (L.length > 15 ? 6 : 5)); if (s) { this.i = ((this.i + s) % L.length + L.length) % L.length; Snd.s('ui'); return; }
    if (In.hit.light || In.hit.ok) this.toggle(L[this.i]);
  },
  draw(c) {
    const q = ease(clamp(this.t * 3.2, 0, 1)), S = this.open1[this.k], L = S.own(), W = S.worn(), M = S.max(), cur = L[this.i], cx = 372, cy = 316;
    c.fillStyle = `rgba(3,0,4,${.92 * q})`; c.fillRect(0, 0, VW, VH); c.globalAlpha = q;
    c.save(); c.translate(cx, cy); ParryFX.brush(c, (u, v) => { const a = u * 3 - PI / 2, r = 186 + v * 11; return [Math.cos(a) * r, Math.sin(a) * r]; }, 18, 12, 3, .28, ['#1c0a10', '#5e0f1e', '#2a0c14', '#7d1626', '#8a7472'], 1); c.restore();
    const beat = Math.pow(Math.max(0, Math.sin(G.time * 2.1)), 8); glow(c, cx, cy, 200, RED, .16 + beat * .1);
    this.look = [damp(this.look[0], cur ? .7 : 0, 6, 1 / 60), damp(this.look[1], 0, 6, 1 / 60)];
    drawEye(c, cx, cy, 96 + beat * 2, { frame: false, lx: this.look[0], ly: this.look[1], a: .3, dil: cur && W.includes(cur) ? .75 : 1.15, lid: .1 + .9 * (1 - q) });
    // the hooks she hangs things from, under the Eye
    for (let n = 0; n < M; n++) {
      const X = cx + (n - (M - 1) / 2) * 140, Y = 548, id = W[n];
      c.strokeStyle = 'rgba(160,142,142,.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx + (X - cx) * .35, cy + 184); c.lineTo(X, Y - 52); c.stroke(); Dk.dia(c, X, Y - 50, 5, '#8a7472');
      if (id) glow(c, X, Y, 90, RED, .3 + beat * .2); c.fillStyle = '#060204'; c.beginPath(); c.arc(X, Y, 46, 0, TAU); c.fill(); if (id) S.icon(c, X, Y, 23, id); else Dk.dia(c, X, Y, 8, 'rgba(150,132,132,.3)');
      c.strokeStyle = id ? 'rgba(224,60,70,.75)' : 'rgba(150,132,132,.35)'; c.lineWidth = 1.8; c.beginPath(); c.arc(X, Y, 45, 0, TAU); c.stroke();
    }
    Dk.caps(c, `Worn ${W.length} of ${M}`, cx, 634, 15, '#a89a9c', 'center', 4);
    const x = 700; Dk.caps(c, 'What she wears', x, 98, 17, '#c4424a', 'left', 7); rule(c, x + 250, 114, 260);
    this.open1.forEach((s, n) => Dk.caps(c, s.name, x + n * 190, 146, 20, n === this.k ? '#efe2dd' : '#6f6266', 'left', 4));
    if (!L.length) text(c, 'Nothing to wear yet.', x, 210, 18, '#8a7c80', 'left', { it: 1 });
    L.forEach((id, i) => {
      const cols = L.length > 15 ? 6 : 5, X = x + 40 + i % cols * (cols > 5 ? 88 : 104), Y = 218 + Math.floor(i / cols) * 86, on = i === this.i, worn = W.includes(id);
      if (worn) glow(c, X, Y, 52, RED, .45); Dk.hex(c, X, Y, 82, 74, 0, 18); c.fillStyle = '#09030a'; c.fill(); c.strokeStyle = on ? '#e0303c' : worn ? 'rgba(214,40,56,.55)' : 'rgba(150,132,132,.3)'; c.lineWidth = on ? 2.4 : 1.2; c.stroke();
      S.icon(c, X, Y, 26, id); if (worn) Dk.dia(c, X + 32, Y - 29, 9, '#c4162c');
    });
    if (cur && S.detail) S.detail(c, cur, x, Math.max(430, 218 + Math.floor((L.length - 1) / 5) * 86 + 78), G.time - this.full < 1.6 ? this.why : '');
    else if (cur) {
      const [name, desc] = S.info(cur), y = Math.max(496, 218 + Math.floor((L.length - 1) / (L.length > 15 ? 6 : 5)) * 86 + 84); Dk.caps(c, name, x, y, 27, '#efe2dd', 'left', 3);
      let l = '', Y = y + 34; c.font = `18px ${FONT}`; for (const w of desc.split(' ')) { if (c.measureText(l + w).width > 480) { text(c, l.trim(), x, Y, 18, '#c8bab6'); Y += 25; c.font = `18px ${FONT}`; l = ''; } l += w + ' '; } text(c, l.trim(), x, Y, 18, '#c8bab6');
      const full = G.time - this.full < 1.6; text(c, full ? this.why : `${keyName('light')}  ${W.includes(cur) ? 'remove it' : 'wear it'}`, x, Y + 34, 18, full ? '#ff8a84' : '#e0606a', 'left', { b: 1 });
    }
    Dk.caps(c, `${keyName('move')}  choose${this.open1.length > 1 ? `      ${keyName('up')} ${keyName('down')}  relics or charms` : ''}      ${keyName('light')}  wear or remove      ${keyName('pause')}  rise`, VW / 2, VH - 34, 13, '#8a7c80', 'center', 3); c.globalAlpha = 1;
  },
};

{
  const uw = updateWorld; updateWorld = function (dt) { if (In.hit.heavy && Wear.atEye() && Wear.any()) { Wear.open(); return; } uw(dt); };
  const u0 = update; update = function (dt) { if (G.state === 'wear') { In.poll(); G.time += dt; Wear.update(dt); return; } u0(dt); };
  const d0 = draw; draw = function (dt) { d0(dt); if (G.state === 'wear') { const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; Wear.draw(c); } };
  Run.STATES.wear = 1;
  // the third prompt at the Eye, above the powers
  const hd = drawHUD; drawHUD = function (c, dt) { hd(c, dt); if (G.state !== 'play' || !Wear.atEye() || !Wear.any()) return; const y = Powers.own.length ? VH - 152 : VH - 106; Dk.hex(c, VW / 2, y, 330, 38, 0, 14); c.fillStyle = 'rgba(8,2,6,.88)'; c.fill(); text(c, keyName('heavy'), VW / 2 - 118, y + 6, 18, '#ff9a92', 'center', { b: 1 }); text(c, Wear.open1.length > 1 ? 'relics and cursed charms' : 'change your relics', VW / 2 + 14, y + 6, 18, '#f0e4e0', 'center'); };
}
