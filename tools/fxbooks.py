"""Paints the moving matter of the powers (art/fx/*.webp): a small fluid is simulated, then inked: outline, flat tones, drawn lines that flow with it.
   python3 tools/fxbooks.py OUTDIR [name ...]     each file is a sheet of 4 x 5 frames"""
import sys, os, numpy as np
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf, zoom
from PIL import Image
def noise(rs, h, w, s): 
    n = gf(rs.standard_normal((h, w)), s, mode='wrap'); return n / n.std()
def sim(kind, H, W, frames, sub, seed):
    rs = np.random.default_rng(seed); Y, X = np.mgrid[0:H, 0:W].astype(float); u = np.zeros((H, W)); v = np.zeros((H, W)); d = np.zeros((H, W)); t = np.zeros((H, W))
    tx, ty = X.copy(), Y.copy(); ky = np.fft.fftfreq(H)[:, None] * 2j * np.pi; kx = np.fft.rfftfreq(W)[None] * 2j * np.pi; k2 = (ky * ky + kx * kx); k2[0, 0] = 1
    adv = lambda f, o=1: mc(f, [Y - v, X - u], order=o, mode='nearest'); out = []; cx = W / 2; n1 = noise(rs, H, W, 5); n2 = noise(rs, H, W, 12)
    for i in range(frames * sub):
        q = i / (frames * sub)
        if kind == 'column':
            if q < .5:   # a spear of flame that keeps climbing, fed from the floor
                top = H * (1 - min(1, .16 + q * 3.4) * .7); k = np.clip((Y - top) / (H - top + 1), 0, 1); sway = 9 * np.sin(Y * .035 - i * .33) * (1 - k * .8); wd = W * (.03 + .125 * k ** .7) * (1 - .55 * max(0, q - .25) * 2)
                m = np.exp(-((X - cx - sway) / wd) ** 2) * (Y > top) * np.clip(1 + .55 * mc(n1, [(Y + i * 9) % H, X], order=1, mode='wrap'), .1, 2); fade = 1 if q < .3 else .5; d = np.maximum(d, np.clip(m, 0, 1.2) * fade); t = np.maximum(t, m * (.55 + .6 * k) * fade); v = v * (1 - .25 * m.clip(0, 1)) - m * 1.15
            v -= t * .2; u += .3 * mc(n2, [(Y + i * 6) % H, X], order=1, mode='wrap') * (t > .08)
        elif kind == 'spire':   # seven tongues, each as sharp as a thorn, leaning out from one root
            sr = np.random.default_rng(seed + 9); m = np.zeros_like(d)
            if q < .42:
                for j in range(7):
                    o = (j - 3) / 3; hgt = (1 - .62 * abs(o) ** 1.1) * sr.uniform(.8, 1) * .84; g = np.clip((q - sr.uniform(0, .07)) * 7.5, 0, 1); g = 1 - (1 - g) ** 2; top = H * (1 - hgt * g); k = np.clip((Y - top) / (H - top + 1), 0, 1); c0 = cx + o * W * (.1 + .26 * (1 - k) ** 1.3 * g) + 5 * np.sin(Y * .06 - i * .3 + j * 2) * (1 - k)
                    m = np.maximum(m, np.exp(-((X - c0) / (.7 + W * .075 * k ** 1.25)) ** 2) * (Y > top))
                m *= np.clip(1 + .4 * mc(n1, [(Y + i * 9) % H, X], order=1, mode='wrap'), .3, 1.7) * (1 if q < .26 else .45); d = np.maximum(d, np.clip(m, 0, 1.2)); t = np.maximum(t, m * (.5 + .62 * np.clip((Y / H - .1) / .9, 0, 1))); v = v * (1 - .25 * m.clip(0, 1)) - m * .85; u += .05 * m * np.sign(X - cx)
            v -= t * .13; u += .1 * mc(n2, [(Y + i * 6) % H, X], order=1, mode='wrap') * (t > .08)
        elif kind == 'blade':   # a crescent of flame flying to the right: always fed, always torn backward. Frames 8 to 19 can be looped
            ox, oy = W * .4, H * .5; r = np.hypot(X - ox, (Y - oy) * .86); a = np.arctan2((Y - oy) * .86, X - ox); wd = 10 * np.clip(np.cos(a * 1.1), 0, 1) ** 1.3 + .5; R = W * .37; front = np.where(r > R, np.exp(-((r - R) / 2.2) ** 2), np.exp(-((r - R) / wd) ** 2)) * (np.abs(a) < 1.42)
            m = front * np.clip(1.15 + .3 * mc(n1, [(Y + i * 3) % H, (X + i * 8) % W], order=1, mode='wrap'), .2, 1.6); d = np.maximum(d, m); t = np.maximum(t * .985, m * 1.15); gust = mc(n2, [(Y * 1.6 + 9 * np.sin(i * .2)) % H, (X + i * 11) % W], order=1, mode='wrap')
            u += (-2.6 - u) * .1 + (.3 * gust + .42 * mc(n1, [(Y * .9) % H, (X * .22 + i * 5) % W], order=1, mode='wrap')) * (d > .05) * (1 - front); v += .6 * gust * np.clip(d, 0, 1) * (1 - front) - .03 * np.sign(Y - oy) * (d > .05)
        else:
            cy = H * (.95 if kind == 'ground' else .5); r = np.hypot(X - cx, (Y - cy)); a = np.arctan2(Y - cy, X - cx)
            if i < 6:
                jr = np.random.default_rng(seed + 50); lob = np.full(d.shape, .3); na = 26 if kind == 'burst' else 34   # jets of every size, none of them regular
                for j in range(na): da = np.angle(np.exp(1j * (a - (j + jr.uniform(-.55, .55)) / na * 2 * np.pi))); lob += jr.choice([.35, .7, 1.2, 1.9], p=[.3, .3, .25, .15]) * np.exp(-(da / jr.uniform(.045, .13)) ** 2)
                R0 = W * (.05 + .012 * i); m = np.clip(np.exp(-(np.clip(r - R0 * (.6 + .5 * lob), 0, None) / (W * .02)) ** 2) * 1.25, 0, 1.25); d = np.maximum(d, m); t = np.maximum(t, m); p = lob * np.exp(-(r / (W * .15)) ** 2) * 3.1
                if kind == 'ground': u += np.cos(a) * p * 1.7; v += np.where(np.sin(a) < 0, np.sin(a) * p * .95, 0)
                else: u += np.cos(a) * p * 1.05; v += np.sin(a) * p * 1.05
        w = np.gradient(v, axis=1) - np.gradient(u, axis=0); g = np.gradient(np.abs(w)); l = np.hypot(*g) + 1e-4; e = .3 if kind == 'spire' else .55 if kind == 'column' else .5; u += e * g[0] / l * w; v -= e * g[1] / l * w
        if kind != 'column':  # a burst swells: keep some of the outward push
            pass
        if kind in ('column', 'spire', 'ground'): v[-3:] = np.minimum(v[-3:], 0)
        U, V = np.fft.rfft2(u), np.fft.rfft2(v); dv = kx * U + ky * V
        src = 0
        if kind in ('ground', 'burst') and q < .5: src = np.fft.rfft2(gf(d, 3) * (.15 if kind == 'burst' else .12) * (1 - q * 2))
        P = (dv - src) / k2; P[0, 0] = 0; u = np.fft.irfft2(U - kx * P, (H, W)) * (.985 if kind == 'column' else .955 if kind == 'spire' else .965); v = np.fft.irfft2(V - ky * P, (H, W)) * (.985 if kind == 'column' else .955 if kind == 'spire' else .965)
        d, t, tx, ty, u, v = adv(d), adv(t), adv(tx), adv(ty), adv(u), adv(v); cool = (.958, .945) if kind == 'blade' else (.985, .967) if kind in ('column', 'spire') else (.99, .968)
        d *= cool[0]; t *= cool[1]; d -= .0035 + (.004 if kind == 'blade' else .03 * max(0, q - .42) if kind not in ('column', 'spire') else .012 * max(0, q - .42))
        d = np.clip(d, 0, 2)
        if (i + 1) % sub == 0: out.append((d.copy(), t.copy(), tx.copy(), ty.copy()))
    return out, rs
