'use strict';
// ---------- the Hall: ordeals, records, deeds and finished journeys, opened from the title ----------
const pad = () => In.mode === 'pad';
const Hall = {
  TABS: [], tab: 0, t: 0,
  open(o) { G.state = 'hall'; this.t = 0; this.tab = o && o.pack ? Math.max(0, this.TABS.findIndex(t => t.name === 'Shared')) : 0; for (const T of this.TABS) { T.sel = T.sel || 0; T.ask = 0; if (T.enter) T.enter(); } if (o) { const T = this.TABS[this.tab], i = T.items().findIndex(q => q.o === o || q.o && q.o.id === o.id); if (i >= 0) T.sel = i; } In.clear(); document.body.classList.remove('play'); },
  update(dt) {
    this.t += dt; if (this.t < .15) return; const T = this.TABS[this.tab]; Snd.play('title'); if (T.typing) return;
    if (In.hit.back || In.hit.pause) { if (T.ask) { T.ask = 0; Snd.s('ui'); return; } Snd.s('ui'); toTitle(); return; }
    const go = d => { this.tab = (this.tab + this.TABS.length + d) % this.TABS.length; this.TABS[this.tab].ask = 0; Snd.s('ui'); }; if (In.hit.right || In.hit.special || In.hit.dodge) return go(1); if (In.hit.left || In.hit.gaze) return go(-1);
    const L = T.items(), n = L.length; if (n) { const step = d => { let i = T.sel; do i = (i + n + d) % n; while (L[i].head && i !== T.sel); T.sel = i; T.ask = 0; Snd.s('ui'); }; if (L[T.sel = Math.min(T.sel, n - 1)].head) step(1); if (In.hit.down) step(1); if (In.hit.up) step(-1); } if (T.keys) T.keys(L[T.sel], dt); else if (In.hit.ok && T.pick) T.pick(L[T.sel]);
  },
  draw(c) {
    const T = this.TABS[this.tab], t = G.time; c.fillStyle = '#040106'; c.fillRect(0, 0, VW, VH); c.fillStyle = rg(c, VW / 2, VH + 60, 60, 800, 'rgba(120,6,24,.3)', 'rgba(0,0,0,0)'); c.fillRect(0, 0, VW, VH); c.save(); c.globalAlpha = clamp(this.t * 4, 0, 1); panel(c, 46, 74, VW - 92, VH - 132, .97);
    this.TABS.forEach((q, i) => { const n = this.TABS.length, x = VW / 2 + (i - (n - 1) / 2) * 214, on = i === this.tab; if (on) Dk.plaque(c, x, 42, 190, 38, true, Math.max(0, Math.sin(t * 2)), false); Dk.caps(c, q.name, x, 49, on ? 20 : 17, on ? '#f0e4e0' : '#8a7c80', 'center', on ? 5 : 4); });
    if (T.draw) T.draw(c, T); else { this.list(c, T); const L = T.items(); if (L[T.sel]) T.detail(c, L[T.sel], 556, 124, 640); } text(c, T.foot ? T.foot(T.items()[T.sel]) : `${pad() ? 'B' : 'ESC'}  back`, VW / 2, VH - 26, 15, C_DIM, 'center', { sp: 1 }); c.restore();
  },
  // a long list that keeps the chosen line in view
  list(c, T, x = 84, y = 112, w = 420, h = 500) {
    const L = T.items(), H = 33, vis = Math.floor(h / H); T.top = clamp(T.top || 0, Math.max(0, T.sel - vis + 2), Math.max(0, T.sel - 1)); T.top = clamp(T.top, 0, Math.max(0, L.length - vis)); c.save();
    for (let i = T.top; i < Math.min(L.length, T.top + vis); i++) { const q = L[i], Y = y + 24 + (i - T.top) * H, on = i === T.sel; if (q.head) { Dk.caps(c, q.head, x + 6, Y + 2, 13, '#c4424a', 'left', 4); c.fillStyle = 'rgba(196,66,74,.3)'; c.fillRect(x + 6, Y + 9, w - 20, 1); continue; } if (on) Dk.plaque(c, x + w / 2, Y - 6, w - 8, 31, true, Math.max(0, Math.sin(G.time * 2)), true); text(c, q.name, x + 24, Y, 18, q.shut ? '#6a6068' : on ? '#f4e8e4' : Dk.bone); if (q.mark) Dk.eye(c, x + w - 76, Y - 6, 11, 1); if (q.right) text(c, q.right, x + w - 22, Y, 15, q.shut ? '#6a6068' : '#b0a2a4', 'right'); }
    if (T.top > 0) Dk.dia(c, x + w / 2, y, 6, '#c4424a'); if (T.top + vis < L.length) Dk.dia(c, x + w / 2, y + h + 4, 6, '#c4424a'); c.restore();
  },
  para(c, s, x, y, w, size = 17, col = '#c8bab6', it = 0, lh = 1.4) { for (const l of wrap(c, s, w, size, it)) { text(c, l, x, y, size, col, 'left', { it }); y += size * lh; } return y; },
};
const TRIALCOL = { story: '#c8bab6', nightmare: '#ff9a92', devil: '#ff4a54' };

