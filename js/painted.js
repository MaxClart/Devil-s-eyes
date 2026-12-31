'use strict';
// ---------- PAINTED BACKDROPS: picture files behind the rooms, listed in art/bg/list.js (2026-12-23) ----------
const PaintedBG = { img: {}, ready: [],
  load() { for (const [b, set] of Object.entries(window.PAINTED || {})) for (const k of ['back', 'mid', 'near', 'wall']) for (const f of set[k] || []) { const im = new Image(); this.ready.push(new Promise(ok => { im.onload = ok; im.onerror = () => { console.warn('painted backdrop missing: ' + f); ok(); }; })); im.src = 'art/bg' + (window.NEXT || '') + '/' + f; ((this.img[b] = this.img[b] || {})[k] = this.img[b][k] || []).push(im); } },
  pick(b, k, r) { const L = ((this.img[b] || {})[k] || []).filter(i => i.complete && i.naturalWidth); return L.length ? L[r(L.length) | 0] : null; },
  // a wide place walks through the paintings of its area one after another; each melts into the next, never mirrored
  pan() { },
  // fill the layer's height; repeat sideways, every second copy mirrored, so the joints meet
  lay(c, im, w, h, k) { const H = k, W = im.naturalWidth * H / im.naturalHeight; c.imageSmoothingQuality = 'high'; for (let i = 0, x = 0; x < w; i++, x += W) { c.save(); c.translate(x, h - H); if (i % 2) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(im, 0, 0, W + .7, H); c.restore(); } },
};
{ const L0 = Paint.layer; Paint.layer = function (b, d, c, w, h, r) {
  const back = PaintedBG.pick(b, 'back', n => PaintedBG.turn % n); if (!back) return L0.apply(this, arguments); if (!d) { const L = ((PaintedBG.img[b] || {}).back || []).filter(i => i.complete && i.naturalWidth); return PaintedBG.pan(c, L, L.indexOf(back), w, h); } if (d === 1) return;
  const im = PaintedBG.pick(b, d === 2 ? 'mid' : 'near', r); if (im) PaintedBG.lay(c, im, w, h, Math.min(h, d === 2 ? 760 : 900));
}; }
// painted ground: a square picture that repeats, in place of the sculpted wall tile
for (const b of Object.keys(MWALL)) { const M0 = MWALL[b]; MWALL[b] = () => { const im = PaintedBG.pick(b, 'wall', () => 0); return im ? { cv: im, w: im.naturalWidth / 2 || 512, h: im.naturalHeight / 2 || 512 } : M0(); }; }
// painted objects, listed in art/obj/list.js: a picture cut to the shape of the sculpted model it stands in for. A model of another size borrows the nearest one
const PaintedModel = { img: {}, fam: {}, name: k => k.replace(/[\d_]|-(?=\d)/g, ''),
  load() { for (const [k, L] of Object.entries(window.PAINTED_MODELS || {})) { const o = this.img[k] = L.map(([f, w, h, ox, oy, lit, e = 0]) => { const im = new Image(); PaintedBG.ready.push(new Promise(ok => { im.onload = im.onerror = ok; })); im.src = 'art/obj/' + f; return { im, w, h, ox, oy, lit, e }; }); (this.fam[this.name(k)] = this.fam[this.name(k)] || []).push(o); } },
  find(key, w, h) { const bd = /^body-(\w+)-(\d)-(\d)/.exec(key); // a body: the painted one of its pose and look, or another of the same pose
    if (bd) { const L = this.fam['body-' + bd[1]]; if (!L) return null; const p = (this.img[key.slice(0, key.lastIndexOf('-'))] || L[(+bd[2] * 3 + +bd[3]) % L.length])[0]; return p.im.complete && p.im.naturalWidth ? p : null; }
    const i = key.lastIndexOf('-'), k = key.slice(0, i), v = +key.slice(i + 1) || 0; let L = this.img[k]; if (!L) { let best = 1.5; for (const o of this.fam[this.name(k)] || []) { const q = o[0].w / o[0].h / (w / h), d = Math.max(q, 1 / q) + Math.abs(Math.log(o[0].w / w)) * .1; if (d < best) { best = d; L = o; } } } if (!L) return null; const p = L[v % L.length]; return p.im.complete && p.im.naturalWidth ? p : null; } };
{ const g0 = MDL.get; MDL.get = function (key, w, h) { const p = PaintedModel.find(key, w, h); if (!p) return g0.apply(this, arguments); const x = w / p.w, y = h / p.h; const ex = p.e * x, ey = p.e * y; return { cv: p.im, w: w + ex * 2, h: h + ey * 2, ox: p.ox * x + ex, oy: p.oy * y + ey, k: key, lit: p.lit ? p.lit.map(q => [q[0] * x + ex, q[1] * y + ey, q[2]]) : undefined }; }; }
PaintedModel.load();
PaintedBG.load();
// The browser may drop the pictures a room was baked into (graphics card short of memory, or its driver restarting): they come back blank, so bake them again
{ let due = 0; const again = () => { if (due) return; due = setTimeout(() => { due = 0; paintCache.clear(); MDL.all.clear(); MDL.px = 0; const r = G.room; if (r && r.art && r.art.main) { r.art = paintRoom(r); r.lights = r.art.lights || []; } }, 60); };
  const watch = cv => { if (cv && cv.addEventListener && !cv._watched) { cv._watched = 1; cv.addEventListener('contextrestored', again); } };
  const p0 = paintRoom; paintRoom = function (room) { PaintedBG.turn = Math.max(0, Object.keys(ROOMS).filter(i => ROOMS[i].b === ROOMS[room.id].b).indexOf(room.id)); KEEP.off++; let a; try { a = p0(room); } finally { KEEP.off--; } for (const v of [a.main, a.fore]) watch(v); for (const l of a.layers || []) watch(l.cv); return a; };
  const g0 = MDL.get; MDL.get = function () { KEEP.off++; try { const m = g0.apply(this, arguments); watch(m.cv); return m; } finally { KEEP.off--; } };
  // every other cached drawing (the eye, the halo, title pieces, ornaments): keep a packed copy a few seconds after it is made, one at a time, and draw it back when it is lost
  setInterval(() => { const now = performance.now(), i = KEEP.list.findIndex(e => now - e[1] > 3000); if (i < 0 || document.hidden) return; const cv = KEEP.list.splice(i, 1)[0][0].deref(); if (!cv || cv._watched || cv.width * cv.height > 4.2e6) return;
    const w = cv.width, h = cv.height; try { cv.toBlob(b => { if (b) cv.addEventListener('contextrestored', () => createImageBitmap(b).then(im => { if (cv.width !== w || cv.height !== h) return; const c = cv.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'copy'; c.drawImage(im, 0, 0); c.restore(); })); }); } catch { } }, 120); }
