'use strict';
// ---------- constants, maths, input, saving ----------
const VW = 1280, VH = 720, T = 40, TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - (1 - t) * (1 - t) * (1 - t);
const easeIn = t => t * t * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const sgn = v => v < 0 ? -1 : 1;
function rng(seed) {
  let a = seed >>> 0;
  const f = (lo, hi) => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    const r = ((t ^ t >>> 14) >>> 0) / 4294967296;
    return lo === undefined ? r : hi === undefined ? r * lo : lo + r * (hi - lo);
  };
  f.pick = arr => arr[f() * arr.length | 0];
  f.chance = p => f() < p;
  return f;
}
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const KEEP = { off: 0, list: [] }; // cached drawings, copied in js/painted.js so they can be put back when the browser drops them
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); if (!KEEP.off) KEEP.list.push([new WeakRef(c), performance.now()]); return c; }
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// The single game state object
const G = {
  state: 'title', time: 0, ts: 1, hitstop: 0, slow: 0, room: null, hero: null, foes: [], shots: [], things: [], gates: [],
  cam: { x: 0, y: 0, shake: 0, sx: 0, sy: 0 }, flags: {}, visited: {}, boss: null, gaze: 0,
  opts: { music: .7, sfx: .8, shake: 1 }, play: 0,
};

// ---------- input ----------
const BIND = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  jump: ['Space', 'KeyZ'], light: ['KeyJ', 'KeyX'], heavy: ['KeyK', 'KeyC'], dodge: ['ShiftLeft', 'ShiftRight', 'KeyL'],
  special: ['KeyI', 'KeyF'], heal: ['KeyH', 'KeyR'], gaze: ['KeyQ', 'KeyU'], parry: ['KeyO', 'KeyG'], power: ['KeyN', 'KeyB'], switch: ['KeyV', 'KeyT'], use: ['KeyE'],
  map: ['KeyM', 'Tab'], pause: ['Escape', 'KeyP'], ok: ['Enter', 'Space', 'KeyE', 'KeyJ', 'KeyZ'], back: ['Escape', 'Backspace'],
};
const PAD = { jump: [0], light: [2], heavy: [3], dodge: [1, 7], special: [5], power: [10], heal: [4], gaze: [6], switch: [11], use: [12], map: [8], pause: [9], ok: [0], back: [1], up: [12], down: [13], left: [14], right: [15] };
const In = { down: {}, hit: {}, rel: {}, buf: {}, keys: {}, mode: 'key', any: false, fresh: {} };
addEventListener('keydown', e => {
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) e.preventDefault();
  if (!e.repeat) { In.keys[e.code] = 1; In.fresh[e.code] = 1; In.mode = 'key'; In.any = true; if (window.Snd) Snd.unlock(); }
});
addEventListener('keyup', e => { In.keys[e.code] = 0; });
addEventListener('mousedown', () => { In.any = true; if (window.Snd) Snd.unlock(); });
addEventListener('blur', () => { In.keys = {}; if (G.state === 'play') G.wantPause = true; });
In.poll = function () {
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(p => p && p.connected) : null;
  const ax = gp ? gp.axes[0] : 0, ay = gp ? gp.axes[1] : 0;
  for (const a in BIND) {
    let d = BIND[a].some(k => In.keys[k] || In.fresh[k]);
    if (gp) {
      let p = (PAD[a] || []).some(i => gp.buttons[i] && gp.buttons[i].pressed);
      if (a === 'left' && ax < -.4 || a === 'right' && ax > .4 || a === 'up' && ay < -.5 || a === 'down' && ay > .5 || a === 'use' && ay < -.6) p = true;
      if (p) { d = true; if (In.mode !== 'pad') { In.mode = 'pad'; if (window.Snd) Snd.unlock(); } }
    }
    In.hit[a] = d && !In.down[a]; In.rel[a] = !d && In.down[a]; In.down[a] = d;
    if (In.hit[a]) { In.buf[a] = G.time; In.any = true; }
  }
  In.fresh = {};
};
// buffered press: true once if pressed within the last `w` seconds
In.take = (a, w = .13) => { if (In.buf[a] !== undefined && G.time - In.buf[a] <= w) { In.buf[a] = undefined; return true; } return false; };
In.clear = () => { In.buf = {}; In.hit = {}; In.rel = {}; In.any = false; };
const KEYNAME = {
  key: { move: 'A D', jump: 'SPACE', light: 'J', heavy: 'K', dodge: 'SHIFT', special: 'I', heal: 'H', gaze: 'Q', parry: 'O', power: 'N', switch: 'V', use: 'E', map: 'M', pause: 'ESC', up: 'W', down: 'S' },
  pad: { move: 'STICK', jump: 'A', light: 'X', heavy: 'Y', dodge: 'B', special: 'RB', heal: 'LB', gaze: 'LT', parry: 'RT', power: 'L3', switch: 'R3', use: 'UP', map: 'VIEW', pause: 'MENU', up: 'UP', down: 'DOWN' },
};
const keyName = a => KEYNAME[In.mode][a] || a;

// ---------- saving ----------
const SAVE_KEY = 'devils-eye-save-1', OPT_KEY = 'devils-eye-opts';
const Save = {
  slot: 1, // three journeys can be kept at once; slot 1 is the original single save
  key(n = this.slot) { return 'devils-eye-save-' + n; },
  has(n = this.slot) { try { return !!localStorage.getItem(this.key(n)); } catch { return false; } },
  any() { return this.has(1) || this.has(2) || this.has(3); },
  peek(n) { try { const d = JSON.parse(localStorage.getItem(this.key(n))); return d ? { play: d.play || 0, places: Object.keys(d.visited || {}).length } : null; } catch { return null; } },
  write() {
    const h = G.hero;
    const d = { v: 1, flags: G.flags, visited: G.visited, shrine: G.shrine, play: G.play, tears: h.tears, stain: G.stain, relics: h.relics, worn: h.worn, maxhp: h.maxhp, maxblood: h.maxblood, weapon: h.weapon, ab: h.ab };
    try { localStorage.setItem(this.key(), JSON.stringify(d)); } catch { }
  },
  read() { try { return JSON.parse(localStorage.getItem(this.key())); } catch { return null; } },
  wipe() { try { localStorage.removeItem(this.key()); } catch { } },
  opts() { try { localStorage.setItem(OPT_KEY, JSON.stringify(G.opts)); } catch { } },
};
try { Object.assign(G.opts, JSON.parse(localStorage.getItem(OPT_KEY) || '{}')); } catch { }