// ---- ordeals
Hall.TABS.push({
  name: 'Ordeals', GROUPS: [['duels', 'Great ones'], ['rush', 'Processions'], ['pits', 'Pits'], ['races', 'Pilgrimages']],
  enter() { this.dream = Ord.dream(); },
  items() { const out = []; for (const [g, head] of this.GROUPS) { out.push({ head }); const L = Ord.list.filter(o => o.group === g); if (g === 'rush') L.unshift(this.dream); for (const o of L) { const open = Ord.open(o), b = Ord.best(o.id) || {}; out.push({ o, name: open ? o.name : '? ? ?', shut: !open, mark: b.clean, right: b.floor ? 'floor ' + b.floor : b.t ? clockText(b.t, 0) : '' }); } } return out; },
  keys(q) { if (In.hit.switch) { Ord.trial = Trial.list[(Trial.list.indexOf(Ord.trial) + 1) % 3]; Snd.s('ui'); } else if (In.hit.heavy && q.o && q.o.kit === undefined) { Ord.kit = (Ord.kit + 1) % KITS.length; Snd.s('ui'); } else if (In.hit.ok) { if (!q.o || q.shut) { Snd.s('warn'); return; } Snd.s('uiok'); Snd.heart(); Ord.start(q.o); } },
  detail(c, q, x, y, w) { if (!q.o) return; if (q.shut) { Dk.eye(c, x + w / 2, y + 180, 90, .06); text(c, q.o.need.length > 1 ? 'Not every great one of this ordeal has met your scythe yet' : 'Fell this one in a journey first', x + w / 2, y + 290, 19, '#a89a9c', 'center', { it: 1 }); return; } OrdUI.card(c, q.o, x, y, w); },
  foot(q) { return `${pad() ? 'A' : 'ENTER'}  begin      ${keyName('switch')}  trial      ${q && q.o && q.o.kit === undefined ? keyName('heavy') + '  relics      ' : ''}${keyName('gaze')} ${keyName('special')}  page      ${pad() ? 'B' : 'ESC'}  back`; },
});

