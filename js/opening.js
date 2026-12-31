'use strict';
// ---------- the opening, played once on a new game and skipped by holding K ----------
// the prologue (cineprologue.js: the hills, Vael, the nursery, the climb, the fall, the white box) -> she wakes by the coffin -> the Devil -> the Eye -> halo and wings -> the Blood Scythe -> control.
// She is a child: nothing here may wound her, bleed her or make her convulse. The red comes out of the stone, the necklace and the Devil.
// One clock (K.t) drives shots, cues and actors. The portal is the only strange thing before CRASH.
// Pictures: cinestage.js (forest), cineknights.js + cinesquad.js (the guard), cineportal.js (portal), cinedevil.js (the Devil, the possession), cineforge.js (Eye and Scythe).
const W0 = 5, ROOM = Prologue.LEN, FALL = ROOM - 6, BREAK = ROOM + .9, CRASH = ROOM + 1.22, OPEN_END = CRASH + PO.end; // W0: the march is this much longer than the cues below say
const COLD = [206, 220, 255]; let LAND_X = 500, LAND_Y = 600;
const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1), seg = (t, a, b) => ease(span(t, a, b));
const LINES = []; // the prologue draws its own lines
TRACKS.road = ambient({ seed: 21, bpm: 46, root: 45, chords: [[0, 7, 12], [-4, 3, 8], [-2, 5, 10], [0, 7, 15]], hold: 4, pad: .07, bright: 300, choir: .02, sub: .1 });
const GS = LEG; // she is this much of the size the poses were written for: feet are planted in real pixels and handed to the pose in the old ones
const SUNRIM = [226, 232, 246], PORTAL = [255, 62, 66];

// OPENING_HOLD: the opening is being remade (2026-12-25, Max: the Devil curses the girl). While true, a new game starts straight in the White Coffin room. Set false to play the cutscene again; tests and recordings set window.OPENING_PREVIEW = true to see it
const OPENING_HOLD = true;
function startOpening() {
  Save.wipe(); G.flags = {}; G.visited = {}; G.dead = {}; G.stain = null; G.play = 0; G.region = null; G.gazing = false; G.trans = null;
  LAND_Y = (ROOMS.c1.h - FLOOR) * T; // the floor of the White Coffin, read fresh in case the room was resized
  const h = G.hero = new Hero(); G.shrine = { room: 'c1', x: LAND_X, y: LAND_Y }; loadRoom('c1'); Prologue.paint(); CineForge.paint(); Devil.paint(); Snd.play('road');
  h.noEye = h.noScythe = true; h.haloForm = h.wingForm = 0; h.rim = SUNRIM; h.dir = 1; h.ground = true;
  const mk = (k, x, y) => new (GUARD[k].cloth ? Mount : Knight)(k, X0 + x, y), X0 = 1200 - 400 - 80 * (6.6 + W0), K = G.cine = { t: 0, hold: 0, n: 0, shake: 0, power: 0, dust: [], lead: new Walker(X0, 1, { st: 27, hipH: 49 * GS, reach: 52.6 * GS, slots: [9 * GS, -10 * GS] }), scout: mk('scout', 250, -7), vet: mk('vet', -112, 5), heavy: mk('heavy', -226, 16), halb: mk('halb', -352, -8), lan1: mk('lan1', 88, -26), lan2: mk('lan2', 162, 25), grd1: mk('grd1', -300, 25), grd2: mk('grd2', -470, 19), lan3: mk('lan3', -580, 3), lan4: mk('lan4', -690, 22), cav1: mk('cav1', -206, -37), cav2: mk('cav2', -440, -35), cav3: mk('cav3', -660, -38), cav4: mk('cav4', -880, -22) };
  K.men = Object.keys(GUARD).map(k => K[k]); K.foot = K.men.filter(m => !m.o.cloth); K.horse = K.men.filter(m => m.o.cloth); K.lead.q = { lean: 0, head: 0, hy: 1, sx: 5, sy: 35, ax: -4, ay: 35 }; h.x = K.lead.x; h.y = 0; h.snapCloth(); G.cam.x = G.cam.y = G.cam.sx = G.cam.sy = G.cam.shake = 0; G.breach = false;
  K.lead.go(HOLE.x - 400); for (const m of K.men) { m.go(HOLE.x - 400 + m.x - X0 - (m === K.scout ? 60 : 0)); (m.F ? [m.F, m.B] : [m]).forEach(w => { w.v = 80; }); } K.lead.v = 80;
  const step = metal => x => { if (K.t <= 0) return; Snd.hiss(520, 200, .09, metal ? .07 : .09, .7, 'lowpass'); Snd.hiss(2600, 1500, .05, .018, .8); if (metal) Snd.tone(rnd(1900, 2600), rnd(900, 1300), .05, .02, 'triangle', .02, .5); };
  K.lead.onStep = step(false); for (const m of K.foot) m.onStep = step(m !== K.scout); for (const m of K.horse) m.onStep = () => { if (K.t <= 0) return; Snd.tone(88, 44, .13, .13, 'sine', 0, .4); Snd.hiss(700, 240, .07, .06, .8, 'lowpass'); if (Math.random() < .3) Snd.tone(rnd(2200, 3200), 1500, .06, .012, 'triangle', .03, .6); };
  K.cues = CUES.slice(); G.state = 'cine'; G.fade = 0; In.clear(); skipFrame = true;
}

