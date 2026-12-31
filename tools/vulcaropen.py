"""vulcar@open from the cel painting of vulcar: the furnace grate gone, fire and fangs inside.  python tools/vulcaropen.py E:/ArtTools/devil-frames"""
import sys, shutil, random
from PIL import Image, ImageDraw, ImageFilter
F = sys.argv[1] + '/cel/'; v = Image.open(F + 'vulcar.png').convert('RGBA'); X, Y, W = 60, 430, 400; Z = 4; K = Z * W / 500 # points are in a 500 px view of the door
L = Image.new('RGBA', (W * Z, W * Z)); d = ImageDraw.Draw(L); q = lambda pts: [(x * K, y * K) for x, y in pts]; INK = (38, 14, 24, 255)
def curve(a, c, b, n=16): return [((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]) for t in [i / n for i in range(n + 1)]]
door = curve((206, 285), (204, 215), (212, 160)) + curve((212, 160), (232, 92), (318, 54)) + curve((318, 54), (396, 95), (408, 160)) + curve((408, 160), (416, 220), (413, 288))
m = Image.new('L', L.size); ImageDraw.Draw(m).polygon(q(door), fill=255)
d.polygon(q(door), fill=(120, 26, 30, 255))
def flames(col, y0, amp, n, ph): # flat cel tongues of fire
    r = random.Random(ph); pts = [(196, 300)]; w = 226 / n
    for i in range(n): x = 196 + i * w; h = amp * (.6 + .5 * r.random()) * (1 - .35 * abs((x - 305) / 110)); pts += curve((x, y0), (x + w * .15, y0 - h * .45), (x + w * .62, y0 - h)) + curve((x + w * .62, y0 - h), (x + w * .6, y0 - h * .35), (x + w, y0))
    d.polygon(q(pts + [(424, 300)]), fill=col)
flames((206, 66, 34, 255), 175, 118, 4, 3); flames((246, 134, 44, 255), 205, 104, 5, 8); flames((255, 196, 82, 255), 236, 86, 6, 5); flames((255, 244, 200, 255), 272, 62, 7, 11)
def fang(x, y, w, h, lean=0): # ink, with one flat light
    tip = (x + lean, y + h); P = curve((x - w, y), (x - w * .9, y + h * .5), tip) + curve(tip, (x + w * .9, y + h * .5), (x + w, y)); d.polygon(q(P), fill=INK); d.polygon(q(curve((x - w * .55, y), (x - w * .5, y + h * .4), (x + lean * .8 - 1, y + h * .72)) + [(x - w * .12, y)]), fill=(104, 48, 52, 255))
for a in ((226, 122, 13, 44, 2), (262, 84, 14, 50, 1), (300, 56, 14, 54, 1), (338, 58, 14, 54, -1), (374, 88, 14, 48, -1), (400, 128, 12, 40, -2)): fang(*a)
for i in range(6): fang(223 + i * 35, 292, 19, -62 - (i % 2) * 9, (2.5 - i) * 1.2)
L.putalpha(Image.composite(L.getchannel('A'), Image.new('L', L.size), m)); e = ImageDraw.Draw(L); e.line(q(door), fill=INK, width=int(5 * K), joint='curve'); e.line(q([door[0], door[-1]]), fill=INK, width=int(5 * K))
L = L.resize((W, W), Image.LANCZOS); g = Image.new('L', v.size); g.paste(m.resize((W, W)), (X, Y)); g = g.filter(ImageFilter.GaussianBlur(34)).point(lambda a: int(a * .34)) # its light on the armour
w = v.copy(); lit = Image.new('RGBA', v.size, (255, 150, 60, 255)); al = v.getchannel('A'); w = Image.composite(lit, v, g); w.putalpha(al); w.alpha_composite(L, (X, Y)); w.save(F + 'vulcar@open.png'); [shutil.copy(F + a, F + b) for a, b in (('vulcar.json', 'vulcar@open.json'), ('raw/vulcar-src.png', 'raw/vulcar@open-src.png'))]
