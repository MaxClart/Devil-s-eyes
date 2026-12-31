'use strict';
// Sheets of any creature, boss or person in its own poses. node tests/sheet.js outdir name[,name...] [zoom] [t]   (ROOT=other copy of the game to draw from)
// Poses are read from the creature's behaviour. name:pose1/pose2 picks poses, npc.wick draws a person, victim.cart a victim.
const path = require('path'), fs = require('fs'), ROOT = process.env.ROOT || path.join(__dirname, '..'), { launch } = require(path.join(ROOT, 'tests', 'cdp'));
const [out, names, zoom, t0] = process.argv.slice(2);
const HOME = { sewn: 'keep', doorman: 'town', snuffer: 'town', bough: 'weald', hart: 'weald', seamstress: 'weald', bridesmaid: 'weald', cantor: 'cathedral', drowner: 'cathedral', lamprey: 'cathedral', pourman: 'foundry', tongs: 'foundry', nailswarm: 'foundry', molar: 'depths', uvula: 'depths', optic: 'depths', courtier: 'castle', candlebearer: 'castle', chandelier: 'castle', mourner: 'lycoris', echo: 'lycoris', lilyspider: 'lycoris', angel: 'lycoris', osmund: 'keep', maelis: 'weald', thalassa: 'cathedral', vulcar: 'foundry', unborn: 'depths', ysolde: 'castle' };
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await launch({ w: 1600, h: 900 });
  try {
    await b.eval(`(()=>{ window.MANUAL=1; Save.slot=1; G.state='play'; G.time=3.3; if(!G.room) G.room={b:'black',id:'m1'}; G.foes=G.foes||[]; G.things=G.things||[]; G.shots=G.shots||[]; G.hero=G.hero||new Hero(); const cv=document.createElement('canvas'); cv.width=1600; cv.height=900; cv.id='ms'; cv.style.cssText='position:fixed;left:0;top:0;width:1600px;height:900px;transform:none;z-index:99'; document.body.appendChild(cv); })()`);
    await Promise.resolve(); const err = [];
    for (const item of names.split(',')) {
      const [n, ps] = item.split(':');
      const e = await b.eval(`(()=>{ const n=${JSON.stringify(n)}, ask=${JSON.stringify(ps ? ps.split('/') : null)}, home=${JSON.stringify(HOME)}, cv=document.getElementById('ms'), c=cv.getContext('2d'), sp=SPEC[n]; let msg='';
        G.room={...G.room,b:BIOME[home[n]]?home[n]:BIOME.black?'black':'crypt'}; c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; const g=c.createLinearGradient(0,0,0,900); g.addColorStop(0,'#2c2a36'); g.addColorStop(.5,'#5a5668'); g.addColorStop(.5,'#2c2a36'); g.addColorStop(1,'#5a5668'); c.fillStyle=g; c.fillRect(0,0,1600,900);
        let P=ask; if(!P&&sp){ const src=String(sp.ai); P=['walk']; for(const m of src.matchAll(/mode\\('(\\w+)'|f\\.m ?= ?'(\\w+)'/g)) { const k=m[1]||m[2]; if(!P.includes(k)) P.push(k); } P=P.slice(0,8); while(P.length<5) P.push('walk'); } if(!P) P=['a','b'];
        const cols=P.length>4?4:P.length, rows=Math.ceil(P.length/cols), W=1600/cols, H=900/rows, h0=sp?sp.h:110, w0=sp?sp.w:60, z=${zoom ? +zoom : 0}||Math.min(H/(h0*1.5+30),W/(w0*2+90)), old=RS; RS=z;
        P.forEach((p,i)=>{ const X=(i%cols+.5)*W, Y=(Math.floor(i/cols)+.86)*H; c.save(); c.beginPath(); c.rect((i%cols)*W,Math.floor(i/cols)*H,W,H); c.clip(); c.translate(X,Y); c.scale(z,z); c.strokeStyle='rgba(0,0,0,.4)'; c.beginPath(); c.moveTo(-400,.5); c.lineTo(400,.5); c.stroke();
          try { if(n.startsWith('npc.')) drawNPC(c,n.slice(4),1.3+i*.7,1); else if(n.startsWith('victim.')) { const v=makeThing('victim',0,0,n.slice(7),'x'); if(v&&v.draw) v.draw(c); }
          else { const h=G.hero; h.x=220; h.y=0; const wind=/^w/.test(p)&&p!=='walk', f=Object.assign(Object.create(Foe.prototype),{type:n,s:sp,w:sp.w,h:sp.h,x:0,y:0,vx:p==='walk'?80:0,vy:0,dir:1,m:p,q:wind?.9:.5,t:${t0 ? +t0 : 1.3}+i*.17,phase:1,isBoss:!!BOSSES[n],col:sp.col,kick:0,flash:0,hp:1,max:1,ground:true,anchorY:-sp.h-60,ax:0,ceilY:-sp.h,u:/atk|hold|reach|grab|sink/.test(p)?1:0}); f.draw(c); } } catch(e){ msg+=p+': '+e.stack.slice(0,300)+'\\n'; }
          c.restore(); c.fillStyle='#fff'; c.font='15px sans-serif'; c.fillText(n+' '+p,(i%cols)*W+8,Math.floor(i/cols)*H+18); }); RS=old; return msg; })()`);
      if (e) err.push(n + ' ' + e); await b.shot(path.join(out, n + '.jpg'));
    }
    if (err.length || b.errors.length) console.log('ERRORS', err.join('\n'), b.errors.slice(0, 8).join('\n'));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