const OrdUI = {
  card(c, o, x, y, w) {
    Dk.caps(c, o.name, x, y + 20, 25, '#f0e4e0', 'left', 4); let Y = Hall.para(c, o.text || '', x, y + 52, w, 18, '#c8bab6', 1) + 8; const tr = o.trial || Ord.trial, bosses = o.stages.filter(s => s.boss).length, race = o.stages.some(s => s.race);
    const R = [`${o.hp || 7} ${(o.hp || 7) === 1 ? 'life' : 'lives'}`, bosses > 1 ? `${bosses} great ones` : null, o.mend ? `${o.mend} back between stages` : bosses > 1 ? 'nothing back between stages' : null, o.nohit ? 'one wound ends it' : null, o.noheal ? 'no mending' : null, race ? 'your best run walks beside you as an eye' : null].filter(Boolean); text(c, R.join('   \u00b7   '), x, Y, 16, '#e0a09a'); Y += 34;
    text(c, 'Trial', x, Y, 17, C_DIM); text(c, TRIALS[tr].name + (o.trial ? ' (set by this ordeal)' : ''), x + 90, Y, 19, TRIALCOL[tr], 'left', { b: 1 }); Y += 30; const K = KITS[o.kit === undefined ? Ord.kit : o.kit]; text(c, 'Relics', x, Y, 17, C_DIM); text(c, K.name, x + 90, Y, 19, '#e6d8d4', 'left', { b: 1 }); K.worn.forEach((r, i) => relicIcon(c, x + 262 + i * 44, Y - 6, 13, r)); text(c, K.text, x + 90, Y + 22, 15.5, '#a89a9c', 'left', { it: 1 }); Y += 62;
    Dk.caps(c, 'Your best', x, Y, 14, '#c4424a', 'left', 4); c.fillStyle = 'rgba(196,66,74,.3)'; c.fillRect(x, Y + 8, w, 1); Y += 36;
    for (const t of o.trial ? [o.trial] : Trial.list) { const b = Ord.best(o.id, t) || {}, on = t === tr; text(c, TRIALS[t].name, x, Y, 18, on ? TRIALCOL[t] : '#8a7c80'); text(c, b.floor !== undefined && b.floor ? `floor ${b.floor}` : clockText(b.t), x + 210, Y, 20, b.t || b.floor ? '#f0e4e0' : '#5d535b', 'right'); if (b.t) text(c, b.hits ? `${b.hits} ${b.hits === 1 ? 'wound' : 'wounds'}` : 'no wounds', x + 236, Y, 16, '#a89a9c'); if (b.clean) { Dk.eye(c, x + 372, Y - 6, 13, 1); text(c, 'untouched', x + 394, Y, 16, '#ffb3aa', 'left', { it: 1 }); } text(c, b.tries ? `${b.n} of ${b.tries} won` : '', x + w, Y, 15, '#8a7c80', 'right'); Y += 30; }
    const b = Ord.best(o.id, tr); if (b && b.splits && b.splits.length > 1 && b.splits.length < 9) { Y += 12; b.splits.forEach(([n, t], i) => { const X = x + (i % 2) * (w / 2), YY = Y + Math.floor(i / 2) * 22; text(c, n, X, YY, 15, '#a89a9c'); text(c, clockText(t, 0), X + w / 2 - 40, YY, 15, '#d6c8c4', 'right'); }); }
  },
  hud(c) {
    const S = G.ord, x = VW - 26; if (G.scene || S.end) return; dimCorner(c, 310, 120); if (S.stage.endless) { Dk.caps(c, 'Floor ' + Math.max(1, S.wave), x, 40, 21, '#f0e4e0', 'right', 3); text(c, clockText(S.t, 0), x, 64, 17, '#c8bab6', 'right'); } else { text(c, clockText(S.t), x, 40, 25, '#f0e4e0', 'right', { sp: 1 }); const n = S.o.stages.length, line = [n > 1 ? `${S.i + 1} of ${n}` : null, S.stage.waves ? `wave ${Math.max(1, S.wave)} of ${S.stage.waves.length}` : null, `${S.hits} ${S.hits === 1 ? 'wound' : 'wounds'}`].filter(Boolean).join('   \u00b7   '); text(c, line, x, 62, 15, '#c8bab6', 'right'); const b = Ord.best(S.o.id, S.trial); if (b && b.t) text(c, 'best ' + clockText(b.t), x, 82, 15, S.t > b.t ? '#ff8a84' : '#a8c8ac', 'right'); }
    if (S.ready > 0) { const a = clamp(S.ready * 2, 0, 1); c.save(); c.globalAlpha = a; const n = S.stage.boss ? BOSS_INFO[S.stage.boss].name : S.stage.name || S.o.name; Dk.hex(c, VW / 2, 239, 640, 58, 0, 22); c.fillStyle = 'rgba(8,2,6,.84)'; c.fill(); Dk.caps(c, n, VW / 2, 250, 30, '#f0e4e0', 'center', 7); c.restore(); }
    if (S.call && (S.call.t += 1 / 60) < 1.3) { c.save(); c.globalAlpha = clamp(Math.min(S.call.t * 5, (1.3 - S.call.t) * 3), 0, 1); Dk.hex(c, VW / 2, 181, 250, 44, 0, 16); c.fillStyle = 'rgba(8,2,6,.84)'; c.fill(); Dk.caps(c, S.stage.endless ? 'Floor ' + S.wave : 'Wave ' + S.wave, VW / 2, 190, 27, '#ff9a92', 'center', 6); c.restore(); }
  },
  pause() { G.state = 'ordpause'; this.ps = 0; this.pt = 0; In.clear(); Snd.s('uiok'); },
  pauseKeys(dt) { this.pt += dt; if (this.pt < .12) return; if (In.hit.pause || In.hit.back || In.hit.map) { G.state = 'play'; In.clear(); return; } this.pick(['Return', 'Begin again', 'Leave'], s => s === 'Return' ? (G.state = 'play', In.clear()) : s === 'Leave' ? Ord.leave() : this.again()); },
  pick(L, f) { if (In.hit.down || In.hit.right) { this.ps = (this.ps + 1) % L.length; Snd.s('ui'); } if (In.hit.up || In.hit.left) { this.ps = (this.ps + L.length - 1) % L.length; Snd.s('ui'); } if (In.hit.ok) { Snd.s('uiok'); f(L[this.ps]); } },
  again() { const S = G.ord; Ord.start(S.o, { trial: S.trial, kit: S.kit }); },
  endKeys() { const S = G.ord; if (!S.sheet) { S.sheet = 1; this.ps = 0; In.clear(); return; } if (In.hit.back || In.hit.pause) return Ord.leave(); this.pick(['Begin again', 'Leave'], s => s === 'Leave' ? Ord.leave() : this.again()); },
  sheet(c, S) {
    const e = S.end; if (e && !S.sheet) return; const L = e ? ['Begin again', 'Leave'] : ['Return', 'Begin again', 'Leave']; c.fillStyle = 'rgba(3,0,4,.86)'; c.fillRect(0, 0, VW, VH); panel(c, 320, 90, 640, 540, .97); const X = VW / 2, endless = S.stage.endless;
    Dk.caps(c, S.o.name, X, 148, 25, '#f0e4e0', 'center', 5); text(c, e ? endless ? `You reached floor ${S.floor}` : e.won ? S.hits ? 'It is done' : 'Done, and not one drop of you spilled' : 'You are not permitted to die. But you may stop' : 'The ordeal waits', X, 178, 18, '#c4585e', 'center', { it: 1 }); rule(c, X, 194, 420);
    text(c, clockText(S.t), X, 256, 46, S.best ? '#ffd8c8' : '#e6d8d4', 'center', { sp: 2 }); const o = S.old; text(c, S.best ? endless ? 'your deepest yet' : o && o.t ? `your best, by ${clockText(o.t - S.t)}` : 'your first time set' : o && o.t && e && e.won ? `${diffText(S.t - o.t)} on your best` : `${TRIALS[S.trial].name}   \u00b7   ${KITS[S.kit].name}`, X, 284, 17, '#b0a2a4', 'center', { it: 1 }); text(c, `${S.hits} ${S.hits === 1 ? 'wound' : 'wounds'}   \u00b7   ${S.lost} ${S.lost === 1 ? 'life' : 'lives'} lost`, X, 312, 17, '#c8bab6', 'center');
    const b = o && o.splits; S.splits.slice(-7).forEach(([n, t], i) => { const y = 350 + i * 23, q = b && b.find(s => s[0] === n); text(c, n, 420, y, 16, '#b0a2a4'); text(c, clockText(t), q ? 750 : 860, y, 16, '#e6d8d4', 'right'); if (q) text(c, diffText(t - q[1]), 860, y, 16, t <= q[1] ? '#9fd0a8' : '#ff8a84', 'right'); });
    L.forEach((s, i) => { const x = X + (i - (L.length - 1) / 2) * 196, on = i === this.ps; Dk.plaque(c, x, 580, 180, 38, on, Math.max(0, Math.sin(G.time * 2)), false); Dk.caps(c, s, x, 586, on ? 16 : 15, on ? '#f0e4e0' : '#8a7c80', 'center', 3); });
  },
};