def ink(fr, k, n, pal, rs_n, H, W, cell, hollow=0):
    d, t, tx, ty = fr; S = 3; up = lambda f: zoom(f, S, order=2); q = k / (n - 1) * (0 if hollow < 0 else 1); d, t, tx, ty = map(up, (d, t, tx, ty))
    gy, gx = np.mgrid[0:d.shape[0], 0:d.shape[1]] / S; line = mc(rs_n[0], [(ty * .75 + gy * .25) % H, (tx * .75 + gx * .25) % W], order=1, mode='wrap'); big = mc(rs_n[1], [ty % H, tx % W], order=1, mode='wrap')
    f = d + .045 * line * np.clip(d * 4, 0, 1) - (.05 + .3 * max(0, q - .55)) * np.clip(big, -1, 2) * np.clip(d * 3, 0, 1)   # it is eaten from inside as it dies
    f = gf(f, 1.5); a0 = .1; g = np.hypot(*np.gradient(gf(f, 1.2))) + .004; edge = lambda L: np.clip((f - L) / (g * 1.3) + .5, 0, 1); al = edge(a0); dist = (f - a0) / g   # pixels from the outline
    if hollow > 0:   # the middle opens as the front rolls outward
        gy, gx = np.mgrid[0:d.shape[0], 0:d.shape[1]] / S; rr = np.hypot(gx - W / 2, (gy - H * hollow) * (1.25 if hollow > .6 else 1)) / W; f = f - np.clip((min(1, q * 1.55) * .42 - rr) * 6.5 + (1.15 if hollow > .6 else .7) * big + .35 * line, 0, 3) * min(1, q * 8); g = np.hypot(*np.gradient(gf(f, 1.2))) + .004; al = np.clip((f - a0) / (g * 1.3) + .5, 0, 1); dist = (f - a0) / g
    heat = np.clip(t * 1.05 + .18 * line, 0, 2) * (1 - .45 * q); st = lambda x, c, w=.05: np.clip((x - c) / w + .5, 0, 1)[..., None]; P = [np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) for h in pal]
    c = np.ones(d.shape + (3,)) * P[1]; c = c + (P[2] - c) * st(heat, .3); c = c + (P[3] - c) * st(heat, .52); c = c + (P[4] - c) * st(heat, .8)
    hatch = np.clip((np.abs(line) - .0) * -9 + 1, 0, 1) * np.clip((d - .12) * 5, 0, 1) * (heat < .62); c = c + (P[0] - c) * (hatch * .75)[..., None]   # drawn lines, carried by the flow
    c = c + (P[0] - c) * (1 - np.clip((dist - 4.2 - 1.6 * big) / 1.4, 0, 1))[..., None]   # ink outline, uneven like a pen
    yy, xx = np.mgrid[0:al.shape[0], 0:al.shape[1]].astype(float); yy /= al.shape[0]; xx /= al.shape[1]; al = al * np.clip((np.minimum(np.minimum(xx, 1 - xx) * 14, yy * 9) + .25 * line * .3 - .12) * 6, 0, 1)
    im = np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8); m = Image.fromarray(im, 'RGBA'); return m.resize(cell, Image.LANCZOS)
