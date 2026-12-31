'use strict';
// ---------- ANIME finish (2026-12-23): how every living figure is painted ----------
// While figure() draws, lg()/rg() give flat bands with hard edges instead of smooth blends. The figure is then finished with one hard shadow,
// solid tapered ink strokes on the dark side, paper-white streaks on the lit side and a thin plum contour. Nothing outside figure() changes.
const ANI = { line: '#241c2e', white: ['#fbfaff', '#cfcbe2', '#9d98ba'], red: ['#b23a48', '#74182a', '#3a0a16'], skin: ['#fff8f4', '#e9d6de', '#b79bb4'], black: '#120910', paper: '#fdfbff' };
Object.assign(TN, {
  corpse: ['#e6e6da', '#a5a69c', '#3a3742'], pale: ['#f8efec', '#c6b2b8', '#4a3646'], ash: ['#c9c6d6', '#77738a', '#262132'], pitch: ['#6e6684', '#332d44', '#110d19'], bone: ['#fbf6ee', '#cdbcb6', '#5b4552'], raw: ['#d85a5c', '#86202e', '#2a0812'], hide: ['#b9807a', '#66343f', '#1f0c16'],
  sack: ['#e2d2b4', '#9b8474', '#3a2a33'], iron: ['#c6c8da', '#5c5d73', '#171622'], rust: ['#cf8058', '#6e3634', '#220e16'], gold: ['#ffe4a0', '#b8813c', '#3d2020'], linen: ['#faf6f6', '#b8aeb8', '#40384a'], drown: ['#c4e0da', '#548688', '#122a38'], moss: ['#bcc094', '#626a50', '#1d2222'], wax: ['#fdf1d6', '#cfae88', '#5a3a3a'], ember: ['#ffc070', '#c04a24', '#340c14'], gum: ['#f2a09c', '#a83a4c', '#360c1e'], violet: ['#e2ccfa', '#7e56b0', '#22143c'], silk: ['#8a7ca2', '#403454', '#130e1e'], coal: ['#786a74', '#332830', '#0e0a10'], blood: ['#f0404c', '#981424', '#30040e'],
});
// ---- gradients become bands
const lgSoft = lg, rgSoft = rg, solidHue = v => typeof v === 'string' && (v[0] === '#' || v.startsWith('rgb(') || v.endsWith(',1)'));
function celStops(st) { const n = st.length, P = st.map((s, i) => Array.isArray(s) ? s : [i / (n - 1), s]); if (n < 2 || !P.every(p => solidHue(p[1]))) return null; const o = [P[0]]; for (let i = 0; i < n - 1; i++) { const m = (P[i][0] + P[i + 1][0]) / 2, e = .012; o.push([Math.max(0, m - e), P[i][1]], [Math.min(1, m + e), P[i + 1][1]]); } o.push(P[n - 1]); return o; }
lg = function (c, x0, y0, x1, y1, ...st) { const s = CEL && celStops(st); return s ? lgSoft(c, x0, y0, x1, y1, ...s) : lgSoft(c, x0, y0, x1, y1, ...st); };
rg = function (c, x, y, r0, r1, ...st) { const s = CEL && celStops(st); return s ? rgSoft(c, x, y, r0, r1, ...s) : rgSoft(c, x, y, r0, r1, ...st); };
// ---- strokes of a loaded brush: long, tapered, few
const strokePat = (n, w, seed, col) => { const S = 160, s = mkCanvas(S, S), c = s.getContext('2d'), r = rng(seed); for (let i = 0; i < n; i++) { const x = r(S), y = r(S), L = r(34, 92), k = w * r(.5, 1.3), b = r(-5, 5), sl = .34; for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) ribbon(c, [[x + ox, y + oy], [x + ox + L * sl * .5 + b, y + oy + L * .5], [x + ox + L * sl, y + oy + L]], t => k * Math.pow(Math.sin((.04 + t * .92) * PI), 1.4) + .1, col); } return s; };
const BRUSH = strokePat(26, 3.1, 41, '#120910'), SHEEN = strokePat(17, 2.1, 97, '#fffdfd');
// z.hatch how much ink (0..1), z.tex how much sheen, z.sh the hard shadow
INKED = function (A, a, M, m, B, e) {
  const { W, H, w, h, q, s, k, z, o, rs, all, F, f } = e, sc = Math.max(.5, s * .36), T = () => new DOMMatrix([sc, 0, 0, sc, o.w * s, o.up * s]);
  const side = (img, key, d, al) => { if (al <= .01) return; rs(m); m.clearRect(0, 0, W, H); const P = patOf(m, img, key); P.setTransform(T()); m.fillStyle = P; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'destination-out'; m.drawImage(B, 0, 0, w, h, d * k * 1.9, d * k * 2.2, w * q, h * q); rs(a); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = al; all(a, M); rs(a); };
  // marker colours: everything between black and paper becomes crimson (z.mark 0..1), then the tones are pulled apart
  const mk = z.mark === undefined ? .8 : z.mark; if (mk > 0) { rs(a); a.globalAlpha = mk; a.globalCompositeOperation = 'source-atop'; const G = m; rs(G); G.clearRect(0, 0, W, H); all(G, A); G.globalCompositeOperation = 'color'; G.fillStyle = '#98283a'; G.fillRect(0, 0, W, H); G.globalCompositeOperation = 'soft-light'; G.globalAlpha = .7; all(G, A);
    rs(f); f.clearRect(0, 0, W, H); f.fillStyle = '#000'; f.fillRect(0, 0, W, H); all(f, A); f.globalCompositeOperation = 'saturation'; f.fillStyle = '#808080'; f.fillRect(0, 0, W, H); f.globalCompositeOperation = 'multiply'; all(f, F); rs(G); G.globalCompositeOperation = 'screen'; G.globalAlpha = .8; all(G, F); all(a, M); rs(a); /* the palest tones stay bare paper */ }
  side(BRUSH, 'brush', -1, z.hatch === undefined ? .8 : z.hatch); side(SHEEN, 'sheen', 1, z.tex === undefined ? .6 : z.tex);
};
