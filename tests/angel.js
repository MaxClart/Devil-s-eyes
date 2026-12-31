'use strict';
// Lycoris: region, intro, both phases, absorption, unlock, and switching characters. Saves frames to tests/out/.
const { launch } = require('./cdp.js');
function inPage() {
  window.MANUAL = 1; G.opts.music = 0;
  const tick = keys => { In.keys = {}; for (const a of keys) In.keys[BIND[a][0]] = 1; update(1 / 60); };
  window.tick = tick; window.frame = () => { draw(1 / 60); };
  window.setup = (room, ab = {}) => { Save.wipe(); G.flags = {}; G.visited = {}; G.dead = {}; G.stain = null; G.trans = null; G.later = null; const h = G.hero = new Hero(); h.ab = { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, awake: 1, ...ab }; h.maxhp = 9; h.hp = 9; h.weapon = 3; loadRoom(room); G.shrine = { room, x: 240, y: (G.room.h - 3) * T }; G.state = 'play'; begin('move'); };
  window.run = (n, keys = []) => { for (let i = 0; i < n; i++) { if (G.state !== 'play') tick(i % 8 === 0 ? ['jump'] : []); else tick(typeof keys === 'function' ? keys(i) : keys); } };
}
(async () => {
  const b = await launch({}); await b.eval(`(${inPage})()`); let bad = 0; const out = 'tests/out/';
  const ev = x => b.eval(x); const shot0 = b.shot; b.shot = async f => { await b.eval('frame()'); return shot0(f); };
  // 1. region rooms load and paint
  for (const r of ['ly1', 'ly2', 'ly3', 'ly4', 'ly5']) { await ev(`setup('${r}'); run(5); frame();`); await b.shot(out + 'room_' + r + '.png'); }
  console.log('rooms ok', b.errors);
  // 2. intro
  await ev(`setup('ly4'); G.hero.x=1300; G.hero.y=(G.room.h-3)*T; run(3);`);
  for (let i = 0; i < 8; i++) { await ev(`run(${i === 0 ? 30 : 75}); frame();`); await b.shot(out + 'intro_' + i + '.png'); }
  console.log('intro state', await ev(`JSON.stringify({scene:!!G.scene, boss:!!G.boss, m:G.foes.find(f=>f.isBoss).m})`), b.errors);
  // 3. finish intro, fight phase 1
  await ev('G.god=1; run(900)'); await b.shot(out+'intro_end.png');
  console.log('after intro', await ev('JSON.stringify({scene:!!G.scene, boss:!!G.boss, hp:G.boss&&G.boss.hp, m:G.boss&&G.boss.m})'), b.errors);
  // let boss run, hero approaches & slashes
  for (let i=0;i<6;i++){ await ev('G.hero.x=G.boss.x-90;G.boss.hurt(40,1,{});run(100,[\'light\'])'); await b.shot(out+'fight1_'+i+'.png'); }
  console.log('phase1', await ev('JSON.stringify({hp:G.boss&&G.boss.hp, m:G.boss&&G.boss.m, ph:G.boss&&G.boss.phase})'), b.errors);
  // phase 2
  await ev('G.boss.hp=Math.floor(G.boss.max*.5)'); await ev('run(60,[\'light\'])');
  for (let i=0;i<5;i++){ await ev('run(90,[\'light\'])'); await b.shot(out+'fight2_'+i+'.png'); }
  console.log('phase2', await ev('JSON.stringify({hp:G.boss&&G.boss.hp, m:G.boss&&G.boss.m, dec:G.boss&&G.boss.rageOn})'), b.errors);
  // kill
  console.log('ph',await ev('G.boss.phase+" "+G.boss.m+" "+G.boss.ghost')); await ev('G.boss.hp=1; for(let i=0;i<40&&G.boss&&!G.boss.dead&&G.boss.hp>0;i++){G.hero.x=G.boss.x-90;G.boss.hurt(50,1,{});run(10)}');
  for (let i=0;i<20;i++){ await ev('run(70)'); await b.shot(out+'absorb_'+i+'.png'); }
  for (let i=0;i<6;i++){ await ev('if(G.state===\'dialog\'||G.dlg){} run(60)'); }
  console.log('after kill', await ev('JSON.stringify({st:G.state, flags:G.flags, boss:!!G.boss})'), b.errors);
  console.log('dlg', await ev('JSON.stringify({st:G.state,flags:G.flags,hp:G.hero.hp})'));
  for (let i=0;i<30&&await ev('!!G.scene');i++){ await ev('run(60)'); if(i%4==0) await b.shot(out+'absorbL_'+i+'.png'); }
  console.log('pre', await ev('JSON.stringify({gs:G.state,dlg:!!G.dlg,auto:G.hero.auto,st:G.hero.state,sc:!!G.scene,trans:!!G.trans,later:!!G.later})'));
  // 4. switching
  await ev('while(G.dlg&&G.state!==\'play\'){In.hit={ok:1,jump:1,light:1};update(1/60);} G.god=0; run(30);');
  await ev('G.hero.y=(G.room.h-3)*T;G.hero.x=600;G.hero.vy=0;run(20)'); await b.shot(out+'form_auren.png');
  await ev("tick(['switch']);tick([])"); await ev('run(50)'); await b.shot(out+'form_angel.png');
  console.log('form', await ev('G.flags.form'), b.errors);
  for (const [i,k] of [['light'],['light'],['heavy'],['special'],['jump'],['dodge']].entries()) { await ev('G.hero.hp=9;run(3,[\''+k+'\'])'); await ev('run(4)'); await b.shot(out+'angel_atk'+i+'.png'); }
  await ev('G.hero.y=(G.room.h-3)*T;run(60,[\'jump\'])'); await b.shot(out+'angel_fly.png');
  await ev("tick(['switch']);tick([]);run(90)");
  console.log('back', await ev('G.flags.form'), b.errors);
  await b.close(); process.exit(b.errors.length ? 1 : 0);
})();
