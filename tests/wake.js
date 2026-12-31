'use strict';
// The Waking (devilwake*.js). node tests/wake.js stills out/ 1,3,5.5   |   node tests/wake.js video outdir [from] [to]  (30 pictures a second)
const fs = require('fs'), { launch } = require('./cdp.js');
const [, , mode, out, arg1, arg2] = process.argv; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await launch({}); try {
    await b.eval(`window.MANUAL=1;G.opts.music=0;Save.wipe();G.flags={};G.visited={};G.dead={};const h=G.hero=new Hero();h.ab={gaze:1,awake:1};h.maxhp=9;h.hp=9;loadRoom('ly4');G.shrine={room:'ly4',x:240,y:(G.room.h-3)*T};G.state='play';begin('move');1`); await b.sleep(1200);
    const grab = async (t, name) => { await b.eval(`(()=>{X2D.setTransform(VS,0,0,VS,0,0);DW.scenes['${process.env.SCENE||'wake'}'].frame(X2D,${t});return 1})()`); const r = await b.send('Page.captureScreenshot', { format: mode === 'video' ? 'jpeg' : 'png', quality: 90 }); fs.writeFileSync(out + '/' + name + (mode === 'video' ? '.jpg' : '.png'), Buffer.from(r.data, 'base64')); };
    if (mode === 'stills') for (const t of arg1.split(',')) await grab(+t, 't' + (+t).toFixed(2)); else { const a = +(arg1 || 0), z = +(arg2 || 46); let n = 0; for (let t = a; t < z; t += 1 / (+process.env.FPS || 30)) await grab(t, String(n++).padStart(5, '0')); }
    console.log('errors', b.errors.slice(0, 5));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
