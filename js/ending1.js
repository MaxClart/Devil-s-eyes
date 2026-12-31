'use strict';
// ---------- THE ENDING, part 1: the tools of the painted cutscenes ----------
// Scenes are cuts of paintings (art/end/pics.js, made by tools/endpics.py from E:/ArtTools/devil-frames/ending). Each painting is a card that lives:
// a small WebGL shader sways what is loose (hair, cloth, feathers), grades it to the mood of the cut, lets it bleed in as ink, or turns it into an impact frame.
// Everything is a function of the time t, so any frame can be drawn alone (tests/wake.js). ending2.js = story + waking, ending3.js = merge + new land, ending4.js = how the game plays them.
const DW = window.DW = { t: 0, scenes: {}, ready: false };
{
  const P2 = Math.PI * 2, sp = (t, a, b) => clamp((t - a) / (b - a), 0, 1), sg = (t, a, b) => ease(sp(t, a, b)), out = (t, a, b) => 1 - Math.pow(1 - sp(t, a, b), 3), inn = (t, a, b) => Math.pow(sp(t, a, b), 3);
  const win = (t, a, b) => t >= a && t < b, twos = t => Math.floor(t * 12) / 12, hit = (t, a, k = 7) => t < a ? 0 : Math.exp(-(t - a) * k);
  const sh = (t, a, f = 40) => [Math.sin(t * f * 1.37) * a + Math.sin(t * f * 2.9) * a * .4, Math.cos(t * f * 1.11) * a];
  // ---------- pictures: loaded only when an ending scene is near (they are data in a script, so WebGL may read them from a local file) ----------
  const IM = {}; let asked = null;
  DW.load = () => asked || (asked = new Promise(ok => { const s = document.createElement('script'); s.src = 'art/end/pics.js?v=1'; s.onload = async () => { await Promise.all(Object.entries(window.END_PICS || {}).map(async ([k, u]) => { const i = new Image(); i.src = u; try { await i.decode(); IM[k] = i; } catch (e) { } })); window.END_PICS = null; DW.ready = true; ok(1); }; s.onerror = () => { asked = null; ok(0); }; document.head.appendChild(s); }));
  DW.im = IM;
  // ---------- the living painting ----------
  const FS = `precision highp float; varying vec2 v; uniform sampler2D T, M; uniform float t, sway, bend, rev, imp, inv, mixg, sat, asp, split, warm, hasM; uniform vec3 lo, mi, hi, edge; uniform vec2 wind;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  float fb(vec2 p){ return n(p)*.5 + n(p*2.1+7.)*.28 + n(p*4.3+3.)*.14 + n(p*9.1)*.08; }
  void main(){ vec2 p = v; float m = hasM > .5 ? texture2D(M, v).r : 0.; vec2 q = vec2(v.x*asp, v.y);
    vec2 d = vec2(sin(q.y*7. + q.x*3. - t*2.6) + .5*sin(q.y*15. - q.x*4. - t*4.1), .55*cos(q.x*8. - t*2.2 + q.y*3.));
    p -= (d*.0065*sway + wind*(.6 + .4*sin(t*3. + q.y*9.)) * .02) * m; p.y += bend * v.x*v.x;
    vec4 c = texture2D(T, clamp(p, 0., 1.)); if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) c = vec4(0.);
    if (c.a > .001) c.rgb /= c.a; float l = dot(c.rgb, vec3(.299,.587,.114)); float red = clamp((c.r - max(c.g, c.b))*2.6 - .12, 0., 1.);
    vec3 g = l < .5 ? mix(lo, mi, l*2.) : mix(mi, hi, l*2.-1.); vec3 k = mix(vec3(l), c.rgb, sat); vec3 r = mix(k, g, mixg); r = mix(r, vec3(.95,.10,.18)*(.35+l*1.25), red*warm);
    if (imp > 0.) { float w = smoothstep(imp-.03, imp+.03, l + (fb(q*26.)-.5)*.12); if (inv > .5) w = 1.-w; r = mix(vec3(.03,.0,.04), vec3(1.), w); }
    float a = c.a; if (rev < 1.) { float f = fb(q*5.)*.72 + distance(v, vec2(.5))*.42; float e = rev*1.25; float w = smoothstep(e, e-.05, f); r = mix(edge, r, smoothstep(e-.02, e-.16, f)); a *= w; }
    gl_FragColor = vec4(r*a, a); }`;
  let GLC = null, gl = null, pr = null, U = {}; const TX = {};
  function glInit() {
    if (GLC) return !!gl; GLC = document.createElement('canvas'); GLC.width = VW; GLC.height = VH; gl = GLC.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) return false;
    const S = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    pr = gl.createProgram(); gl.attachShader(pr, S(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){ v = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, S(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const L = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 2, gl.FLOAT, false, 0, 0);
    for (const u of 't sway bend rev imp inv mixg sat asp split warm hasM lo mi hi edge wind T M'.split(' ')) U[u] = gl.getUniformLocation(pr, u); gl.uniform1i(U.T, 0); gl.uniform1i(U.M, 1);
    GLC.addEventListener('webglcontextlost', () => { gl = null; }); return true;
  }
  function tex(k) { if (TX[k]) return TX[k]; const o = TX[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, IM[k]); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return o; }
  const hex = s => [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255];
  // moods: dark, middle and light tone of a cut, how strongly it is graded, how red the reds stay
  const MOOD = DW.MOOD = { ink: ['#140c1a', '#9b93a8', '#fbf8ff', .25, .6], pale: ['#2a1c3c', '#b3a0cc', '#fffaff', .55, .8], night: ['#04020a', '#3a3560', '#dcdcff', .85, .9], blood: ['#0a0106', '#7a0f26', '#ffe6e2', .9, 1], dusk: ['#0a0410', '#54263f', '#ffd9d6', .8, 1], gold: ['#1c1420', '#a98a78', '#fff4dc', .7, .5], ash: ['#07070b', '#4c4e5c', '#d8dae2', .85, .3], black: ['#020003', '#1a0610', '#c8a8b4', .9, 1] };
  // pic(c, name, x, y, w, o): the picture with its CENTRE at x, y, w wide. o: mood, sway, bend, wind, rev (0..1 ink reveal), imp (threshold: impact frame), inv, a, rot, flip, t, add
  function pic(c, k, x, y, w, o = {}) {
    const i = IM[k]; if (!i || w < 2) return; const H = w * i.naturalHeight / i.naturalWidth, a = o.a === undefined ? 1 : o.a; if (a <= .004) return; const mk = IM[k + '~'], M = Array.isArray(o.mood) ? o.mood : MOOD[o.mood || 'ink']; c.save(); c.globalAlpha *= a; if (o.add) c.globalCompositeOperation = o.add; c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -1 : 1, o.sy || 1); if (o.px !== undefined) c.translate((.5 - o.px) * w, (.5 - o.py) * H);
    if (!glInit()) { c.drawImage(i, -w / 2, -H / 2, w, H); c.restore(); return; }
    const gw = Math.min(1600, i.naturalWidth), gh = Math.round(gw * i.naturalHeight / i.naturalWidth); if (GLC.width < gw || GLC.height < gh) { GLC.width = Math.max(GLC.width, gw); GLC.height = Math.max(GLC.height, gh); }
    gl.viewport(0, GLC.height - gh, gw, gh); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, GLC.height - gh, gw, gh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mk ? tex(k + '~') : null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex(k));
    const f = (u, x) => gl.uniform1f(U[u], x); f('t', o.t === undefined ? DW.t : o.t); f('sway', o.sway === undefined ? 1 : o.sway); f('bend', o.bend || 0); f('rev', o.rev === undefined ? 1 : o.rev); f('imp', o.imp || 0); f('inv', o.inv ? 1 : 0); f('mixg', o.grade === undefined ? M[3] : o.grade); f('sat', o.sat === undefined ? 1 : o.sat); f('asp', i.naturalWidth / i.naturalHeight); f('warm', o.warm === undefined ? M[4] : o.warm); f('hasM', mk ? 1 : 0);
    gl.uniform3fv(U.lo, hex(M[0])); gl.uniform3fv(U.mi, hex(M[1])); gl.uniform3fv(U.hi, hex(M[2])); gl.uniform3fv(U.edge, hex(o.edge || '#0a0208')); gl.uniform2fv(U.wind, o.wind || [0, 0]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    c.imageSmoothingQuality = 'high'; c.drawImage(GLC, 0, 0, gw, gh, -w / 2, -H / 2, w, H); c.restore();
  }
  // a card with depth: the painted background moves less than the figure cut out of it. cam: {x, y (shift of the view), z (zoom)}
  function card(c, k, cam, o = {}) { const w = VW * 1.06 * (cam.z || 1), x = VW / 2 - (cam.x || 0), y = VH / 2 - (cam.y || 0), d = o.depth === undefined ? .35 : o.depth; if (IM[k + '-b']) { pic(c, k + '-b', VW / 2 - (cam.x || 0) * (1 - d), VH / 2 - (cam.y || 0) * (1 - d), VW * 1.06 * (1 + ((cam.z || 1) - 1) * (1 - d)), o); if (o.between) o.between(c); pic(c, k + '-f', x, y, w, o); } else pic(c, k, x, y, w, o); }
  // ---------- light and air ----------
  const wash = (c, a, col = '255,255,255') => { if (a > .004) { c.save(); c.fillStyle = `rgba(${col},${Math.min(1, a)})`; c.fillRect(-60, -60, VW + 120, VH + 120); c.restore(); } };
  const vig = (c, a = .7, r = 330) => { c.fillStyle = rg(c, VW / 2, VH / 2, r, 830, 'rgba(0,0,0,0)', `rgba(4,0,8,${a})`); c.fillRect(-60, -60, VW + 120, VH + 120); };
  const light = (c, x, y, r, col, a) => { if (a <= .004) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= Math.min(1, a); c.fillStyle = rg(c, x, y, 0, r, `rgba(${col},1)`, [.25, `rgba(${col},.42)`], `rgba(${col},0)`); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  // brushed speed lines towards a point, redrawn on twos
  function focus(c, cx, cy, n, t, col, r0, w = 26, seed = 1) {
    const r = rng(seed * 977 + Math.floor(t * 12) * 31); c.save(); c.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i + r()) / n * P2, a0 = r0 * r(.85, 1.6), k = r(.25, 1) * w / 1100; c.beginPath(); c.moveTo(cx + Math.cos(a - k) * 1500, cy + Math.sin(a - k) * 1500); c.lineTo(cx + Math.cos(a) * a0 * 1.25, cy + Math.sin(a) * a0 * .8); c.lineTo(cx + Math.cos(a + k) * 1500, cy + Math.sin(a + k) * 1500); c.fill(); } c.restore();
  }
  function streaks(c, a, n, t, col, w = 2, L = 600, seed = 5) { const r = rng(seed * 313 + Math.floor(t * 24) * 17), ca = Math.cos(a), sa = Math.sin(a); c.save(); c.fillStyle = col; for (let i = 0; i < n; i++) { const x = r(-200, VW + 200), y = r(-200, VH + 200), l = r(.4, 1) * L, q = r(.3, 1) * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ca * l * .5 - sa * q, y + sa * l * .5 + ca * q); c.lineTo(x + ca * l, y + sa * l); c.lineTo(x + ca * l * .5 + sa * q, y + sa * l * .5 - ca * q); c.fill(); } c.restore(); }
  // drifting things: 'petal' (lycoris petals), 'feather', 'ash', 'spark'. dir of the wind in pixels a second
  function drift(c, t, n, kind, o = {}) {
    const r = rng(o.seed || 41), [wx, wy] = o.wind || [-60, 40], W = VW + 260, H = VH + 260; c.save(); if (kind === 'spark') c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const z = r(.35, 1.6) * (o.size || 1), v = .5 + z * .7, x = ((r(W) + wx * v * t) % W + W) % W - 130, y = ((r(H) + wy * v * t + Math.sin(t * r(.6, 1.6) + i) * 26) % H + H) % H - 130, a = r(P2) + t * r(-1.4, 1.4), f = Math.cos(t * r(1, 2.6) + i); c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha *= (o.a || 1) * clamp(.35 + z * .5, 0, 1);
      if (kind === 'petal') { c.scale(1, .35 + .65 * Math.abs(f)); c.fillStyle = (o.cols || ['#e8203c', '#b00f2c', '#ffe9ee'])[i % 3]; c.beginPath(); c.moveTo(-13 * z, 0); c.bezierCurveTo(-5 * z, -6 * z, 7 * z, -5 * z, 15 * z, 2 * z); c.bezierCurveTo(6 * z, 4 * z, -5 * z, 4 * z, -13 * z, 0); c.fill(); }
      else if (kind === 'feather') { c.scale(1, .4 + .6 * Math.abs(f)); quill(c, 46 * z, i % (o.white || 1e9) === 0 ? '#f4f0fb' : '#0b0610', 'rgba(150,120,160,.7)'); }
      else if (kind === 'ash') { c.fillStyle = o.col || 'rgba(230,225,240,.8)'; c.beginPath(); c.ellipse(0, 0, 2.4 * z, 1.5 * z, 0, 0, P2); c.fill(); }
      else { c.fillStyle = `rgba(${o.rgb || '255,90,110'},.9)`; c.beginPath(); c.ellipse(0, 0, 1.8 * z, 1.8 * z, 0, 0, P2); c.fill(); c.globalAlpha *= .25; c.beginPath(); c.ellipse(0, 0, 7 * z, 7 * z, 0, 0, P2); c.fill(); } c.restore(); } c.restore();
  }
  function quill(c, L, col, rim) { c.beginPath(); c.moveTo(-L * .55, 0); c.bezierCurveTo(-L * .3, -L * .2, L * .25, -L * .17, L * .5, -L * .02); c.bezierCurveTo(L * .3, L * .09, L * .05, L * .15, -L * .05, L * .1); c.lineTo(-L * .1, L * .05); c.lineTo(-L * .16, L * .12); c.bezierCurveTo(-L * .35, L * .1, -L * .45, L * .05, -L * .55, 0); c.fillStyle = col; c.fill(); c.strokeStyle = rim; c.lineWidth = Math.max(.7, L * .014); c.stroke(); c.beginPath(); c.moveTo(-L * .7, L * .02); c.quadraticCurveTo(-L * .1, -L * .05, L * .44, -L * .02); c.stroke(); }
  // an ink burst: a blot with thrown drops
  function blot(c, x, y, R, seed, col = '#0a0208') { const r = rng(seed), n = 46, P = []; for (let i = 0; i < n; i++) { const a = i / n * P2, k = i % 3 === 0 ? r(1, 1.9) : r(.62, .86); P.push([x + Math.cos(a) * R * k, y + Math.sin(a) * R * k]); } c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo(m[0], m[1]); } c.closePath(); c.fill(); for (let i = 0; i < 34; i++) { const a = r(P2), d = R * r(1.1, 2.6), s = R * r(.01, .07); c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, s * r(1, 3), s, a, 0, P2); c.fill(); } }
  // ---------- the Devil, his hand, his spears ----------
  const devil = (c, x, y, S, t, o) => { if (!Devil.done2) Devil.paint(); c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(S, S); if (o.a !== undefined) c.globalAlpha *= o.a; Devil.face(c, t, Object.assign({ eyes: 1, more: 1, grin: .3, look: [0, .2], lit: .8, halo: 1 }, o)); c.restore(); };
  // spear: its point at x, y, flying along angle a, L long
  function spear(c, x, y, a, L, o = {}) { const h = o.heat || 0; c.save(); c.translate(x, y); c.rotate(a); if (h) light(c, -L * .1, 0, L * .3, '255,50,80', h * .7); if (IM.spear) pic(c, 'spear', -L / 2, 0, L, { mood: o.mood || 'black', imp: o.imp, inv: o.inv }); else { c.fillStyle = '#0a0308'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-L * .16, -L * .025); c.lineTo(-L * .2, -L * .006); c.lineTo(-L, -L * .004); c.lineTo(-L, L * .004); c.lineTo(-L * .2, L * .006); c.lineTo(-L * .16, L * .025); c.fill(); } if (h) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,80,110,${h * .8})`; c.lineWidth = L * .006; c.beginPath(); c.moveTo(0, 0); c.lineTo(-L * .95, 0); c.stroke(); } c.restore(); }
  // ---------- words: written with the game's own letters, quiet; only the Devil is loud ----------
  function sub(c, s, u, d, o = {}) {
    const a = Math.min(sp(u, 0, .35), sp(d - u, 0, .4)); if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = `italic 500 ${o.size || 33}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const L = [], w = s.split(' '); let cur = ''; for (const x of w) { if (cur && c.measureText(cur + ' ' + x).width > 940) { L.push(cur); cur = x; } else cur = cur ? cur + ' ' + x : x; } L.push(cur);
    L.forEach((l, i) => { const y = VH - 62 - (L.length - 1 - i) * 43; c.shadowColor = 'rgba(4,0,8,.95)'; c.shadowBlur = 16; c.strokeStyle = 'rgba(6,1,10,.85)'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeText(l, VW / 2, y); c.shadowBlur = 0; c.fillStyle = o.col || '#f6eef4'; c.fillText(l, VW / 2, y); }); c.restore();
  }
  // the Devil's voice: tall torn capitals, every letter shaking on its own
  function howl(c, s, x, y, size, u, d, o = {}) {
    if (u < 0 || u > d) return; const T = twos(u) * 12, a = 1 - sp(u, d - .18, d), k = 1 + .9 * Math.exp(-u * 13); c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(o.rot || 0); c.scale(k, k * 1.35); c.font = `700 ${size}px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'left'; const G = o.gap || size * .04, W = [...s].map(q => c.measureText(q).width + G), tot = W.reduce((p, q) => p + q, 0) - G; let px = -tot / 2; const r = rng(Math.floor(T) * 71 + s.length);
    [...s].forEach((q, i) => { const jx = r(-1, 1) * size * .03, jy = r(-1, 1) * size * .045, ro = r(-1, 1) * .05; c.save(); c.translate(px + W[i] / 2 + jx, jy); c.rotate(ro); c.textAlign = 'center'; c.lineJoin = 'miter'; c.miterLimit = 3; c.strokeStyle = '#08010a'; c.lineWidth = size * .2; c.strokeText(q, 0, 0); c.strokeStyle = 'rgba(255,226,226,.95)'; c.lineWidth = size * .035; c.strokeText(q, size * .012, size * .012); c.fillStyle = lg(c, 0, -size * .4, 0, size * .4, '#ff4a5c', '#a00a24'); c.fillText(q, 0, 0); c.strokeStyle = '#08010a'; c.lineWidth = size * .012; for (let j = 0; j < 3; j++) { const yy = r(-.3, .3) * size; c.beginPath(); c.moveTo(-W[i] * .42, yy); c.lineTo(W[i] * .42, yy + r(-.12, .12) * size); c.stroke(); } c.restore(); px += W[i]; }); c.restore();
  }
  // a title: wide capitals between two brush hairlines
  function title(c, s, y, size, u, d, o = {}) {
    if (u < 0 || u > d) return; const a = Math.min(sg(u, 0, 1), 1 - sp(u, d - .8, d)), sprd = lerp(.42, .26, out(u, 0, 2.4)); c.save(); c.globalAlpha = a; c.font = `500 ${size}px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'left'; const W = [...s].map(q => c.measureText(q).width + size * sprd), tot = W.reduce((p, q) => p + q, 0) - size * sprd; let x = (o.x || VW / 2) - tot / 2; c.shadowColor = o.glow || 'rgba(200,10,40,.9)'; c.shadowBlur = size * .4; c.fillStyle = o.col || '#fffafc'; [...s].forEach((q, i) => { c.fillText(q, x, y); x += W[i]; }); c.shadowBlur = 0;
    const lw = tot * .62 * out(u, .3, 1.8); for (const d2 of o.bare ? [] : [-1, 1]) { const yy = y + d2 * size * .86; c.fillStyle = o.line || '#e0203e'; c.beginPath(); c.moveTo((o.x || VW / 2) - lw, yy); c.quadraticCurveTo(o.x || VW / 2, yy - 2.6, (o.x || VW / 2) + lw, yy); c.quadraticCurveTo(o.x || VW / 2, yy + 2.6, (o.x || VW / 2) - lw, yy); c.fill(); } c.restore();
  }
  // letterbox bars, open by k
  const bars = (c, k) => { c.fillStyle = '#000'; const h = 46 * k; c.fillRect(-60, -60, VW + 120, h + 60); c.fillRect(-60, VH - h, VW + 120, h + 60); };
  // paper grain over the finished frame, on twos, so that paintings and drawn light share one surface
  let GN = null; function grain(c, t, a = .07) { if (!GN) { GN = mkCanvas(512, 512); const g = GN.getContext('2d'), r = rng(5); for (let i = 0; i < 15000; i++) { const v = r() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${r(.1, .6)})`; g.fillRect(r(512), r(512), r(.6, 1.7), r(.6, 1.7)); } } const f = Math.floor(t * 12), ox = (f * 197) % 512, oy = (f * 131) % 512; c.save(); c.globalAlpha = a; for (let x = -ox; x < VW; x += 512) for (let y = -oy; y < VH; y += 512) c.drawImage(GN, x, y); c.restore(); }
  Object.assign(DW, { sp, sg, out, inn, win, twos, hit, sh, pic, card, wash, vig, light, focus, streaks, drift, quill, blot, devil, spear, sub, howl, title, bars, grain });
}
