const { launch } = require('./cdp.js');
(async () => {
  const b = await launch({}); await b.eval('localStorage.clear(); location.hash="#lycoris"; location.reload(); 1'); await new Promise(r => setTimeout(r, 2500));
  console.log(await b.eval('JSON.stringify({slot:window.LYC_SAVE_SLOT, has:[1,2,3].map(n=>Save.has(n))})'));
  await b.eval(`(()=>{window.MANUAL=1;G.opts.music=0;Save.slot=window.LYC_SAVE_SLOT;const d=Save.read();G.flags=d.flags;G.visited=d.visited;G.dead={};G.stain=null;G.shrine=d.shrine;const h=G.hero=new Hero();h.ab=d.ab;h.maxhp=h.hp=d.maxhp;h.weapon=d.weapon;loadRoom(d.shrine.room);h.x=d.shrine.x;h.y=d.shrine.y;G.state='play';begin('move');for(let i=0;i<30;i++)update(1/60);draw(1/60);})()`);
  await b.shot('screenshots/lycoris/save_loaded_shrine.png');
  await b.eval(`(()=>{for(const id of ['ly1','ly2','ly3','ly4','ly5','k2'])G.visited[id]=1; G.state='map'; if(window.Map2)0; })()`);
  console.log(b.errors); await b.close(); process.exit(0);
})();