// ---- records
Hall.TABS.push({
  name: 'Records', CLOCK: ['off', 'time only', 'time and splits'],
  items() { const D = Rec.d, out = []; for (const [k, h] of [['new', 'New journey'], ['plus', 'New Game Plus']]) { out.push({ head: h }); for (const c in Run.CATS) { const b = Trial.list.map(t => D.best[`${k}.${c}.${t}`]).filter(Boolean).sort((a, q) => a.t - q.t)[0]; out.push({ name: Run.CATS[c].name, k, c, right: b ? clockText(b.t, 0) : '' }); } } out.push({ head: 'The clock' }, { name: 'Journeys finished', hist: 1, right: String(D.runs.length) }, { name: 'How time is kept', rules: 1 }, { name: 'Clock on screen', clock: 1, right: this.CLOCK[G.opts.clock || 0] }); return out; },
  pick(q) { if (q.clock) { G.opts.clock = ((G.opts.clock || 0) + 1) % 3; Save.opts(); Snd.s('uiok'); } },
  detail(c, q, x, y, w) {
    const D = Rec.d; if (q.rules || q.clock) { Dk.caps(c, 'How time is kept', x, y + 20, 23, '#f0e4e0', 'left', 4); let Y = y + 60; for (const r of Run.RULES) { Dk.dia(c, x + 5, Y - 6, 6, '#c4424a'); Y = Hall.para(c, r, x + 24, Y, w - 30, 17.5) + 10; } Hall.para(c, 'With the clock shown, the time you see is the time that counts. With splits, each great one is compared to your best journey on the same trial.', x, Y + 8, w, 16, '#a89a9c', 1); return; }
    if (q.hist) { Dk.caps(c, 'Journeys finished', x, y + 20, 23, '#f0e4e0', 'left', 4); if (!D.runs.length) text(c, 'None yet. The road is long, and nobody sleeps on it.', x, y + 64, 18, C_DIM, 'left', { it: 1 }); D.runs.slice(0, 15).forEach((r, i) => { const Y = y + 62 + i * 29; text(c, r.date, x, Y, 15, '#8a7c80'); text(c, clockText(r.t, 0), x + 190, Y, 18, r.whole ? '#f0e4e0' : '#8a7c80', 'right'); text(c, Trial.list[r.trial] ? TRIALS[Trial.list[r.trial]].name : '', x + 212, Y, 15.5, TRIALCOL[Trial.list[r.trial]]); text(c, Tales.END[r.end], x + 318, Y, 15.5, '#c8bab6'); text(c, `${r.deaths} deaths`, x + 480, Y, 15.5, '#a89a9c', 'right'); text(c, `${r.pct}%${r.kind === 'plus' ? '  +' + r.n : ''}`, x + w - 60, Y, 15.5, '#a89a9c', 'right'); if (r.won && r.won.length) Dk.dia(c, x + w - 16, Y - 5, 8, '#ff4a54'); }); return; }
    if (!q.c) return; const C = Run.CATS[q.c]; Dk.caps(c, C.name, x, y + 20, 25, '#f0e4e0', 'left', 4); Hall.para(c, C.rule, x, y + 52, w, 17, '#c8bab6', 1);
    Trial.list.forEach((t, i) => { const X = x + i * (w / 3), b = D.best[`${q.k}.${q.c}.${t}`], g = D.gold[`${q.k}.any.${t}`]; Dk.caps(c, TRIALS[t].name, X, y + 120, 15, TRIALCOL[t], 'left', 3); text(c, b ? clockText(b.t) : '--:--', X, y + 152, 24, b ? '#f0e4e0' : '#5d535b'); if (!b) return; text(c, `${b.deaths} deaths, ${b.hits} wounds`, X, y + 174, 14, '#a89a9c'); text(c, b.date, X, y + 192, 13.5, '#8a7c80'); b.splits.forEach(([id, s], j) => { const Y = y + 226 + j * 24; text(c, id === 'end' ? 'The End' : BOSS_INFO[id].name, X, Y, 14, '#b0a2a4'); text(c, clockText(s, 0), X + w / 3 - 24, Y, 14, '#e6d8d4', 'right'); }); if (g) { let p = 'start', sum = 0, all = 1; for (const [id] of b.splits) { const s = g[p + '>' + id]; if (!s) all = 0; sum += s || 0; p = id; } if (all) text(c, `Best of each stretch: ${clockText(sum, 0)}`, X, y + 226 + b.splits.length * 24 + 12, 14, '#ffb3aa', 'left', { it: 1 }); } });
  },
  foot(q) { return `${q && q.clock ? (pad() ? 'A' : 'ENTER') + '  change      ' : ''}${keyName('gaze')} ${keyName('special')}  page      ${pad() ? 'B' : 'ESC'}  back`; },
});

