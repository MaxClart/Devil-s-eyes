'use strict';
// Draws her portrait: alone, and with wings, halo and red eye. node tests/portrait.js out.png
const { launch } = require('./cdp');
(async () => { const b = await launch({ w: 1600, h: 900 }); try { await new Promise(r=>setTimeout(r,1500)); await b.eval(`(()=>{window.MANUAL=1;const v=document.createElement('canvas');v.width=1600;v.height=900;v.style.cssText='position:fixed;left:0;top:0;width:1600px;height:900px;transform:none;z-index:99';document.body.appendChild(v);const c=v.getContext('2d');c.fillStyle='#3a344c';c.fillRect(0,0,1600,900);Portrait.draw(c,800,0,.8,1);if(Portrait.img)c.drawImage(Portrait.img,0,0,800,896);})()`); await b.shot(process.argv[2]); console.log(b.errors.join('\n') || 'ok'); } finally { await b.close(); } })();
