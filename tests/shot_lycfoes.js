'use strict';
// Contact sheet of the Lycoris enemies in each pose, drawn through the real Foe pipeline.
const { launch } = require('./cdp.js');
(async () => {
  const b = await launch({}); await b.eval(`window.MANUAL=1; G.opts.music=0; Save.wipe(); G.flags={}; G.hero=new Hero(); loadRoom('ly2');`);
  await b.eval(`(()=>{const c=X2D; c.setTransform(VS,0,0,VS,0,0); c.fillStyle='#4a2060'; c.fillRect(0,0,VW,VH);
   const L=[['bloomward','walk',.5,130,330],['bloomward','sing',.9,370,330],['bloomward','wind',.95,610,330],['bloomward','atk',.6,820,330],['bloomward','atk2',.6,1080,330],['petalwisp','fly',0,120,640],['petalwisp','wind',.9,330,640],['petalwisp','atk',.5,520,640],['gravebloom','idle',0,730,650],['gravebloom','wind',.95,940,650],['gravebloom','sing',.25,1150,650]];
   for(const [k,m,q,x,y] of L){const f=new Foe(k,0,0);f.m=m;f.q=q;f.dir=1;f.t=2.2;f.x=x/1.5;f.y=y/1.5;c.save();c.scale(1.5,1.5);f.draw(c);c.restore();}})()`);
  await b.shot('tests/out/lycfoes.png'); console.log(b.errors); await b.close();
})();
