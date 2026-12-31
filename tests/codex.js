'use strict';
// The Stitcher's Book (idea 6): how it is obtained, the torn pages, the pause page. node tests/codex.js [rules|look] [out folder]
const fs = require('fs'), { launch } = require('./cdp.js');
(async () => {
  const part = process.argv[2] || 'rules', b = await launch({ w: 1280, h: 720 }); let bad = 0; const q = e => b.eval(e), ok = (c, s, v) => { console.log((c ? 'ok    ' : 'FAIL  ') + s + (c ? '' : '  ' + JSON.stringify(v))); if (!c) bad = 1; };
  try {
    await b.sleep(1200); await q(`window.MANUAL=1;window.NO_PAINT=1;G.opts.music=0;
window.step=(n,keys=[])=>{for(let i=0;i<n;i++){In.hit={};In.keys={};for(const k of keys)In.keys[k]=1;update(1/60)}};
window.setup=(room,x,y,fl)=>{Save.slot=3;Save.wipe();G.ord=null;G.flags={met_osmund:1,toldCamp:1,toldDebt:1,toldStolen:1,trial:'nightmare',...fl};G.visited={};G.dead={};G.toasts=[];G.stain=G.trans=G.later=G.dlg=G.award=G.scene=null;G.hero=new Hero();loadRoom(room);G.hero.x=x*T;G.hero.y=y*T;G.state='play';In.clear()};
window.thing=t=>G.things.find(o=>o.t===t);1`);
    if (part === 'rules') {
      let r = await q(`(()=>{const o=[];setup('d4',5,11);o.push(!!thing('lectern'));setup('d4',5,11,{pw_fuse:1});o.push(!!thing('lectern'));setup('d4',5,11,{pw_fuse:1,pw_f_osmund_maelis_g:1});const l=thing('lectern');o.push(!!l);openPause(0);o.push(TABS.length);closePause();l.use();o.push(!!G.flags.pw_book,G.state,G.award.id);G.state='play';loadRoom('d4');o.push(!!thing('lectern'));openPause(3);o.push(TABS.length,G.pz.tab);return o})()`);
      ok(JSON.stringify(r) === JSON.stringify([false, false, true, 3, true, 'award', 'book', false, 4, 3]), 'the book: only after the suture and one fusion, taken once, adds the fourth page', r);
      r = await q(`(()=>Object.entries(Codex.PAGES).map(([id,[room,x,y]])=>{setup(room,x,y,{pw_fuse:1});const none=thing('tornpage');setup(room,x,y,{pw_fuse:1,pw_book:1});const p=thing('tornpage'),px=(x+.5)*T,fit=!blockedAt(px,y*T-6,{})&&!blockedAt(px,y*T-44,{})&&!!blockedAt(px,y*T+6,{});if(p)p.use();const d=!!G.dlg;loadRoom(room);return{id,ok:!none&&!!p&&fit&&d&&Codex.has(id)&&!thing('tornpage')}}).filter(r=>!r.ok))()`);
      ok(!r.length, 'twelve pages: hidden without the book, on a floor, taken once, each opens its words', r);
      r = await q(`(()=>{const x=Codex.BOOK;setup(x[0],x[1],x[2],{pw_fuse:1,pw_f_osmund_maelis_g:1});const px=(x[1]+.5)*T;return[!blockedAt(px,x[2]*T-6,{}),!!blockedAt(px,x[2]*T+6,{}),Codex.pages(),Fusion.found]})()`);
      ok(r[0] && r[1] && r[2] === 0 && r[3] === 1, 'the lectern stands on a floor, pages do not count as fusions', r);
      r = await q(`(()=>{setup('v1',48,25,{pw_book:1,pw_osmund:1,pw_maelis:1,pw_f_osmund_maelis_g:1});openPause(3);const o=[],k=(...n)=>{step(1);In.hit=Object.fromEntries(n.map(i=>[i,1]));updatePause(1/60);draw(1/60)};for(const n of ['down','right','right','right','down','left','left','left','up'])k(n);o.push(G.pz.cx.a,G.pz.cx.x,G.state);k('special');o.push(G.pz.tab);return o})()`);
      ok(JSON.stringify(r) === JSON.stringify([0, -1, 'pause', 0]), 'cursor walks the page and the page keys leave it', r);
    }
    if (part === 'look') { const out = process.argv[3] || '/tmp/look'; fs.mkdirSync(out, { recursive: true });
      await q(`(async()=>{window.NO_PAINT=0;await Promise.race([Promise.all(PaintedBG.ready),new Promise(r=>setTimeout(r,25000))]);return 1})()`);
      const shot = async (n, k = 40) => { for (let i = 0; i < k; i++) await q(`step(1);draw(1/60);1`); await b.shot(`${out}/${n}.jpg`); };
      const base = `pw_fuse:1,boss_osmund:1,boss_maelis:1,boss_vulcar:1,pw_osmund:1,pw_maelis:1,pw_vulcar:1,pw1:'osmund',pw2:'maelis',pw_f_osmund_maelis_g:1,pw_f_osmund_maelis_a:1,pw_f_osmund_vulcar_p:1,fu_moon_osmund_maelis_g:1`;
      await q(`setup('d4',21,11,{${base}});1`); await shot('1-lectern',220);
      await q(`setup('m3',17,25,{${base},pw_book:1});1`); await shot('2-page',220);
      await q(`setup('v1',48,25,{${base},pw_book:1,pw_pg_osmund:1,pw_pg_moon:1});openPause(3);G.pz.cx={a:0,x:0,y:0};1`); await shot('3-book');
      await q(`G.pz.cx={a:1,x:-1,y:0};1`); await shot('4-book-missing');
    }
    ok(!b.errors.length, 'no script errors', b.errors.slice(0, 3));
  } catch (e) { console.log('FAIL  ', e.message); bad = 1; } finally { await b.close(); process.exit(bad ? 1 : 0); }
})();