const beatCue = (s, v = 1) => [CRASH + s, K => { Snd.heart(); K.beat = K.t; if (v > 1) { K.shake = v; } }], neigh = (v = .16) => { Snd.tone(760, 1240, .22, v * .5, 'sawtooth', 0, .9); Snd.tone(1240, 420, .8, v * .5, 'sawtooth', .2, .9); Snd.hiss(1700, 700, 1, v, 2, 'bandpass', .05, .1, .9); }, gasp = (v, d = .5) => Snd.hiss(700, 2400, d, v, 1.4, 'bandpass', 0, d * .7, .5), moan = (f, d, v) => { Snd.tone(f, f * .94, d, v, 'sawtooth', 0, .9); Snd.tone(f * 1.06, f * .97, d, v * .8, 'sawtooth', .05, .9); Snd.tone(f / 2, f * .47, d, v * 1.4, 'sine', 0, .5); };
const WOODCUES = [
  [9.2, K => { for (const m of K.horse) m.act = 'shy'; neigh(.08); }], [9.5, K => { K.scout.act = 'halt'; Snd.tone(70, 52, 1.6, .28, 'sine', 0, .8); }], [11.5, K => { K.scout.act = 'stand'; }],
  // the scout goes round the far lip, looking in, and kneels facing the others
  [11.9, K => { K.scout.go(HOLE.x + 172, 106).ty = -34; }], [15, K => { K.scout.ty = -6; K.scout.act = 'look'; }], [15.7, K => K.scout.face(-1)], [16.1, K => { K.scout.act = 'kneel'; }], [17.2, K => { K.scout.act = 'beckon'; }], [19, K => { K.scout.act = 'kneel'; }],
  // the guard closes up behind her and spreads along the near side
  [19.1, K => K.lead.go(HOLE.x - 152, 80)], [19.5, K => { K.lan1.go(HOLE.x - 34, 74).ty = -31; }], [19.8, K => { K.vet.go(HOLE.x - 296, 78); K.lan2.go(HOLE.x - 230, 70).ty = 34; }], [20.2, K => K.cav1.go(HOLE.x - 392, 76)], [20.4, K => K.heavy.go(HOLE.x - 386, 76)], [20.7, K => K.grd1.go(HOLE.x - 452, 74)], [20.9, K => { K.halb.go(HOLE.x - 520, 76); K.cav2.go(HOLE.x - 640, 74); }], [21.3, K => { K.grd2.go(HOLE.x - 604, 78); K.lan3.go(HOLE.x - 700, 80); }], [21.6, K => { K.lan4.go(HOLE.x - 800, 76); K.cav3.go(HOLE.x - 880, 74); K.cav4.go(HOLE.x - 1090, 74); }],
  [22.6, K => { K.gaze = 1; K.vet.act = 'look'; }], [23.4, K => { K.lan1.act = 'look'; }], [24.4, K => { K.scout.stone = 1; K.scout.act = 'hold'; }], [25.8, K => { K.scout.stone = 0; }],
  [26.85, () => { Snd.tone(420, 60, 1.4, .22, 'sine', 0, 1); Snd.hiss(1400, 200, .9, .2, .8, 'lowpass', 0, .02, .9); }],
  [30, K => { K.gaze = 0; K.vet.act = K.lan1.act = 'stand'; K.scout.act = 'kneel'; }], [31.95, K => { K.crouch = 1; }], [32.5, K => { K.leap = K.t; K.lead.f.forEach(q => { q.s = null; }); Snd.hiss(300, 1500, 1.1, .3, 1, 'bandpass', 0, .5, .7); Snd.tone(60, 120, 1, .4, 'sine', 0, .7); }],
  [32.8, K => { K.vet.go(HOLE.x - 176, 150); K.scout.act = K.lan1.act = 'recoil'; for (const m of [K.heavy, K.halb, K.lan2, K.grd1, K.grd2, K.lan3, K.lan4]) m.act = 'alarm'; }], [33.24, K => { K.flare = K.t; K.shake = 9; K.cav1.act = K.cav2.act = 'rear'; neigh(.22); Snd.s('gaze'); Snd.tone(110, 30, 1.8, .6, 'sine', 0, .9); Snd.hiss(300, 3200, 1.3, .35, .7, 'bandpass', 0, .2, .8); for (let i = 0; i < 46; i++) K.dust.push({ x: HOLE.x + rnd(-120, 120), y: HOLE.y + rnd(-20, 20), vx: rnd(-160, 160), vy: -rnd(120, 520), s: rnd(1, 4.6), l: rnd(.5, 1.5) }); }], [33.4, K => { K.vet.act = 'reach'; }], [33.7, K => K.heavy.go(HOLE.x - 290, 110)],
  // not one of them lets her go alone
  ...[['vet', 33.85, -40], ['scout', 34, 52], ['lan1', 34.12, 8], ['lan2', 34.35, -62], ['heavy', 34.5, -24], ['grd1', 34.7, 30]].map(([k, s, to]) => [s, K => { const m = K[k]; m.act = 'reach'; m.dive = { t: K.t, x: m.x, y: m.y, to: HOLE.x + to }; m.f.forEach(q => { q.s = null; }); Snd.s('jump'); }]),
].map(([t, f]) => [t + W0, f]);
const COF_X = 7 * T; // the white coffin
const CUES = [...Prologue.CUES,


  [ROOM, () => { const h = G.hero; h.rim = null; h.x = LAND_X; h.y = LAND_Y; h.dir = 1; h.P = pose(PRONE); h.snapCloth(); }],
  ...[.25, .5, .7].map((d, i) => [ROOM + d, K => { K.shake = 1 + i * 1.6; Snd.tone(70, 40, .3, .3 + i * .12, 'sine', 0, .6); Snd.hiss(420, 120, .3, .16 + i * .08, .8, 'lowpass'); FX.dust(COF_X, LAND_Y - 40, 4 + i * 3); for (let k = 0; k < 6; k++) FX.add({ k: 'chunk', x: COF_X + rnd(-70, 70), y: LAND_Y - 60, vx: rnd(-14, 14), vy: rnd(0, 60), g: 1200, life: 1, s: rnd(1, 4), a: 0, va: 4, col: [130, 138, 160] }); }]),
  [BREAK, K => { G.breach = true; K.shake = 14; Snd.s('break'); Snd.s('hitbig'); FX.debris(COF_X, LAND_Y - 50, 40, [236, 234, 244]); FX.dust(COF_X, LAND_Y - 30, 18); }],
  [CRASH, K => { const h = G.hero; h.y = LAND_Y; h.vy = 0; K.shake = 22; K.flash = K.t; K.fcol = '255,250,250'; K.flen = .13; K.stop = .09; Snd.s('slam'); Snd.s('hitbig'); Snd.s('break'); Snd.tone(62, 22, 1.6, .9, 'sine', 0, .8); Snd.hiss(2600, 90, 1.4, .5, .6, 'lowpass', 0, .005, .8); for (const f of [900, 1300, 700]) Snd.hiss(f, f * .5, .05, .4, 2, 'bandpass', rnd(0, .05)); FX.debris(COF_X, LAND_Y - 40, 50, [236, 234, 244]); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) FX.dust(LAND_X + d * (20 + i * 46), LAND_Y, 12, d * (1.4 + i * .7)); }],
  [CRASH + .5, K => { K.shake = 12; Snd.s('land'); FX.dust(LAND_X, LAND_Y, 12, 1); FX.dust(LAND_X, LAND_Y, 12, -1); FX.debris(LAND_X, LAND_Y, 10, [128, 136, 160]); }],
  ...[1.1, 1.5, 2.1, 3].map(s => [CRASH + s, () => { Snd.tone(rnd(1400, 2400), rnd(700, 1100), .05, .05, 'triangle', 0, .9); FX.add({ k: 'chunk', x: LAND_X + rnd(-60, 60), y: 96, vx: rnd(-14, 14), vy: 0, g: 1200, life: 1.4, s: rnd(1, 3), a: 0, va: 4, col: [130, 138, 160] }); }]),
  beatCue(6.2), beatCue(7.7), beatCue(8.9), beatCue(9.9), beatCue(10.8), beatCue(11.6), beatCue(12.3), beatCue(12.9), beatCue(13.4), beatCue(13.8), [CRASH + 8, () => Snd.play('none')],
  [CRASH + FT.rise, () => { Snd.s('water'); Snd.tone(55, 82, 5.4, .3, 'sawtooth', 0, .9); }],
  // something is in the room
  [CRASH + PO.hint, () => { Snd.tone(29, 26, 5, .55, 'sine', 0, .3); Snd.hiss(90, 260, 4.4, .3, .7, 'bandpass', 0, 3, .9); }], [CRASH + PO.eyes, () => { moan(74, 3, .07); for (let i = 0; i < 6; i++) Snd.tone(2100 + i * 97, 2060 + i * 99, 2.6, .012, 'sine', i * .03, 1); }], [CRASH + 13.35, K => { K.shake = 3; for (let i = 0; i < 7; i++) Snd.hiss(1500 + i * 130, 500, .035, .5, 3, 'bandpass', i * .032 + rnd(0, .01), .002, .5); }],
  [CRASH + FT.open, K => { Snd.s('gaze'); Snd.s('hitbig'); Snd.s('roar', .7); K.shake = 13; K.flash = K.t; K.fcol = '255,120,104'; const p = CineForge.spot(FT.open); FX.ring(p[0], p[1], 420, RED, 1, 3); FX.ring(p[0], p[1], 240, [255, 210, 196], .6, 1.6); FX.burst(p[0], p[1], 40, RED, 330); }],
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [CRASH + FT.frame + .1 + i * .19, () => { Snd.tone(1500 + i * 130, 1200 + i * 90, .22, .045, 'triangle', 0, .8); Snd.hiss(5200, 2600, .05, .12, 2); }]), [CRASH + 17.1, K => { Snd.s('clang'); K.shake = 4; const p = CineForge.spot(17.1); FX.burst(p[0], p[1], 20, [255, 206, 160], 190); }], ...[0, 1, 2, 3, 4, 5].map(i => [CRASH + FT.chain + i * .2, () => Snd.tone(2600 + i * 180, 2300, .1, .022, 'triangle', 0, .8)]),
  // it fits the hole in the Devil's face. Then it goes to the girl, and the room holds its breath
  [CRASH + PO.near, () => { moan(55, 4.4, .1); Snd.tone(24, 23, 5, .5, 'sine', 0, .2); }], [CRASH + PO.limp, () => Snd.hiss(160, 420, 3.6, .22, 1, 'bandpass', 0, 2.6, .9)], ...[20.4, 21.7, 22.7, 23.4].map(s => beatCue(s)),
  [CRASH + PO.strike - .1, () => Snd.hiss(400, 6000, .12, .5, .8, 'bandpass', 0, .09, .5)],
  [CRASH + PO.strike, K => { const h = G.hero; h.noEye = false; h.pulse = 1; K.shake = 9; K.flash = K.t; K.fcol = '255,60,60'; K.flen = .3; Snd.s('clang'); Snd.s('hitbig'); Snd.s('roar', .5); Snd.tone(1800, 60, .7, .3, 'sawtooth', 0, .9); for (let i = 0; i < 9; i++) Snd.tone(2400 + i * 160, 1900, .05, .06, 'triangle', i * .022, .6); const p = chestOf(h); FX.burst(p[0], p[1], 50, RED, 340); }],
  // the close-up
  [CRASH + 26.15, K => { gasp(.16, .7); Snd.tone(1500, 1430, 1.8, .06, 'sine', 0, 1); K.shake = 0; }], ...[27.4, 28.9, 30.3].map(s => [CRASH + s, () => gasp(.08, .7)]), ...[26.4, 26.8, 27.1, 27.6, 27.9, 28.4, 29, 29.8, 30.4].map(s => [CRASH + s, () => { G.hero.pulse = 1; Snd.heart(); }]), [CRASH + 28.35, () => { Snd.s('gaze'); Snd.s('water'); }], [CRASH + 28.9, () => Snd.hiss(200, 1500, 1.7, .2, 3, 'bandpass', 0, 1.2, .5)],
  ...HISWORDS.map(([s, i]) => [CRASH + s, () => Devil.say(i)]),
  // inside
  [CRASH + PO.mind, () => { Snd.tone(26, 24, 7, .6, 'sine', 0, .2); moan(41, 6, .09); }], [CRASH + 37, () => moan(38.5, 6, .09)], [CRASH + 39.6, () => { for (let i = 0; i < 14; i++) Snd.hiss(900 + i * 70, 500, .05, .14, 3, 'bandpass', i * .16 + rnd(0, .1), .004, .9); }], [CRASH + PO.back - .15, K => { Snd.s('slam'); K.shake = 0; }],
  // back in the room: the halo, then the wings
  ...[0, 1, 2, 3, 4, 5, 6].map(i => [CRASH + PO.halo + .3 + i * .42, () => { Snd.tone(1300 + i * 120, 1240 + i * 120, .5, .04, 'triangle', 0, .9); Snd.hiss(3800, 1900, .05, .1, 2); }]), [CRASH + PO.crown, K => { K.shake = 5; Snd.s('bell'); Snd.s('gaze'); G.hero.pulse = 1; const p = haloOf(G.hero); FX.burst(p[0], p[1], 30, RED, 200); }], [CRASH + PO.wings, () => { Snd.hiss(240, 1100, 2.6, .26, 1.2, 'bandpass', 0, 2, .7); Snd.tone(41, 62, 2.8, .4, 'sawtooth', 0, .8); }],
  [CRASH + PO.back, K => { K.shake = 3; gasp(.14, .8); moan(49, 7, .07); }], ...[47.3, 48.6, 50.3, 51.6, 52.4].map(s => beatCue(s)), [CRASH + PO.rise + .1, K => { K.shake = 14; G.hero.pulse = 1; K.flash = K.t; K.fcol = '255,60,60'; K.flen = .4; Snd.s('hitbig'); Snd.s('gaze'); Snd.tone(60, 120, .9, .4, 'sawtooth', 0, .7); Snd.hiss(200, 1700, .9, .55, .7, 'lowpass', 0, .04, .7); const p = wingsOf(G.hero); FX.ring(p[0], p[1], 420, RED, .8, 3); FX.burst(p[0], p[1], 60, RED, 420); FX.dust(LAND_X, LAND_Y, 8, 1); FX.dust(LAND_X, LAND_Y, 8, -1); }], ...[0, 1, 2].map(i => [CRASH + PO.stand + i * 1.05, () => Snd.hiss(180, 700, .5, .26, .8, 'lowpass', 0, .12, .6)]),
  // the scythe
  [CRASH + PO.swirl, () => { G.decals = []; Snd.s('water'); Snd.hiss(240, 900, 5.4, .24, 1.2, 'bandpass', 0, 2, .8); }], ...[55.6, 57, 58.3, 59.5, 60.7, 61.8, 62.9, 64, 65, 66, 67, 68, 68.8].map(s => [CRASH + s, () => { G.hero.pulse = 1; Snd.heart(); }]), [CRASH + when(FT.shaft), () => { Snd.s('water'); Snd.tone(49, 98, 11, .3, 'sawtooth', 0, .9); }], [CRASH + when(FT.blade), () => { Snd.hiss(300, 1600, 4.2, .3, .7, 'bandpass', 0, 1.6, .8); }],
  ...Array.from({ length: 13 }, (_, i) => [CRASH + when(22.5 + i / 13 * 2.5 + .7), () => { Snd.tone(rnd(1500, 2300), rnd(900, 1200), .16, .05, 'triangle', 0, .8); Snd.hiss(4200, 1800, .04, .13, 2); }]),
  [CRASH + when(FT.crust), () => { Snd.hiss(5200, 1400, 3.6, .16, .9, 'bandpass', 0, .1, .6); for (let i = 0; i < 9; i++) Snd.tone(900 + i * 160, 880 + i * 150, .3, .03, 'triangle', i * .4, .8); }],
  [CRASH + when(FT.shatter), K => { Snd.s('clang'); Snd.s('perfect'); Snd.s('hitbig'); K.shake = 13; K.flash = K.t; K.fcol = '255,220,206'; const p = CineForge.scytheAt(FT.shatter), q = scythePoint(p[0], p[1], REST.sa, REST.sf, [46, 40]); FX.ring(q[0], q[1], 330, RED, .8, 3); FX.burst(q[0], q[1], 46, RED, 330); FX.sparks(q[0], q[1], 1, 16); FX.sparks(q[0], q[1], -1, 16); FX.debris(q[0], q[1], 26, [150, 14, 32]); }],
  [CRASH + when(FT.grab), K => { const h = G.hero; h.noScythe = false; h.pulse = 1; K.shake = 5; Snd.s('land'); Snd.s('get'); Snd.heart(); }], [CRASH + when(FT.twirl) + .25, () => Snd.s('heavy')], [CRASH + when(FT.twirl) + .6, () => Snd.s('slash')],
  [CRASH + when(FT.plant) + .1, K => { K.shake = 12; Snd.s('slam'); Snd.s('clang'); FX.dust(LAND_X + 20, LAND_Y, 10, 1.4); FX.dust(LAND_X - 6, LAND_Y, 10, -1.4); G.hero.pulse = 1; }],
  [CRASH + 77.4, K => { G.hero.pulse = 1.6; Snd.s('bell'); Snd.s('gaze'); Snd.heart(); }], [CRASH + 79, () => { G.hero.pulse = 1; Snd.heart(); }], [CRASH + PO.out, () => Snd.play('crypt')],
].sort((a, b) => a[0] - b[0]);
// ---- poses inside the first room
const FALLING = { lean: 1.1, head: .25, hy: 0, fx: -20, fy: -34, bx: -34, by: -22, sx: 18, sy: -14, ax: -4, ay: -16 }, PRONE = { hx: -6, hy: 44, lean: 1.4, head: .42, fx: -58, fy: 0, bx: -46, by: -1, sx: 33, sy: 7, ax: 20, ay: 8 }, STIR = { ...PRONE, hy: 42, lean: 1.2, head: .45, fx: -44, bx: -50, sx: 16, sy: 23, ax: 8, ay: 22 }, KNEEL = { hx: 0, hy: 27, lean: .34, head: .12, fx: 17, fy: 0, bx: -24, by: 0, sx: 18, sy: 20, ax: 6, ay: 30 }, LIMP = { hx: 0, hy: 27, lean: .5, head: .95, fx: 17, fy: 0, bx: -24, by: 0, sx: 12, sy: 34, ax: -2, ay: 35 }, BARE = { hy: 1, lean: 0, head: 0, fx: 9, bx: -10, sx: 5, sy: 35, ax: -5, ay: 34 };
const chestOf = h => h.eyeAt ? h.eyeAt() : h.W(h.rig().at(8, -21)), haloOf = h => h.haloAt ? h.haloAt() : h.W(h.rig().at(0, -70)), wingsOf = h => h.wingRoot ? h.wingRoot() : h.W(h.rig().at(-6, -26));
// what has grown on her by now, s seconds after the crash
function grown(h, s) {
  h.haloForm = seg(s, PO.halo, PO.crown); h.wingForm = seg(s, PO.wings, PO.rise + .1); const snap = easeOut(span(s, PO.rise, PO.rise + .5));
  h.wingOpen = s > PO.out ? lerp(.9, .12, seg(s, PO.out, PO.end - .4)) : s > PO.hero - 1 ? lerp(.35, .95, seg(s, PO.hero - 1, PO.hero + 1.6)) : lerp(.1, 1, snap) - .65 * seg(s, 57, 59.5) + (s > FT.shatter && Math.abs(tau(s) - FT.shatter - .3) < .5 ? .25 : 0);
  h.wingBeat = s < PO.rise + .5 ? 0 : s < 57.4 ? (s - PO.rise - .5) * TAU / 1.05 : s * 1.3;
}
function roomPose(t) {
  const s = t - CRASH, k = tau(s), J = (n, a) => ((hash(n + Math.floor(s * 8.5)) % 200) / 100 - 1) * a; if (s < PO.limp) return [PRONE, 8];
  if (s < PO.strike) return [{ ...KNEEL, lean: .3 - .22 * seg(s, 21, 23.6), head: .7 - .85 * seg(s, 21.6, 24), hy: 27 + 17 * (1 - seg(s, PO.limp, 22.4)) }, 2]; // she wakes, sits up, and looks at it
  if (s < PO.mind) return [{ ...KNEEL, lean: .02, head: -.08, sx: 9, sy: 4, ax: 4, ay: 22 }, 5]; // a hand goes to it, and stays there
  if (s < PO.back) return [LIMP, 4]; if (s < PO.wings) return [{ ...KNEEL, lean: .3 - .24 * seg(s, 47.4, 49.6), head: .7 - .95 * seg(s, 47.4, 49.6) }, 3.4]; // she looks up at what is being made over her
  if (s < PO.rise) return [{ ...KNEEL, lean: .42 + .03 * Math.sin(s * 6), head: .62, sx: 12, sy: 26 }, 4]; // bowed forward while the wings come
  if (s < 56.6) return [{ ...BARE, hy: -3, lean: -.08, head: -.18, sx: 13, sy: 27, ax: -13, ay: 27, fx: 4, fy: 5, bx: -5, by: 9 }, 7]; if (s < 57) return [{ ...BARE, lean: .04, head: lerp(.7, -.04, seg(s, 55, 57)) }, 4];
  if (k < FT.shatter) return [{ ...BARE, head: k > 23 ? -.16 : -.04, lean: k > 23 ? -.05 : 0 }, 3.2]; if (k < FT.reach) return [{ ...BARE, lean: -.1, head: .1, sx: 2, sy: 24 }, 12]; if (k < FT.grab) { const u = seg(s, 70.6, 72.7); return [{ ...BARE, lean: .1 * u, sx: lerp(5, 33, u) + J('a', .8), sy: lerp(35, 6, u) }, 7]; }
  if (k < FT.twirl) return [{ ...BARE, lean: .02, head: -.1, sx: 30, sy: 4 }, 5]; if (k < FT.plant) { const u = span(k, FT.twirl, FT.plant), a = CineForge.turn(k); return [{ lean: .02 - .14 * Math.sin(u * PI), head: -.05, hy: -1, fx: 14, bx: -16, sx: lerp(18, 14, u), sy: -20, sa: a, ax: -16, ay: 18 }, 14]; } if (k < FT.plant + .5) return [{ hy: 8, lean: .14, head: .1, fx: 16, bx: -18 }, 24]; if (s < PO.out + .4) return [{ lean: -.04, head: -.05 + .03 * Math.sin(s), hy: -1, fx: 14, bx: -13, sx: 28, sy: -1, ax: -12, ay: 30 }, 3.4]; return [{}, 5];
}
function dampPose(P, to, k, dt) { const p = pose(to), q = 1 - Math.exp(-k * dt), o = {}; for (const i in p) o[i] = lerp(P[i], p[i], q); o.two = 0; o.sa = p.sa; o.sf = p.sf; return o; }

