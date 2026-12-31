"""A painted boss becomes an actor with real joints (js/actors.js): the painting is cut into body, head, arms, legs and weapon, and what was hidden behind another part is filled in.
python tools/packactor.py E:/ArtTools/devil-frames [name ...]    what is cut where: tools/actors.json (all places in tenths of the picture)
p: outlines. bright: outlines inside which only the pale cloth is taken. wipe: pale cloth lying over this part is painted out (a number = only above that height). cap: [x, y, r] a round joint under the cloth. fill: close see-through holes. only: 'dark' or 'red', take just that from inside the outline. gone: outlines of parts lying on this one, painted over. chain: joints. at: where it hangs. on: what it hangs from. src: another painting for this part."""
import json, os, sys, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from reink import reink
R = sys.argv[1] + '/'; OUT = os.path.join(HERE, '..', 'art', 'char', 'actor'); os.makedirs(OUT, exist_ok=True); DB = os.path.join(OUT, 'actors.js'); J = json.load(open(os.path.join(HERE, 'actors.json'), encoding='utf8')); A = json.loads(open(DB, encoding='utf8').read().split('=', 1)[1].rstrip(' ;\n')) if os.path.exists(DB) else {}
for n in sys.argv[2:] or J:
    D = J[n]; src = {}
    def pic(p):
        if p not in src: im = Image.open(R + p).convert('RGBA'); src[p] = np.asarray(reink(im, px=D['px'])).astype('float32')
        return src[p]
    H, W = pic(D['src']).shape[:2]; L = []
    for q in D['pieces']:
        a = pic(q.get('src', D['src'])).copy(); h, w = a.shape[:2]
        def poly(P, f=1.0): m = np.zeros((h, w), 'uint8'); [cv2.fillPoly(m, [np.round(np.array(p) / 10 * [w, h]).astype('int32')], 255) for p in P]; return m
        if 'up' in q: # more cloth above, for what the coat hid: rows y0..y1 stretched up to the top
            y0, y1, yt = [int(v / 10 * h) for v in q['up']]; a[yt:y1] = cv2.resize(a[y0:y1], (w, y1 - yt), interpolation=cv2.INTER_AREA)
        if 'rod' in q:
            (u0, v0), (u1, v1), t = q['rod']; A0, A1 = (int(u0 / 10 * w), int(v0 / 10 * h)), (int(u1 / 10 * w), int(v1 / 10 * h)); k = np.zeros((h, w), 'uint8'); cv2.line(k, A0, A1, 255, t, cv2.LINE_AA); c2 = np.zeros((h, w), 'uint8'); cv2.line(c2, (A0[0] - 1, A0[1] - 2), (A1[0] - 1, A1[1] - 2), 255, max(1, t // 3), cv2.LINE_AA); rod = k > 90; a[rod, :3] = q.get('rodc', [[38, 32, 44]])[0]; a[c2 > 90, :3] = q.get('rodc', [0, [96, 88, 108]])[1]; a[rod, 3] = 255
        if 'gamma' in q or 'gamma' in D: # darker cloth, pale ornaments stay
            G = q.get('gamma', D.get('gamma')); keep = poly(q['keep']) > 0 if 'keep' in q else np.zeros((h, w), bool); c0 = a[..., :3] / 255; red = (c0[..., 0] - c0[..., 2]) > .1; lum = c0.mean(-1, keepdims=True); d = (lum * .72 + c0 * .28) ** G * 255 * np.array([1.0, .96, 1.06]); d = np.where(red[..., None], (c0 ** 1.5) * 255, d); a[..., :3] = np.where(keep[..., None], a[..., :3], d)
        if 'tint' in q: a[..., :3] *= np.array(q['tint'])
        g = a[..., :3].max(-1); sat = g - a[..., :3].min(-1); pale = ((g > 128) & (sat < 70) & (a[..., 3] > 90)).astype('uint8')
        if q.get('fill'): # paper cut away inside the cloth
            o = (a[..., 3] > 120).astype('uint8'); inv = 1 - o; c, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4); big = np.isin(lab, [i for i in range(1, c) if st[i, 4] < 9000 and st[i, 0] > 0 and st[i, 1] > 0]); a[big, :3] = [238, 228, 220]; a[big, 3] = 255; seam = cv2.dilate(big.astype('uint8'), np.ones((5, 5), 'uint8')) > 0; bl = cv2.GaussianBlur(a[..., :3], (0, 0), 2); lum = a[..., :3].max(-1); s2 = seam & (lum > 120); a[s2, :3] = bl[s2]; a[seam, 3] = 255
        if 'near' in q or 'ball' in q: # a round body with many arms: every speck outside the ball goes to the nearest arm
            yy, xx = np.mgrid[0:h, 0:w]; cx, cy, rx, ry = D['ball']; e = np.hypot((xx / w * 10 - cx) / rx, (yy / h * 10 - cy) / ry)
            if 'near' in q:
                if 'vor' not in src:
                    T = [p['chain'] for p in D['pieces'] if 'near' in p]; best = np.full((h, w), 1e9, 'float32'); own = np.zeros((h, w), 'int32')
                    for i, c in enumerate(T):
                        k = np.full((h, w), 255, 'uint8'); cv2.polylines(k, [np.round(np.array(c) / 10 * [w, h]).astype('int32')], False, 0, 2); d = cv2.distanceTransform(k, cv2.DIST_L2, 5); o = d < best; best[o] = d[o]; own[o] = i
                    src['vor'] = own
                m = ((src['vor'] == q['near']) & (e > .86)).astype('uint8') * 255
            else: m = (e < q['ball']).astype('uint8') * 255
        else: m = poly(q['p'])
        if 'gone' in q and q.get('flat'): z = poly(q['gone']); rgb = cv2.inpaint(a[..., :3].clip(0, 255).astype('uint8'), cv2.dilate(z, np.ones((7, 7), 'uint8')), 9, cv2.INPAINT_TELEA); a[..., :3] = rgb
        elif 'gone' in q: # another part lay here: paint on what is behind it
            z = cv2.dilate(poly(q['gone']), np.ones((3, 3), 'uint8')); z[m == 0] = 0; ok = ((z == 0) & (a[..., 3] > 230) & (m > 0) & (a[..., :3].max(-1) > 118)).astype('float32'); num = np.zeros(a.shape[:2] + (3,), 'float32'); den = np.zeros(a.shape[:2], 'float32')
            for sg in (5, 12, 30): wt = {5: 1, 12: .05, 30: .002}[sg]; den += wt * cv2.GaussianBlur(ok, (0, 0), sg); num += wt * cv2.GaussianBlur(a[..., :3] * ok[..., None], (0, 0), sg)
            rgb = num / np.maximum(den, 1e-6)[..., None]; yy, xx = np.mgrid[0:h, 0:w]; fold = np.sin(xx / w * 150 + np.sin(yy / h * 9) * 2.2); rgb = rgb * (1 - .16 * np.clip(fold - .35, 0, 1))[..., None]; rgb = rgb * (1 - .42 * np.exp(-((fold - .35) / .2) ** 2) * (np.sin(yy / h * 40 + xx / w * 25) > -.3))[..., None]; e = cv2.GaussianBlur((z > 0).astype('float32'), (0, 0), 1.2)[..., None]; a[..., :3] = np.where((z > 0)[..., None], rgb, a[..., :3] * (1 - e) + rgb * e); a[z > 0, 3] = 255
        if 'wipe' in q:
            z = cv2.dilate(cv2.morphologyEx(pale, cv2.MORPH_OPEN, np.ones((5, 5), 'uint8')), np.ones((7, 7), 'uint8')); lim = q['wipe']; z[int((lim if lim > 1 else 10) / 10 * h):] = 0; z[(m == 0)] = 0; hole = ((a[..., 3] < 200) & (m > 0)).astype('uint8'); hole[int((lim if lim > 1 else 10) / 10 * h):] = 0; hole = hole if lim > 1 else hole * 0
            z = z | hole; rgb = cv2.inpaint(a[..., :3].clip(0, 255).astype('uint8'), z, 7, cv2.INPAINT_TELEA).astype('float32'); rgb = np.where((z > 0)[..., None], np.minimum(rgb, 74 + rgb * .12), rgb); a[..., :3] = rgb; a[z > 0, 3] = 255
        if 'cap' in q:
            x, y, r = q['cap']; k = np.zeros((h, w), 'uint8'); cv2.circle(k, (int(x / 10 * w), int(y / 10 * h)), int(r / 10 * h), 255, -1); new = (k > 0) & ((a[..., 3] < 200) | (pale > 0) | (m == 0)); yy, xx = np.mgrid[0:h, 0:w]; t = np.clip(((xx - x / 10 * w) + (yy - y / 10 * h)) / (r / 10 * h) * .5 + .5, 0, 1)[..., None]; dark = np.array(q.get('capc', [58, 48, 56]), 'float32') * (1 - t) + np.array([24, 16, 26], 'float32') * t; a[new, :3] = dark[new]; a[new, 3] = 255; m = np.maximum(m, k)
        if 'only' in q: # just the dark limb, or just the red hair, out of what lies behind it
            hi, lo = a[..., :3].max(-1), a[..., :3].min(-1); k = (hi < 178) & (hi - lo < 70) if q['only'] == 'dark' else (hi - lo > 38) & (a[..., 0] > a[..., 2] + 26) | (hi < 95); k = (k & (m > 0) & (a[..., 3] > 60)).astype('uint8'); k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((7, 7), 'uint8')); c, lab, st, _ = cv2.connectedComponentsWithStats(k, connectivity=8); k[np.isin(lab, [i for i in range(1, c) if st[i, 4] < q.get('least', 150)])] = 0; m = np.minimum(m, k * 255)
            if q['only'] == 'dark': hi = a[..., :3].max(-1, keepdims=True); a[..., :3] *= np.where(hi > 128, (128 + (hi - 128) * .15) / np.maximum(hi, 1), 1)
        if 'bright' in q:
            b = poly(q['bright']); keep = cv2.dilate(cv2.morphologyEx(pale & (b > 0), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')), np.ones((5, 5), 'uint8')) * 255; c, lab, st, _ = cv2.connectedComponentsWithStats(keep, connectivity=8); keep[np.isin(lab, [i for i in range(1, c) if st[i, 4] < 260])] = 0; m = np.maximum(m, np.minimum(keep, b))
        m = cv2.GaussianBlur(m, (0, 0), .9).astype('float32') / 255; a[..., 3] *= m; c, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype('uint8'), connectivity=8); top = st[1:, 4].max(); a[..., 3] *= cv2.dilate(np.isin(lab, [i for i in range(1, c) if st[i, 4] > .012 * top]).astype('uint8'), np.ones((3, 3), 'uint8'))
        ys, xs = np.where(a[..., 3] > 12); x0, y0, x1, y1 = max(0, xs.min() - 2), max(0, ys.min() - 2), min(w, xs.max() + 3), min(h, ys.max() + 3); c = a[y0:y1, x0:x1]; f = n + '-' + q['n'] + '.webp'; Image.fromarray(c.clip(0, 255).astype('uint8')).save(os.path.join(OUT, f), quality=92, method=6)
        nx, ny = max(1, round((x1 - x0) / 34)), max(1, round((y1 - y0) / 34)); al = c[..., 3]; ch, cw = al.shape; has = [''.join('1' if al[max(0, j * ch // ny - 1):(j + 1) * ch // ny + 2, max(0, i * cw // nx - 1):(i + 1) * cw // nx + 2].max() > 10 else '0' for i in range(nx)) for j in range(ny)]
        L.append({**{k: v for k, v in q.items() if k in ('n', 'z', 'on', 'at', 'chain', 'loose', 'sc', 'off', 'many', 'grip', 'hang', 'drop')}, 'src': f, 'x': int(x0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0), 'W': w, 'H': h, 'nx': nx, 'ny': ny, 'has': has})
    A[n] = {'v': A.get(n, {}).get('v', 0) + 1, 'px': D['px'], 'W': W, 'H': H, 'foot': D['foot'], 'pelvis': D['pelvis'], 'neck': D['neck'], 'pieces': L}; print(n, len(L), 'parts', sum(''.join(q['has']).count('1') for q in L) * 2, 'triangles', sum(os.path.getsize(os.path.join(OUT, q['src'])) for q in L) // 1024, 'KB')
open(DB, 'w', encoding='utf8').write('window.ACTORART = ' + json.dumps(A) + ';\n')
