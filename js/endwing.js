'use strict';
// ---------- THE ENDING: her black wings with real joints (Max's drawing, 2026-12-25: they shoot straight up out of her back while she crouches) ----------
// DW.wing(c, x, y, o)  shoulder at x, y.  o: s side (-1 | 1), S size (px of the whole wing), a [upper arm, forearm, hand] angles (0 = up, + = outwards), spread 0..1 (feathers fanned open), len 0..1 (how far it has grown out), t, wind, seed, back (far wing, darker)
{
  const { quill } = DW, P2 = Math.PI * 2; const F = [];
  // one long feather, drawn once: black vane with ink hatching, a violet quill and a pale lit edge. Root at (12, 40), tip at the right
  function feather(k) {
    const W = 640, H = 80, cv = mkCanvas(W, H), c = cv.getContext('2d'), r = rng(900 + k), m = 40, top = x => m - 5 - (24 + (k % 3) * 3) * Math.pow(Math.sin(Math.min(1, x * 1.03 + .03) * Math.PI * (x < .5 ? 1 : .985)), .55) * (x < .12 ? x / .12 : 1), bot = x => m + 5 + (16 - (k % 2) * 3) * Math.pow(Math.sin(Math.min(1, x + .02) * Math.PI), .5) * (x < .1 ? x / .1 : 1), X = x => 12 + x * (W - 24);
    const out = () => { c.beginPath(); c.moveTo(X(0), m); for (let i = 0; i <= 40; i++) { const x = i / 40; c.lineTo(X(x), x > .985 ? m : top(x)); } let nick = -1; for (let i = 40; i >= 0; i--) { const x = i / 40; if (i === 27 - k % 4 * 4 || i === 13 + k % 3 * 3) { c.lineTo(X(x), bot(x)); c.lineTo(X(x - .012), m + 7); c.lineTo(X(x - .03), bot(x - .03)); } else c.lineTo(X(x), x > .985 ? m : bot(x)); } c.closePath(); };
    out(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a4256'); g.addColorStop(.3, '#1d1726'); g.addColorStop(.55, '#0d0914'); g.addColorStop(1, '#1a0f1c'); c.fillStyle = g; c.fill(); c.save(); c.clip();
    c.lineCap = 'round'; for (let i = 0; i < 74; i++) { const x = r(.03, .97), s = r() < .5 ? -1 : 1, l = r(14, 44); c.strokeStyle = r() < .28 ? 'rgba(150,140,170,.5)' : 'rgba(0,0,0,.75)'; c.lineWidth = r(.6, 1.7); c.beginPath(); c.moveTo(X(x), m); c.quadraticCurveTo(X(x) + l * .6, m + s * 8, X(x) + l, m + s * 30); c.stroke(); }
    { const v = c.createLinearGradient(0, 0, W, 0); v.addColorStop(.7, 'rgba(120,36,190,0)'); v.addColorStop(.93, 'rgba(120,36,190,.6)'); v.addColorStop(1, 'rgba(190,60,230,.9)'); c.fillStyle = v; c.fillRect(0, 0, W, H); } // black that runs out into violet (Max's picture 4)
    c.strokeStyle = 'rgba(225,215,240,.55)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 2; i < 38; i++) c.lineTo(X(i / 40), top(i / 40) + 2.6); c.stroke(); c.restore();
    c.strokeStyle = '#6d1fa8'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(2, m); c.quadraticCurveTo(W * .5, m - 3, W * .9, m); c.stroke(); c.strokeStyle = 'rgba(214,90,255,.6)'; c.lineWidth = 1; c.stroke(); out(); c.strokeStyle = '#050208'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); return cv;
  }
  const get = k => F[k % 6] || (F[k % 6] = feather(k % 6));
  DW.warmWing = () => { for (let i = 0; i < 6; i++) get(i); };
  const mix = (a, b, k) => a + (b - a) * k;
  DW.wing = function (c, x, y, o) {
    const s = o.s || 1, S = o.S * (o.len === undefined ? 1 : Math.max(.02, o.len)), sp = o.spread === undefined ? 1 : o.spread, t = o.t || 0, wd = o.wind || 0, r = rng(o.seed || 5), A = o.a; const L = [.24 * S, .25 * S, .2 * S], J = [[0, 0]], D = A.map(a => [Math.sin(a), -Math.cos(a)]); for (let i = 0; i < 3; i++) J.push([J[i][0] + D[i][0] * L[i], J[i][1] + D[i][1] * L[i]]);
    c.save(); c.translate(x, y); c.scale(s, 1); if (o.a2 !== undefined) c.globalAlpha = o.a2;
    // where a feather sits along the arm (0..3) and where it points. The trailing side is the inner / lower side
    const at = q => { const i = Math.min(2, Math.floor(q)), k = q - i; return [mix(J[i][0], J[i + 1][0], k), mix(J[i][1], J[i + 1][1], k)]; };
    const tip = A[2], [sh, el] = o.fan || [A[0] + 1.6, A[1] + 1.05]; const fold = A[2] + .12;
    const dir = q => { const open = q < 1 ? mix(sh, el, q) : q < 2 ? mix(el, mix(el, tip, .55), q - 1) : mix(mix(el, tip, .55), tip - .06, Math.pow(q - 2, .8)); return mix(fold + (3 - q) * .1, open, sp); };
    const put = (q, l, w, k, j) => { const p = at(q), a = dir(q) + r(-.035, .035) + Math.sin(t * 2.1 + q * 2.4 + j) * .014 * (1 + wd * 3) + wd * .05 * q; c.save(); c.translate(p[0], p[1]); c.rotate(a - Math.PI / 2); c.scale(l / 616, (w / 80) * (.35 + .65 * sp) * (k % 2 ? 1 : 1)); c.drawImage(get(k), -12, -40); c.restore(); };
    const flen = q => S * (q < 1 ? mix(.2, .3, q) : q < 2 ? mix(.3, .42, q - 1) : mix(.42, .66, Math.sin((q - 2) * Math.PI * .56) / Math.sin(Math.PI * .56)));
    for (let i = 0; i < 33; i++) { const q = .12 + 2.88 * i / 32; put(q, flen(q) * r(.95, 1.05), S * mix(.058, .074, q / 3), i, i); }
    for (const [n, f, w] of [[30, .56, .05], [30, .33, .042], [26, .19, .034]]) for (let i = 0; i < n; i++) { const q = .06 + 2.8 * i / (n - 1); put(q, flen(q) * f * r(.92, 1.08), S * w, i + n, i); }
    // the arm: a dark limb with a lit leading edge and thorns on the joints
    const N = J.map(p => p.slice()); const w = [.016, .015, .011, .003].map(v => v * S); c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 4; i++) { const d = D[Math.min(2, i)], e = D[Math.max(0, i - 1)], nx = -(d[1] + e[1]) / 2, ny = (d[0] + e[0]) / 2; N[i] = [nx, ny]; c.lineTo(J[i][0] - nx * w[i], J[i][1] - ny * w[i]); } for (let i = 3; i >= 0; i--) c.lineTo(J[i][0] + N[i][0] * w[i], J[i][1] + N[i][1] * w[i]); c.closePath(); c.fillStyle = '#17111f'; c.fill(); c.strokeStyle = '#050208'; c.lineWidth = Math.max(1.4, S * .004); c.stroke();
    c.strokeStyle = 'rgba(214,202,232,.75)'; c.lineWidth = S * .0032; c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(J[i][0] - N[i][0] * w[i] * .6, J[i][1] - N[i][1] * w[i] * .6); c.stroke();
    for (let i = 0; i < 34; i++) { const q = .02 + 2.5 * i / 33, p = at(q), k = Math.min(2, Math.floor(q)), a = A[k] + r(.25, .6); c.save(); c.translate(p[0] - Math.cos(A[k]) * S * .012, p[1] - Math.sin(A[k]) * S * .012); c.rotate(a - Math.PI / 2); c.scale(S * r(.08, .115) / 616, S * .034 / 80); c.drawImage(get(i), -12, -40); c.restore(); }
    for (const i of [1, 2]) { const a = (A[i - 1] + A[i]) / 2 - Math.PI / 2 - .9; c.save(); c.translate(J[i][0], J[i][1]); c.rotate(a); c.fillStyle = '#a02be0'; c.strokeStyle = '#050208'; c.lineWidth = S * .003; c.beginPath(); c.moveTo(-S * .012, -S * .012); c.quadraticCurveTo(S * .02, -S * .01, S * .042, 0); c.quadraticCurveTo(S * .016, S * .005, -S * .008, S * .014); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.restore();
  };
}
