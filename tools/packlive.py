"""A painting becomes a living creature of the game (js/alive.js): cut out, turned to face right, saved with its net and bones.
python tools/packlive.py E:/ArtTools/devil-frames [name ...]     what to pack, how tall, and the bones of each: tools/live.json
live.json: name: { "src": picture, "H": height in the world, "kind": biped|beast|crawl|float|root|hop|roll, "opt": "flip:cut=…:keep=…" (as in freecast.py), "foot": [x, y] in tenths, "bones": [[role, ax, ay, bx, by, width, {more}], …] }"""
import json, os, sys, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from freecast import cutout
from reink import reink
OUT = os.path.join(HERE, '..', 'art', 'char', 'live'); os.makedirs(OUT, exist_ok=True); DB = os.path.join(OUT, 'live.js'); J = json.load(open(os.path.join(HERE, 'live.json'), encoding='utf8')); A = json.loads(open(DB, encoding='utf8').read().split('=', 1)[1].rstrip(' ;\n')) if os.path.exists(DB) else {}
EDGE = {'depths': (255, 206, 196), 'larder': (255, 206, 196), 'foundry': (255, 226, 176), 'lycoris': (236, 214, 255)}
def edge(im, tint, px, k0=.55):
    """a thin pale line around a mostly dark creature, so it stands out from a dark or busy wall"""
    import cv2
    a = np.asarray(im.convert('RGBA')).astype('float32'); al = a[..., 3:] / 255; k = 2 * int(np.ceil(px)) + 1; big = cv2.dilate(al[..., 0], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))); big = cv2.GaussianBlur(big, (0, 0), .8)[..., None] * k0; out = al + big * (1 - al); rgb = (a[..., :3] * al + np.array(tint) * big * (1 - al)) / np.maximum(out, 1e-3); return Image.fromarray(np.dstack([rgb, out * 255]).clip(0, 255).astype('uint8'))
want = sys.argv[2:] or [n for n in J if n not in A]
for n in want:
    s = J[n]; opt = dict(q.split('=', 1) if '=' in q else (q, 1) for q in s.get('opt', '').split(':') if q); im = cutout(s['src'], opt); H = s['H']
    if s.get('solid'): q = np.asarray(im.convert('RGBA')).astype('float32').copy(); v = q[..., 3:] / 255; q[..., :3] *= .84 + .16 * v; q[..., 3:] = np.clip((v - .12) / .3, 0, 1) * 255; im = Image.fromarray(q.clip(0, 255).astype('uint8'))  # see-through cloth would show the net
    k = min(1, 3.2 * H / im.height); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS); q = np.asarray(im).astype('float32'); ink = q[..., 3] > 120; dark = s.get('edge', (q[..., :3].mean(-1)[ink] < 90).mean() > .5)
    if dark: pad = Image.new('RGBA', (im.width + 10, im.height + 5)); pad.paste(im, (5, 5)); im = pad  # room for the pale line
    w, h = im.size
    al = np.asarray(im.getchannel('A')); ny = max(8, min(16, round(15 * min(1, h / w)))); nx = max(8, min(16, round(ny * w / h))); has = [''.join('1' if al[max(0, j * h // ny - 1):(j + 1) * h // ny + 2, max(0, i * w // nx - 1):(i + 1) * w // nx + 2].max() > 10 else '0' for i in range(nx)) for j in range(ny)]
    row = al[int(h * .93):].max(0) > 60; xs = np.where(row)[0]; f = s.get('foot'); foot = [f[0] / 10 * w, f[1] / 10 * h] if f else [float(xs.mean()) if len(xs) and s['kind'] != 'float' else w / 2, h * .995]
    if s['kind'] in ('biped', 'float', 'root') and not f: m = al > 60; foot[0] = .5 * foot[0] + .5 * float((m.sum(0) * np.arange(w)).sum() / m.sum())
    e = {'v': A.get(n, {}).get('v', 0) + 1, 'w': w, 'h': h, 'H': H, 'kind': s['kind'], 'foot': [round(v, 1) for v in foot], 'nx': nx, 'ny': ny, 'has': has}
    if s.get('upright'): e['upright'] = 1  # never turns like a ball
    if 'bones' in s: e['bones'] = [{'r': b[0], 'a': b[1:3], 'b': b[3:5], 'w': b[5] if len(b) > 5 else 1.2, **(b[6] if len(b) > 6 else {})} for b in s['bones']]
    im = reink(im, px=min(4, h / H * 1.15)); im = edge(im, EDGE.get(s.get('zone'), (238, 232, 246)), h / H * .75) if dark else im
    if s.get('ink'): im = edge(im, (34, 24, 44), h / H * s['ink'], .95)  # a heavier outline for pale rooms
    im.save(os.path.join(OUT, n + '.webp'), quality=90, method=6); A[n] = e; print(n, im.size, '%.0f units tall' % H, '%.0f KB' % (os.path.getsize(os.path.join(OUT, n + '.webp')) / 1024))
open(DB, 'w', encoding='utf8').write('window.LIVEART = ' + json.dumps(A) + ';\n')
