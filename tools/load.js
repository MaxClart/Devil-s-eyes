const {launch}=require('../tests/cdp.js');
(async()=>{const b=await launch({});await b.sleep(800);
console.log('state',await b.eval('G.state'),'rooms',await b.eval('Object.keys(ROOMS).length'));
const r=await b.eval(`(()=>{const out=[];window.NO_PAINT=1;G.hero=new Hero();for(const id of Object.keys(ROOMS)){try{loadRoom(id)}catch(e){out.push(id+': '+e.message)}}return out.slice(0,8)})()`);console.log('load errors',r);
console.log('errors',[...new Set(b.errors)].slice(0,6));await b.close();})();
