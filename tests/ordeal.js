'use strict';
// Checks the clock, records, ordeals, races, New Game Plus and the Hall. node tests/ordeal.js [logic] | shots outdir
const { launch } = require('./cdp.js');
function inPage() {
  window.MANUAL = 1; G.opts.music = 0;
  window.tick = keys => { In.keys = {}; for (const a of keys || []) In.keys[BIND[a][0]] = 1; update(1 / 60); };
  window.tap = k => { tick([k]); tick([]); }; window.wait = s => { for (let i = 0; i < s * 60; i++) tick([]); };
  window.logic = () => {
    window.NO_PAINT = 1; const out = [], ok = (c, s) => out.push((c ? 'ok    ' : 'FAIL  ') + s); localStorage.clear(); Rec.reset(); const saves = () => [1, 2, 3].map(n => localStorage.getItem(Save.key(n)) || '').join('|');
    toTitle(); wait(1); Title.sel = titleItems().indexOf('Ordeals'); tap('ok'); ok(G.state === 'hall', 'the title opens the Hall'); wait(.3); for (let i = 0; i < Hall.TABS.length; i++) { for (let j = 0; j < 40; j++) tap('down'); draw(0); tap('special'); } ok(G.state === 'hall' && Hall.tab === 0, 'every page can be walked'); tap('pause'); ok(G.state === 'title', 'and left');
    ok(!Ord.open(Ord.get('duel_osmund')), 'a great one not yet felled stays hidden');
    // a journey: clock, deaths, split, close and return, ending
    wait(1); Save.slot = 1; newGame(); tick([]); ok(G.state === 'trial', 'a new journey asks for the trial'); G.tr.done('nightmare'); G.tr = null; endCine(); begin('move'); ok(Run.cur && Run.cur.whole, 'the clock belongs to the journey'); wait(5); const t1 = Run.cur.t; ok(Math.abs(t1 - 5) < .3, 'it counts play: ' + t1.toFixed(2)); openPause(0); wait(3); ok(Run.cur.t - t1 < .1, 'and rests in the satchel'); tap('pause'); wait(.2);
    G.hero.inv = 0; G.hero.hp = 1; G.hero.hurt(1, 1); ok(Run.cur.deaths === 1 && Run.cur.hits === 1, 'a death and a wound are counted'); wait(5); const id = Run.cur.id, t2 = Run.cur.t; wait(6); toTitle(); continueGame(); ok(Run.cur.id === id && Run.cur.t >= t2 + 1 && Run.cur.deaths === 1, 'closing the game does not turn it back');
    G.flags.boss_osmund = 1; tick([]); ok(Run.cur.splits.length === 1, 'a great one makes a split'); for (const b of Run.BOSSES) G.flags['boss_' + b] = 1; tick([]); G.flags.verse1 = G.flags.verse2 = G.flags.verse3 = G.flags.verse4 = 1; finalChoice({}); wait(1); tap('ok'); ok(Rec.d.best['new.any.nightmare'] && Rec.d.best['new.rest.nightmare'] && !Rec.d.best['new.deathless.nightmare'] && !Rec.d.best['new.whole.nightmare'], 'an ending sets the records it earned'); ok(Deeds.has('rest') && !Deeds.has('deathless'), 'and the deeds'); ok(Rec.d.runs.length === 1, 'one line of history');
    // New Game Plus
    const d = Save.read(); d.tears = 77; d.weapon = 2; d.ab = { gaze: 1, awake: 1 }; Plus.begin(1, d, 'devil'); ok(G.flags.plus === 1 && G.hero.tears === 77 && G.hero.weapon === 2 && !G.hero.ab.awake && !G.flags.boss_osmund && G.room.id === 'c1', 'New Game Plus keeps what it should'); ok(Trial.k.elite > TRIALS.devil.elite, 'and is harder'); wait(1); ok(Run.cur.kind === 'plus' && Run.cur.t < 3, 'with its own clock');
    const before = saves(); toTitle();
    // ordeals: every stage of every ordeal opens; great ones fall; nothing is saved
    for (const b of Run.BOSSES) Rec.d.felled[b] = 1; let bad = []; for (const o of [...Ord.list, Ord.dream()]) for (let s = 0; s < o.stages.length; s++) { Ord.start(o, { trial: 'nightmare' }); G.ord.i = s - 1; Ord.next(); G.god = 1; const S = G.ord; let seen = 0; for (let i = 0; i < 420; i++) { tick([]); if (G.boss || G.foes.length || S.stage.race) seen = 1; } if (!seen || G.ord !== S || S.end || isNaN(G.hero.x)) bad.push(o.id + ':' + s + ' ' + G.state); } ok(!bad.length, 'every ordeal and stage opens ' + bad.join(', '));
    const win = (o, trial) => { Ord.start(o, { trial }); G.god = 1; let n = 0; const S = G.ord; while (!S.end && n < 60 * 300) { n++; tick([]); if (n % 30 === 0) { if (G.boss && !G.boss.down && !G.scene) G.boss.hurt(99999, 1, { heavy: 1 }); else if (!G.boss) for (const f of G.foes) if (!f.isBoss && !f.dead) f.hurt(9999, 1, { heavy: 1 }); } } return [S.end && S.end.won, S.t.toFixed(1), S.splits.length, n / 60 | 0]; };
    let r = win(Ord.get('court'), 'devil'); ok(r[0] && r[2] === 7, 'the Whole Court can be finished ' + r); ok(Ord.best('court', 'devil').t > 0 && Deeds.has('devilcourt'), 'and is recorded'); r = win(Ord.get('pit_weald'), 'nightmare'); ok(r[0], 'a pit can be emptied ' + r); r = win(Ord.dream(), 'nightmare'); ok(r[0], 'the dream can be finished ' + r);
    Ord.start(Ord.get('endless'), {}); G.god = 1; for (let n = 0; n < 60 * 200 && G.ord.wave < 14; n++) { tick([]); if (n % 20 === 0) for (const f of G.foes) if (!f.dead) f.hurt(9999, 1, { heavy: 1 }); } G.god = 0; ok(G.ord.wave >= 14, 'the endless pit goes on: ' + G.ord.wave); G.hero.inv = 0; G.hero.hp = 1; G.hero.hurt(1, 1); wait(4); ok(G.ord.end && Ord.best('endless').floor >= 14 && Deeds.has('pit'), 'and ends with a floor'); tap('back'); ok(G.state === 'hall' && !G.ord, 'back to the Hall');
    Ord.start(Ord.get('untouched'), {}); wait(2); G.hero.inv = 0; G.hero.hurt(1, 1); tick([]); ok(G.ord.end && !G.ord.end.won, 'one wound ends the untouched ordeal'); wait(4); tap('back');
    // race, record, ghost
    const race = Ord.get('race_weald'); for (let k = 0; k < 2; k++) { Ord.start(race, { trial: 'story' }); G.god = 1; wait(k ? 1.5 : 3); if (k) ok(G.ord.ghost && G.ord.ghost.r.length > 20, 'the ghost of the best run waits'); enterBy('t3', 'a'); tick([]); ok(G.ord.end && G.ord.end.won, 'arriving ends the race'); } ok(Deeds.has('race'), 'beating the ghost is a deed'); Ord.leave();
    ok(saves() === before, 'no ordeal touched a save'); G.god = 0; continueGame(); ok(G.state === 'play' && G.flags.plus === 1, 'the journey goes on'); return out;
  };
}
(async () => {
  const b = await launch({}); await b.eval(`(${inPage})()`); let bad = 0; const [what = 'logic', dir] = process.argv.slice(2);
  try {
    if (what === 'logic') for (const l of await b.eval('logic()')) { console.log(l); if (/FAIL/.test(l)) bad++; }
    else {
      const S = async (n, js) => { await b.eval(js + ';draw(1/60)'); await b.shot(`${dir}/${n}.jpg`); };
      await b.eval(`for (const q of Run.BOSSES) Rec.d.felled[q]=1; Rec.d.ord['rush@nightmare']={n:2,tries:9,t:634.21,hits:7,splits:[['Osmund',61],['Maelis',140],['Thalassa',260],['Vulcar',360],['The Unborn Eye',480],['Ysolde',634]]}; Rec.d.ord['duel_osmund@nightmare']={n:3,tries:4,t:41.2,hits:0,clean:1}; Rec.d.deeds={osmund:'2026-12-24',rest:'2026-12-24',devil1:'2026-12-24'}; const sp=Run.BOSSES.map((q,i)=>[q,900*(i+1)]).concat([['end',7000]]); Rec.d.best['new.any.nightmare']={t:7000.4,deaths:21,hits:140,date:'2026-12-24',splits:sp}; 0`);
      await S('title', `toTitle();tick([]);for(let i=0;i<120;i++)tick([]);Title.sel=1`); await S('hall1', `Hall.open(Ord.get('rush'));wait(.6)`); await S('hall2', `Hall.tab=1;Hall.TABS[1].sel=1`); await S('hall3', `Hall.tab=2`);
      await S('hall4', `{const h=G.hero=new Hero();G.flags={trial:'devil',boss_osmund:1,ended:'rest',verse1:1};G.visited={c1:1,p1:1};G.shrine={room:'c1',x:500,y:600};Save.slot=1;Run.begin();Save.write()}Hall.open();Hall.tab=3;wait(.5)`);
      await S('pit', `Ord.start(Ord.get('pit_weald'),{});wait(3.2)`); await S('duel', `Ord.start(Ord.get('duel_maelis'),{});wait(.4)`); await S('duel2', `wait(3)`); await S('end', `G.ord.t=51.3;G.ord.splits=[['Maelis',51.3]];Ord.finish(true);wait(3)`);
      await S('race', `Ord.start(Ord.get('race_weald'),{});G.ord.ghost={hz:12,r:Array.from({length:200},(_,i)=>[G.room.id,G.hero.x+i*6,G.hero.y,1])};G.god=1;wait(2.4)`); await S('clock', `Ord.leave();Save.slot=1;continueGame();G.opts.clock=2;Run.cur.done=0;Run.cur.t=3661;Run.cur.splits=[['osmund',850],['maelis',1900]];Run.flash={id:'maelis',t:1900,d:100,at:G.time};wait(.6);Deeds.give('clash');for(let i=0;i<60;i++)draw(1/60)`);
    }
  } catch (e) { console.log('FAIL ' + e.message.slice(0, 900)); bad++; }
  if (b.errors.length) { console.log('ERRORS', [...new Set(b.errors)].slice(0, 5).join('\n')); bad++; } await b.close(); process.exit(bad ? 1 : 0);
})();
