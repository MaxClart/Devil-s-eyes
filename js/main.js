'use strict';
// ---------- loop, composition, game flow ----------
const canvas = document.getElementById('c'), X2D = canvas.getContext('2d', { alpha: false }); let VS = 1;
window.addEventListener('error', e => { document.getElementById('err').textContent = `${e.message}\n${(e.filename || '').split('/').pop()}:${e.lineno}`; });
function resize() { const s = Math.min(innerWidth / VW, innerHeight / VH), d = Math.min(devicePixelRatio || 1, 2); VS = Math.min(s * d, 2); canvas.width = Math.round(VW * VS); canvas.height = Math.round(VH * VS); canvas.style.width = VW * s + 'px'; canvas.style.height = VH * s + 'px'; const rs = VS > 1.3 ? 1.5 : VS > .9 ? 1 : .75; if (rs !== RS) { RS = rs; Title.bg = null; if (G.room && G.room.art && !window.NO_PAINT) { G.room.art = paintRoom(G.room); } } }
addEventListener('resize', resize);
const LM = mkCanvas(VW / 4, VH / 4), LC = LM.getContext('2d'); // light map
const VIG = (() => { const s = mkCanvas(VW / 2, VH / 2), c = s.getContext('2d'); c.scale(.5, .5); c.fillStyle = rg(c, VW / 2, VH / 2, 330, 800, 'rgba(4,1,8,0)', 'rgba(4,1,8,.72)'); c.fillRect(0, 0, VW, VH); return s; })();
const GAZE = (() => { const s = mkCanvas(VW / 2, VH / 2), c = s.getContext('2d'), r = rng(12); c.scale(.5, .5); c.fillStyle = rg(c, VW / 2, VH / 2, 250, 760, 'rgba(120,0,16,0)', 'rgba(120,0,16,.75)'); c.fillRect(0, 0, VW, VH); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; for (const [p, w] of growVeins(r, VW / 2 + Math.cos(a) * 790, VH / 2 + Math.sin(a) * 470, a + PI, r(150, 330), r(3, 8), [], .35)) line(c, p, 'rgba(170,6,24,.75)', w); } return s; })();
const FOG = (() => { const s = mkCanvas(512, 256), c = s.getContext('2d'), r = rng(5); for (let i = 0; i < 60; i++) { const x = r(512), y = r(60, 196), q = r(30, 90); for (const o of [-512, 0, 512]) { c.fillStyle = rg(c, x + o, y, 0, q, 'rgba(255,255,255,.09)', 'rgba(255,255,255,0)'); c.fillRect(x + o - q, y - q, q * 2, q * 2); } } return s; })(), fogTint = {};
function fogFor(b) { if (!fogTint[b]) { const s = mkCanvas(512, 256), c = s.getContext('2d'); c.drawImage(FOG, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = rgb(BIOME[b].fog); c.fillRect(0, 0, 512, 256); fogTint[b] = s; } return fogTint[b]; }

function newGame() { startOpening(); }
function begin(st) { const h = G.hero, s = G.shrine; document.body.classList.add('play'); G.region = null; G.gazing = false; loadRoom(s.room); h.x = s.x; h.y = s.y; h.vx = h.vy = 0; h.dir = 1; h.hp = h.maxhp; h.safe = [h.x, h.y]; h.inv = 1; h.to(st); h.snapCloth(); snapCam(); G.fade = 1; In.clear(); Save.write(); }
function continueGame() { const d = Save.read(); if (!d) return newGame(); const h = G.hero = new Hero(); G.flags = d.flags; G.visited = d.visited; G.play = d.play; G.stain = d.stain; G.shrine = d.shrine; G.dead = {}; for (const k of ['tears', 'relics', 'worn', 'maxhp', 'maxblood', 'weapon', 'ab']) h[k] = d[k]; G.state = 'play'; begin('sit'); }
function toTitle() { G.state = 'title'; G.cards = G.dlg = G.shop = G.choice = G.banner = G.bossCard = null; G.boss = null; G.foes = []; G.later = null; Title.t = 0; Title.sel = 0; Title.ask = 0; In.clear(); document.body.classList.remove('play'); Snd.play('title'); }
function respawn() { const h = G.hero; h.blood = 0; G.dead = {}; h.rip = 0; begin('sit'); }

function update(rdt) {
  In.poll(); G.time += rdt; if (G.trans) { const t = G.trans; t.t += rdt; const D = t.quick ? .16 : .24; G.fade = t.out ? clamp(t.t / D, 0, 1) : clamp(1 - t.t / .34, 0, 1); if (t.out && t.t >= D) { t.out = false; t.t = 0; const g = t.go; g(); skipFrame = true; } else if (!t.out && t.t > .34) { G.trans = null; G.fade = 0; } } else G.fade = Math.max(0, (G.fade || 0) - rdt * 2);
  if (G.hazT > 0) G.hazT -= rdt; switch (G.state) {
    case 'title': updateTitle(rdt); return; case 'cards': updateCards(rdt); return; case 'cine': updateCine(rdt); return; case 'dialog': updateDialog(rdt); idle(rdt); return; case 'award': updateAward(rdt); return; case 'shop': updateShop(rdt); return; case 'pause': updatePause(rdt); return; case 'choice': updateChoice(rdt); return;
  }
  if (G.wantPause) { G.wantPause = false; if (!G.trans && G.hero.state !== 'dead') { openPause(2); return; } } if (!G.trans && G.hero.state !== 'dead' && G.hero.state !== 'wake') { if (In.hit.map) return openPause(1); if (In.hit.pause) return openPause(0); }
  G.play += rdt; if (G.later) { G.later.t -= rdt; if (G.later.t <= 0) { const f = G.later.fn; G.later = null; f(); return; } }
  if (G.hitstop > 0) { G.hitstop -= rdt; G.held = G.held || {}; for (const a in In.hit) if (In.hit[a]) G.held[a] = 1; for (const a in In.rel) if (In.rel[a]) G.held['-' + a] = 1; updateCam(rdt); return; } if (G.held) { for (const a in G.held) if (a[0] === '-') In.rel[a.slice(1)] = true; else In.hit[a] = true; G.held = null; } let ts = 1; if (G.slow > 0) { G.slow -= rdt; ts = .28; } let dt = rdt * ts; const n = Math.max(1, Math.ceil(dt / .0125)); dt /= n;
  G.gaze = damp(G.gaze, G.gazing ? 1 : 0, 9, rdt); G.hurtT = Math.max(0, (G.hurtT || 0) - rdt * 1.6);
  const hit0 = In.hit; for (let i = 0; i < n; i++) { if (i) { In.hit = {}; In.rel = {}; } if (!(G.trans && G.trans.out)) G.hero.update(dt); for (const f of G.foes) if (!f.dead) f.update(dt * (G.slow > 0 ? .6 : 1)); G.foes = G.foes.filter(f => !f.dead); updateShots(dt * (G.slow > 0 ? .6 : 1)); FX.update(dt); if (G.state !== 'play') break; }
  In.hit = hit0; if (G.state === 'play') { updateWorld(rdt); checkExits(); } updateCam(rdt); look(rdt);
  if (G.hero.state === 'dead') { G.deadT += rdt; if (G.deadT > 3.1 && !G.trans) G.trans = { t: 0, out: true, go: respawn }; }
}
function idle(dt) { if (G.hero && G.room) { const h = G.hero; h.vx = 0; if (h.state === 'move') { h.animate(dt); h.cloth(dt); } FX.update(dt); updateCam(dt); for (const o of G.things) if (o.update && o.t !== 'boss') o.update(dt); for (const f of G.foes) f.t += dt; look(dt); } }
// the pendant watches whatever wants to kill him, or whatever he is meant to find
function look(dt) { const h = G.hero; let b = null, bd = 900; for (const f of G.foes) { const d = dist(f.x, f.y - f.h / 2, h.x, h.y - 70); if (d < bd) { bd = d; b = [f.x, f.y - f.h / 2]; } } if (!b) for (const o of G.things) if (['verse', 'vessel', 'relic', 'ore', 'shrine', 'npc'].includes(o.t)) { const d = dist(o.x, o.y, h.x, h.y); if (d < bd) { bd = d; b = [o.x, o.y - 50]; } } const a = b ? Math.atan2(b[1] - h.y + 75, b[0] - h.x) : h.dir > 0 ? 0 : PI, k = b ? .85 : .3; h.look = h.look || [0, 0]; h.look[0] = damp(h.look[0], Math.cos(a) * k, 8, dt); h.look[1] = damp(h.look[1], Math.sin(a) * k, 8, dt); }

function drawWorld(c, dt) {
  const R = G.room, A = R.art, cx = G.cam.x + G.cam.sx, cy = G.cam.y + G.cam.sy, W = R.w * T, H = R.h * T, B = BIOME[R.b], h = G.hero;
  const X = clamp(cx, 0, Math.max(0, W - VW)), Y = clamp(cy, 0, Math.max(0, H - VH)); c.fillStyle = rgb(B.ink); c.fillRect(0, 0, VW, VH);
  A.layers.forEach((l, i) => { c.drawImage(l.cv, -X * l.f + (cx - X) * l.f, -Y * l.f + (cy - Y) * l.f, l.w, l.h); if (!i && G.skyBack) G.skyBack(c, R, -X * l.f + (cx - X) * l.f, -Y * l.f + (cy - Y) * l.f); if (i > 0) { const s = (G.time * (6 + i * 7) + X * (l.f + .1)) % 1400; c.globalAlpha = INKZONE[R.b] ? .22 : .5; const fg = G.skyFog && G.skyFog(R.b) || fogFor(R.b); for (let k = -1; k < 2; k++) c.drawImage(fg, k * 1400 - s, 250 + i * 70 - (Y * l.f) % 200, 1400, 420); c.globalAlpha = 1; } });
  c.save(); c.translate(-cx, -cy); const sx = clamp(cx, 0, W), sy = clamp(cy, 0, H), sw = Math.min(VW + 2, W - sx), sh = Math.min(VH + 2, H - sy); if (A.main && sw > 0 && sh > 0) c.drawImage(A.main, sx * RS, sy * RS, sw * RS, sh * RS, sx, sy, sw, sh);
  drawPhantoms(c); FX.decals(c); for (const o of G.things) if (o.x > cx - 220 && o.x < cx + VW + 220) o.draw(c); drawGates(c);
  for (const l of R.lights) if (l.f === 2 && l.x > cx - 40 && l.x < cx + VW + 40 && l.y > cy - 40 && l.y < cy + VH + 40 && R.b !== 'weald') flame(c, l.x, l.y + 6, .9, G.time + l.x);
  for (const f of G.foes) if (f.x > cx - 400 && f.x < cx + VW + 400) f.draw(c); h.draw(c); if (G.skyWorld) G.skyWorld(c, dt); drawShots(c); FX.draw(c); drawLiquid(c); c.fillStyle = rgb(B.ink); if (cx < 0) c.fillRect(cx - 5, cy - 5, -cx + 5, VH + 10); if (cx + VW > W) c.fillRect(W, cy - 5, cx + VW - W + 5, VH + 10); if (cy < 0) c.fillRect(cx - 5, cy - 5, VW + 10, -cy + 5); if (cy + VH > H) c.fillRect(cx - 5, H, VW + 10, cy + VH - H + 5); c.restore();
  FX.ambient(c, dt); if (A.fore) { c.globalAlpha = .93; { const F = A.fore, fh = F.cv.height / 2, x = -X * F.f; c.drawImage(F.cv, 0, 0, F.cv.width, fh, x, -Y * .5, F.w, VH / 2); c.drawImage(F.cv, 0, fh, F.cv.width, fh, x, VH / 2 + (H - VH - Y) * .5, F.w, VH / 2); } c.globalAlpha = 1; }
  // lighting: regional ambience, lamps, the hero's own pallor, the Eye
  LC.globalCompositeOperation = 'source-over'; LC.setTransform(1, 0, 0, 1, 0, 0); const am = mix(B.amb, [120, 30, 40], G.gaze * .4); LC.fillStyle = rgb(am); LC.fillRect(0, 0, LM.width, LM.height); LC.setTransform(.25, 0, 0, .25, -cx * .25, -cy * .25); const L = (x, y, r, col, a) => { if (x > cx - r && x < cx + VW + r && y > cy - r && y < cy + VH + r) glow(LC, x, y, r, col, a); };
  for (const l of R.lights) if (l.r) L(l.x, l.y, l.r * 1.5 * (1 + Math.sin(G.time * 9 + l.x) * .025), l.col, .62); for (const o of G.things) if (o.light) L(o.x, o.y - 50, o.light.r * 1.4, o.light.col, .6); L(h.x, h.y - 60, 300, [236, 236, 255], .62); if (!h.noEye) L(h.x, h.y - 74, 130 + h.pulse * 170 + G.gaze * 150, RED, .25 + h.pulse * .5 + G.gaze * .4); for (const s of G.shots) L(s.x, s.y, 150, s.col || [255, 200, 170], .5); for (const f of G.foes) L(f.x, f.y - f.h * .6, f.isBoss ? 420 : 150, f.isBoss ? mix(f.col, [255, 255, 255], .5) : [210, 210, 230], f.isBoss ? .55 : .32); for (const [x, y, w] of R.def.W || []) if (R.b !== 'cathedral') for (let i = 0; i < w; i += 6) L((x + i) * T, y * T, 260, LIQUID[R.b][2], .5);
  if (G.skyLamp) G.skyLamp(L);
  c.globalCompositeOperation = 'multiply'; c.drawImage(LM, 0, 0, VW, VH); c.globalCompositeOperation = 'source-over';
  c.save(); c.translate(-cx, -cy); for (const l of R.lights) if (l.r && l.x > cx - 200 && l.x < cx + VW + 200) glow(c, l.x, l.y, l.r * .62, l.col, .26); c.restore(); if (G.skyFront) G.skyFront(c);
  if (G.gaze > .02) { c.globalAlpha = G.gaze * (.75 + Math.sin(G.time * 4) * .1); c.drawImage(GAZE, 0, 0, VW, VH); c.globalAlpha = 1; } c.drawImage(INKZONE[R.b] ? inkVig(R.b) : VIG, 0, 0, VW, VH);
  if (G.slow > 0 && h.rip > 0) { c.fillStyle = `rgba(90,0,12,${Math.min(.3, G.slow)})`; c.fillRect(0, 0, VW, VH); } if (G.hurtT > 0) { c.globalAlpha = G.hurtT * .8; c.drawImage(GAZE, 0, 0, VW, VH); c.globalAlpha = 1; } if (h.state === 'dead') Dk.death(c, G.deadT);
}
function draw(dt) {
  const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'medium';
  if (G.state === 'title') drawTitle(c); else if (G.state === 'cine') drawOpening(c); else if (G.state === 'cards') drawCards(c); else if (G.room) { drawWorld(c, G.state === 'play' ? dt : 0); if (!['award', 'choice', 'pause', 'cards'].includes(G.state) && !(G.dlg && G.dlg.boss)) { inkPad(c, G.room.b); inkEdge = INKPALE[G.room.b] || G.room.b === 'depths'; drawHUD(c, dt); inkEdge = false; } if (G.dlg) drawDialog(c); if (G.state === 'award') drawAward(c); if (G.state === 'shop') drawShop(c); if (G.state === 'pause') drawPause(c); if (G.state === 'choice') drawChoice(c); }
  if (G.fade > 0) { c.fillStyle = `rgba(3,1,5,${G.fade})`; c.fillRect(0, 0, VW, VH); Dk.blink(c, G.fade); } if (G.fps) text(c, String(Math.round(1000 / fpsA)), VW - 12, 18, 13, '#8f8', 'right');
}
let last = 0, skipFrame = false, fpsA = 16; const PERF = { n: 0, sum: 0, max: 0 };
function frame(now) { requestAnimationFrame(frame); if (window.MANUAL) return; let dt = Math.min((now - last) / 1000, 1 / 24); if (skipFrame) { dt = 1 / 60; skipFrame = false; } fpsA = lerp(fpsA, now - last, .05); last = now; if (dt <= 0) return; const t0 = performance.now(); update(dt); draw(dt); const e = performance.now() - t0; PERF.n++; PERF.sum += e; PERF.max = Math.max(PERF.max, e); }
resize(); requestAnimationFrame(t => { last = t; frame(t); });
