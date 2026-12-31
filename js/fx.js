'use strict';
// ---------- particles, blood, shockwaves, ambient life ----------
const FX = {
  p: [], amb: [], clear() { this.p = []; this.amb = []; },
  add(o) { if (this.p.length > 900) this.p.shift(); o.t = 0; o.s = o.s || 2; this.p.push(o); return o; },
  blood(x, y, dir, n, pow = 1) { for (let i = 0; i < n; i++) { const a = rnd(-1, .55), v = rnd(120, 620) * pow; this.add({ k: 'blood', x: x + rnd(-8, 8), y: y + rnd(-14, 14), vx: dir * Math.cos(a) * v + rnd(-60, 60), vy: Math.sin(a) * v - 90, g: 1500, life: rnd(.5, 1.3), s: rnd(1.2, 4.2) }); } },
  burst(x, y, n, col, v = 260) { for (let i = 0; i < n; i++) { const a = rnd(TAU), q = rnd(.2, 1) * v; this.add({ k: 'mote', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, drag: 3.2, life: rnd(.4, 1), s: rnd(1.2, 3.4), col }); } },
  sparks(x, y, dir, n, col = [255, 220, 180]) { for (let i = 0; i < n; i++) { const a = rnd(-.9, .9), v = rnd(240, 760); this.add({ k: 'spark', x, y, vx: dir * Math.cos(a) * v, vy: Math.sin(a) * v, g: 700, life: rnd(.12, .4), s: rnd(1, 2.2), col }); } },
  debris(x, y, n, col) { for (let i = 0; i < n; i++) this.add({ k: 'chunk', x: x + rnd(-16, 16), y: y - rnd(10), vx: rnd(-240, 240), vy: -rnd(120, 460), g: 1500, life: rnd(.5, 1), s: rnd(2, 6), a: rnd(TAU), va: rnd(-12, 12), col }); },
  dust(x, y, n, dir = 0, col) { for (let i = 0; i < n; i++) this.add({ k: 'dust', x: x + rnd(-12, 12), y: y - rnd(4), vx: dir * rnd(20, 130) + rnd(-50, 50), vy: -rnd(8, 60), drag: 3, life: rnd(.3, .8), s: rnd(5, 15), col: col || BIOME[G.room.b].fog }); },
  ring(x, y, r, col, life = .5, w = 5) { this.add({ k: 'ring', x, y, vx: 0, vy: 0, r, col, life, w }); },
  slash(x, y, a, len, col = [255, 235, 230]) { this.add({ k: 'slash', x, y, vx: 0, vy: 0, a, len, life: .16, col }); },
  feathers(x, y, n) { for (let i = 0; i < n; i++) this.add({ k: 'feather', x: x + rnd(-20, 20), y: y + rnd(-20, 20), vx: rnd(-170, 170), vy: rnd(-190, 60), drag: 2.4, g: 100, life: rnd(.9, 2), s: rnd(5, 10), a: rnd(TAU), va: rnd(-4, 4) }); },
  petals(x, y, n, col = [170, 20, 44]) { for (let i = 0; i < n; i++) this.add({ k: 'petal', x: x + rnd(-24, 24), y: y + rnd(-24, 24), vx: rnd(-220, 220), vy: rnd(-260, 60), drag: 2.2, g: 130, life: rnd(.8, 2), s: rnd(3, 6), a: rnd(TAU), va: rnd(-5, 5), col }); },
  tears(x, y, n) { const big = Math.floor(n / 5), small = n % 5; for (let i = 0; i < big + small; i++) this.add({ k: 'tear', x, y, vx: rnd(-230, 230), vy: -rnd(160, 440), g: 1000, life: 30, s: i < big ? 5.4 : 3.4, v: i < big ? 5 : 1 }); },
  text(x, y, s, col = '#fff', size = 20) { this.add({ k: 'text', x, y, vx: 0, vy: -34, life: .9, txt: s, css: col, s: size }); },
  update(dt) {
    const h = G.hero;
    for (let i = this.p.length - 1; i >= 0; i--) {
      const p = this.p[i]; p.t += dt; if (p.t >= p.life) { this.p.splice(i, 1); continue; }
      if (p.g) p.vy += p.g * dt; if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.va) p.a += p.va * dt;
      if (p.k === 'blood' && p.vy > 0 && blockedAt(p.x, p.y, {})) { G.decals.push({ x: p.x, y: Math.floor(p.y / T) * T - 1, s: p.s * rnd(1.4, 3), a: 1 }); if (G.decals.length > 150) G.decals.shift(); this.p.splice(i, 1); continue; }
      if (p.k === 'tear') { if (blockedAt(p.x, p.y + 4, {}) && p.vy > 0) { p.y -= p.vy * dt; p.vy *= -.42; p.vx *= .7; } const d = dist(p.x, p.y, h.x, h.y - 50); if (p.t > .35 && d < 190) { p.g = 0; const k = 900 * dt; p.vx += (h.x - p.x) / d * k * 2; p.vy += (h.y - 50 - p.y) / d * k * 2; p.vx *= .94; p.vy *= .94; } if (d < 34 && p.t > .25 || p.t > 14) { h.tears += p.v; G.tearPop = 1; Snd.s('tear'); this.p.splice(i, 1); } }
    }
    for (const d of G.decals) d.a -= dt * .03; if (G.decals.length && G.decals[0].a <= 0) G.decals.shift();
  },
  draw(c) {
    for (const p of this.p) {
      const t = p.t / p.life, a = 1 - t;
      switch (p.k) {
        case 'blood': { const v = Math.hypot(p.vx, p.vy) || 1, l = Math.min(26, 4 + v * .034), ux = p.vx / v, uy = p.vy / v, s = p.s * (t < .7 ? 1 : (1 - t) / .3); for (const [k, col] of s > 1.6 ? [[1.3, '#22030c'], [0, t < .35 ? '#e8203a' : '#a50d24']] : [[0, '#c01630']]) { const q = s + k; c.fillStyle = col; c.beginPath(); c.moveTo(p.x - ux * (l + k), p.y - uy * (l + k)); c.lineTo(p.x - uy * q, p.y + ux * q); c.arc(p.x, p.y, q, Math.atan2(ux, -uy), Math.atan2(-ux, uy), true); c.closePath(); c.fill(); } break; }
        case 'mote': glow(c, p.x, p.y, p.s * 4.2, p.col, a); break;
        case 'spark': c.strokeStyle = rgb(p.col, a); c.lineWidth = p.s; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .025, p.y - p.vy * .025); c.stroke(); break;
        case 'chunk': c.save(); c.translate(p.x, p.y); c.rotate(p.a); { const s = p.s * Math.min(1, a * 3); poly(c, [[-s, -s * .3], [-s * .2, -s * .8], [s * .9, -s * .4], [s * .6, s * .7], [-s * .6, s * .6]], rgb(p.col), '#0d0a16', 1.4); } c.restore(); break;
        case 'dust': { const q = p.s * (.5 + easeOut(t) * .75) * (t > .45 ? 1 - Math.pow((t - .45) / .55, 1.5) : 1); if (q > .5) { const al = c.globalAlpha; c.globalAlpha = al * .5; ell(c, p.x, p.y - p.s * .3, q, q * .86, rgb(toned(p.col, .3))); c.globalAlpha = al * .28; ell(c, p.x + q * .16, p.y - p.s * .3 + q * .2, q * .78, q * .62, rgb(toned(p.col, -.25))); c.globalAlpha = al; } break; }
        case 'ring': { const q = easeOut(t) * p.r, w = p.w * 2.2 * a * a + .4; for (const [k, col] of [[2, 'rgba(18,4,12,' + a * .7 + ')'], [0, rgb(toned(p.col, .25), a)]]) { c.beginPath(); c.arc(p.x, p.y, q + w * .5 + k, 0, TAU); c.arc(p.x + w * .3, p.y + w * .2, Math.max(0, q - w * .5 - k), 0, TAU, true); c.fillStyle = col; c.fill(); } break; }
        // a cut: long ink stroke, white heart, and a ragged burst behind it
        case 'slash': { glow(c, p.x, p.y, p.len * 1.2, RED, a * .8); c.save(); c.translate(p.x, p.y); c.rotate(p.a); const L = p.len * (.75 + easeOut(t) * .75), w = 13 * a * a + .3, r = rng(Math.abs(p.x * 7 | 0)); if (t < .6) { const R = p.len * (.36 + t * .5); for (const [k, col] of [[4, '#1c0410'], [0, '#e0203a']]) { c.beginPath(); for (let i = 0; i < 22; i++) { const an = i / 22 * TAU, q = (i % 2 ? R * .34 : R * (.55 + (Math.sin(i * 12.9 + p.x) * .5 + .5) * .6)) * (1 - t * .9) + k; c.lineTo(Math.cos(an) * q, Math.sin(an) * q * .8); } c.closePath(); c.fillStyle = col; c.fill(); } } for (const [k, col] of [[5, '#1c0410'], [0, rgb(p.col)]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-L - k * 2, 0); c.quadraticCurveTo(0, -w - k, L + k * 2, 0); c.quadraticCurveTo(0, w + k, -L - k * 2, 0); c.fill(); } c.rotate(1.25); c.fillStyle = '#fffaf2'; const M = L * .42, u = w * .6; c.beginPath(); c.moveTo(-M, 0); c.quadraticCurveTo(0, -u, M, 0); c.quadraticCurveTo(0, u, -M, 0); c.fill(); c.restore(); break; }
        // something that has not slept in years finally closes its eye
        case 'rest': { const q = p.s, y = p.y - easeOut(t) * 34, o = clamp(1 - t * 2.6, 0, 1), al = c.globalAlpha; c.save(); c.globalAlpha = al * clamp(a * 2.4, 0, 1); glow(c, p.x, y, q * 3.4, p.col, .7 * a); c.translate(p.x, y); for (const [lw, col] of [[6, '#14081a'], [2.6, '#fff6ea']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(-q, 0); c.quadraticCurveTo(0, q * .95, q, 0); c.stroke(); if (o > .04) { c.beginPath(); c.moveTo(-q, 0); c.quadraticCurveTo(0, q * .95 - q * 1.9 * o, q, 0); c.stroke(); } for (let i = -2; i <= 2; i++) { const X = i * q * .4, Y = q * .48 * (1 - i * i * .16); c.beginPath(); c.moveTo(X, Y); c.lineTo(X * 1.22, Y + q * .32); c.stroke(); } } if (o > .25) { ell(c, 0, 0, q * .3, q * .34 * o, '#e0203a'); } c.restore(); break; }
        case 'feather': c.save(); c.translate(p.x, p.y); c.rotate(p.a + Math.sin(p.t * 5) * .4); c.globalAlpha = Math.min(1, a * 2); c.fillStyle = '#f6f5ff'; c.beginPath(); c.ellipse(0, 0, p.s, p.s * .27, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,124,160,.8)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-p.s * 1.3, 0); c.lineTo(p.s * .9, 0); c.stroke(); c.globalAlpha = 1; c.restore(); break;
        case 'petal': c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, .45 + Math.sin(p.t * 7) * .35); ell(c, 0, 0, p.s, p.s * .75, rgb(p.col, Math.min(1, a * 2))); c.restore(); break;
        case 'tear': blob(c, [[p.x, p.y - p.s * 1.5], [p.x + p.s * .8, p.y + p.s * .2], [p.x, p.y + p.s], [p.x - p.s * .8, p.y + p.s * .2]], '#cfe9ff', '#33557f', .9); glow(c, p.x, p.y, p.s * 3.4, [150, 205, 255], .55); break;
        case 'text': c.globalAlpha = Math.min(1, a * 2); c.font = `italic ${p.s}px Georgia`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(8,2,10,.75)'; c.strokeText(p.txt, p.x, p.y); c.fillStyle = p.css; c.fillText(p.txt, p.x, p.y); c.globalAlpha = 1; break;
      }
    }
  },
  decals(c) { for (const d of G.decals) { c.fillStyle = `rgba(120,4,18,${clamp(d.a, 0, 1) * .85})`; c.beginPath(); c.ellipse(d.x, d.y, d.s * 1.6, d.s * .42, 0, 0, TAU); c.fill(); } },
  // floating life in the air, kept in screen space with light parallax
  ambient(c, dt) {
    const k = BIOME[G.room.b].mote, col = BIOME[G.room.b].light; while (this.amb.length < 54) this.amb.push({ x: rnd(VW), y: rnd(VH), z: rnd(.4, 1.5), p: rnd(TAU), s: rnd(.7, 1.6) });
    for (const m of this.amb) {
      m.p += dt; const up = k === 'ember' ? -42 : k === 'bubble' ? -24 : k === 'spore' ? -11 : k === 'dust' ? 5 : 26; m.y += up * dt * m.z; m.x += (Math.sin(m.p * .9) * 15 + (k === 'petal' || k === 'feather' ? -26 : 6)) * dt * m.z;
      let x = (m.x - G.cam.x * m.z * .8) % (VW + 60), y = (m.y - G.cam.y * m.z * .8) % (VH + 60); if (x < 0) x += VW + 60; if (y < 0) y += VH + 60; x -= 30; y -= 30; const s = m.s * m.z;
      if (k === 'petal') { c.save(); c.translate(x, y); c.rotate(m.p); c.scale(1, .4 + Math.abs(Math.sin(m.p * 1.7)) * .6); ell(c, 0, 0, s * 4, s * 2.8, m.s > 1.2 ? 'rgba(20,8,18,.8)' : 'rgba(160,22,48,.75)'); c.restore(); }
      else if (k === 'feather') { c.save(); c.translate(x, y); c.rotate(Math.sin(m.p) * .9); INKZONE[G.room.b] ? quill(c, s * 7) : ell(c, 0, 0, s * 5.5, s * 1.4, 'rgba(250,248,255,.6)'); c.restore(); }
      else if (k === 'bubble') { c.strokeStyle = 'rgba(170,236,250,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, s * 2.8, 0, TAU); c.stroke(); }
      else glow(c, x, y, s * (k === 'ember' ? 5 : 6), k === 'dust' ? [200, 214, 240] : col, (k === 'dust' ? .24 : .55) * (.6 + Math.sin(m.p * 2) * .4));
    }
  }
};
