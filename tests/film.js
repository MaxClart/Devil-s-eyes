// node tests/film.js throw outdir fps            every picture of a film shot
// node tests/film.js throw outdir 0.5,1.2,2      only these moments
process.env.PAGE = 'film.html'; const { launch } = require('./cdp'), fs = require('fs');
(async () => { const [, , n, dir, a] = process.argv, g = await launch({ gpu: true }); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  try { const D = await g.eval(`FILM['${n}'].DUR`), L = a.includes(',') ? a.split(',').map(Number) : Array.from({ length: Math.round(D * a) }, (_, i) => i / a), t0 = Date.now(); for (let i = 0; i < L.length; i++) fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(await g.eval(`shoot('${n}',${L[i]})`), 'base64')); console.log(n, L.length, 'pictures', ((Date.now() - t0) / 1000).toFixed(1) + ' s', g.errors.length ? g.errors.slice(0, 3) : 'no errors'); }
  catch (e) { console.log(String(e).slice(0, 900), g.errors.slice(0, 3)); } await g.close(); })();