// a knight goes in after her: up over the lip, then through
function dive(m, dt, t) { const d = m.dive, g = t - d.t, u = Math.min(1, g / .62), x = lerp(d.x, d.to, u), y = lerp(d.y, HOLE.y, u) - 58 * Math.sin(u * PI) + (g > .62 ? (g - .62) * 520 : 0); m.x = x; m.y = m.ty = y; m.f.forEach((q, i) => { q.x = x + (i ? -17 : 13) * m.dir; q.y = i ? -6 : -13; }); m.R = m.rig(); clothStep(m, m.R, dt, t, y + 60); }
// ---- one step of the forest: everyone walks on planted feet, the girl included
const nearPortal = x => span(x, HOLE.x - 430, HOLE.x - 150) * (1 - span(x, HOLE.x + 200, HOLE.x + 460));
function forestStep(K, dt, t) {
  const h = G.hero, w = K.lead, q = w.q; for (const m of K.men) { if (m.dive) dive(m, dt, t); else m.step(dt, t); m.lit = damp(m.lit, clamp(nearPortal(m.x) * .85 + K.power * .6, 0, 1), 5, dt); } K.lit = damp(K.lit || 0, nearPortal(h.x) * .75, 5, dt); h.rim = mix(SUNRIM, PORTAL, clamp(K.lit + K.power * .4, 0, 1)); K.power = K.flare ? Math.exp(-Math.max(0, t - K.flare - .25) * 1.1) * span(t, K.flare, K.flare + .1) : 0; K.shake = Math.max(0, K.shake);
  const g = K.leap ? t - K.leap : -1; if (g < 0) w.walk(dt);
  const mv = Math.abs(w.v) > 8, D = (n, v, k = 7) => { q[n] = damp(q[n], v, k, dt); }, br = Math.sin(t * 1.8) * .5;
  D('hy', K.crouch ? 1 : -3, 9); D('lean', K.crouch ? .24 : K.gaze ? .16 : mv ? .08 : -.02); D('head', K.crouch ? .22 : K.gaze ? .42 : mv ? -.05 : 0, 5); D('sx', K.crouch ? 32 : mv ? 4 + w.sw * .8 : 5); D('sy', K.crouch ? 8 : 35 + br - Math.abs(w.sw) * .05); D('ax', K.crouch ? 4 : mv ? -3 - w.sw * .75 : -5); D('ay', K.crouch ? 30 : 34 + br - Math.abs(w.sw) * .05);
  if (g < 0) { const a = w.foot(0), b = w.foot(1); h.x = w.x; h.y = 0; h.vx = w.v; h.vy = K.lit * (820 + Math.sin(t * 5) * 380); h.P = pose({ hy: Math.max(w.need / GS, q.hy) + br * .4, lean: q.lean, head: q.head, fx: a[0] / GS, fy: a[1] / GS, bx: b[0] / GS, by: b[1] / GS, sx: q.sx, sy: q.sy, ax: q.ax, ay: q.ay }); }
  else { // the leap: up over the lip, hanging a moment above the light, then through
    h.x = w.x + Math.min(g * 196, 150); h.vx = g < .76 ? 196 : 0; h.vy = -360 + 1000 * g; h.y = -360 * g + 500 * g * g; h.P = dampPose(h.P, g < .42 ? { lean: .16, head: -.1, hy: -2, fx: 2, fy: -4, bx: -13, by: -9, sx: 30, sy: 2, ax: -20, ay: 14 } : { lean: .04, head: .16, hy: -2, fx: 7, fy: -4, bx: -9, by: -10, sx: 18, sy: -14, ax: -18, ay: -8 }, 10, dt);
  }
  h.cloth(dt); if (g < 0) for (const c of [...h.cape, ...h.tails]) for (const p of c.p) if (p.y > h.y - 2) p.y = p.py = h.y - 2;
  for (const p of K.dust) { p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; } K.dust = K.dust.filter(p => p.l > 0);
}
const SHOTS = [ // start, then camera over time. x and y are the world point at the centre
  [0, t => ({ x: lerp(500, 660, seg(t, 0, 8)), y: lerp(-400, -128, seg(t, .3, 5.4)), z: lerp(1.16, 1.06, seg(t, 0, 6)) })],
  [7.2, (t, K) => ({ x: K.lead.x - 250 + (t - 7.2) * 60, y: -34, z: 3.1 })],
  [9, (t, K) => ({ x: K.lead.x + lerp(-400, -20, seg(t, 8.8, 12.6)), y: -92, z: lerp(2, 2.2, span(t, 9, 12.6)) })],
  [12.7, (t, K) => ({ x: K.lead.x + 14, y: -56, z: lerp(3.9, 4.3, span(t, 12.7, 14)) })],
  [13.9, (t, K) => ({ x: K.scout.x + 14, y: -92, z: lerp(2.5, 2.65, span(t, 13.9, 16)) })],
  [16, t => ({ x: lerp(HOLE.x - 250, HOLE.x - 26, seg(t, 16, 18)), y: lerp(-104, -98, seg(t, 16, 18)), z: 1.42 + span(t, 17.6, 22) * .14 })],
  [22, t => ({ x: HOLE.x + 112, y: -62, z: 2.45 + span(t, 22, 24.3) * .1 })],
  [24.3, t => ({ x: lerp(HOLE.x - 330, HOLE.x - 210, seg(t, 24.3, 28)), y: -120, z: 1.08 + span(t, 24.3, 28.4) * .16 })],
  [28.4, t => ({ x: HOLE.x - 118, y: -70, z: 2.6 + span(t, 28.4, 30.8) * .2 })],
  [30.8, null],
  [33.4, t => ({ x: HOLE.x - 160, y: -50, z: 3.9 + span(t, 33.4, 36.7) * .5 })],
  [36.7, t => { const q = easeIn(span(t, 38.9, FALL)); return { x: lerp(HOLE.x - 170, HOLE.x, seg(t, 37.8, 39.6)), y: lerp(-126, HOLE.y, seg(t, 38.4, 40.1)), z: 1.2 + q * 9 }; }],
];
// drawn sharper when the camera is close. In steps: a size that creeps up every frame would rebuild the drawing canvases every frame
const sharp = (z, fn) => { const o = RS; RS = Math.min(3, Math.ceil(o * Math.max(1, z) * 2) / 2); try { fn(); } finally { RS = o; } };
// shadows fall toward us and to the left, away from the sun
function shade(c, x, y, w, a = .5) { c.save(); c.translate(x, y); c.transform(1, 0, -2.6, .3, 0, 0); c.fillStyle = lg(c, 0, 0, 0, w * 2.4, `rgba(8,6,14,${a})`, [.55, `rgba(8,6,14,${a * .5})`], 'rgba(8,6,14,0)'); blob(c, [[-w * .22, -4], [w * .22, -4], [w * .34, w * .9], [w * .2, w * 2.3], [-w * .2, w * 2.3], [-w * .34, w * .9]], c.fillStyle); c.restore(); ell(c, x, y, w * .34, w * .06, `rgba(4,3,8,${a})`); }
function drawForest(c, K) {
  const t = K.t; let S = SHOTS[0]; for (const s of SHOTS) if (t >= s[0]) S = s; if (!S[1]) return CinePortal.down(c, t - S[0], t);
  const cam = S[1](t, K), h = G.hero, sh = K.shake * G.opts.shake * .6; cam.x += Math.sin(t * 71) * sh / cam.z + Math.sin(t * .9) * 1.6; cam.y += Math.cos(t * 83) * sh / cam.z + Math.cos(t * .7) * 1.2;
  sharp(cam.z, () => Stage.draw(c, cam, t, () => {
    const P = K.power, rip = K.flare ? t - K.flare : -1, V = 660 / cam.z + 120; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(96,100,110,0)'; c.fillRect(cam.x - 2600, -1600, 5200, 3000); c.globalCompositeOperation = 'multiply'; c.fillStyle = lg(c, 0, -420, 0, 120, 'rgb(250,248,255)', 'rgb(255,255,255)', 'rgb(240,236,248)'); c.fillRect(cam.x - 2600, -1600, 5200, 3000); c.restore(); K.seen = K.men.filter(m => Math.abs(m.x - cam.x) < V); K.fr = (K.fr || 0) + 1; K.crowd = K.seen.length > 5; for (const m of K.seen) if (!m.dive) shade(c, m.x, m.y, m.o.cloth ? 130 : 60); if (!K.leap || h.x < HOLE.x - 116) shade(c, h.x, 0, 36, .5 * clamp(1 + h.y / 70, 0, 1));
    CinePortal.ground(c, t, 1 + P * .05, P, rip); CinePortal.above(c, t, P, false);
    const all = [...K.seen.map(m => ({ y: m.dive ? 1 : m.y, m, d: () => m.draw(c) })), { y: 0, lead: 1, d: () => h.draw(c) }].sort((a, b) => a.y - b.y);
    for (const a of all) {
      const b = a.lead ? h : a.m; if (!(a.lead && K.leap && h.x > HOLE.x - HOLE.rx + 6 || a.m && a.m.dive && t - a.m.dive.t > .4)) { a.d(); continue; } if (b.y > 230) continue;
      c.save(); c.beginPath(); c.rect(b.x - 400, -900, 800, 900 + HOLE.y); c.ellipse(HOLE.x, HOLE.y, HOLE.rx * .97, HOLE.ry * .95, 0, 0, PI); c.clip(); a.d(); c.restore(); // the surface closes over them
      if (b.y > 0) glow(c, b.x, HOLE.y, 90, [255, 150, 130], 1 - clamp(b.y / 190, 0, 1));
    }
    CinePortal.above(c, t, P, true); for (const p of K.dust) { ell(c, p.x, p.y, p.s, p.s * .8, '#1c1210'); glow(c, p.x, p.y, p.s * 3, RED, .5 * Math.min(1, p.l)); }
  }, K.lit * .5 + span(cam.x, HOLE.x - 700, HOLE.x - 200) * .5 + K.power));
  c.fillStyle = rg(c, 640, 380, 340, 880, 'rgba(60,50,80,0)', 'rgba(60,50,80,.16)'); c.fillRect(0, 0, VW, VH);
  if (K.power > 0) { c.fillStyle = `rgba(255,70,64,${K.power * .2})`; c.fillRect(0, 0, VW, VH); }
  const go = Math.pow(span(t, FALL - .55, FALL), 2); if (go > 0) { c.fillStyle = `rgba(255,120,110,${go})`; c.fillRect(0, 0, VW, VH); }
}
// ---- the fall: the red mouth shrinks to a star over him, the star goes out, and there is nothing at all
function drawFall(c, K) {
  const u = K.t - FALL, h = G.hero, D = ROOM - FALL, lit = 1 - seg(u, .5, 2.1), seen = lerp(.62, 1, lit) * (1 - seg(u, 3.4, 4.7)); c.fillStyle = '#010002'; c.fillRect(0, 0, VW, VH); const R = 640 * Math.pow(1 - span(u, 0, 2.2), 2.6), mx = 640 + Math.sin(u * 1.1) * 40, my = lerp(330, 96, easeOut(span(u, 0, 2)));
  if (R > .6) { glow(c, mx, my, R * 2.6 + 30, [255, 30, 44], .5); c.save(); c.translate(mx, my); c.scale(1, .86); if (R > 5) { const v = CinePortal.view; CinePortal.view = null; CinePortal.disc(c, R, K.t); CinePortal.view = v; } else ell(c, 0, 0, R, R, '#ff5a50'); c.restore(); }
  for (let i = 0; i < 34; i++) { const q = hash('wd' + i), k = ((q % 997) / 997 - u * (1.3 + q % 5 * .3)) % 1, y = (k < 0 ? k + 1 : k) * 1000 - 140, x = (q >> 4) % 1280, L = 60 + q % 160, a = (.05 + .1 * lit) * (1 - seg(u, 3, 4.4)); if (a > .004) line(c, [[x, y], [x, y + L / 2], [x, y + L]], `rgba(${lit > .3 ? '255,120,120' : '150,166,210'},${a})`, 1 + q % 3); }
  // her knights, falling round her. The dark takes them one at a time. They are turned over, so their cloaks stream up
  (K.fallen || []).forEach((m, i) => { const a = seg(u, .1, .5) * (1 - seg(u, 1.1 + i * .5, 1.9 + i * .5)); if (a < .01) return; const sd = i % 2 ? 1 : -1, z = lerp(1.5, .62, easeOut(span(u, 0, 3))) * (1 - i * .08); c.save(); c.globalAlpha = a; c.translate(640 + sd * (210 + i * 66 + u * 34), 330 + [40, -70, 120, -10][i] + Math.sin(u * 1.2 + i) * 22 - 300 * (1 - easeOut(span(u, 0, .8 + i * .12)))); c.rotate(PI + sd * (.5 + u * .16) + i * .3); c.scale(z, z); c.translate(0, 62); m.draw(c); c.restore(); });
  if (seen > .01) { const z = lerp(3.4, .95, easeOut(span(u, 0, 4.8))); c.save(); c.globalAlpha = seen; c.translate(VW / 2 + Math.sin(u * .9) * 90, 370 + Math.sin(u * 1.4) * 30 - 380 * (1 - easeOut(span(u, 0, .9)))); c.rotate(Math.sin(u * .85) * .6 + u * .34); c.scale(z * 1.3, z * 1.3); c.translate(0, 38); sharp(z * 1.3, () => h.draw(c)); c.globalAlpha = 1; c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; const g = Math.round(lerp(92, 255, lit)); c.fillStyle = `rgb(${Math.round(lerp(64, 255, lit))},${Math.round(lerp(72, 190, lit))},${Math.round(lerp(g, 190, lit))})`; c.fillRect(0, 0, VW, VH); c.restore(); }
  c.fillStyle = rg(c, VW / 2, VH / 2, 200, 700, 'rgba(1,0,2,0)', `rgba(1,0,2,${.9 * (1 - lit * .5)})`); c.fillRect(0, 0, VW, VH); const w = 1 - span(u, 0, .4); if (w > 0) { c.fillStyle = `rgba(255,120,110,${w})`; c.fillRect(0, 0, VW, VH); }
}
// ---- the red that comes up through the broken floor under her, sized to her small body. PX is its middle, PB the place by her head where the blood climbs out of it. It is the Devil's, not hers
const PX = 6, PB = 48;
const LOBES = (() => { const r = rng(31); return Array.from({ length: 34 }, (_, i) => ({ a: i / 34 * TAU, k: r(.74, 1.1) + (r() < .24 ? r(.12, .34) : 0), d: r(0, .3) })); })(), RUNS = (() => { const r = rng(12); return Array.from({ length: 9 }, (_, i) => ({ x: -96 + i * 25 + r(-9, 9), l: r(12, 48), d: r(.3, .75), w: r(1.4, 3.2) })); })();
function poolLevel(s) { return seg(s, 3, 8.4) * (1 - .42 * seg(s, 9, 14)) * (1 - .14 * span(s, 15.4, 17.1)) * (1 - seg(tau(s), 21.2, 25)); }
// the slab broke under her
const CRACKS = (() => { const r = rng(77), o = []; for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + r(-.16, .16), L = r(90, 230), p = [[0, 0]]; for (let k = 1; k <= 6; k++) p.push([Math.cos(a) * L * k / 6 + r(-9, 9), Math.sin(a) * L * .16 * k / 6 + r(-2, 2)]); o.push({ p, w: r(2, 5) }); } return o; })();
const POOL = { draw(c) {
  const K = G.cine; if (!K) return; const s = K.t - CRASH, l = poolLevel(s), ck = easeOut(span(s, 0, .16)) * (1 - seg(s, 77, 81)); if (ck > 0) { c.save(); c.globalAlpha = Math.min(1, ck * 1.4); c.translate(LAND_X + 8, LAND_Y + 5); ell(c, 0, 0, 62 * ck, 8 * ck, 'rgba(6,4,14,.55)'); for (const q of CRACKS) { const p = q.p.map(z => [z[0] * ck, z[1] * ck]); ribbon(c, p, t => q.w * (1 - t) + .3, '#07050f'); line(c, p.map(z => [z[0], z[1] + 1.6]), 'rgba(170,182,214,.35)', .8); } c.restore(); } if (l < .01) return; const grow = span(s, 3, 8.4), W = 60 * Math.pow(l, .6), H = 3.6 + 5 * Math.pow(l, .5), cx = LAND_X + PX, cy = LAND_Y + 2, bt = K.beat ? Math.exp(-(K.t - K.beat) * 4.5) * clamp((K.t - K.beat) * 18, 0, 1) : 0, trem = s > 7.6 ? Math.min(1, (s - 7.6) / 2) : 0;
  const at = (k, o = 0) => LOBES.map(q => { const g = clamp((grow - q.d * .4) / .7, .2, 1), n = 1 + trem * .05 * Math.sin(s * 13 + q.a * 5) + bt * .04; return [cx + Math.cos(q.a) * W * q.k * k * g * n, cy + o + Math.sin(q.a) * H * (.7 + q.k * .3) * k * n]; });
  for (const q of RUNS) { const g = clamp((grow - q.d) / .4, 0, 1) * l, L = q.l * .6 * g; if (L < 2 || Math.abs(q.x * .66) > W * .85) continue; const x = cx + q.x * .66; ribbon(c, [[x, cy + 2], [x + 1, cy + 4 + L * .5], [x - .6, cy + 6 + L]], t => q.w * (t > .8 ? 1.25 : 1 - t * .3), '#74182a', '#241c2e', .5); ell(c, x - .6, cy + 6 + L, q.w * 1.25, q.w * 1.7, '#b23a48', '#241c2e', .5); ell(c, x - 1, cy + 5.4 + L, q.w * .4, q.w * .5, 'rgba(255,190,186,.8)'); }
  blob(c, at(1.06, 1), '#241c2e'); blob(c, at(1), celBand(c, 0, cy - H, 0, cy + H, '#b23a48', [.55, '#74182a'], '#3a0a16')); blob(c, at(.72, -.9), '#b23a48');
  c.save(); c.beginPath(); curve(c, at(.97), true); c.clip(); for (const [x, w] of [[-.62, .16], [-.34, .34], [.22, .42], [.66, .2]]) { const dx = x + Math.sin(s * .5 + x * 4) * .05; ribbon(c, [[cx + (dx - w / 2) * W, cy - H * .4], [cx + dx * W, cy - H * .6], [cx + (dx + w / 2) * W, cy - H * .38]], t => 1.2 * Math.sin(t * PI) + .1, 'rgba(255,214,210,.8)'); }
  const rings = [[.1, .9], [.4, 1.1], [.8, 1.3]].map(([a, d]) => span(s, a, a + d)); if (bt > 0) rings.push(clamp((K.t - K.beat) / .9, 0, 1), clamp((K.t - K.beat - .16) / .9, 0, 1)); for (const q of rings) if (q > 0 && q < 1) { c.beginPath(); c.ellipse(cx, cy, W * q, H * q, 0, 0, TAU); c.strokeStyle = `rgba(255,150,146,${(1 - q) * .8})`; c.lineWidth = 1.5; c.stroke(); } c.restore();
  // it answers the heart: the surface stands up in points
  const sp = Math.max(bt * trem, .35 * span(s, 8.4, 9.2) * (1 - span(s, 13, 14))) * (1 - span(s, 14, 14.4)); if (sp > .02) for (let i = 0; i < 17; i++) { const u = (i - 8) / 8, x = cx + u * W * .8, q = hash('pk' + i) % 100 / 100, Hh = (6 + 15 * (1 - u * u) * (.4 + q)) * sp; blob(c, [[x - 5, cy], [x - 1.3, cy - Hh * .55], [x + Math.sin(s * 9 + i) * .8, cy - Hh], [x + 1.3, cy - Hh * .55], [x + 5, cy]], '#8a0a1c', '#1a020a', .8); line(c, [[x - 1, cy - 2], [x - .3, cy - Hh * .8]], 'rgba(255,150,146,.7)', .7); }
} };
const ROOMCAM = [[0, 1.36, 520, 440, 0], [2.4, 1.44, 520, 460, 0], [6.6, 2.7, 26, -34, 1], [8.8, 2.7, 34, -50, 1], [10.4, 2.4, 34, -72, 1], [13.1, 1.06, 40, -262, 1], [13.9, 1.12, 38, -258, 1], [14.5, 2.2, 36, -128, 1], [15.6, 2.3, 36, -124, 1], [18.5, 1.72, 34, -176, 1], [19.8, 1.86, 34, -170, 1], [23.5, 3.1, 14, -64, 1], [24.5, 3.5, 12, -58, 1], [24.75, 3.2, 8, -56, 1], [31, 3.3, 6, -54, 1], [45.9, 1.24, 24, -226, 1], [48.6, 2.1, 12, -130, 1], [50.2, 2.5, 6, -92, 1], [52.7, 2.7, 0, -78, 1], [53.3, 1.7, 0, -130, 1], [55.2, 1.8, 4, -134, 1], [57.6, 2.15, 26, -96, 1], [61.4, 2.3, 40, -92, 1], [65.6, 2.4, 34, -98, 1], [69.4, 2.5, 30, -98, 1], [70.4, 2.9, 28, -84, 1], [73, 3.1, 26, -78, 1], [74.4, 2.2, 10, -88, 1], [75.6, 1.9, 6, -88, 1], [76.3, 1.9, 4, -90, 1], [80.4, 2.4, 6, -86, 1], [83, 2.4, 6, -86, 1]];
function roomCam(s) { const F = k => k[4] ? [k[1], LAND_X + k[2], LAND_Y + k[3]] : [k[1], k[2], k[3]]; let i = 0; while (i < ROOMCAM.length - 1 && s >= ROOMCAM[i + 1][0]) i++; const a = F(ROOMCAM[i]), n = ROOMCAM[i + 1]; if (!n) return a; const b = F(n), u = ease(span(s, ROOMCAM[i][0], n[0])); return a.map((v, j) => lerp(v, b[j], u)); }
function drawRoomScene(c, K) {
  const h = G.hero, s = K.t - CRASH, q3 = seg(s, PO.out, PO.end - .3), [ccx, ccy] = camTarget(h); let [z, fx, fy] = roomCam(s); z = lerp(z, 1, q3); fx = lerp(fx, ccx + VW / 2, q3); fy = lerp(fy, ccy + VH / 2, q3); z = Math.max(z, 1 + K.shake * G.opts.shake * .0045);
  const RW = G.room.w * T, RH = G.room.h * T, cl = (v, lo, hi) => clamp(v, Math.min(lo, hi), Math.max(lo, hi)); fx = cl(fx, VW / 2 / z, RW - VW / 2 / z); fy = cl(fy, VH / 2 / z, RH - VH / 2 / z); const sh = K.shake * G.opts.shake, dim = CineForge.dim(s); c.save(); c.translate(VW / 2 + Math.sin(K.t * 71) * sh, VH / 2 + Math.cos(K.t * 83) * sh); c.scale(z, z); c.translate(-fx, -fy);
  // the room goes dark behind her while the blood works
  h.rim = dim > .02 ? mix(BIOME[G.room.b].rim, [255, 58, 62], dim * 1.2 > 1 ? 1 : dim * 1.2) : null; h.draw = d => { if (dim > 0) { d.fillStyle = `rgba(7,2,10,${dim})`; d.fillRect(-600, -600, RW + 1200, RH + 1200); } Devil.room(d, s, K.t); POOL.draw(d); CineForge.swirl(d, s, false); sharp(z, () => Hero.prototype.draw.call(h, d)); CineForge.swirl(d, s, true); }; try { drawWorld(c, 0); } finally { delete h.draw; }
  if (dim > 0) glow(c, LAND_X + 24, LAND_Y - 70, 260, [255, 20, 40], dim * .22);
  CineForge.necklace(c, s); CineForge.scythe(c, s); CineForge.arc(c, s); c.restore();
  if (dim > 0) { c.fillStyle = rg(c, VW / 2, VH / 2, 240, 760, 'rgba(6,0,6,0)', `rgba(6,0,6,${dim * .9})`); c.fillRect(0, 0, VW, VH); }
  if (K.flash) { const q = (K.t - K.flash) / (K.flen || .42); if (q < 1) { c.fillStyle = `rgba(${K.fcol},${(1 - q) * (1 - q) * .42})`; c.fillRect(0, 0, VW, VH); } else K.flash = K.flen = 0; }
  const w = 1 - span(K.t, ROOM, ROOM + .3); if (w > 0) { c.fillStyle = `rgba(1,0,2,${w})`; c.fillRect(0, 0, VW, VH); } Devil.warp(c, Devil.warpAt(s), K.t);
}

