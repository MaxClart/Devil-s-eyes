"""Unattended: paints every key frame of the listed characters, one picture at a time, and restarts the generator if it dies. Stop it by creating <root>/STOP. Run it again to go on where it stopped.
C:/ArtTools/dml/Scripts/python.exe tools/paintqueue.py E:/ArtTools/devil-frames name[,name...] [pose/pose for the first name only]
Each move: its first frame is painted over the drawing; the others start from that painting, moved into place by the motion between the drawings, so details stay the same.
<root>/guide = drawn frames, raw paintings and cut frames go to <root>/out, progress to <root>/queue.log"""
import ctypes, json, os, shutil, subprocess, sys, time, urllib.request
import numpy as np, cv2
from PIL import Image, ImageFilter
from rembg import remove, new_session
here = os.path.dirname(os.path.abspath(__file__)); root = sys.argv[1]; names = sys.argv[2].split(','); only = sys.argv[3].split('/') if len(sys.argv) > 3 else None
P = json.load(open(os.path.join(here, 'castprompts.json'), encoding='utf8')); BG = (150, 146, 160); ses = new_session('isnet-anime')
ctypes.windll.kernel32.SetThreadExecutionState(0x80000001) # keep the PC awake while this runs
def log(*a):
    t = time.strftime('%m-%d %H:%M:%S ') + ' '.join(map(str, a)); print(t, flush=True); open(os.path.join(root, 'queue.log'), 'a', encoding='utf8').write(t + '\n')
def up():
    try: urllib.request.urlopen('http://127.0.0.1:8188/system_stats', timeout=8).read(); return True
    except Exception: return False
def server():
    for i in range(3): # another job may be starting it
        if up(): return True
        time.sleep(10)
    log('generator is down, starting it'); subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', r'C:\ArtTools\start_comfy.ps1'])
    for i in range(40):
        time.sleep(5)
        if up(): return True
    log('generator did not start'); return False
flat = lambda im: np.asarray(Image.alpha_composite(Image.new('RGBA', im.size, BG + (255,)), im).convert('RGB'))
def box(d):
    x0, y0, x1, y1 = d.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); m = int(max(x1 - x0, y1 - y0) * .05) + 4; return (x0 - m, y0 - m, x1 + m, y1 + m)
def carry(key, keyp, d): # keyp = painting of drawing `key`, moved to where drawing d has the same parts; where nothing fits, the drawing itself
    A, B = flat(key), flat(d); g = lambda v: cv2.cvtColor(v, cv2.COLOR_RGB2GRAY); f = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(g(B), g(A), None); h, w = f.shape[:2]; X, Y = np.meshgrid(np.arange(w), np.arange(h)); mx, my = (X + f[..., 0]).astype('float32'), (Y + f[..., 1]).astype('float32')
    wp, wa = [cv2.remap(v, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=BG) for v in (keyp, A)]; e = cv2.GaussianBlur(np.abs(wa.astype('float32') - B).max(2), (0, 0), 4); k = np.clip((e - 22) / 22, 0, 1)[..., None]; fig = (np.abs(B.astype(int) - BG).max(2) > 14); return (wp * (1 - k) + B * k).astype('uint8'), float((k[..., 0] > .3)[fig].mean())
def cut(p, d):
    al = np.asarray(remove(p, session=ses, only_mask=True).convert('L')).astype(float) / 255; r = max(3, int(max(d.size) * .008)) | 1; m = d.getchannel('A').point(lambda v: 255 if v > 60 else 0); n = lambda f: np.asarray(m.filter(f(r if f is ImageFilter.MinFilter else int(max(d.size) * .03) | 1)).filter(ImageFilter.GaussianBlur(1))).astype(float) / 255
    k = np.maximum(al * n(ImageFilter.MaxFilter), n(ImageFilter.MinFilter)); return Image.fromarray(np.dstack([np.asarray(p), (k * 255).astype('uint8')]), 'RGBA')
bad = 0
# the girl whole, then the opening picture of every other character, then all their moves
hers = [n for n in names if n == 'girlbody' or n.startswith('part.')]; rest = [n for n in names if n not in hers]
for rnd, n in [(2, n) for n in hers] + [(1, n) for n in rest] + ([(2, n) for n in rest] if os.environ.get('ALLMOVES') else []):  # moves painted one by one drift in face and dress: off unless ALLMOVES is set
    g, o = os.path.join(root, 'guide', n), os.path.join(root, 'out', n)
    if not os.path.exists(os.path.join(g, 'meta.json')): log('no guide for', n); continue
    os.makedirs(os.path.join(o, 'raw'), exist_ok=True); shutil.copy(os.path.join(g, 'meta.json'), o); M = json.load(open(os.path.join(g, 'meta.json'))); keys = {}; ref = os.path.join(root, 'ref', n + '.png'); t0 = time.time()
    for f in M['frames'][:1] if rnd == 1 else M['frames']:
        if only and n == names[0] and f['p'] not in only: continue
        if os.path.exists(os.path.join(root, 'STOP')): log('stopped'); sys.exit()
        d = Image.open(os.path.join(g, f['file'])).convert('RGBA'); bx = box(d); raw = os.path.join(o, 'raw', f['file']); dst = os.path.join(o, f['file'])
        if not os.path.exists(raw):
            t = raw[:-4]; d.crop(bx).save(t + '-crop.png'); a = [sys.executable, os.path.join(here, 'paint.py'), t + '-crop.png', raw, '--prompt', P.get('_style_' + n, P['_style']) + ', ' + P[n], '--neg', P.get('_neg_' + n, P['_neg']), '--size', '832', '--steps', '16', '--denoise', '.55']
            moved = None
            if f['p'] in keys:
                im, miss = carry(*keys[f['p']], d); moved = Image.fromarray(im).crop(bx); moved.save(t + '-init.png'); a += ['--init', t + '-init.png']; a[a.index('--denoise') + 1] = '.3' if miss < .2 else '.42'
                if miss < (.05 if n == 'girlbody' else .15): moved.save(raw) # small motion: the moved painting is already right
            if os.path.exists(ref): a += ['--ref', ref, '--refw', '.55' if n == 'girlbody' else '.4']
            for go in range(0 if os.path.exists(raw) else 3):
                if not server(): time.sleep(120); continue
                try: r = subprocess.run(a, capture_output=True, text=True, timeout=1500)
                except subprocess.TimeoutExpired: log('too slow', n, f['file']); continue
                if r.returncode == 0: break
                log('failed', n, f['file'], (r.stdout + r.stderr).strip()[-160:].replace('\n', ' ')); time.sleep(15)
            for e in ('-crop.png', '-in.png', '-in2.png', '-init.png'):
                if os.path.exists(t + e): os.remove(t + e)
            if not os.path.exists(raw):
                bad += 1
                if bad > 5: log('too many failures, giving up'); sys.exit(1)
                continue
            bad = 0; log(n, f['file'], '' if not moved else 'miss %.3f' % miss)
        p = Image.open(raw).convert('RGB').resize((bx[2] - bx[0], bx[3] - bx[1]), Image.LANCZOS)
        if not os.path.exists(ref): shutil.copy(raw, ref) # its first painting keeps the rest of its moves alike
        if f['p'] not in keys: q = Image.new('RGB', d.size, BG); q.paste(p, (bx[0], bx[1])); keys[f['p']] = (d, np.asarray(q))
        if not os.path.exists(dst): c = Image.new('RGBA', d.size); c.paste(cut(p, d.crop(bx)), (bx[0], bx[1])); c.save(dst)
    if rnd == 2: log('DONE', n, round((time.time() - t0) / 60), 'min')
log('ALL DONE')
