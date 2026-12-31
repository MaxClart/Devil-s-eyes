// full angel fight + switch + move set. node show.js sim   |  node show.js rec outdir from to   (picture numbers, 30 a second). Seeded, so several copies can each record a stretch
const fs=require('fs'),{launch}=require("./cdp");const [,,mode,out,A,B]=process.argv;
function inPage(seed,q){let s=seed;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};Math.random=R;window.MANUAL=1;G.opts.music=0;
 let d=0;window.pic=()=>{const k=s;s=(977+d++*7919)>>>0;draw(1/30);s=k};
 const tick=keys=>{In.keys={};for(const a of keys)In.keys[BIND[a][0]]=1;update(1/60)};
 Save.slot=3;Save.wipe();G.flags={met_osmund:1};G.visited={};G.dead={};G.stain=null;G.trans=null;G.later=null;G.time=0;const h=G.hero=new Hero();h.ab={gaze:1,crescent:1,step:1,wings:1,grip:1,awake:1};h.maxhp=9;h.hp=9;h.weapon=+(q||2);loadRoom('ly4');G.shrine={room:'ly4',x:240,y:(G.room.h-3)*T};G.state='play';h.x=1000;h.y=(G.room.h-3)*T;G.god=1;for(let i=0;i<30;i++)tick([]);G.banner=null;G.fade=0;
 const cap=document.createElement('div');cap.style.cssText='position:fixed;left:0;right:0;bottom:7%;text-align:center;font:600 30px Georgia,serif;letter-spacing:3px;color:#fff;text-shadow:0 0 12px #8a3bd0,0 2px 6px #000,0 0 3px #000;z-index:99;pointer-events:none';document.body.appendChild(cap);
 let n=0,ph='intro',t=0,st=0,air=0,log=[];window.L=log;const to=p=>{ph=p;t=0;log.push([p,Math.round(n/2)])};let seenBoss=0;
 const foe=()=>{const H=G.hero;G.foes=G.foes.filter(f=>!f.dead);if(G.foes.length<1){const f=new Foe('bloomward',H.x+170,(G.room.h-3)*T);G.foes.push(f)}const f=G.foes[0];f.hp=f.max=9999;return f};
 // name, ticks, keys(t)
 const S=[['Petal combo, four strikes',130,t=>t%14<3?['light']:[]],['Slam: the marks bloom and burst',80,t=>t>6&&t<10?['heavy']:[]],['Upward cut',60,t=>t<20?(t<8?['up','light']:['up']):[]],
  ['Homing petals',100,t=>t>4&&t<9?['special']:[]],['Rising Bloom',120,t=>t>2&&t<14?(t>5&&t<10?['up','special']:['up']):[]],
  ['Charged strike',110,t=>t<62?['heavy']:[]],['Dash strike',70,t=>t<6?['right','dodge']:t>9&&t<14?['right','light']:[]],
  ['Double flap and glide',190,t=>(t<14||t>26&&t<150)?['jump','left']:['left']],['Air cuts',95,t=>t<18?['jump']:t%16<3?['light','right']:['right']],
  ['Air dash',85,t=>t<16||t>24&&t<34?['jump']:t>44&&t<49?['right','dodge']:['right']],['Plunge',120,t=>t<16||t>24&&t<38?['jump']:t>48&&t<62?(t>51&&t<57?['down','special']:['down']):[]],
  ['Healing',110,t=>t<100?['heal']:[]],['And back to the girl',100,t=>t>10&&t<14?['switch']:[]]];
 window.step=()=>{n++;t++;const H=G.hero,b=G.boss;let k=[];
  if(ph==='intro'){if(b&&!G.scene&&G.state==='play'){to('fight')}else k=G.dlg?(t%95<3?['jump']:[]):G.scene||t<20?[]:['right']}
  if(ph==='fight'){const f=b||G.foes.find(f=>f.isBoss);if(G.scene||G.dlg||!f||f.dead||f.hp<=0){to('fall')}else{const dx=f.x-H.x,dy=f.y-H.y,D=Math.abs(dx);if(H.blood!==undefined&&H.blood<40)H.blood=Math.min(100,H.blood+.12);
    // a duel: rush in and strike, then make room so she can answer; step through her when a blow is coming
    const C=t%330,W=G.room.w*T,in_=C<135||f.m==='stunned'||f.m==='rest',wind=/^w[A-Z]/.test(f.m||'')&&(f.q||0)>.62,air=dy<-120;
    if(in_){if(D>100)k.push(dx>0?'right':'left');else if(Math.sign(dx)!==H.dir)k.push(dx>0?'right':'left');if(air&&t%64<16)k.push('jump');if(air&&t%64>26&&t%64<42)k.push('jump');if(D<185){if(C<100||f.m==='stunned'){if(t%20<3)k.push(...(dy<-150?['up','light']:['light']))}else if(C<132)k.push('heavy')}}
    else{let a=dx>0?'left':'right';if(H.x<420)a='right';if(H.x>W-420)a='left';if(D<330)k.push(a);else if(Math.sign(dx)!==H.dir&&t%10<2)k.push(dx>0?'right':'left');if(C===230||C===231)k.push('special');if(t%120<14&&D<260)k.push('jump')}
    if(wind&&D<300&&t-(window.ld||0)>50){window.ld=t;k.push('dodge')}}}
  if(ph==='fall'){k=G.dlg?(t%95<3?['jump']:[]):[];if(!G.scene&&!G.dlg&&G.state==='play'&&!G.trans&&G.flags.angel&&!H.auto&&t>120)to('ready');else if(G.state!=='play'&&t%95<3)k=['jump']}
  if(ph==='ready'){if(t===1){cap.textContent=G.flags.form==='angel'?'Now you play as the Lycoris Angel':'Lycoris Angel unlocked';H.vx=0}if(t===70&&G.flags.form!=='angel')k=['switch'];if(t>70&&t<74&&G.flags.form!=='angel')k=['switch'];if(t===80)cap.textContent='Switch to the Lycoris Angel';if(t>170){st=0;to('move 0')}}
  if(ph.startsWith('move')){const m=S[st];if(t===1){cap.textContent=m[0];H.hp=st===11?4:9;H.blood=100;const W=G.room.w*T;if(st===7&&H.x<900||st!==7&&(H.x>W-700||H.x<500))H.x=W/2;if(st<11){const f=foe();f.x=H.x+(st===7?600:st===6||st===9?330:st===3||st===4?300:120);f.y=(G.room.h-3)*T}else G.foes=[];H.dir=1}
    const f=G.foes[0];if(f&&st<11){f.hp=9999}k=m[2](t);if(t>=m[1]){st++;if(st>=S.length){cap.textContent='';to('end')}else to('move '+st)}}
  if(!ph.startsWith('move')&&ph!=='ready'&&cap.textContent)cap.textContent='';
  tick(k);if(ph.startsWith('move')&&G.foes[0]&&st<11){G.foes[0].bloomAt=G.foes[0].bloomAt}return ph==='end'&&t>50};
 const M_={};{const s0=window.step;window.step=()=>{const r=s0(),f=G.boss;if(f&&f.m!==M_.l){M_.l=f.m;M_[f.m]=(M_[f.m]||0)+1}return r}}window.mv=()=>JSON.stringify(M_);window.info=()=>JSON.stringify({pic:n/2,ph,t,x:Math.round(H0().x),hp:G.boss&&Math.round(G.boss.hp),st:G.state,sc:!!G.scene,dlg:!!G.dlg,form:G.flags.form,f:G.foes.map(f=>f.type)});const H0=()=>G.hero;}
