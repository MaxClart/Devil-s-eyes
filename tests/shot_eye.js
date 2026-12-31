'use strict';
const { launch, sleep } = require('./cdp'), path = require('path');
(async () => {
  const b = await launch({ w: +process.env.W||1280, h: +process.env.H||720 });
  const pts = [[1200, 100, 'a'], [200, 650, 'b'], [640, 300, 'c']];
  for (const [x, y, n] of pts) {
    await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await sleep(2600);
    await b.shot(path.join(__dirname, 'out', 'eye'+(process.env.W||'')+'_' + n + '.png'));
  }
  const ms = await b.eval(`(()=>{const c=document.querySelector('canvas').getContext('2d');const t=performance.now();for(let i=0;i<20;i++)TitleArt.draw(c,G.time+i*.016);return (performance.now()-t)/20})()`);
  console.log('ms/frame', ms, 'errors', b.errors); await b.close();
})();
