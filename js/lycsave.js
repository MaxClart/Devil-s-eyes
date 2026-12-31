'use strict';
// Opening index.html#lycoris puts a ready-made save at the Lycoris shrine into the first EMPTY slot (never overwrites a journey).
(() => {
  if (!/lycoris/i.test(location.hash)) return;
  const key = n => 'devils-eye-save-' + n; let slot = 0;
  try { for (const n of [3, 2, 1]) if (!localStorage.getItem(key(n))) { slot = n; break; } } catch { return; }
  if (!slot) { console.warn('Lycoris save: all three slots are in use, nothing written'); return; }
  const h = new Hero(), visited = {}; for (const id in ROOMS) if (/^ly\d$/.test(id) || ['k1', 'k2', 'k3'].includes(id)) visited[id] = 1;
  const flags = { boss_osmund: 1, boss_maelis: 1, boss_thalassa: 1, boss_vulcar: 1, boss_unborn: 1, met_angel: 0 }; delete flags.met_angel;
  const d = { v: 1, flags, visited, shrine: { room: 'ly2', x: 8.5 * T, y: 27 * T }, play: 14400, tears: 900, stain: null, relics: h.relics, worn: h.worn, maxhp: 9, maxblood: h.maxblood, weapon: 3, ab: { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, awake: 1 } };
  try { localStorage.setItem(key(slot), JSON.stringify(d)); console.log('Lycoris save written to slot ' + slot); } catch { }
  window.LYC_SAVE_SLOT = slot;
})();