PAL = {'fire': ['#1a0508', '#7c1610', '#dc4a18', '#ffb24e', '#fff3d2'], 'dust': ['#0b0307', '#4a373c', '#83706e', '#c9bbae', '#f7eee2'], 'blood': ['#0b0307', '#4a0614', '#a50f26', '#ec3444', '#ffe2d4'], 'sea': ['#07141c', '#1d4353', '#4f8ba2', '#b2dde8', '#fbffff'], 'pale': ['#0f1a20', '#4b6a74', '#9fc0c6', '#e2f1ee', '#fffef4'], 'lilac': ['#0c0516', '#2e1260', '#7a40bf', '#c79cf2', '#fbeeff'], 'iron': ['#0b0307', '#2c2428', '#6d6468', '#c2a27c', '#ffe9c2'], 'gaze': ['#12040f', '#4d0f3a', '#a8326e', '#f0a0b8', '#fff2ea'], 'lily': ['#14060a', '#9c1026', '#e8596a', '#ffeae2', '#ffffff'], 'bone': ['#0a0406', '#5a0c18', '#d8c8b0', '#f5ecda', '#ffffff'], 'gold': ['#140a07', '#4a0e1a', '#c28a48', '#f1d3a4', '#fffaf0']}
BOOKS = {'column-fire': ('column', 'fire'), 'ground-dust': ('ground', 'dust'), 'ground-blood': ('ground', 'blood'), 'burst-blood': ('burst', 'blood'), 'burst-sea': ('burst', 'sea'), 'burst-pale': ('burst', 'pale'), 'burst-lilac': ('burst', 'lilac'), 'burst-gold': ('burst', 'gold'), 'ground-fire': ('ground', 'fire'), 'burst-fire': ('burst', 'fire'), 'blade-fire': ('blade', 'fire'), 'column-pale': ('column', 'pale')}
# the fusions (js/fusion.js) need every kind in each of the nine matters
for k in ('spire', 'ground', 'burst', 'blade'):
    for m in ('iron', 'blood', 'sea', 'fire', 'gaze', 'lilac', 'lily', 'pale', 'bone'): BOOKS.setdefault(k + '-' + m, (k, m))
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); names = sys.argv[2:] or list(BOOKS); N = 20; C = {}
    for nm in names:
        kind, pal = BOOKS[nm]; H, W, cell, sub, seed = {'column': (320, 200, (270, 432), 5, 3), 'spire': (300, 280, (400, 428), 5, 4), 'ground': (170, 320, (480, 255), 4, 8), 'burst': (260, 260, (480, 480), 4, 5), 'blade': (260, 260, (480, 480), 5, 6)}[kind]
        if kind not in C: C[kind] = sim(kind, H, W, N, sub, seed)
        fr, _ = C[kind]; r = np.random.default_rng(9); nn = (noise(r, H, W, 2.4), noise(r, H, W, 7)); S = Image.new('RGBA', (cell[0] * 4, cell[1] * 5))
        for k, f in enumerate(fr): S.paste(ink(f, k, N, PAL[pal], nn, H, W, cell, {'ground': .95, 'burst': .5, 'blade': -1}.get(kind, 0)), (k % 4 * cell[0], k // 4 * cell[1]))
        S.save(f'{out}/{nm}.webp', quality=78, method=5); print(nm, S.size, os.path.getsize(f'{out}/{nm}.webp') // 1024, 'KB', flush=True)
