'use strict';
// ---------- the townsfolk, redrawn. Heads and lanterns stay where the talking scenes expect them ----------
const LK = '#0c0812', LAMP = ['#fff0c0', '#d09a50', '#5c3a20'], FLESH = ['#fff0e4', '#e8bfa8', '#9a6470'];
// a caged light. x, y = middle of the glass
function lantern(c, x, y, k, t) {
  c.save(); c.translate(x, y); c.scale(k, k); shard(c, [[-7, 10], [-8, -5], [0, -10], [8, -5], [7, 10]], lg(c, 0, -9, 0, 10, '#8a4a22', '#e8a050'), LK, 1); lit(c, d => { shard(d, [[-6, 9.6], [-7, -4.6], [0, -8.6], [7, -4.6], [6, 9.6]], rg(d, 0, 3, 1, 13, '#fffbe0', '#ffd070', 'rgba(216,120,40,.85)')); flame(d, 0, 8.6, .85, t); for (const X of [-2.6, 2.6]) line(d, [[X * 1.1, -7], [X, 10]], LK, 1.1); });
  shard(c, [[-10, -4, 1], [-5, -10], [0, -17, 1], [5, -10], [10, -4, 1], [0, -7]], lg(c, -8, -14, 8, -4, ...LAMP), LK, 1); shard(c, [[-9, 9, 1], [9, 9, 1], [7, 14], [-7, 14]], lg(c, -8, 9, 8, 14, ...LAMP), LK, 1); for (const s of [-1, 1]) shard(c, [[s * 8, -5], [s * 12, -9, 1], [s * 9.6, -2]], LAMP[1], LK, .7); c.beginPath(); c.arc(0, -19, 2.4, 0, TAU); c.strokeStyle = LAMP[1]; c.lineWidth = 1.2; c.stroke(); c.restore();
}
const FOLK2 = {
  // the last lamplighter: a child inside a grown man's coat and hat
  wick() { },
  // a nun whose halo has slipped; gentle, and awake
  halewyn() { },
  // a moth pedlar, smaller than the stock
  nib() { },
  // Bram, who shoes horses that are no longer there
  bram() { },
};
{ const f0 = folk; folk = function (c, id, t) { const k = id === 'wick2' ? 'wick' : id === 'bramforge' ? 'bram' : id, F = FOLK2[k]; return F ? F(c, t, Math.sin(t * 1.6) * 1.4, id === 'bramforge') : f0(c, id, t); }; }