(async()=>{const b=await launch({w:1280,h:720});try{await b.sleep(2500);await b.eval(`(${inPage})(${process.env.SEED||4242},${process.env.WEAPON||2})`);
 if(mode==='sim'){const t0=Date.now();let end=0;while(!end&&Date.now()-t0<70000){end=await b.eval('(()=>{for(let i=0;i<600;i++)if(step())return 1;return 0})()');console.log(await b.eval('info()'))}console.log(await b.eval('mv()'));console.log(await b.eval('JSON.stringify(L)'),b.errors.slice(0,3))}
 else{fs.mkdirSync(out,{recursive:true});await b.eval(`for(let i=0;i<${Math.max(0,A-300)*2};i++)step();1`);for(let j=Math.max(0,A-300);j<+A;j+=20)await b.eval("for(let q=0;q<20;q++){step();step();pic()}1");console.log('at',await b.eval('info()'));const t0=Date.now();for(let i=+A;i<+B;i++){await b.eval('step();step();pic();1');let r;for(let q=0;!r;q++)try{r=await b.send('Page.captureScreenshot',{format:'jpeg',quality:88,optimizeForSpeed:true})}catch(e){if(q>8)throw e;await b.sleep(700)}fs.writeFileSync(out+'/'+String(i).padStart(5,'0')+'.jpg',Buffer.from(r.data,'base64'));if(process.env.STOPAT&&Date.now()-t0>process.env.STOPAT)break}console.log('done',A,B,Date.now()-t0,await b.eval('info()'),b.errors.slice(0,3))}}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
