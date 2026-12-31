'use strict';
const { launch } = require('./cdp.js');
(async () => {
  const b = await launch({});
  await b.eval(`window.MANUAL=1; G.opts.music=0;`);
  await b.eval(`(()=>{const c=X2D; c.setTransform(VS,0,0,VS,0,0); c.fillStyle='#2a1038'; c.fillRect(0,0,VW,VH);
   const defs=[{x:200,o:{wing:0,showWing:1}},{x:520,o:{wing:1,flap:0}},{x:860,o:{wing:.6,decay:.8,lean:.1}},{x:1120,o:{wing:0,kn:1,eye:0}}];
   for(const d of defs){ c.save(); c.translate(d.x,700); c.scale(1.15,1.15); figure(c, k=>Angel.draw(k,{t:1,...d.o}), {w:380,up:380,down:60,rim:'#d8a0ff',line:'#0d0416',shade:'rgb(20,6,40)',depth:5}); c.restore(); }
  })()`);
  await b.shot('tests/out/angel.png'); console.log(b.errors); await b.close();
})();
