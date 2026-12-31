'use strict';
// plays the ending inside the real game: "queen" kills the Lycoris Angel and follows story + waking to the end; "devil" breaks phase 3 of the Devil fight and follows merge, teaser and the way home; "skip" holds the skip key in every scene
const { launch } = require('./cdp.js');
function inPage() {
  window.MANUAL = 1; G.opts.music = 0; window.tick = keys => { In.keys = {}; for (const a of keys) In.keys[BIND[a][0]] = 1; update(1 / 60); };
  window.setup = room => { Save.wipe(); G.flags = {}; G.visited = {}; G.dead = {}; G.stain = null; G.trans = null; G.later = null; const h = G.hero = new Hero(); h.ab = { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, awake: 1 }; h.maxhp = 9; h.hp = 9; h.weapon = 3; loadRoom(room); G.shrine = { room, x: 240, y: (G.room.h - 3) * T }; G.state = 'play'; begin('move'); };
  window.follow = (n, keys, log) => { let last = log.last; for (let i = 0; i < n; i++) { tick(keys); const k = G.wake ? G.wake.kind : null; if (k !== last) { log.seq.push(k); last = k; } if (i % 90 === 0) draw(1 / 60); } log.last = last; return log; };
}
(async () => {
  const part = process.argv[2] || 'queen', b = await launch({}); try {
    await b.eval(`(${inPage})()`); await b.eval('window.L={seq:[],last:null};1');
    if (part === 'devil') { await b.eval(`setup('ly4');G.flags.wake_seen=1;for(let i=0;i<30;i++)tick([]);DW.load().then(()=>1)`); await b.eval(`DevilFight.begin();for(let i=0;i<60*14;i++)tick([]);G.god=1;1`); await b.eval(`G.boss.ph=3;G.boss.hp=0;G.boss.next=true;1`); }
    else { await b.eval(`setup('ly4');DW.load().then(()=>1)`); await b.eval(`G.hero.x=1300;G.hero.y=(G.room.h-3)*T;for(let i=0;i<3;i++)tick([]);G.god=1;for(let i=0;i<1000;i++)tick(i%8===0?['jump']:[]);G.boss.hp=Math.floor(G.boss.max*.5);for(let i=0;i<200;i++)tick([]);G.boss.die();1`); }
    const keys = part === 'skip' ? "['heavy']" : '[]'; let s; for (let i = 0; i < 24; i++) { s = JSON.parse(await b.eval(`JSON.stringify(Object.assign(follow(600,${keys},L),{t:G.wake&&+G.wake.t.toFixed(1),room:G.room.id||G.roomId,scene:!!G.scene,dlg:!!G.dlg,boss:G.boss&&G.boss.id,flags:Object.keys(G.flags).filter(f=>/seen_|wake|devil|land|angel/.test(f)).join()}))`)); if (!s.last && s.seq.length > 1 && !s.scene) break; }
    console.log(part, JSON.stringify(s), b.errors.length ? b.errors.slice(0, 3) : 'no errors');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
