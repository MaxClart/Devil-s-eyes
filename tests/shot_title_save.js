'use strict';
// Save slots on the title screen (throwaway browser profile, so the real saves are never touched).
const { launch, sleep } = require('./cdp'), path = require('path');
(async () => {
  const b = await launch({ w: 1920, h: 1080 }), ok = (c, m) => console.log(c ? 'ok   ' : 'FAIL ', m);
  await b.eval(`localStorage.setItem('devils-eye-save-1', JSON.stringify({v:1,play:5400,visited:{a:1,b:1,c:1}})); localStorage.setItem('devils-eye-save-3', JSON.stringify({v:1,play:700,visited:{a:1}})); toTitle()`); await sleep(2600);
  ok(await b.eval(`JSON.stringify(titleItems())`) === '["Continue","New Game","Full Screen"]', 'Continue shows with saves');
  await b.press('Enter'); await sleep(300);
  ok(await b.eval(`Title.pick==='continue'&&Title.ps===0`), 'Continue opens the picker on the first filled slot');
  await b.press('KeyD'); await sleep(200); await b.press('Enter'); await sleep(300);
  ok(await b.eval(`!G.trans&&Title.pick==='continue'`), 'empty slot 2 cannot be continued');
  await b.shot(path.join(__dirname, 'out', 'title_save.png'));
  await b.press('KeyD'); await sleep(200); await b.press('Escape'); await sleep(300);
  ok(await b.eval(`!Title.pick`), 'Escape goes back');
  await b.press('KeyD'); await sleep(200); await b.press('Enter'); await sleep(300); await b.press('KeyD'); await sleep(200);
  ok(await b.eval(`Title.pick==='new'`), 'New Game opens the picker');
  await b.press('Enter'); await sleep(300); ok(await b.eval(`Title.ask===1&&!G.trans`), 'overwriting a filled slot asks first');
  await b.eval(`Title.ps=1;Title.ask=0`); await b.press('Enter'); await sleep(1500);
  ok(await b.eval(`Save.slot===2&&G.state==='cine'`), 'new game in empty slot 2 starts the opening in that slot');
  ok(await b.eval(`Save.has(1)&&Save.has(3)`), 'other slots untouched'); console.log('errors', b.errors); await b.close();
})();