// ---- deeds
Hall.TABS.push({
  name: 'Deeds', items() { return Object.keys(DEEDS).map(id => ({ id, name: DEEDS[id][0] })); },
  draw(c, T) {
    const L = T.items(), n = L.filter(q => Deeds.has(q.id)).length, cols = 2, rows = 10, page = Math.floor(T.sel / (cols * rows)), P = L.slice(page * 20, page * 20 + 20); Dk.caps(c, `${n} of ${L.length} done`, VW / 2, 122, 16, '#c4424a', 'center', 4);
    P.forEach((q, i) => { const X = 92 + Math.floor(i / rows) * 556, Y = 164 + (i % rows) * 45, d = DEEDS[q.id], has = Deeds.has(q.id), on = page * 20 + i === T.sel; if (on) Dk.plaque(c, X + 264, Y + 2, 536, 43, true, Math.max(0, Math.sin(G.time * 2)), false); Dk.eye(c, X + 26, Y + 2, 16, has ? 1 : .05); text(c, d[0], X + 56, Y, 18, has ? '#f4e8e4' : d[2] ? '#a8545c' : '#9a8c90'); text(c, d[1], X + 56, Y + 17, 14, has ? '#c8bab6' : '#7d7076', 'left', { it: 1 }); if (has) text(c, Rec.d.deeds[q.id], X + 516, Y, 13, '#a89a9c', 'right'); });
    if (L.length > 20) text(c, `${page + 1} of ${Math.ceil(L.length / 20)}`, VW - 100, 122, 15, C_DIM, 'right');
  },
  foot() { return `${pad() ? 'D-PAD' : 'W S'}  look      ${keyName('gaze')} ${keyName('special')}  page      ${pad() ? 'B' : 'ESC'}  back`; },
});

