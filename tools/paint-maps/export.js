// guides for painting: wall tiles (whole) and models (on flat grey, plus their cut-out shape). node export.js game S  tiles | "js list of [name, model expr]"
const { launch } = require(process.argv[2]+'/tests/cdp.js');const fs=require('fs');
(async()=>{const S=process.argv[3]+'/paint',b=await launch({});await b.eval(`window.MANUAL=1;Save.write=()=>{};RS=2;1`);const put=(f,u)=>fs.writeFileSync(S+'/'+f,Buffer.from(u.split(',')[1],'base64'));
if(process.argv[4]==='tiles'){for(const n of ['crypt','black','keep','larder','town','weald','cathedral','foundry','depths','castle','lycoris'])put('tile-'+n+'.png',await b.eval(`(()=>{const m=MWALL['${n}'](),cv=mkCanvas(1024,1024),c=cv.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(m.cv,0,0,1024,1024);return cv.toDataURL()})()`));}
else for(const [n,x] of JSON.parse(fs.readFileSync(process.argv[4],'utf8'))){const r=await b.eval(`(()=>{const m=${x};return {u:m.cv.toDataURL(),k:m.k,w:m.w,h:m.h}})()`);put('mod-'+n+'.png',r.u);console.log(n,JSON.stringify([r.k,r.w,r.h]));}
console.log([...new Set(b.errors)].slice(0,3));await b.close();process.exit(0)})();
