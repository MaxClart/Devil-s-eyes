'use strict';
// The painted ending (js/ending*.js). node tests/ending.js stills out/ scene 1,3,5.5   |   node tests/ending.js video outdir scene [from] [to]  (30 pictures a second)
const fs = require('fs'), { launch } = require('./cdp.js'); const [, , mode, dir, scene, a1, a2] = process.argv; fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await launch({}); try {
    await b.eval(`window.MANUAL=1;G.opts.music=0;Save.wipe();G.flags={};G.visited={};G.dead={};{const h=G.hero=new Hero();h.ab={gaze:1,awake:1};h.maxhp=9;h.hp=9;}loadRoom('ly4');G.shrine={room:'ly4',x:240,y:(G.room.h-3)*T};G.state='play';begin('move');DW.load().then(()=>{if(${!!process.env.PREVIEW}){for(const k of ['','~'])DW.im['final'+k]=DW.im['final'+k]||DW.im['finalface'+k]}return 1})`); await b.sleep(900);
    const dur = await b.eval(`DW.scenes['${scene}'].dur`), J = mode === 'video', list = J ? [] : a1.split(',').map(Number); if (J) for (let i = Math.round((+a1 || 0) * 30); i < Math.round((+a2 || dur) * 30); i += +process.env.STEP || 1) list.push(i / 30);
    for (const t of list) { const u = await b.eval(`(()=>{X2D.setTransform(VS,0,0,VS,0,0);DW.scenes['${scene}'].frame(X2D,${t});return X2D.canvas.toDataURL('image/jpeg',.92)})()`).catch(async () => { await b.eval(`(()=>{X2D.setTransform(VS,0,0,VS,0,0);DW.scenes['${scene}'].frame(X2D,${t});return 1})()`); return null; }); const f = dir + '/' + (J ? String(Math.round(t * 30)).padStart(5, '0') : scene + '-' + t.toFixed(2).padStart(5, '0')) + '.jpg'; if (u) fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); else await b.shot(f); }
    console.log(scene, list.length, 'pictures', b.errors.length ? b.errors.slice(0, 4) : 'no errors');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