// ---- journeys: what each one has found, and beginning again
const Plus = {
  // carried over: scythe edge, vitality, relics, bloodsteel, tears, gifts (but the last must be taken back from the Eye), and what has been read
  begin(slot, d, trial) {
    Save.slot = slot; const o = d.flags, f = { trial, plus: (o.plus || 0) + 1, ore: o.ore || 0 }, L = Tally.all(); for (const k in o) if (k.startsWith('buy_') || k.startsWith('read_') || k.startsWith('mark_') || k.startsWith('told') || L.shards.includes(k) || L.ore.includes(k) || k === 'angel' || k === 'form') f[k] = o[k]; for (const id in ROOMS) (ROOMS[id].O || []).forEach(([t, , , , k5], i) => { const k = k5 || id + ':' + t + i; if (t === 'relic' && o[k]) f[k] = 1; }); for (const k in o) if (k.startsWith('deep_')) f[k] = o[k];
    G.flags = f; G.visited = {}; G.dead = {}; G.stain = null; G.play = 0; G.entry = null; G.trans = G.later = null; const h = G.hero = new Hero(); for (const k of ['tears', 'relics', 'worn', 'maxhp', 'maxblood', 'weapon']) h[k] = d[k]; h.ab = Object.assign({}, d.ab); delete h.ab.awake; G.breach = true; Run.begin('plus', f.plus); G.shrine = { room: 'c1', x: LAND_X, y: (ROOMS.c1.h - FLOOR) * T }; G.state = 'play'; begin('move'); toast('Again. The kingdom remembers you, and has prepared');
  },
};
Hall.TABS.push({
  name: 'Journeys', enter() { this.S = [1, 2, 3].map(n => { try { return JSON.parse(localStorage.getItem(Save.key(n))); } catch { return null; } }); },
  items() { return [0, 1, 2].map(i => ({ name: 'Journey ' + ['I', 'II', 'III'][i], n: i + 1, d: this.S[i], shut: !this.S[i], right: this.S[i] ? clockText((this.S[i].flags.run || { t: this.S[i].play }).t, 0) : 'empty' })); },
  keys(q) { if (!In.hit.ok) return; const d = q.d; if (!d || !d.flags.ended) { Snd.s('warn'); return; } if (!this.ask) { this.ask = 1; Snd.s('warn'); return; } this.ask = 0; Snd.s('uiok'); TrialUI.open(false, id => Plus.begin(q.n, d, id)); },
  detail(c, q, x, y, w) {
    const d = q.d; Dk.caps(c, q.name, x, y + 20, 25, '#f0e4e0', 'left', 4); if (!d) { text(c, 'Nobody has walked this road yet.', x, y + 60, 18, C_DIM, 'left', { it: 1 }); return; } const f = d.flags, r = f.run, tr = TRIALS[f.trial] ? f.trial : 'nightmare'; text(c, TRIALS[tr].name + (f.plus ? `, New Game Plus ${f.plus}` : ''), x, y + 54, 19, TRIALCOL[tr], 'left', { b: 1 }); text(c, r ? `${r.deaths} deaths, ${r.hits} wounds` : 'walked before the clock existed', x + w, y + 54, 16, '#a89a9c', 'right');
    const R = Tally.rows(f, d, d.visited), p = Tally.pct(f, d, d.visited); text(c, p + '%', x, y + 108, 38, '#ffd8c8'); text(c, 'of Morvane found', x + 132, y + 106, 17, '#a89a9c', 'left', { it: 1 }); R.forEach(([n, a, b], i) => { const Y = y + 150 + i * 32, k = a / Math.max(1, b); text(c, n, x, Y, 17, '#c8bab6'); c.fillStyle = 'rgba(60,40,46,.9)'; c.fillRect(x + 180, Y - 7, 320, 3); c.fillStyle = Dk.crim; c.fillRect(x + 180, Y - 7, 320 * k, 3); if (k >= 1) Dk.dia(c, x + 500, Y - 5, 9, '#ff4a54'); text(c, `${a} of ${b}`, x + w, Y, 16, '#d6c8c4', 'right'); });
    const Y = y + 398; if (!f.ended) { Hall.para(c, 'When this journey has seen an ending, it can begin again here as New Game Plus.', x, Y, w, 17, '#a89a9c', 1); return; } Dk.caps(c, 'Begin again', x, Y, 16, '#c4424a', 'left', 4); Hall.para(c, Hall.TABS[Hall.tab].ask ? 'This journey\'s place in the world will be given up for the new one. Press again to begin' : 'New Game Plus keeps your scythe, lives, relics, tears and gifts. The great ones, their verses and their doors return, with more marked creatures and harder great ones each time.', x, Y + 28, w, 17, Hall.TABS[Hall.tab].ask ? '#ff8a84' : '#c8bab6');
  },
  foot(q) { return `${q && q.d && q.d.flags.ended ? (pad() ? 'A' : 'ENTER') + '  New Game Plus      ' : ''}${keyName('gaze')} ${keyName('special')}  page      ${pad() ? 'B' : 'ESC'}  back`; },
});