function drawOpening(c) {
  const K = G.cine, t = K.t; if (!K.warm) { // the first frame is black: hand the big pictures to the graphics card now, so nothing stutters later
    K.warm = 1; for (const R of [4, 9, 20, 44, 90, 160]) drawEye(c, 300, 300, R, { frame: R > 40 }); c.drawImage(Devil.big.img, 0, 0, 90, 90); c.drawImage(Devil.body, 0, 0, 90, 90); Prologue.draw(c, .1); if (window.DevilFight && DevilFight.body.naturalWidth) c.drawImage(DevilFight.body, 0, 0, 90, 90); c.drawImage(CineForge.raw, 0, 0, 90, 80); c.drawImage(CineForge.rimmed, 0, 0, 90, 80); c.drawImage(SC.img, 0, 0, 90, 80);
  }
  if (t < ROOM) Prologue.draw(c, t); else { const s = t - CRASH; if (s >= PO.face && s < PO.mind) CineFace.draw(c, K, s - PO.face, PO.mind - PO.face); else if (s >= PO.mind && s < PO.back) Devil.mind(c, K, s - PO.mind, PO.back - PO.mind); else drawRoomScene(c, K); }
  const bar = 62 * (1 - seg(t, CRASH + PO.out + .4, OPEN_END - .4)); if (bar > 0) { c.fillStyle = '#000'; c.fillRect(0, 0, VW, bar); c.fillRect(0, VH - bar, VW, bar + 1); }
  for (const [a, b, s] of LINES) if (t > a && t < b) { c.globalAlpha = Math.min(1, (t - a) * 5, (b - t) * 5); text(c, s, VW / 2, VH - 23, 24, '#ece6da', 'center', { it: 1 }); c.globalAlpha = 1; }
  if (t < ROOM) Prologue.words(c, t); Devil.words(c, t - CRASH, t); if (t < 1.8) { c.fillStyle = `rgba(0,0,0,${1 - seg(t, .1, 1.8)})`; c.fillRect(0, 0, VW, VH); }
  if (K.hold > .05 || t > 2 && t < 5) { c.globalAlpha = K.hold > .05 ? 1 : .55 * Math.min(1, t - 2, 5 - t); text(c, `hold ${keyName('heavy')} to skip`, VW - 36, VH - 25, 14, '#a59e94', 'right'); if (K.hold > .05) { c.fillStyle = '#c9c2b6'; c.fillRect(VW - 136, VH - 16, 100 * clamp(K.hold / .8, 0, 1), 2); } c.globalAlpha = 1; }
}
function updateOpening(K, dt) {
  if (K.stop > 0) { K.stop -= dt; return; } const h = G.hero; h.t += dt; K.t += dt; while (K.cues.length && K.cues[0][0] <= K.t) K.cues.shift()[1](K); const t = K.t; K.shake = Math.max(0, K.shake - dt * (K.shake * 4 + 3)); h.pulse = Math.max(t > CRASH + PO.hero && t < CRASH + PO.out ? 1.1 + .25 * Math.sin(t * 5) : 0, h.pulse - dt * 1.3);
  if (t < ROOM) return; // the prologue: pictures only
  // the first room: the real room, the real hero
  const s = t - CRASH; for (const o of G.things) if (o.update && !o.hud) o.update(dt);
  { h.vy = 0; if (t >= CRASH + PO.rise) h.y = LAND_Y - (46 + 4 * Math.sin((t - CRASH) * 6)) * seg(t - CRASH, PO.rise, PO.rise + .8) * (1 - seg(t - CRASH, 55.2, 57.2)); else if (t > CRASH) h.y = LAND_Y; }
  grown(h, s); const [to, k] = roomPose(t); h.P = dampPose(h.P, to, k, dt); const blow = Math.max(0, 1 - Math.abs(s - FT.open - .5) / .6, 1 - Math.abs(s - FT.clasp - .4) / .6, 1 - Math.abs(tau(s) - FT.shatter - .3) / .5); h.vx = s < 0 ? 0 : s < .9 ? 160 : lerp(160, 0, seg(s, 19.8, 22)) + blow * 620 + (s > PO.hero && s < PO.out + 1 ? 230 + 120 * Math.sin(s * 1.4) : 0); if (s > 55 && s < 70) h.vy = 520 * Math.sin(span(s, 55, 70) * PI); if (s > PO.rise && s < PO.stand) h.vy = 700; h.cloth(dt); h.vx = 0; if (t >= CRASH) for (const c of [...h.hair, h.lock, ...h.cape, ...h.tails]) for (const p of c.p) if (p.y > LAND_Y - 2) { p.y = p.py = LAND_Y - 2; p.px = lerp(p.px, p.x, .6); }
  look(dt); FX.update(dt);
}
function endCine() { const h = G.hero; h.noEye = h.noScythe = false; for (const k of ['haloForm', 'wingForm', 'wingOpen', 'wingBeat']) delete h[k]; h.rim = null; G.breach = true; G.cine = null; G.state = 'play'; }
function updateCine(dt) {
  const K = G.cine; K.hold = In.down.pause || In.down.heavy ? K.hold + dt : 0; if (K.hold > .8) { endCine(); begin('move'); return; }
  const n = Math.max(1, Math.ceil(dt / .0125)); for (let i = 0; i < n; i++) updateOpening(K, dt / n);
  if (K.t >= OPEN_END || (OPENING_HOLD && !window.OPENING_PREVIEW)) { // the picture already shows the game's own room and camera, so control simply begins
    const h = G.hero; endCine(); document.body.classList.add('play'); h.x = LAND_X; h.y = LAND_Y; h.vx = h.vy = 0; h.ground = true; h.hp = h.maxhp; h.safe = [h.x, h.y]; h.inv = 0; h.to('move'); snapCam(); In.clear(); Save.write();
  }
}
