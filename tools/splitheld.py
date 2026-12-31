"""A weapon with a picture of its own, so the body does not stretch when it is swung (Puppet.part).
python tools/splitheld.py E:/ArtTools/devil-frames osmund,ysolde   (after tools/heldinfo.js <root>/cel/held/held.json and NOHELD=1 tools/bakefigures.js <root>/guide-bare)
Paints the body without its weapon (once), cuts the weapon out of the finished painting. packcast.py puts both in the game."""
import json, os, subprocess, sys, numpy as np, cv2
from PIL import Image, ImageFilter
R = sys.argv[1] + '/'; INK = bool(os.environ.get('INK')); CEL = os.environ.get('CEL', '1') != '0' and not INK; F = R + ('ink/' if INK else 'cel/' if CEL else 'cast/'); H = F + 'held/'; here = os.path.dirname(os.path.abspath(__file__)); P = json.load(open(here + '/castprompts.json', encoding='utf8')); info = json.load(open(H + 'held.json'))
# the fist goes with the weapon: where along it, and how wide. back = drawn behind the body
OPT = {'osmund': {'spade': dict(fist=(9, 0, 8.5))}, 'ysolde': {'b112': dict(fist=(-5, 0, 6)), 'b78': dict(back=1, fist=(-5, 0, 6))},
    # arms: bent by their own strokes (Puppet.tris), so only what one sees of them is cut out
    'sewn': {'l': dict(bend=1, live=['atk2']), 'r': dict(bend=1)}, 'flensman': {'h': dict(bend=1, back=1, live=['swing', 'hook', 'reel']), 'r': dict(bend=1)}, 'gleaner': {'b': dict(bend=1, back=1), 'r': dict(bend=1)}, 'drowner': {'b': dict(bend=1, back=1), 'r': dict(bend=1)}, 'pourman': {'b': dict(bend=1, back=1), 'r': dict(bend=1)}}
def guide(d, n, z, size, pose='walk-0'): # a guide drawing, laid over the painting by its floor point
    f = json.load(open(R + d + '/%s/meta.json' % n))['foot']; x, y = f[0] - z['foot'][0], f[1] - z['foot'][1]; return Image.open(R + d + '/%s/%s.png' % (n, pose)).convert('RGBA').crop((x, y, x + size[0], y + size[1]))
