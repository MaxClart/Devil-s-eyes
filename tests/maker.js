'use strict';
// The workshop page: opens the example, walks every page, builds a small pack by hand. node tests/maker.js [folder for pictures]
const { launch, sleep } = require('./cdp.js'), fs = require('fs'), path = require('path'), out = process.argv[2];
(async () => {
  const b = await launch({ w: 1280, h: 900 }); let bad = 0; const q = e => b.eval(e), ok = (c, s) => { console.log((c ? 'ok    ' : 'FAIL  ') + s); if (!c) bad++; }; await q(`setTimeout(()=>location.href=new URL('mods/maker.html',location.href),30);1`); await sleep(1200);
  ok(await q(`document.title.startsWith('The Workshop')`), 'the workshop opens'); await q(`load(${JSON.stringify(fs.readFileSync(path.join(__dirname, '../mods/the-late-guest.eyepack.json'), 'utf8'))});1`);
  for (const t of await q('Object.keys(PAGES)')) { ok(await q(`(()=>{tab=${JSON.stringify(t)};draw();return document.querySelector('#page').children.length>0&&!document.body.textContent.includes('[object')})()`), t); if (out) { await q('scrollTo(0,0);1'); await b.shot(`${out}/maker-${t.replace(/ /g, '-')}.jpg`); } }
  ok(await q(`(()=>{const r=check();return !!r.pack&&!r.errors.length&&r.pack.ordeals.length===2})()`), 'the example passes unchanged');
  ok(await q(`(()=>{P=blank();P.name='<img src=x onerror=alert(1)>';P.creatures.a={base:'sewn',name:'<b>A</b>',moves:['lunge']};P.arenas.p=freshArena();P.ordeals.push({id:'o',name:'O',stages:[{arena:'p',waves:[['a','a*']]}]});for(const t in PAGES){tab=t;draw()}const r=check();return !!r.pack&&!r.errors.length&&!document.querySelector('#page b, #page img')})()`), 'a pack made by hand passes, and names stay plain text');
  console.log('page errors', b.errors.slice(0, 4)); await b.close(); process.exit(bad || b.errors.length ? 1 : 0);
})();
