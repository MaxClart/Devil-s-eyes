'use strict';
// What she wears is changed only at an Eye (idea 13). node tests/wear.js [dir for pictures]
const { launch } = require('./cdp.js');
(async () => {
  const b = await launch({ w: 1280, h: 720 }); let bad = 0; const q = e => b.eval(e), out = process.argv[2], ok = (c, s, v) => { console.log((c ? 'ok    ' : 'FAIL  ') + s + (c ? '' : '  ' + JSON.stringify(v))); if (!c) bad++; };
  try {
    await b.sleep(1200); await q(`window.MANUAL=1;window.NO_PAINT=1;G.opts.music=0;
window.setup=(room,x,y,ab,fl)=>{Save.slot=3;Save.wipe();G.ord=null;G.flags={met_osmund:1,toldCamp:1,toldDebt:1,trial:'nightmare',...fl};G.visited={};G.dead={};G.stain=G.trans=G.later=G.dlg=G.scene=G.boss=null;const h=G.hero=new Hero();h.ab={gaze:1,crescent:1,parry:1,...ab};h.maxhp=h.hp=7;h.maxblood=100;loadRoom(room);G.shrine={room,x:240,y:200};G.state='play';h.x=x*T;h.y=y*T;h.dir=1;h.to('move');snapCam();G.foes=[];G.banner=null;G.fade=0;step(20)};
window.step=(n,keys=[])=>{for(let i=0;i<n;i++){In.keys={};for(const k of keys)In.keys[k]=1;update(1/60)}};window.tap=(...k)=>{step(1,k);step(1)};
window.sit=()=>{setup('v1',48,25);const h=G.hero,s=Object.keys(ROOMS).find(r=>(ROOMS[r].O||[]).some(o=>o[0]==='shrine'));loadRoom(s);G.foes=[];const e=G.things.find(o=>o.t==='shrine');h.x=e.x-52;h.y=e.y;h.to('sit');step(50);h.relics=['bird','names','whistle','quiet','cinder','ring','rose'];h.worn=['bird'];MAX_WORN=2;return s};1`);
    let r = await q(`(()=>{sit();G.hero.to('move');step(5);openPause(0);step(20);tap('ArrowRight');tap('Enter');const a=[G.state,G.hero.worn.join()];tap('ArrowLeft');tap('Enter');return[...a,G.hero.worn.join()]})()`); ok(r[0] === 'pause' && r[1] === 'bird' && r[2] === 'bird', 'the satchel changes nothing', r);
    r = await q(`(()=>{closePause();step(5);tap('KeyK');return G.state})()`); ok(r === 'play', 'far from an Eye, or standing, no screen', r);
    r = await q(`(()=>{sit();tap('KeyK');const a=G.state;step(20);tap('ArrowRight');tap('KeyJ');const b=G.hero.worn.join();tap('ArrowRight');tap('KeyJ');const c=G.hero.worn.join();tap('ArrowLeft');tap('KeyJ');const d=G.hero.worn.join();tap('Escape');return[a,b,c,d,G.state,G.hero.state,Save.read().worn.join()]})()`);
    ok(r[0] === 'wear', 'sitting at an Eye, K opens it', r); ok(r[1] === 'bird,names' && r[2] === 'bird,names', 'wears one, a third finds no hook', r); ok(r[3] === 'bird' && r[4] === 'play' && r[5] === 'sit' && r[6] === 'bird', 'removes, rises seated, saved', r);
    r = await q(`(()=>{Save.write();G.hero=new Hero();G.flags={};continueGame();return[G.hero.worn.join(),G.hero.relics.length]})()`); ok(r[0] === 'bird' && r[1] === 7, 'a save keeps what was worn', r);
    r = await q(`(()=>{sit();G.hero.relics=[];G.hero.worn=[];tap('KeyK');return G.state})()`); ok(r === 'play', 'nothing to wear, no screen', r);
    if (out) { await q(`window.NO_PAINT=0;sit();step(30);draw(1/60);1`); await b.sleep(1500); await q(`draw(1/60);1`); await b.shot(out + '/1-eye.png'); await q(`tap('KeyK');step(40);tap('ArrowRight');step(10);tap('KeyJ');step(30);draw(1/60);1`); await b.shot(out + '/2-screen.png'); await q(`tap('ArrowRight');tap('KeyJ');step(5);draw(1/60);1`); await b.shot(out + '/3-full.png'); await q(`tap('Escape');step(5);sit();MAX_WORN=3;G.hero.relics=Object.keys(RELICS);tap('KeyK');step(40);draw(1/60);1`); await b.sleep(700); await b.shot(out + '/5-all.png'); await q(`tap('Escape');G.hero.to('move');step(30);openPause(0);step(90);for(let i=0;i<60;i++)draw(1/30);1`); await b.sleep(700); await q(`for(let i=0;i<30;i++)draw(1/30);1`); await b.sleep(700); await b.shot(out + '/4-satchel.png'); }
    ok(!b.errors.length, 'no script errors', b.errors);
  } catch (e) { console.log(e); bad++; } finally { await b.close(); process.exit(bad ? 1 : 0); }
})();
