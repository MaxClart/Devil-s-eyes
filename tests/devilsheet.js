'use strict';
// The Devil's head and hands close up: node tests/devilsheet.js out.png
const { launch } = require('./cdp.js'); (async () => { const b = await launch({}); try { await b.sleep(1800);
  await b.eval(`(()=>{window.MANUAL=1;const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const c=cv.getContext('2d');document.body.replaceChildren(cv);cv.style.cssText='position:fixed;left:0;top:0;width:1280px!important;height:720px!important;max-width:none;transform:none';c.fillStyle='#8a5a9a';c.fillRect(0,0,1280,720);
  [[.1,0],[.55,.62],[1,1]].forEach(([g,m],i)=>{c.save();c.translate(165+i*300,330);c.scale(2.7,2.7);Devil.face(c,3+i,{eyes:1,more:m,grin:g,look:[.2,.4],mad:[.35,.7,1][i],lit:.8,halo:0});c.restore()});Devil.hand(c,1080,270,150,1,.6,2);return 1})()`);
  await b.shot(process.argv[2]); console.log(b.errors.slice(0, 3)); } finally { await b.close(); } })().catch(e => { console.error(String(e)); process.exit(1); });
