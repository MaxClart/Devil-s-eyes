// the drawn backdrop of each area without room or figures, as a colour and layout guide for the painter
const { launch } = require(process.argv[2]+'/tests/cdp.js');const fs=require('fs');
(async()=>{const S=process.argv[3],b=await launch({});await b.eval(`window.MANUAL=1;Save.write=()=>{};RS=1.5;1`);
for(const n of ['crypt','black','keep','larder','town','weald','cathedral','foundry','depths','castle','lycoris']){const u=await b.eval(`(()=>{const cv=mkCanvas(1344,768),c=cv.getContext('2d');for(let d=0;d<3;d++){const l=mkCanvas(1344,768),q=l.getContext('2d');q.scale(1.05,1.0667);Paint.layer('${n}',d,q,1280,720,rng(hash('${n}'+d+'paint')));c.drawImage(l,0,0)}return cv.toDataURL('image/png')})()`);fs.writeFileSync(S+'/paint/base-'+n+'.png',Buffer.from(u.split(',')[1],'base64'))}
console.log([...new Set(b.errors)].slice(0,3));await b.close();process.exit(0)})();
