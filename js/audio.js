'use strict';
// ---------- everything you hear is synthesised here ----------
const Snd = {
  ac: null, ready: false, track: null,
  unlock() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const ac = this.ac;
    this.master = ac.createDynamicsCompressor(); this.master.threshold.value = -14; this.master.ratio.value = 5; this.master.connect(ac.destination);
    this.mus = ac.createGain(); this.mus.connect(this.master);
    this.fx = ac.createGain(); this.fx.connect(this.master);
    const mkVerb = (len, dec) => {
      const b = ac.createBuffer(2, ac.sampleRate * len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; lp += ((Math.random() * 2 - 1) - lp) * (.7 - t * .55); d[i] = lp * Math.pow(1 - t, dec); } }
      const v = ac.createConvolver(); v.buffer = b; return v;
    };
    this.verb = mkVerb(4.5, 2.6); const vg = ac.createGain(); vg.gain.value = .9; this.verb.connect(vg); vg.connect(this.mus);
    this.fxVerb = mkVerb(1.8, 3); const fg = ac.createGain(); fg.gain.value = .35; this.fxVerb.connect(fg); fg.connect(this.fx);
    const nb = this.noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.ready = true; this.vol();
    if (this.want) { const w = this.want; this.want = null; this.play(w); }
    setInterval(() => this.tick(), 60);
  },
  vol() { if (!this.ready) return; this.mus.gain.setTargetAtTime(G.opts.music * .8, this.ac.currentTime, .05); this.fx.gain.setTargetAtTime(G.opts.sfx, this.ac.currentTime, .05); },

  // ---- sound effect primitives ----
  tone(f0, f1, dur, vol, type = 'sine', delay = 0, wet = .3) {
    if (!this.ready) return; const ac = this.ac, t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.fx); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.fxVerb); } o.start(t); o.stop(t + dur + .05);
  },
  hiss(f0, f1, dur, vol, q = 1, type = 'bandpass', delay = 0, att = .01, wet = .25) {
    if (!this.ready) return; const ac = this.ac, t = ac.currentTime + delay, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = this.noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(this.fx); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.fxVerb); } s.start(t, Math.random()); s.stop(t + dur + .05);
  },
  s(name, p = 1) {
    if (!this.ready) return; const v = rnd(.94, 1.07) * p;
    switch (name) {
      case 'slash': this.hiss(700 * v, 3800 * v, .17, .38, 1.1, 'bandpass', 0, .05); this.tone(1900 * v, 900 * v, .16, .03, 'triangle'); break;
      case 'slash2': this.hiss(3400 * v, 600 * v, .2, .4, 1, 'bandpass', 0, .04); this.tone(1400 * v, 2100 * v, .18, .025, 'triangle'); break;
      case 'heavy': this.hiss(260, 2600, .32, .6, .8, 'bandpass', 0, .09); this.tone(150, 45, .35, .4, 'sine', .05); break;
      case 'hit': this.hiss(1500 * v, 260, .13, .55, .8); this.tone(210 * v, 60, .14, .5, 'triangle'); this.hiss(5200, 2400, .05, .2, 2); break;
      case 'hitbig': this.hiss(1200, 120, .3, .8, .7); this.tone(160, 38, .34, .75); this.tone(620 * v, 180, .12, .14, 'sawtooth'); break;
      case 'clang': for (const f of [1270, 2143, 3391]) this.tone(f * v, f * .985 * v, .35, .085, 'triangle', 0, .6); this.hiss(4200, 2600, .06, .3, 2); break;
      case 'parry': for (const f of [1840, 2960, 4710]) this.tone(f * v, f * .992 * v, .28, .07, 'triangle', 0, .5); this.tone(210, 90, .12, .22, 'sine'); this.hiss(5200, 3000, .05, .26, 2); break;
      case 'parryperfect': this.tone(82, 26, .85, .95, 'sine', 0, .35); this.tone(190, 48, .16, .5, 'triangle'); this.hiss(7600, 420, .32, .55, .8); this.hiss(210, 70, .5, .5, .9, 'bandpass', .02); for (const [f, g] of [[1180, .1], [1873, .085], [3140, .07], [4710, .05]]) this.tone(f, f * .994, 1.5, g, 'triangle', .012, .95); this.hiss(2600, 9000, .34, .16, 2.2, 'bandpass', .19, .12, .6); this.tone(61, 30, .5, .5, 'sine', .2, .3); break; // the hit, the bell of the blade, then the sweep
      case 'parrymiss': this.tone(150, 70, .22, .22, 'sawtooth', 0, .2); this.hiss(700, 240, .16, .2, 1.2); break;
      case 'perfect': this.tone(1568, 1568, .5, .08, 'sine', 0, .8); this.tone(2349, 2349, .6, .05, 'sine', .03, .8); break;
      case 'charge': this.tone(70, 190, .5, .18, 'sawtooth', 0, .4); break;
      case 'ready': this.tone(1175, 1175, .25, .09, 'sine', 0, .7); break;
      case 'jump': this.hiss(420, 900, .12, .16, .8); break;
      case 'wing': this.hiss(300, 1300, .26, .3, .7, 'bandpass', 0, .06); this.hiss(1300, 400, .25, .2, .7, 'bandpass', .09, .05); break;
      case 'land': this.tone(110, 50, .1, .22); this.hiss(500, 160, .1, .16, .7, 'lowpass'); break;
      case 'step': this.hiss(900 * v, 320, .05, .06, .8); this.tone(130 * v, 70, .05, .05); break;
      case 'dodge': this.hiss(500, 2400, .22, .32, .6, 'bandpass', 0, .03); break;
      case 'pdodge': this.tone(90, 45, .6, .6, 'sine', 0, .6); this.tone(880, 220, .7, .08, 'sawtooth', 0, .9); this.hiss(5000, 300, .7, .22, 1.5, 'bandpass', 0, .02, .8); break;
      case 'hurt': this.tone(240, 55, .4, .6, 'sawtooth', 0, .5); this.hiss(900, 120, .35, .6, .6); this.tone(52, 34, .6, .7); break;
      case 'die': this.tone(330, 40, 2.2, .5, 'sawtooth', 0, .9); this.tone(55, 28, 2.5, .8); break;
      case 'foedie': this.hiss(1800, 90, .5, .55, .7); this.tone(300 * v, 40, .5, .3, 'sawtooth', 0, .6); break;
      case 'splat': this.hiss(900 * v, 180, .12, .25, .8, 'lowpass'); break;
      case 'heal': this.tone(262, 523, .6, .12, 'triangle', 0, .9); this.tone(392, 784, .7, .08, 'sine', .1, .9); this.heart(); break;
      case 'tear': this.tone(1760 * v, 2640 * v, .14, .06, 'sine', 0, .7); break;
      case 'bell': for (const [m, a] of [[1, .4], [2, .2], [2.4, .16], [3, .12], [4.5, .06]]) this.tone(110 * m * p, 109 * m * p, 3.2 / Math.sqrt(m), a, 'sine', 0, .8); break;
      case 'shrine': [220, 330, 440, 660, 880].forEach((f, i) => this.tone(f, f, 2.4, .08, 'sine', i * .12, 1)); this.heart(); break;
      case 'get': [294, 440, 587, 880].forEach((f, i) => this.tone(f, f, 1.8, .1, 'triangle', i * .14, 1)); break;
      case 'gaze': this.tone(60, 120, .8, .5, 'sawtooth', 0, .9); this.tone(932, 466, 1, .05, 'sine', 0, 1); break;
      case 'gazeoff': this.tone(120, 55, .4, .25, 'sawtooth', 0, .7); break;
      case 'warn': this.tone(2093, 2093, .16, .06, 'square', 0, .7); break;
      case 'shot': this.hiss(1800 * v, 500, .22, .25, 1.4); this.tone(500 * v, 180, .2, .12, 'triangle'); break;
      case 'slam': this.tone(95, 26, .7, .95, 'sine', 0, .5); this.hiss(700, 70, .5, .7, .5, 'lowpass'); break;
      case 'roar': this.tone(120 * v, 48, 1.1, .5, 'sawtooth', 0, .9); this.tone(127 * v, 45, 1.2, .4, 'square', 0, .9); this.hiss(900, 220, 1.1, .5, .8, 'bandpass', 0, .12, .9); break;
      case 'scream': this.tone(700 * v, 1240, .5, .1, 'sawtooth', 0, 1); this.tone(1240, 420, .8, .1, 'sawtooth', .4, 1); this.hiss(2600, 1200, 1.2, .25, 3, 'bandpass', 0, .2, 1); break;
      case 'fire': this.hiss(380, 1100, .5, .45, .6, 'bandpass', 0, .12); break;
      case 'beam': this.tone(880, 860, .5, .12, 'sawtooth', 0, .8); this.tone(110, 108, .6, .35, 'square', 0, .5); break;
      case 'water': this.hiss(600, 1500, .6, .4, 1.2, 'bandpass', 0, .2, .7); break;
      case 'gate': this.hiss(220, 90, .9, .7, .8, 'lowpass'); this.tone(70, 40, .8, .5, 'square', 0, .4); break;
      case 'secret': [523, 622, 784, 932, 1175].forEach((f, i) => this.tone(f, f, 1.2, .06, 'sine', i * .09, 1)); break;
      case 'ui': this.tone(520, 560, .06, .06, 'triangle', 0, .3); break;
      case 'uiok': this.tone(392, 392, .3, .09, 'triangle', 0, .7); this.tone(587, 587, .5, .07, 'triangle', .07, .7); break;
      case 'talk': this.tone(rnd(150, 210) * p, 140 * p, .05, .05, 'triangle', 0, .25); break;
      case 'break': this.hiss(2400, 200, .45, .6, .6); this.tone(180, 50, .3, .5, 'square', 0, .3); break;
    }
  },
  heart() { this.tone(62, 40, .16, .6, 'sine', 0, .2); this.tone(54, 36, .2, .45, 'sine', .22, .2); },

  // ---- music ----
  play(name) {
    if (!this.ready) { this.want = name; return; }
    if (this.track && this.track.name === name) return;
    if (this.bus) { const b = this.bus; b.gain.cancelScheduledValues(0); b.gain.setTargetAtTime(0, this.ac.currentTime, .5); setTimeout(() => b.disconnect(), 3500); }
    const tr = TRACKS[name]; if (!tr) { this.track = null; return; }
    this.bus = this.ac.createGain(); this.bus.gain.value = 0; this.bus.gain.setTargetAtTime(tr.vol || 1, this.ac.currentTime, name.startsWith('boss') || name === 'final' ? .2 : 1.2);
    this.bus.connect(this.mus); const send = this.ac.createGain(); send.gain.value = tr.wet || .6; this.bus.connect(send); send.connect(this.verb);
    this.track = { name, bpm: tr.bpm, run: tr.run, step: 0, t: this.ac.currentTime + .15 };
  },
  tick() {
    const tr = this.track; if (!tr || !this.ready || this.ac.state !== 'running') return;
    if (tr.t < this.ac.currentTime - .5) tr.t = this.ac.currentTime + .05;
    while (tr.t < this.ac.currentTime + .35) { const len = 60 / tr.bpm / 4; tr.run(tr.step, tr.t, len, this); tr.step++; tr.t += len; }
  },
  hz: m => 440 * Math.pow(2, (m - 69) / 12),
  pad(t, notes, dur, vol, bright = 700) {
    const ac = this.ac, f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(bright * .5, t); f.frequency.linearRampToValueAtTime(bright, t + dur * .5); f.frequency.linearRampToValueAtTime(bright * .5, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol / notes.length, t + dur * .3); g.gain.setValueAtTime(vol / notes.length, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur * 1.15);
    for (const n of notes) for (const d of [-7, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = this.hz(n); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + dur * 1.2); }
    f.connect(g); g.connect(this.bus);
  },
  choir(t, n, dur, vol) {
    const ac = this.ac, g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.5, dur * .35)); g.gain.setTargetAtTime(0, t + dur * .8, dur * .12);
    const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = 5.1; lg.gain.value = 9; lf.connect(lg); lf.start(t); lf.stop(t + dur * 1.6);
    const src = ac.createGain();
    for (const d of [-9, 0, 8]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = this.hz(n); o.detune.value = d; lg.connect(o.detune); o.connect(src); o.start(t); o.stop(t + dur * 1.6); }
    for (const [f, q, a] of [[430, 7, 1], [820, 9, .6], [2700, 10, .16]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const bg = ac.createGain(); bg.gain.value = a; src.connect(b); b.connect(bg); bg.connect(g); }
    g.connect(this.bus);
  },
  harp(t, n, vol, dec = 1.6) {
    const ac = this.ac; for (const [m, a, ty] of [[1, 1, 'triangle'], [2, .35, 'sine'], [3.01, .12, 'sine']]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = this.hz(n) * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dec / m); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dec + .05); }
  },
  bellm(t, n, vol, dec = 3.5) { const ac = this.ac; for (const [m, a] of [[1, .7], [2.01, .5], [2.76, .3], [5.4, .12]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = this.hz(n) * m; g.gain.setValueAtTime(vol * a, t); g.gain.exponentialRampToValueAtTime(.0001, t + dec / Math.sqrt(m)); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dec); } },
  string(t, n, dur, vol, bright = 1900) {
    const ac = this.ac, f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = bright; f.Q.value = .8;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.16, dur * .4)); g.gain.setTargetAtTime(0, t + dur * .85, .12);
    const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(14, t + .4); lf.connect(lg); lf.start(t); lf.stop(t + dur + 1);
    for (const d of [-6, 5]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = this.hz(n); o.detune.value = d; lg.connect(o.detune); o.connect(f); o.start(t); o.stop(t + dur + 1); }
    f.connect(g); g.connect(this.bus);
  },
  bass(t, n, dur, vol) { const ac = this.ac, o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = this.hz(n); o2.frequency.value = this.hz(n); f.type = 'lowpass'; f.frequency.setValueAtTime(520, t); f.frequency.exponentialRampToValueAtTime(140, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(f); f.connect(g); o2.connect(g); g.connect(this.bus); o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05); },
  drum(t, vol, f = 90, dur = .4) { const ac = this.ac, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .42, t + dur * .6); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + .02); this.tick2(t, vol * .22, 900, .05); },
  tick2(t, vol, f, dur) { const ac = this.ac, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(this.bus); s.start(t, Math.random()); s.stop(t + dur + .02); },
};
window.Snd = Snd;

