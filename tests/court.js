'use strict';
// The Straw Court (idea 21): how it opens, its lessons, and that nothing done there counts; and pictures.
// node tests/court.js rules | look <folder>        SEG=men|parry|power|duel node tests/court.js film <folder>   (in the cloud: CHROME=/opt/pw-browsers/chromium FLAGS=--no-sandbox)
const fs = require('fs'), { launch } = require('./cdp.js');
(async () => {
  const part = process.argv[2] || 'rules', b = await launch({ w: 1280, h: 720 }); let bad = 0; const q = e => b.eval(e), ok = (c, s, v) => { console.log((c ? 'ok    ' : 'FAIL  ') + s + (c && !process.env.V ? '' : '  ' + JSON.stringify(v))); if (!c) bad++; };
  try {
    await b.sleep(1200); await q(`window.MANUAL=1;window.NO_PAINT=1;G.opts.music=0;
window.step=(n,keys=[])=>{for(let i=0;i<n;i++){In.keys={};for(const k of keys)In.keys[k]=1;update(1/60)}};window.key1=a=>BIND[a][0];
window.ALL={tc_loft:1,tc_crow:1,tc_hook:1};
window.setup=(room='tc',x=18,y=15,fl={},opt={})=>{Save.slot=3;Save.wipe();G.ord=null;Court.snap=null;G.room=null;G.dead={};G.visited={};G.trans=G.later=G.dlg=G.scene=null;G.flags=Object.assign({met_osmund:1,toldCamp:1,toldDebt:1,toldStolen:1,toldInj:1,told_veins:1,toldPact:1,toldDuel:1,toldBook:1,toldDrill:1,boss_osmund:1,boss_maelis:1,boss_vulcar:1,pw_osmund:1,pw_maelis:1,pw_vulcar:1,pw1:'osmund',pw2:'maelis',pw_fuse:1,duel:1,trial:'nightmare',skyNext:9e9,tc_seen:1},fl);
const h=G.hero=new Hero();h.maxhp=8;h.hp=8;h.maxblood=100;h.blood=60;h.weapon=1;h.ab={gaze:1,crescent:1,step:1,wings:1,grip:1,storm:1,parry:1};G.shrine={room:'b6',x:1300,y:680};if(room==='tc')G.flags=Object.assign(G.flags,{tc_opt:Object.assign({lesson:0,rhythm:1,blood:1},opt)});
G.state='play';loadRoom(room);h.x=(x+.5)*T;h.y=y*T;h.vx=h.vy=0;h.dir=1;h.to('move');h.safe=[h.x,h.y];h.snapCloth();snapCam();Duel.rest=0;In.clear();step(3);G.banner=null;return h};
window.D0=()=>G.foes.find(f=>f.court);1`);
    if (part === 'rules') {
      let r = await q(`(()=>{const o={};for(const k in Court.MEN){const [rm,x,y]=Court.MEN[k],h=setup(rm,x-1.4,y);h.inv=99;const G0=G.room;o[k]=[G0.at(x,y-1),G0.at(x,y),G0.at(x-1,y-1)];G.foes=[];let n=0;while(!G.flags['tc_'+k]&&n++<30){h.inv=9;step(1,[key1('light')]);step(22)}o[k].push(n<30,Court.men,JSON.parse(localStorage.getItem(Save.key())||'{"flags":{}}').flags['tc_'+k])}return o})()`);
      ok(Object.values(r).every(v => v[0] === 0 && [1, 2].includes(v[1]) && v[2] === 0 && v[3] && v[4] === 1 && v[5] === 1), 'the three straw men hang in the open and fall to the scythe', r);
      r = await q(`(()=>{const [rm,x,y]=Court.HATCH;let h=setup(rm,x,y);const e=G.things.find(o=>o.t==='courthatch'),o={wall:[G.room.at(x,y-1),G.room.at(x,y)],shut:e.prompt};step(2);o.near=G.near===e;e.use();o.said=G.state;G.state='play';G.dlg=null;G.flags.tc_loft=1;e.use();step(80);o.down=[G.room.id,G.state,h.x/T|0,h.y/T,G.room.at(h.x/T|0,h.y/T-1|0)];const s=G.things.find(o=>o.t==='courtladder');s.use();step(80);o.up=[G.room.id,h.x/T|0,h.y/T,G.region];return o})()`);
      ok(r.wall[0] === 0 && r.wall[1] === 1 && r.near && r.shut === 'look' && r.said === 'dialog' && r.down[0] === 'tc' && r.down[4] === 0 && r.up[0] === 'm3', 'the hatch is shut, opens with the first, leads down and up', r);
      r = await q(`(()=>{const h=setup('m3',41,23,ALL);h.hp=3;h.blood=20;h.tears=77;G.flags.inj={lame:1};G.flags.sky={moon:{l:50,T:300,t:9}};Pact.rest=20;Duel.rest=5;Save.write();const s0=localStorage.getItem(Save.key()),f0=JSON.stringify(G.flags);
        Court.down();step(80);const o={inj:Injuries.list.length,sky:Sky.any.length};h.hp=8;G.flags.pw1='vulcar';G.flags.memory=1;G.flags.pw_f_osmund_maelis_g=1;h.tears=5;h.worn=['x'];h.ab.storm=0;Save.write();const s1=localStorage.getItem(Save.key());const A=JSON.parse(s0),B=JSON.parse(s1);delete A.flags.sky;delete B.flags.sky;for(const k in B.flags)if(/^tc_/.test(k))delete B.flags[k];for(const k in A.flags)if(/^tc_/.test(k))delete A.flags[k];
        o.saved=['flags','tears','worn','ab'].map(k=>JSON.stringify(A[k])===JSON.stringify(B[k]));o.still=[G.flags.pw1,h.tears,G.flags.memory];Court.up();step(80);const f1=JSON.parse(JSON.stringify(G.flags)),f2=JSON.parse(f0);for(const f of[f1,f2])for(const k in f)if(/^(tc_|sky$|skyN)/.test(k))delete f[k];o.back=[h.hp,Math.round(h.blood),h.tears,JSON.stringify(f1)===JSON.stringify(f2),!!G.flags.sky.moon,h.worn.length,h.ab.storm,Math.round(Pact.rest),!!G.flags.inj];return o})()`);
      ok(r.inj === 0 && r.sky === 0 && r.saved.every(Boolean) && r.still.join() === 'vulcar,5,1' && r.back[0] === 3 && r.back[1] < 30 && r.back.slice(2).join() === '77,true,true,0,1,19,true', 'nothing counts: saved and given back as before', r);
      r = await q(`(()=>{const h=setup('tc',18,15,ALL,{lesson:1,rhythm:2,blood:0});h.hp=1;let low=9;for(let i=0;i<1500;i++){step(1);low=Math.min(low,h.hp);h.x=D0().x-90}return [h.state,low,G.room.id,h.hp,Court.blows.length]})()`);
      ok(r[0] !== 'dead' && r[1] >= 1 && r[2] === 'tc' && r[4] > 5, 'she cannot die there', r);
      r = await q(`(()=>{const o={};for(const [k,early] of [['perfect',.05],['plain',.14],['early',.3],['none',9],['late',-.08]]){const h=setup('tc',18,15,ALL,{lesson:1,rhythm:0});const f=D0();h.x=f.x-100;let n=0,p=0;while(n++<900&&!(Court.last&&G.time-Court.last.t>.25)){h.x=f.m==='atk'||f.m==='rest'?h.x:f.x-100;h.dir=1;const due=f.m==='wind'?(1-f.q)*1.05:f.m==='atk'?-f.q*.17:9;const go=!p&&due<=early&&due<8;if(go)p=1;step(1,go?[key1('parry')]:[])}o[k]=Court.last&&[Court.last.r,Court.last.at&&+Court.last.at.toFixed(3),h.hp]}return o})()`);
      ok(Object.entries(r).every(([k, v]) => v && v[0] === k), 'the line tells perfect, turned, too early, too late, none', r);
      r = await q(`(()=>{const h=setup('tc',21,15,ALL,{lesson:0,blood:1});const f=D0();h.x=f.x-70;for(let i=0;i<4;i++){step(1,[key1('light')]);step(16)}const o={n:Court.sum&&Court.sum.n,d:Court.sum&&Math.round(Court.sum.d),alive:!f.dead,hp:f.hp===f.max};step(200);h.x=f.x-300;h.blood=100;step(1,[key1('power')]);step(4);step(1,[key1('power')]);step(140);o.fuse=[Powers.last&&Powers.last.with,Court.sum&&Math.round(Court.sum.d)>0,Math.round(h.blood)];o.home=Math.abs(f.x-f.home[0])<30;return o})()`);
      ok(r.n >= 3 && r.d > 0 && r.alive && r.hp && r.fuse[0] === 'maelis' && r.fuse[2] === 100, 'blows and a fusion are counted, blood without end', r);
      r = await q(`(()=>{const h=setup('tc',18,15,ALL,{lesson:2,rhythm:1});const f=D0();let n=0,w=[];while(n++<2400&&w.length<2){if(!Duel.open)h.x=f.x-110,h.dir=1;let k=[];if(Duel.open){const o=Duel.open,b=o.L[o.i];if(b!==undefined&&o.t+1/60>=b&&window.lb!==b){window.lb=b;k=[key1('light')]}}else if(f.m==='wind'&&(1-f.q)*.74<=.085&&h.state==='move')k=[key1('light')];const l=Court.last;step(1,k);if(Court.last&&Court.last!==l&&/won|lost/.test(Court.last.r)){w.push(Court.last.r);window.lb=-1}}return [w,n,Math.round(f.x-f.home[0])]})()`);
      ok(r[0].length === 2 && r[0][0] === 'won', 'the blades lock on it, again and again', r);
      r = await q(`(()=>{const h=setup('tc',18,15,{...ALL,guard:1},{lesson:1,rhythm:0});const f=D0();let n=0;while(n++<900&&!Guard.open){h.x=f.x-100;h.dir=1;const due=f.m==='wind'?(1-f.q)*1.05:9;step(1,due<=.05&&h.state==='move'?[key1('parry')]:[])}const o={open:!!Guard.open};step(12);step(1,[key1('heavy')]);let big=0;for(let i=0;i<240;i++){step(1);if(Court.sum)big=Math.max(big,Court.sum.d)}const b=Court.blows.length;for(let i=0;i<500;i++){step(1);h.x=f.x-100}return Object.assign(o,{big:Math.round(big),alive:G.foes.includes(f)&&!f.dead,goes:Court.blows.length>b,st:h.state})})()`);
      ok(r.open && r.big > 40 && r.alive && r.goes, 'a perfect parry opens its guard, the heavy blow counts, it goes on after', r);
      r = await q(`(()=>{const h=setup('tc',18,15,{tc_loft:1},{lesson:0});const S=Court.screen,o={};S.open();step(12);const t=k=>{step(1,[key1(k)]);step(2)};t('right');o.two=[Court.opt.lesson,S.why(1)];t('use');o.stay=G.state;Object.assign(G.flags,ALL);t('right');t('right');o.three=Court.opt.lesson;t('use');o.play=[G.state,G.foes.length];let hits=0;h.x=20*T;for(let i=0;i<900;i++){step(1);h.x=(24.5+(i>450?7:0))*T-80;}o.blows=Court.blows.length;S.open();step(12);const R=S.rows().map(r=>r.k);o.rows=R;return o})()`);
      ok(r.two[0] === 1 && /two|one more/.test(r.two[1]) && r.stay === 'court' && r.three === 3 && r.play.join() === 'play,3' && r.blows > 2 && r.rows.includes('Second power'), 'the slate: lessons need the straw men, three stand at once', r);
      r = await q(`(()=>{setup('tc',18,15,ALL);const L=LAYOUT.tc,d=ROOMS.tc,hit=Object.keys(ROOMS).filter(i=>i!=='tc'&&LAYOUT[i]&&L[0]<LAYOUT[i][0]+ROOMS[i].w&&LAYOUT[i][0]<L[0]+d.w&&L[1]<LAYOUT[i][1]+ROOMS[i].h&&LAYOUT[i][1]<L[1]+d.h);openPause();G.pz.tab=1;step(5);draw(1/60);G.state='play';const h=G.hero;Save.write();continueGame();return [hit,G.room.id,!!Court.snap&&Court.snap.h===G.hero]})()`);
      ok(!r[0].length && r[1] !== 'tc' && !r[2], 'its place on the map is free, the map opens there, and Continue leaves it', r);
    } else {
      const out = process.argv[3] || '/tmp/court'; fs.mkdirSync(out, { recursive: true });
      await q(`(async()=>{window.NO_PAINT=0;await Promise.race([Promise.all(PaintedBG.ready),new Promise(r=>setTimeout(r,20000))]);return 1})()`);
      if (part === 'look') {
        for (const [n, e] of [['court', `setup('tc',18,15,ALL,{lesson:1});step(90)`], ['slate', `setup('tc',9,15,ALL,{lesson:1});Court.screen.open();step(20)`], ['hatch', `setup('m3',41,23,ALL);G.foes=[];step(30)`], ['loft', `setup('m5',17.7,12.9);G.foes=[];step(60)`], ['crow', `setup('b3',73,20);G.foes=[];step(60)`], ['hook', `setup('u2',40.4,9);G.foes=[];step(60)`]].filter(a => !process.env.ONLY || process.env.ONLY.split(',').includes(a[0]))) { await q(`(()=>{${e};for(let i=0;i<3;i++)draw(1/60);return 1})()`); await b.shot(`${out}/${n}.jpg`); }
      } else { // film: 30 images a second, she is played by keys only. SEG = one scene
        const seg = process.env.SEG || 'parry'; let k = 0, cap = ''; await q(`window.warm=()=>{const F0=G.foes;G.foes=[];for(let i=0;i<30;i++){step(1);G.banner=null}draw(1/60);G.foes=F0;return G.room.at(G.hero.x/T|0,G.hero.y/T-1|0)};window.lastB=-1;
window.guard=e=>{const f=G.foes.filter(f=>f.court&&f.m==='wind').sort((a,b)=>b.q-a.q)[0];if(!f)return D0()&&G.hero.state==='move'&&D0().x-G.hero.x>112?[key1('right')]:[];if(G.hero.state!=='move')return[];if(f.x-G.hero.x>112&&f.q<.5)return[key1('right')];const w=f.W||1.05,d=(1-f.q)*w;if(Math.abs(d-e)>.0125||f.did===f.blow)return[];f.did=f.blow;G.hero.dir=sgn(f.x-G.hero.x);return[key1('parry')]};
window.lock=()=>{const f=D0(),o=Duel.open;if(o){const b=o.L[o.i];if(b!==undefined&&o.t+1/60>=b&&window.lastB!==b){window.lastB=b;return[key1('light')]}return[]}return f.m==='wind'&&(1-f.q)*.74<=.085&&G.hero.state==='move'?[key1('light')]:[]};1`);
        const roll = async (n, keys = '[]') => { for (let i = 0; i < n; i++) { await q(`step(1,${keys});step(1,${keys});draw(1/30);1`); await b.shot(`${out}/${seg}${String(k++).padStart(4, '0')}.jpg`); } };
        const tap = async (a, n = 1) => { await q(`step(1,[${a.split('+').map(x => `key1('${x}')`).join(',')}]);step(1);draw(1/30);1`); await b.shot(`${out}/${seg}${String(k++).padStart(4, '0')}.jpg`); if (n > 1) await roll(n - 1); };
        if (seg === 'men') {
          console.log('wall', await q(`(()=>{setup('m5',18.1,13);return warm()})()`)); await roll(14); for (let i = 0; i < 3; i++) await tap('light', 11); await roll(24);
          console.log('wall', await q(`(()=>{setup('m3',40,23,{tc_loft:1});G.toasts=[];const F=G.foes=[];return warm()})()`)); await roll(8); await roll(22, `G.hero.x<42.7*T?[key1('right')]:[]`); await roll(8); await tap('use', 46);
        } else if (seg === 'power') {
          console.log('wall', await q(`(()=>{setup('tc',19,15,ALL,{lesson:0});const w=warm();G.hero.x=D0().x-90;return w})()`)); await roll(8); for (let i = 0; i < 4; i++) await tap('light', 8); await roll(6); await q(`G.hero.x=D0().x-270;G.hero.dir=1;1`); await roll(4); await tap('power', 3); await tap('power', 60);
        } else if (seg === 'parry') {
          console.log('wall', await q(`(()=>{setup('tc',20.8,15,ALL,{lesson:1,rhythm:0});return warm()})()`)); await roll(+process.env.N || 270, `guard([.3,.13,.05,.05][Math.min(3,Court.blows.length)])`);
        } else if (seg === 'duel') {
          console.log('wall', await q(`(()=>{setup('tc',20.8,15,ALL,{lesson:2,rhythm:1});return warm()})()`)); await roll(+process.env.N || 150, 'lock()');
        } else if (seg === 'slate') {
          console.log('wall', await q(`(()=>{setup('tc',9,15,ALL,{lesson:2,rhythm:0});return warm()})()`)); await roll(6); await tap('use', 16); await tap('right', 12); await tap('down', 8); await tap('right', 12); await tap('use', 4); await q(`G.hero.x=19.5*T;snapCam();1`); await roll(110, `guard(.05)`);
        }
        console.log(seg, k, 'GLFX', await q('GLFX.on+" "+(GLFX.why||"")'));
      }
    }
    ok(!b.errors.length, 'no script errors', b.errors.slice(0, 3));
  } catch (e) { console.log('FAIL  ', e.message); bad = 1; } finally { await b.close(); process.exit(bad ? 1 : 0); }
})();
