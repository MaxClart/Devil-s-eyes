"""Makes one of the painted versions (<root>/variants/A.png ...) the girl's standing picture and the reference for all her moves. pickgirl.py root A
Delete <root>/out/girlbody first to repaint every move in the new version, then run start_girl.ps1."""
import json, os, shutil, sys
from PIL import Image
F, v = sys.argv[1:3]; g = F + '/guide/girlbody/'; d = Image.open(g + 'idle-0.png').convert('RGBA'); b = d.getbbox(); w, h = b[2] - b[0] + 60, b[3] - b[1] + 60; p = Image.open(F + '/variants/%s.png' % v).convert('RGB')
x0, y0, x1, y1 = d.getchannel('A').point(lambda q: 255 if q > 20 else 0).getbbox(); m = int(max(x1 - x0, y1 - y0) * .05) + 4; q = Image.new('RGB', d.size, p.getpixel((8, 8))); q.paste(p.resize((w, h), Image.LANCZOS), (b[0] - 30, b[1] - 30))
o = F + '/out/girlbody/raw'; os.makedirs(o, exist_ok=True); q.crop((x0 - m, y0 - m, x1 + m, y1 + m)).save(o + '/idle-0.png'); shutil.copy(F + '/variants/%s.png' % v, F + '/ref/girlbody.png')
