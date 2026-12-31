"""Paints the girl's jointed pieces from the guides of tools/bakedoll.js, starting from her chosen standing picture. paintdoll.py root [piece ...]"""
import json, os, re, shutil, subprocess, sys, numpy as np, cv2
from PIL import Image, ImageFilter
from rembg import remove, new_session
here = os.path.dirname(os.path.abspath(__file__)); F = sys.argv[1]; want = sys.argv[2:] or ['body', 'sleeve', 'fore', 'leg']; src = open(here + '/paintqueue.py', encoding='utf8').read(); BG = (150, 146, 160); ses = new_session('isnet-anime'); exec(src[src.index('flat = lambda'):src.index('bad = 0')])
P = json.load(open(here + '/castprompts.json', encoding='utf8')); ref = F + '/ref/girlbody.png'; ST = 'masterpiece, high score, great score, absurdres, safe, no humans, still life, white theme, monochrome, pale lavender shading, soft airbrush shading, thin grey lineart, simple background, grey background, '
T = {'sleeve': ST + 'single white puffed dress sleeve, gathered fabric, frills, cloth folds', 'fore': ST + 'single forearm in white sleeve, wrapped in white ribbons, frilled lace cuff, small closed fist', 'leg': ST + 'plain smooth white stocking, soft fabric, small white shoe with bow, plain, minimal'}
for n in want:
    g, o = F + '/guide/part.%s/' % n, F + '/out/part.%s/' % n; os.makedirs(o + 'raw', exist_ok=True); shutil.copy(g + 'meta.json', o); d = Image.open(g + 'idle-0.png').convert('RGBA'); bx = box(d); t = o + 'raw/idle-0'; d.crop(bx).save(t + '-crop.png')
    a = [sys.executable, here + '/paint.py', t + '-crop.png', t + '.png', '--ref', ref, '--seed', '7', '--steps', '20', '--size', '960' if n == 'body' else '768']
    if n == 'body':
        m0 = json.load(open(F + '/guide/girlbody/meta.json')); f0, f1 = m0['foot'], json.load(open(g + 'meta.json'))['foot']; sh = (f1[0] - f0[0], f1[1] - f0[1]); full = Image.open(F + '/guide/girlbody/idle-0.png').convert('RGBA'); b0 = box(full); key = Image.new('RGBA', d.size); key.paste(full, sh); raw = Image.open(F + '/out/girlbody/raw/idle-0.png').convert('RGB').resize((b0[2] - b0[0], b0[3] - b0[1]), Image.LANCZOS)
        al = np.asarray(remove(raw, session=ses, only_mask=True).convert('L')).astype(float)[..., None] / 255; raw = Image.fromarray((np.asarray(raw) * al + np.array(BG) * (1 - al)).astype('uint8')); A = Image.new('RGB', d.size, BG); A.paste(raw, (b0[0] + sh[0], b0[1] + sh[1])); im, miss = carry(key, np.asarray(A), d); Image.fromarray(im).crop(bx).save(t + '-init.png'); print('miss', miss)
        a += ['--init', t + '-init.png', '--denoise', '.42', '--refw', '.55', '--prompt', P['_style_girlbody'] + ', arms behind back, ' + P['girlbody'], '--neg', P['_neg_girlbody'] + ', hands, legs, feet']
    else: a += ['--denoise', '.36' if n == 'leg' else '.5', '--refw', '.3', '--prompt', T[n], '--neg', P['_neg'] + ', 1girl, face, red']
    r = subprocess.run(a, capture_output=True, text=True); print(n, r.returncode, (r.stdout + r.stderr)[-150:], flush=True)
    if r.returncode: continue
    p = Image.open(t + '.png').convert('RGB').resize((bx[2] - bx[0], bx[3] - bx[1]), Image.LANCZOS); c = Image.new('RGBA', d.size); c.paste(cut(p, d.crop(bx)), (bx[0], bx[1])); c.save(o + 'idle-0.png')
