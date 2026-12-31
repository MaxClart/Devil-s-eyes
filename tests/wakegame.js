'use strict';
// plays the real boss ending: kills the Lycoris Angel and follows the Waking
const fs = require('fs'), { launch } = require('./cdp.js');
function inPage() {
  window.MANUAL = 1; G.opts.music = 0;
  window.tick = keys => { In.keys = {}; for (const a of keys) In.keys[BIND[a][0]] = 1; update(1 / 60); };
  window.frame = () => draw(1 / 60);
  window.setup = (room) => { Save.wipe(); G.flags = {}; G.visited = {}; G.dead = {}; G.stain = null; G.trans = null; G.later = null; const h = G.hero = new Hero(); h.ab = { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, awake: 1 }; h.maxhp = 9; h.hp = 9; h.weapon = 3; loadRoom(room); G.shrine = { room, x: 240, y: (G.room.h - 3) * T }; G.state = 'play'; begin('move'); };
}
(async () => {
  const b = await launch({}); try {
    await b.eval(`(${inPage})()`); await b.eval(`setup('ly4'); G.hero.x=1300; G.hero.y=(G.room.h-3)*T; for(let i=0;i<3;i++)tick([]); G.god=1; for(let i=0;i<1000;i++)tick(i%8===0?['jump']:[]); 1`);
    console.log('boss', await b.eval('JSON.stringify({boss:!!G.boss,scene:!!G.scene,hp:G.boss&&G.boss.hp})'));
    await b.eval(`G.boss.hp=Math.floor(G.boss.max*.5); for(let i=0;i<200;i++)tick([]); G.boss.die(); 1`);
    let n = 0, shot = 0; const marks = [3, 4, 11.5, 22.8, 25.8, 29.6, 38, 41.5]; let seen = false;
    for (let i = 0; i < 60 * 130; i++) {
      await b.eval('tick([])'); const s = await b.eval('JSON.stringify({w:G.wake&&+G.wake.t.toFixed(2),st:G.state,sc:!!G.scene})'); const o = JSON.parse(s);
      if (o.w) { seen = true; const m = marks[shot]; if (m !== undefined && o.w >= m) { await b.eval('frame()'); const r = await b.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`tests/out/wake/game_${m}.png`, Buffer.from(r.data, 'base64')); shot++; } }
      if (seen && !o.w && n++ > 120) break;
    }
    await b.eval('for(let i=0;i<200;i++)tick([])'); console.log('after', await b.eval('JSON.stringify({state:G.state,wake:!!G.wake,flags:{angel:G.flags.angel,seen:G.flags.wake_seen},dlg:!!G.dlg})'), 'shots', shot, 'errors', b.errors.slice(0, 5));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
