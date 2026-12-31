"""The Lycoris Angel: her painting with a purple lycoris in her hair, drawn by tools/lycwings.js, which also draws her wings.  lycangel.py root   (angel/body.png in, cel/angel@bare.png out; then packcast.py)"""
import json, os, shutil, sys, numpy as np, cv2
from PIL import Image
F = sys.argv[1] + '/'; own = F + 'angel/body.png'
if not os.path.exists(own): shutil.copy(F + 'cel/angel@bare.png', own)
b = Image.open(own).convert('RGBA'); a = np.asarray(b).copy(); m = ((np.abs(a[..., :3].astype(int) - [150, 146, 160]).max(-1) < 22) & (np.arange(a.shape[0])[:, None] < 640)).astype('uint8'); n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4); m = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 120]).astype('uint8'); m = cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), 'uint8')).astype('float32'), (0, 0), .8); a[..., 3] = a[..., 3] * (1 - m); a[:128, :, :3] = np.clip(a[:128, :, :3] * np.array([.8, .6, 1.02]), 0, 255); b = Image.fromarray(a); z = json.load(open(F + 'cel/angel@bare.json')); fl = Image.open(F + 'angel/bloom.png').convert('RGBA').rotate(38, Image.BICUBIC).resize((230, 230), Image.LANCZOS); X, Y = (int(v) for v in (sys.argv[2:4] or (80, 68)))
b.alpha_composite(fl, (max(0, X), Y), (max(0, -X), 0)); b.save(F + 'cel/angel@bare.png')
