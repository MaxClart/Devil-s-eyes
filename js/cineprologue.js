'use strict';
// ---------- THE PROLOGUE of the opening (remade 2026-12-25, Max: "the devil curses the girl", she steals nothing) ----------
// Painted style-B backdrops (art/opening/*.webp, painted then re-inked with tools/reink.py), the new Devil from js/cinedevil2.js and Auren's approved portrait.
// Story: PROJECT_CONTEXT.md, "The curse". 1 the hills, Vael's last eye closing  2 the castle: the surgeons send the elder princess to sing it open  3 the nursery: "I will stay until you are asleep"
// 4 the sky over his hill: his eye opens and finds her  5 her promise to him. Then opening.js goes on in the White Coffin room (ROOM = Prologue.LEN): "THEN STAY", he hangs the Eye on her, halo, wings.
const Prologue = (() => {
  const LEN = 44;
  const sp = (t, a, b) => clamp((t - a) / (b - a), 0, 1), sg = (t, a, b) => ease(sp(t, a, b));
  // who speaks: n narration, a Auren, y Ysolde (her sister, heard but not shown)
  const LINES = [
    [1.4, 5.2, 'n', 'Before the lamps, Vael kept watch so the world could sleep.'],
    [5.6, 9.6, 'n', 'The king\'s men took his first eye with spears. His last eye was closing.'],
    [10.6, 14.2, 'n', 'The surgeons sent the elder princess up his hill, to sing it open.'],
    [14.6, 17.6, 'n', 'Every night, she sang her sister to sleep.'],
    [18.8, 21.2, 'y', 'Auren? Sing until I sleep?'],
    [22.6, 25.4, 'a', 'I will stay until you are asleep.'],
    [26, 28.6, 'y', 'Come back to me.'],
    [30.8, 34, 'n', 'On the hill she said "excuse me" at every step.'],
    [34.4, 37.6, 'n', 'He looked so tired. So she sang to him, too.'],
    [38.6, 41, 'a', 'I will stay until you are asleep.'],
    [41.4, 43.8, 'n', 'Nobody had ever offered.'],
  ];  const COL = { n: '#ece6da', a: '#ffffff', y: '#d8cff2' };
  const IM = {}; let ready = false;
  let loaded = null; // a promise: every painting (and her portrait) is ready, for stills and recordings
  function paint() { if (ready) return loaded; ready = true; const L = []; for (const n of ['hills', 'castle', 'nursery', 'sky', 'face']) { const im = new Image(); im.src = n === 'face' ? 'art/char/portrait.webp' : 'art/opening/' + n + '.webp?v=1'; IM[n] = im; L.push(im.decode().catch(() => 0)); } return loaded = Promise.all(L); }
  const ok = im => im && im.complete && im.naturalWidth > 0;
  // a painting placed so it covers the screen, scaled by z around the point (fx, fy) of the picture (0..1)
  function plate(c, im, z, fx, fy) {
    if (!ok(im)) { c.fillStyle = '#cfcad2'; c.fillRect(0, 0, VW, VH); return; }
    const s = Math.max(VW / im.naturalWidth, VH / im.naturalHeight) * z, w = im.naturalWidth * s, h = im.naturalHeight * s;
    const x = clamp(VW / 2 - fx * w, VW - w, 0), y = clamp(VH / 2 - fy * h, VH - h, 0); c.imageSmoothingQuality = 'high'; c.drawImage(im, x, y, w, h);
  }
  const shade = (c, a, col = '14,10,20') => { if (a <= 0) return; c.fillStyle = `rgba(${col},${Math.min(1, a)})`; c.fillRect(0, 0, VW, VH); };
  const vignette = (c, a) => { c.fillStyle = rg(c, VW / 2, VH / 2, 260, 820, 'rgba(10,8,14,0)', `rgba(10,8,14,${a})`); c.fillRect(0, 0, VW, VH); };
  const SNOW = (() => { const r = rng(77); return Array.from({ length: 140 }, () => ({ x: r(0, 1400), y: r(0, 800), z: r(.4, 1.6), p: r(0, TAU) })); })();
  function snow(c, t, a, wind = 30) { c.fillStyle = `rgba(250,248,252,${a})`; for (const f of SNOW) { const x = ((f.x + t * wind * f.z + Math.sin(t * .8 + f.p) * 14) % 1400 + 1400) % 1400 - 60, y = (f.y + t * 34 * f.z) % 800 - 40; c.beginPath(); c.arc(x, y, 1.1 * f.z + .4, 0, TAU); c.fill(); } }

  // Vael's whole face (the new devil, js/cinedevil2.js), lit, with mist over his chin so he sits in the painting
  function vael(c, t, x, y, s, a, o) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); Devil.face(c, t, o); c.restore();
    c.save(); c.globalAlpha = a; c.translate(x, y + 120 * s); c.scale(1, .45); c.fillStyle = rg(c, 0, 0, 40 * s, 230 * s, 'rgba(218,218,228,.96)', [.55, 'rgba(218,218,228,.7)'], 'rgba(218,218,228,0)'); c.fillRect(-240 * s, -240 * s, 480 * s, 480 * s); c.restore(); }
  // 1 THE HILLS: grass in the wind. The camera tilts up; behind the clouds his great pale face, one eye resting
  function hills(c, u, t) {
    plate(c, IM.hills, 1.18 - .1 * sg(u, 0, 10), .5, .78 - .34 * sg(u, .5, 9));
    const f = sg(u, 4.2, 8.5); vael(c, t, VW * .5, 330 - 70 * f, 1.7, f * .92, { eyes: .1 + .5 * sg(u, 7.6, 9.4), more: 0, grin: .1, look: [0, .4], lit: .8, halo: 0 }); // Vael rising over the crest, his last eye barely open
    snow(c, t, .5 * (1 - f * .5), 90); vignette(c, .45);
  }
  // 2 THE CASTLE: snow; the camera pushes in to one lit window high up
  function castle(c, u, t) {
    const k = sg(u, 0, 8); plate(c, IM.castle, 1.04 + .9 * k, .5 - .03 * k, .5 - .08 * k);
    const w = .5 + .5 * Math.sin(t * 2.3) * Math.sin(t * 1.7); c.save(); c.globalCompositeOperation = 'screen'; glow(c, VW / 2 + 6, VH / 2 - 6, 60 + 160 * k, [255, 200, 140], (.25 + .2 * w) * k); c.restore();
    snow(c, t, .8, 40); vignette(c, .5); shade(c, .35 * sg(u, 6.6, 8));
  }
  // Auren asleep: her approved portrait, the lid closed over her one eye; breathing, candle light on her
  function face(c, t, u) {
    const im = IM.face; c.fillStyle = '#1b1620'; c.fillRect(0, 0, VW, VH);
    c.save(); c.translate(VW / 2 + 60, VH / 2 + 40); const b = 1 + .006 * Math.sin(t * 1.6), z = .92 + .1 * sg(u, 0, 8); c.scale(z * b, z * b); c.rotate(-.04);
    if (ok(im)) { c.drawImage(im, -470, -560, 1000, 1120); const ex = 432 - 470, ey = 512 - 560; // the lid, painted over her one visible eye
      ell(c, ex + 2, ey - 2, 50, 34, rg(c, ex, ey, 20, 52, '#fbf3f1', [.75, '#f6ecea'], 'rgba(246,236,234,0)')); line(c, [[ex - 38, ey + 2], [ex - 14, ey + 12], [ex + 14, ey + 12], [ex + 36, ey]], '#1c1418', 4.2); for (let i = 0; i < 5; i++) line(c, [[ex - 26 + i * 13, ey + 11], [ex - 30 + i * 14, ey + 22]], '#1c1418', 1.6); }
    c.restore();
    const fl = .8 + .2 * Math.sin(t * 11) * Math.sin(t * 7.3), out = sg(u, 6.2, 6.9); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rg(c, 300, 600, 200, 1100, 'rgba(255,240,226,1)', 'rgba(120,104,132,1)'); c.fillRect(0, 0, VW, VH); c.restore();
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 230, 640, 260, [255, 190, 120], .32 * fl * (1 - out)); c.restore(); shade(c, .62 * out);
  }
  // 3 THE NURSERY: the room by candle, then close on her as she sleeps; the candle goes out
  function nursery(c, u, t) {
    if (u < 4.2) { const k = sg(u, 0, 4.2), fl = .8 + .2 * Math.sin(t * 11) * Math.sin(t * 7.3); plate(c, IM.nursery, 1.06 + .12 * k, .38, .55); c.save(); c.globalCompositeOperation = 'screen'; glow(c, VW * .8, VH * .62, 200, [255, 190, 120], .3 * fl); glow(c, VW * .12, VH * .6, 160, [255, 190, 120], .22 * fl); c.restore(); vignette(c, .55); return; }
    face(c, t, u - 4.2); shade(c, 1 - sp(u, 4.2, 4.7), '10,8,14');
  }
  // 4 THE SKY: down from the stars; his eye opens among them and turns to look down at her
  function sky(c, u, t) {
    const k = sg(u, 0, 7.6); plate(c, IM.sky, 1.02, .5, .12 + .3 * k); shade(c, .25, '20,24,48');
    const o = sg(u, .8, 3); vael(c, t, VW * .64, 300 + 30 * (1 - o), 2.3, o, { eyes: .2 + .8 * sg(u, 2.4, 4.4), more: 0, grin: .1, look: [-.5 * sg(u, 3.5, 6), .7 * sg(u, 3.5, 6)], lit: .85, halo: 0 }); // he wakes and looks down at her
    snow(c, t, .35, 20); vignette(c, .5);
  }
  // 5 HER PROMISE: a dark card and slow snow; the room takes over at LEN
  function box(c, u, t) { c.fillStyle = '#0e0b12'; c.fillRect(0, 0, VW, VH); snow(c, t, .3 * (1 - sg(u, 4, 6)), 10); }

  const PARTS = [[0, 10, hills], [10, 18, castle], [18, 30, nursery], [30, 38, sky], [38, LEN, box]];
  function draw(c, t) {
    paint(); const i = PARTS.findIndex(p => t < p[1]), P = PARTS[i < 0 ? PARTS.length - 1 : i]; P[2](c, t - P[0], t);
    for (const p of PARTS) { const d = Math.abs(t - p[0]); if (p[0] > 0 && d < .5) shade(c, 1 - d / .5, '10,8,14'); } // cut through black between scenes
    shade(c, 1 - sp(t, 0, 1.2), '10,8,14'); grain(c, VW, VH, .18, 'multiply');
  }
  // sounds, on the opening's one clock
  const CUES = [
    [.2, () => { Snd.tone(55, 55, 11, .08, 'sine', 0, .9); Snd.hiss(300, 700, 10, .05, .5, 'bandpass', 0, 4, .9); }], // wind over the hills
    [4.4, () => { Snd.tone(41, 40, 6, .22, 'sine', 0, .6); }], [9.2, () => Snd.s('gaze')],
    [10.2, () => { Snd.hiss(900, 2400, 7, .05, .6, 'bandpass', 0, 2, .9); }], [17.4, () => Snd.tone(660, 655, 2.4, .03, 'triangle', 0, .9)],
    ...[22.4, 23.6, 24.8, 26, 27.2].map(s => [s, () => Snd.heart()]), [28.4, () => Snd.hiss(2400, 600, .5, .06, 1, 'bandpass')], // her heart, then the candle goes out
    [31.4, () => { Snd.tone(41, 39, 7, .3, 'sine', 0, .4); Snd.s('gaze'); }], [35.4, () => { Snd.tone(1500, 600, 2.4, .05, 'sine', 0, .9); }],
    ...[[0, 659], [.6, 587], [1.2, 523], [2.2, 587], [2.8, 659], [3.4, 784], [4.6, 659], [5.4, 587], [6, 523]].map(([d, f]) => [32 + d, () => Snd.tone(f, f * .998, .9, .035, 'triangle', .08, .9)]), // her lullaby
    [38.4, () => { Snd.play('crypt'); }], [41.8, () => { Snd.tone(70, 64, 2.4, .14, 'sine', 0, .6); }],
  ];
  function words(c, t) { for (const [a, b, w, s] of LINES) if (t > a && t < b) { c.globalAlpha = Math.min(1, (t - a) * 4, (b - t) * 4); text(c, s, VW / 2, VH - 23, 24, COL[w], 'center', { it: w === 'n' }); c.globalAlpha = 1; } }
  return { LEN, draw, words, CUES, paint };
})();
