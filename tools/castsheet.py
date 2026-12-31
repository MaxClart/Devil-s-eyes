"""Labelled picture of painted characters. castsheet.py root out.jpg columns "Title" name=Label[,name=Label...]     a name may also be a path to a picture"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
F, out, cols, title, items = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], [i.split('=') for i in sys.argv[5].split(',')]
W, H, T = 520, 560, 90; rows = -(-len(items) // cols); k = Image.new('RGB', (W * cols, T + H * rows), (40, 34, 56)); d = ImageDraw.Draw(k); f = lambda s: ImageFont.truetype('C:/Windows/Fonts/georgia.ttf', s); d.text((k.width / 2, T / 2), title, (240, 232, 246), f(44), 'mm')
for i, (n, label) in enumerate(items):
    x, y = i % cols * W, T + i // cols * H; c = Image.linear_gradient('L').resize((W - 12, H - 12)); c = Image.merge('RGB', [c.point(lambda v, a=a, b=b: int(a + (b - a) * v / 255)) for a, b in ((70, 122), (62, 108), (92, 138))]); k.paste(c, (x + 6, y + 6))
    p = Image.open(n if os.path.exists(n) else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../art/char/cast/%s.webp' % n)).convert('RGBA'); p = p.crop(p.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()); s = min((W - 50) / p.width, (H - 100) / p.height); p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
    k.paste(p, (x + (W - p.width) // 2, y + 20 + (H - 100 - p.height)), p); d.text((x + W / 2, y + H - 42), label, (255, 250, 252), f(27), 'mm')
k.save(out, quality=90); print(out, k.size, len(items))
