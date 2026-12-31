"""Repaints one exported pose as an anime illustration: image-to-image over the drawn frame, its lines kept by the lineart model.
C:/ArtTools/dml/Scripts/python.exe tools/paint.py in.png out.png --prompt "..." [--denoise .6] [--line .5] [--ref img --refw .4] [--seed 7] [--size 1024]
Needs the generator running (C:/ArtTools/start_comfy.ps1). The result has the frame's own proportions and a flat grey ground; cut it out with C:/ArtTools/cutout.py."""
import argparse, json, os, sys, time, urllib.parse
sys.path.insert(0, 'C:/ArtTools')
import gen
from PIL import Image
a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('out'); a.add_argument('--prompt', required=True); a.add_argument('--neg', default=gen.DEFAULT_NEG)
for k, v in (('denoise', .6), ('line', .35), ('lineend', .6), ('refw', .4), ('cfg', 4.5)): a.add_argument('--' + k, type=float, default=v)
for k, v in (('seed', 7), ('size', 1024), ('steps', 26)): a.add_argument('--' + k, type=int, default=v)
a.add_argument('--ref'); a.add_argument('--reft', default='linear'); a.add_argument('--init'); a.add_argument('--sampler', default='dpmpp_2m'); a.add_argument('--scheduler', default='karras'); a = a.parse_args(); im = Image.open(a.src).convert('RGBA'); w, h = im.size; k = a.size / max(w, h); W, H = [int(round(x * k / 64)) * 64 for x in (w, h)]
bg = Image.new('RGBA', im.size, (150, 146, 160, 255)); bg.alpha_composite(im); tmp = os.path.splitext(os.path.abspath(a.out))[0] + '-in.png'; bg.convert('RGB').resize((W, H), Image.LANCZOS).save(tmp)
up = gen.upload(tmp); wf = gen.workflow(a.prompt, a.neg, W, H, a.steps, a.cfg, a.seed, gen.upload(a.ref) if a.ref else None, None, up if a.line > 0 else None, a.refw, a.line)
if a.init: # start from another picture than the guide: the painting of a neighbour frame, moved into place
    tmp2 = tmp[:-7] + '-in2.png'; Image.open(a.init).convert('RGB').resize((W, H), Image.LANCZOS).save(tmp2); up = gen.upload(tmp2)
wf['60'] = {'class_type': 'LoadImage', 'inputs': {'image': up}}; wf['61'] = {'class_type': 'VAEEncode', 'inputs': {'pixels': ['60', 0], 'vae': ['1', 2]}}; wf['5']['inputs'].update({'latent_image': ['61', 0], 'denoise': a.denoise, 'sampler_name': a.sampler, 'scheduler': a.scheduler})
if '23' in wf: wf['23']['inputs']['weight_type'] = a.reft
for n in wf.values():
    if n['class_type'] == 'ControlNetApplyAdvanced': n['inputs']['end_percent'] = a.lineend
t = time.time(); pid = gen.post('/prompt', {'prompt': wf})['prompt_id']
while True:
    hist = json.loads(gen.get('/history/' + pid))
    if pid in hist: break
    time.sleep(2)
o = hist[pid]['outputs'].get('7')
if not o: sys.exit('failed: ' + json.dumps(hist[pid].get('status'))[:900])
o = o['images'][0]; open(a.out, 'wb').write(gen.get('/view?' + urllib.parse.urlencode({'filename': o['filename'], 'subfolder': o['subfolder'], 'type': o['type']}))); print('saved', a.out, round(time.time() - t), 's')
