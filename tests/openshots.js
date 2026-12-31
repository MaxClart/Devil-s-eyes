'use strict';
// Contact sheet of the opening, stepped frame by frame so every run shows the same moments.
// node tests/openshots.js out.jpg [from] [to] [every] [cols] [scale]   or   node tests/openshots.js out.jpg @t1,t2,... [cols] [scale]
const { launch } = require('./cdp.js'), fs = require('fs');
(async () => {
  const a = process.argv.slice(3), list = a[0] && a[0][0] === '@' ? a[0].slice(1).split(',').map(Number) : null, [from, to, every] = list ? [] : [+a[0] || 0, +a[1] || 74, +a[2] || 2], times = list || Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => from + i * every), cols = +(a[list ? 1 : 3] || 4), sc = +(a[list ? 2 : 4] || .375);
  const b = await launch({ w: 1600, h: 1000 }); await b.eval(`window.MANUAL=true;Snd.s=Snd.tone=Snd.hiss=Snd.heart=()=>{};1`);
  await b.eval(`Promise.resolve(typeof Prologue!=='undefined'&&Prologue.paint()).then(()=>1)`); // the painted backdrops must be in before stepping
  const n = await b.eval(`(()=>{(window.OPENING_PREVIEW=true,startOpening());const T0=${JSON.stringify(times)},s=${sc},cols=${cols},W=Math.round(1280*s),H=Math.round(720*s),o=window.SHEET=mkCanvas(W*cols,H*Math.ceil(T0.length/cols)),x=o.getContext('2d');x.imageSmoothingQuality='high';let i=0;for(let g=0;g<9000&&i<T0.length;g++){if(G.cine&&G.cine.t<T0[i]){update(1/60);continue}draw(1/60);const X=i%cols*W,Y=(i/cols|0)*H;x.drawImage(canvas,X,Y,W,H);x.fillStyle='#ff0';x.font='bold 14px Consolas';x.fillText(T0[i].toFixed(2),X+5,Y+14);i++;}return i})()`);
  // painted pictures may not be exported from a canvas opened from disk: photograph the page instead
  await b.eval(`(()=>{const s=SHEET.style;document.body.appendChild(SHEET);s.cssText='position:fixed;left:0;top:0;transform:none;z-index:999;width:100vw;height:auto;max-width:none;max-height:none';})()`); await b.shot(process.argv[2]); console.log(n, 'frames', b.errors.join('\n')); await b.close();
})();
