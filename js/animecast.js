'use strict';
// ---------- the whole cast with anime faces (2026-12-23). Loaded after js/animehead.js ----------
// visage() (the dead) and mien() (the living) keep their arguments and size, so every enemy and townsperson that used them gets the new face.
AN.mix = (a, b, k) => rgb(hex3(a).map((v, i) => Math.round(lerp(v, hex3(b)[i], k))));
AN.tones = h => [AN.mix(h, '#c8a8c4', .5), AN.mix(h, '#a088ac', .22), h, AN.mix(h, '#000000', .5)];
AN.iris = h => [AN.mix(h, '#0c0410', .8), h, AN.mix(h, '#ffffff', .6)];
// a very large eye on its own. R = radius of the iris
AN.orb = (c, x, y, R, o = {}) => { const I = o.iris || ['#2c0410', '#c01838', '#ffb09a'], a = o.lx || 0, b = o.ly || 0, X = x + a * R * .3, Y = y + b * R * .3, d = o.dil === undefined ? 1 : o.dil; ell(c, x, y, R * 1.32, R * 1.3, AN.soft(c, 0, y - R * 1.3, 0, y + R * 1.3, [0, '#c9b4cc'], [.4, '#fdf6f8'], [1, '#ffffff'])); for (let i = 0; i < 22; i++) { const q = i / 22 * TAU + .1, k = R * (.94 + (i * 7 % 5) * .05); ribbon(c, [[x + Math.cos(q) * R * 1.3, y + Math.sin(q) * R * 1.28], [x + Math.cos(q + .06) * (k + R * .2), y + Math.sin(q + .06) * (k + R * .2)], [x + Math.cos(q - .04) * k, y + Math.sin(q - .04) * k]], t => R * .018 * (1 - t) + .2, '#c23a4c'); }
  ell(c, X, Y, R * .86, R * .92, AN.soft(c, 0, Y - R, 0, Y + R, [0, I[0]], [.45, I[1]], [.85, I[2]], [1, '#ffffff'])); for (let i = 0; i < 40; i++) { const q = i / 40 * TAU; line(c, [[X + Math.cos(q) * R * .4 * d, Y + Math.sin(q) * R * .44 * d], [X + Math.cos(q) * R * (.74 + (i % 3) * .04), Y + Math.sin(q) * R * (.79 + (i % 3) * .04)]], i % 2 ? 'rgba(255,220,214,.4)' : I[0], R * .012); } ell(c, X, Y, R * .86, R * .92, null, I[0], R * .07); ell(c, X, Y, R * .3 * d, R * .52 * d, '#0c0408'); c.save(); c.beginPath(); c.ellipse(X, Y, R * .86, R * .92, 0, 0, TAU); c.clip(); c.fillStyle = AN.soft(c, 0, Y - R, 0, Y, 'rgba(20,4,16,.65)', 'rgba(20,4,16,0)'); c.fillRect(X - R, Y - R, R * 2, R); c.restore(); ell(c, X - R * .34, Y - R * .4, R * .2, R * .24, '#ffffff'); ell(c, X + R * .36, Y + R * .42, R * .1, R * .12, '#ffffff'); ell(c, X + R * .16, Y + R * .62, R * .05, R * .05, '#ffffff'); };
{
  const visage0 = visage;
  visage = function (c, k, o = {}) {
    if (k < .66 && !o.hair) return visage0(c, k, o); // the small skulls stay skulls
    const S = o.S || TN.pale, H = o.hair === 1 ? '#17111c' : o.hair, e = o.eye || '#c8243a', t = G.time; c.save(); c.scale(k * .285, k * .285); c.translate(-4, -4);
    AN.head(c, { bare: !H, hair: H ? AN.tones(H) : undefined, line: '#0b070e', ink: '#2a1420', skin: [AN.mix(S[0], '#ffffff', .55), AN.mix(S[1], S[0], .45)], iris: AN.iris(e), hollow: 1, look: [.25, 0], jaw: o.jaw || 0, mood: (o.jaw || 0) > .5 ? 'mad' : 'sad', t, tear: 1, tearCol: '#a01228', bangs: 'long', side: H ? clamp((o.hl || 20) * 3.4, 50, 120) : 0, wind: o.hg || 0, eyes: 1.12, blush: 0, eyeLid: 0,
      face: d => { line(d, [[-26, -4], [-20, 6], [-23, 14], [-17, 24]], '#6a2438', 1); for (let i = 0; i < 4; i++) line(d, [[-25 + i * 2, -1 + i * 6], [-18 + i * 2, -3 + i * 6]], '#6a2438', .9); ell(d, -5, 23, 9, 2.6, 'rgba(90,30,60,.28)'); ell(d, 28, 23, 6, 2.4, 'rgba(90,30,60,.28)'); } });
    const a = o.ea === undefined ? 1 : o.ea; if (o.eye) { ember(c, -3, 9, 2.6, e, a * .85); ember(c, 28.4, 9, 2, e, a * .85); } c.restore();
  };
  mien = function (c, k, o = {}) {
    const S = o.S || SKIN.fair, y = o.young; c.save(); c.scale(k * .262, k * .262); c.translate(-6, y ? -4 : -6); const lid = o.lid || 0;
    AN.head(c, { bare: 1, line: o.brow || '#2c1c24', hair: ['#ffffff', '#eeeeee', '#8a7a88', o.brow || '#2c1c24'], ink: '#6b4454', skin: [S[0], AN.mix(S[0], S[1], .7)], iris: AN.iris(o.eye || '#4c6b92'), eye: lid > .85 ? 0 : 1 - lid * .55, look: [.25, 0], mood: (o.mouth || 0) > .2 ? 'smile' : (o.frown || 0) < -.5 ? 'sad' : o.frown > .5 ? 'cold' : 0, t: G.time, eyes: y ? 1.3 : 1.12, blush: o.blush ? 1.3 : .6,
      face: d => { if (!o.age) return; const L = AN.mix(S[1], '#3a1a24', .3); for (const p of [[[-18, 26], [-8, 29], [2, 25]], [[2, 30], [5, 37], [3, 43]], [[-10, -26], [8, -29], [28, -26]], [[-14, -33], [8, -36], [24, -33]]]) ribbon(d, p, u => .3 + Math.sin(u * PI) * .6, L); } }); c.restore();
  };
}