for n in sys.argv[2].split(','):
    full = Image.open(F + n + '.png').convert('RGBA'); z = json.load(open(F + n + '.json')); b0 = n.split('@')[0]; bare = guide('guide-bare', n, z, full.size); src = H + n + '-src.png'; raw = H + n + '-raw.png'
    al = bare.getchannel('A').point(lambda v: 255 if v > 200 else 0)
    for _ in range(2): al = al.filter(ImageFilter.MinFilter(5))
    g = bare.copy(); g.putalpha(al); g.save(src)
    if not os.path.exists(raw):
        ref = F + 'raw/%s.png' % n; r = subprocess.run([sys.executable, here + '/paint.py', src, raw, '--prompt', P[('_style_ink' if '1girl' in P[b0] or '1boy' in P[b0] else '_style_inkm') if INK else '_style_cel' if CEL else '_style'] + ', ' + P.get(n, P[b0]) + (', armless, no arms' if any(o.get('bend') for o in OPT[b0].values()) else ', empty hands'), '--neg', P['_neg_ink' if INK else '_neg_cel' if CEL else '_neg'] + (', arms, hands, ' if any(o.get('bend') for o in OPT[b0].values()) else ', weapon, ') + P.get('_nx_' + b0, 'bad'), '--size', '1024', '--steps', '24', '--denoise', '.8' if INK else str(P.get('_dc_' + b0, .6)), '--line', '.4' if INK else '.5', '--lineend', '.45' if INK else '.7', '--ref', ref, '--reft', 'style transfer' if INK else 'linear', '--refw', '.8' if INK else '.35', '--seed', '7'], capture_output=True, text=True)
        if r.returncode: print(n, r.stdout[-300:], r.stderr[-300:]); continue
    body = np.asarray(Image.open(raw).convert('RGB').resize(full.size, Image.LANCZOS)); A = np.asarray(full).copy(); ba = np.asarray(al); px = z['px']; h, w = ba.shape; allw = np.zeros((h, w), 'uint8'); z['parts'] = {}
    G = np.asarray(guide('guide', b0 if n == 'ysolde' or b0 == 'osmund' else n, z, full.size)).astype(int); B = np.asarray(bare).astype(int); diff = (np.abs(G * (G[..., 3:] > 60) - B * (B[..., 3:] > 60)).max(-1) > 28).astype('uint8'); diff = cv2.morphologyEx(diff, cv2.MORPH_CLOSE, np.ones((7, 7), 'uint8'))
    for k, h0 in info[n].items():
        o = OPT[b0][k]; m = np.zeros((h, w), 'uint8')
        for t, p in h0['s']:
            q = np.round(np.array(p) * px + z['foot']).astype('int32')
            if t == 'f' and len(q) > 2: cv2.fillPoly(m, [q], 1)
            else: cv2.polylines(m, [q], False, 1, max(3, int(4 * px)))
        M = h0['M']; X, Y, r = o.get('fist', (0, 0, 0)); c = (int((M[0] * X + M[2] * Y + M[4]) * px + z['foot'][0]), int((M[1] * X + M[3] * Y + M[5]) * px + z['foot'][1])); near = cv2.dilate(m, np.ones((int(6 * px) | 1,) * 2, 'uint8')); fat = cv2.dilate(m, np.ones((int(1.6 * px) | 1,) * 2, 'uint8')); fist = np.zeros((h, w), 'uint8'); cv2.circle(fist, c, int(r * px), 1, -1); out = cv2.dilate((ba > 60).astype('uint8'), np.ones((int(2.2 * px) | 1,) * 2, 'uint8')) == 0
        if o.get('back') or o.get('bend'): sel = (fat > 0) & (cv2.dilate(diff, np.ones((5, 5), 'uint8')) > 0) | (near > 0) & out
        else: sel = (fat > 0) | (near > 0) & out | (fist > 0)
        s = cv2.GaussianBlur(sel.astype('float32'), (0, 0), .8); W = A.copy(); W[..., 3] = (A[..., 3] * np.clip(s * 1.6 - .3, 0, 1)).astype('uint8'); im = Image.fromarray(W); bx = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); im.crop(bx).save(H + '%s-%s.png' % (n, k)); allw |= ((fat > 0) | (near > 0) & out).astype('uint8') if not o.get('back') and not o.get('bend') else sel.astype('uint8')
        z['parts'][k] = {'src': '%s-%s.webp' % (n, k), 'x': (bx[0] - z['foot'][0]) / px, 'y': (bx[1] - z['foot'][1]) / px, 'w': (bx[2] - bx[0]) / px, 'h': (bx[3] - bx[1]) / px, **({'back': 1} if o.get('back') else {}), **({'live': o['live']} if 'live' in o else {}), **({'bend': 1, 'cell': [bx[2] - bx[0], bx[3] - bx[1]], 'foot': [z['foot'][0] - bx[0], z['foot'][1] - bx[1]]} if o.get('bend') else {})}
    t = np.clip(cv2.GaussianBlur(cv2.dilate(allw, np.ones((5, 5), 'uint8')).astype('float32'), (0, 0), 1.2) * 1.3 - .1, 0, 1)[..., None]; A = A.astype('float32'); ins = np.asarray(bare.getchannel('A').filter(ImageFilter.MinFilter(3))).astype('float32'); A[..., :3] = A[..., :3] * (1 - t) + body * t; A[..., 3] = A[..., 3] * (1 - t[..., 0]) + ins * t[..., 0]
    Image.fromarray(np.clip(A, 0, 255).astype('uint8')).save(H + n + '.png'); json.dump(z, open(H + n + '.json', 'w')); print(n, z['parts'])
