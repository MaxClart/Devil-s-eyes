"""One key painting per character in the girl's soft anime style, cut out and ready to be moved by js/puppet.js.
C:/ArtTools/dml/Scripts/python.exe tools/paintcast.py E:/ArtTools/devil-frames name[,name...] [seed]     name of a finished picture = skipped; delete <root>/cast/<name>.png to repaint. Stop: create <root>/STOP"""
import ctypes, json, os, subprocess, sys, time, numpy as np, cv2, urllib.request
from PIL import Image, ImageFilter
F = sys.argv[1] + '/'; names = sys.argv[2].split(','); seed = sys.argv[3] if len(sys.argv) > 3 else '7'; here = os.path.dirname(os.path.abspath(__file__)); P = json.load(open(here + '/castprompts.json', encoding='utf8')); D = 'ink' if os.environ.get('INK') else 'cel' if os.environ.get('CEL') else 'cast'; INK = D == 'ink'; os.makedirs(F + D + '/raw', exist_ok=True); ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)
# second paintings for a shape the first one cannot take: name: (guide folder, pose, frame, frames, phase)
ALT = {'unborn@squint': ('unborn', 'squint', 1, 4, 1), 'vulcar@open': ('vulcar', 'open', 1, 4, 1), 'ysolde@2': ('ysolde@2', 'walk', 0, 4, 2), 'angel@bare': ('angel@bare', 'walk', 0, 4, 1)}
def log(*a): t = time.strftime('%m-%d %H:%M:%S ') + ' '.join(map(str, a)); print(t, flush=True); open(F + 'cast.log', 'a', encoding='utf8').write(t + '\n')
def up():
    try: urllib.request.urlopen('http://127.0.0.1:8188/system_stats', timeout=8).read(); return True
    except Exception: return False
