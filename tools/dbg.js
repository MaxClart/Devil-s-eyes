const K=require('./gen_kingdom.js');const {check}=require('./ksim.js');
let n=0;
for(const rm of K.rooms){const G=K.built.get(rm.id);const w=rm.w,y=rm.h-3;
 for(let x=8;x<w-20;x++){ if(!G.free(x,y-5,9,5))continue; let ok=true;for(let i=0;i<9;i++)if(G.g[y*w+x+i]!==1)ok=false; if(!ok)continue;
  const save=G.g.slice();G.put(x,y-5,9,1,1);G.put(x+8,y-4,1,4,1);G.put(x,y-4,2,4,6);
  const def={w,h:rm.h,X:Object.fromEntries(rm.doors.map(d=>[d.k,[d.side,d.p,'x.y',...(d.land||[])]])),...K.serialize(G)};
  const c=check(def,[],[[x+4,y,'ch']]);console.log(rm.id,x,c.ok,c.problems.slice(0,2));G.g=save;if(++n>4)process.exit();break;}
}
