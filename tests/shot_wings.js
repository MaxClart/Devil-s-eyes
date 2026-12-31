'use strict';
// Contact sheet of the Angel's wings: open, strike, weakened, folding, player size.
const { launch } = require('./cdp.js');
(async () => {
  const b = await launch({});
  await b.eval(`window.MANUAL=1; G.opts.music=0;`);
  const sheet = async (defs, f) => { await b.eval(`(()=>{const c=X2D; c.setTransform(VS,0,0,VS,0,0); c.fillStyle='#2a1038'; c.fillRect(0,0,VW,VH);
   for(const d of ${JSON.stringify(defs)}){ c.save(); c.translate(d.x,d.y); c.scale(d.s,d.s); figure(c, k=>Angel.draw(k,{t:1,...d.o}), {w:420,up:480,down:120,rim:'#d8a0ff',line:'#0d0416',shade:'rgb(20,6,40)',depth:5}); c.restore(); } })()`); await b.shot('tests/out/' + f); };
  await sheet([{ x: 640, y: 640, s: 1.5, o: { wing: 1 } }], 'wings_open.png');
  await sheet([{ x: 240, y: 340, s: .75, o: { wing: .85, flap: .7 } }, { x: 660, y: 340, s: .75, o: { wing: .85, flap: -.7 } }, { x: 1060, y: 340, s: .75, o: { wing: .85, decay: 1 } }, { x: 240, y: 690, s: .75, o: { wing: 1, wa: 1.6, wingFront: true, lean: .18 } }, { x: 660, y: 690, s: .75, o: { wing: .2, wa: 2, wingFront: true, kn: 1 } }, { x: 1060, y: 690, s: .45, o: { wing: .35 } }], 'wings_poses.png');
  await sheet([{ x: 250, y: 700, s: 2.3, o: { wing: 0 } }, { x: 560, y: 640, s: 2, o: { wing: 0, air: 1 } }, { x: 930, y: 1660, s: 6, o: { wing: 0 } }], 'body.png');
  console.log('ms/frame', await b.eval(`(()=>{const t=performance.now();for(let i=0;i<60;i++)figure(X2D,k=>Angel.draw(k,{t:i,wing:1}),{w:420,up:480,down:120,rim:'#d8a0ff',line:'#0d0416',shade:'rgb(20,6,40)',depth:5});X2D.getImageData(0,0,1,1);return (performance.now()-t)/60})()`));
  console.log(b.errors); await b.close();
})();
