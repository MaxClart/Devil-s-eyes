"""After packfigures.js packed part.body: writes art/char/girlrest.js (rest pose and which mesh cells hold paint). packdoll.py root"""
import json, os, sys, numpy as np
from PIL import Image
F = sys.argv[1]; z = json.load(open(F + '/guide/part.body/rest.json')); a = np.asarray(Image.open(F + '/out/part.body/idle-0.png').convert('RGBA'))[..., 3]; h, w = a.shape; nx, ny = 10, 18
z['grid'] = [nx, ny]; z['has'] = [''.join('1' if a[max(0, j * h // ny - 3):(j + 1) * h // ny + 3, max(0, i * w // nx - 3):(i + 1) * w // nx + 3].max() > 8 else '0' for i in range(nx)) for j in range(ny)]; z.pop('P', None)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art/char/girlrest.js'), 'w').write('var GIRLREST = ' + json.dumps(json.loads(json.dumps(z), parse_float=lambda v: round(float(v), 2))) + ';\n'); print('\n'.join(z['has']))
