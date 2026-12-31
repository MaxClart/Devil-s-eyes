'use strict';
// The Devil fight. node tests/devilfight.js look [names]   pictures of every attack and scene in tests/out/df2
//                  node tests/devilfight.js bot [runs]     a simple player fights the whole thing; prints how each phase went
const fs = require('fs'), { launch } = require('./cdp.js'), mode = process.argv[2] || 'look', arg = process.argv[3], OUT = 'tests/out/df2/';
function inPage() {
  window.MANUAL = 1; G.opts.music = 0; window.tick = (keys, n = 1) => { for (let i = 0; i < n; i++) { In.keys = {}; for (const a of keys) In.keys[BIND[a][0]] = 1; update(1 / 60); } };
  window.setup = () => { Save.wipe(); G.flags = { wake_seen: 1 }; G.visited = {}; G.dead = {}; G.stain = null; G.trans = null; G.later = null; G.scene = null; G.devilFight = null; const h = G.hero = new Hero(); h.ab = { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, awake: 1 }; h.maxhp = 9; h.hp = 9; h.weapon = 3; loadRoom('ly4'); G.shrine = { room: 'ly4', x: 240, y: (G.room.h - 3) * T }; G.state = 'play'; begin('move'); tick([], 5); DevilFight.begin(); };
  window.st = () => { const b = G.devilFight && G.devilFight.boss, Q = G.queen, h = G.hero; return JSON.stringify({ room: G.room.id, ph: b && b.ph, hp: b && Math.round(b.hp), strain: b && +b.strain.toFixed(2), vuln: b && b.vuln, last: b && b.last, q: Q && [Math.round(Q.hp), Q.down], hero: h.hp, st: h.state, scene: !!G.scene, fl: G.flags.devil_slain }); };
  // a plain player: keeps away from marks, strikes what is open, mends the Queen
  window.bot = () => {
    const h = G.hero, b = G.devilFight && G.devilFight.boss, K = []; if (!b || G.scene) return K; const Q = G.queen, H = b.hands.filter(q => q.stuck > 0).sort((p, q) => Math.abs(p.x - h.x) - Math.abs(q.x - h.x))[0]; let go = null, hit = false;
    if (b.vuln) { go = b.X; hit = Math.abs(b.X - h.x) < 150; } else if (H) { go = H.x; hit = Math.abs(H.x - h.x) < 130; } else if (Q && Q.down) { go = Q.x; if (Math.abs(Q.x - h.x) < 90) { K.push('use'); go = null; } }
    const edge = h.x < 300 ? 1 : h.x > 1450 ? -1 : 0, away = x => h.x + 300 * (edge || sgn(h.x - x) || 1);
    const palm = b.hands.find(q => q.busy && !q.stuck && q.down > .5 && Math.abs(q.x - h.x) < 190); if (palm) { go = away(palm.x); hit = false; if (palm.down >= .8) K.push('dodge'); }
    if (b.last === 'rake' && b.hands.some(q => q.busy && q.y > b.floor - 110 && Math.abs(q.x - h.x) < 230)) K.push('jump');
    if (b.lamp && !H) go = away(b.lamp.x);
    if (go !== null) { if (go > h.x + 30) K.push('right'); if (go < h.x - 30) K.push('left'); } if (hit && (G.time * 60 | 0) % 9 < 3) K.push('light'); if (Math.random() < .02) K.push('dodge'); if (h.hp < 5 && h.blood > 40 && !hit && !palm) K.push('heal'); return K;
  };
  window.run = n => { for (let i = 0; i < n; i++) { if (!G.devilFight && !G.trans || G.hero.state === 'dead') break; tick(bot()); } return st(); };
}
(async () => {
  const b = await launch(mode === 'film' ? { gpu: true } : {}); fs.mkdirSync(OUT, { recursive: true }); const shot = async n => { await b.eval('draw(1/60)'); await b.shot(OUT + n + '.jpg'); };
  try {
    await b.eval(`(${inPage})()`); await b.sleep(1500);
    if (mode === 'look') {
      const want = arg ? arg.split(',') : ['intro', 'form', 'palms', 'rake', 'watch', 'weep', 'window', 'clap', 'spears', 'wail', 'bite', 'eye', 'breath', 'all', 'cross', 'comb', 'flood', 'storm', 'mend', 'phase2', 'phase3', 'end'], W = n => want.includes(n);
      await b.eval('setup();tick([],80);1'); if (W('intro')) { await shot('intro0'); await b.eval('tick([],170);1'); await shot('intro1'); }
      await b.eval('for(let i=0;i<3000&&!G.devilFight.form;i++)tick([]);tick([],20);1'); if (W('form')) { await shot('form0'); await b.eval('tick([],70);1'); await shot('form1'); }
      await b.eval('for(let i=0;i<3000&&G.scene;i++)tick([]);G.god=1;1'); console.log('start', await b.eval('st()'));
      const PH = { clap: 2, spears: 2, wail: 2, bite: 2, eye: 3, breath: 3, all: 3, flood: 2, storm: 3 }, AT = { palms: [60, 90], rake: [60, 110], watch: [90, 170], weep: [150, 260], clap: [50, 84], spears: [55, 85, 190], wail: [80, 120], bite: [45, 76, 130], eye: [50, 110], breath: [90, 170, 215], all: [150, 210], cross: [70, 110], comb: [34, 60], flood: [150, 210], storm: [75, 100] };
      for (const a of Object.keys(AT)) if (W(a)) {
        await b.eval(`{const b=G.devilFight.boss,p=${PH[a] || 1};b.ph=p;b.third=p>2?1:0;b.red=[0,.4,1][p-1];b.rage=p-1;b.strain=0;b.lamp=b.ray=null;b.vuln=false;b.low=0;b.hy=b.floor-590;b.X=dfMid();for(const H of b.hands){H.busy=H.set=false;H.stuck=0}G.shots=[];G.hero.x=dfMid()-260;b.ai=DFA.${a}(b);b.last='${a}'};1`);
        let p = 0; for (const n of AT[a]) { await b.eval(`tick([],${n - p});1`); p = n; await shot(`${a}_${n}`); }
      }
      if (W('window')) { await b.eval('{const b=G.devilFight.boss;b.ph=1;b.third=b.red=b.rage=0;G.shots=[];b.ai=dfWindow(b)};tick([],90);1'); await shot('window'); await b.eval("G.hero.x=dfMid()-120;tick(['light'],6);tick([],4);1"); await shot('window_hit'); }
      if (W('mend')) { await b.eval("{const b=G.devilFight.boss,Q=G.queen;b.ph=1;b.ai=dfWait(b,30);b.vuln=false;b.low=0;b.hy=b.floor-590;G.god=0;Q.inv=0;Q.hit(999);G.god=1;G.hero.x=Q.x-70;G.hero.blood=90;}tick(['use'],70);1"); await shot('mend'); }
      for (const p of [2, 3]) if (W('phase' + p)) { await b.eval(`{const b=G.devilFight.boss;b.ph=${p - 1};b.hp=0;b.next=false;G.scene=null;b.ai=dfPhaseEnd(b)};tick([],${p > 2 ? 470 : 300});1`); await shot('phase' + p); await b.eval('for(let i=0;i<3000&&G.scene;i++)tick([]);tick([],30);1'); await shot(`phase${p}b`); }
      if (W('words')) { await b.eval('setup();1'); console.log(await b.eval("{let i=0;for(;i<2000&&!(G.cap&&G.cap.text===FINALE.devil[0]);i++)tick([]);for(let j=0;j<60;j++){tick([]);draw(1/60)}(i<2000?'shown ':'NEVER SHOWN ')+(G.cap&&G.cap.text)}")); await shot('words'); }
      if (W('end')) { await b.eval('{const b=G.devilFight.boss;b.ph=3;b.hp=0;b.ai=dfPhaseEnd(b)};tick([],60);1'); for (let i = 0; i < 14; i++) { await b.eval('tick([],300);1'); await shot('end' + i); const s = await b.eval('st()'); console.log(s); if (s.includes('ly4')) break; } }
    } else if (mode === 'film') { // pictures for a video: the transformation, then the bot in each phase
      fs.mkdirSync(arg, { recursive: true }); let f = 0; const roll = async (sec, how = 'bot()') => { for (let i = 0; i < sec * 30; i++) { await b.eval(`for(let k=0;k<2;k++)tick(${how});draw(1/30);document.querySelector('canvas').toDataURL('image/jpeg',.93)`).then(u => fs.writeFileSync(`${arg}/${String(f++).padStart(5, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'))); } };
      const from = +(process.argv[4] || 0); // which part, so parts can be filmed side by side
      await b.eval('setup();tick([],80);for(let i=0;i<3000&&!G.devilFight.form;i++)tick([]);1');
      if (from === 0) { await b.eval('{let n=0;setup();tick([],80);while(!G.devilFight.form&&n<3000){tick([]);n++}setup();tick([],80+Math.max(0,n-240));for(let i=0;i<300;i++)draw(1/30)}1'); await roll(14); }
      await b.eval('for(let i=0;i<4000&&G.scene;i++)tick([]);tick([],200);for(let i=0;i<300;i++)draw(1/30);G.god=1;1');
      if (from > 0) { const p = Math.min(from, 3); await b.eval(`{const b=G.devilFight.boss;b.ph=${p};b.hp=${[1000, 1250, 1500][p - 1]};b.third=${p > 2 ? 1 : 0};b.red=${[0, .4, 1][p - 1]};b.rage=${p - 1}};G.hero.x=dfMid()-300;${from > 3 ? 'G.shots=[];{const b=G.devilFight.boss;b.ai=dfWindow(b)}' : ''};1`); await roll(from > 3 ? 5.5 : 14); }
    } else for (let r = 0; r < (+arg || 1); r++) {
      await b.eval('setup();tick([],60);for(let i=0;i<4000&&G.scene;i++)tick([]);1'); let s = '', ph = 0;
      for (let i = 0; i < 400; i++) { s = await b.eval('run(60)'); const q = JSON.parse(s); if (process.env.V || q.ph !== ph) console.log(i, s); ph = q.ph; if (q.st === 'dead' || q.room !== 'dv1') break; } console.log('run', r, s);
    }
    console.log('errors', b.errors.slice(0, 6));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
