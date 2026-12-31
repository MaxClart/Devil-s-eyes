const { launch } = require(process.argv[2]+'/tests/cdp.js');
(async()=>{const b=await launch({});const S=process.argv[3];
console.log('errors at load',b.errors.slice(0,6));
const rooms=process.argv.slice(4);
await b.eval(`window.MANUAL=1;window.go=(r)=>{Save.write=()=>{};G.quiet=0;G.flags={met_osmund:1};G.visited={};G.dead={};G.trans=null;const h=G.hero=new Hero();h.ab={gaze:1,crescent:1,step:1,wings:1,grip:1};h.maxhp=9;h.hp=9;G.god=1;G.state='play';G.shrine={room:r,x:400,y:400};loadRoom(r);const e=Object.keys(ROOMS[r].X||{})[0];if(e)enterBy(r,e);const F=G.foes[0];if(F){h.x=Math.max(60,F.x-230);h.y=F.y}else{const o=G.things[0];if(o){h.x=o.x-60;h.y=o.y}}h.vx=0;snapCam();for(let i=0;i<8;i++)update(1/60);G.fade=0;G.trans=null;draw(1/60);return JSON.stringify({f:G.foes.map(f=>f.type),o:G.things.map(o=>o.t)})};1`);
for(const r of rooms){try{console.log(r,await b.eval(`go('${r}')`));await b.shot(S+'/out/p_'+r+'.jpg');}catch(e){console.log(r,'ERR',e.message.slice(0,300))}}
console.log(await b.eval(`JSON.stringify({n:Object.keys(ROOMS).length,b:Object.keys(BIOME).length})`));console.log('errs',[...new Set(b.errors)].slice(0,8));await b.close();process.exit(0)})();
