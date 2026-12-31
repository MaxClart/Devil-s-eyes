'use strict';
// Every scene around the two last fights that shows the Lycoris Queen or Auren's final form, one picture each: node tests/oldmodels.js outdir [names]   (scene:second)
const fs = require('fs'), { launch } = require('./cdp.js'), out = process.argv[2], want = (process.argv[3] || 'story:4,story:9,story:22,story:38,wake:33,wake:39,merge:2,merge:5,merge:9,merge:15,merge:18,merge:20.6,merge:25,teaser:2,teaser:8,soul:1').split(','); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await launch({}); try { for (let i = 0; i < 40 && !(await b.eval('document.readyState==="complete"')); i++) await b.sleep(400);
    await b.eval(`window.MANUAL=1;G.opts.music=0;Save.wipe();G.flags={};G.visited={};G.dead={};{const h=G.hero=new Hero();h.ab={gaze:1};h.maxhp=h.hp=9}G.shrine={room:'ly4',x:900,y:(ROOMS.ly4.h-3)*T};begin('move');G.state='play';Promise.all(PaintedBG.ready).then(()=>1)`); await b.sleep(1500);
    for (const w of want) { const [s, t] = w.split(':'); if (s === 'soul') continue; await b.eval(`{X2D.setTransform(VS,0,0,VS,0,0);for(let i=20;i>=0;i--){G.time+=1/30;DW.frame(X2D,0);DW.scenes['${s}'].frame(X2D,Math.max(0,${t}-i/30))}}1`.replace("DW.frame(X2D,0);", '')); await b.shot(`${out}/${s}-${t}.jpg`); }
    console.log('errors', b.errors.slice(0, 5));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
