const { launch } = require(process.argv[2]+'/tests/cdp.js');const fs=require('fs');
(async()=>{const S=process.argv[3],out=process.argv[4],L=process.argv.slice(5);const b=await launch({});
const im=L.map(n=>'data:image/jpeg;base64,'+fs.readFileSync(S+'/out/p_'+n+'.jpg').toString('base64'));
await b.eval(`document.body.innerHTML='<div style="position:fixed;inset:0;z-index:99999;background:#000;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:50vh">'+${JSON.stringify(im)}.map((s,i)=>'<img style="width:100%;height:100%;object-fit:fill" src="'+s+'">').join('')+'</div>';1`);await new Promise(r=>setTimeout(r,500));await b.shot(S+'/out/'+out+'.jpg');await b.close();process.exit(0)})();
