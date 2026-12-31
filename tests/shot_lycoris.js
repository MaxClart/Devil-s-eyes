'use strict';
// Every Lycoris room, the intro, each boss attack, the absorption and the playable Angel, saved to screenshots/lycoris/.
const { launch } = require('./cdp.js'), fs = require('fs');
const src = fs.readFileSync(__dirname + '/angel.js', 'utf8'), inPage = src.match(/function inPage\(\) \{[\s\S]*?\n\}\n/)[0], out = process.argv[2] || 'screenshots/lycoris/';
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await launch({}); await b.eval(`(${inPage})()`); const ev = x => b.eval(x);
  await ev(`window.go=(n,k=[])=>{for(let i=0;i<n;i++){run(1,k);if(i%6===5)draw(.1);}};0`); const shot = async n => { await ev('draw(1/60)'); await b.shot(out + n + '.png'); };
  for (const [r, x, y] of [['ly1', 14, 23], ['ly2', 25, 25], ['ly2', 56, 25], ['ly3', 22, 31], ['ly3', 47, 9], ['ly5', 14, 13]]) { await ev(`setup('${r}'); G.god=1; G.hero.x=${x}*T; G.hero.y=${y}*T; for(const f of G.foes)f.ai=(function*(){while(1)yield})(); go(110);`); await shot('room_' + r + '_' + x); }
  await ev(`setup('ly4'); G.god=1; G.hero.x=1300; G.hero.y=(G.room.h-3)*T;`); for (let i = 0; i < 11; i++) { await ev('go(80)'); await shot('intro_' + String(i).padStart(2, '0')); }
  await ev('for(let i=0;i<40&&!G.boss;i++)go(30); go(150);');
  const attack = async (mv, frames, ph) => { await ev(`(()=>{const f=G.boss;f.next='${mv}';f.vx=f.vy=0;f.noclip=false;G.shots.length=0;G.hero.x=(arena()[0]+arena()[1])/2;G.hero.y=f.floor;f.ai=f.brain();})()`); let i = 0; for (const n of frames) { await ev(`go(${n})`); await shot(`${ph}_${mv}_${i++}`); } };
  for (const [m, fr] of [['wingsweep', [70, 32]], ['petalfan', [60, 25]], ['bloomline', [70, 30]], ['skydive', [75, 25]], ['cross', [70, 90]], ['haloring', [70, 40, 50]], ['featherstorm', [95, 40, 45]]]) await attack(m, fr, 'phase1');
  await ev('G.boss.hp=Math.floor(G.boss.max*.4);G.boss.hurt(1,1,{});go(120);for(let i=0;i<40&&(G.boss.phase<2||G.boss.ghost);i++)go(10);'); await shot('phase2_change');
  for (const [m, fr] of [['wilt', [120, 60]], ['lament', [150]], ['weak', [150, 30]]]) await attack(m, fr, 'phase2');
  await ev('G.shots.length=0;G.hero.x=G.boss.x-160;G.boss.hp=1;for(let i=0;i<60&&!G.scene;i++){G.hero.x=G.boss.x-160;G.boss.hurt(50,1,{});go(6)}'); for (let i = 0; i < 18; i++) { await ev('go(62)'); await shot('absorb_' + String(i).padStart(2, '0')); }
  for (let i = 0; i < 30 && await ev('!!G.scene'); i++) await ev('go(60)');
  await ev(`setup('ly2'); G.flags.angel=1; G.flags.form='angel'; begin('move'); G.god=1; for(const f of G.foes)f.dead=true; G.hero.x=1000; G.hero.y=(G.room.h-3)*T; run(200); go(60);`); await shot('play_stand'); await ev("go(30,['right'])"); await shot('play_run'); for (const [n, k, w] of [['petal_combo', 'light', 6], ['heavy', 'heavy', 26], ['homing', 'special', 14], ['fly', 'jump', 16]]) { await ev(`go(60);run(3,['${k}']);go(${w}${n === 'heavy' ? ",['heavy']" : ''})`); await shot('play_' + n); }
  console.log('form', await ev('G.flags.form'), b.errors); await b.close(); process.exit(b.errors.length ? 1 : 0);
})();
