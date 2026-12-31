const fs=require('fs'),{launch}=require('./cdp.js');
(async()=>{const b=await launch({});try{
await b.eval(`window.MANUAL=1;G.opts.music=0;Save.wipe();G.flags={};G.visited={};G.dead={};const h=G.hero=new Hero();h.ab={gaze:1,awake:1};h.maxhp=9;h.hp=9;loadRoom('ly4');G.shrine={room:'ly4',x:240,y:(G.room.h-3)*T};G.state='play';begin('move');1`);
await b.sleep(1500);
await b.eval(`(()=>{const c=X2D;c.setTransform(VS,0,0,VS,0,0);c.fillStyle='#d8d0d8';c.fillRect(0,0,1280,720);
const h=G.hero;h.x=0;h.y=0;h.dir=1;
c.save();c.translate(300,640);c.scale(5,5);h.draw(c);c.restore();
c.save();c.translate(760,360);c.scale(4.2,4.2);AN.head(c,{eye:1,mood:'sad',t:1,tear:1,iris:['#3a0614','#c01844','#ffa6b4'],eyes:1.08,blush:.8});c.restore();
c.save();c.translate(1100,200);c.scale(1.5,1.5);Devil.face(c,3,{eyes:1,more:1,grin:.9,look:[-.5,.3],lit:.7,halo:1});c.restore();return 1})()`);
const r=await b.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('tests/out/wake/probe.png',Buffer.from(r.data,'base64'));console.log(b.errors.slice(0,4))}finally{await b.close()}})();
