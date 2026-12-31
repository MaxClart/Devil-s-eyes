'use strict';
const { launch } = require('./cdp.js');
(async () => {
  const b = await launch({});
  await b.eval(`window.MANUAL=1; G.opts.music=0;`);
  await b.eval(`(()=>{const c=X2D; c.setTransform(VS,0,0,VS,0,0); c.fillStyle='#2a1038'; c.fillRect(0,0,VW,VH);
   c.save(); c.translate(380,700); c.scale(2.5,2.5); figure(c, k=>Angel.draw(k,{t:1,wing:0,brooch:'eye'}), {w:200,up:300,down:40,rim:'#d8a0ff',line:'#0d0416',shade:'rgb(20,6,40)',depth:5}); c.restore();
   c.save(); c.translate(950,700); c.scale(1.2,1.2); figure(c, k=>Angel.draw(k,{t:1,wing:.8,flap:.3,wingFront:0}), {w:420,up:400,down:40,rim:'#d8a0ff',line:'#0d0416',shade:'rgb(20,6,40)',depth:5}); c.restore();
  })()`);
  await b.shot('tests/out/angel2.png'); console.log(b.errors); await b.close();
})();
