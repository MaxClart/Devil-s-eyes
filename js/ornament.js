'use strict';
// ---------- wrought silver, thorns and rubies: everything that frames the game, and the carved objects in it ----------
const AG = ['#f4f0f8', '#b5acc2', '#6c6480'], OI = '#0a0710';
const Orn = {
  cache: {},
  // draw once at screen resolution, then reuse
  once(key, w, h, fn) { const k = key + '|' + RS; if (!this.cache[k]) { if (Object.keys(this.cache).length > 60) this.cache = {}; const s = mkCanvas(Math.ceil(w * RS), Math.ceil(h * RS)), c = s.getContext('2d'); c.scale(RS, RS); fn(c); this.cache[k] = s; } return this.cache[k]; },
  metal(c, x0, y0, x1, y1) { return lg(c, x0, y0, x1, y1, ...AG); },
  // one scroll of beaten silver: ink beneath, metal above
  scroll(c, x, y, R, a, d, w = 5, turns = 1.2, col) { curl(c, x, y, R, a, d, w + 3.4, OI, turns); curl(c, x, y, R, a, d, w, col || this.metal(c, x - R, y - R, x + R, y + R), turns); },
  vine(c, p, w, col) { ribbon(c, p, t => w * Math.sin((.14 + t * .86) * PI) + .5, col || this.metal(c, p[0][0], p[0][1], p[p.length - 1][0], p[p.length - 1][1]), OI, 1.5); },
  thorn(c, x, y, a, L, w = 3.4) { poly(c, [[x + Math.cos(a + PI / 2) * w, y + Math.sin(a + PI / 2) * w], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x - Math.cos(a + PI / 2) * w, y - Math.sin(a + PI / 2) * w]], AG[1], OI, 1.3); },
  ruby(c, x, y, s, on = true) { blob(c, [[x, y - s * 1.35], [x + s * .86, y - s * .1], [x + s * .62, y + s * .8], [x, y + s * 1.15], [x - s * .62, y + s * .8], [x - s * .86, y - s * .1]], on ? lg(c, x - s, y - s, x + s, y + s, '#ff9488', '#e01c34', '#5c0414') : '#120c16', OI, 1.6); if (on) { blob(c, [[x - s * .42, y - s * .1], [x - s * .1, y - s * .72], [x - s * .06, y - s * .05], [x - s * .34, y + s * .3]], 'rgba(255,236,228,.85)'); } },
  // corner piece: two scrolls and a thorned stem along each edge
  corner(c) {
    this.vine(c, [[8, 8], [40, 5], [74, 11], [112, 8]], 4.6); this.vine(c, [[8, 8], [5, 40], [11, 74], [8, 112]], 4.6); for (const [x, y, a] of [[46, 6, -1.2], [84, 10, -1.9], [66, 10, 1.5]]) { this.thorn(c, x, y, a, 13); this.thorn(c, y, x, PI / 2 - a, 13); }
    this.scroll(c, 22, 14, 15, .35, 1, 5); this.scroll(c, 14, 22, 15, PI / 2 - .35, -1, 5); this.scroll(c, 92, 9, 9, .4, 1, 3.6); this.scroll(c, 9, 92, 9, PI / 2 - .4, -1, 3.6); blob(c, [[-5, -5], [13, 0], [17, 17], [0, 13]], this.metal(c, -5, -5, 17, 17), OI, 1.8); this.ruby(c, 7, 7, 6);
  },
  // the crest at the head of every page
  crest() { },
  page() { },
  // a drawn divider with scrolls gathered at its heart
  bar() { },
  // the great ring around the Eye, with the branch that carries the life stones
  hud() { },
  stone() { },
  boss() { },
};
function blit(c, s, x, y) { c.drawImage(s, x, y, s.width / RS, s.height / RS); }
var panel;
var rule;
// lettering cut from metal, with a thorn pulled from the first and last letters
function carved(c, s, x, y, size, cols, sp, o = {}) {
  c.font = `${size}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; if (c.letterSpacing !== undefined) c.letterSpacing = sp + 'px'; const w = c.measureText(s).width - sp; c.lineJoin = 'round'; c.strokeStyle = 'rgba(6,2,9,.92)'; c.lineWidth = size * .13; c.strokeText(s, x, y); c.fillStyle = lg(c, 0, y - size * .74, 0, y + size * .08, ...cols); c.fillText(s, x, y); c.save(); c.globalCompositeOperation = 'source-atop'; c.restore(); if (c.letterSpacing !== undefined) c.letterSpacing = '0px';
  if (o.spurs) { const m = cols[1], h = size * .68; for (const [X, Y, d, v] of [[x + size * .05, y - h + size * .02, -1, 1], [x + w - size * .05, y - size * .01, 1, 1]]) { ribbon(c, [[X, Y], [X + d * size * .3, Y + v * size * .01], [X + d * size * .62, Y + v * size * .1], [X + d * size * .8, Y + v * size * .3]], t => size * .026 * (1 - t) + .5, m, 'rgba(6,2,9,.92)', 1.4); curl(c, X + d * size * .34, Y + size * .02, size * .12, d > 0 ? -.4 : PI + .4, d, size * .03, m, 1.15); } } return w;
}

// ---------- carved things that stand in the rooms ----------
const FIGT = (c, x, y, art, o = {}) => { const B = BIOME[G.room.b]; c.save(); c.translate(x, y); figure(c, art, { w: 110, up: 170, down: 24, rim: rgb(B.rim), line: '#0b0812', shade: rgb(toned(B.ink, .06)), depth: 5, rimA: .6, lw: 1.7, ...o }); c.restore(); };
const ThingArt = {
  // two stone hands that have been holding the Eye since before the kingdom
  shrine() { },
  tablet() { },
  tears() { },
  lever() { },
  vessel() { },
  gate() { },
};

// relics: each one a small drawn object in its own thorned setting
const RELIC = {
  ring() { },
  rose() { },
  feather() { },
  choirbell() { },
  cinder() { },
  thorn() { },
  lens() { },
};
function relicIcon(c, x, y, s, id) { c.save(); c.translate(x, y); c.scale(s / 24, s / 24); for (let i = 0; i < 8; i++) Orn.thorn(c, Math.cos(i * PI / 4 + .2) * 23, Math.sin(i * PI / 4 + .2) * 23, i * PI / 4 + .5, 8, 3); ell(c, 0, 0, 25, 25, rg(c, -6, -8, 2, 28, '#4a3454', '#1b1124'), OI, 5); c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.strokeStyle = Orn.metal(c, -24, -24, 24, 24); c.lineWidth = 2.6; c.stroke(); (RELIC[id] || RELIC.lens)(c); c.restore(); }

// ---------- the map: ink and wash on a page kept too close to a candle ----------
const MapArt = {
  // little landmarks the cartographer drew beside each region's name
  mark(c, b, col) {
    const P = (p, f) => { poly(c, p, f || col, OI, 1.4); }, L = (p, w = 1.8) => ink(c, p, w, col); c.lineJoin = 'round';
    if (b === 'crypt') { c.beginPath(); Paint.arch(c, -9, 10, 18, 24); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = OI; c.lineWidth = 1.4; c.stroke(); ink(c, [[0, -7], [0, 5]], 2.4, OI); ink(c, [[-5, -3], [5, -3]], 2.4, OI); }
    else if (b === 'town') for (const [x, h, w] of [[-12, 12, 8], [0, 22, 10], [12, 14, 8]]) { P([[x - w / 2, 10], [x - w / 2, 10 - h * .6], [x + w / 2, 10 - h * .6], [x + w / 2, 10]]); P([[x - w / 2 - 2, 10 - h * .6], [x + 1, -h + 2], [x + w / 2 + 2, 10 - h * .6]]); ell(c, x, 10 - h * .35, 1.3, 2, '#ffd98c'); }
    else if (b === 'weald') for (const [x, h] of [[-10, 18], [9, 22]]) { L([[x, 11], [x + 1, 0], [x - 2, 10 - h]], 3.4); for (const s of [-1, 1]) curl(c, x, 2 - s * 3, 8, s > 0 ? -.8 : PI + .8, s, 2, col); }
    else if (b === 'cathedral') { for (let i = 0; i < 3; i++) L([[-16, 2 + i * 5], [-8, -1 + i * 5], [0, 2 + i * 5], [8, -1 + i * 5], [16, 2 + i * 5]], 2); P([[-6, -2], [-6, -11], [0, -22], [6, -11], [6, -2]]); ell(c, 0, -9, 2, 3, '#dff8ff'); }
    else if (b === 'foundry') { c.save(); c.translate(0, -2); for (let i = 0; i < 8; i++) { c.rotate(PI / 4); c.fillStyle = col; c.fillRect(-2.5, -14, 5, 7); } ell(c, 0, 0, 9.5, 9.5, col, OI, 1.4); ell(c, 0, 0, 3.6, 3.6, OI); c.restore(); }
    else if (b === 'depths') { blob(c, [[0, 11], [-11, 0], [-10, -9], [-3, -9], [0, -4], [4, -11], [11, -7], [11, 1]], col, OI, 1.5); ink(c, [[-6, -4], [0, 1], [1, 7]], 1.8, OI); }
    else { P([[-13, 4], [-15, -10], [-7, -3], [0, -15], [7, -3], [15, -10], [13, 4]]); P([[-13, 4], [13, 4], [12, 10], [-12, 10]]); Orn.ruby(c, 0, -2, 3); }
  },
  back() { },
  // a room as a hand-cut shape: wobbling ink wall, washed floor, rubble where its stone is
  room(c, id, d, col, k, here) {
    const r = rng(id.charCodeAt(0) * 97 + id.charCodeAt(1) * 13 + 5), w = d.w * k, h = d.h * k, p = [], n = Math.max(3, Math.round(w / 26)), m = Math.max(2, Math.round(h / 24)), j = 1.8; for (let i = 0; i < n; i++) p.push([w * (i + .15) / n + r(-j, j), r(-j, j)]); for (let i = 0; i < m; i++) p.push([w + r(-j, j), h * (i + .15) / m + r(-j, j)]); for (let i = 0; i < n; i++) p.push([w - w * (i + .15) / n + r(-j, j), h + r(-j, j)]); for (let i = 0; i < m; i++) p.push([r(-j, j), h - h * (i + .15) / m + r(-j, j)]);
    const C = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), A = here ? 1 : .86; c.beginPath(); curve(c, p, true); c.fillStyle = lg(c, 0, 0, 0, h, rgb(mix(C, [16, 9, 22], here ? .42 : .62)), rgb(mix(C, [16, 9, 22], here ? .66 : .82))); c.fill(); c.save(); c.clip(); for (const [a, b, W, H] of d.S || []) { const q = [[a * k - 1, b * k + r(1.5)], [(a + W / 2) * k, b * k - r(1.5)], [(a + W) * k + 1, b * k + r(1.5)], [(a + W) * k, (b + H) * k], [a * k, (b + H) * k]]; poly(c, q, rgb(mix(C, [16, 9, 22], .22)), OI, 1.1); } for (const [a, b, W] of d.P || []) ink(c, [[a * k, b * k + r(1)], [(a + W / 2) * k, b * k - .6], [(a + W) * k, b * k + r(1)]], 2.3, rgb(mix(C, [255, 255, 255], .2))); for (let i = 0; i < w / 9; i++) { const x = i * 9 + r(5); ink(c, [[x, h], [x + r(2, 5), h - r(3, 8)]], 1, 'rgba(8,4,12,.55)'); } c.restore(); c.beginPath(); curve(c, p, true); c.strokeStyle = OI; c.lineWidth = 5; c.stroke(); c.strokeStyle = rgb(mix(C, [255, 255, 255], here ? .5 : .12), A); c.lineWidth = here ? 2.6 : 1.9; c.stroke();
  },
};
