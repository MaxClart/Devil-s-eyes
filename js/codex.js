'use strict';
// ---------- THE STITCHER'S BOOK (idea 6): every fusion she has made, and torn pages that whisper the rarest ones ----------
// Obtained: once she has the Red Suture and has made one fusion, the book can be taken from its lectern in the Baptistry (flag pw_book).
// Twelve torn pages (flags pw_pg_<id>): one per first power, naming its after-a-parry fusions, and one per sky, telling how its thread is learned.
// Reads pw_f_* and fu_<sky>_* (js/fusion.js, js/unstable.js). Opened as a fourth page of the pause menu.
const Codex = (() => {
  const BOOK = ['d4', 24, 11], SKY = ['moon', 'eclipse', 'rain'];
  const PAGES = { // id: [room, x, y, where the book says to look]
    osmund: ['xc2', 14, 22, 'among the small bones'], maelis: ['m3', 20, 25, 'where they hanged them'], thalassa: ['b3', 19, 23, 'on the crow rampart'],
    vulcar: ['u4', 33, 25, 'in the brooding room'], unborn: ['v3', 9, 49, 'at the foot of the stopped clock'], ysolde: ['t2', 4, 18, 'among the black roses'],
    angel: ['d2', 4, 29, 'in the drowned nave'], lantern: ['e2', 65, 25, 'between the chains'], devil: ['s2', 53, 25, 'in the garden of veins'],
    moon: ['ly3', 3, 31, 'under the roots that pray'], eclipse: ['xs1', 31, 16, 'where the deep first swallows'], rain: ['k4', 6, 25, 'at the ball that never ended'],
  };
  // what each shape does after a turned blow, and what each second power adds
  const SHAPE = { osmund: 'six weights fall on both sides of her, walking outward', maelis: 'briars close in from far off, then break out again', thalassa: 'the notes rush in to her, then one great one goes out',
    vulcar: 'three crescents, one to each side and one straight up', unborn: 'an eye opens over every foe near her and strikes down', ysolde: 'she crosses there and back, and the wounds arrive after',
    angel: 'twelve petals circle her, then hunt', lantern: 'six lights turn around her and break loose', devil: 'six fingers rise, a weight falls, the floor bursts' };
  const DOES = { osmund: 'What it touches moves slowly.', maelis: 'It roots them where they stand.', thalassa: 'It reaches wider and throws them back.', vulcar: 'It leaves them burning.',
    unborn: 'It marks them, and the mark wounds again.', ysolde: 'The wound comes twice.', angel: 'Its strikes bend toward them.', lantern: 'It gives her back blood.', devil: 'It seizes the small ones and crushes them.' };
  const SKYTEXT = { moon: ['the Blood Moon', 'whoever a fusion wounds throws crescents that hunt the others'], eclipse: ['the Black Eclipse', 'a fusion ends in a black sun, and those it touched lose sight of her'], rain: ['the Blood Rain', 'a fusion drinks all her blood, and cuts as deep as it drank'] };
  const lesson = id => `Under ${SKYTEXT[id][0]}: five slain by fusions without one wound, or one great one. After that, ${SKYTEXT[id][1]}.`;

  const owned = () => !!G.flags.pw_book, has = id => !!G.flags['pw_pg_' + id], pages = () => Object.keys(PAGES).filter(has).length;
  const taken = id => !!G.flags['pw_' + id];
  Object.defineProperty(ABILITIES, 'book', { enumerable: false, value: ['The Stitcher\'s Book', 'Someone sewed wounds together before you, and wrote down every one.', () => `${keyName('pause')}: the Fusions page. Its torn pages are still out there.`] });

  // ---- in the world
  const thread = (c, x, y, a, len) => { c.strokeStyle = `rgba(214,40,56,${a})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + len * .3, y + 9, x + len * .6, y - 8, x + len, y + 3); c.stroke(); };
  function lectern(o, c) { const { x, y } = o; ell(c, x, y - 1, 26, 5, 'rgba(0,0,0,.5)');
    poly(c, [[x - 16, y], [x - 5, y - 10], [x - 3, y - 46], [x + 3, y - 46], [x + 5, y - 10], [x + 16, y]], '#1d1218', '#060305', 1.6);
    poly(c, [[x - 30, y - 46], [x + 30, y - 54], [x + 27, y - 60], [x - 28, y - 52]], '#2a1a20', '#060305', 1.6);
    const b = y - 62 + Math.sin(o.age * 1.7) * 2; glow(c, x, b, 62, RED, .38 + .1 * Math.sin(o.age * 2.3));
    for (const s of [-1, 1]) { poly(c, [[x, b + 3], [x + s * 27, b - 1 - s * 2], [x + s * 25, b - 11 - s * 2], [x + s * 12, b - 12], [x, b - 6]], lg(c, x, b - 12, x, b + 3, '#f2e8dc', '#a8968c'), '#1c1016', 1.3);
      c.strokeStyle = 'rgba(60,20,28,.7)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + s * 4, b - 5 + i * 2.6); c.lineTo(x + s * 21, b - 8 + i * 2.6 - s); c.stroke(); } }
    thread(c, x, b - 5, .9, 34 + Math.sin(o.age) * 4); }
  function page(o, c) { const { x, y } = o, b = y - 10 + Math.sin(o.age * 2) * 2.5; glow(c, x, b, 36, RED, .34 + .12 * Math.sin(o.age * 3)); c.save(); c.translate(x, b); c.rotate(-.22 + Math.sin(o.age * .9) * .06);
    poly(c, [[-12, -8], [11, -10], [13, 3], [8, 2], [5, 7], [1, 4], [-4, 8], [-11, 6]], lg(c, 0, -10, 0, 8, '#f4eade', '#b9a596'), '#1c1016', 1.2);
    c.strokeStyle = 'rgba(70,24,32,.75)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-8, -5 + i * 3.4); c.lineTo(8 - i * 2, -6 + i * 3.4); c.stroke(); } thread(c, 9, -7, .85, 16); c.restore(); }

  function take(id) { G.flags['pw_pg_' + id] = 1; Snd.s('get', .7); Save.write();
    const n = `Torn page ${pages()} of 12.`;
    openDialog({ name: 'A torn page', tablet: true, lines: POWERS[id]
      ? [`"Turn a blow, then answer with the ${POWERS[id].name}: ${SHAPE[id]}."`, `"Whatever you sew behind it, it keeps that shape. I have written their names." ${n}`]
      : [`"${lesson(id)}"`, n] }); }
  const thing = (t, x, y, key, data) => {
    if (G.ord || !G.flags.pw_fuse) return null;
    if (t === 'lectern') return owned() || !Fusion.found ? null : { t, x, y, key, age: 0, prompt: 'take the book', reach: 70, light: { r: 210, col: [255, 90, 90] }, update(dt) { this.age += dt; }, draw(c) { lectern(this, c); },
      use() { G.flags.pw_book = 1; this.gone = true; G.award = { t: 0, id: 'book' }; G.state = 'award'; Snd.s('get'); Snd.heart(); Save.write(); } };
    return !owned() || has(data) ? null : { t, x, y, key, data, age: 0, prompt: 'take the torn page', reach: 60, light: { r: 130, col: [255, 120, 110] }, update(dt) { this.age += dt; }, draw(c) { page(this, c); }, use() { this.gone = true; take(data); } };
  };
  const put = (id, o) => (ROOMS[id].O = ROOMS[id].O || []).push(o);
  put(BOOK[0], ['lectern', BOOK[1], BOOK[2], 0, 'codex:book']);
  for (const id in PAGES) put(PAGES[id][0], ['tornpage', PAGES[id][1], PAGES[id][2], id, 'codex:' + id]);
  const mt = makeThing; makeThing = function (t, x, y, data, key) { return t === 'lectern' || t === 'tornpage' ? thing(t, x, y, key, data) : mt.apply(this, arguments); };
  // told once, after her first fusion
  { let w = 0; const uw = updateWorld; updateWorld = function (dt) { uw(dt); if (G.flags.toldBook || !G.flags.pw_fuse || owned() || G.ord || G.state !== 'play' || G.boss && !G.boss.dead || Fusion.show || !Fusion.found) { w = 0; return; }
    if ((w += dt) < 2) return; G.flags.toldBook = 1; toast('Someone wrote the sutures down. His book waits in the Baptistry, under the cathedral'); }; }

  // ---- the page in the pause menu
  const COLS = ['g', 'a', 'p'], HEAD = ['On the ground', 'In the air', 'After a parry'];
  const others = a => Powers.ids.filter(i => i !== a);
  const cur = p => p.cx || (p.cx = { a: 0, x: -1, y: 0 });
  function update(p) {
    const q = cur(p), h = In.hit, was = `${q.a} ${q.x} ${q.y}`;
    if (q.x < 0) { if (h.up) q.a = (q.a + 8) % 9; if (h.down) q.a = (q.a + 1) % 9; if (h.right || h.ok) q.x = 0; }
    else { if (h.up) q.y = (q.y + 7) % 8; if (h.down) q.y = (q.y + 1) % 8; if (h.right) q.x = Math.min(2, q.x + 1); if (h.left) q.x--; }
    if (was !== `${q.a} ${q.x} ${q.y}`) Snd.s('ui');
  }
  const DIM = '#6e6064', BONE = '#e6d8d4';
  // the two things to do: carry the pair at an Eye, then press at the right moment. Reads what she carries now
  function steps(a, b, g) {
    if (!taken(a) || !taken(b)) return ['First beat the great one who holds the power she is missing.'];
    const P = keyName('power'), A = POWERS[a].name, B = POWERS[b].name, s1 = Powers.slot(1), s2 = Powers.slot(2), back = s1 === b && s2 === a;
    const carry = s1 === a && s2 === b || back ? `1. You already carry ${A} and ${B}.` : `1. At an Eye: sit, press ${P}, carry ${A} first and ${B} second.`;
    const press = back ? `${keyName('up')} + ${P}, then ${P} again at once` : `press ${P} twice, fast`;
    const when = g === 'g' ? `standing on the ground, ${press}` : g === 'a' ? `jump, and in the air ${press}` : !G.hero.ab.parry ? 'learn to turn a blow from Ser Corvin first' : `turn a blow with ${keyName('parry')}, then right away ${press}`;
    return [carry, `2. In a fight: ${when}.  (${Fusion.cost(a, b)} blood)`];
  }
  function draw(c, p) {
    const q = cur(p), ids = Powers.ids, a = ids[q.a], beat = Math.max(0, Math.sin(G.time * 2));
    Dk.caps(c, `${Fusion.found} of 216 sutures       ${Fusion.skyFound} of 648 under a sky       ${pages()} of 12 torn pages`, VW / 2, 141, 13, '#c4585e', 'center', 3);
    // the first power: the shape
    Dk.caps(c, 'First', 128, 176, 14, '#c4424a', 'left', 5);
    ids.forEach((id, i) => { const y = 208 + i * 34, on = i === q.a, mine = taken(id); if (on) Dk.plaque(c, 236, y - 5, 224, 30, q.x < 0, beat, false);
      if (mine) PowerFX.icon(c, id, 144, y - 5, 13); else Dk.dia(c, 144, y - 5, 5, '#2a1a20'); const n = others(id).reduce((s, b) => s + COLS.filter(g => Fusion.known(id, b, g)).length, 0);
      text(c, mine ? POWERS[id].name : 'not yet hers', 164, y, 16, on ? '#f4ecea' : mine ? '#b8aaa8' : DIM, 'left', mine ? {} : { it: 1 }); if (mine) text(c, `${n}`, 338, y, 14, n === 24 ? '#e0606a' : DIM, 'right'); });
    // its twenty-four fusions
    Dk.caps(c, 'Second', 396, 176, 14, '#c4424a', 'left', 5); HEAD.forEach((s, j) => Dk.caps(c, s, 640 + j * 214, 176, 13, '#a89698', 'center', 3)); rule(c, 780, 188, 420, .7);
    others(a).forEach((b, i) => { const y = 217 + i * 36, mine = taken(b);
      if (mine) PowerFX.icon(c, b, 404, y - 5, 12); else Dk.dia(c, 404, y - 5, 4, '#2a1a20'); text(c, mine ? Fusion.WORD[b] : '···', 424, y, 16, mine ? '#b8aaa8' : DIM, 'left');
      COLS.forEach((g, j) => { const x = 640 + j * 214, on = q.x === j && q.y === i, known = Fusion.known(a, b, g), hint = g === 'p' && has(a);
        if (on) Dk.plaque(c, x, y - 5, 196, 30, true, beat, false);
        text(c, known || hint ? Fusion.name(a, b, g) : '· · ·', x, y, 16, known ? (on ? '#fff4f0' : BONE) : hint ? '#a0525a' : DIM, 'center', hint && !known ? { it: 1 } : {});
        if (known) SKY.forEach((s, k) => { if (G.flags[Fusion.skyKey(s, a, b, g)]) Dk.dia(c, x + 84 + k * 8, y - 6, 2.6, ['#e8503c', '#b9a8ff', '#c01830'][k]); }); }); });
    // what is under the cursor, and how to make it again, step by step
    rule(c, VW / 2, 490, 1000, .8);
    let title, lines = [], note = '';
    if (q.x >= 0) { const b = others(a)[q.y], g = COLS[q.x], known = Fusion.known(a, b, g), hint = g === 'p' && has(a);
      title = known || hint ? Fusion.name(a, b, g) : 'Not yet sewn'; lines = steps(a, b, g);
      if (known) { const S = SKY.filter(s => G.flags[Fusion.skyKey(s, a, b, g)]); note = DOES[b] + (S.length ? `   Seen under ${S.map(s => SKYTEXT[s][0]).join(', ')}.` : ''); }
      else if (hint) note = `From the torn page: ${SHAPE[a]}.`; else if (g === 'p') note = `A torn page speaks of it, ${PAGES[a][3]}.`; }
    else { title = taken(a) ? POWERS[a].name : 'A shape she does not have yet'; lines = [has(a) ? `After a turned blow, ${SHAPE[a]}.` : `Its page is missing. Look ${PAGES[a][3]}.`, 'Pick one of its sutures on the right to see how to make it.']; }
    Dk.caps(c, title, 128, 517, 19, BONE, 'left', 4); lines.forEach((l, i) => text(c, l, 128, 544 + i * 23, 17, '#e0d2ce')); if (note) text(c, note, 128, 592, 15, '#98888a', 'left', { it: 1 });
    // the skies
    SKY.forEach((s, i) => { const y = 614, x = 128 + i * 356; c.save(); Dk.dia(c, x, y - 5, 4, ['#e8503c', '#b9a8ff', '#c01830'][i]); c.restore();
      text(c, has(s) || Fusion.skyKnown(s) ? (Fusion.skyKnown(s) ? `${SKYTEXT[s][0]}: hers` : `${SKYTEXT[s][0]}: five slain by fusions, unhurt`) : `a sky page, ${PAGES[s][3]}`, x + 13, y, 14, Fusion.skyKnown(s) ? BONE : '#8a7a7e', 'left', has(s) || Fusion.skyKnown(s) ? {} : { it: 1 }); });
  }

  const op = openPause; openPause = function (tab) { const at = TABS.indexOf('Fusions'); if (owned() && at < 0) TABS.push('Fusions'); else if (!owned() && at >= 0) TABS.splice(at, 1); return op.apply(this, arguments); };
  return { draw, update, PAGES, BOOK, SHAPE, pages, owned, has };
})();
