// The ASCII eye: a bloodshot eye made of coloured monospaced characters. Drawn by TitleArt around the origin (0,0).
// look = [-1..1, -1..1] where the iris should go; open = 0..1 eyelid opening.
const AsciiEye = (() => {
  const CW = 7, CH = 12, A = 410, B = 190, TILT = -.1, R0 = 118, P0 = 50, X0 = -A - 40, Y0 = -B - 40, COLS = Math.ceil((A + 40) * 2 / CW), ROWS = Math.ceil((B * 1.75 + 80) / CH);
  const RAMP = ' .:-=+xz*#%80&@';
  let rn, st, fx = 0, fy = 0, last = 0;
  const hash = i => { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967295; };
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  function setup() {
    rn = new Float32Array(COLS * ROWS); for (let i = 0; i < rn.length; i++) rn[i] = hash(i + 7);
    st = new Float32Array(256); const k = new Float32Array(48); for (let i = 0; i < 48; i++) k[i] = hash(i * 31 + 5);
    for (let i = 0; i < 256; i++) { const p = i / 256 * 48, a = Math.floor(p), f = p - a, g = f * f * (3 - 2 * f); st[i] = k[a % 48] * (1 - g) + k[(a + 1) % 48] * g; }
  }
  function draw(c, t, look, openAmt) {
    if (!rn) setup();
    const dt = Math.min(.1, Math.max(0, t - last)); last = t;
    const co = Math.cos(TILT), si = Math.sin(TILT), open = Math.max(0, openAmt);
    const k = 1 - Math.exp(-dt * 10); fx += (look[0] * A * .58 - fx) * k; fy += (look[1] * B * .5 - fy) * k;
    const R = R0, P = P0 * (1 + .1 * Math.sin(t * 1.3));
    c.font = '11px Consolas, "Courier New", monospace'; c.textBaseline = 'middle'; c.textAlign = 'center';
    let cur = '';
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const x = X0 + i * CW + CW / 2, y = Y0 + j * CH + CH / 2, r = rn[j * COLS + i];
      const lx = x * co + y * si, ly = -x * si + y * co, u = lx / A;
      let col = null, dn = 0;
      if (Math.abs(u) < 1) {
        const w = 1 - u * u, top = -B * Math.pow(w, .75) * open, bot = B * .72 * Math.pow(w, .85) * open;
        if (ly > top && ly < bot) {
          const e = Math.min(ly - top, bot - ly), edge = sm(0, 30, e);
          const ix = lx - fx, iy = ly - fy, d = Math.hypot(ix, iy);
          if (d < R) {
            if (d < P) {
              const gx = ix + P * .42, gy = iy + P * .48, g2x = ix - P * .5, g2y = iy - P * .35;
              if (Math.hypot(gx, gy) < 9) { col = [255, 255, 255]; dn = .95; } else if (Math.hypot(g2x, g2y) < 4.5) { col = [235, 235, 245]; dn = .7; }
            } else if (d > R - 12) { col = null; }
            else {
              const a = Math.atan2(iy, ix), s = st[(((a / 6.2832 + 1) % 1) * 255) | 0] * .65 + st[((((a / 6.2832 + 1.37) % 1) * 255) | 0)] * .35;
              const q = sm(.38, .6, s + (1 - d / R) * .28 - .06), rim = sm(R - 40, R - 12, d);
              col = mix([238, 228, 214], [206, 18, 40], Math.min(1, q * (.85 + .15 * r))); col = mix(col, [60, 8, 14], rim * .55);
              dn = .75 + .25 * q; dn *= .7 + .3 * edge;
            }
          } else {
            const cor = sm(.45, .98, Math.abs(u)), vein = st[((((Math.atan2(ly, lx) / 6.2832 + 1) % 1) * 255) | 0)], rd = Math.min(1, cor * (.55 + .7 * vein) + (1 - edge) * .35 + (r > .93 ? .3 : 0));
            col = mix([200, 192, 190], [190, 24, 38], rd * .9); dn = (.28 + .22 * r + .1 * (1 - cor)) * (.4 + .6 * edge);
            if (d < R + 26) col = mix(col, [70, 10, 14], (1 - (d - R) / 26) * .6);
          }
        } else if (r < .2) {
          // skin around the lids: sparse lit clusters, a few dark red specks
          const p = ly < 0 ? sm(-B * 1.2, top, ly) * (u > -.1 ? 1 : .15) : sm(bot + B * .6, bot, ly) * (u < .1 ? 1 : .15);
          if (rn[(j * COLS + i + 977) % rn.length] < p * .9) { const v = 150 + r * 600; col = [v, v * .94, v * .92]; dn = .2 + p * .4; } else if (r < .02) { col = [90, 10, 16]; dn = .25; }
        }
      }
      if (!col || dn <= .04) continue;
      const ch = RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(dn * (RAMP.length - 1))))];
      const fs = 'rgb(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ')'; if (fs !== cur) { c.fillStyle = fs; cur = fs; }
      c.fillText(ch, x, y);
    }
  }
  return { draw };
})();
