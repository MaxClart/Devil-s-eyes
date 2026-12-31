// node tests/montage.js out.png cols file1 file2 ...  (each tile 640x360)
const fs=require('fs'),{launch}=require('./cdp.js');const [,,out,cols,...files]=process.argv;
(async()=>{const b=await launch({w:800,h:600});try{const W=640,H=360,C=+cols,R=Math.ceil(files.length/C);
const data=files.map(f=>'data:image/'+(f.endsWith('png')?'png':'jpeg')+';base64,'+fs.readFileSync(f).toString('base64'));
const url=await b.eval(`(async()=>{const d=${JSON.stringify(data)};const s=document.createElement('canvas');s.width=${W*C};s.height=${H*R};const c=s.getContext('2d');for(let i=0;i<d.length;i++){const im=new Image();im.src=d[i];await im.decode();c.drawImage(im,(i%${C})*${W},Math.floor(i/${C})*${H},${W},${H});c.fillStyle='#fff';c.font='20px sans-serif';c.fillText(i,(i%${C})*${W}+6,Math.floor(i/${C})*${H}+22)}return s.toDataURL('image/jpeg',.88)})()`);
fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'))}finally{await b.close()}})();
