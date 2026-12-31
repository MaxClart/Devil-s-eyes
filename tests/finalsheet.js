'use strict';
// Auren's final form in her poses: node tests/finalsheet.js out.jpg [scale]
const { launch } = require('./cdp.js'), fs = require('fs'); (async () => { const b = await launch({ w: 1720, h: 960 }); try { await b.sleep(1500);
  await b.eval(`(()=>{window.MANUAL=1;const cv=document.createElement('canvas');cv.width=1720;cv.height=960;const c=cv.getContext('2d');c.fillStyle=lg(c,0,0,0,960,'#5a3a86','#9a6ab0');c.fillRect(0,0,1720,960);const k=${process.argv[3] || 1.5};
  const L=[{scythe:true},{scythe:true,arm:1,beat:.8,lean:.1},{lean:.3,sway:20,wings:.4,scythe:true},{air:1,beat:-.8,arm:1,fly:1},{air:-1,beat:.6,fly:1,sway:-14},{wings:0,eyes:0,head:.2},{crouch:.8,wings:.3,hand2:[30,-50]},{dir:-1,wings:1}];
  L.forEach((o,i)=>{c.save();c.translate(215+(i%4)*430,440+(i>>2)*480);c.scale(k,k);AurenFinal.draw(c,3+i*.7,o);c.restore();});document.body.replaceChildren(cv);cv.style.cssText='position:fixed;left:0;top:0;width:1720px!important;height:960px!important;max-width:none;transform:none';return 1})()`);
  await b.shot(process.argv[2]); console.log(b.errors.slice(0, 3)); } finally { await b.close(); } })().catch(e => { console.error(String(e)); process.exit(1); });
