'use strict';
// ---------- the Blood Scythe, redrawn. The girl who carries it is in model-girl.js ----------
(() => { // the scythe: living blood grown over black iron. The edge and the tip stay where the strikes land
  SC.S = 6; const s = SC.img = mkCanvas(SC.w * SC.S, SC.h * SC.S), c = s.getContext('2d'), r = rng(1313), IK = '#0c0208'; c.scale(SC.S, SC.S); c.translate(SC.ox, SC.oy); c.lineJoin = 'round';
  const at = (p, t) => { const f = clamp(t, 0, .999) * (p.length - 1), i = f | 0; return [lerp(p[i][0], p[i + 1][0], f - i), lerp(p[i][1], p[i + 1][1], f - i)]; };
  const iron = lg(c, 0, -4, 0, 4, '#8d8698', '#3a3442', '#0f0c14'), sh = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = lerp(-62, 61, t); sh.push([x, Math.sin(t * 7.2) * 1.1 - t * t * 2.4 + 1]); }
  // haft: strands of iron wound around each other, a vein between them
  ribbon(c, sh, t => 2.5 + Math.sin(t * 60) * .22 + (t > .86 ? (t - .86) * 13 : 0), iron, IK, .9);
  for (let i = 0; i < 30; i++) { const x = -58 + i * 3.7, y = Math.sin((x + 62) / 123 * 7.2) * 1.1 + 1 - Math.pow((x + 62) / 123, 2) * 2.4; line(c, [[x, y - 2.3], [x + 1.6, y], [x + 2.6, y + 2.3]], 'rgba(5,3,9,.75)', .7); line(c, [[x + .7, y - 2.1], [x + 2.1, y - .2]], 'rgba(214,206,228,.35)', .4); }
  line(c, sh.map((p, i) => [p[0], p[1] + Math.sin(i * 1.9) * 1.1]), '#c3142a', .75); line(c, sh.slice(13).map((p, i) => [p[0], p[1] + Math.sin(i * 1.7) * 1.2 - .4]), '#ff5a56', .4);
  for (const [x, n] of [[-34, 7], [4, 8]]) for (let i = 0; i < n; i++) { const X = x + i * 1.9; poly(c, [[X, -3], [X + 1.7, -3.2], [X + 2.5, 3.6], [X + .8, 3.7]], i % 2 ? '#7a0f20' : '#54091a', IK, .45); line(c, [[X + .6, -2.7], [X + 1, -.6]], 'rgba(255,140,130,.45)', .4); }
  for (const [x, y, a] of [[-50, -2, -2.2], [-44, 3, 2.1], [-12, -2, -1.9], [26, 3, 1.3], [34, -3.4, -1.2], [44, -4, -1.8]]) shard(c, [[x - 1.6, y], [x + Math.cos(a) * 7, y + Math.sin(a) * 7, 1], [x + 1.8, y]], '#241e2b', IK, .6);
  shard(c, [[-73, 1.4, 1], [-66, -2.2], [-60, -4.6, 1], [-59, 1], [-60, 6.4, 1], [-66, 4]], iron, IK, .8); line(c, [[-70, .8], [-61, -.6]], 'rgba(230,224,240,.6)', .5); ell(c, -59.5, 1, 1.9, 2.8, '#a10f20', IK, .5);
  // rear talon
  shard(c, [[55, -3], [57, -14], [66, -25], [80, -38, 1], [74, -24], [70, -12], [70, -2]], lg(c, 56, -6, 80, -36, '#22040b', '#7d0b1b', '#ff5046'), IK, .9); line(c, [[60, -8], [64, -18], [77, -35]], 'rgba(255,190,180,.7)', .6); shard(c, [[50, -4], [48, -11], [42, -17, 1], [53, -13], [58, -5]], '#4b0814', IK, .8);
  // blade
  const outer = [[57, -7], [75, -1], [86, 17], [87, 38], [78, 60], [62, 79], [42, 92], [16, 100]], inner = [[16, 100], [35, 84], [49, 66], [56, 46], [55, 27], [49, 14], [44, 9]], back = inner.slice().reverse(), path = () => { c.beginPath(); curve(c, outer, false); curve(c, inner, false, false); c.closePath(); };
  for (const [x, y, a, L] of [[78, 2, -.55, 9], [87, 20, -.1, 11], [87, 41, .25, 12], [78, 61, .62, 11], [62, 79.5, .95, 9], [45, 91, 1.2, 6]]) shard(c, [[x + Math.sin(a) * 6 - 3, y - Math.cos(a) * 6], [x + Math.cos(a + .5) * L, y + Math.sin(a + .5) * L, 1], [x - Math.sin(a) * 5 - 3, y + Math.cos(a) * 6]], lg(c, x - 4, y, x + L, y + 4, '#5c0816', '#1c030a'), IK, .8);
  path(); c.fillStyle = lg(c, 92, 14, 34, 62, [0, '#1a0208'], [.3, '#50060f'], [.58, '#a40d1f'], [.84, '#e4262f'], [1, '#ff7565']); c.fill(); c.save(); path(); c.clip();
  for (let i = 0; i < 60; i++) { const k = r(), t = r(.05, .8), p = q => { const o = at(outer, q), n = at(back, q); return [lerp(o[0], n[0], k), lerp(o[1], n[1], k)]; }; line(c, [p(t), p(t + .07), p(t + .16)], r() < .5 ? `rgba(20,0,6,${r(.08, .26)})` : `rgba(255,110,96,${r(.05, .2)})`, r(.4, 1.8)); }
  c.fillStyle = rg(c, 64, 30, 2, 34, 'rgba(255,60,50,.4)', 'rgba(255,40,40,0)'); c.fillRect(20, -10, 80, 90);
  const v = [], trunk = [[63, 0], [72, 10], [75, 26], [71, 44], [61, 61], [47, 76], [30, 89]]; for (let i = 0; i < 6; i++) { const a = trunk[i], b = trunk[i + 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const q of [-1, 1]) for (let j = 0; j < 2; j++) growVeins(r, lerp(a[0], b[0], j * .5), lerp(a[1], b[1], j * .5), an + q * r(.35, .8), r(12, 24) * (1 - i * .09), 1, v, .28, 1); }
  for (const [p, w] of v) { line(c, p.map(q => [q[0] + .5, q[1] + .6]), 'rgba(16,0,5,.75)', w * .9 + .5); line(c, p, '#ff3c40', w * .62); } ribbon(c, trunk.map(p => [p[0] + .7, p[1] + .8]), t => 2.1 * (1 - t * .8), 'rgba(16,0,5,.8)'); ribbon(c, trunk, t => 1.35 * (1 - t * .8), '#ff4a48'); ribbon(c, trunk.map(p => [p[0] - .4, p[1] - .4]), t => .45 * (1 - t), '#ffc4b4');
  ribbon(c, inner.map(p => [p[0] + 2.6, p[1] - .6]), t => 2.4 * Math.sin((.1 + t * .8) * PI), 'rgba(255,196,180,.55)'); c.restore(); path(); c.strokeStyle = IK; c.lineWidth = .9; c.stroke(); line(c, inner.map(p => [p[0] + .5, p[1] - .2]), '#fff2ea', .9); line(c, outer.slice(1, 7).map(p => [p[0] - 1.3, p[1] - .2]), 'rgba(255,150,140,.5)', .6);
  // collar: iron claws closed on a bead of blood that looks like a pupil
  for (const a of [-2.5, -1.2, .2, 1.5, 2.7]) shard(c, [[62 + Math.cos(a - .5) * 6, -2 + Math.sin(a - .5) * 6], [62 + Math.cos(a - .1) * 10, -2 + Math.sin(a - .1) * 10], [62 + Math.cos(a + .55) * 14, -2 + Math.sin(a + .55) * 14, 1], [62 + Math.cos(a + .5) * 7, -2 + Math.sin(a + .5) * 7]], lg(c, 50, -12, 72, 8, '#9a92a8', '#2a2432', '#0f0c14'), IK, .7);
  ell(c, 62, -2, 7.6, 7.6, lg(c, 56, -8, 68, 5, '#a59db4', '#393242', '#100c15'), IK, .9); ell(c, 62, -2, 5, 5, rg(c, 60.5, -3.6, .4, 5.4, '#ffb49e', '#e0202c', '#4a0410'), IK, .8); ell(c, 62, -2, .95, 3.2, '#120004', null, 0, .5); ell(c, 60.4, -4, 1.1, .8, 'rgba(255,255,255,.9)');
})();
