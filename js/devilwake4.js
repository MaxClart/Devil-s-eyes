'use strict';
// ---------- THE WAKING, part 4: Auren's final form, the Queen's story, the merge attack, the teaser of the next land ----------
// Scenes (played with `yield* DW.run('story' | 'merge' | 'teaser')`, see devilwake3.js):
//   story  (42 s): inside the Eye, the Lycoris Queen tells Auren how the Devil cursed her people and how she broke free. Played before 'wake' automatically.
//   merge  (28 s): the end of the Devil fight: Auren heals the Queen, they join, one attack cuts the huge Devil head, his dead people fall empty. Call it after phase 3.
//   teaser (17 s): after the final arena: a first look at the next land (the Watchman's Shore, a future update).
// Auren's final form and the Queen are the painted figures of the fights (js/aurenfinal.js, js/angeldoll.js); the older drawings were removed on 2026-12-25.
{
  const { sp, sg, sh, beat, slam, rays, star, bigEye, devilFace, streaks, subtitle } = DW, P2 = Math.PI * 2;
  const wash = (c, a, col = '255,255,255') => { if (a > .01) { c.fillStyle = `rgba(${col},${Math.min(1, a)})`; c.fillRect(0, 0, VW, VH); } };
  const mixc = (a, b, k) => rgb(mix(a, b, clamp(k, 0, 1)));
  // her painted wings alone, rooted at x, y
  function wingSet(c, x, y, s, open, b, t) { if (open <= .01) return; c.save(); c.translate(x, y); c.scale(s * 4, s * 4); AurenFinal.wings(c, t, open, b); c.restore(); }
  DW.wingSet = wingSet;
  // Auren, final form: the painted figure of the Devil fight. Feet at x, y; s as for the small one
  function finalAuren(c, x, y, s, k, t, o = {}) { c.save(); c.translate(x, y); c.scale(s / 2, s / 2); AurenFinal.draw(c, t, { dir: 1, glow: 1 + (o.pulse || 0) * .5, wings: 0, nowings: true, eyes: 1, scythe: o.scythe || false, arm: o.arm || 0 }); c.restore(); }
  // ---------- the Queen ----------
  const QO = { x: 0, y: 0, vx: 0, dir: 1 }; // what her hair and gown remember between pictures
  const queen = (c, x, y, s, t, o = {}) => { const look = Object.assign({ t, wing: .8, flap: Math.sin(t * 3) * .3, eye: 1, glow: .9, bud: 1, brooch: 'bud', cry: 0 }, o); QO.vx = clamp((x - QO.x) * 30, -400, 400); QO.x = x; QO.y = y; QO.dir = o.dir || 1; QO.picT = -1; delete look.dir; c.save(); c.translate(x, y); c.scale(s * QO.dir, s); AngelDoll.show(c, look, QO, null, s); c.restore(); };
  // only her six painted wings, spread to both sides of x, y
  const queenWings = (c, x, y, s, t) => { c.save(); c.translate(x, y); c.scale(s, s); for (const d of [-1, 1]) for (const [a, z] of [[1.98, .8], [.32, .88], [1.08, 1.1]]) Puppet.wing(c, { M: [1, 0, 0, 1, 0, 0], rx: d * 3, ry: 0, axis: -P2 / 4 + d * (a + Math.sin(t * 3) * .06), spread: 1, size: 235 * z, mir: d, far: d > 0, seed: a, t, decay: 0 }); c.restore(); };
  // ---------- paper-white and violet lycoris fields (the Queen's kingdom) ----------
  const FLD = {};
  function field(key, a, b, n = 480) {
    if (FLD[key]) return FLD[key]; const S = FLD[key] = mkCanvas(VW + 400, 300), g = S.getContext('2d'), r = rng(key.length * 7 + 3); g.fillStyle = lg(g, 0, 40, 0, 300, a[0], a[1]); g.fillRect(0, 60, VW + 400, 240);
    for (let i = 0; i < n; i++) { const x = r(VW + 400), y = 64 + r(230) * r(), k = .4 + y / 220, H = r(22, 66) * k; line(g, [[x, y + 20 * k], [x + r(-6, 6) * k, y - H * .5], [x + r(-14, 14) * k, y - H]], a[2], 1.3 * k); const tx = x + r(-14, 14) * k, ty = y - H; for (let q = 0; q < 6; q++) { const an = -Math.PI / 2 + (q - 2.5) * .5, L = H * r(.3, .5); g.strokeStyle = q % 2 ? b[0] : b[1]; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(an) * L, ty + Math.sin(an) * L * .6 - L * .3, tx + Math.cos(an) * L * 1.5, ty + Math.sin(an) * L + L * .5); g.stroke(); } }
    return S;
  }
  const pale = () => field('pale', ['#d9cbeb', '#7e66a6', '#6a548f'], ['#ffffff', '#c9a8f0']), grey = () => field('grey', ['#5a5262', '#241c2e', '#2a2230'], ['#8a8098', '#6a6078']);
  function sky2(c, t, dk, y0 = 0) {
    c.fillStyle = lg(c, 0, 0, 0, VH, mixc([246, 238, 252], [18, 4, 12], dk), mixc([190, 160, 226], [66, 10, 26], dk), mixc([122, 90, 168], [110, 20, 40], dk)); c.fillRect(0, 0, VW, VH);
    glow(c, 880, 170, 380, dk > .5 ? [255, 60, 80] : [255, 245, 255], .5); c.fillStyle = mixc([255, 252, 255], [4, 0, 6], dk); c.beginPath(); c.arc(880, 170, 78, 0, P2); c.fill();
    const r = rng(41); for (let i = 0; i < 38; i++) { const p = (t * (12 + r(24)) + r(VW + 200)) % (VW + 200) - 100, y = (r(VH) + t * (9 + r(20))) % VH; c.save(); c.translate(VW - p, y); c.rotate(t * 1.2 + i); c.fillStyle = dk > .5 ? 'rgba(255,60,90,.7)' : (i % 3 ? 'rgba(255,255,255,.9)' : 'rgba(210,170,255,.9)'); c.beginPath(); c.ellipse(0, 0, 8, 3, 0, 0, P2); c.fill(); c.restore(); }
  }
  const ground = (c, dk, dy = 0) => { const a = pale(), b = grey(); c.drawImage(a, -200, 430 + dy); if (dk > .01) { c.save(); c.globalAlpha = Math.min(1, dk); c.drawImage(b, -200, 430 + dy); c.restore(); } };
  const aurNow = (c, o) => { const P = pose({ lean: .02, head: -.05, hy: 0, sy: 22, ax: -10, ay: 30 }); DW.aur(c, Object.assign({ P, scythe: false, wf: 1, wo: .2, s: 3.5 }, o)); };

  // ================= STORY =================
  const STORY = [
    [1.0, 6.6, 'q', 'Listen, little keeper of the Eye. I was not born a warden.'],
    [6.8, 13.5, 'q', 'The night he tore out his eye to keep you, the pain of it went looking for somebody to hold. It found me.'],
    [13.8, 20.0, 'q', 'My people stopped dying and stopped living. Empty, they walked. I walked with them.'],
    [20.3, 27.0, 'q', 'I tore the curse out of myself, thread by thread, and with what was left I raised Lycoris, a kingdom where the dead could rest in flowers.'],
    [27.3, 33.0, 'q', 'He never forgave it. He sleeps under the Throne, so large he blots the sky. And you carry his Eye.'],
    [33.4, 37.0, 'a', '...I understand. All of it.'],
    [37.0, 41.2, 'q', 'Then let me fight beside you, Auren. One last farewell, kept.']];
  function story(c, t) {
    const dk = sg(t, 6.5, 8) * (1 - sg(t, 20.5, 22.5)) + sg(t, 27, 28.5) * (1 - sg(t, 33.2, 34.5)); const shk = t > 27.5 && t < 33 ? sh(t, 4, 50) : [0, 0];
    c.save(); c.translate(shk[0], shk[1]); sky2(c, t, dk); const bz = t > 21 ? sg(t, 21, 25) : 0;
    // the kingdom rises
    if (t > 21) { const y = 470 + (1 - bz) * 360; c.save(); c.globalAlpha = .96; for (const [x, h, w] of [[240, 260, 70], [360, 340, 90], [470, 220, 60], [640, 420, 120], [800, 300, 80], [920, 360, 90], [1040, 240, 70]]) { blob(c, [[x - w, y], [x - w * .9, y - h * .7], [x - w * .3, y - h * .85], [x, y - h], [x + w * .3, y - h * .85], [x + w * .9, y - h * .7], [x + w, y]], mixc([226, 214, 244], [40, 26, 56], dk * .8), '#4a3a68', 1.2); for (let i = 0; i < 4; i++) ell(c, x + (i - 1.5) * w * .3, y - h * (.3 + i % 2 * .2), 3, 6, `rgba(255,${230 - i * 20},190,${.8 * bz})`); } c.restore(); }
    ground(c, dk, 0);
    // the empty walkers
    if (t > 12.5 && t < 21.5) { const al = sg(t, 12.5, 14) * (1 - sg(t, 19.5, 21.5)); c.save(); c.globalAlpha = al; for (let i = 0; i < 11; i++) { const x = ((t - 12) * 28 + i * 120) % 1500 - 100, y = 520 + (i % 3) * 22, bob = Math.sin(t * 2 + i) * 2, s = .9 + (i % 3) * .1; c.save(); c.translate(x, y + bob); c.scale(s, s); blob(c, [[-22, 0], [-16, -70], [-9, -118], [0, -126], [9, -118], [16, -70], [22, 0]], '#0a050c'); ell(c, 0, -138, 14, 17, '#120a14'); ell(c, -5, -140, 2.6, 4, 'rgba(0,0,0,1)'); ell(c, 5, -140, 2.6, 4, 'rgba(0,0,0,1)'); ell(c, -5, -141, 1.2, 1.8, 'rgba(255,60,80,.5)'); ell(c, 5, -141, 1.2, 1.8, 'rgba(255,60,80,.5)'); c.restore(); } c.restore(); }
    // the Devil under the world
    if (t > 26.5 && t < 34.5) { const a = sg(t, 26.5, 29) * (1 - sg(t, 32.5, 34.5)) * .5; c.save(); c.globalAlpha = a; devilFace(c, 640, 330, 7.4, t, { eyes: 1, more: 1, grin: .4, look: [0, .3], lit: .5, halo: 1 }); c.restore(); }
    // her, and Auren
    const q = t < 20.3 ? 0 : sg(t, 20.3, 22.5) * (1 - sg(t, 24, 27));
    if (t > 20.2 && t < 27.5) { c.save(); for (let i = 0; i < 14; i++) { const u = (t * .5 + i / 14) % 1, x0 = 470 + Math.sin(i * 2.1) * 14; line(c, [[x0, 410], [x0 + Math.sin(i + t) * 60 * u, 410 - 260 * u], [x0 + Math.sin(i * 1.3 + t * 1.2) * 120 * u, 410 - 480 * u]], `rgba(255,50,80,${.8 * q * (1 - u)})`, 2.2); } c.restore(); }
    const kn = sg(t, 36.6, 38) * .35, qx = 400 + 120 * sg(t, 36, 39);
    queen(c, qx, 560, 1.3, t, { wing: .75 + Math.sin(t) * .05, decay: dk * .6 * (1 - sg(t, 21, 24)), glow: 1.0 + q, kn, cry: t > 13 && t < 21 ? 1 : 0 });
    aurNow(c, { x: 1000 - 90 * sg(t, 33, 38), y: 590, dir: -1, pulse: sg(t, 33.4, 35) * .8 + beat(t, [34, 35.2, 36.4, 38, 39.3]) });
    if (t > 37.5) { for (let i = 0; i < 26; i++) { const u = clamp((t - 37.5 - i * .05) / 2.2, 0, 1), x0 = qx + Math.sin(i * 1.7) * 60, y0 = 400 + Math.cos(i) * 80, ex = 1000 - 90 + 10, ey = 490; if (u > 0 && u < 1) glow(c, lerp(x0, ex, easeIn(u)) + Math.sin(u * 9 + i) * 30 * (1 - u), lerp(y0, ey, easeIn(u)) - Math.sin(u * 3.14) * 80, 10, i % 2 ? [255, 70, 120] : [210, 150, 255], .9); } }
    c.restore(); c.fillStyle = rg(c, 640, 360, 320, 820, 'rgba(0,0,0,0)', `rgba(4,0,10,${.35 + dk * .3})`); c.fillRect(0, 0, VW, VH);
    for (const [a, b, who, s] of STORY) if (t >= a && t < b) subtitle(c, s, t - a, b - a, who === 'a' ? '#ffffff' : '#e8d4ff');
    wash(c, 1 - sp(t, 0, 1.2)); wash(c, sp(t, 40.4, 41.8));
  }
  // ================= MERGE =================
  function merge(c, t) {
    const dev = t < 21.0 ? 1 : 1 - sp(t, 21.5, 24), cut = sp(t, 18.9, 19.0), sl = t > 19 && t < 22 ? sp(t, 19, 22) : 0;
    const draw = (cc) => {
      cc.fillStyle = lg(cc, 0, 0, 0, VH, '#0a0108', '#3a0a1c', '#7a1a30'); cc.fillRect(0, 0, VW, VH); const j = t < 19 ? sh(t, 2 + 3 * sg(t, 0, 3), 40) : [0, 0];
      if (dev > .01) { cc.save(); cc.globalAlpha = dev; devilFace(cc, 640 + j[0], 300 + j[1], 7.0, t, { eyes: 1, more: 1, grin: .5 + .3 * Math.sin(t * 5) * (t < 10), look: [0, .4], lit: .55, halo: 1 }); cc.restore(); }
      cc.fillStyle = 'rgba(8,0,10,.45)'; cc.fillRect(0, 0, VW, VH);
      // the ground of the dead people below
      cc.fillStyle = '#080309'; cc.fillRect(0, 600, VW, 120); const fall = sg(t, 21.5, 24.5);
      for (let i = 0; i < 40; i++) { const x = 20 + i * 33, y = 600 + (i % 3) * 14, ph = (i * .37) % 1, g2 = clamp((fall * 1.6 - ph * .6), 0, 1); cc.save(); cc.translate(x, y); cc.rotate(g2 * (i % 2 ? 1.5 : -1.5)); cc.translate(0, g2 * 12); blob(cc, [[-9, 0], [-6, -46], [0, -58], [6, -46], [9, 0]], '#0b050d'); ell(cc, 0, -64, 7, 8, '#150a18'); if (g2 < .1) { ell(cc, -2.5, -65, 1.3, 2, 'rgba(255,60,80,.8)'); ell(cc, 2.5, -65, 1.3, 2, 'rgba(255,60,80,.8)'); } cc.restore(); if (g2 > .2 && g2 < 1) glow(cc, x, y - 30 - g2 * 80, 14, [255, 180, 220], .8 * (1 - g2)); }
      // the two
      const heal = sg(t, 3.5, 6.5), join = sg(t, 7.4, 9.6), fuse = sg(t, 10, 13.5), L = [380, 360 + Math.sin(t * 2) * 6], Rr = [900, 330 + Math.sin(t * 2 + 1) * 6], mx = 640;
      if (t < 13.5) {
        const ax = lerp(L[0], mx - 60, join * .9 + fuse * .1), qx = lerp(Rr[0], mx + 60, join * .9 + fuse * .1), ay = lerp(L[1], 380, fuse), qy = lerp(Rr[1], 380, fuse);
        queen(cc, qx, qy + 170, 1.25, t, { dir: -1, kn: (1 - heal) * .7, wing: .3 + .6 * heal, glow: .5 + heal, decay: (1 - heal) * .7, cry: 1 - heal, lean: .05 });
        wingSet(cc, ax - 12, ay + 40, .4, .9, Math.sin(t * 2.4) * .12, t); cc.save(); finalAuren(cc, ax, ay + 130, 3.2, 1, t, { pulse: .5 + beat(t, [3.6, 4.4, 5.2, 6]) }); cc.restore();
        if (t > 3.2 && t < 7.5) for (let i = 0; i < 22; i++) { const u = ((t - 3.2) * .6 + i / 22) % 1; glow(cc, lerp(ax + 20, qx - 20, u) + Math.sin(u * 8 + i) * 20, lerp(ay + 100, qy + 40, u) - Math.sin(u * 3.14) * 60, 11, [255, 70, 120], .8 * heal); }
      } else {
        const sc = 1 + .28 * sg(t, 13.5, 18.8);
        cc.save(); cc.translate(mx, 420 + 60 * sg(t, 13.5, 18.8)); cc.scale(sc, sc); cc.translate(-mx, -390);
        // violet-white wings of the Queen behind, then hers, then Auren's
        queenWings(cc, mx, 330, 1.5, t);
        wingSet(cc, mx - 6, 350, .62, 1, Math.sin(t * 2.6) * .15, t); finalAuren(cc, mx, 470, 4.2, 1, t, { pulse: 1, scythe: t < 19 || t > 19.6, arm: sg(t, 14.2, 16.4) * (1 - sg(t, 18.6, 19)) });
        glow(cc, mx, 420, 360, [255, 240, 255], .35 + .3 * beat(t, [14, 15.5, 17])); cc.restore();
      }
      // the merge light
      if (t > 8 && t < 14.2) { const k = sg(t, 8, 12.5) * (1 - sp(t, 13.2, 14.2)); for (let i = 0; i < 40; i++) { const a = i / 40 * P2 + t * 4, r0 = 320 * (1 - k * .8) + 40, x = mx + Math.cos(a) * r0, y = 400 + Math.sin(a) * r0 * .5; glow(cc, x, y, 18, i % 2 ? [255, 70, 120] : [200, 150, 255], .8 * k); } glow(cc, mx, 400, 200 + 300 * k, [255, 245, 255], .8 * k); }
      // the light her sword gathers
      if (t >= 14 && t < 19) glow(cc, mx + 150, 250, 300 * sg(t, 14.2, 17), [200, 120, 255], .6 * sg(t, 14.2, 17));
      if (t > 8.6) rays(cc, mx, 400, 40, t, 'rgba(255,255,255,.28)', 260, 1000, 36, 9);
    };
    const B = DW.buf2 || (DW.buf2 = mkCanvas(VW, VH)), bc = B.getContext('2d'); bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, VW, VH); draw(bc);
    c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, VW, VH);
    const sj = sh(t, t > 19 && t < 20.5 ? 30 * (1 - sp(t, 19, 20.5)) : t > 17.5 && t < 19 ? 6 : 0, 70); c.translate(sj[0], sj[1]);
    const neg = (t > 18.95 && t < 19.03) ? 'grayscale(1) contrast(9) brightness(1.3)' : (t > 19.1 && t < 19.16) ? 'grayscale(1) contrast(8) invert(1)' : (t > 9.7 && t < 9.78) ? 'grayscale(1) contrast(9) brightness(1.3)' : 'none';
    c.filter = neg;
    if (sl > 0 && sl < 1) { // the cut: two halves slide apart along a diagonal
      const off = 90 * easeOut(sl), nx = .5, ny = -.86; for (const d of [-1, 1]) { c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(VW, 0); c.lineTo(VW, VH * .38); c.lineTo(0, VH * .62); c.closePath(); if (d > 0) { c.rect(0, 0, 0, 0); } c.restore(); }
      for (const d of [0, 1]) { c.save(); c.beginPath(); if (!d) { c.moveTo(-50, -50); c.lineTo(VW + 50, -50); c.lineTo(VW + 50, 230); c.lineTo(-50, 500); } else { c.moveTo(-50, 500); c.lineTo(VW + 50, 230); c.lineTo(VW + 50, VH + 50); c.lineTo(-50, VH + 50); } c.closePath(); c.clip(); c.translate(0, (d ? 1 : -1) * off * .5); c.drawImage(B, 0, 0); c.restore(); }
      c.strokeStyle = `rgba(255,255,255,${1 - sl})`; c.lineWidth = 14 * (1 - sl) + 2; c.beginPath(); c.moveTo(0, 500); c.lineTo(VW, 230); c.stroke();
    } else c.drawImage(B, 0, 0); c.filter = 'none'; c.restore();
    if (t > 18.9 && t < 19.35) { wash(c, 1 - sp(t, 19.0, 19.35)); star(c, 640, 360, 800 * sp(t, 19, 19.2), 18, 0, '#fff', '#000', 3); }
    if (t > 19 && t < 24) for (let i = 0; i < 3; i++) { const q = sp(t, 19 + i * .12, 20.6 + i * .12); if (q > 0 && q < 1) { c.strokeStyle = `rgba(255,${230 - i * 40},240,${1 - q})`; c.lineWidth = 22 * (1 - q) + 2; c.beginPath(); c.ellipse(640, 360, 60 + q * 1100, 40 + q * 700, 0, 0, P2); c.stroke(); } }
    c.fillStyle = rg(c, 640, 360, 320, 820, 'rgba(0,0,0,0)', 'rgba(0,0,0,.55)'); c.fillRect(0, 0, VW, VH);
    // words
    for (const [a, b, col, s] of [[.8, 3.4, '#ffffff', 'Hold on! I won\'t let you end!'], [6.7, 10.0, '#e8d4ff', 'One more farewell, Auren. Together.'], [24.2, 27.2, '#e8d4ff', 'The dead are empty now. They can finally rest.']]) if (t >= a && t < b) subtitle(c, s, t - a, b - a, col);
    if (t >= 13.9 && t < 17.8) slam(c, 'LYCORIS REQUIEM', 640, 600, 118, '#fff', t - 13.9, { rim: '#ff2a48', fade: 1 - sp(t, 17.2, 17.8), skew: -.12 });
    if (t >= 19.1 && t < 20.6) slam(c, 'FAREWELL', 640, 340, 200, '#ff2a48', t - 19.1, { rim: '#fff', rot: -.06, fade: 1 - sp(t, 20.2, 20.6) });
    wash(c, 1 - sp(t, 0, .8), '0,0,0'); wash(c, sp(t, 26.2, 27.8));
  }
  // ================= TEASER =================
  function teaser(c, t) {
    const dawn = sg(t, 0, 5), pan = sg(t, 3.5, 9.5), open = sg(t, 9.4, 10.6);
    c.fillStyle = lg(c, 0, 0, 0, VH, mixc([12, 8, 30], [120, 150, 210], dawn), mixc([60, 30, 70], [255, 190, 160], dawn), mixc([120, 40, 50], [255, 232, 190], dawn)); c.fillRect(0, 0, VW, VH);
    const sx = 300 - pan * 120, hy = 430; glow(c, sx + 700 - pan * 380, hy - 10, 420, [255, 220, 170], .6 * dawn); c.fillStyle = mixc([255, 244, 220], [255, 236, 200], dawn); c.beginPath(); c.arc(sx + 700 - pan * 380, hy - 10, 60, 0, P2); c.fill();
    // the sea
    c.fillStyle = lg(c, 0, hy, 0, VH, mixc([40, 40, 80], [90, 120, 170], dawn), '#10122a'); c.fillRect(0, hy, VW, VH - hy); const r = rng(9); c.strokeStyle = 'rgba(255,230,200,.3)'; for (let i = 0; i < 60; i++) { const y = hy + 6 + r(VH - hy) ** 1.4, x = (r(VW) + t * 8 * (y - hy) / 60) % VW; c.lineWidth = 1 + (y - hy) / 80; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + (y - hy) * .4, y); c.stroke(); }
    // the Watchman's Light: a tower whose lamp is a closed eye
    const lx = 900 - pan * 420 + 0, ly = hy + 10; c.save(); c.translate(lx, ly); blob(c, [[-34, 0], [-18, -260], [-12, -330], [12, -330], [18, -260], [34, 0]], '#1a1426', '#08040e', 2); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? 'rgba(255,240,230,.55)' : 'rgba(10,4,16,.6)'; c.beginPath(); c.moveTo(-33 + i * 3.5, -i * 62); c.lineTo(33 - i * 3.5, -i * 62); c.lineTo(31 - i * 3.5, -i * 62 - 36); c.lineTo(-31 + i * 3.5, -i * 62 - 36); c.fill(); }
    blob(c, [[-26, -330], [26, -330], [22, -392], [-22, -392]], '#241a34', '#08040e', 2); blob(c, [[-30, -392], [0, -430], [30, -392]], '#120a1c', '#08040e', 2); glow(c, 0, -360, 160 + 260 * open, [255, 60, 80], .15 + .7 * open);
    drawEye(c, 0, -360, 30, { lx: -.3, ly: .1, dil: .5, a: .6 * open, lid: 1 - open }); c.restore();
    if (open > .05) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(c, lx, ly - 360, lx - 900, ly - 300, `rgba(255,70,90,${.5 * open})`, 'rgba(255,70,90,0)'); c.beginPath(); c.moveTo(lx, ly - 372); c.lineTo(lx - 1000, ly - 560 + 150 * Math.sin(t)); c.lineTo(lx - 1000, ly - 80 + 150 * Math.sin(t)); c.fill(); c.restore(); }
    // distant isles and ships
    for (const [x, w, h] of [[200, 160, 40], [520, 240, 56], [1180, 200, 36]]) blob(c, [[x - pan * 160 - w, hy + 2], [x - pan * 160 - w * .4, hy - h], [x - pan * 160 + w * .3, hy - h * .7], [x - pan * 160 + w, hy + 2]], mixc([60, 50, 90], [90, 100, 140], dawn), null);
    // our field, and her from behind
    c.save(); c.translate(0, -pan * 260 * 0); c.drawImage(pale(), -200 - pan * 220, 520 + pan * 190); c.restore();
    const gy = 640 + pan * 170, ax = 280 - pan * 220; wingSet(c, ax - 8, gy - 170, .42, .35 + .1 * Math.sin(t * 1.2), 0, t); finalAuren(c, ax, gy, 3.4, 1, t, { pulse: .3 });
    // the card
    if (t > 10.8) { const a = sg(t, 10.8, 12.2) * (1 - sp(t, 15.6, 16.8)); c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,2,10,.7)'; c.fillRect(0, 250, VW, 190); c.font = `600 22px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#d8b8c0'; c.fillText('A NEW LAND', 640, 300); c.font = `900 70px ${FONT}`; c.fillStyle = '#fff'; c.strokeStyle = '#ff2a48'; c.lineWidth = 3; c.strokeText('THE WATCHMAN\'S SHORE', 640, 378); c.fillText('THE WATCHMAN\'S SHORE', 640, 378); c.font = `600 22px ${FONT}`; c.fillStyle = '#d8b8c0'; c.fillText('Coming in a future update', 640, 420); c.restore(); }
    if (t > 8 && t < 10.4) { const q = beat(t, [9.5]); wash(c, q * .25, '255,60,80'); }
    wash(c, 1 - sp(t, 0, 1), '255,255,255'); wash(c, sp(t, 16, 17), '0,0,0');
  }
  DW.FORM.draw = finalAuren; DW.FORM.wingsFn = wingSet; DW.FORM.wings = true;
  DW.scenes.story = { dur: 42, frame: story, cues: [[1, 'music:angel2'], [13.8, 'heart'], [20.3, 'heal'], [27.3, 'roar'], [34, 'heart'], [37.5, 'heal']] };
  const mc = [[0.1, 'music:angel'], [3.5, 'heal'], [7.4, 'gaze'], [9.7, 'hitbig'], [10.5, 'perfect'], [14, 'roar'], [19, 'hitbig', 'break', 'scream'], [21.5, 'bell']]; DW.scenes.merge = { dur: 28, frame: merge, cues: mc };
  DW.scenes.teaser = { dur: 17, frame: teaser, cues: [[.2, 'music:lycoris'], [9.5, 'heart', 'gaze'], [11, 'bell']], skipFrom: 12 };
  DW.finalAuren = finalAuren;
}

// ---------- hooks used by the Devil fight (js/devilfight.js) ----------
window.DevilMerge = { play: function* (ctx) { yield* DW.run('merge'); } };
window.DevilTeaser = { play: function* (ctx) { yield* DW.run('teaser'); } };
