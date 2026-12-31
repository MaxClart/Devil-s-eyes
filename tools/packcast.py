"""Finished cast paintings into the game: art/char/cast/<name>.webp and art/char/cast.js. packcast.py root [name,name]  (no names = all finished)"""
import glob, json, os, sys, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from reink import reink  # the look Max chose: every figure is re-inked as it is packed
from PIL import Image
# backdrop left between the legs or under a lock of hair, where the old drawing had something: name: boxes in the picture, 0..1
GAPS = {'snuffer': [(0, .35, .4, .8)], 'tongs': [(.55, .2, 1, .6)], 'osmund': [(.2, .74, .72, 1)], 'angel': [(.36, .55, .47, 1)]}
def gaps(im, n):
    a = np.asarray(im).copy(); h, w = a.shape[:2]
    for x0, y0, x1, y1 in GAPS.get(n, []):
        c = a[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]; m = (np.abs(c[..., :3].astype(int) - np.array([150, 146, 160])).max(-1) < 26).astype('uint8'); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')); k, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4); m = np.isin(lab, [i for i in range(1, k) if st[i, 4] > 250]).astype('uint8'); m = cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), 'uint8')).astype('float32'), (0, 0), .8); c[..., 3] = (c[..., 3] * (1 - np.clip(m, 0, 1))).astype('uint8')
    if n.startswith('npc.'): # a white sticker border outside the ink: peel it off
        al = a[..., 3]; l = a[..., :3].min(-1)
        for _ in range(7): edge = (al > 0) & (cv2.erode(al, np.ones((3, 3), 'uint8')) < 200) & (l > 105); al[edge] = 0
        solid = cv2.morphologyEx((al > 0).astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')); a[..., 3] = np.minimum(al, (cv2.GaussianBlur(solid.astype('float32'), (0, 0), .8) * 255).astype('uint8'))
    return Image.fromarray(a)
def holes(im, src): # the grey ground still showing between limbs: flat, ground-coloured, and not part of the drawing
    r = np.asarray(im)[..., :3].astype(np.float32); al = np.asarray(im)[..., 3].copy(); out = (al < 8).astype(np.float32); k = (0, 0), 40
    if out.mean() < .02: return im
    w = cv2.GaussianBlur(out, *k)[..., None] + 1e-4; bg = cv2.GaussianBlur(r * out[..., None], *k) / w; far = np.median(r[out > 0], 0); bg = np.where(w > .02, bg, far); near = (np.abs(cv2.GaussianBlur(r, (0, 0), 1) - bg).max(2) < 17) & (al > 0)
    solid = cv2.erode((np.asarray(src)[..., 3] > 60).astype('uint8'), np.ones((7, 7), 'uint8')) > 0; m = cv2.morphologyEx((near & ~solid).astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')); n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4); big = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 60]).astype('uint8')
    big = cv2.GaussianBlur(cv2.dilate(big, np.ones((3, 3), 'uint8')).astype(np.float32), (0, 0), .8); return Image.fromarray(np.dstack([np.asarray(im)[..., :3], (al * (1 - big)).astype('uint8')]))
def small(m): n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); return np.isin(lab, [i for i in range(1, n) if st[i, 4] > 90]).astype('uint8')
def nolegs(im, n, z): # the guard's legs, poles and flags are drawn live (Puppet.apart): cut them from the painting
    g = sys.argv[1] + '/guide-nolegs/%s/' % n
    if not n.startswith('man.') or not os.path.exists(g): return im
    f = json.load(open(g + 'meta.json'))['foot']; x, y = f[0] - z['foot'][0], f[1] - z['foot'][1]; box = (x, y, x + im.width, y + im.height); A, B = (np.asarray(Image.open(q + 'walk-0.png').convert('RGBA').crop(box)).astype(int) for q in (g.replace('guide-nolegs', 'guide'), g)); d = np.abs(A * (A[..., 3:] > 60) - B * (B[..., 3:] > 60)).max(-1)
    off = cv2.morphologyEx((d > 28).astype('uint8'), cv2.MORPH_CLOSE, np.ones((9, 9), 'uint8')); off = cv2.morphologyEx(off, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')); out = B[..., 3] < 60; near = (cv2.dilate(off, np.ones((25, 25), 'uint8')) > 0) & (cv2.erode(out.astype('uint8'), np.ones((5, 5), 'uint8')) > 0); a = np.asarray(im).copy(); a[..., 3][near | (cv2.dilate(off, np.ones((3, 3), 'uint8')) > 0)] = 0; return Image.fromarray(a)
def rim(im): # one dark ink line all round, where the generator leaves pale or rainbow edges
    a = np.asarray(im).astype('float32').copy(); al = a[..., 3]; s = small((al > 110).astype('uint8')); d = cv2.distanceTransform(s, cv2.DIST_L2, 5); lum = a[..., :3].max(-1)
    core = (d > 5).astype('float32'); w = cv2.GaussianBlur(core, (0, 0), 3) + 1e-4; fill = cv2.GaussianBlur(a[..., :3] * core[..., None], (0, 0), 3) / w[..., None]; dark = cv2.erode(lum, np.ones((5, 5), 'uint8')) < 70
    swap = ((d <= 4.5) & (w > .03) & (lum > 95))[..., None]; a[..., :3] = np.where(swap, fill, a[..., :3]); k = np.clip(2.6 - d, 0, 1) * (d > 0) * np.where(dark, .55, .92); a[..., :3] = a[..., :3] * (1 - k[..., None]) + np.array([38, 18, 40], 'float32') * k[..., None]
    a[..., 3] = np.clip((cv2.GaussianBlur(s.astype('float32'), (0, 0), .9) - .25) / .5, 0, 1) * 255; return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
PAPER = {'ysolde': 20} # how close to the paper's grey counts as paper (default 12: pale capes are nearly as grey)
def paper(im, raw, lim=12): # grey paper left between hair and cloth: flat, as grey as the corners of the painting, and more than a speck
    q = np.asarray(Image.open(raw).convert('RGB')).astype('float32'); bg = np.median(np.concatenate([q[:20, :20], q[:20, -20:], q[-20:, :20], q[-20:, -20:]]).reshape(-1, 3), 0); a = np.asarray(im).copy(); c = a[..., :3].astype('float32'); near = (np.abs(cv2.GaussianBlur(c, (0, 0), 1) - bg).max(-1) < lim).astype('uint8'); near = cv2.morphologyEx(near, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')); n, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
    ok = [i for i in range(1, n) if st[i, 4] > 40 and np.abs(c[lab == i] - bg).max(-1).mean() < lim * .6]; m = cv2.GaussianBlur(cv2.dilate(np.isin(lab, ok).astype('uint8'), np.ones((3, 3), 'uint8')).astype('float32'), (0, 0), .8); a[..., 3] = (a[..., 3] * (1 - np.clip(m * 1.4, 0, 1))).astype('uint8'); return Image.fromarray(a)
INK = bool(os.environ.get('INK')); CEL = INK or bool(os.environ.get('CEL')); F = sys.argv[1] + ('/ink/' if INK else '/cel/' if CEL else '/cast/'); R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art/char/'); os.makedirs(R + 'cast', exist_ok=True); L = {}; pick = sys.argv[2].split(',') if len(sys.argv) > 2 else None
if os.path.exists(R + 'cast.js'): L = json.loads(open(R + 'cast.js', encoding='utf8').read().split('=', 1)[1].rstrip().rstrip(';'))
for p in sorted(glob.glob(F + '*.png')):
    n = os.path.basename(p)[:-4]
    if pick and n not in pick or not os.path.exists(p[:-4] + '.json'): continue
    if os.path.exists(F + 'held/' + n + '.json'): p = F + 'held/' + n + '.png' # its weapon is a picture of its own (splitheld.py)
    z = json.load(open(p[:-4] + '.json')); im = Image.open(p).convert('RGBA'); im = paper(im, F + 'raw/%s.png' % n, PAPER.get(n, 12)) if INK and os.path.exists(F + 'raw/%s.png' % n) else im; im = nolegs(im, n, z); im = rim(im if n.startswith('angel') else gaps(holes(im, Image.open(F + 'raw/%s-src.png' % n).convert('RGBA')), n)) if CEL else gaps(holes(im, Image.open(F + 'raw/%s-src.png' % n).convert('RGBA')), n); a = np.asarray(im)[..., 3]; h, w = a.shape; g = max(24, max(w, h) / 16); nx, ny = max(6, round(w / g)), max(6, round(h / g))
    if INK: z['calm'] = z.get('calm', round(z['cell'][1] / z['px'] * .05, 1))
    z['grid'] = [nx, ny]; z['has'] = [''.join('1' if a[max(0, j * h // ny - 1):(j + 1) * h // ny + 1, max(0, i * w // nx - 1):(i + 1) * w // nx + 1].max() > 16 else '0' for i in range(nx)) for j in range(ny)]; z['src'] = n + '.webp'; reink(im, px=min(7, z['px'])).save(R + 'cast/' + z['src'], quality=92, method=4); L[n] = z
    for k, q in z.get('parts', {}).items():
        im = Image.open(F + 'held/%s-%s.png' % (n, k)).convert('RGBA'); im = rim(im) if CEL else im; reink(im, px=min(7, z['px'])).save(R + 'cast/' + q['src'], quality=92, method=4)
        if q.get('bend'): a = np.asarray(im)[..., 3]; h, w = a.shape; g = max(14, max(w, h) / 12); nx, ny = max(3, round(w / g)), max(3, round(h / g)); q['grid'] = [nx, ny]; q['has'] = [''.join('1' if a[max(0, j * h // ny - 1):(j + 1) * h // ny + 1, max(0, i * w // nx - 1):(i + 1) * w // nx + 1].max() > 16 else '0' for i in range(nx)) for j in range(ny)]
open(R + 'cast.js', 'w', encoding='utf8').write('window.CASTART = ' + json.dumps(L) + ';\n'); print(len(L), 'in the game:', ' '.join(L))