// The lullaby is the game's leitmotif: [semitones above the tonic, length in eighths], in 3/4 (12 sixteenths a bar)
const LULLABY = [[7, 2], [12, 3], [14, 1], [15, 4], [14, 2], [12, 4], [10, 2], [7, 6], [8, 2], [12, 3], [8, 1], [7, 4], [3, 2], [5, 4], [2, 2], [0, 6]];
const LULL_AT = (() => { const m = {}; let t = 0; for (const [n, l] of LULLABY) { m[t] = [n, l]; t += l * 2; } m.len = t; return m; })();
const chordAt = (list, bar) => list[bar % list.length];
function ambient(o) {
  const spb = o.bar || 16, r = rng(o.seed || 1), motif = o.motif;
  return {
    bpm: o.bpm, wet: o.wet || .7, vol: o.vol || 1, run(st, t, len, S) {
      const bar = Math.floor(st / spb), p = st % spb, c = chordAt(o.chords, o.hold ? Math.floor(bar / o.hold) : bar), root = o.root + c[0];
      if (p === 0 && (!o.hold || bar % o.hold === 0)) { S.pad(t, c.map((x, i) => i ? o.root + x : root), len * spb * (o.hold || 1), o.pad || .14, o.bright || 650); if (o.sub) S.bass(t, root - 24, len * spb, o.sub); }
      if (o.choir && p === 0 && bar % 2 === 0 && bar >= 2) S.choir(t, o.root + 12 + c[r() * c.length | 0], len * spb * 1.7, o.choir);
      if (o.harp) { const pat = o.pattern || [0, 4, 8, 12], k = pat.indexOf(p); if (k >= 0 && r() < (o.density || .7)) S.harp(t + r(.012), o.root + 12 + c[k % c.length] + (k >= c.length ? 12 : 0), o.harp * r(.6, 1), o.dec || 1.8); }
      if (motif && bar >= (o.motifFrom || 4)) { const k = (st - (o.motifFrom || 4) * spb) % (motif.len + spb * (o.rest || 4)); if (motif[k]) { const [n, l] = motif[k]; o.lead(t, o.root + 12 + n, l * 2 * len, S); } }
      if (o.extra) o.extra(st, t, len, S, r, bar, p, root, c);
    }
  };
}
function battle(o) {
  return {
    bpm: o.bpm, wet: .35, vol: 1, run(st, t, len, S) {
      const bar = st >> 4, p = st % 16, c = chordAt(o.chords, bar >> 1), root = o.root + c[0];
      const rage = G.boss && G.boss.phase > 1;
      if ([0, 3, 6, 8, 11, 14].includes(p) || rage && p % 2 === 0) S.bass(t, root - 24 + (p === 14 ? 12 : 0), len * 2, .24);
      if ([0, 6, 10].includes(p)) S.drum(t, .6, 88); if ([4, 12].includes(p)) S.drum(t, .4, 150, .22); if (p % 2) S.tick2(t, .06, 6500, .04); if (p % 4 === 2 && rage) S.drum(t, .25, 200, .15);
      if (p === 0 && bar % 2 === 0) { S.pad(t, c.map(x => o.root + x), len * 32, .17, 1300); S.choir(t, o.root + 12 + c[(bar >> 1) % c.length], len * 28, .17); }
      const arp = [0, 1, 2, 1, 3, 2, 1, 2]; if (p % 2 === 0) { const i = arp[p >> 1], n = o.root + 12 + (i < c.length ? c[i] : c[0] + 12); S.string(t, n, len * 1.4, .06, 2400); }
      const ph = (bar % 8) * 16 + p; for (const [at, n, l] of o.line) if (at === ph && bar >= 4) { S.string(t, o.root + 24 + n, l * len, .075, 2800); if (rage) S.choir(t, o.root + 12 + n, l * len, .12); }
      if (p === 0 && bar % 8 === 0) S.bellm(t, o.root, .25);
    }
  };
}
const TRACKS = {
  title: ambient({ seed: 3, bpm: 76, bar: 12, root: 57, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-4, 0, 3], [0, 3, 7], [-5, -1, 2], [0, 3, 7]], harp: .085, pattern: [0, 2, 4, 6, 8, 10], motif: LULL_AT, motifFrom: 4, pad: .12, choir: .1, lead: (t, n, d, S) => { S.harp(t, n, .15, 2.4); S.string(t, n, d, .035); } }),
  crypt: ambient({ seed: 5, bpm: 58, root: 50, chords: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-2, 1, 5]], hold: 2, pad: .16, bright: 480, choir: .12, harp: .06, pattern: [0, 6, 12], density: .5, sub: .1, extra(st, t, len, S, r, bar, p) { if (p === 8 && bar % 4 === 3) S.bellm(t, 50, .16); } }),
  town: ambient({ seed: 7, bpm: 70, bar: 12, root: 55, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], harp: .09, pattern: [0, 2, 4, 6, 8, 10], density: .8, pad: .1, motif: LULL_AT, motifFrom: 8, rest: 8, lead: (t, n, d, S) => S.string(t, n, d, .06) }),
  weald: ambient({ seed: 11, bpm: 84, bar: 12, root: 52, chords: [[0, 3, 7, 10], [5, 8, 12], [-4, 0, 3, 7], [-5, -1, 2]], hold: 2, harp: .08, pattern: [0, 2, 4, 6, 8, 10], density: .55, pad: .13, bright: 800, choir: .07, sub: .07, extra(st, t, len, S, r, bar, p, root, c) { if (p === 6 && r() < .4) S.string(t, 64 + c[r() * c.length | 0] + 12, len * 10, .035); } }),
  cathedral: ambient({ seed: 13, bpm: 54, root: 48, chords: [[0, 3, 7], [-4, 0, 3, 7], [-7, -4, 0], [-5, -1, 2, 5]], pad: .2, bright: 900, choir: .17, harp: .04, pattern: [0, 4, 8, 12], density: .6, sub: .12, wet: 1, extra(st, t, len, S, r, bar, p, root, c) { if (p % 8 === 0) S.choir(t, 60 + c[(st >> 3) % c.length], len * 7, .06); } }),
  foundry: ambient({ seed: 17, bpm: 88, root: 45, chords: [[0, 3, 7], [0, 3, 8], [1, 5, 8], [-2, 1, 5]], hold: 2, pad: .15, bright: 520, sub: .16, extra(st, t, len, S, r, bar, p, root, c) { if (p === 0 || p === 10) S.drum(t, .35, 70, .5); if (p === 4 || p === 12) { S.tick2(t, .1, 2900, .18); S.bellm(t, 81, .025, .7); } if (p % 4 === 2) S.bass(t, root - 12, len * 2, .07); if (bar % 4 === 3 && p === 0) S.string(t, 57 + c[1], len * 14, .05); } }),
  depths: ambient({ seed: 19, bpm: 50, root: 44, chords: [[0, 1, 7], [0, 3, 6], [-1, 2, 6], [0, 1, 7]], hold: 2, pad: .2, bright: 380, choir: .13, sub: .17, extra(st, t, len, S, r, bar, p) { if (p === 0 || p === 2) S.drum(t, p ? .28 : .42, 52, .35); if (p === 11 && r() < .35) S.harp(t, 80 + (r() * 5 | 0), .04, 3); } }),
  castle: ambient({ seed: 23, bpm: 66, bar: 12, root: 50, chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]], pad: .17, bright: 1000, choir: .13, harp: .07, pattern: [0, 2, 4, 6, 8, 10], sub: .1, motif: LULL_AT, motifFrom: 8, rest: 6, lead: (t, n, d, S) => S.choir(t, n, d * 1.1, .14) }),
  boss: battle({ bpm: 138, root: 50, chords: [[0, 3, 7], [1, 5, 8], [-2, 1, 5], [-5, -1, 2]], line: [[0, 7, 6], [6, 8, 6], [12, 7, 4], [16, 3, 12], [32, 5, 6], [38, 7, 6], [44, 8, 4], [48, 12, 14], [64, 10, 6], [70, 8, 6], [76, 7, 4], [80, 5, 12], [96, 7, 8], [104, 2, 8], [112, 0, 14]] }),
  boss2: battle({ bpm: 148, root: 47, chords: [[0, 3, 7], [-4, 0, 3], [1, 5, 8], [-1, 2, 5]], line: [[0, 12, 8], [8, 10, 4], [12, 8, 4], [16, 7, 14], [32, 8, 8], [40, 7, 4], [44, 5, 4], [48, 3, 14], [64, 13, 8], [72, 12, 4], [76, 10, 4], [80, 8, 14], [96, 5, 6], [102, 7, 6], [108, 11, 4], [112, 12, 14]] }),
  final: battle({ bpm: 152, root: 49, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], line: [[0, 7, 4], [4, 12, 6], [10, 14, 2], [12, 15, 8], [20, 14, 4], [24, 12, 8], [32, 10, 4], [36, 7, 12], [64, 8, 4], [68, 12, 6], [74, 8, 2], [76, 7, 8], [84, 3, 4], [88, 5, 8], [96, 2, 4], [100, 0, 14]] }),
  ending: ambient({ seed: 29, bpm: 62, bar: 12, root: 57, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], harp: .1, pattern: [0, 2, 4, 6, 8, 10], pad: .13, motif: LULL_AT, motifFrom: 2, rest: 2, choir: .08, lead: (t, n, d, S) => { S.harp(t, n, .15, 3); S.choir(t, n, d, .07); } }),
};