class MEM(ctypes.Structure): _fields_ = [('n', ctypes.c_ulong), ('load', ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in ('tp', 'ap', 'tc', 'ac', 'tv', 'av', 'x')]
def spare(): m = MEM(); m.n = ctypes.sizeof(m); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return m.ac / 2 ** 30
def cut(p, o): # in a process of its own: the cutter holds almost 4 GB, and the generator dies when Windows runs out
    subprocess.run([sys.executable, '-c', "import sys; from PIL import Image; from rembg import remove, new_session; remove(Image.open(sys.argv[1]).convert('RGB'), session=new_session('isnet-anime'), only_mask=True).convert('L').save(sys.argv[2])", p, o], check=True); return np.asarray(Image.open(o)).astype(np.uint8)
def owner(): # the process that answers on the generator's port
    for l in subprocess.run(['netstat', '-ano', '-p', 'TCP'], capture_output=True, text=True).stdout.splitlines():
        p = l.split()
        if len(p) > 4 and p[1].endswith(':8188') and p[3] == 'LISTENING': return p[4]
def recycle(): # out of memory and it does not recover by itself: end the generator, only if this tool started it and nobody is waiting for it
    try: idle = json.loads(urllib.request.urlopen('http://127.0.0.1:8188/queue', timeout=8).read()); idle = not idle['queue_running'] and not idle['queue_pending']
    except Exception: return
    pid = owner(); mine = open(F + 'generator.pid').read().strip() if os.path.exists(F + 'generator.pid') else ''
    if idle and pid and pid == mine: log('restarting the generator', pid); subprocess.run(['taskkill', '/PID', pid, '/F'], capture_output=True); time.sleep(6)
def server():
    if up() and spare() < 3: # give the models back before it runs dry
        try: urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8188/free', b'{"unload_models": true, "free_memory": true}', {'Content-Type': 'application/json'}), timeout=20).read(); time.sleep(4); log('freed memory, spare GB now', round(spare(), 1))
        except Exception as e: log('free', e)
    for i in range(4):
        if up(): return
        time.sleep(8)
    log('starting the generator'); subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', r'C:\ArtTools\start_comfy.ps1'])
    for i in range(40):
        if up(): open(F + 'generator.pid', 'w').write(owner() or ''); return
        time.sleep(5)
for n in names:
    if os.path.exists(F + 'STOP'): log('stopped'); break
    out = F + D + '/%s.png' % n
    if os.path.exists(out): continue
    al0 = ALT.get(n); b0 = n.split('@')[0]; g = al0[0] if al0 else n; M = json.load(open(F + 'guide/%s/meta.json' % g)); d = Image.open(F + 'guide/%s/%s' % (g, '%s-%d.png' % al0[1:3] if al0 else M['frames'][0]['file'])).convert('RGBA'); ref = F + (P['_refs'][n] if D == 'cel' and n in P.get('_refs', {}) else D + '/raw/%s.png' % b0 if al0 and os.path.exists(F + D + '/raw/%s.png' % b0) else 'cast/raw/%s.png' % n if D == 'cel' and os.path.exists(F + 'cast/raw/%s.png' % n) else D + '/raw/%s.png' % b0 if al0 else 'variants/A.png'); a = d.getchannel('A').point(lambda v: 255 if v > 200 else 0)
    for _ in range(2): a = a.filter(ImageFilter.MinFilter(5)) # off with the paper rim
    d.putalpha(a); b = d.getbbox(); m = 36; bx = (b[0] - m, b[1] - m, b[2] + m, b[3] + m); src = d.crop(bx); src = Image.merge('RGBA', (*__import__('PIL.ImageEnhance', fromlist=['x']).Color(src.convert('RGB')).enhance(.4).split(), src.getchannel('A'))) if INK else src; fr = D == 'cel' and n in P.get('_from', []); # redrawn from its first painting instead of the code drawing
    s = F + D + '/raw/%s-src.png' % n; raw = F + D + '/raw/%s.png' % n; src.save(s)
    for go in range(3):
        if os.path.exists(raw): break
        server(); r = subprocess.run([sys.executable, here + '/paint.py', F + 'cast/%s.png' % n if fr else s, raw, '--prompt', (P['_style_ink' if any(w in P.get('_ink_' + n, P.get('_ink_' + b0, P.get(n, P[b0]))) for w in ('1girl', '1boy')) else '_style_inkm'] if INK else P['_style_' + D]) + ', ' + P.get('_ink_' + n, P.get('_ink_' + b0, P.get(n, P[b0]))), '--neg', P['_neg_' + D] + ', ' + P.get('_nx_' + n, P.get('_nx_' + b0, 'bad')), '--size', '1024', '--steps', '24', '--denoise', str(P.get('_dc_' + b0, .48 if fr else .6) if D == 'cel' else P.get('_di_' + b0, .8) if INK else P.get('_dn_' + b0, .7)), '--line', '.5' if D == 'cel' else str(P.get('_li_' + b0, .4)) if INK else str(P.get('_ln_' + b0, .3)), '--lineend', '.7' if D == 'cel' else '.45' if INK else str(P.get('_le_' + b0, .5)), '--ref', F + 'ref/' + P.get('_ri_' + b0, 'ink-body.png' if '1girl' in P[b0] or '1boy' in P[b0] else 'ink-wing.png') if INK else ref, '--reft', 'style transfer' if INK else 'linear', '--refw', '.6' if INK else '.35' if D == 'cel' else str(P.get('_rw_' + b0, .45)), '--seed', seed], capture_output=True, text=True)
        if r.returncode: log('failed', n, (r.stdout + r.stderr).strip()[-120:].replace('\n', ' ')); recycle(); time.sleep(12)
    if not os.path.exists(raw): continue
    p = Image.open(raw).convert('RGB').resize(src.size, Image.LANCZOS); tmp = F + D + '/raw/%s-cut.png' % n; p.save(tmp); al = cut(tmp, tmp); al = np.maximum(al, np.asarray(src.getchannel('A').filter(ImageFilter.GaussianBlur(.8)))) if n.startswith('man.') else al; hard = (al > 60).astype('uint8'); c, lab, st, _ = cv2.connectedComponentsWithStats(hard, connectivity=8)
    if c > 1: keep = np.isin(lab, [i for i in range(1, c) if st[i, 4] > .01 * st[1:, 4].max()]).astype('uint8'); al = al * cv2.dilate(keep, np.ones((5, 5), 'uint8'))
    im = Image.fromarray(np.dstack([np.asarray(p), al])); im.save(out); json.dump({'px': M['px'], 'cell': list(src.size), 'foot': [M['foot'][0] - bx[0], M['foot'][1] - bx[1]], 'pose': al0[1] if al0 else M['frames'][0]['p'], **({'q': (al0[2] + .5) / al0[3], 't': 1.928, 'phase': al0[4]} if al0 and al0[1] != 'walk' else {'phase': al0[4]} if al0 else {}), **({'nowing': 1} if n == 'angel@bare' else {})}, open(F + D + '/%s.json' % n, 'w')); log(n, 'painted', 'covers %.2f' % (float((al > 60).sum()) / max(1, float((np.asarray(src)[..., 3] > 60).sum()))))
log('CAST DONE')