(() => {
  const ti = titleItems; titleItems = function () { const L = ti(); L.splice(L.length - 1, 0, 'Ordeals'); return L; };
  const ut = updateTitle; updateTitle = function (dt) { if (!Title.pick && Title.t >= .4 && In.hit.ok && titleItems()[Title.sel] === 'Ordeals') { Snd.s('uiok'); Hall.open(); return; } ut(dt); };
  const up = update; update = function (dt) { if (G.state === 'hall') { In.poll(); G.time += dt; G.trans = null; G.fade = Math.max(0, (G.fade || 0) - dt * 2); Hall.update(dt); return; } up(dt); };
  const dr = draw; draw = function (dt) { if (G.state !== 'hall') return dr(dt); const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; Hall.draw(c); };
  const ng = newGame; newGame = function () { ng(); const w = G.wantTrial; G.wantTrial = () => { w(); const d = G.tr.done; G.tr.done = id => { d(id); Run.begin('new', 0); }; }; };
  // the journey's own clock and count, on the satchel page
  const dp = drawPause; drawPause = function (c) { dp(c); if (G.pz && G.pz.tab === 0 && Run.cur) { const r = Run.cur; text(c, `${clockText(r.t, 0)}   \u00b7   ${r.deaths} ${r.deaths === 1 ? 'death' : 'deaths'}   \u00b7   ${Tally.pct()}% found`, VW - 110, 158, 15, '#a89a9c', 'right'); } if (G.pz && G.pz.tab === 2) { const n = ['off', 'time only', 'time and splits'][G.opts.clock || 0]; text(c, 'Clock', 210, 556, 20, C_DIM); text(c, n, 290, 556, 20, '#e6d8d4', 'left', { b: 1 }); text(c, `${keyName('heavy')}  change`, 440, 556, 16, C_DIM, 'left', { it: 1 }); } };
  const pu = updatePause; updatePause = function (dt) { if (G.pz.tab === 2 && In.hit.heavy) { G.opts.clock = ((G.opts.clock || 0) + 1) % 3; Save.opts(); Snd.s('ui'); return; } pu(dt); };
})();
