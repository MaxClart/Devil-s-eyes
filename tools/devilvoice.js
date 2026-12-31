'use strict';
// Builds js/cinevoice.js: node tools/devilvoice.js <folder with v0.wav, v1.wav ..., 16 kHz mono 16-bit>
// Each spoken line becomes one voice made of four: slowed and lowered, an octave under it, a whisper that follows it, and a rough beat through all.
const fs = require('fs'), dir = process.argv[2], SR = 16000, OUT = 12000, SPEED = .74, lines = [];
const biquad = (x, type, f, q, sr) => { const w = 2 * Math.PI * f / sr, a = Math.sin(w) / 2 / q, c = Math.cos(w), A = 1 + a; let b; if (type === 'band') b = [a, 0, -a]; else if (type === 'low') b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; else b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = (b[0] * x[i] + b[1] * x1 + b[2] * x2 + 2 * c * y1 - (1 - a) * y2) / A; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
const at = (x, p) => { const i = Math.floor(p), k = p - i; return i < 0 || i + 1 >= x.length ? 0 : x[i] * (1 - k) + x[i + 1] * k; };
// lower the pitch by k without changing the length: overlapping grains, each read slowly
const lower = (x, k, g = 840) => { const y = new Float32Array(x.length), h = g / 4; for (let s = -g; s < x.length; s += h) for (let j = 0; j < g; j++) { const n = s + j; if (n < 0 || n >= x.length) continue; y[n] += at(x, s + g / 2 + (j - g / 2) * k) * (.5 - .5 * Math.cos(2 * Math.PI * j / g)) * .5; } return y; };
for (let n = 0; fs.existsSync(`${dir}/v${n}.wav`); n++) {
  const b = fs.readFileSync(`${dir}/v${n}.wav`); let o = 12; while (b.toString('latin1', o, o + 4) !== 'data') o += 8 + b.readUInt32LE(o + 4); const len = Math.min(b.readUInt32LE(o + 4), b.length - o - 8) >> 1; let x = Float32Array.from({ length: len }, (_, i) => b.readInt16LE(o + 8 + i * 2) / 32768);
  let a = 0, z = len - 1; while (Math.abs(x[a]) < .012) a++; while (Math.abs(x[z]) < .012) z--; x = x.slice(Math.max(0, a - 300), z + 900);
  const N = Math.floor(x.length / SPEED * OUT / SR) + 3000, base = Float32Array.from({ length: N }, (_, i) => at(x, i * SPEED * SR / OUT)), sub = lower(base, .5), mid = lower(base, .8);
  const wh = new Float32Array(N); for (const f of [420, 700, 1150, 1800, 2700, 3900]) { const v = biquad(base, 'band', f, 3, OUT), nz = biquad(Float32Array.from({ length: N }, () => Math.random() * 2 - 1), 'band', f, 3, OUT); let e = 0; for (let i = 0; i < N; i++) { e += (Math.abs(v[i]) - e) * .012; wh[i] += nz[i] * e * 5; } }
  const y = new Float32Array(N), late = Math.round(.021 * OUT); for (let i = 0; i < N; i++) { const rough = 1 + .32 * Math.sin(2 * Math.PI * 31 * i / OUT) * (.6 + .4 * Math.sin(i / OUT * 5)); y[i] = Math.tanh((base[i] * .75 * rough + mid[i] * 1 + sub[i] * 1.25 + (i > late ? mid[i - late] * .45 : 0)) * 2.6) * .8 + wh[i] * .95; }
  let r = biquad(biquad(y, 'high', 38, .7, OUT), 'low', 4600, .7, OUT), m = 0; for (const v of r) m = Math.max(m, Math.abs(v)); const u = Buffer.alloc(N); let sum = 0; for (let i = 0; i < N; i++) { const v = r[i] / m * .95 * Math.min(1, i / 200, (N - i) / 1500); sum += v * v; u[i] = Math.round((Math.sign(v) * Math.log(1 + 255 * Math.abs(v)) / Math.log(256) + 1) * 127.5); }
  lines.push(u.toString('base64')); console.log(`line ${n}: ${(N / OUT).toFixed(2)} s, rms ${Math.sqrt(sum / N).toFixed(3)}`);
}
fs.writeFileSync(__dirname + '/../js/cinevoice.js', `'use strict';\n// the Devil's spoken lines for the opening. Made by tools/devilvoice.js: ${OUT} Hz, mu-law, base64\nconst DEVILVOICE = { sr: ${OUT}, d: [\n${lines.map(l => `'${l}'`).join(',\n')}] };\n`);
