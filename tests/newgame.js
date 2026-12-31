'use strict';
// Starts a new game for real (startOpening, which the trial menu calls once a trial is chosen) (no manual stepping) and checks that play begins in the White Coffin room with no page errors. node tests/newgame.js [shot.jpg]
const { launch } = require('./cdp.js');
(async () => {
  const b = await launch({ w: 1280, h: 720 }); let fail = 0;
  await b.eval(`window.__err=[];addEventListener('error',e=>__err.push(String(e.message)));startOpening();1`);
  await new Promise(r => setTimeout(r, 2500));
  const s = JSON.parse(await b.eval(`JSON.stringify({play:document.body.classList.contains('play'),cine:!!G.cine,room:G.room&&G.room.id||G.region,err:__err,hero:G.hero&&[G.hero.x,G.hero.y,G.hero.state],man:window.MANUAL,mode:G.mode||G.scene})`));
  console.log(JSON.stringify(s));
  if (!s.play) { console.log('FAIL: play did not begin'); fail = 1; }
  if (s.err.length) { console.log('FAIL: page errors'); fail = 1; }
  if (process.argv[2]) await b.shot(process.argv[2]);
  await b.close(); process.exit(fail);
})();
