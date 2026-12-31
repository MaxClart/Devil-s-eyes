'use strict';
// The last picture (js/worldzoom.js). PAGE=mapend.html node tests/mapend.js outdir 1.5,4,8   |   node tests/mapend.js outdir video [fps] [from] [to]
const fs = require('fs'), { launch, sleep } = require('./cdp.js'); const [, , dir, what, fps = 60, from = 0, to] = process.argv; fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await launch({ w: 1280, h: 720 }); try {
    for (let i = 0; i < 90; i++) { await sleep(500); if (await b.eval("document.readyState==='complete'&&typeof Hero!=='undefined'&&typeof WorldZoom!=='undefined'").catch(() => 0)) break; } await b.eval('WorldZoom.need();1'); await sleep(3500);
    await b.eval(`window.MANUAL=1;G.opts.music=0;G.hero=new Hero();G.flags={};WorldZoom.warm();1`); const dur = await b.eval('DW.scenes.teaser.dur'), J = what === 'video', L = J ? [] : what.split(',').map(Number); if (J) for (let i = Math.round(from * fps); i < Math.round((+to || dur) * fps); i++) L.push(i / fps); let slow = 0;
    for (const t of L) { const r = await b.eval(`(()=>{const q=performance.now();X2D.setTransform(VS,0,0,VS,0,0);DW.scenes.teaser.frame(X2D,${t});X2D.getImageData(0,0,1,1);const w=performance.now()-q;let u=null;try{u=X2D.canvas.toDataURL('image/jpeg',.93)}catch(e){}return [w,u]})()`).catch(async () => { const w = await b.eval(`(()=>{const q=performance.now();X2D.setTransform(VS,0,0,VS,0,0);DW.scenes.teaser.frame(X2D,${t});return performance.now()-q})()`); return [w, null]; }); slow = Math.max(slow, r[0]); if (!J) console.log(t, Math.round(r[0]) + ' ms'); const f = dir + '/' + (J ? String(Math.round(t * fps)).padStart(5, '0') : 'z-' + t.toFixed(2).padStart(5, '0')) + '.jpg'; if (r[1]) fs.writeFileSync(f, Buffer.from(r[1].split(',')[1], 'base64')); else await b.shot(f); }
    console.log(L.length, 'pictures, slowest', Math.round(slow), 'ms', b.errors.length ? b.errors.slice(0, 4) : 'no errors');
  } finally { await b.close(); }
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
