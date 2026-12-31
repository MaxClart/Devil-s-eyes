'use strict';
// ---------- THE STRAW COURT (idea 21): a training room under the gallows, where nothing she does counts ----------
// Loaded last. Way in: the hatch on the gallows of the Hanging Square (m3). It opens with the first of three straw men cut down in the world; each one also brings a lesson.
// Saved: G.flags.tc_<place> = a straw man cut down, tc_opt = the lesson set, tc_seen. Everything else is put back as it was when she climbs out (Court.keep / Court.give).
const Court = {
  ROOM: 'tc', HATCH: ['m3', 43, 23], BACK: null, snap: null, last: null, blows: [], sum: null, img: {},
  // where the three hang, what the hatch says about them, and the lesson each one brings
  MEN: { loft: ['m5', 19, 13, 'One was carried up to the Threshing Loft, where the straw came from.'], crow: ['b3', 76, 20, 'One stands on the Crow Rampart, to frighten the crows. They are not frightened.'], hook: ['u2', 39, 9, 'One hangs high in the Larder. Nobody down there looked closely.'] },
  LESSONS: [['Stand still', 1, 'It takes every blow and counts them. Powers, fusions, long chains.'], ['Turn the blow', 2, 'It strikes in turn. The line below shows when you raised the guard.'], ['Lock the blades', 3, 'One plain blow, always the same. Strike at the same instant.'], ['Three at once', 3, 'Three of them, one blow after the other, from both sides.']],
  RHYTHM: [['Slow', 'Long warnings.'], ['True', 'The rhythm of the first drill.'], ['Broken', 'No two warnings are alike, and some are held back.']],
  get men() { return Object.keys(this.MEN).filter(k => G.flags['tc_' + k]).length; },
  get on() { return !!(G.room && G.room.id === this.ROOM); },
  get opt() { const f = G.flags; return f.tc_opt = f.tc_opt || { lesson: 0, rhythm: 0, blood: 1 }; },
};
{
  const H = Hero.prototype, CX = 20, FY = 15, STRAW = [222, 196, 132], seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  ROOMS.tc = { name: 'The Straw Court', b: 'keep', w: 40, h: 18, custom: 1, S: [], P: [], X: {}, F: [], O: [['courtladder', 5, FY], ['courtslate', 9, FY]], D: [] };
  LAYOUT.tc = [694, -32];
  for (const k in Court.MEN) { const [r, x, y] = Court.MEN[k]; (ROOMS[r].O = ROOMS[r].O || []).push(['strawman', x, y, k, 'tc_' + k]); }
  { const [r, x, y] = Court.HATCH; ROOMS[r].O.push(['courthatch', x, y, 0, 'tc:hatch']); }
  for (const n of ['back', 'body', 'sword', 'slate', 'ladder']) { const im = Court.img[n] = new Image(); PaintedBG.ready.push(new Promise(ok => { im.onload = im.onerror = ok; })); im.src = `art/court/${n}.webp?v=1`; }
  const has = n => Court.img[n].complete && Court.img[n].naturalWidth;

  // ---- its own painting behind the room
  const pk = PaintedBG.pick; PaintedBG.pick = function (b, k) { return Court.painting && k === 'back' && has('back') ? Court.img.back : pk.apply(this, arguments); };
  const pn = PaintedBG.pan; PaintedBG.pan = function (c, L, i, w, h) { if (!Court.painting || !has('back')) return pn.apply(this, arguments); const im = Court.img.back, k = Math.max(w / im.naturalWidth, h / im.naturalHeight), W = im.naturalWidth * k, Q = im.naturalHeight * k; c.imageSmoothingQuality = 'high'; c.drawImage(im, (w - W) / 2, h - Q, W, Q); };
  const pr = paintRoom; paintRoom = function (room) { // and none of the statues and cages the castle puts everywhere
    if (room.id !== Court.ROOM) return pr.apply(this, arguments); const p0 = Stand.place; Court.painting = true; Stand.place = () => { }; try { return pr.apply(this, arguments); } finally { Court.painting = false; Stand.place = p0; } };
  // no sky down there, except the one she asks for: its rules, not its picture
  const so = Sky.off; Sky.off = function () { return Court.on ? !Court.opt.sky : so.call(this); };
  const io = Injuries.off; Injuries.off = function () { return Court.on || io.call(this); };
  for (const k of ['skyBack', 'skyWorld', 'skyLamp', 'skyFront']) { const f0 = G[k]; if (f0) G[k] = function () { if (!Court.on) return f0.apply(this, arguments); }; }
  { const f0 = G.skyFog; if (f0) G.skyFog = function () { return Court.on ? null : f0.apply(this, arguments); }; }

  // ---- nothing counts: what she was when she came down is kept, and given back when she climbs out
  const HK = ['hp', 'blood', 'tears', 'maxhp', 'maxblood', 'weapon'], copy = o => JSON.parse(JSON.stringify(o));
  Court.keep = function () { const h = G.hero, s = this.snap = { h, flags: copy(G.flags), v: {}, relics: copy(h.relics), worn: copy(h.worn), ab: copy(h.ab), duel: Duel.rest, pact: Pact.rest, inj: Injuries.wait, light: h.pw_light || 0, stain: G.stain, posture: Posture.v, cursed: { ...Cursed.S, glass: Cursed.S.glass && { ...Cursed.S.glass } } }; for (const k of HK) s.v[k] = h[k]; };
  Court.put = function (s) { const f = copy(s.flags), h = s.h; for (const k in G.flags) if (/^tc_/.test(k)) f[k] = copy(G.flags[k]); G.flags = f; Object.assign(h, s.v); h.relics = copy(s.relics); h.worn = copy(s.worn); h.ab = copy(s.ab); G.stain = s.stain; };
  Court.give = function () { const s = this.snap; this.snap = null; if (!s || s.h !== G.hero) return; this.put(s); Duel.rest = s.duel; Pact.rest = s.pact; Injuries.wait = s.inj; Posture.whole(); Posture.v = s.posture; Cursed.S = s.cursed; s.h.pw_light = s.light; s.h.rip = 0; Parry.last = null; };
  // a save made down there holds what she was before
  const sw = Save.write; Save.write = function () {
    const s = Court.snap; if (!s || s.h !== G.hero) return sw.apply(this, arguments);
    const h = s.h, now = { f: G.flags, v: {}, relics: h.relics, worn: h.worn, ab: h.ab, stain: G.stain }; for (const k of HK) now.v[k] = h[k];
    Court.put(s); try { return sw.apply(this, arguments); } finally { G.flags = now.f; Object.assign(h, now.v); h.relics = now.relics; h.worn = now.worn; h.ab = now.ab; G.stain = now.stain; }
  };
  const lr = loadRoom; loadRoom = function (id) {
    if (id !== Court.ROOM) { if (Court.snap) Court.give(); return lr.apply(this, arguments); }
    if (!Court.snap || Court.snap.h !== G.hero) Court.keep(); delete G.flags.inj; delete G.flags.sky; const r = lr.apply(this, arguments); G.region = 'black'; Court.enter(); return r;
  };
  const go = (room, x, y, dir) => { G.trans = { t: 0, out: true, go: () => { const h = G.hero; loadRoom(room); h.x = (x + .5) * T; h.y = y * T; h.vx = h.vy = 0; h.dir = dir; h.to('move'); h.safe = [h.x, h.y]; h.snapCloth(); snapCam(); if (room !== Court.ROOM) Save.write(); } }; };
  Court.down = () => go(Court.ROOM, 7, FY, 1); Court.up = () => go(Court.HATCH[0], Court.HATCH[1] - 1, Court.HATCH[2], -1);
  Court.enter = function () { this.last = this.sum = null; this.blows = []; G.banner = { t: 0, title: 'The Straw Court', sub: 'nothing done here is written down' }; this.set(); };

  // ---- the straw men that strike
  const BLOWS = [[.66, 0], [1.0, 0], [.5, 0], [.84, 0]];
  function dummy(x, i, n) {
    const f = new Foe('knight', x, FY * T); Object.assign(f, { court: 1, contact: 0, tears: 0, hp: 9999, max: 9999, seen: true, dir: -1, home: [x, FY * T], w: 52, h: 124, sway: 0, sv: 0, arm: -1.32, mark: null, noInk: 1 }); Object.defineProperty(f, 'second', { get: () => 1, set() { } }); f.sees = () => true;
    f.brain = function* () {
      let k = i; while (true) {
        const o = Court.opt, L = o.lesson; f.m = 'idle'; if (!L) { yield* f.wait(.1); f.face(); continue; }
        const near = () => Math.abs(f.hd) < 190 && Math.abs(G.hero.y - f.y) < 150; let e = 0; const gap = L === 3 ? .35 : [1.3, .95, .8][o.rhythm];
        while (e < gap || !near() || L === 3 && Court.turn !== i) { const dt = yield; e += dt; f.face(); if (L === 3 && Court.turn === i && !near() && e > gap) { Court.turn = (i + 1) % n; e = 0; } }
        let w = L === 2 ? [1, .74, .74][o.rhythm] : o.rhythm === 0 ? 1.05 : o.rhythm === 1 ? BLOWS[k % 4][0] : rnd(.36, 1.2); k++;
        f.W = w; f.blow = k; f.face(); f.tell(26, -118); yield* f.mode('wind', w); if (L !== 2 && o.rhythm === 2 && Math.random() < .3) yield* f.mode('wind2', rnd(.18, .42)); // held back
        const b = { t: G.time, f, w }; let hit = 0; Snd.s('slash', .7); f.sv += f.dir * 1.6; yield* f.mode('atk', .17, () => { if (!hit && !(G.hero.inv > 0) && overlap(f.reach(), heroBox())) { hit = 1; Court.hit = b; f.strike([0, -116, 158, -4]); Court.hit = null; Court.judge(b); } });
        f.m = 'rest'; if (L === 3) Court.turn = (i + 1) % n; yield* f.wait(.5);
      }
    };
    f.reach = () => ({ x0: f.x + (f.dir > 0 ? 0 : -158), x1: f.x + (f.dir > 0 ? 158 : 0), y0: f.y - 116, y1: f.y - 4 });
    // straw, not blood; and it never dies
    f.hurt = function (d, dir, o = {}) {
      const b0 = FX.blood; FX.blood = () => { }; this.hp = this.max; let r; try { r = Foe.prototype.hurt.call(this, d, dir, o); } finally { FX.blood = b0; } if (!r) return r;
      this.sv += dir * (o.heavy ? 5.2 : 3); straw(o.x || this.x, o.y || this.y - 70, dir, o.heavy ? 16 : 8); Court.count(this, this.max - this.hp); this.hp = this.max; return r;
    };
    f.die = () => { f.hp = f.max; };
    const up = f.update; f.update = function (dt) {
      up.call(this, dt); if (this.hp < this.max) { Court.count(this, this.max - this.hp, 1); this.hp = this.max; } this.dead = false;
      // it stands on a rail in the floor: pushed, it comes back
      if (!(Duel.open && Duel.open.f === this)) { this.vx = 0; if (Math.abs(this.kx) < 40) this.x = damp(this.x, this.home[0], 3.2, dt); this.x = clamp(this.x, 11 * T, 37 * T); }
      const g = Math.min(dt, 1 / 30); this.sv += (-this.sway * 130 - this.sv * 5.5) * g; this.sway = clamp(this.sway + this.sv * g, -.5, .5);
      const to = this.m === 'wind' ? -1.32 - 1.0 * easeOut(Math.min(1, this.q * 1.5)) : this.m === 'wind2' ? -2.4 + .06 * Math.sin(G.time * 40) : this.m === 'atk' || this.m === 'rest' ? .5 : this.m === 'stun' ? .6 : -1.32; this.arm = damp(this.arm, to, this.m === 'atk' ? 34 : 13, dt);
    };
    f.draw = c => drawDummy(c, f); f.ai = f.brain(); return f;
  }
  const straw = (x, y, d, n) => { for (let i = 0; i < n; i++) FX.add({ k: 'mote', x: x + rnd(-14, 14), y: y + rnd(-26, 26), vx: d * rnd(30, 300), vy: rnd(-260, 40), g: 700, life: rnd(.4, .9), s: rnd(1.6, 3), col: STRAW }); };
  Court.set = function () { // the lesson of the moment
    const o = this.opt; if (this.LESSONS[o.lesson][1] > this.men || o.lesson === 1 && !G.hero.ab.parry || o.lesson === 2 && !G.flags.duel) o.lesson = 0; this.turn = 0; this.last = this.sum = null; this.blows = [];
    for (const f of G.foes) if (f.court) FX.ring(f.x, f.y - 60, 120, STRAW, .4, 3); const at = o.lesson === 3 ? [15, 24, 32] : [CX + 3]; G.foes = at.map((x, i) => dummy((x + .5) * T, i, at.length));
    delete G.flags.sky; if (o.sky && !G.flags['fu_' + o.sky]) o.sky = 0; if (o.sky) G.flags.sky = { [o.sky]: { l: 1e9, T: 1e9, t: 99 } };
  };
  // ---- what it tells her
  Court.count = function (f, d, soft) { if (!(d > 0)) return; const s = this.sum; if (!s || G.time - s.t > 2.4 || s.f !== f) this.sum = { f, n: soft ? 0 : 1, d, last: d, t: G.time, t0: G.time }; else { s.d += d; if (!soft) { s.n++; s.last = d; } s.t = G.time; } };
  Court.judge = function (b) {
    if (this.opt.lesson === 2) return;
    const h = G.hero, r = b.r || 'none', q = { r, at: b.at, t: G.time }; this.last = q; this.blows.push(q); if (this.blows.length > 12) this.blows.shift(); b.done = 1;
  };
  Parry.heard.push(e => { if (Court.hit) Court.hit.r = e.perfect ? 'perfect' : 'plain'; });
  Duel.heard.push(e => { if (Court.on) { Duel.rest = 0; Court.last = { r: e.won ? 'won' : 'lost', t: G.time }; } });
  const hu = H.hurt; H.hurt = function (d, dir, o = {}) {
    if (!Court.on || this !== G.hero) return hu.apply(this, arguments); const b = Court.hit;
    if (b) { b.at = this.state === 'parry' ? this.t : null; if (this.state === 'parry' && !this.pwon) b.r = 'early'; }
    if (this.hp <= d + 1) this.hp = Math.max(this.hp, d + 1.01) + 1; const r = hu.apply(this, arguments); this.hp = Math.max(1, Math.round(this.hp)); Court.hurtAt = G.time; return r;
  };
  const uw = updateWorld; updateWorld = function (dt) {
    uw(dt); if (!Court.on || G.state !== 'play') return; const h = G.hero, o = Court.opt, l = Court.last; if (In.hit.parry && l && l.r === 'none' && G.time - l.t < .35) l.r = 'late'; if (h.state === 'dead') { h.hp = h.maxhp; h.to('move'); }
    if (h.hp < h.maxhp && G.time - (Court.hurtAt ?? -9) > 1.6) { h.hp = h.maxhp; Snd.s('heal', .4); FX.burst(h.x, h.y - 50, 12, STRAW); }
    if (o.blood && h.blood < h.maxblood) h.blood = Math.min(h.maxblood, h.blood + 160 * dt); if (!Duel.open) Duel.rest = Math.min(Duel.rest, .3); if (!Pact.open) Pact.rest = 0;
  };

  // what other places have to tell her waits until she is out again
  const ts = toast; toast = function () { if (!Court.on) return ts.apply(this, arguments); };

  // ---- how it looks
  let white = null; const flashOf = n => { white = white || {}; if (white[n]) return white[n]; const im = Court.img[n], cv = mkCanvas(im.naturalWidth, im.naturalHeight), g = cv.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff0e6'; g.fillRect(0, 0, cv.width, cv.height); return white[n] = cv; };
  const BODY = { h: 168, foot: .985, sh: [.5, .335] }, SWORD = { h: 150, grip: .9 };
  Court.shape = { BODY, SWORD };
  function drawDummy(c, f) {
    const im = Court.img.body, sw = Court.img.sword; if (!has('body') || !has('sword')) return; const h = BODY.h, w = h * im.naturalWidth / im.naturalHeight, S = SWORD.h, W = S * sw.naturalWidth / sw.naturalHeight, fl = f.flash > .04;
    c.save(); c.translate(f.home[0], f.y); c.fillStyle = 'rgba(12,8,14,.75)'; c.fillRect(-150, -3, 300, 4); c.restore(); // the rail
    c.save(); c.translate(f.x, f.y); ell(c, 0, 0, 38, 6, 'rgba(8,5,12,.5)'); c.scale(f.dir, 1); c.rotate(f.sway * f.dir); c.imageSmoothingQuality = 'high';
    const pic = (n, x, y, a, b) => { c.drawImage(Court.img[n], x, y, a, b); if (fl) { c.globalAlpha = .75; c.drawImage(flashOf(n), x, y, a, b); c.globalAlpha = 1; } };
    pic('body', -w / 2, -h * BODY.foot, w, h);
    // one arm of lath and rope, and the blade they practised with
    const sx = 6, sy = -h * (1 - BODY.sh[1]) + 4, a = Duel.open && Duel.open.f === f ? .6 + .14 * Duel.open.pos + .02 * Math.sin(G.time * 47) : f.arm, L = 46, hx = sx + Math.cos(a) * L, hy = sy + Math.sin(a) * L; c.lineCap = 'round';
    c.save(); c.translate(hx, hy); c.rotate(a + PI / 2 - (f.m === 'atk' || f.m === 'rest' || Duel.open ? 0 : .35)); pic('sword', -W / 2, -S * SWORD.grip, W, S); c.restore();
    { const I = fl ? flashOf('body') : im, iw = im.naturalWidth, ih = im.naturalHeight; c.save(); c.translate(sx, sy); c.rotate(a - PI / 2); c.drawImage(I, iw * .37, ih * .79, iw * .26, ih * .16, -9, -8, 18, L + 16); c.restore(); } // the arm is cut from its own post: wood bound with rope
    c.restore();
    c.save(); c.translate(f.x, f.y); if (f.swB && f.m === 'atk') { c.save(); c.scale(f.dir, 1); swipe(c, [20, -120, 158, -10], f.q, [255, 226, 190]); c.restore(); }
    if (f.glintAt && G.time - f.glintAt.t < .3) { const q = (G.time - f.glintAt.t) / .3, x = f.glintAt.x * f.dir; glint(c, x, f.glintAt.y - 50, 44 * (1 - q) + 4, '#fff', q * 1.5); glow(c, x, f.glintAt.y - 50, 60, [255, 90, 80], 1 - q); }
    if (f.m === 'stun') for (let i = 0; i < 3; i++) { const q = G.time * 5 + i * 2.1; glint(c, Math.cos(q) * 26, -h - 6 + Math.sin(q) * 6, 8, '#ffd9b0'); }
    c.restore();
  }

  // ---- the things of the place
  const say = (name, lines, after) => openDialog({ name, tablet: true, lines, after });
  const mt = makeThing; makeThing = function (t, x, y, data, key) {
    if (t === 'strawman') return G.ord || G.flags[key] ? null : hanging(x, y, data, key);
    if (t === 'courthatch') return G.ord ? null : { t, x, y, reach: 60, get prompt() { return Court.men ? 'descend' : 'look'; }, light: { r: 150, col: [240, 206, 150] }, use() {
      if (Court.men) { Snd.s('gate'); return Court.down(); } Snd.s('uiok'); say('The Hatch Under the Rope', ['The drop has a second drop. Somebody nailed it shut, and wrote on it.', '"The straw men are gone, so there is nobody to practise on. Cut one down and bring it back, and this opens."', ...Object.values(Court.MEN).map(m => m[3])]);
    }, draw(c) {
      const open = Court.men > 0; c.save(); c.translate(x, y); if (open) { glow(c, 0, -4, 60, [240, 206, 150], .5); ell(c, 0, 2, 40, 7, '#07040a', '#17111a', 3); }
      const P = open ? [[-40, 0], [-34, -56], [-26, -58], [-31, 0]] : [[-42, 3], [-36, -8], [36, -8], [42, 3]]; poly(c, P, lg(c, -40, -40, 40, 4, '#a08a72', '#5d4a48', '#33272f'), '#17111a', 2.6); if (!open) { for (const q of [-20, 0, 20]) line(c, [[q, -8], [q * 1.15, 3]], '#1d141c', 1.6); ell(c, 0, -3, 7, 3, 'rgba(0,0,0,0)', '#17111a', 2.4); }
      c.restore(); } };
    if (t === 'courtladder') return { t, x, y, reach: 60, prompt: 'climb out', light: { r: 260, col: [236, 226, 214] }, use() { Snd.s('gate'); Court.up(); }, draw(c) {
      if (!has('ladder')) return; const im = Court.img.ladder, h = 300, w = h * im.naturalWidth / im.naturalHeight; c.save(); c.beginPath(); c.rect(x - 60, 2 * T, 120, y - 2 * T + 6); c.clip(); for (let b = y + 6; b > 2 * T; b -= h - 4) c.drawImage(im, x - w / 2, b - h, w, h); c.restore(); } };
    if (t === 'courtslate') return { t, x, y, reach: 60, prompt: 'set the lesson', light: { r: 200, col: [255, 214, 150] }, use() { Snd.s('uiok'); if (G.flags.tc_seen) return Screen.open(); G.flags.tc_seen = 1; say("The Headsmen's Slate", ['Here the headsmen of Gorrow learned on straw, before they were given people.', '"No wound taken here stays, and nothing spent here is lost. Nothing won here is kept either."', 'The three straw men each knew a lesson. Bring them back, and it can be set on this slate.'], () => Screen.open()); }, draw(c) {
      if (!has('slate')) return; const im = Court.img.slate, h = 128, w = h * im.naturalWidth / im.naturalHeight; c.save(); c.translate(x, y + 3); ell(c, 0, -2, 44, 5, 'rgba(8,5,12,.45)'); c.drawImage(im, -w / 2, -h, w, h); if (G.near === this) glow(c, 0, -70, 80, [255, 214, 150], .3); c.restore(); } };
    return mt.apply(this, arguments);
  };
  function hanging(x, y, data, key) { // three blows cut it down
    const top = groundTop(x, y), o = { t: 'strawman', x, y, hurt: 3, age: rnd(9), sw: 0, sv: 0, light: { r: 150, col: STRAW }, box: () => ({ x0: x - 26, x1: x + 26, y0: y - 150, y1: y }), hit(d) {
      o.hurt--; o.sv += d * 4; straw(x, y - 80, d, 14); Snd.s('hit', .7); shake(4); if (o.hurt > 0) return; o.gone = true; G.flags[key] = 1; straw(x, y - 80, d, 60); FX.ring(x, y - 70, 170, STRAW, .6, 4); FX.dust(x, y, 14, d); Snd.s('break'); Snd.s('get'); shake(10); Save.write();
      const n = Court.men; toast(n === 1 ? 'A straw man, cut down. A hatch opens on the gallows of the Hanging Square' : `The ${['', '', 'second', 'last'][n]} straw man. The Straw Court has a new lesson`);
    }, update(dt) { o.age += dt; o.sv += (-o.sw * 60 - o.sv * 2.4 + Math.sin(o.age * 1.1) * .5) * dt; o.sw = clamp(o.sw + o.sv * dt, -.6, .6); }, draw(c) {
      if (!has('body')) return; const im = Court.img.body, h = 150, w = h * im.naturalWidth / im.naturalHeight, hy = y - 176; c.save(); c.translate(x, top); const L = hy - top; c.rotate(o.sw * .4); for (const [q, col] of [[6, '#17111a'], [3, '#a98f62']]) line(c, [[0, 0], [0, L + 14]], col, q); c.translate(0, L); c.rotate(o.sw * .6); c.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * .82, -w / 2, 0, w, h * .82); c.restore(); } }; return o;
  }
  function groundTop(x, y) { let j = Math.floor(y / T) - 2; const i = Math.floor(x / T); while (j > 0 && G.room.at(i, j) !== 1) j--; return Math.max((j + 1) * T, y - 520); }

  // ---- the slate
  const Screen = Court.screen = {
    i: 0, t: 0, open() { G.state = 'court'; this.t = 0; this.i = 0; this.msg = ''; In.clear(); }, close() { G.state = 'play'; G.hero.to('move'); In.clear(); Snd.s('uiok'); Court.set(); },
    why(n) { const [, need] = Court.LESSONS[n]; return need > Court.men ? `Bring back ${need - Court.men === 1 ? 'one more straw man' : need - Court.men + ' more straw men'}: ${Object.keys(Court.MEN).filter(k => !G.flags['tc_' + k]).map(k => ROOMS[Court.MEN[k][0]].name).join(', ')}` : n === 1 && !G.hero.ab.parry ? 'Ser Corvin teaches the guard, at the Last Barricade' : n === 2 && !G.flags.duel ? "Two swords on the Warden's Walk teach this" : ''; },
    rows() {
      const o = Court.opt, L = Court.LESSONS, R = Court.RHYTHM, own = Powers.own, sk = ['moon', 'eclipse', 'rain'].filter(k => G.flags['fu_' + k]), cyc = (n, L2) => ({ v: L2[n] ? POWERS[L2[n]].name : 'None' });
      const r = [{ k: 'Lesson', v: L[o.lesson][0], d: this.why(o.lesson) || L[o.lesson][2], bad: !!this.why(o.lesson), go: s => { o.lesson = (o.lesson + s + 4) % 4; } }];
      if (o.lesson) r.push({ k: 'Rhythm', v: R[o.rhythm][0], d: o.lesson === 2 && o.rhythm === 2 ? 'This lesson keeps its one blow.' : R[o.rhythm][1], go: s => { o.rhythm = (o.rhythm + s + 3) % 3; } });
      r.push({ k: 'Blood', v: o.blood ? 'Without end' : 'As outside', d: o.blood ? 'The medallion fills by itself.' : 'Only her blows bring it back.', go: () => { o.blood = o.blood ? 0 : 1; } });
      for (const n of [1, 2]) if (own.length >= n) r.push({ k: n === 1 ? 'First power' : 'Second power', v: Powers.slot(n) ? POWERS[Powers.slot(n)].name : 'None', d: n === 1 ? 'Gives a fusion its shape. Outside, she carries what she carried before.' : 'Gives a fusion its matter and what it does.', go: s => { const c = own.filter(p => p !== Powers.slot(3 - n)), i = c.indexOf(Powers.slot(n)); if (c.length) G.flags['pw' + n] = c[(i + s + c.length) % c.length]; } });
      if (sk.length) { const A = [0, ...sk]; r.push({ k: 'Sky', v: o.sky ? SKIES[o.sky].name : 'None', d: 'For the unstable fusions she has learned.', go: s => { o.sky = A[(A.indexOf(o.sky || 0) + s + A.length) % A.length]; } }); }
      return r;
    },
    update(dt) {
      this.t += dt; if (this.t < .15) return; const R = this.rows(); this.i = Math.min(this.i, R.length - 1); if (In.hit.pause || In.hit.back || In.hit.use || In.hit.ok) { if (R[0].bad) { Snd.s('warn'); this.i = 0; if (!(In.hit.pause || In.hit.back)) return; } return this.close(); }
      const v = (In.hit.down ? 1 : 0) - (In.hit.up ? 1 : 0), s = (In.hit.right ? 1 : 0) - (In.hit.left ? 1 : 0); if (v) { this.i = (this.i + v + R.length) % R.length; Snd.s('ui'); } else if (s) { R[this.i].go(s); Snd.s('ui'); }
    },
    draw(c) {
      const q = ease(clamp(this.t * 4, 0, 1)), R = this.rows(), X = VW / 2, Y0 = 250, H1 = 54; c.globalAlpha = q; c.fillStyle = 'rgba(4,1,4,.86)'; c.fillRect(0, 0, VW, VH);
      Dk.caps(c, 'The Straw Court', X, 128, 32, '#efe2dd', 'center', 10); rule(c, X, 148, 320); text(c, 'No wound stays, nothing spent is lost, nothing won is kept', X, 184, 18, '#b9a7a3', 'center', { it: 1 });
      R.forEach((r, i) => { const y = Y0 + i * H1, on = i === this.i; Dk.hex(c, X, y, 660, 42, 0, 14); c.fillStyle = on ? 'rgba(34,5,11,.95)' : 'rgba(9,5,8,.9)'; c.fill(); c.lineWidth = on ? 1.8 : 1; c.strokeStyle = on ? 'rgba(214,40,56,.9)' : 'rgba(150,132,132,.26)'; c.stroke();
        Dk.caps(c, r.k, X - 300, y + 6, 17, on ? '#f0e4e0' : '#a29391', 'left', 3); text(c, r.v, X + 150, y + 6, 20, r.bad ? '#8a6a6a' : on ? '#ffd9d0' : '#cbbab6', 'center'); if (on) for (const s of [-1, 1]) { const x = X + 150 + s * 138; poly(c, [[x, y - 7], [x + s * 9, y], [x, y + 7]], '#e02a3e', '#ffd9d0', 1); } });
      const r = R[Math.min(this.i, R.length - 1)], y = Y0 + R.length * H1 + 16; text(c, r.d, X, y, 19, r.bad ? '#ff9a92' : '#d8c8c4', 'center'); text(c, `${keyName('up')} ${keyName('down')}  choose     ${keyName('left')} ${keyName('right')}  change     ${keyName('use')}  begin`, X, VH - 54, 17, '#a29391', 'center'); c.globalAlpha = 1;
    },
  };
  const u0 = update; update = function (dt) { if (G.state === 'court') { In.poll(); G.time += dt; Screen.update(dt); return; } u0(dt); };
  const d0 = draw; draw = function (dt) { d0(dt); if (G.state === 'court') { const c = X2D; c.setTransform(VS, 0, 0, VS, 0, 0); c.globalAlpha = 1; Screen.draw(c); } };
  Run.STATES.court = 1;

  // ---- the line at the bottom: when the guard was raised, against when the blow came. And the count of her blows
  const COL = { perfect: '#fff4ea', plain: '#e8a89c', early: '#a8606a', late: '#a8606a', none: '#6d5a62' }, WORD = { perfect: 'Perfect', plain: 'Turned', early: 'Too early', late: 'Too late', none: 'No guard', won: 'She pushed it back', lost: 'It pushed her back' };
  const hd = drawHUD; drawHUD = function (c, dt) {
    hd(c, dt); if (!Court.on || G.state !== 'play' || G.scene) return; const o = Court.opt, X = VW / 2, s = Court.sum, q = Court.last;
    if (s && !Duel.open && G.time - s.t < 2.4) { const x = clamp(s.f.x - G.cam.x, 160, VW - 160), y = s.f.y - G.cam.y - 236; c.save(); c.globalAlpha = Math.min(1, (2.4 - (G.time - s.t)) * 2); text(c, String(Math.round(s.d)), x, y, 40, '#fff0e6', 'center', { b: 1 }); text(c, `${s.n} ${s.n === 1 ? 'blow' : 'blows'}   last ${Math.round(s.last)}`, x, y + 25, 17, '#d8c0b4', 'center'); c.restore(); }
    if (o.lesson === 1 || o.lesson === 3 && G.hero.ab.parry) {
      const y = VH - 38, W = 460, L = .34, k = typeof Trial !== 'undefined' && Trial.k.perfect || 1, px = t => X + W / 2 - (t + .06) / (L + .06) * W; Dk.shade(c, VH - 150, VH, .6); // right = the last instant, left = far too early
      c.fillStyle = 'rgba(8,3,8,.9)'; c.fillRect(X - W / 2 - 2, y - 7, W + 4, 14); const zone = (a, b, col) => { c.fillStyle = col; c.fillRect(px(b), y - 5, px(a) - px(b), 10); }; zone(-.06, L, 'rgba(90,60,70,.45)'); zone(Parry.READY, Parry.READY + Parry.OPEN, 'rgba(190,60,70,.75)'); zone(Parry.READY, Parry.READY + Parry.PERFECT * k, '#ffe9e0');
      text(c, 'too early', X - W / 2 - 14, y + 5, 15, '#a29391', 'right'); text(c, 'too late', X + W / 2 + 14, y + 5, 15, '#a29391', 'left');
      Court.blows.forEach((b, i) => { const old = Court.blows.length - 1 - i, t = b.r === 'late' ? -.04 : b.at; if (t == null) return; const x = px(clamp(t, -.05, L - .01)); c.globalAlpha = old ? Math.max(.12, .5 - old * .06) : 1; const r = old ? 6 : 11; poly(c, [[x, y - 9 - r * 2], [x + r * .7, y - 9 - r], [x, y - 9], [x - r * .7, y - 9 - r]], COL[b.r], '#17070d', 1.6); }); c.globalAlpha = 1;
      const n = Court.blows.filter(b => b.r === 'perfect').length; if (q) text(c, WORD[q.r] + (Court.blows.length ? `     ${n} perfect of the last ${Court.blows.length}` : ''), X, y - 36, 20, q.r === 'perfect' ? '#fff4ea' : q.r === 'plain' ? '#ffc4b8' : '#e8b4b4', 'center'); else text(c, `${keyName('parry')}  as the blow lands. Face it`, X, y - 36, 20, '#e6dcd8', 'center', { it: 1 });
    } else if (o.lesson === 2) { Dk.shade(c, VH - 130, VH, .6); text(c, q && G.time - q.t < 2.5 ? WORD[q.r] : `${keyName('light')}  at the very instant its blow falls, face to face`, X, VH - 40, 21, '#e6dcd8', 'center', { it: 1 }); }
  };
}
