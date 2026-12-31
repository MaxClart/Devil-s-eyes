'use strict';
// Reachability of the Lycoris region with real hero physics (reuses explore() from reach.js). node tests/lycreach.js
const { launch } = require('./cdp.js');
const src = require('fs').readFileSync(__dirname + '/reach.js', 'utf8');
const inPage = src.match(/function inPage\(\) \{[\s\S]*?\n\}\n/)[0];
(async () => {
  const b = await launch({}); await b.eval(`(${inPage})()`); let fail = 0;
  const ab = { gaze: 1, crescent: 1, step: 1, wings: 1, grip: 1, awake: 1 }, flags = { boss_osmund: 1, boss_maelis: 1, boss_thalassa: 1, boss_vulcar: 1, boss_unborn: 1, boss_ysolde: 1 };
  const exitsOf = async r => JSON.parse(await b.eval(`JSON.stringify(Object.entries(ROOMS.${r}.X).map(([k,v])=>[k,v[2]]))`));
  const doors = [['k2', 'a'], ['k2', 'b'], ['ly1', 'a'], ['ly1', 'b'], ['ly2', 'a'], ['ly2', 'b'], ['ly3', 'a'], ['ly3', 'b'], ['ly3', 'c'], ['ly4', 'a'], ['ly5', 'a']];
  for (const r of ['k2', 'ly1', 'ly2', 'ly3', 'ly4', 'ly5']) console.log(r, JSON.stringify(await exitsOf(r)));
  for (const [r, e] of doors) {
    
    const res = JSON.parse(await b.eval(`JSON.stringify(explore('${r}','${e}',${JSON.stringify(ab)},${JSON.stringify(flags)}))`));
    const bad = res.miss.length || res.stuck.length || !res.exits.length; if (bad) fail++;
    console.log(bad ? 'FAIL' : 'ok  ', r + '.' + e, 'exits', res.exits.join(','), 'missed', res.miss.join(' '), 'stuck', res.stuck.slice(0, 6).join(' '));
  }
  // map placement: no two rooms overlap
  console.log('layout', await b.eval(`(()=>{const L=LAYOUT, ids=Object.keys(L).filter(k=>/^ly|^k2$/.test(k)), out=[];const all=Object.keys(L);for(const a of ids)for(const c of all){if(a===c)continue;const A=L[a],B=L[c];const aw=ROOMS[a].w,ah=ROOMS[a].h,bw=ROOMS[c].w,bh=ROOMS[c].h;if(A[0]<B[0]+bw&&B[0]<A[0]+aw&&A[1]<B[1]+bh&&B[1]<A[1]+ah)out.push(a+'x'+c)}return JSON.stringify({pos:ids.map(i=>i+':'+L[i]),overlap:out})})()`));
  console.log(b.errors); await b.close(); process.exit(fail || b.errors.length ? 1 : 0);
})();
