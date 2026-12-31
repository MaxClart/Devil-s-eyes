'use strict';
// The Devil's sculpted pieces (face, horn, finger bones, palm, forearm) as pictures, for repainting. node tools/bakedevil.js outdir
const fs = require('fs'), { launch } = require('../tests/cdp'); (async () => { const b = await launch({ w: 600, h: 400 }); try {
  const z = JSON.parse(await b.eval(`(()=>{window.MANUAL=1;Devil.unpainted=1;Devil.model();const o={};for(const k in Devil.M){const m=Devil.M[k];if(m&&m.s)o[k]=[m.s.toDataURL('image/png'),m.s.width,m.s.height,m.w,m.h];}return JSON.stringify(o)})()`));
  for (const k in z) { fs.writeFileSync(process.argv[2] + '/' + k + '.png', Buffer.from(z[k][0].split(',')[1], 'base64')); console.log(k, z[k].slice(1).join(' ')); } console.log(b.errors.slice(0, 3)); } finally { await b.close(); } })();
