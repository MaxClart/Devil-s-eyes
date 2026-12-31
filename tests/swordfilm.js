'use strict';
// The angelic sword live: node tests/swordfilm.js folder [from] [to]   (5 s: held by Auren, then up close)
const { launch } = require('./cdp.js'); (async () => { const b = await launch({}); try { await b.sleep(1500);
  await b.eval(`(()=>{window.MANUAL=1;const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const c=cv.getContext('2d');document.body.replaceChildren(cv);cv.style.cssText='position:fixed;left:0;top:0;width:1280px!important;height:720px!important;max-width:none;transform:none';
  window.fr=t=>{c.fillStyle=lg(c,0,0,0,720,'#2a1846','#6a4690');c.fillRect(0,0,1280,720);c.save();if(t<2.6){c.translate(540,690);c.scale(2.6,2.6);AurenFinal.draw(c,t,{scythe:true,wings:1,beat:.25*Math.sin(t*2),sway:4*Math.sin(t*1.5)})}else{c.translate(330,410);c.scale(5.1,5.1);AurenFinal.blade(c,0,0,-.06+.03*Math.sin(t),1,t)}c.restore();return 1}})()`);
  for (let i = +(process.argv[3] || 0); i < +(process.argv[4] || 165); i++) { await b.eval(`fr(${i}/30)`); await b.shot(process.argv[2] + '/' + String(i).padStart(4, '0') + '.jpg'); } console.log(b.errors.slice(0, 3)); } finally { await b.close(); } })().catch(e => { console.error(String(e)); process.exit(1); });
