'use strict';
// Model sheets: draws characters in many poses, large, for looking at. node tests/models.js <set|all> [outdir]
const { launch } = require('./cdp'), path = require('path'), fs = require('fs');
const out = process.argv[3] || path.join(__dirname, 'out', 'models'), want = (process.argv[2] || 'all').split(',');
const SETS = {
  // [name, zoom, cell width, cell height, floor (fraction), poses]
  hero: { z: 2.7, w: 400, h: 450, fl: .84, hero: 1, p: ['idle', 'run', 'run2', 'jump', 'fall', 'dodge', 'charge', 'sit'] },
  heroatk: { z: 2.0, w: 400, h: 450, fl: .76, hero: 1, p: ['l1:.03', 'l1:.12', 'l1:.3', 'l2:.12', 'l3:.2', 'l4:.14', 'l4:.4', 'down:.2'] },
  hero1: { z: 6, w: 800, h: 900, fl: .92, hero: 1, p: ['idle', 'run'] },
  hero2: { z: 2.7, w: 400, h: 450, fl: .84, hero: 1, p: ['wall', 'heal', 'hurt', 'dead', 'wake', 'up:.2', 'heavy:.3', 'storm:.3'] },
  scythe: { z: 6, w: 1600, h: 900, fl: .4, sc: 1, p: ['x'] },
};
const F = (k, z, w, h, p, o = {}) => SETS[k] = { z, w, h, fl: .88, foe: k, p, ...o };
const pair = 1; const small = ['walk:.2', 'walk:.6', 'wind:.9', 'atk:.5'];
for (const k of ['wraith', 'hound', 'moth', 'slag', 'eyeling', 'crawl']) F(k, 3.6, 400, 450, small);
for (const k of ['rose', 'choir', 'bell', 'smith', 'knight', 'seraph']) F(k, 2.6, 400, 450, k === 'rose' ? ['idle:.2', 'wind:.9', 'atk:.5', 'rest:.5'] : k === 'smith' || k === 'knight' ? ['walk:.2', 'wind:.9', 'atk:.6', 'atk2:.6'] : small);
F('maelis', 1.85, 533, 450, ['walk:.2', 'wLunge:.9', 'lunge:.5', 'fan:.5', 'stun:.5', 'hang:.5']);
F('osmund', 1.7, 533, 450, ['walk:.2', 'wSweep:.9', 'sweep:.5', 'wSlam:.9', 'slam:.5', 'stun:.5']);
for (const k of ['sewn', 'courtier', 'bridesmaid', 'seamstress', 'doorman', 'gleaner', 'strider', 'hart', 'cantor', 'tongs', 'flensman', 'muzzle', 'candlebearer', 'mourner', 'echo', 'pourman', 'drowner', 'lamprey', 'snuffer', 'churn', 'chandelier', 'wallmaw', 'nurseling', 'kite', 'bough', 'sewnhalf', 'nailswarm', 'molar', 'uvula', 'optic', 'lilyspider']) F(k, 2.2, 400, 450, small);
F('thalassa', 1.7, 533, 450, ['walk:.2', 'wSing:.9', 'sing:.5', 'wDive:.8', 'dive:.5', 'stun:.5']);
F('vulcar', 1.7, 533, 450, ['walk:.2', 'wSlam:.95', 'slam:.5', 'sweep:.6', 'open:.5', 'charge:.5']);
F('unborn', 1.7, 533, 450, ['walk:.2', 'aim:.9', 'fire:.5', 'squint:.5', 'roll:.5', 'stunned:.5'], { fl: .74 });
F('ysolde', 1.9, 533, 450, ['walk:.2', 'w1:.95', 's1:.6', 'thrust:.5', 'raise:.5', 'kneel:.9'], { ph: 2 });
SETS.foesA = { z: 3.3, w: 400, h: 450, fl: .88, multi: 1, p: [...['wraith','hound'].flatMap(k => small.map(m => k + '/' + m))] }; SETS.foesB = { ...SETS.foesA, p: ['moth','slag'].flatMap(k => small.map(m => k + '/' + m)) }; SETS.foesC = { ...SETS.foesA, p: ['eyeling','crawl'].flatMap(k => small.map(m => k + '/' + m)) }; SETS.foesD = { ...SETS.foesA, z: 2.7, p: ['rose','choir'].flatMap(k => ['walk:.2','wind:.9','atk:.5','rest:.5'].map(m => k + '/' + m)) }; SETS.foesE = { ...SETS.foesD, z: 2.3, p: ['bell','smith'].flatMap(k => ['walk:.2','wind:.9','atk:.6','rest:.5'].map(m => k + '/' + m)) }; SETS.foesF = { ...SETS.foesD, z: 2.4, p: ['knight','seraph'].flatMap(k => ['walk:.2','wind:.9','atk:.6','rest:.5'].map(m => k + '/' + m)) };
SETS.folk = { z: 2.8, w: 400, h: 450, fl: .9, npc: 1, p: ['wick', 'halewyn', 'nib', 'bram', 'bramforge', 'wick2', 'corvin', 'halewyn'] };
SETS.things = { z: 2.6, w: 400, h: 450, fl: .88, thing: 1, p: ['shrine', 'tablet', 'tears', 'lever', 'vessel', 'gate', 'relics', 'shrine'] };
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await launch({ w: 1600, h: 900 });
  try {
    await b.eval(`(async()=>{ window.MANUAL=1; Save.slot=1; G.state='play'; G.time=3.3; if(!G.room) G.room={b:'crypt',id:'c1'}; G.hero=G.hero||new Hero(); const cv=document.createElement('canvas'); cv.width=1600; cv.height=900; cv.id='ms'; cv.style.cssText='position:fixed;left:0;top:0;width:1600px;height:900px;transform:none;z-index:99'; document.body.appendChild(cv); })()`);
    for (const k of Object.keys(SETS)) {
      if (!want.includes('all') && !want.includes(k)) continue; const S = SETS[k];
      await b.eval(`(()=>{ const S=${JSON.stringify(S)}, k=${JSON.stringify(k)}, cv=document.getElementById('ms'), c=cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; const bio=S.b||({hound:'weald',rose:'weald',moth:'weald',maelis:'weald',choir:'cathedral',bell:'cathedral',thalassa:'cathedral',smith:'foundry',slag:'foundry',vulcar:'foundry',eyeling:'depths',crawl:'depths',unborn:'depths',knight:'throne',seraph:'throne',ysolde:'throne'})[k]||'crypt'; G.room={...G.room,b:BIOME[bio]?bio:'crypt'};
        const g=c.createLinearGradient(0,0,0,900); g.addColorStop(0,'#39344e'); g.addColorStop(.5,'#55506e'); g.addColorStop(.5,'#39344e'); g.addColorStop(1,'#55506e'); c.fillStyle=g; c.fillRect(0,0,1600,900); const old=RS; RS=S.z; const cols=Math.floor(1600/S.w);
        S.p.forEach((ps,i)=>{ let [m,q]=ps.split(':'), X=(i%cols+.5)*S.w, Y=(Math.floor(i/cols)+S.fl)*S.h; c.save(); c.beginPath(); c.rect((i%cols)*S.w,Math.floor(i/cols)*S.h,S.w,S.h); c.clip(); c.translate(X,Y); c.scale(S.z,S.z); c.strokeStyle='rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(-300,.5); c.lineTo(300,.5); c.stroke();
          if(S.hero){ const h=new Hero(); G.hero=h; h.ground=!['jump','fall','dodge','down'].includes(m)||m==='dodge'; h.look=[.3,0]; h.x=0;h.y=0;h.snapCloth(); if(MOVES[m]){h.state='atk';h.mv=MOVES[m];h.mid=m;} else if(['dodge','charge','sit','wall','heal','hurt','dead','wake'].includes(m)) h.state=m; if(m.startsWith('run')) h.vx=335; if(m==='jump') h.vy=-500; if(m==='fall') h.vy=500; if(m==='run2') h.run=.3; h.lst=-1; const vx=h.vx, sn=Snd.s; Snd.s=()=>{}; const tt=q?+q:1.2; for(let n=0;n<110;n++){ h.t=MOVES[m]?Math.max(0,tt-(109-n)/60):Math.min(tt,n/60); G.time+=1/60; h.animate(1/60); if(vx) {h.x+=vx/60;} if(h.vy&&!h.ground) h.y+=h.vy/60; h.cloth(1/60);} Snd.s=sn; c.translate(-h.x,-h.y); h.draw(c); }
          else if(S.sc){ drawScythe(c,-20,-10,0,1,0); }
          else if(S.foe||S.multi){ let foe=S.foe; if(S.multi){ [foe,m]=m.split('/'); G.room={...G.room,b:({hound:'weald',rose:'weald',moth:'weald',choir:'cathedral',bell:'cathedral',smith:'foundry',slag:'foundry',eyeling:'depths',crawl:'depths',knight:'throne',seraph:'throne'})[foe]||'crypt'}; if(!BIOME[G.room.b]) G.room.b='crypt'; } const sp=SPEC[foe], h=G.hero; h.x=200;h.y=0; const f=Object.assign(Object.create(Foe.prototype),{type:foe,s:sp,w:sp.w,h:sp.h,x:0,y:0,vx:m==='walk'?80:0,vy:0,dir:1,m,q:+q||0,t:1.3+i*.17,phase:S.ph&&i%2?2:1,isBoss:!!BOSSES[foe],col:sp.col,kick:0,flash:0,hp:1,max:1}); f.draw(c); }
          else if(S.npc) drawNPC(c,m,1.3+i*.4,1);
          else if(m==='gate') ThingArt.gate(c,{k:1,x0:-20,x1:20,y0:-120},40,120); else if(m==='lever') ThingArt.lever(c,0,0,.0); else if(m==='tablet') ThingArt.tablet(c,0,0,true); else if(m==='vessel') ThingArt.vessel(c,0,-40); else if(m==='relics') Object.keys(RELIC).forEach((r,j)=>relicIcon(c,-45+(j%3)*45,-120+Math.floor(j/3)*50,19,r)); else ThingArt[m](c,0,0,1.5);
          c.restore(); c.fillStyle='#fff'; c.font='15px sans-serif'; c.fillText(k+' '+ps,(i%cols)*S.w+8,Math.floor(i/cols)*S.h+18); }); RS=old; })()`);
      await b.shot(path.join(out, k + '.png')); console.log(k);
    }
    if (b.errors.length) console.log('ERRORS', b.errors.slice(0, 8).join('\n'));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
