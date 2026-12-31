'use strict';
// ---------- THE REALM: names, music, map marks, writings, relics, living victims and old saves for the rebuilt world ----------
Object.assign(REGIONS, {
  crypt: { name: 'The Pale Ossuary', sub: 'where the dead lie with their eyes open', music: 'crypt' },
  black: { name: 'Harrow\'s End', sub: 'the bell called the neighbours, and the neighbours came', music: 'black' },
  keep: { name: 'The Castle of Gorrow', sub: 'eleven walls, and not one of them faced inward', music: 'keep' },
  larder: { name: 'The Larder', sub: 'the meat does not spoil, because the meat does not die', music: 'larder' },
});
Object.assign(MAPCOL, { crypt: '#9c93a4', black: '#a4524a', keep: '#7f8496', larder: '#b8705c' });
Object.assign(TRACKS, {
  black: ambient({ seed: 31, bpm: 46, root: 45, chords: [[0, 7], [0, 6], [1, 8], [0, 7]], hold: 2, pad: .15, bright: 330, sub: .13, extra(st, t, len, S, r, bar, p, root) { if (p === 0 && bar % 4 === 2) S.bellm(t, 38, .2, 6); if (p === 8 && r() < .3) S.string(t, root + 25 + (r() < .5 ? 0 : 1), len * 14, .03, 900); if (p === 12 && r() < .2) S.drum(t, .1, 52, .9); } }),
  keep: ambient({ seed: 37, bpm: 52, root: 41, chords: [[0, 3, 7], [1, 4, 8], [-2, 1, 6], [0, 3, 6]], hold: 2, pad: .17, bright: 420, choir: .13, sub: .14, extra(st, t, len, S, r, bar, p) { if (p === 0) S.drum(t, .17, 58, .8); if (p === 10 && bar % 2) S.drum(t, .1, 50, .7); if (p === 4 && bar % 8 === 5) S.bellm(t, 41, .16, 5); } }),
  larder: ambient({ seed: 41, bpm: 40, root: 38, chords: [[0, 1], [0, 6], [-1, 5]], hold: 3, pad: .13, bright: 260, sub: .16, extra(st, t, len, S, r, bar, p, root) { if (p === 0 || p === 3) S.drum(t, p ? .13 : .2, 44, .5); if (p === 9 && r() < .25) S.string(t, root + 37 + r() * 3, len * 9, .022, 700); if (p === 13 && r() < .14) S.choir(t, root + 24, len * 20, .06); } }),
});
(() => { const m0 = MapArt.mark; MapArt.mark = function (c, b, col) {
  const P = (p, f) => poly(c, p, f || col, OI, 1.4), L = (p, w = 2) => ink(c, p, w, col);
  if (b === 'black') { P([[-16, 11], [-16, 1], [-9, -7], [-6, -2], [-3, 0], [-3, 11]]); L([[5, 11], [5, -16], [16, -16]], 3); L([[13, -16], [13, -8]], 1.6); ell(c, 13, -5, 2.6, 3.2, col); L([[13, -3], [13, 5]], 3); }
  else if (b === 'keep') { P([[-15, 11], [-15, -8], [-12, -8], [-12, -4], [-9, -4], [-9, -8], [-6, -8], [-6, 0], [-4, 0], [-4, -18], [0, -23], [4, -18], [4, 0], [6, 0], [6, -11], [9, -11], [9, -7], [12, -7], [12, -11], [15, -11], [15, 11]]); P([[-3, 11], [-3, 5], [0, 2], [3, 5], [3, 11]], OI); }
  else if (b === 'larder') { L([[-14, -16], [14, -16]], 2.6); for (const x of [-9, 1, 11]) { L([[x, -16], [x, -4]], 1.6); curl(c, x, -4, 6, .2, 1, 2.4, col); } L([[-14, 10], [-6, 7], [4, 11], [14, 8]], 3); }
  else return m0.apply(this, arguments);
}; })();
(() => { // rooms never change shape, so each is painted on the map once
  const MA = MapArt.room, cache = {}; MapArt.room = function (c, id, d, col, k, here) { const key = id + col + k.toFixed(3) + (here ? 1 : 0); let e = cache[key]; if (!e) { const cv = mkCanvas(d.w * k + 16, d.h * k + 16), cc = cv.getContext('2d'); cc.translate(8, 8); MA.call(this, cc, id, d, col, k, here); e = cache[key] = cv; } c.drawImage(e, -8, -8); };
})();
Object.assign(LORE, {
  caster: ['Casting Ledger', '"Ore, none. Coal, none. Volunteers, forty. Yield, forty swords. Vulcar asked their names before the pour and cut one in each blade. He would not let us use the backs of the ledger for it."'],
  dance: ['A Dance Card', 'Every line is filled with the same name, three hundred years of it. The last entries are written by someone who could no longer see the page. "She said keep dancing until he is home. She said it so politely."'],
  tally: ['The Tithe Board', '"Received of Harrow\'s End: forty dead. Received of the Castle: sixty dead. Received of Harrow\'s End: forty dead, moving. Received of Harrow\'s End: do not send any more."'],
  pit: ['Digger\'s Post', '"We stopped digging them one each. Then we stopped digging. They climb out anyway and stand about, asking whose turn it is."'],
  edict: ['Nailed to the Village Gate', '"No man of Harrow\'s End is permitted to die. The bell will be rung when there is news." Under it, in another hand: "It rang. We went. It was not news."'],
  door: ['Scratched Inside a Door', '"They knock with a voice I know. It says it is my brother. My brother is in here with me, in the bed, in three places."'],
  square: ['The Square', '"The magistrate hanged nineteen for the theft of bread. When they would not die he hanged them again, higher. Some of them learned to walk on the scaffold."'],
  bellnote: ['The Ringer\'s Wall', '"I rang for help. I have to believe that. They were at the edge of the wood, waiting for a sound to come to, and I gave them one."'],
  loft: ['A Row of Empty Shoes', 'Small ones, set in order by the ladder, laces tied. Whoever led the children out over the roofs did not let them look back. No one ever found where they went. It is the only good thing written in Harrow\'s End.'],
  causeway: ['The Road to Gorrow', '"Lord Gorrow set his own household on these stakes so that the Brood would eat and be satisfied. It ate. It was not satisfied. It learned the road."'],
  gorrow: ['Over the Black Gate', 'GORROW STANDS. Someone has cut below it, very deep: "So do we. Let us sit down. Let us sit down."'],
  rampart: ['Watchman\'s Count', '"Day nine. They do not storm the walls. They walk around them, looking up, like men choosing a pig."'],
  supper: ['The Last Supper', '"He gave a feast, for the besieged should have one feast. When the meat ran short the doors were locked from outside. I was at the low end of the table. I am still at the table."'],
  warden: ['The Warden\'s Orders', '"Osmund. Nothing that lies down may be allowed up, and nothing that stands may be allowed out. If they beg, ring the curfew. If the bell is not enough, use the bell."'],
  well: ['Bottom of the Well', '"I climbed down to hide. There was already somebody hiding, and she was already hiding from what was behind her."'],
  larder: ['Marks on the Hooks', 'Each hook is numbered. Beside each number, a tally of cuts, and beside the tally the word GROWN BACK.'],
  recipe: ['The Cook\'s Hand', '"They were not always so. I fed the first one from my own plate, through the grate. It had the princess\'s scent on it, that red scent, and it was only hungry. It said the Eye was hungry too."'],
  brood: ['Written Very Small', '"They came looking for the Eye. They could not find it, so they ate what it had looked at. That was everyone."'],
  drain: ['Above the Drain', '"Blood runs down from the castle, down from the village, down from the vaults. It all runs the same way. Something below has a mouth the size of a kingdom."'],
});
// ---------- two relics from the black kingdom
Object.assign(RELICS, { ribcharm: ['Rib of the First Fed', 'Every kill gives back a little blood.', 0], heelnail: ['Hangman\'s Heel Nail', 'Heavy blows break a stance much sooner.', 0] });
Object.assign(RELIC, {
  ribcharm(c) { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) ribbon(c, [[0, -11 + i * 6.4], [s * (11 - i), -13 + i * 6.4], [s * (13 - i * 1.4), -4 + i * 6]], t => 2.4 * (1 - t) + .6, i % 2 ? '#b8a48e' : '#e6d9c2', OI, 1); ribbon(c, [[0, -16], [0, 0], [0, 15]], () => 2.4, '#d8c8b0', OI, 1.1); ell(c, 0, 3, 4.6, 5.4, '#a01626', OI, 1.3); ell(c, -1.4, 1, 1.4, 1.6, '#ff9a8c'); },
  heelnail(c) { c.rotate(.5); shard(c, [[-7, -17, 1], [7, -17, 1], [7, -12, 1], [2.6, -11], [1.6, 10], [0, 19, 1], [-1.6, 10], [-2.6, -11], [-7, -12, 1]], lg(c, -7, 0, 7, 0, '#d0cad2', '#77707c', '#2e2a34'), OI, 1.5); ribbon(c, [[-8, 1], [0, 4], [8, 0]], () => 3, '#8a1a24', OI, 1); ribbon(c, [[3, 4], [5, 10], [4, 16]], t => 2 * (1 - t) + .4, '#8a1a24'); },
});
(() => {
  const worn = k => G.hero && G.hero.worn && G.hero.worn.includes(k);
  const fh = Foe.prototype.hurt; Foe.prototype.hurt = function (d, dir, o = {}) { if (o.heavy && !this.dead && worn('heelnail')) this.poise -= d * .7; return fh.call(this, d, dir, o); };
  const fd = Foe.prototype.die; Foe.prototype.die = function (dir) { const was = this.dead, r = fd.call(this, dir); if (!was && !this.isBoss && worn('ribcharm')) G.hero.blood = Math.min(G.hero.maxblood, G.hero.blood + 6); return r; };
})();
// ---------- those the Brood has not finished. They cannot die, so the scythe is the only kindness left
const PLEAS = { cart: ['"Am I... still on the cart? They keep taking others off. They never take me."', '"You have the harvest blade. Please."'], wall: ['"Do not look at the rest of me. Look at my face. Good. Now be quick."'], gallows: ['"Nineteen of us. I am the last one who still counts."', '"Cut the rope and I will only fall. Cut better."'], stake: ['"I can see the sea from here. Three hundred years I have looked at it. I am so tired of the sea."'], chair: ['"He said we could leave the table when we had finished. We are not finished. We are not finished."'], hook: ['"It comes back. Whatever it takes from me comes back, and then it comes back."', '"You are not one of them. Are you?"'] };
const Victim = {
  sprite() { },
  make(o, x, y, data, key, f) {
    const P = { cart: [0, -96], wall: [0, 0], gallows: [0, -118], stake: [8, -128], chair: [-4, -44], hook: [0, -112] }[data], top = () => { let ty = Math.floor((y + P[1] - 60) / T); const tx = Math.floor(x / T); while (ty > 1 && G.room.at(tx, ty) !== 1) ty--; return (ty + 1) * T; }, j = CAD.poses[{ cart: 'lie', wall: 'slump', gallows: 'hang', stake: 'impale', chair: 'slump', hook: 'hang' }[data]].H, sway = data === 'gallows' || data === 'hook';
    const done = () => !!f[key]; Object.assign(o, { prompt: 'listen', reach: 74, can: () => !done(), n: 0, free(dir) { if (done()) return; f[key] = 1; f.mercy = (f.mercy || 0) + 1; o.end = 0; Snd.s('splat', .8); Snd.s('bell', .7); FX.blood(x + P[0], y + P[1] - 20, dir, 14, .7); FX.tears(x, y + P[1] - 40, 12); for (let i = 0; i < 16; i++) FX.add({ k: 'mote', x: x + rnd(-20, 20), y: y + P[1] - rnd(0, 60), vx: rnd(-8, 8), vy: -rnd(20, 60), life: rnd(1.4, 2.8), s: 1.8, col: [255, 236, 214] }); toast(f.mercy === 1 ? 'At last, someone is allowed to end' : 'Mercy'); Save.write(); },
      use() { Snd.s('talk', .7); const l = PLEAS[data]; openDialog({ name: 'Someone', lines: [l[o.n++ % l.length]], voice: .8 }); }, update(dt) { o.age += dt; if (o.end !== undefined) o.end += dt; }, box: () => { const X = x + P[0], Y = y + P[1]; return data === 'cart' ? { x0: X - 60, x1: X + 60, y0: Y - 40, y1: Y + 70 } : sway ? { x0: X - 26, x1: X + 26, y0: Y - 70, y1: Y + 58 } : { x0: X - 34, x1: X + 40, y0: Y - 70, y1: Math.max(Y, y - (data === 'stake' ? 40 : 0)) }; }, hit(dir) { this.free(dir); },
      draw(c) {
        o.cv = o.cv || Victim.sprite(data, key); const live = !done(), t = o.age, tw = live ? Math.max(0, Math.sin(t * .9) - .82) * 5 * Math.sin(t * 34) * .12 : 0, br = live ? Math.sin(t * 1.5) * .012 : 0, oy = sway ? 90 : data === 'stake' ? 100 : 140; if (sway) { o.top = o.top || top(); }
        c.save(); if (sway) { const Y0 = o.top; c.translate(x, Y0); c.rotate(Math.sin(t * .8) * (live ? .025 : .012) + tw * .12); const l = y + P[1] - 58 - Y0; if (data === 'hook') Paint.chain(c, 0, 0, l, 7, '#6a5a54'); else line(c, [[0, 0], [1, l]], '#6d5a48', 3.4); c.translate(0, l + 58); } else c.translate(x + P[0], y + P[1]);
        if (data === 'stake') { ribbon(c, [[-10, 134], [-4, 30], [4, -52]], q => 6 * (1 - q * .8), lg(c, -6, 0, 6, 0, '#6a5444', '#3a2a24', '#140c0c'), FK, 1.4); } c.scale(1, 1 + br); c.rotate(tw * .06); c.drawImage(o.cv, -75, -oy, 150, 170);
        // the head is still theirs to move
        const [hx, hy, ha] = [j[0] * 1.14, j[1] * 1.14, j[2] || 0], look = live && G.hero ? clamp((G.hero.x - x) / 500, -.3, .3) : .4; c.translate(hx, hy); c.rotate(live ? tw + Math.sin(t * .6) * .07 : .35); c.scale(1.14, 1.14); Victim.head(c, ha + (sway || data === 'stake' ? 0 : look), live, t); c.restore();
        if (live) { glow(c, x + P[0], y + P[1] - 30, 60, [230, 200, 180], .1 + Math.sin(t * 1.5) * .05); if (Math.random() < .01) FX.add({ k: 'mote', x: x + P[0] + rnd(-8, 8), y: y + P[1], vx: 0, vy: 60, life: .6, s: 1.6, col: [150, 14, 26] }); }
      } }); return o;
  },
};
(() => { const m0 = makeThing; makeThing = function (t, x, y, data, key) { if (t !== 'victim') return m0.apply(this, arguments); return Victim.make({ t, x, y, data, key, age: (x * 7 % 90) / 10 }, x, y, data, key, G.flags); }; })();
// ---------- old saves: everything earned is kept, and you wake at a shrine that exists
const shrineOf = id => { const d = ROOMS[id], s = d && (d.O || []).find(o => o[0] === 'shrine'); return s && { room: id, x: (s[1] + .5) * T - 52, y: s[2] * T }; };
(() => { const rd = Save.read; Save.read = function (...a) {
  const d = rd.apply(this, a); if (!d) return d; const f = d.flags || {};
  if (d.shrine && d.shrine.room !== 'c1') { const s = shrineOf(d.shrine.room) || (/^[ctvdeskly]\d/.test(d.shrine.room) && ROOMS[d.shrine.room] ? null : shrineOf(f.boss_osmund ? 'v2' : 'p2') || shrineOf('p2')); if (s) { if (Math.abs(s.x - d.shrine.x) > 4 || Math.abs(s.y - d.shrine.y) > 4 || s.room !== d.shrine.room) d.shrine = s; } }
  if (d.stain && !ROOMS[d.stain.room]) d.stain = null; else if (d.stain && d.realm !== 2 && !(d.stain.v === 2)) { const s = d.shrine; if (s) d.stain = { ...d.stain, room: s.room, x: s.x + 90, y: s.y, v: 2 }; }
  const M = { masonmark: 'heelnail', gildrib: 'ribcharm' }; for (const k of ['relics', 'worn']) if (d[k]) d[k] = [...new Set(d[k].map(q => M[q] || q))].filter(q => RELICS[q]); if (d.worn && d.worn.length > MAX_WORN) d.worn.length = MAX_WORN;
  return d;
}; })();
const zoneGoal = f => !f.visitedCastle && !(G.visited || {}).b2 ? 'Climb out of the Ossuary. Beyond Harrow\'s End stands the black Castle of Gorrow, and the only gate is inside it.' : !f.lever_b3 ? 'The Black Gate is shut. Its chain runs up to the rampart above.' : 'Go through the castle. Osmund the Warden stands in the last yard and lets nobody leave.';
