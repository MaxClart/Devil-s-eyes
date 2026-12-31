"""A free painting (no code drawing under it) becomes a figure of the game: cut out, turned to face right, as tall as the old drawing, standing where it stood.
python tools/freecast.py E:/ArtTools/devil-frames "name=picture[:flip][:x=.5][:k=1][:cut=x0,y0,x1,y1;…]" ...     x = where its feet are (0..1 of its width), k = size against the old drawing, cut = areas (0..1) to remove, keep = x,y;x,y;… outline (0..1) that is all figure (white cloth on white paper), holes = also cut closed patches of paper. Then INK=1 tools/packcast.py"""
import json, os, subprocess, sys, numpy as np, cv2
from PIL import Image
R = sys.argv[1] + '/'; P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'castprompts.json'), encoding='utf8'))
def cutout(src, opt):
    """the figure of a painting, cut out of its paper"""
    p = R + 'lyc/' + src + '.png'; m = R + 'lyc/' + src + '-mask.png'; im = Image.open(p)
    if im.mode == 'RGBA': im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 24)).getbbox()); return im.transpose(Image.FLIP_LEFT_RIGHT) if 'flip' in opt else im  # already cut out by hand
    im = im.convert('RGB')
    if not os.path.exists(m): subprocess.run([sys.executable, '-c', "import sys; from PIL import Image; from rembg import remove, new_session; remove(Image.open(sys.argv[1]).convert('RGB'), session=new_session('isnet-anime'), only_mask=True).convert('L').save(sys.argv[2])", p, m], check=True)
    a = np.asarray(im).astype('float32'); al = np.asarray(Image.open(m)).astype('float32') / 255; h, w = al.shape
    # the paper is one flat pale tone: whatever is still that tone and joined to the outside, or a closed patch of it, is see-through; ink keeps its soft edge
    q = 24; bg = np.median(np.concatenate([a[:q, :q].reshape(-1, 3), a[:q, -q:].reshape(-1, 3), a[-q:, :q].reshape(-1, 3), a[-q:, -q:].reshape(-1, 3)]), 0); yy, xx = np.mgrid[0:h, 0:w].astype('float32'); X = np.stack([np.ones_like(xx), xx / w, yy / h, (xx / w) ** 2, (yy / h) ** 2, xx * yy / w / h], -1); g0 = cv2.GaussianBlur(a, (0, 0), 1); m0 = (np.abs(g0 - bg).max(-1) < 14) & (al < .3)
    if m0.sum() > 5000: # the light falls off towards the corners: the paper's tone as a smooth sheet
        for _ in range(2): C = np.linalg.lstsq(X[m0][::7], a[m0][::7], rcond=None)[0]; bg = X @ C; m0 = (np.abs(g0 - bg).max(-1) < 9) & (al < .3)
    d = np.abs(g0 - bg).max(-1); near = (d < float(opt.get('tol', 8))).astype('uint8'); near = cv2.morphologyEx(near, cv2.MORPH_OPEN, np.ones((5, 5), 'uint8')); c, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}; soft = (al < .5); hole = np.isin(lab, [i for i in range(1, c) if i in edge or st[i, 4] > 500 and (soft[lab == i].mean() > .3 or 'holes' in opt)])
    if 'keep' in opt: K = np.zeros((h, w), 'uint8'); [cv2.fillPoly(K, [np.round(np.array([[float(v) for v in t.split(',')] for t in g.split(';')]) * [w, h]).astype('int32')], 1) for g in opt['keep'].split('/')]; hole = hole & (K == 0); al = np.maximum(al, K)
    al = al * (1 - np.clip(cv2.GaussianBlur(cv2.dilate(hole.astype('uint8'), np.ones((3, 3), 'uint8')).astype('float32'), (0, 0), 1) * 1.2, 0, 1))
    for r in filter(None, str(opt.get('cut', '')).split(';')): x0, y0, x1, y1 = [float(v) for v in r.split(',')]; al[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)] = 0
    c, lab, st, _ = cv2.connectedComponentsWithStats((al > .2).astype('uint8'), connectivity=8); big = st[1:, 4].max(); al *= cv2.dilate(np.isin(lab, [i for i in range(1, c) if st[i, 4] > float(opt.get('bits', .004)) * big]).astype('uint8'), np.ones((3, 3), 'uint8'))
    t = np.clip(al, .05, 1)[..., None]; rgb = np.where((al < .95)[..., None], np.clip((a - bg * (1 - t)) / t, 0, 255), a); im = Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype('uint8'))
    if 'flip' in opt: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    bx = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); return im.crop(bx)

for spec in sys.argv[2:] if __name__ == '__main__' else []:
    n, o = spec.split('=', 1); o = o.split(':'); src = o[0]; opt = dict(q.split('=', 1) if '=' in q else (q, 1) for q in o[1:]); im = cutout(src, opt)
    G = 'guide/%s/' % n; M = json.load(open(R + G + 'meta.json')); g = Image.open(R + G + M['frames'][0]['file']).convert('RGBA'); gb = g.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); H = (gb[3] - gb[1]) / M['px'] * float(opt.get('k', 1)); k = min(1, 4 * H / im.height); z = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS); px = z.height / H
    fx = float(opt.get('x', .5)) * z.width; fy = z.height - (gb[3] - M['foot'][1]) / M['px'] * px; cv = Image.new('RGBA', (z.width + 16, z.height + 16)); cv.paste(z, (8, 8)); os.makedirs(R + 'ink/raw', exist_ok=True); cv.save(R + 'ink/%s.png' % n); cv.save(R + 'ink/raw/%s-src.png' % n)
    try: os.remove(R + 'ink/raw/%s.png' % n) # an older guided painting of the same one
    except FileNotFoundError: pass
    json.dump({'px': round(px, 3), 'cell': list(cv.size), 'foot': [round(fx + 8, 1), round(fy + 8, 1)], 'pose': M['frames'][0]['p'], 'free': 1}, open(R + 'ink/%s.json' % n, 'w')); print(n, cv.size, 'px %.2f' % px, 'units %.0f x %.0f' % (z.width / px, H), 'old wide %.0f' % ((gb[2] - gb[0]) / M['px']))
